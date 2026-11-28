import type { Invoice } from '../../model/invoice.js';
import { ExactDecimal } from '../../decimal/exact.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
import { external, policyNumber, observeEligibility, type ControlContext, ExternalEvidenceRequiredError } from './context.js';
import { hasTaxIdShape } from '../../model/tax-id.js';
function fail(table: number, field: string, rule: string, value?: unknown, taxCode?: string): never { throw new ControlValidationError(field, `TABLE_${table}_${rule}`, 'documented identity/structure control failed', value, taxCode); }
function integer(value: unknown, field: string, table: number, maxDigits: number): number {
    if ((typeof value !== 'number' && typeof value !== 'string') || !/^\d+$/.test(String(value)) || String(value).length > maxDigits || !Number.isSafeInteger(Number(value)))
        fail(table, field, 'INTEGER', value);
    return Number(value);
}
function numericString(value: unknown, lengths: readonly number[], field: string, table: number): void {
    if (typeof value !== 'string' || !/^\d+$/.test(value) || !lengths.includes(value.length))
        fail(table, field, 'FORMAT', value);
}
function now(context: ControlContext): number { return policyNumber(context.now ?? Date.now(), 'context.now'); }
function subject(i: Invoice): number { return Number(i.header.ins); }
function pattern(i: Invoice): number { return Number(i.header.inp); }
function reference(i: Invoice, c: ControlContext, table: number): Invoice {
    if (!c.reference)
        throw new ExternalEvidenceRequiredError(table, 3);
    if (c.reference.header.taxid !== i.header.irtaxid)
        fail(table, 'irtaxid', 'REFERENCE_MISMATCH', i.header.irtaxid, '0300601');
    return c.reference;
}
/** Supplied taxid shape and uniqueness proof; explicit-input generation is available separately. [RC_IITP.IS_V7.9 §8-1 Table3 p.24] */
export function validateTable03(i: Invoice, c: ControlContext): void {
    if (!hasTaxIdShape(i.header.taxid))
        fail(3, 'taxid', 'SHAPE', i.header.taxid, '0300101');
    external(c, 3, 1, i);
}
/** Unix-ms issue time, source dates, announced interval and reference ordering. [RC_IITP.IS_V7.9 §8-2 Table4 p.25–26] */
export function validateTable04(i: Invoice, c: ControlContext): void {
    const time = integer(i.header.indatim, 'indatim', 4, 13);
    if (time > now(c))
        fail(4, 'indatim', 'FUTURE', time, '02002');
    if (subject(i) !== 1) {
        if (time < Number(reference(i, c, 4).header.indatim))
            fail(4, 'indatim', 'BEFORE_REFERENCE', time, '02002');
        external(c, 4, 4, i);
    }
    const submitted = policyNumber(c.submissionAt ?? c.now ?? Date.now(), 'context.submissionAt');
    const delay = policyNumber(c.allowedIssueDelayMs, 'context.allowedIssueDelayMs');
    if (submitted < time)
        fail(4, 'indatim', 'AFTER_SUBMISSION', time, '02002');
    if (submitted - time > delay && (Number(i.header.insr) !== 1 || i.header.indati2m === undefined))
        fail(4, 'insr', 'ARTICLE9_REQUIRED');
    // The date-component algorithm is delegated; its consistency requires an authoritative check.
    external(c, 4, 9, i);
    if (pattern(i) === 7 && i.header.cdcd !== undefined && Math.floor(time / 86400000) < Number(i.header.cdcd))
        fail(4, 'indatim', 'BEFORE_CUSTOMS', time, '02002');
    if (pattern(i) === 5)
        external(c, 4, 11, i);
    if (pattern(i) === 8)
        external(c, 4, 12, i);
    if (pattern(i) === 11 && i.header.asd !== undefined && Math.floor(time / 86400000) < Number(i.header.asd))
        fail(4, 'indatim', 'BEFORE_ANNOUNCEMENT', time, '02002');
}
/** Article9 registration-time presence and ordering; policy threshold is caller supplied. [RC_IITP.IS_V7.9 §8-3 Table5 p.27–28] */
export function validateTable05(i: Invoice, c: ControlContext): void {
    const issue = integer(i.header.indatim, 'indatim', 5, 13), submitted = policyNumber(c.submissionAt ?? c.now ?? Date.now(), 'context.submissionAt'), delay = policyNumber(c.allowedIssueDelayMs, 'context.allowedIssueDelayMs');
    const late = submitted - issue > delay;
    if (late && i.header.indati2m === undefined)
        fail(5, 'indati2m', 'REQUIRED');
    // Out-of-pattern is not an invented rejection: Table2 general rule says ignored by server.
    if (!late)
        return;
    const registered = integer(i.header.indati2m, 'indati2m', 5, 13);
    if (registered > now(c) || registered < issue || registered > submitted || submitted - registered > delay)
        fail(5, 'indati2m', 'TIME_ORDER', registered);
    if (subject(i) !== 1) {
        const ref = reference(i, c, 5);
        if (Number(ref.header.insr) === 1 && ref.header.indati2m !== undefined && registered < Number(ref.header.indati2m))
            fail(5, 'indati2m', 'BEFORE_REFERENCE', registered);
    }
}
/** Type vocabulary; type2 buyer data is optional, not prohibited. [RC_IITP.IS_V7.9 §8-4 Table6 p.28] */
export function validateTable06(i: Invoice): void {
    if (subject(i) === 3)
        return;
    if (![1, 2, 3].includes(Number(i.header.inty)))
        fail(6, 'inty', 'VALUE', i.header.inty);
}
/** Optional hex serial with caller-supplied per-memory allocation history. [RC_IITP.IS_V7.9 §8-5 Table7 p.29] */
export function validateTable07(i: Invoice, c: ControlContext): void {
    const serial = i.header.inno;
    if (serial === undefined)
        return;
    if (!/^[0-9a-fA-F]{10}$/.test(serial))
        fail(7, 'inno', 'SHAPE', serial);
    const canonical = serial.toUpperCase();
    if (c.usedSerials && [...c.usedSerials].some(value => value.toUpperCase() === canonical))
        fail(7, 'inno', 'DUPLICATE', serial);
    if (c.previousSerial !== undefined) {
        if (!/^[0-9a-fA-F]{10}$/.test(c.previousSerial))
            fail(7, 'context.previousSerial', 'SHAPE');
        if (BigInt('0x' + serial) <= BigInt('0x' + c.previousSerial))
            fail(7, 'inno', 'NOT_ASCENDING', serial);
    }
    if (c.usedSerials === undefined || c.previousSerial === undefined)
        external(c, 7, 2, i);
}
/** Required reference, issuer equality and exclusion of cancelled/simultaneous reference uses. [RC_IITP.IS_V7.9 §8-6 Table8 p.30] */
export function validateTable08(i: Invoice, c: ControlContext): void {
    if (subject(i) === 1)
        return;
    if (!hasTaxIdShape(i.header.irtaxid))
        fail(8, 'irtaxid', 'REQUIRED', i.header.irtaxid, '0300601');
    const ref = reference(i, c, 8);
    if (subject(ref) === 3)
        fail(8, 'irtaxid', 'CANCELLED_REFERENCE', i.header.irtaxid, '0300601');
    if (Number(i.header.indatim) < Number(ref.header.indatim))
        fail(8, 'indatim', 'BEFORE_REFERENCE', i.header.indatim, '02002');
    for (const rule of [3, 4, 5, 8])
        external(c, 8, rule, i);
    if (pattern(i) === 7)
        external(c, 8, 9, i);
}
/** Actual non-contiguous pattern/type matrix, including 11/13/14. [RC_IITP.IS_V7.9 §8-7 Table9 p.31] */
export function validateTable09(i: Invoice, c: ControlContext): void {
    if (subject(i) === 3)
        return;
    const type = Number(i.header.inty), p = pattern(i);
    const allowed = type === 1 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 14] : type === 2 ? [1, 3, 9, 13] : [];
    if (type === 3)
        return;
    if (!allowed.includes(p))
        fail(9, 'inp', 'TYPE_PATTERN', i.header.inp);
    if (p === 3)
        for (const [index, line] of i.body.entries())
            for (const field of ['consfee', 'spro', 'bros', 'tcpbs'] as const)
                if (line[field] === undefined)
                    fail(9, `body[${index}].${field}`, 'GOLD_REQUIRED');
    const eligibility: Record<number, number> = { 2: 4, 6: 6, 7: 7, 8: 8, 11: 9, 14: 10 };
    if (eligibility[p] !== undefined)
        external(c, 9, eligibility[p]!, i);
}
/** Subject scope and stock-announcement reference eligibility. Out-of-pattern fields are not treated as illegal presence. [RC_IITP.IS_V7.9 §8-8 Table10 p.32] */
export function validateTable10(i: Invoice, c: ControlContext): void {
    const s = subject(i);
    if (![1, 2, 3, 4].includes(s))
        fail(10, 'ins', 'VALUE', i.header.ins);
    if ([7, 8, 11].includes(pattern(i)) && s === 4)
        fail(10, 'ins', 'PATTERN_SUBJECT', i.header.ins);
    if (pattern(i) === 11 && s === 2)
        external(c, 10, 7, i);
    if (pattern(i) === 7 && s !== 1 && i.header.cdcd !== undefined && Number(i.header.indatim) < Number(i.header.cdcd) * 86400000)
        fail(10, 'indatim', 'BEFORE_CUSTOMS', i.header.indatim, '02002');
}
/** Buyer/seller structural matrix, including airline/currency/chain conditions and external registration checks. [RC_IITP.IS_V7.9 §8-9 Table11 p.33–36] */
export function validateTable11(i: Invoice, c: ControlContext): void {
    const h = i.header, p = pattern(i), type = Number(h.inty), s = subject(i), person = h.tob === undefined ? undefined : Number(h.tob);
    numericString(h.tins, [11, 14], 'tins', 11);
    external(c, 11, 1, i);
    for (const [name, length] of [['sbc', 4], ['bbc', 4], ['bpc', 10], ['scc', 5]] as const)
        if (h[name] !== undefined)
            numericString(h[name], [length], name, 11);
    for (const name of ['tins', 'tinb', 'tinc'] as const)
        if (h[name] !== undefined)
            numericString(h[name], [11, 14], name, 11);
    if (person !== undefined && ![1, 2, 3, 4].includes(person))
        fail(11, 'tob', 'VALUE', h.tob);
    if (h.bid !== undefined) {
        const lengths = person === 1 ? [10] : person === 2 || person === 3 ? [11] : person === 4 ? [12] : [10, 11, 12];
        numericString(h.bid, lengths, 'bid', 11);
    }
    if (h.bpn !== undefined && (typeof h.bpn !== 'string' || [...h.bpn].length !== 9))
        fail(11, 'bpn', 'FORMAT', h.bpn);
    if (person !== undefined)
        external(c, 11, 3, i);
    if (h.sbc !== undefined || h.bbc !== undefined)
        external(c, 11, 6, i);
    if (h.crn !== undefined) {
        if (!/^\d{1,12}$/.test(h.crn))
            fail(11, 'crn', 'FORMAT', h.crn);
        external(c, 11, 8, i);
    }
    if (p === 4 && s === 1 && h.crn === undefined)
        fail(11, 'crn', 'REQUIRED');
    // Buyer information is out-of-pattern for referenced subjects; optional type2/export/stock information is not prohibited.
    if (s === 1 && type === 1 && ![7, 11].includes(p)) {
        if (person === undefined)
            fail(11, 'tob', 'REQUIRED');
        if (p === 2) {
            if (person === 1 && h.bid === undefined)
                fail(11, 'bid', 'CURRENCY_REQUIRED');
            if (person === 4) {
                if (c.foreignBuyerHasUnifiedId === undefined)
                    throw new ExternalEvidenceRequiredError(11, 15);
                if (c.foreignBuyerHasUnifiedId && h.bid === undefined)
                    fail(11, 'bid', 'CURRENCY_REQUIRED');
                if (!c.foreignBuyerHasUnifiedId && h.bpn === undefined)
                    fail(11, 'bpn', 'CURRENCY_REQUIRED');
            }
            if ((person === 2 || person === 3) && h.tinb === undefined)
                fail(11, 'tinb', 'REQUIRED');
        }
        else if (p === 6) {
            if (h.ft === undefined || ![1, 2].includes(Number(h.ft)))
                fail(11, 'ft', 'FLIGHT_REQUIRED');
            if (Number(h.ft) === 1) {
                if (c.passengerResident === undefined)
                    throw new ExternalEvidenceRequiredError(11, 12);
                if (c.passengerResident && h.bid === undefined)
                    fail(11, 'bid', 'PASSENGER_REQUIRED');
                if (!c.passengerResident && h.bpn === undefined)
                    fail(11, 'bpn', 'PASSENGER_REQUIRED');
            }
            if (c.buyerTaxCreditRequested && h.tinb === undefined)
                fail(11, 'tinb', 'CREDIT_REQUIRED');
        }
        else {
            if ((person === 1 || person === 4) && h.tinb === undefined && (h.bid === undefined || h.bpc === undefined))
                fail(11, 'buyer', 'IDENTITY_ALTERNATIVES');
            if ((person === 2 || person === 3) && h.tinb === undefined)
                fail(11, 'tinb', 'REQUIRED');
        }
    }
    if (p === 8) {
        external(c, 11, 17, i);
        external(c, 11, 18, i);
    }
    if (p === 9)
        external(c, 11, 19, i);
    if (p === 14) {
        external(c, 11, c.chainCommissionSeller ? 21 : 20, i);
        if (s === 1) {
            if (h.tinb === undefined)
                fail(11, 'tinb', 'CHAIN_REQUIRED');
            external(c, 11, 23, i);
        }
    }
}
/** Optional export declaration number and its exact authoritative matching. [RC_IITP.IS_V7.9 §8-10 Table12 p.36] */
export function validateTable12(i: Invoice, c: ControlContext): void {
    if (i.header.cdcn === undefined)
        return;
    if (typeof i.header.cdcn !== 'string' || [...i.header.cdcn].length > 14)
        fail(12, 'cdcn', 'FORMAT', i.header.cdcn);
    if (pattern(i) === 7) {
        external(c, 12, 1, i);
        observeEligibility(c, 12, 2, i);
    }
}
/** Supplied Unix-day customs date; no invented conversion of local calendar dates. [RC_IITP.IS_V7.9 §8-11 Table13 p.37] */
export function validateTable13(i: Invoice, c: ControlContext): void {
    if (i.header.cdcd === undefined)
        return;
    const day = integer(i.header.cdcd, 'cdcd', 13, 5);
    if (day > Math.floor(Number(i.header.indatim) / 86400000) || day > Math.floor(now(c) / 86400000))
        fail(13, 'cdcd', 'FUTURE', day);
    if (subject(i) === 2 && c.customsDeclarationCorrected) {
        const ref = reference(i, c, 13);
        if (ref.header.cdcd !== undefined && day < Number(ref.header.cdcd))
            fail(13, 'cdcd', 'BEFORE_REFERENCE', day);
    }
    if (pattern(i) === 7)
        observeEligibility(c, 13, 5, i);
}
/** Utility subscriber identifier presence and cartable comparison for main invoices. [RC_IITP.IS_V7.9 §8-12 Table14 p.38; Table10 p.32] */
export function validateTable14(i: Invoice, c: ControlContext): void {
    const value = i.header.billid;
    if (pattern(i) === 5 && subject(i) === 1 && value === undefined)
        fail(14, 'billid', 'REQUIRED');
    if (value !== undefined) {
        if (!/^\d{1,19}$/.test(value))
            fail(14, 'billid', 'FORMAT', value);
        if (pattern(i) === 5 && subject(i) === 1)
            external(c, 14, 2, i);
    }
}
/** Ordered identity-control group. [RC_IITP.IS_V7.9 Tables3–14 p.24–38] */
export function validateIdentityTables(i: Invoice, c: ControlContext): void {
    validateTable03(i, c);
    validateTable04(i, c);
    validateTable05(i, c);
    validateTable06(i);
    validateTable07(i, c);
    validateTable08(i, c);
    validateTable09(i, c);
    validateTable10(i, c);
    validateTable11(i, c);
    validateTable12(i, c);
    validateTable13(i, c);
    validateTable14(i, c);
}
