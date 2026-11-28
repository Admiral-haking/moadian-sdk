import type { Invoice, InvoiceHeader, InvoiceLine, DecimalInput } from '../../model/invoice.js';
import { ExactDecimal } from '../../decimal/exact.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
function fail(table: number, field: string, reason: string, value?: unknown): never { throw new ControlValidationError(field, `TABLE_${table}_${reason}`, 'documented aggregate/settlement relation failed', value); }
function amount(value: DecimalInput, table: number, field: string, positive = false): ExactDecimal {
    const a = ExactDecimal.from(value);
    if (a.compare('0') < 0 || positive && a.compare('0') === 0)
        fail(table, field, positive ? 'NOT_POSITIVE' : 'NEGATIVE', value);
    return a;
}
function header(i: Invoice, key: keyof InvoiceHeader, table: number): ExactDecimal {
    const v = i.header[key];
    if (v === undefined || typeof v !== 'string' && typeof v !== 'number')
        fail(table, key, 'OPERAND_REQUIRED');
    return amount(v, table, key);
}
function sum(i: Invoice, field: keyof InvoiceLine, table: number, optional = false): ExactDecimal {
    return i.body.reduce((total, line, index) => {
        const value = line[field];
        if (value === undefined) {
            if (optional)
                return total;
            fail(table, `body[${index}].${field}`, 'OPERAND_REQUIRED');
        }
        if (typeof value !== 'string' && typeof value !== 'number')
            fail(table, field, 'OPERAND_TYPE');
        return total.add(amount(value, table, field));
    }, ExactDecimal.from('0'));
}
function aggregate(i: Invoice, table: number, key: keyof InvoiceHeader, line: keyof InvoiceLine, digits: number, positive = false): void {
    const value = i.header[key];
    if (value === undefined)
        return;
    if (typeof value !== 'string' && typeof value !== 'number')
        fail(table, key, 'TYPE');
    const actual = amount(value, table, key, positive), expected = sum(i, line, table).truncate(digits);
    if (!actual.equals(expected))
        fail(table, key, 'SUM', value);
}
/** Present total before discount equals sum of line prdis and is positive. Pattern presence is controlled separately. [RC_IITP.IS_V7.9 §8-13 Table15 p.39] */
export function validateTable15(i: Invoice): void { aggregate(i, 15, 'tprdis', 'prdis', 0, true); }
/** Optional recorded discount total equals sum of recorded line discounts. [RC_IITP.IS_V7.9 §8-14 Table16 p.39] */
export function validateTable16(i: Invoice): void { aggregate(i, 16, 'tdis', 'dis', 0); }
/** Recorded after-discount total equals line sum. [RC_IITP.IS_V7.9 §8-15 Table17 p.40] */
export function validateTable17(i: Invoice): void { aggregate(i, 17, 'tadis', 'adis', 0); }
/** Recorded VAT total equals line VAT sum; mandatory pattern presence is a separate control. [RC_IITP.IS_V7.9 §8-16 Table18 p.40] */
export function validateTable18(i: Invoice): void { aggregate(i, 18, 'tvam', 'vam', 0); }
/** Other tax/funds total sums applicable recorded components; absent optional components contribute no amount. [RC_IITP.IS_V7.9 §8-17 Table19 p.41] */
export function validateTable19(i: Invoice): void {
    if (i.header.todam === undefined)
        return;
    const actual = header(i, 'todam', 19), expected = sum(i, 'odam', 19, true).add(sum(i, 'olam', 19, true)).truncate(0);
    if (!actual.equals(expected))
        fail(19, 'todam', 'SUM', i.header.todam);
}
/** Total uses ordinary line totals or the explicit export rial-value branch; mixed settlement has its additional inequality. [RC_IITP.IS_V7.9 §8-18 Table20 p.41–42] */
export function validateTable20(i: Invoice): void {
    if (i.header.tbill === undefined)
        return;
    const actual = header(i, 'tbill', 20);
    const expected = Number(i.header.inp) === 7 ? header(i, 'torv', 20).add(header(i, 'tvam', 20)).add(header(i, 'todam', 20)).truncate(0) : sum(i, 'tsstam', 20).truncate(0);
    if (!actual.equals(expected))
        fail(20, 'tbill', 'SUM', i.header.tbill);
    if (Number(i.header.setm) === 3 && actual.compare(header(i, 'cap', 20).add(header(i, 'insp', 20))) < 0)
        fail(20, 'tbill', 'MIXED_SETTLEMENT', i.header.tbill);
}
/** Net-weight sum remains in kilograms with eight decimal places, not monetary truncation. [RC_IITP.IS_V7.9 §8-19 Table21 p.42] */
export function validateTable21(i: Invoice): void { aggregate(i, 21, 'tonw', 'nw', 8, true); }
/** Rial export total is positive and equals line rial values. [RC_IITP.IS_V7.9 §8-20 Table22 p.43] */
export function validateTable22(i: Invoice): void { aggregate(i, 22, 'torv', 'ssrv', 0, true); }
/** Foreign-currency total uses four-decimal truncation and is positive. [RC_IITP.IS_V7.9 §8-21 Table23 p.44] */
export function validateTable23(i: Invoice): void { aggregate(i, 23, 'tocv', 'sscv', 4, true); }
/** Settlement enum, type2/type3 cash, and mixed-settlement presence. [RC_IITP.IS_V7.9 §8-22 Table24 p.45] */
export function validateTable24(i: Invoice): void {
    const s = i.header.setm;
    if (s === undefined)
        return;
    const mode = Number(s);
    if (![1, 2, 3].includes(mode))
        fail(24, 'setm', 'VALUE', s);
    if ([2, 3].includes(Number(i.header.inty)) && mode !== 1)
        fail(24, 'setm', 'TYPE_REQUIRES_CASH', s);
    if (mode === 3 && (i.header.cap === undefined || i.header.insp === undefined))
        fail(24, 'setm', 'MIXED_AMOUNTS_REQUIRED', s);
}
/** Mixed cash amount must be positive, below tbill and satisfy the printed net-of-tax relation. [RC_IITP.IS_V7.9 §8-23 Table25 p.46] */
export function validateTable25(i: Invoice): void {
    if (Number(i.header.setm) !== 3 && i.header.cap === undefined)
        return;
    if (i.header.cap === undefined)
        fail(25, 'cap', 'REQUIRED');
    const actual = amount(i.header.cap, 25, 'cap', true), bill = header(i, 'tbill', 25);
    if (Number(i.header.setm) === 3 && actual.compare(bill) >= 0)
        fail(25, 'cap', 'NOT_BELOW_TOTAL', i.header.cap);
    const expected = bill.subtract(header(i, 'todam', 25)).subtract(header(i, 'tvam', 25)).subtract(header(i, 'insp', 25));
    if (!actual.equals(expected.truncate(0)))
        fail(25, 'cap', 'FORMULA', i.header.cap);
}
/** Mixed credit amount must be positive, below tbill and satisfy its net-of-tax relation. [RC_IITP.IS_V7.9 §8-24 Table26 p.47] */
export function validateTable26(i: Invoice): void {
    if (Number(i.header.setm) !== 3 && i.header.insp === undefined)
        return;
    if (i.header.insp === undefined)
        fail(26, 'insp', 'REQUIRED');
    const actual = amount(i.header.insp, 26, 'insp', true), bill = header(i, 'tbill', 26);
    if (Number(i.header.setm) === 3 && actual.compare(bill) >= 0)
        fail(26, 'insp', 'NOT_BELOW_TOTAL', i.header.insp);
    const expected = bill.subtract(header(i, 'todam', 26)).subtract(header(i, 'tvam', 26)).subtract(header(i, 'cap', 26));
    if (!actual.equals(expected.truncate(0)))
        fail(26, 'insp', 'FORMULA', i.header.insp);
}
/** VAT-payment share total equals the line-share sum. [RC_IITP.IS_V7.9 §8-25 Table27 p.48] */
export function validateTable27(i: Invoice): void { aggregate(i, 27, 'tvop', 'vop', 0); }
/** Article17 withholding is nonnegative and does not exceed total VAT. [RC_IITP.IS_V7.9 §8-26 Table28 p.49] */
export function validateTable28(i: Invoice): void {
    if (i.header.tax17 === undefined)
        return;
    if (header(i, 'tax17', 28).compare(header(i, 'tvam', 28)) > 0)
        fail(28, 'tax17', 'EXCEEDS_VAT', i.header.tax17);
}
/** Ordered aggregate/settlement group; applicability/presence is supplied by the pattern orchestrator. [RC_IITP.IS_V7.9 Tables15–28 p.39–49] */
export function validateAggregateTables(i: Invoice): void {
    validateTable15(i);
    validateTable16(i);
    validateTable17(i);
    validateTable18(i);
    validateTable19(i);
    validateTable20(i);
    validateTable21(i);
    validateTable22(i);
    validateTable23(i);
    validateTable24(i);
    validateTable25(i);
    validateTable26(i);
    validateTable27(i);
    validateTable28(i);
}
