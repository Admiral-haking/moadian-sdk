import { ValidationError, type FieldError } from './errors.js';
/** Local control diagnostic; code is an SDK rule identity, not an invented RC_TXPS remote code. [Contract C-8; RC_TXPS.EC_V02 §3 Table 7 p.18–21] */
export class ControlValidationError extends ValidationError {
    /** Stable local rule identity, including MU_NOT_IN_LIST. [Contract C-8] */
    override readonly code: string;
    /** Offending local control value; no automatic logging. [Contract C-8] */
    readonly value: unknown;
    /** Source-compatible error identity for direct documented mappings, when established. [RC_TXPS.EC_V02 Table 9 p.32–33] */
    readonly taxCode: string | undefined;
    /** Construct an additive typed validation diagnostic. [Contract C-8] */
    constructor(field: string, code: string, message: string, value?: unknown, taxCode?: string, fieldErrors?: readonly FieldError[]) {
        super(field, message, fieldErrors ?? [ControlValidationError.detail(field, code, value, taxCode)]);
        this.code = code;
        this.value = value;
        this.taxCode = taxCode;
    }
    /** Build a field detail without retaining absent optional properties. [Contract C-8] */
    private static detail(field: string, code: string, value?: unknown, taxCode?: string): FieldError {
        const detail: {
            field: string;
            code: string;
            value?: unknown;
            taxCode?: string;
        } = { field, code };
        if (value !== undefined)
            detail.value = value;
        if (taxCode !== undefined)
            detail.taxCode = taxCode;
        return detail;
    }
}
/** Compatibility name requested by the completion brief; same SDK-local error class. [Contract C-8] */
export { ControlValidationError as AmadastValidationError };
