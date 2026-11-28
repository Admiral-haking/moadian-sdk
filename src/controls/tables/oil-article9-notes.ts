import type { Invoice } from '../../model/invoice.js';
import { ExactDecimal } from '../../decimal/exact.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
import { external, type ControlContext } from './context.js';
import type { BodyControlContext } from './body.js';
/** Raise an oil, Article 9 or note diagnostic. [RC_IITP.IS_V7.9 Tables85–88 pp.91–94] */
function fail(table: number, field: string, reason: string, value?: unknown): never {
    throw new ControlValidationError(field, `TABLE_${table}_${reason}`, `documented Table ${table} control failed`, value);
}
/** Select the petroleum-products refining/distribution pattern. [RC_IITP.IS_V7.9 Table85 pp.91–92] */
function oil(invoice: Invoice): boolean { return Number(invoice.header.inp) === 9; }
/** Require an optional text field to stay within its source length. [RC_IITP.IS_V7.9 Tables87–88 p.94] */
function note(value: unknown, field: string, table: number): void {
    if (value !== undefined && (typeof value !== 'string' || [...value].length > 30))
        fail(table, field, 'LENGTH', value);
}
/** Validate the petroleum VAT base and require authoritative goods-bank evidence for its applicability/match. [RC_IITP.IS_V7.9 §8-83/Table85 pp.91–92] */
export function validateTable85(invoice: Invoice, context: BodyControlContext = {}): void {
    if (!oil(invoice))
        return;
    for (const [index, line] of invoice.body.entries()) {
        if (line.sstid === undefined) {
            external(context, 85, 1, invoice, index);
            continue;
        }
        if (context.oilVatBaseApplicable !== undefined) {
            const applicable = context.oilVatBaseApplicable(line.sstid, invoice, index);
            if (applicable === undefined) {
                external(context, 85, 1, invoice, index);
                continue;
            }
            if (!applicable) {
                if (line.vba !== undefined)
                    fail(85, `body[${index}].vba`, 'OUT_OF_PATTERN', line.vba);
                continue;
            }
            if (line.vba === undefined)
                fail(85, `body[${index}].vba`, 'REQUIRED');
        }
        else if (line.vba === undefined) {
            external(context, 85, 1, invoice, index);
            continue;
        }
        const value = ExactDecimal.from(line.vba);
        if (value.compare('0') < 0)
            fail(85, `body[${index}].vba`, 'NEGATIVE', line.vba);
        if (context.oilVatBaseCheck === undefined) {
            external(context, 85, 1, invoice, index);
            continue;
        }
        const result = context.oilVatBaseCheck(line.sstid, value.toString(), invoice, index);
        if (result === undefined) {
            external(context, 85, 1, invoice, index);
            continue;
        }
        if (result !== true)
            fail(85, `body[${index}].vba`, 'MISMATCH', line.vba);
    }
}
/** Validate the Article 9 marker from explicit submission timing and policy context. [RC_IITP.IS_V7.9 §8-84/Table86 pp.92–93] */
export function validateTable86(invoice: Invoice, context: BodyControlContext = {}): void {
    if (invoice.header.insr === undefined && context.submissionAt === undefined && context.allowedIssueDelayMs === undefined)
        return;
    if (context.submissionAt === undefined || context.allowedIssueDelayMs === undefined) {
        external(context as ControlContext, 86, 1, invoice);
        return;
    }
    const issued = Number(invoice.header.indatim);
    if (!Number.isSafeInteger(issued) || context.submissionAt < issued)
        fail(86, 'header.insr', 'TIME', invoice.header.insr);
    const late = context.submissionAt - issued > context.allowedIssueDelayMs;
    if (late) {
        if (Number(invoice.header.insr) !== 1)
            fail(86, 'header.insr', 'VALUE', invoice.header.insr);
        if (invoice.header.indati2m === undefined)
            fail(86, 'header.indati2m', 'REQUIRED');
    }
    else if (invoice.header.insr !== undefined)
        fail(86, 'header.insr', 'OUT_OF_PATTERN', invoice.header.insr);
}
/** Validate the optional first invoice note. [RC_IITP.IS_V7.9 §8-85/Table87 p.94] */
export function validateTable87(invoice: Invoice): void {
    note(invoice.header.nti1, 'header.nti1', 87);
}
/** Validate the optional second invoice note. [RC_IITP.IS_V7.9 §8-86/Table88 p.94] */
export function validateTable88(invoice: Invoice): void {
    note(invoice.header.nti2, 'header.nti2', 88);
}
/** Run petroleum, Article 9 and note controls in source order. [RC_IITP.IS_V7.9 Tables85–88 pp.91–94] */
export function validateOilArticle9NotesTables(invoice: Invoice, context: BodyControlContext = {}): void {
    validateTable85(invoice, context);
    validateTable86(invoice, context);
    validateTable87(invoice);
    validateTable88(invoice);
}
