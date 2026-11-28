import { validateGoldLine } from './patterns/gold.js';
import { validateCurrencyLine } from './patterns/currency.js';
import { validateOilLine } from './patterns/oil.js';
import { validateExportLine } from './patterns/export.js';
import { validateMeasurementUnit } from './units.js';
import { validateShippingGoods } from './shipping-goods.js';
import { ContractGapError, ValidationError } from '../diagnostics/errors.js';
import type { FieldError } from '../diagnostics/errors.js';
import { ControlValidationError } from '../diagnostics/control-error.js';
import { ExactDecimal, beforeDiscount, afterDiscount, vatAmount } from '../decimal/exact.js';
import type { Invoice } from '../model/invoice.js';
import { fieldCatalogue } from './catalogue.js';
import type { BodyControlContext } from './tables/body.js';
import { hasTaxIdShape } from '../model/tax-id.js';
import { validateTable03, validateTable04, validateTable05, validateTable06, validateTable07, validateTable08, validateTable09, validateTable10, validateTable11, validateTable12, validateTable13, validateTable14 } from './tables/identity.js';
import { validateTable15, validateTable16, validateTable17, validateTable18, validateTable19, validateTable20, validateTable21, validateTable22, validateTable23, validateTable24, validateTable25, validateTable26, validateTable27, validateTable28 } from './tables/aggregates.js';
import { validateTable29, validateTable30, validateTable31, validateTable32, validateTable33, validateTable34, validateTable35, validateTable36, validateTable37, validateTable38, validateTable39, validateTable40, validateTable41, validateTable42, validateTable43, validateTable44, validateTable45, validateTable46, validateTable47, validateTable48, validateTable49, validateTable50, validateTable51, validateTable52, validateTable53 } from './tables/body.js';
import { validateTable54, validateTable55, validateTable56, validateTable57, validateTable58, validateTable59, validateTable60, validateTable61, validateTable62 } from './tables/payments.js';
import { validateTable63, validateTable64, validateTable65, validateTable66 } from './tables/gold-currency.js';
import { validateTable67, validateTable68, validateTable69, validateTable70, validateTable71, validateTable72, validateTable73, validateTable74, validateTable75, validateTable76, validateTable77, validateTable78, validateTable79, validateTable80 } from './tables/transport.js';
import { validateTable81, validateTable82, validateTable83, validateTable84 } from './tables/stock-insurance.js';
import { validateTable85, validateTable86, validateTable87, validateTable88 } from './tables/oil-article9-notes.js';
function record(value: unknown, path: string): asserts value is Record<string, unknown> {
    if (!value || typeof value !== 'object' || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype)
        throw new ValidationError(path, 'plain object required');
}
/** Validate field shape/precision and the compatibility arithmetic path used by serialization. Full table orchestration is available with explicit authority context. [Contract C-8; RC_IITP.IS_V7.9 Tables3–88 pp.24–94] */
function validateLocalInvoice(invoice: Invoice): void {
    record(invoice, 'invoice');
    record(invoice.header, 'header');
    if (!Array.isArray(invoice.body) || !invoice.body.length || !Array.isArray(invoice.payments))
        throw new ValidationError('invoice', 'nonempty body and payments array required');
    for (const name of ['taxid', 'indatim', 'inty', 'inp', 'ins', 'tins'])
        if (invoice.header[name as keyof typeof invoice.header] == null)
            throw new ValidationError(`header.${name}`, 'required field');
    for (const [group, objects] of [['header', [invoice.header]], ['body', invoice.body], ['payments', invoice.payments]] as const) {
        objects.forEach((obj, index) => {
            record(obj, group);
            for (const [key, value] of Object.entries(obj)) {
                if (['hs', 'vatpid', 'vatbid'].includes(key) && value !== undefined)
                    throw new ValidationError(`${group}.${key}`, 'field is outside the reviewed invoice input surface');
                const field = fieldCatalogue.find(f => f.group === group && f.name === key);
                if (!field)
                    throw new ValidationError(`${group}.${key}`, 'field absent from reviewed catalogue');
                if (value === undefined || value === null)
                    throw new ValidationError(`${group}.${key}`, 'omit absent fields rather than serializing null/undefined');
                const path = `${group}[${index}].${key}`;
                if (field.numeric) {
                    if (typeof value !== 'string' && typeof value !== 'number')
                        throw new ValidationError(path, 'decimal input required');
                    const decimal = ExactDecimal.from(value);
                    const int = /maximum (\d+) integer/.exec(field.format)?.[1]
                        ?? (/maximum (\d+) digits?/.exec(field.format)?.[1] ?? /length (\d+) digits?/.exec(field.format)?.[1]);
                    const fraction = /and (\d+) decimal/.exec(field.format)?.[1];
                    const zeroDecimal = field.format.startsWith('Numeric,') && fraction === undefined;
                    const text = decimal.toString();
                    if (int && text.replace('-', '').split('.')[0]!.length > Number(int))
                        throw new ValidationError(path, 'integer precision exceeded');
                    const digits = fraction !== undefined ? Number(fraction) : zeroDecimal ? 0 : undefined;
                    if (digits !== undefined && !decimal.equals(decimal.truncate(digits)))
                        throw new ValidationError(path, 'decimal precision exceeded');
                    if (decimal.compare('0') < 0)
                        throw new ValidationError(path, 'negative field value');
                }
                else if (field.format.startsWith('Array')) {
                    if (!Array.isArray(value))
                        throw new ValidationError(path, 'array required');
                    validateShippingGoods(value);
                    if (group === 'header' && key === 'sg')
                        throw new ContractGapError('UG-12', {
                            field: 'header.sg',
                            code: 'SG_SHAPE_UNVERIFIED',
                            message: 'SG_SHAPE_UNVERIFIED: transported-goods authority shape remains unresolved',
                        });
                }
                else {
                    if (typeof value !== 'string')
                        throw new ValidationError(path, 'string required');
                    const max = /maximum (\d+) (?:characters|digits)/.exec(field.format)?.[1];
                    const exact = /^(?:String|Numeric string), length (\d+) (?:characters|digits)/.exec(field.format)?.[1];
                    if (max && [...value].length > Number(max) || exact && [...value].length !== Number(exact))
                        throw new ValidationError(path, 'string length does not match reviewed field control');
                    if (field.format.startsWith('Numeric string') && !/^\d+$/.test(value))
                        throw new ValidationError(path, 'ASCII numeric identifier required');
                }
            }
        });
    }
    if (!hasTaxIdShape(invoice.header.taxid))
        throw new ValidationError('taxid', '22-character tax identifier shape required');
    if (invoice.header.inno !== undefined && !/^[0-9A-Fa-f]{10}$/.test(invoice.header.inno))
        throw new ValidationError('inno', '10 hexadecimal characters required');
    const type = Number(invoice.header.inty), subject = Number(invoice.header.ins);
    if (![1, 2, 3].includes(type))
        throw new ValidationError('inty', 'invoice type must be 1, 2 or 3');
    if (![1, 2, 3, 4].includes(subject))
        throw new ValidationError('ins', 'invoice subject must be 1, 2, 3 or 4');
    if (subject !== 1 && !invoice.header.irtaxid)
        throw new ValidationError('irtaxid', 'referenced subject requires reference tax identifier');
    for (const line of invoice.body)
        validateMeasurementUnit(line.mu);
    for (const line of invoice.body) {
        const pattern = Number(invoice.header.inp);
        if (pattern === 3)
            validateGoldLine(line);
        if (pattern === 2)
            validateCurrencyLine(line);
        if (pattern === 9)
            validateOilLine(line);
        if (pattern === 7)
            validateExportLine(line);
    }
    // The compatibility path retains the original ordinary arithmetic checks; explicit context runs every numbered table below.
    if (Number(invoice.header.inp) === 1)
        for (const line of invoice.body) {
            if (line.am !== undefined && line.fee !== undefined && line.prdis !== undefined && !ExactDecimal.from(line.prdis).equals(beforeDiscount(line.am, line.fee)))
                throw new ValidationError('prdis', 'quantity × fee relation failed');
            if (line.prdis !== undefined && line.dis !== undefined && line.adis !== undefined && !ExactDecimal.from(line.adis).equals(afterDiscount(line.prdis, line.dis)))
                throw new ValidationError('adis', 'discount relation failed');
            if (line.adis !== undefined && line.vra !== undefined && line.vam !== undefined && !ExactDecimal.from(line.vam).equals(vatAmount(line.adis, line.vra)))
                throw new ValidationError('vam', 'ordinary VAT relation failed');
        }
}
/** Normalize direct table diagnostics to the invoice field paths used by aggregate validation. [Contract C-8; RC_IITP.IS_V7.9 Tables3–88 pp.24–94] */
function normalizeField(field: string, fallback?: string): string {
    if (field.startsWith('header.') || field.startsWith('body[') || field.startsWith('payments[') || field.startsWith('invoice'))
        return field;
    if (fallback && field === 'mu')
        return `${fallback}.mu`;
    const headerFields = new Set(['taxid', 'indatim', 'indati2m', 'inty', 'inno', 'irtaxid', 'inp', 'ins', 'tins', 'tob', 'bid', 'tinb', 'sbc', 'bpc', 'bbc', 'ft', 'bpn', 'scln', 'scc', 'cdcn', 'cdcd', 'crn', 'billid', 'tprdis', 'tdis', 'tadis', 'tvam', 'todam', 'tbill', 'tonw', 'torv', 'tocv', 'setm', 'cap', 'insp', 'tvop', 'tax17', 'tinc', 'lno', 'lrno', 'ocu', 'oci', 'dco', 'dci', 'tid', 'rid', 'lt', 'cno', 'did', 'sg', 'sgid', 'sgt', 'asn', 'asd', 'in', 'an', 'insr', 'nti1', 'nti2']);
    return headerFields.has(field) ? `header.${field}` : field;
}
/** Collect one independent validation invocation while preserving every safe field diagnostic. [Contract C-8; RC_TXPS.EC_V02 Tables7–9 pp.18–33] */
function collect(run: () => void, errors: FieldError[], caught: unknown[], fallback?: string): void {
    try {
        run();
    }
    catch (error) {
        if (!(error instanceof ControlValidationError) && !(error instanceof ValidationError) && !(error instanceof ContractGapError))
            throw error;
        caught.push(error);
        for (const detail of error.fieldErrors) {
            const normalized: {
                field: string;
                code: string;
                value?: unknown;
                taxCode?: string;
            } = { field: normalizeField(detail.field, fallback), code: detail.code };
            if (detail.value !== undefined)
                normalized.value = detail.value;
            if (detail.taxCode !== undefined)
                normalized.taxCode = detail.taxCode;
            errors.push(normalized);
        }
    }
}
/** Throw a compatible single error or a field-error aggregate after all applicable checks ran. [Contract C-8] */
function finishValidation(errors: readonly FieldError[], caught: readonly unknown[]): void {
    if (!errors.length)
        return;
    if (errors.length === 1 && caught.length === 1)
        throw caught[0];
    throw new ControlValidationError('invoice', 'VALIDATION_FAILED', 'invoice validation reported multiple field errors', undefined, undefined, errors);
}
/** Run all numbered controls in source order, collecting local and caller-evidence failures. [RC_IITP.IS_V7.9 Tables3–88 pp.24–94; Contract C-8] */
function validateInvoiceWithContext(invoice: Invoice, context: BodyControlContext): void {
    const errors: FieldError[] = [], caught: unknown[] = [];
    collect(() => validateLocalInvoice(invoice), errors, caught);
    if (!invoice || typeof invoice !== 'object' || !invoice.header || !Array.isArray(invoice.body) || !Array.isArray(invoice.payments) || invoice.body.length === 0) {
        finishValidation(errors, caught);
        return;
    }
    for (const [index, line] of invoice.body.entries())
        collect(() => validateMeasurementUnit(line.mu), errors, caught, `body[${index}]`);
    collect(() => validateTable03(invoice, context), errors, caught);
    collect(() => validateTable04(invoice, context), errors, caught);
    collect(() => validateTable05(invoice, context), errors, caught);
    collect(() => validateTable06(invoice), errors, caught);
    collect(() => validateTable07(invoice, context), errors, caught);
    collect(() => validateTable08(invoice, context), errors, caught);
    collect(() => validateTable09(invoice, context), errors, caught);
    collect(() => validateTable10(invoice, context), errors, caught);
    collect(() => validateTable11(invoice, context), errors, caught);
    collect(() => validateTable12(invoice, context), errors, caught);
    collect(() => validateTable13(invoice, context), errors, caught);
    collect(() => validateTable14(invoice, context), errors, caught);
    collect(() => validateTable15(invoice), errors, caught);
    collect(() => validateTable16(invoice), errors, caught);
    collect(() => validateTable17(invoice), errors, caught);
    collect(() => validateTable18(invoice), errors, caught);
    collect(() => validateTable19(invoice), errors, caught);
    collect(() => validateTable20(invoice), errors, caught);
    collect(() => validateTable21(invoice), errors, caught);
    collect(() => validateTable22(invoice), errors, caught);
    collect(() => validateTable23(invoice), errors, caught);
    collect(() => validateTable24(invoice), errors, caught);
    collect(() => validateTable25(invoice), errors, caught);
    collect(() => validateTable26(invoice), errors, caught);
    collect(() => validateTable27(invoice), errors, caught);
    collect(() => validateTable28(invoice), errors, caught);
    collect(() => validateTable29(invoice, context), errors, caught);
    collect(() => validateTable30(invoice), errors, caught);
    collect(() => validateTable31(invoice, context), errors, caught);
    collect(() => validateTable32(invoice, context), errors, caught);
    collect(() => validateTable33(invoice, context), errors, caught);
    collect(() => validateTable34(invoice, context), errors, caught);
    collect(() => validateTable35(invoice), errors, caught);
    collect(() => validateTable36(invoice, context), errors, caught);
    collect(() => validateTable37(invoice, context), errors, caught);
    collect(() => validateTable38(invoice, context), errors, caught);
    collect(() => validateTable39(invoice, context), errors, caught);
    collect(() => validateTable40(invoice), errors, caught);
    collect(() => validateTable41(invoice), errors, caught);
    collect(() => validateTable42(invoice, context), errors, caught);
    collect(() => validateTable43(invoice, context), errors, caught);
    collect(() => validateTable44(invoice), errors, caught);
    collect(() => validateTable45(invoice), errors, caught);
    collect(() => validateTable46(invoice), errors, caught);
    collect(() => validateTable47(invoice), errors, caught);
    collect(() => validateTable48(invoice), errors, caught);
    collect(() => validateTable49(invoice), errors, caught);
    collect(() => validateTable50(invoice), errors, caught);
    collect(() => validateTable51(invoice), errors, caught);
    collect(() => validateTable52(invoice, context), errors, caught);
    collect(() => validateTable53(invoice), errors, caught);
    collect(() => validateTable54(invoice), errors, caught);
    collect(() => validateTable55(invoice), errors, caught);
    collect(() => validateTable56(invoice), errors, caught);
    collect(() => validateTable57(invoice), errors, caught);
    collect(() => validateTable58(invoice), errors, caught);
    collect(() => validateTable59(invoice), errors, caught);
    collect(() => validateTable60(invoice), errors, caught);
    collect(() => validateTable61(invoice), errors, caught);
    collect(() => validateTable62(invoice), errors, caught);
    collect(() => validateTable63(invoice), errors, caught);
    collect(() => validateTable64(invoice), errors, caught);
    collect(() => validateTable65(invoice), errors, caught);
    collect(() => validateTable66(invoice), errors, caught);
    collect(() => validateTable67(invoice), errors, caught);
    collect(() => validateTable68(invoice), errors, caught);
    collect(() => validateTable69(invoice), errors, caught);
    collect(() => validateTable70(invoice), errors, caught);
    collect(() => validateTable71(invoice), errors, caught);
    collect(() => validateTable72(invoice), errors, caught);
    collect(() => validateTable73(invoice), errors, caught);
    collect(() => validateTable74(invoice), errors, caught);
    collect(() => validateTable75(invoice), errors, caught);
    collect(() => validateTable76(invoice), errors, caught);
    collect(() => validateTable77(invoice), errors, caught);
    collect(() => validateTable78(invoice), errors, caught);
    collect(() => validateTable79(invoice, context), errors, caught);
    collect(() => validateTable80(invoice), errors, caught);
    collect(() => validateTable81(invoice), errors, caught);
    collect(() => validateTable82(invoice), errors, caught);
    collect(() => validateTable83(invoice), errors, caught);
    collect(() => validateTable84(invoice), errors, caught);
    collect(() => validateTable85(invoice, context), errors, caught);
    collect(() => validateTable86(invoice, context), errors, caught);
    collect(() => validateTable87(invoice), errors, caught);
    collect(() => validateTable88(invoice), errors, caught);
    for (const [index, line] of invoice.body.entries()) {
        const p = Number(invoice.header.inp);
        if (p === 3)
            collect(() => validateGoldLine(line), errors, caught, `body[${index}]`);
        if (p === 2)
            collect(() => validateCurrencyLine(line), errors, caught, `body[${index}]`);
        if (p === 9)
            collect(() => validateOilLine(line), errors, caught, `body[${index}]`);
        if (p === 7)
            collect(() => validateExportLine(line), errors, caught, `body[${index}]`);
    }
    finishValidation(errors, caught);
}
/** Validate locally by default, or run the complete context-backed control orchestration when authority context is supplied. [Contract C-8; RC_IITP.IS_V7.9 Tables3–88 pp.24–94] */
export function validateInvoice(invoice: Invoice, context?: BodyControlContext): void {
    if (context === undefined) {
        validateLocalInvoice(invoice);
        return;
    }
    validateInvoiceWithContext(invoice, context);
}
/** Serialize exact numeric tokens without changing string identifiers or field order. Invokes reviewed local controls. [Contract C-4, C-8] */
export function serializeInvoice(invoice: Invoice): string {
    validateInvoice(invoice);
    function obj(value: object, group: string): string {
        return '{' + Object.entries(value).map(([key, item]) => {
            const field = fieldCatalogue.find(f => f.group === group && f.name === key);
            return JSON.stringify(key) + ':' + (field?.numeric ? ExactDecimal.from(item as string | number).toString() : JSON.stringify(item));
        }).join(',') + '}';
    }
    return '{"header":' + obj(invoice.header, 'header') + ',"body":[' + invoice.body.map(v => obj(v, 'body')).join(',') + '],"payments":[' + invoice.payments.map(v => obj(v, 'payments')).join(',') + ']}';
}
/** Export the Java-derived explicit-input tax-id algorithm. [Contract C-2; RC_IITP.IS_V7.9 §8-1 Table 3 p.24] */
export { generateTaxId, hasTaxIdShape } from '../model/tax-id.js';
/** Delegate subject transitions to the frozen Phase 7 map. [RC_IITP.IS_V7.9 §§5–6 pp.15–18; RC_TXPS.EC_V02 §2.1 p.4] */
export { transitionState } from '../model/state.js';
