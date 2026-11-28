import type { Invoice, InvoicePayment, DecimalInput } from '../../model/invoice.js';
import { ExactDecimal } from '../../decimal/exact.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
/** Raise a table-local payment diagnostic without retaining sensitive payment values. [RC_IITP.IS_V7.9 Tables54–62 pp.74–78] */
function fail(table: number, field: string, reason: string, value?: unknown): never {
    throw new ControlValidationError(field, `TABLE_${table}_${reason}`, `documented Table ${table} control failed`, value);
}
/** Select payment rows and enforce the type-three presence condition. [RC_IITP.IS_V7.9 Tables54–62 pp.74–78] */
function rows(invoice: Invoice, table: number, required: boolean): readonly InvoicePayment[] {
    if (required && invoice.payments.length === 0)
        fail(table, 'payments', 'REQUIRED');
    return invoice.payments;
}
/** Check whether the invoice uses the type-three electronic payment-device condition. [RC_IITP.IS_V7.9 Tables54–61 p.74–77] */
function typeThree(invoice: Invoice): boolean { return Number(invoice.header.inty) === 3; }
/** Require a numeric identifier with an exact or maximum digit count. [RC_IITP.IS_V7.9 Tables54–60 pp.74–76] */
function numericIdentifier(value: unknown, field: string, table: number, length: number, maximum = false): void {
    const valid = typeof value === 'string' && /^\d+$/.test(value) && (maximum ? value.length <= length : value.length === length);
    if (!valid)
        fail(table, field, 'FORMAT', value);
}
/** Require a payment field while preserving the exact field path. [RC_IITP.IS_V7.9 Tables54–62 pp.74–78] */
function required(value: unknown, field: string, table: number): void {
    if (value === undefined || value === null || value === '')
        fail(table, field, 'REQUIRED', value);
}
/** Read a nonnegative payment amount. [RC_IITP.IS_V7.9 Table62 pp.77–78] */
function amount(value: DecimalInput | undefined, field: string, table: number): ExactDecimal {
    required(value, field, table);
    if (typeof value !== 'string' && typeof value !== 'number')
        fail(table, field, 'FORMAT', value);
    const parsed = ExactDecimal.from(value);
    if (parsed.compare('0') < 0)
        fail(table, field, 'NEGATIVE', value);
    return parsed;
}
/** Validate the payment-switch number for type-three electronic invoices. [RC_IITP.IS_V7.9 §8-52/Table54 p.74] */
export function validateTable54(invoice: Invoice): void {
    for (const [index, payment] of rows(invoice, 54, typeThree(invoice)).entries()) {
        if (typeThree(invoice)) {
            required(payment.iinn, `payments[${index}].iinn`, 54);
            numericIdentifier(payment.iinn, `payments[${index}].iinn`, 54, 9);
        }
    }
}
/** Validate the merchant-acquirer number for type-three electronic invoices. [RC_IITP.IS_V7.9 §8-53/Table55 p.74] */
export function validateTable55(invoice: Invoice): void {
    for (const [index, payment] of rows(invoice, 55, typeThree(invoice)).entries()) {
        if (typeThree(invoice)) {
            required(payment.acn, `payments[${index}].acn`, 55);
            numericIdentifier(payment.acn, `payments[${index}].acn`, 55, 14);
        }
    }
}
/** Validate the terminal number for type-three electronic invoices. [RC_IITP.IS_V7.9 §8-54/Table56 p.75] */
export function validateTable56(invoice: Invoice): void {
    for (const [index, payment] of rows(invoice, 56, typeThree(invoice)).entries()) {
        if (typeThree(invoice)) {
            required(payment.trmn, `payments[${index}].trmn`, 56);
            numericIdentifier(payment.trmn, `payments[${index}].trmn`, 56, 8);
        }
    }
}
/** Validate the enumerated payment method. [RC_IITP.IS_V7.9 §8-55/Table57 p.75] */
export function validateTable57(invoice: Invoice): void {
    for (const [index, payment] of rows(invoice, 57, typeThree(invoice)).entries()) {
        required(payment.pmt, `payments[${index}].pmt`, 57);
        const value = Number(payment.pmt);
        if (!Number.isInteger(value) || value < 1 || value > 8)
            fail(57, `payments[${index}].pmt`, 'VALUE', payment.pmt);
    }
}
/** Validate the tracking/reference number for type-three electronic invoices. [RC_IITP.IS_V7.9 §8-56/Table58 p.76] */
export function validateTable58(invoice: Invoice): void {
    for (const [index, payment] of rows(invoice, 58, typeThree(invoice)).entries()) {
        if (typeThree(invoice)) {
            required(payment.trn, `payments[${index}].trn`, 58);
            numericIdentifier(payment.trn, `payments[${index}].trn`, 58, 14, true);
        }
    }
}
/** Validate the payer card number for type-three electronic invoices. [RC_IITP.IS_V7.9 §8-57/Table59 p.76] */
export function validateTable59(invoice: Invoice): void {
    for (const [index, payment] of rows(invoice, 59, typeThree(invoice)).entries()) {
        if (typeThree(invoice)) {
            required(payment.pcn, `payments[${index}].pcn`, 59);
            numericIdentifier(payment.pcn, `payments[${index}].pcn`, 59, 16);
        }
    }
}
/** Validate the payer identity number for type-three electronic invoices. [RC_IITP.IS_V7.9 §8-58/Table60 p.76] */
export function validateTable60(invoice: Invoice): void {
    for (const [index, payment] of rows(invoice, 60, typeThree(invoice)).entries()) {
        if (typeThree(invoice)) {
            required(payment.pid, `payments[${index}].pid`, 60);
            numericIdentifier(payment.pid, `payments[${index}].pid`, 60, 12, true);
        }
    }
}
/** Validate the thirteen-digit Unix payment timestamp. [RC_IITP.IS_V7.9 §8-59/Table61 p.77] */
export function validateTable61(invoice: Invoice): void {
    for (const [index, payment] of rows(invoice, 61, typeThree(invoice)).entries()) {
        if (typeThree(invoice)) {
            required(payment.pdt, `payments[${index}].pdt`, 61);
            numericIdentifier(payment.pdt, `payments[${index}].pdt`, 61, 13);
        }
    }
}
/** Validate payment amount, invoice-total bound, and the explicit credit-settlement zero rule. [RC_IITP.IS_V7.9 §8-60/Table62 pp.77–78] */
export function validateTable62(invoice: Invoice): void {
    const paymentRows = rows(invoice, 62, false);
    for (const [index, payment] of paymentRows.entries()) {
        if (payment.pv === undefined)
            continue;
        const value = amount(payment.pv, `payments[${index}].pv`, 62);
        if (invoice.header.tbill !== undefined) {
            const bill = amount(invoice.header.tbill, 'header.tbill', 62);
            if (value.compare(bill) > 0)
                fail(62, `payments[${index}].pv`, 'BOUND', payment.pv);
        }
        if (Number(invoice.header.setm) === 2 && value.compare('0') !== 0)
            fail(62, `payments[${index}].pv`, 'CREDIT', payment.pv);
    }
}
/** Run payment controls in their source order. [RC_IITP.IS_V7.9 Tables54–62 pp.74–78] */
export function validatePaymentTables(invoice: Invoice): void {
    validateTable54(invoice);
    validateTable55(invoice);
    validateTable56(invoice);
    validateTable57(invoice);
    validateTable58(invoice);
    validateTable59(invoice);
    validateTable60(invoice);
    validateTable61(invoice);
    validateTable62(invoice);
}
