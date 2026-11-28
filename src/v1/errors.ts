import { ProtocolError } from '../diagnostics/errors.js';
/** Legacy V1 error envelopes retain error codes without retaining remote
 * messages that can echo private request values. Reference: Java SDK
 * TaxCollectionApiException and V1 errors/result.errors envelope. [RC_TXPS.EC_V02 §§2–3 pp.4–33; JAVA-GUIDE pp.22–24] */
export class V1ServiceError extends ProtocolError {
    readonly httpStatus: number;
    readonly errorCodes: readonly string[];
    /** Capture only bounded numeric service codes, including leading zeros. [RC_TXPS.EC_V02 §§2–3 pp.4–33] */
    constructor(httpStatus: number, errors: readonly unknown[]) {
        super(`V1 service request failed (HTTP ${httpStatus})`);
        this.httpStatus = httpStatus;
        this.errorCodes = Object.freeze(errors.flatMap(error => {
            if (!error || typeof error !== 'object' || !('code' in error))
                return [];
            const code = error.code;
            return typeof code === 'string' && /^\d{1,12}$/.test(code) ? [code] : [];
        }));
    }
}
