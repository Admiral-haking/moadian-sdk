import type { Invoice } from '../../model/invoice.js';
import type { BodyControlContext } from './body.js';
import { ExactDecimal } from '../../decimal/exact.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
import { validateGoldLine } from '../patterns/gold.js';
import { validateCurrencyLine } from '../patterns/currency.js';
/** Raise a table-local gold/currency diagnostic. [RC_IITP.IS_V7.9 Tables63–66 pp.79–81] */
function fail(table: number, field: string, reason: string, value?: unknown): never {
    throw new ControlValidationError(field, `TABLE_${table}_${reason}`, `documented Table ${table} control failed`, value);
}
/** Read a required decimal operand and reject negative values. [RC_IITP.IS_V7.9 Tables63,65–66 pp.79–81] */
function decimal(value: unknown, field: string, table: number, positive = false): ExactDecimal {
    if (typeof value !== 'string' && typeof value !== 'number')
        fail(table, field, 'REQUIRED', value);
    const parsed = ExactDecimal.from(value);
    if (parsed.compare('0') < 0 || positive && parsed.compare('0') === 0)
        fail(table, field, positive ? 'RANGE' : 'NEGATIVE', value);
    return parsed;
}
/** Require a numeric string in one of the documented lengths. [RC_IITP.IS_V7.9 Tables64,65 pp.79–81] */
function numericString(value: unknown, field: string, table: number, lengths: readonly number[]): void {
    if (typeof value !== 'string' || !/^\d+$/.test(value) || !lengths.includes(value.length))
        fail(table, field, 'FORMAT', value);
}
/** Select the numeric invoice pattern. [RC_IITP.IS_V7.9 Tables63–66 pp.79–81] */
function pattern(invoice: Invoice): number { return Number(invoice.header.inp); }
/** Validate gold purity and its required presence in the gold pattern. [RC_IITP.IS_V7.9 §8-61/Table63 p.79] */
export function validateTable63(invoice: Invoice): void {
    for (const [index, line] of invoice.body.entries()) {
        if (pattern(invoice) !== 3)
            continue;
        const field = `body[${index}].cui`;
        if (line.cui === undefined)
            fail(63, field, 'REQUIRED');
        const purity = decimal(line.cui, field, 63, true);
        if (purity.compare('1000') > 0)
            fail(63, field, 'RANGE', line.cui);
    }
}
/** Validate the optional travel-agency economic identifier. [RC_IITP.IS_V7.9 §8-62/Table64 p.80] */
export function validateTable64(invoice: Invoice): void {
    if (invoice.header.tinc !== undefined)
        numericString(invoice.header.tinc, 'header.tinc', 64, [11, 14]);
}
/** Validate currency-sale purchase rate against the sale rate. [RC_IITP.IS_V7.9 §8-63/Table65 p.80] */
export function validateTable65(invoice: Invoice): void {
    if (pattern(invoice) !== 2)
        return;
    for (const [index, line] of invoice.body.entries()) {
        const cpr = decimal(line.cpr, `body[${index}].cpr`, 65, true);
        const exr = decimal(line.exr, `body[${index}].exr`, 65, true);
        if (cpr.compare(exr) >= 0)
            fail(65, `body[${index}].cpr`, 'RANGE', line.cpr);
    }
}
/** Validate the currency-sale taxable-base interval. [RC_IITP.IS_V7.9 §8-64/Table66 p.81] */
export function validateTable66(invoice: Invoice): void {
    if (pattern(invoice) !== 2)
        return;
    for (const [index, line] of invoice.body.entries()) {
        const field = `body[${index}]`;
        const cfee = decimal(line.cfee, `${field}.cfee`, 66, true);
        const exr = decimal(line.exr, `${field}.exr`, 66, true);
        const cpr = decimal(line.cpr, `${field}.cpr`, 66, true);
        const base = decimal(line.sovat, `${field}.sovat`, 66);
        if (cpr.compare(exr) >= 0)
            fail(66, `${field}.cpr`, 'RANGE', line.cpr);
        const minimum = cfee.multiply(exr.subtract(cpr));
        const maximum = cfee.multiply(exr);
        if (base.compare(minimum) < 0 || base.compare(maximum) > 0)
            fail(66, `${field}.sovat`, 'RANGE', line.sovat);
    }
}
/** Run gold/currency presence controls and the frozen Phase 2 pattern validators. [RC_IITP.IS_V7.9 Tables63–66 pp.79–81] */
export function validateGoldCurrencyTables(invoice: Invoice, context: BodyControlContext = {}): void {
    validateTable63(invoice);
    validateTable64(invoice);
    validateTable65(invoice);
    validateTable66(invoice);
    void context;
    if (pattern(invoice) === 3)
        for (const line of invoice.body)
            validateGoldLine(line);
    if (pattern(invoice) === 2)
        for (const line of invoice.body)
            validateCurrencyLine(line);
}
