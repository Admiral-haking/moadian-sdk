import { createPrivateKey, KeyObject, randomUUID } from 'node:crypto';
import { CryptoError, ProtocolError, ValidationError } from '../diagnostics/errors.js';
import { signV1 } from './crypto.js';
import { encryptV1 } from './envelope.js';
import { V1ServiceError } from './errors.js';
import { parseV1InquiryResults, type V1InquiryResult } from './models.js';
import { parseV1ServerInformation, parseV1FiscalInformation, parseV1TaxpayerInformation, parseV1Receipts, type V1Receipt, type V1ServerInformation, type V1FiscalInformation, type V1TaxpayerInformation } from './models.js';
import { validateInvoice } from '../controls/invoice.js';
import type { Invoice } from '../model/invoice.js';
import type { BodyControlContext } from '../controls/tables/body.js';
import { hasTaxIdShape } from '../model/tax-id.js';
/** Caller owns tax-id/serial generation and durable UID tracking; legacy INVOICE.V01. [RC_TICS.IS_v1.6 §7 pp.19–33; JAVA-GUIDE pp.16–24] */
export interface V1Submission {
    /** Full controls when the invoice follows the shared reviewed field catalogue. */
    validationContext?: BodyControlContext;
    uid: string;
    invoice: {
        header: {
            taxid?: string;
        };
        body?: unknown[];
        payments?: unknown[];
    };
}
/** V1 configuration; credentials are caller-owned and never logged.
 * Reference: legacy GET_TOKEN live probe and taxapi@1.1.0 API modules. [RC_TICS.IS_v1.6 §§4–5 pp.6–12; JAVA-GUIDE pp.10–21] */
export interface V1Config {
    /** Full mode requires authority context for every submitted invoice. */
    validationMode?: 'local' | 'full';
    fiscalId: string;
    privateKey: string | Buffer | KeyObject;
    baseUrl?: string;
    fetch?: typeof globalThis.fetch;
}
/** Legacy V1 client. Separate from V2 JWS/certificate authentication.
 * Reference: taxapi@1.1.0 get-token.js and get-fiscalId.js. [RC_TICS.IS_v1.6 §§5–10 pp.9–45; JAVA-GUIDE pp.10–24] */
export class MoadianV1Client {
    #validationMode: 'local' | 'full';
    #key: KeyObject;
    #fiscalId: string;
    #base: string;
    #fetch: typeof globalThis.fetch;
    /** Validate configuration without exposing credential parsing failures. [RC_TICS.IS_v1.6 §§4–5 pp.6–12] */
    constructor(config: V1Config) {
        this.#validationMode = config.validationMode ?? 'local';
        if (!['local', 'full'].includes(this.#validationMode))
            throw new ValidationError('validationMode', 'local or full required');
        if (!/^[A-Z0-9]{6}$/.test(config.fiscalId))
            throw new ValidationError('fiscalId', 'six uppercase letters/digits required');
        let url: URL;
        try {
            url = new URL(config.baseUrl ?? 'https://tp.tax.gov.ir/req/api/self-tsp/');
        }
        catch {
            throw new ValidationError('baseUrl', 'valid HTTPS URL required');
        }
        if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
            throw new ValidationError('baseUrl', 'HTTPS URL without credentials/query/fragment required');
        this.#base = url.toString().replace(/\/?$/, '/');
        this.#fiscalId = config.fiscalId;
        this.#fetch = config.fetch ?? globalThis.fetch;
        try {
            this.#key = config.privateKey instanceof KeyObject ? config.privateKey : createPrivateKey(config.privateKey);
            if (this.#key.type !== 'private' || this.#key.asymmetricKeyType !== 'rsa')
                throw new Error();
        }
        catch {
            throw new CryptoError('V1 RSA private key required');
        }
    }
    /** Sign legacy request headers merged with packet values. Reference:
     * taxapi@1.1.0 merge.js and get-token.js; one request, no implicit retry. [RC_TICS.IS_v1.6 §§5–7 pp.9–33; RC_TXPS.EC_V02 §2.1 p.4] */
    async #request(purpose: string, data: unknown, token?: string, packets?: readonly unknown[]): Promise<unknown> {
        if (purpose !== 'GET_TOKEN' && purpose !== 'GET_SERVER_INFORMATION' && purpose !== 'GET_ECONOMIC_CODE_INFORMATION' && (typeof token !== 'string' || !token))
            throw new ValidationError('token', 'nonempty token required');
        const headers: Record<string, string> = { requestTraceId: randomUUID(), timestamp: String(Date.now()), 'Content-Type': 'application/json', accept: 'application/json' };
        if (token !== undefined) {
            if (!token || /[\r\n]/.test(token))
                throw new ValidationError('token', 'nonempty token required');
            headers.Authorization = `Bearer ${token}`;
        }
        const packet = { uid: randomUUID(), packetType: purpose, retry: false, data, encryptionKeyId: '', symmetricKey: '', iv: '', fiscalId: this.#fiscalId, dataSignature: '' };
        const merged = { requestTraceId: headers.requestTraceId, timestamp: headers.timestamp, ...(packets ? { packets } : packet), ...(token ? { Authorization: token } : {}) };
        const body = { time: Date.now(), ...(packets ? { packets } : { packet }), signature: signV1(merged, this.#key) };
        let response: Response;
        try {
            response = await this.#fetch(new URL(packets ? 'async/normal-enqueue' : `sync/${purpose}`, this.#base).toString(), { method: 'POST', headers, body: JSON.stringify(body), redirect: 'error' });
        }
        catch {
            throw new ProtocolError('V1 request failed; outcome is unknown and no retry was attempted');
        }
        let parsed: unknown;
        try {
            parsed = await response.json();
        }
        catch {
            if (!response.ok)
                throw new V1ServiceError(response.status, []);
            throw new ProtocolError('V1 response is not JSON');
        }
        if (!parsed || typeof parsed !== 'object')
            throw new ProtocolError('V1 response envelope required');
        const envelope = parsed as Record<string, unknown>;
        if (Array.isArray(envelope.errors) && envelope.errors.length)
            throw new V1ServiceError(response.status, envelope.errors);
        const result = envelope.result;
        if (packets && Array.isArray(result))
            return result;
        if (result && typeof result === 'object' && 'errors' in result && Array.isArray(result.errors) && result.errors.length)
            throw new V1ServiceError(response.status, result.errors);
        if (!response.ok)
            throw new V1ServiceError(response.status, []);
        if (!result || typeof result !== 'object' || !('data' in result))
            throw new ProtocolError('V1 result data required');
        return (result as {
            data: unknown;
        }).data;
    }
    /** Obtain caller-managed token; no automatic token persistence. Reference:
     * taxapi@1.1.0 get-token.js and successful production authentication probe. [RC_TICS.IS_v1.6 §5 pp.9–12; JAVA-GUIDE pp.10–15] */
    async getToken(): Promise<{
        token: string;
        expiresIn: number;
    }> {
        const data = await this.#request('GET_TOKEN', { username: this.#fiscalId });
        if (!data || typeof data !== 'object' || !('token' in data) || typeof data.token !== 'string' || !data.token || !('expiresIn' in data) || typeof data.expiresIn !== 'number')
            throw new ProtocolError('V1 token response malformed');
        return { token: data.token, expiresIn: data.expiresIn };
    }
    /** Read own fiscal-memory information. Reference: legacy get-fiscalId.js;
     * live production probe returned fiscalStatus ACTIVE. [RC_TICS.IS_v1.6 §9 p.42; JAVA-GUIDE pp.22–24] */
    async getFiscalInformation(token: string): Promise<V1FiscalInformation> {
        return parseV1FiscalInformation(await this.#request('GET_FISCAL_INFORMATION', this.#fiscalId, token));
    }
    /** Server public keys/time. Reference: legacy GET_SERVER_INFORMATION probe. [RC_TICS.IS_v1.6 §6 pp.17–18; JAVA-GUIDE pp.22–24] */
    async getServerInformation(): Promise<V1ServerInformation> {
        return parseV1ServerInformation(await this.#request('GET_SERVER_INFORMATION', null));
    }
    /** Taxpayer query. Reference: taxapi@1.1.0 inquiry-economic-code.js. [RC_TICS.IS_v1.6 §9 p.43; JAVA-GUIDE pp.22–24] */
    async getTaxpayer(economicCode: string): Promise<V1TaxpayerInformation> {
        if (!/^\d{11}$|^\d{14}$/.test(economicCode))
            throw new ValidationError('economicCode', '11 or 14 digits required');
        return parseV1TaxpayerInformation(await this.#request('GET_ECONOMIC_CODE_INFORMATION', { economicCode }));
    }
    /** UID receipts. Reference: taxapi@1.1.0 inquire-by-uid.js. [RC_TICS.IS_v1.6 §8-2 p.38; JAVA-GUIDE pp.22–24] */
    async inquiryByUid(uids: readonly string[], token: string): Promise<V1InquiryResult[]> {
        this.#identifiers(uids);
        return parseV1InquiryResults(await this.#request('INQUIRY_BY_UID', uids.map(uid => ({ uid, fiscalId: this.#fiscalId })), token));
    }
    /** Reference receipts. Reference: arjavand/moadian TaxApi.get_inquiry_by_reference_number. [RC_TICS.IS_v1.6 §8-1 p.35; JAVA-GUIDE pp.22–24] */
    async inquiryByReferenceNumber(references: readonly string[], token: string): Promise<V1InquiryResult[]> {
        this.#identifiers(references);
        return parseV1InquiryResults(await this.#request('INQUIRY_BY_REFERENCE_NUMBER', { referenceNumber: [...references] }, token));
    }
    /** Jalali YYYYMMDD range, not V2 Unix timestamps. Reference: arjavand/moadian
     * TaxApi.get_inquiry_by_time_range and taxapi@1.1.0 inquire-by-range.js. [RC_TICS.IS_v1.6 §8-3 p.40; JAVA-GUIDE pp.22–24] */
    async inquiryByTimeRange(startDate: number, endDate: number, token: string): Promise<V1InquiryResult[]> {
        if (![startDate, endDate].every(value => Number.isSafeInteger(value) && /^\d{8}$/.test(String(value))) || startDate > endDate)
            throw new ValidationError('dateRange', 'ordered eight-digit Jalali dates required');
        return parseV1InquiryResults(await this.#request('INQUIRY_BY_TIME_RANGE', { startDate, endDate }, token));
    }
    /** Local input guard for legacy inquiry lists; no server limit invented. [RC_TICS.IS_v1.6 §§8-1–8-3 pp.34–41] */
    #identifiers(values: readonly string[]): void {
        if (!Array.isArray(values) || !values.length || values.some(v => typeof v !== 'string' || !v.trim()))
            throw new ValidationError('identifiers', 'nonempty list of nonempty strings required');
    }
    /** Explicit legacy encrypted enqueue. Reference: taxapi@1.1.0 send-invoice.js.
     * No automatic retries, serial generation, tax-id guessing or live fixture writes. [RC_TICS.IS_v1.6 §7 pp.19–33; JAVA-GUIDE pp.16–24] */
    async submit(invoices: readonly V1Submission[], token: string, serverKey: {
        id: string;
        key: string;
    }): Promise<V1Receipt[]> {
        if (!token || /[\r\n]/.test(token))
            throw new ValidationError('token', 'nonempty token required');
        if (!Array.isArray(invoices) || !invoices.length)
            throw new ValidationError('invoices', 'nonempty invoice batch required');
        this.#identifiers(invoices.map(item => item.uid));
        if (new Set(invoices.map(item => item.uid)).size !== invoices.length)
            throw new ValidationError('uid', 'unique caller UIDs required');
        for (const item of invoices) {
            if (this.#validationMode === 'full' && item.validationContext === undefined)
                throw new ValidationError('validationContext', 'full mode requires authority context for each invoice');
            if (item.validationContext !== undefined)
                validateInvoice(item.invoice as Invoice, item.validationContext);
        }
        const packets = invoices.map(({ uid, invoice }) => {
            if (!hasTaxIdShape(invoice?.header?.taxid))
                throw new ValidationError('invoice.header.taxid', '22-character tax identifier shape required');
            const dataSignature = signV1(invoice, this.#key);
            const encrypted = encryptV1(JSON.stringify(invoice), serverKey);
            return { uid, packetType: 'INVOICE.V01', retry: false, ...encrypted, fiscalId: this.#fiscalId, dataSignature };
        });
        const receipts = await this.#request('INVOICE.V01', null, token, packets);
        if (!Array.isArray(receipts))
            throw new ProtocolError('V1 receipt list required');
        return parseV1Receipts(receipts);
    }
}
