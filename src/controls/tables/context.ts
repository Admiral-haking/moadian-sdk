import type { Invoice } from '../../model/invoice.js';
import { ContractGapError, ValidationError } from '../../diagnostics/errors.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
/** Caller-supplied authoritative facts/policy; these are validation inputs, never invoice wire fields. [RC_IITP.IS_V7.9 Tables 3–14 p.24–38] */
export interface ControlContext {
    /** Receive zero-rate eligibility observations without turning them into invoice rejection. [RC_IITP.IS_V7.9 Table12 p.36; Table13 p.37] */
    onNotice?: (notice: EligibilityNotice) => void;
    /** Explicit comparison time in Unix milliseconds; current time is used if omitted. [Table4 p.25] */ now?: number;
    /** Submission time in Unix milliseconds. [Tables4–5 p.25–28] */ submissionAt?: number;
    /** Applicable officially announced issue/submission interval; no number is invented. [Tables4–5 p.25–28] */ allowedIssueDelayMs?: number;
    /** Authoritative reference-invoice snapshot. [Table8 p.30] */ reference?: Invoice;
    /** Previous allocated serial for this fiscal memory. [Table7 p.29] */ previousSerial?: string;
    /** Previously allocated serials, scoped to fiscal memory by caller. [Table7 p.29] */ usedSerials?: ReadonlySet<string>;
    /** Corrective customs declaration has changed. [Table13 p.37] */ customsDeclarationCorrected?: boolean;
    /** Domestic passenger residency needed by airline rule12. [Table11 p.35] */ passengerResident?: boolean;
    /** Caller requests buyer tax-credit treatment for airline transaction. [Table11 p.35] */ buyerTaxCreditRequested?: boolean;
    /** Foreign-exchange customer has a unified identifier. [Table11 p.35] */ foreignBuyerHasUnifiedId?: boolean;
    /** Seller is a commissioned intermediary in a chain sale. [Table11 p.35] */ chainCommissionSeller?: boolean;
    /** Exact external rule predicate; false rejects, absent/unknown requires authoritative evidence. [Tables3–14 p.24–38] */
    check?: (table: number, rule: number, invoice: Invoice, lineIndex?: number) => boolean | undefined;
}
/** A configured checker/snapshot is required for nonlocal authority checks; the SDK never manufactures proof. [Contract C-7,C-8,C-10; RC_IITP.IS_V7.9 Tables3–14 p.24–38] */
export class ExternalEvidenceRequiredError extends ContractGapError {
    /** Control table requiring authoritative data. [Contract C-8] */ readonly table: number;
    /** Printed rule number requiring proof. [Contract C-8] */ readonly rule: number;
    /** Keep missing caller evidence explicit without inventing a validation result. [Contract C-7,C-8] */
    constructor(table: number, rule: number, gap: 'UG-01' | 'UG-11' = 'UG-11') {
        const field = `table${table}.rule${rule}`;
        super(gap, {
            field,
            code: 'AUTHORITY_EVIDENCE_REQUIRED',
            message: `AUTHORITY_EVIDENCE_REQUIRED: caller/server evidence required for Table ${table}, rule ${rule}`,
        });
        this.table = table;
        this.rule = rule;
    }
}
/** Check a named printed external rule without substituting a local heuristic. [RC_IITP.IS_V7.9 Tables3–14 p.24–38] */
export function external(context: ControlContext, table: number, rule: number, invoice: Invoice, lineIndex?: number): void {
    const result = context.check?.(table, rule, invoice, lineIndex);
    if (result === undefined)
        throw new ExternalEvidenceRequiredError(table, rule, table === 3 && rule === 1 ? 'UG-01' : 'UG-11');
    if (result !== true)
        throw new ControlValidationError(`table${table}.rule${rule}`, `TABLE_${table}_RULE_${rule}`, 'authoritative reference comparison failed');
}
/** Require explicit policy input instead of guessing an announced interval. [RC_IITP.IS_V7.9 Tables4–5 p.25–28] */
export function policyNumber(value: number | undefined, field: string): number {
    if (value === undefined || !Number.isSafeInteger(value) || value < 0)
        throw new ControlValidationError(field, 'CONTROL_CONTEXT_REQUIRED', 'explicit nonnegative safe-integer policy input required');
    return value;
}
/** A source-defined systemic-benefit observation, distinct from invoice invalidity. [RC_IITP.IS_V7.9 Table12 p.36; Table13 p.37] */
export interface EligibilityNotice {
    /** Printed source table. [Contract C-8] */ table: number;
    /** Printed source rule. [Contract C-8] */ rule: number;
    /** No match proof is not a rejection verdict. [RC_IITP.IS_V7.9 Table12 p.36] */ status: 'unconfirmed' | 'mismatch';
    /** Scope of the observation. [RC_IITP.IS_V7.9 Tables12–13 p.36–37] */ kind: 'systemic-zero-rate';
}
/** Preserve eligibility-only conditions as observations. [RC_IITP.IS_V7.9 Tables12–13 p.36–37] */
export function observeEligibility(context: ControlContext, table: number, rule: number, invoice: Invoice, lineIndex?: number): void {
    const result = context.check?.(table, rule, invoice, lineIndex);
    if (result !== true)
        context.onNotice?.({ table, rule, status: result === false ? 'mismatch' : 'unconfirmed', kind: 'systemic-zero-rate' });
}
