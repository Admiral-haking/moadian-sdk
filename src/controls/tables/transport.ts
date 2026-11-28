import type { Invoice } from '../../model/invoice.js';
import { validateShippingGoods } from '../shipping-goods.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
import { ContractGapError } from '../../diagnostics/errors.js';
import type { BodyControlContext } from './body.js';
/** Raise a transport-table diagnostic without retaining transport identifiers. [RC_IITP.IS_V7.9 Tables67–80 pp.82–88] */
function fail(table: number, field: string, reason: string, value?: unknown): never {
    throw new ControlValidationError(field, `TABLE_${table}_${reason}`, `documented Table ${table} control failed`, value);
}
/** Select the waybill invoice pattern. [RC_IITP.IS_V7.9 Tables67–80 pp.82–88] */
function waybill(invoice: Invoice): boolean { return Number(invoice.header.inp) === 8; }
/** Require a numeric string with an exact or maximum length. [RC_IITP.IS_V7.9 Tables67–75,77,79 pp.82–87] */
function numeric(value: unknown, field: string, table: number, lengths: readonly number[], maximum = false): void {
    const valid = typeof value === 'string' && /^\d+$/.test(value) && (maximum ? value.length <= lengths[0]! : lengths.includes(value.length));
    if (!valid)
        fail(table, field, 'FORMAT', value);
}
/** Require a pattern-specific header field. [RC_IITP.IS_V7.9 Tables67–77,79–80 pp.82–88] */
function required(value: unknown, field: string, table: number): void {
    if (value === undefined || value === null || value === '')
        fail(table, field, 'REQUIRED', value);
}
/** Report missing product-bank evidence for transported goods without guessing a match. [Contract C-7,C-10; RC_IITP.IS_V7.9 §8-77/Table79 p.87] */
function productBankGap(field: string): never {
    throw new ContractGapError('UG-11', {
        field,
        code: 'TABLE_79_PRODUCT_BANK_UNAVAILABLE',
        message: 'TABLE_79_PRODUCT_BANK_UNAVAILABLE: authoritative product/service bank is required',
    });
}
/** Validate waybill number. [RC_IITP.IS_V7.9 §8-65/Table67 p.82] */
export function validateTable67(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    required(invoice.header.lno, 'header.lno', 67);
    numeric(invoice.header.lno, 'header.lno', 67, [18], true);
}
/** Validate the conditional reference waybill number. [RC_IITP.IS_V7.9 §8-66/Table68 p.82] */
export function validateTable68(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    if (Number(invoice.header.ins) === 3)
        required(invoice.header.lrno, 'header.lrno', 68);
    if (invoice.header.lrno !== undefined)
        numeric(invoice.header.lrno, 'header.lrno', 68, [18], true);
}
/** Validate origin country code. [RC_IITP.IS_V7.9 §8-67/Table69 p.82] */
export function validateTable69(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    required(invoice.header.ocu, 'header.ocu', 69);
    numeric(invoice.header.ocu, 'header.ocu', 69, [3]);
}
/** Validate origin city when the origin country is Iran. [RC_IITP.IS_V7.9 §8-68/Table70 p.83] */
export function validateTable70(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    if (invoice.header.ocu === '364')
        required(invoice.header.oci, 'header.oci', 70);
    if (invoice.header.oci !== undefined)
        numeric(invoice.header.oci, 'header.oci', 70, [5], true);
}
/** Validate destination country code. [RC_IITP.IS_V7.9 §8-69/Table71 p.84] */
export function validateTable71(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    required(invoice.header.dco, 'header.dco', 71);
    numeric(invoice.header.dco, 'header.dco', 71, [3]);
}
/** Validate destination city when the destination country is Iran. [RC_IITP.IS_V7.9 §8-70/Table72 p.84] */
export function validateTable72(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    if (invoice.header.dco === '364')
        required(invoice.header.dci, 'header.dci', 72);
    if (invoice.header.dci !== undefined)
        numeric(invoice.header.dci, 'header.dci', 72, [5], true);
}
/** Validate sender identity length. [RC_IITP.IS_V7.9 §8-71/Table73 p.85] */
export function validateTable73(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    required(invoice.header.tid, 'header.tid', 73);
    numeric(invoice.header.tid, 'header.tid', 73, [10, 11, 12]);
}
/** Validate receiver identity length. [RC_IITP.IS_V7.9 §8-72/Table74 p.85] */
export function validateTable74(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    required(invoice.header.rid, 'header.rid', 74);
    numeric(invoice.header.rid, 'header.rid', 74, [10, 11, 12]);
}
/** Validate the four documented transport types. [RC_IITP.IS_V7.9 §8-73/Table75 p.86] */
export function validateTable75(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    required(invoice.header.lt, 'header.lt', 75);
    const value = Number(invoice.header.lt);
    if (!Number.isInteger(value) || value < 1 || value > 4)
        fail(75, 'header.lt', 'VALUE', invoice.header.lt);
}
/** Validate transport fleet identifier. [RC_IITP.IS_V7.9 §8-74/Table76 p.86] */
export function validateTable76(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    required(invoice.header.cno, 'header.cno', 76);
    if (typeof invoice.header.cno !== 'string' || !/^[A-Za-z0-9]+$/.test(invoice.header.cno) || invoice.header.cno.length > 20)
        fail(76, 'header.cno', 'FORMAT', invoice.header.cno);
}
/** Validate road-driver identity when road transport is selected. [RC_IITP.IS_V7.9 §8-75/Table77 p.87] */
export function validateTable77(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    if (Number(invoice.header.lt) === 1)
        required(invoice.header.did, 'header.did', 77);
    if (invoice.header.did !== undefined)
        numeric(invoice.header.did, 'header.did', 77, [10, 12]);
}
/** Validate HeaderDto.sg/ShippingGoodDto array shape. [RC_IITP.IS_V7.9 §8-76/Table78 p.87; supplied Java SDK] */
export function validateTable78(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    validateShippingGoods(invoice.header.sg);
}
/** Validate nested goods IDs with a flattened compatibility fallback. [RC_IITP.IS_V7.9 §8-77/Table79 p.87] */
export function validateTable79(invoice: Invoice, context: BodyControlContext = {}): void {
    if (!waybill(invoice))
        return;
    if (invoice.header.sg !== undefined) {
        validateShippingGoods(invoice.header.sg);
        if (!context.productBankCheck)
            productBankGap('header.sg');
        invoice.header.sg.forEach((goods, index) => {
            if (context.productBankCheck!(goods.sgid, invoice, -1) !== true)
                fail(79, `header.sg[${index}].sgid`, 'PRODUCT_BANK_MISMATCH', goods.sgid);
        });
        return;
    }
    required(invoice.header.sgid, 'header.sgid', 79);
    const sgid = invoice.header.sgid;
    numeric(sgid, 'header.sgid', 79, [13]);
    if (!context.productBankCheck)
        productBankGap('header.sgid');
    if (context.productBankCheck(sgid as string, invoice, -1) !== true)
        fail(79, 'header.sgid', 'PRODUCT_BANK_MISMATCH', sgid);
}
/** Validate nested descriptions with a flattened compatibility fallback. [RC_IITP.IS_V7.9 §8-78/Table80 p.88] */
export function validateTable80(invoice: Invoice): void {
    if (!waybill(invoice))
        return;
    if (invoice.header.sg !== undefined) {
        validateShippingGoods(invoice.header.sg);
        return;
    }
    required(invoice.header.sgt, 'header.sgt', 80);
    if (typeof invoice.header.sgt !== 'string' || [...invoice.header.sgt].length > 400)
        fail(80, 'header.sgt', 'LENGTH', invoice.header.sgt);
}
/** Run waybill controls in source order using recovered goods-array schema. [RC_IITP.IS_V7.9 Tables67–80 pp.82–88] */
export function validateTransportTables(invoice: Invoice, context: BodyControlContext = {}): void {
    validateTable67(invoice);
    validateTable68(invoice);
    validateTable69(invoice);
    validateTable70(invoice);
    validateTable71(invoice);
    validateTable72(invoice);
    validateTable73(invoice);
    validateTable74(invoice);
    validateTable75(invoice);
    validateTable76(invoice);
    validateTable77(invoice);
    validateTable78(invoice);
    validateTable79(invoice, context);
    validateTable80(invoice);
}
