import type { Invoice, InvoiceHeader, InvoiceLine, DecimalInput } from '../../model/invoice.js';
import { ExactDecimal } from '../../decimal/exact.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
import { ContractGapError } from '../../diagnostics/errors.js';
import { isMeasurementUnit } from '../units.js';
import { beforeDiscount, afterDiscount, vatAmount, paymentShare } from '../../decimal/exact.js';
import { external, type ControlContext } from './context.js';
/** Customs values may be supplied by an authority adapter; no customs value is inferred locally. [RC_IITP.IS_V7.9 Tables36–39 p.54–57] */
export interface CustomsReference {
    /** Currency code recorded by the customs declaration. [Table36 p.54] */
    currency?: string;
    /** Exchange rate recorded by the customs declaration. [Table37 pp.55–56] */
    rate?: DecimalInput;
    /** Rial value recorded by the customs declaration. [Table38 p.56] */
    value?: DecimalInput;
    /** Foreign-currency value recorded by the customs declaration. [Table39 p.57] */
    foreignValue?: DecimalInput;
}
/** Additional caller-supplied authority facts for Tables29–53. [RC_IITP.IS_V7.9 Tables29–53 p.50–73] */
export interface BodyControlContext extends ControlContext {
    /** Product/service bank membership; undefined means authority evidence is unavailable. [Table29 pp.50–51] */
    productBankCheck?: (sstid: string, invoice: Invoice, lineIndex: number) => boolean | undefined;
    /** Whether the line's product-bank record identifies a service in an export invoice. [Table33 p.52; Table34 pp.53–54] */
    productIsService?: (sstid: string, invoice: Invoice, lineIndex: number) => boolean | undefined;
    /** Customs declaration values used only for exact comparisons when supplied. [Tables36–39 pp.54–57] */
    customs?: CustomsReference;
    /** Authoritative ISO-4217 membership; a set or predicate may be supplied. [Table36 p.54] */
    currencyCodes?: ReadonlySet<string> | ((code: string) => boolean | undefined);
    /** Authoritative VAT-rate set; omit only when vatRateCheck or generic Table43 evidence is supplied. [Table43 pp.61–62] */
    validVatRates?: ReadonlySet<string | number>;
    /** Optional goods/service rate comparison against the authoritative VAT source. [Table43 pp.61–62] */
    vatRateCheck?: (sstid: string, rate: string, invoice: Invoice, lineIndex: number) => boolean | undefined;
    /** Explicitly identifies an exempt product so Table43 rule2 can require zero VAT. [Table43 p.61] */
    vatExempt?: boolean;
    /** Explicitly identifies a special-product VAT case; the caller's predicate proves its rate. [Table43 pp.61–62] */
    specialVatProduct?: boolean;
    /** Explicitly identifies a pollution-controlled product; the caller's predicate proves its rate. [Table43 p.61] */
    pollutionControlledProduct?: boolean;
    /** Explicitly identifies a taxpayer not called up for VAT; Table43 rule7 then requires zero. [Table43 p.61] */
    vatCallupExempt?: boolean;
    /** Explicit third-party-contract applicability. [Table52 pp.71–72] */
    thirdPartyContract?: boolean;
    /** Contract/cartable match for a supplied bsrn. [Table52 pp.71–72] */
    thirdPartyContractCheck?: (bsrn: string, invoice: Invoice, lineIndex: number) => boolean | undefined;
    /** Optional product-bank match for the petroleum fixed VAT base. [Table85 pp.91–92] */
    oilVatBaseCheck?: (sstid: string, vba: string, invoice: Invoice, lineIndex: number) => boolean | undefined;
    /** Authoritative product-bank applicability for the petroleum fixed VAT base. [Table85 pp.91–92] */
    oilVatBaseApplicable?: (sstid: string, invoice: Invoice, lineIndex: number) => boolean | undefined;
}
/** Report a missing product-bank predicate without inventing an authority result. [Contract C-7,C-10; RC_IITP.IS_V7.9 Table29 pp.50–51] */
class ProductBankUnavailableError extends ContractGapError {
    /** Name the required product-bank input as an unresolved authority boundary. [RC_IITP.IS_V7.9 Table29 pp.50–51] */
    constructor(field: string) {
        super('UG-11', {
            field,
            code: 'SSTID_PRODUCT_BANK_UNAVAILABLE',
            message: 'SSTID_PRODUCT_BANK_UNAVAILABLE: authoritative product/service bank is required',
        });
    }
}
function fail(table: number, field: string, reason: string, value?: unknown, taxCode?: string): never {
    throw new ControlValidationError(field, `TABLE_${table}_${reason}`, `documented Table ${table} control failed`, value, taxCode);
}
function decimal(value: unknown, field: string, table: number, positive = false): ExactDecimal {
    if (typeof value !== 'string' && typeof value !== 'number')
        fail(table, field, 'OPERAND_REQUIRED', value);
    const parsed = ExactDecimal.from(value);
    if (parsed.compare('0') < 0 || positive && parsed.compare('0') === 0)
        fail(table, field, positive ? 'NOT_POSITIVE' : 'NEGATIVE', value);
    return parsed;
}
function field(line: InvoiceLine, key: keyof InvoiceLine, table: number, index: number, positive = false): ExactDecimal {
    return decimal(line[key], `body[${index}].${String(key)}`, table, positive);
}
function header(invoice: Invoice, key: keyof InvoiceHeader, table: number): ExactDecimal {
    return decimal(invoice.header[key], `header.${String(key)}`, table);
}
function lines(invoice: Invoice): Iterable<[
    InvoiceLine,
    number
]> {
    return invoice.body.map((line, index) => [line, index] as [
        InvoiceLine,
        number
    ]);
}
function pattern(invoice: Invoice): number { return Number(invoice.header.inp); }
function optionalField(line: InvoiceLine, key: keyof InvoiceLine, table: number, index: number, positive = false): ExactDecimal | undefined {
    if (line[key] === undefined)
        return undefined;
    return field(line, key, table, index, positive);
}
function equal(actual: ExactDecimal, expected: ExactDecimal | DecimalInput, table: number, fieldName: string, value: unknown): void {
    if (!actual.equals(expected))
        fail(table, fieldName, 'RELATION', value);
}
function customMatch(table: number, fieldName: string, actual: string, expected: unknown, numeric = false): void {
    if (expected === undefined)
        return;
    const matches = numeric && (typeof expected === 'string' || typeof expected === 'number')
        ? ExactDecimal.from(actual).equals(expected)
        : actual === expected;
    if (!matches)
        fail(table, fieldName, 'CUSTOMS_MISMATCH', actual);
}
function currencyIsKnown(context: BodyControlContext, invoice: Invoice, code: string, table: number, index: number): void {
    const source = context.currencyCodes;
    if (source === undefined) {
        external(context, table, 1, invoice, index);
        return;
    }
    const result = typeof source === 'function' ? source(code) : source.has(code);
    if (result === undefined) {
        external(context, table, 1, invoice, index);
        return;
    }
    if (result !== true)
        fail(table, `body[${index}].cut`, 'CURRENCY_NOT_IN_LIST', code);
}
function productBank(context: BodyControlContext, invoice: Invoice, sstid: string, index: number): void {
    const checker = context.productBankCheck;
    if (!checker)
        throw new ProductBankUnavailableError(`body[${index}].sstid`);
    const result = checker(sstid, invoice, index);
    if (result !== true)
        fail(29, `body[${index}].sstid`, 'PRODUCT_BANK_MISMATCH', sstid);
}
function serviceLine(context: BodyControlContext, invoice: Invoice, line: InvoiceLine, index: number): boolean | undefined {
    if (line.sstid === undefined || context.productIsService === undefined)
        return undefined;
    return context.productIsService(line.sstid, invoice, index);
}
function validRate(context: BodyControlContext, value: ExactDecimal, index: number): void {
    if (value.compare('0') < 0 || value.compare('100') > 0)
        fail(43, `body[${index}].vra`, 'RATE', value.toString());
    if (context.validVatRates && ![...context.validVatRates].some(rate => value.equals(String(rate))))
        fail(43, `body[${index}].vra`, 'RATE', value.toString());
}
/** Validate goods/service identifiers against shape and the injected product bank. [RC_IITP.IS_V7.9 §8-27/Table29 pp.50–51] */
export function validateTable29(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        if (typeof line.sstid !== 'string' || !/^\d{13}$/.test(line.sstid))
            fail(29, `body[${index}].sstid`, 'SHAPE', line.sstid);
        productBank(context, invoice, line.sstid, index);
        const p = pattern(invoice), subject = Number(invoice.header.ins);
        if (p === 8)
            external(context, 29, 4, invoice, index);
        if (p === 2)
            external(context, 29, 5, invoice, index);
        if (p === 11)
            external(context, 29, 6, invoice, index);
        if (p === 14 && [1, 2, 4].includes(subject)) {
            external(context, 29, 7, invoice, index);
            external(context, 29, 8, invoice, index);
            if (context.chainCommissionSeller === true)
                external(context, 29, 9, invoice, index);
        }
    }
}
/** Validate the optional goods/service description length. [RC_IITP.IS_V7.9 §8-28/Table30 p.51] */
export function validateTable30(invoice: Invoice): void {
    for (const [line, index] of lines(invoice))
        if (line.sstt !== undefined && (typeof line.sstt !== 'string' || [...line.sstt].length > 400))
            fail(30, `body[${index}].sstt`, 'LENGTH', line.sstt);
}
/** Validate positive quantity and one-unit airplane/waybill restrictions. [RC_IITP.IS_V7.9 §8-29/Table31 pp.51–52] */
export function validateTable31(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        const amount = field(line, 'am', 31, index, true);
        if ([6, 8].includes(pattern(invoice)) && !amount.equals('1'))
            fail(31, `body[${index}].am`, 'ONE_PER_LINE', line.am);
        if (pattern(invoice) === 11)
            external(context, 31, 5, invoice, index);
    }
}
/** Validate optional measurement-unit membership and exchange-announcement comparison. [RC_IITP.IS_V7.9 §8-30/Table32 p.52; RC_UMGS.ST_V1.18 pp.1–4] */
export function validateTable32(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        if (line.mu !== undefined && !isMeasurementUnit(line.mu))
            fail(32, `body[${index}].mu`, 'MU_NOT_IN_LIST', line.mu);
        if (pattern(invoice) === 11 && line.mu !== undefined)
            external(context, 32, 2, invoice, index);
    }
}
/** Validate positive kilogram net weight and the export-service omission. [RC_IITP.IS_V7.9 §8-31/Table33 p.52] */
export function validateTable33(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        if (line.nw === undefined && pattern(invoice) === 7) {
            const service = serviceLine(context, invoice, line, index);
            if (service === true)
                continue;
            if (service === undefined) {
                external(context, 33, 4, invoice, index);
                continue;
            }
        }
        field(line, 'nw', 33, index, true);
        if (pattern(invoice) === 7)
            external(context, 33, 2, invoice, index);
    }
}
/** Validate positive unit amount and the export rial-value/quantity ratio. [RC_IITP.IS_V7.9 §8-32/Table34 pp.53–54] */
export function validateTable34(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        if (line.fee === undefined && pattern(invoice) === 7)
            continue;
        const fee = field(line, 'fee', 34, index, true);
        if (pattern(invoice) === 7) {
            const expected = field(line, 'ssrv', 34, index, true).divide(field(line, 'am', 34, index, true), 8);
            equal(fee, expected, 34, `body[${index}].fee`, line.fee);
        }
        if (pattern(invoice) === 8)
            external(context, 34, 4, invoice, index);
    }
}
/** Validate non-exchange currency amount as unit fee divided by exchange rate. [RC_IITP.IS_V7.9 §8-33/Table35 p.54] */
export function validateTable35(invoice: Invoice): void {
    for (const [line, index] of lines(invoice)) {
        if (pattern(invoice) === 2) {
            field(line, 'cfee', 35, index, true);
            continue;
        }
        if (line.cfee === undefined && line.exr === undefined)
            continue;
        const cfee = field(line, 'cfee', 35, index, true);
        const fee = field(line, 'fee', 35, index, true);
        const exr = field(line, 'exr', 35, index, true);
        equal(cfee, fee.divide(exr, 4), 35, `body[${index}].cfee`, line.cfee);
    }
}
/** Validate ISO currency membership and export customs currency identity. [RC_IITP.IS_V7.9 §8-34/Table36 p.54] */
export function validateTable36(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        if (![2, 7].includes(pattern(invoice)) && line.cut === undefined)
            continue;
        if (typeof line.cut !== 'string' || !/^[A-Z]{3}$/.test(line.cut))
            fail(36, `body[${index}].cut`, 'FORMAT', line.cut);
        currencyIsKnown(context, invoice, line.cut, 36, index);
        if (pattern(invoice) === 7)
            customMatch(36, `body[${index}].cut`, line.cut, context.customs?.currency);
    }
}
/** Validate positive exchange rate and date/customs rate relationships. [RC_IITP.IS_V7.9 §8-35/Table37 pp.55–56] */
export function validateTable37(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        if (line.exr === undefined && ![2, 7].includes(pattern(invoice)))
            continue;
        const exr = field(line, 'exr', 37, index, true);
        if (pattern(invoice) === 2)
            external(context, 37, 1, invoice, index);
        if (pattern(invoice) === 7)
            customMatch(37, `body[${index}].exr`, exr.toString(), context.customs?.rate, true);
    }
}
/** Validate positive rial line value and the export customs value. [RC_IITP.IS_V7.9 §8-36/Table38 p.56] */
export function validateTable38(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        if (line.ssrv === undefined && pattern(invoice) !== 7)
            continue;
        const value = field(line, 'ssrv', 38, index, true);
        if (pattern(invoice) === 7)
            customMatch(38, `body[${index}].ssrv`, value.toString(), context.customs?.value, true);
    }
}
/** Validate positive foreign-currency line value and the export customs value. [RC_IITP.IS_V7.9 §8-37/Table39 p.57] */
export function validateTable39(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        if (line.sscv === undefined && pattern(invoice) !== 7)
            continue;
        const value = field(line, 'sscv', 39, index, true);
        if (pattern(invoice) === 7)
            customMatch(39, `body[${index}].sscv`, value.toString(), context.customs?.foreignValue, true);
    }
}
/** Validate before-discount amount across ordinary, currency-sale and airplane patterns. [RC_IITP.IS_V7.9 §8-38/Table40 p.58] */
export function validateTable40(invoice: Invoice): void {
    for (const [line, index] of lines(invoice)) {
        const actual = field(line, 'prdis', 40, index, true);
        let expected: ExactDecimal;
        if (pattern(invoice) === 2)
            expected = field(line, 'cfee', 40, index, true).multiply(field(line, 'exr', 40, index, true)).truncate(0);
        else if (pattern(invoice) === 6)
            expected = field(line, 'fee', 40, index, true);
        else if (pattern(invoice) === 7)
            expected = field(line, 'ssrv', 40, index, true);
        else
            expected = ExactDecimal.from(beforeDiscount(field(line, 'am', 40, index, true).toString(), field(line, 'fee', 40, index, true).toString()));
        equal(actual, expected, 40, `body[${index}].prdis`, line.prdis);
    }
}
/** Validate nonnegative discount and its pattern-specific upper bound. [RC_IITP.IS_V7.9 §8-39/Table41 pp.58–59] */
export function validateTable41(invoice: Invoice): void {
    for (const [line, index] of lines(invoice)) {
        if (line.dis === undefined)
            continue;
        const discount = field(line, 'dis', 41, index);
        const before = field(line, 'prdis', 41, index);
        if (discount.compare(before) > 0)
            fail(41, `body[${index}].dis`, 'BOUND', line.dis);
        if (pattern(invoice) === 2) {
            const upper = field(line, 'cfee', 41, index).multiply(field(line, 'exr', 41, index));
            if (discount.compare(upper) > 0)
                fail(41, `body[${index}].dis`, 'BOUND', line.dis);
        }
    }
}
/** Validate after-discount amount for ordinary and gold lines. [RC_IITP.IS_V7.9 §8-40/Table42 p.60] */
export function validateTable42(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        if (line.adis === undefined)
            continue;
        const actual = field(line, 'adis', 42, index);
        const raw = field(line, 'prdis', 42, index);
        const discount = optionalField(line, 'dis', 42, index) ?? ExactDecimal.from('0');
        const base = pattern(invoice) === 3 ? raw.add(field(line, 'tcpbs', 42, index)) : raw;
        const expected = base.subtract(discount).truncate(0);
        if (expected.compare('0') < 0)
            fail(42, `body[${index}].adis`, 'NEGATIVE', line.adis);
        equal(actual, expected, 42, `body[${index}].adis`, line.adis);
        if (pattern(invoice) === 11)
            external(context, 42, 5, invoice, index);
    }
}
/** Validate VAT-rate membership, zero-rate patterns, and supplied reference-rate consistency. [RC_IITP.IS_V7.9 §8-41/Table43 pp.61–62] */
export function validateTable43(invoice: Invoice, context: BodyControlContext = {}): void {
    for (const [line, index] of lines(invoice)) {
        if (line.vra === undefined && line.vba !== undefined)
            continue;
        const rate = field(line, 'vra', 43, index);
        validRate(context, rate, index);
        if (context.vatExempt === true && rate.compare('0') !== 0)
            fail(43, `body[${index}].vra`, 'EXEMPT', line.vra);
        if (context.specialVatProduct === true)
            external(context, 43, 3, invoice, index);
        if (context.pollutionControlledProduct === true)
            external(context, 43, 4, invoice, index);
        if (context.vatCallupExempt === true && rate.compare('0') !== 0)
            fail(43, `body[${index}].vra`, 'CALLUP_EXEMPT', line.vra);
        if ([7, 11, 14].includes(pattern(invoice)) && rate.compare('0') !== 0)
            fail(43, `body[${index}].vra`, 'ZERO', line.vra);
        if (pattern(invoice) === 9 && line.vba !== undefined && rate.compare('0') !== 0)
            fail(43, `body[${index}].vra`, 'OIL_FIXED_BASE', line.vra);
        if (invoice.header.ins !== undefined && Number(invoice.header.ins) !== 1 && context.reference) {
            const referenceLine = context.reference.body[index];
            if (referenceLine?.vra !== undefined && !rate.equals(referenceLine.vra))
                fail(43, `body[${index}].vra`, 'REFERENCE_RATE', line.vra);
        }
        if (context.validVatRates === undefined && context.vatRateCheck === undefined)
            external(context, 43, 1, invoice, index);
        if (context.vatRateCheck) {
            if (line.sstid === undefined) {
                external(context, 43, 1, invoice, index);
                continue;
            }
            const result = context.vatRateCheck(line.sstid, rate.toString(), invoice, index);
            if (result === undefined) {
                external(context, 43, 1, invoice, index);
                continue;
            }
            if (result !== true)
                fail(43, `body[${index}].vra`, 'RATE', line.vra);
        }
    }
}
/** Validate VAT amount using ordinary, gold, currency, export, and oil bases. [RC_IITP.IS_V7.9 §8-42/Table44 pp.62–63] */
export function validateTable44(invoice: Invoice): void {
    for (const [line, index] of lines(invoice)) {
        const actual = field(line, 'vam', 44, index);
        let expected: ExactDecimal;
        if (pattern(invoice) === 3) {
            expected = field(line, 'tcpbs', 44, index).multiply('10').add(field(line, 'prdis', 44, index).multiply(field(line, 'vra', 44, index))).divide('100', 0);
        }
        else if (pattern(invoice) === 2)
            expected = field(line, 'sovat', 44, index).multiply(field(line, 'vra', 44, index)).divide('100', 0);
        else if (pattern(invoice) === 9 && line.vba !== undefined)
            expected = field(line, 'am', 44, index).multiply(field(line, 'vba', 44, index)).truncate(0);
        else if (pattern(invoice) === 7)
            expected = ExactDecimal.from('0');
        else
            expected = field(line, 'adis', 44, index).multiply(field(line, 'vra', 44, index)).divide('100', 0);
        equal(actual, expected, 44, `body[${index}].vam`, line.vam);
    }
}
/** Validate other-tax and legal-fund rates and rate-based amounts using the source-specific base. [RC_IITP.IS_V7.9 §8-43/Table45 pp.63–65] */
export function validateTable45(invoice: Invoice): void {
    for (const [line, index] of lines(invoice)) {
        const base = pattern(invoice) === 7 ? optionalField(line, 'ssrv', 45, index) : pattern(invoice) === 3 ? optionalField(line, 'tcpbs', 45, index) : optionalField(line, 'adis', 45, index);
        const vatRate = line.vra === undefined ? undefined : field(line, 'vra', 45, index);
        for (const [rateKey, amountKey] of [['odr', 'odam'], ['olr', 'olam']] as const) {
            const rate = optionalField(line, rateKey, 45, index);
            const amount = optionalField(line, amountKey, 45, index);
            if (rate && !amount)
                fail(45, `body[${index}].${amountKey}`, 'OPERAND_REQUIRED', line[amountKey]);
            if (amount && (rate?.compare('0') === 0 || vatRate?.compare('0') === 0)) {
                if (amount.compare('0') !== 0)
                    fail(45, `body[${index}].${amountKey}`, 'ZERO_RATE', line[amountKey]);
                continue;
            }
            if (rate && amount && base)
                equal(amount, rate.multiply(base).divide('100', 0), 45, `body[${index}].${amountKey}`, line[amountKey]);
        }
        for (const key of ['odt', 'olt'] as const)
            if (line[key] !== undefined && (typeof line[key] !== 'string' || [...line[key]].length > 255))
                fail(45, `body[${index}].${key}`, 'LENGTH', line[key]);
    }
}
/** Validate gold construction-fee bounds. [RC_IITP.IS_V7.9 §8-44/Table46 p.66] */
export function validateTable46(invoice: Invoice): void {
    if (pattern(invoice) !== 3)
        return;
    for (const [line, index] of lines(invoice)) {
        const value = field(line, 'consfee', 46, index);
        const raw = field(line, 'prdis', 46, index);
        const total = field(line, 'tcpbs', 46, index);
        if (value.compare('0') < 0 || value.compare(raw) >= 0 || value.compare(total) >= 0)
            fail(46, `body[${index}].consfee`, 'BOUND', line.consfee);
    }
}
/** Validate gold seller-profit bounds. [RC_IITP.IS_V7.9 §8-45/Table47 p.67] */
export function validateTable47(invoice: Invoice): void {
    if (pattern(invoice) !== 3)
        return;
    for (const [line, index] of lines(invoice)) {
        const value = field(line, 'spro', 47, index);
        const total = field(line, 'tcpbs', 47, index);
        if (value.compare('0') < 0 || value.compare(total) >= 0)
            fail(47, `body[${index}].spro`, 'BOUND', line.spro);
    }
}
/** Validate gold commission bounds. [RC_IITP.IS_V7.9 §8-46/Table48 p.68] */
export function validateTable48(invoice: Invoice): void {
    if (pattern(invoice) !== 3)
        return;
    for (const [line, index] of lines(invoice)) {
        const value = field(line, 'bros', 48, index);
        const total = field(line, 'tcpbs', 48, index);
        if (value.compare('0') < 0 || value.compare(total) >= 0)
            fail(48, `body[${index}].bros`, 'BOUND', line.bros);
    }
}
/** Validate the exact gold construction/commission/profit total. [RC_IITP.IS_V7.9 §8-47/Table49 p.69] */
export function validateTable49(invoice: Invoice): void {
    if (pattern(invoice) !== 3)
        return;
    for (const [line, index] of lines(invoice)) {
        const total = field(line, 'tcpbs', 49, index);
        const expected = field(line, 'consfee', 49, index).add(field(line, 'spro', 49, index)).add(field(line, 'bros', 49, index));
        if (!total.equals(expected) || total.compare('0') < 0 || (total.compare(line.consfee as DecimalInput) < 0 || total.compare(line.spro as DecimalInput) < 0 || total.compare(line.bros as DecimalInput) < 0))
            fail(49, `body[${index}].tcpbs`, 'RELATION', line.tcpbs);
    }
}
/** Validate cash allocation as line total times cash divided by after-discount total. [RC_IITP.IS_V7.9 §8-48/Table50 p.70] */
export function validateTable50(invoice: Invoice): void {
    for (const [line, index] of lines(invoice)) {
        if (line.cop === undefined)
            continue;
        const actual = field(line, 'cop', 50, index);
        const expected = field(line, 'tsstam', 50, index).multiply(header(invoice, 'cap', 50)).divide(header(invoice, 'tadis', 50), 0);
        if (actual.compare('0') < 0 || actual.compare(header(invoice, 'tbill', 50)) >= 0)
            fail(50, `body[${index}].cop`, 'BOUND', line.cop);
        equal(actual, expected, 50, `body[${index}].cop`, line.cop);
    }
}
/** Validate VAT payment share and its zero-rate rule. [RC_IITP.IS_V7.9 §8-49/Table51 p.71] */
export function validateTable51(invoice: Invoice): void {
    for (const [line, index] of lines(invoice)) {
        if (line.vop === undefined)
            continue;
        const actual = field(line, 'vop', 51, index);
        const rate = line.vra === undefined ? undefined : field(line, 'vra', 51, index);
        if (rate?.compare('0') === 0) {
            if (actual.compare('0') !== 0)
                fail(51, `body[${index}].vop`, 'ZERO_RATE', line.vop);
            continue;
        }
        const expected = paymentShare(field(line, 'vam', 51, index).toString(), header(invoice, 'cap', 51).toString(), header(invoice, 'tadis', 51).toString());
        equal(actual, expected, 51, `body[${index}].vop`, line.vop);
    }
}
/** Validate third-party contract number presence, shape and injected cartable match. [RC_IITP.IS_V7.9 §8-50/Table52 pp.71–72] */
export function validateTable52(invoice: Invoice, context: BodyControlContext = {}): void {
    const required = context.thirdPartyContract === true;
    for (const [line, index] of lines(invoice)) {
        if (!required && line.bsrn === undefined)
            continue;
        if (line.bsrn === undefined)
            fail(52, `body[${index}].bsrn`, 'REQUIRED');
        if (!/^\d{1,12}$/.test(line.bsrn))
            fail(52, `body[${index}].bsrn`, 'FORMAT', line.bsrn);
        if (required && context.thirdPartyContractCheck) {
            const result = context.thirdPartyContractCheck(line.bsrn, invoice, index);
            if (result !== true)
                fail(52, `body[${index}].bsrn`, 'CONTRACT_MISMATCH', line.bsrn);
        }
        else if (required && !context.thirdPartyContractCheck)
            external(context, 52, 1, invoice, index);
    }
}
/** Validate line total from the documented base, VAT and other-charge components. [RC_IITP.IS_V7.9 §8-51/Table53 pp.72–73] */
export function validateTable53(invoice: Invoice): void {
    for (const [line, index] of lines(invoice)) {
        const actual = field(line, 'tsstam', 53, index);
        const base = pattern(invoice) === 7 ? field(line, 'ssrv', 53, index) : field(line, 'adis', 53, index);
        const expected = base.add(field(line, 'vam', 53, index)).add(optionalField(line, 'odam', 53, index) ?? ExactDecimal.from('0')).add(optionalField(line, 'olam', 53, index) ?? ExactDecimal.from('0')).truncate(0);
        equal(actual, expected, 53, `body[${index}].tsstam`, line.tsstam);
    }
}
/** Run Tables29–53 in source order. [RC_IITP.IS_V7.9 Tables29–53 pp.50–73] */
export function validateBodyTables(invoice: Invoice, context: BodyControlContext = {}): void {
    validateTable29(invoice, context);
    validateTable30(invoice);
    validateTable31(invoice, context);
    validateTable32(invoice, context);
    validateTable33(invoice, context);
    validateTable34(invoice, context);
    validateTable35(invoice);
    validateTable36(invoice, context);
    validateTable37(invoice, context);
    validateTable38(invoice, context);
    validateTable39(invoice, context);
    validateTable40(invoice);
    validateTable41(invoice);
    validateTable42(invoice, context);
    validateTable43(invoice, context);
    validateTable44(invoice);
    validateTable45(invoice);
    validateTable46(invoice);
    validateTable47(invoice);
    validateTable48(invoice);
    validateTable49(invoice);
    validateTable50(invoice);
    validateTable51(invoice);
    validateTable52(invoice, context);
    validateTable53(invoice);
}
