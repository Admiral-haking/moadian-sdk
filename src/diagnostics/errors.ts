import { DocumentedErrorCode } from './codes.js';
/** Safe local diagnostic categories, distinct from remote codes. [Contract C-7] */
export type ErrorCategory = 'validation' | 'crypto' | 'api' | 'unknown' | 'contract-gap' | 'transport' | 'protocol';
/** Safe field-level validation detail used by single and aggregate diagnostics. [Contract C-8; RC_TXPS.EC_V02 Tables7–9 pp.18–33] */
export interface FieldError {
    /** Normalized submitted-field path, without the submitted value. [Contract C-8] */
    readonly field: string;
    /** SDK-local or directly documented diagnostic identity. [Contract C-7,C-8] */
    readonly code: string;
    /** Sanitized offending value when the source control already exposes one. [Contract C-8] */
    readonly value?: unknown;
    /** Direct source error identity where one is established. [RC_TXPS.EC_V02 Table9 pp.32–33] */
    readonly taxCode?: string;
}
/** Base typed boundary error. Carries no payload, credentials or raw cause. [Contract C-7] */
export class MoadianError extends Error {
    /** Safe category. [Contract C-7] */
    readonly category: ErrorCategory;
    /** Safe diagnostic identifier, not an invented remote tax code. [Contract C-7] */
    readonly code: string;
    /** Construct a sanitized boundary error. [Contract C-7] */
    constructor(category: ErrorCategory, code: string, message: string) {
        super(message);
        this.name = new.target.name;
        this.category = category;
        this.code = code;
    }
}
/** Safe construction options for an unresolved documentary boundary. [Contract C-7,C-8,C-10] */
export interface ContractGapOptions {
    /** Normalized field path associated with the missing contract evidence. [Contract C-8] */
    readonly field?: string;
    /** Stable local diagnostic identity for the boundary. [Contract C-7,C-8] */
    readonly code?: string;
    /** Sanitized diagnostic message; never include credentials or raw authority data. [Contract C-7] */
    readonly message?: string;
    /** Safe offending value, only when a caller-owned control already exposes one. [Contract C-8] */
    readonly value?: unknown;
}
/** Missing/contradictory documentary behavior. [Contract C-7,C-8,C-10] */
export class ContractGapError extends MoadianError {
    /** Residual register entry. [Contract C-10] */
    readonly gap: string;
    /** Safe field path for aggregate validation. [Contract C-8] */
    readonly field: string;
    /** One safe detail so collectors preserve a contract boundary. [Contract C-8] */
    readonly fieldErrors: readonly FieldError[];
    /** Name the exact residual gap. [Contract C-10] */
    constructor(gap: string, options: ContractGapOptions = {}) {
        const field = options.field ?? 'contract';
        const code = options.code ?? gap;
        super('contract-gap', code, options.message ?? `Documentary contract gap: ${gap}`);
        this.gap = gap;
        this.field = field;
        const detail: FieldError = options.value === undefined ? { field, code } : { field, code, value: options.value };
        this.fieldErrors = Object.freeze([detail]);
    }
}
/** Local input/control diagnostic; no remote acceptance claim. [Contract C-8] */
export class ValidationError extends MoadianError {
    /** Safe field path, never the submitted value. [Contract C-8] */
    readonly field: string;
    /** One detail for a direct error, or all details for an aggregate. [Contract C-8] */
    readonly fieldErrors: readonly FieldError[];
    /** Report a local control failure. [Contract C-8] */
    constructor(field: string, rule: string, fieldErrors?: readonly FieldError[]) {
        super('validation', 'LOCAL_VALIDATION', `${field}: ${rule}`);
        this.field = field;
        this.fieldErrors = Object.freeze(fieldErrors ? [...fieldErrors] : [{ field, code: 'LOCAL_VALIDATION' }]);
    }
}
/** Key/signature/encryption failure without credential-bearing causes. [Contract C-3, C-4] */
export class CryptoError extends MoadianError {
    /** Use a fixed diagnostic message, never exception text containing key input. [Contract C-3] */
    constructor(message = 'Cryptographic operation failed') { super('crypto', 'LOCAL_CRYPTO', message); }
}
/** Unexpected response structure; raw body is never attached. [Contract C-7] */
export class ProtocolError extends MoadianError {
    /** Report only a safe field name or shape. [Contract C-7] */
    constructor(message = 'Response does not match the reviewed contract') { super('protocol', 'LOCAL_PROTOCOL', message); }
}
/** Network failure; no automatic retry or payload retention. [Contract C-7] */
export class TransportError extends MoadianError {
    /** Construct a sanitized network error. [Contract C-7] */
    constructor() { super('transport', 'LOCAL_TRANSPORT', 'HTTP exchange failed; outcome may be unknown'); }
}
/** Known remote catalogue code; message remains server-controlled and is not logged by SDK. [Contract C-7] */
export class ApiError extends MoadianError {
    /** HTTP response status. [RC_TXPS.EC_V02 §2.1 p.4] */
    readonly status: number;
    /** Every bounded code from the outer error array, in source order. [Contract C-7] */
    readonly errorCodes: readonly string[];
    /** Original message is intentionally not retained by default. [Contract C-7] */
    constructor(code: string, status: number, errorCodes: readonly string[] = [code]) { super('api', code, `Moadian API returned code ${code}`); this.status = status; this.errorCodes = Object.freeze([...errorCodes]); }
}
/** Uncatalogued code, retained without guessed semantics. [Contract C-7] */
export class UnknownError extends MoadianError {
    /** HTTP response status. [Contract C-7] */
    readonly status: number;
    /** Every bounded code from the outer error array, in source order. [Contract C-7] */
    readonly errorCodes: readonly string[];
    /** Preserve exact safe code identity. [Contract C-7] */
    constructor(code: string, status: number, errorCodes: readonly string[] = [code]) { super('unknown', code, 'Uncatalogued Moadian response'); this.status = status; this.errorCodes = Object.freeze([...errorCodes]); }
}
/** Map a remote identity without inventing retryability or copying server messages. [Contract C-7] */
export function mapApiError(code: string, status: number, errorCodes: readonly string[] = [code]): ApiError | UnknownError {
    return (Object.values(DocumentedErrorCode) as readonly string[]).includes(code) ? new ApiError(code, status, errorCodes) : new UnknownError(code, status, errorCodes);
}
