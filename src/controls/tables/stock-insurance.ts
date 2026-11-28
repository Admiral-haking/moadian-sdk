import type { Invoice } from '../../model/invoice.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
/** Raise a stock or insurance table diagnostic. [RC_IITP.IS_V7.9 Tables81–84 pp.89–91] */
function fail(table: number, field: string, reason: string, value?: unknown): never {
    throw new ControlValidationError(field, `TABLE_${table}_${reason}`, `documented Table ${table} control failed`, value);
}
/** Select the commodity-exchange invoice pattern. [RC_IITP.IS_V7.9 Tables81–82 pp.89–90] */
function stock(invoice: Invoice): boolean { return Number(invoice.header.inp) === 11; }
/** Select the insurance-services invoice pattern. [RC_IITP.IS_V7.9 Tables83–84 p.91] */
function insurance(invoice: Invoice): boolean { return Number(invoice.header.inp) === 13; }
/** Require a numeric string with a maximum length. [RC_IITP.IS_V7.9 Tables81–84 pp.89–91] */
function numeric(value: unknown, field: string, table: number, maximum: number): void {
    if (typeof value !== 'string' || !/^\d+$/.test(value) || value.length > maximum)
        fail(table, field, 'FORMAT', value);
}
/** Require a numeric string in a bounded length interval. [RC_IITP.IS_V7.9 Tables83–84 p.91] */
function bounded(value: unknown, field: string, table: number, minimum: number, maximum: number): void {
    if (typeof value !== 'string' || !/^\d+$/.test(value) || value.length < minimum || value.length > maximum)
        fail(table, field, 'FORMAT', value);
}
/** Validate the commodity-exchange sales announcement identifier. [RC_IITP.IS_V7.9 §8-79/Table81 p.89] */
export function validateTable81(invoice: Invoice): void {
    if (!stock(invoice))
        return;
    if (invoice.header.asn === undefined)
        fail(81, 'header.asn', 'REQUIRED');
    numeric(invoice.header.asn, 'header.asn', 81, 30);
}
/** Validate the commodity-exchange announcement date and its issue-date ordering. [RC_IITP.IS_V7.9 §8-80/Table82 p.90] */
export function validateTable82(invoice: Invoice): void {
    if (!stock(invoice))
        return;
    if (invoice.header.asd === undefined)
        fail(82, 'header.asd', 'REQUIRED');
    const raw = invoice.header.asd;
    const valid = typeof raw === 'number'
        ? Number.isSafeInteger(raw) && raw >= 0 && raw <= 99999
        : typeof raw === 'string' && /^\d{1,5}$/.test(raw);
    if (!valid)
        fail(82, 'header.asd', 'FORMAT', invoice.header.asd);
    const announcementDay = Number(raw);
    const issue = Number(invoice.header.indatim);
    if (!Number.isSafeInteger(issue) || issue < 0 || announcementDay > Math.floor(issue / 86400000))
        fail(82, 'header.asd', 'ORDER', invoice.header.asd);
}
/** Validate the original insurance-policy identifier. [RC_IITP.IS_V7.9 §8-81/Table83 p.91] */
export function validateTable83(invoice: Invoice): void {
    if (!insurance(invoice))
        return;
    if (invoice.header.in === undefined)
        fail(83, 'header.in', 'REQUIRED');
    bounded(invoice.header.in, 'header.in', 83, 9, 12);
}
/** Validate the insurance-policy endorsement identifier. [RC_IITP.IS_V7.9 §8-82/Table84 p.91] */
export function validateTable84(invoice: Invoice): void {
    if (!insurance(invoice))
        return;
    if (invoice.header.an === undefined)
        fail(84, 'header.an', 'REQUIRED');
    bounded(invoice.header.an, 'header.an', 84, 9, 12);
}
/** Run commodity-exchange and insurance controls in source order. [RC_IITP.IS_V7.9 Tables81–84 pp.89–91] */
export function validateStockInsuranceTables(invoice: Invoice): void {
    validateTable81(invoice);
    validateTable82(invoice);
    validateTable83(invoice);
    validateTable84(invoice);
}
