import { ContractGapError, ValidationError, ProtocolError } from './diagnostics/errors.js';
import { SigningCredentials, encryptJws } from './protection/crypto.js';
import type { CredentialInput } from './protection/crypto.js';
import { HttpExchange, object, text, number, array } from './exchange/http.js';
import type { ExchangeOptions } from './exchange/http.js';
import type { Invoice } from './model/invoice.js';
import type { Nonce, ServerInformation, ServerKey, InvoicePacket, SubmissionReceipt, InquiryWindow, RangeInquiry, InquiryResult, ContentMessage, TaxpayerInformation, FiscalInformation, CartableResult } from './model/exchange.js';
import { serializeInvoice, validateInvoice } from './controls/invoice.js';
import type { BodyControlContext } from './controls/tables/body.js';
import { selectServerKey, validateServerKey } from './protection/server-keys.js';
import { hasTaxIdShape } from './model/tax-id.js';
/** Public client configuration. [Contract C-3, C-7, C-9] */
export interface MoadianConfig extends CredentialInput, Omit<ExchangeOptions, 'credentials'> {
    /** Full mode requires per-invoice authority context before any submission request. */
    validationMode?: 'local' | 'full';
    /** Explicit purpose-one server key identity when the server returns more than one candidate. [RC_TICS.IS_v1.6 §6 pp.17–18] */
    keyId?: string;
}
/** Java RegisterPaymentRequestDto and PaymentMethod enum. */
export interface PaymentRegistration {
    taxId: string;
    paidAmount: number;
    paymentDate: number;
    paymentMethod: 'CHEQUE' | 'BARTER' | 'CASH' | 'POS' | 'INTERNET' | 'CARD' | 'TRANSFER' | 'OTHER';
    terminalNumber?: string;
    referenceNumber?: string;
}
/** Java ErrorModel and RC_TICS payment error item; unlike invoice content messages, no severity field is present. [RC_TICS.IS_v1.6 §11 pp.45–47; Java ErrorModel] */
export interface PaymentError {
    code: string;
    message: string;
}
/** Java RegisterPaymentResultModel and RequestStatus enum. */
export interface PaymentRegistrationResult {
    requestStatus: 'SUCCESS' | 'FAILED' | 'TIMEOUT';
    error: PaymentError[];
    createDate: number;
}
/** One invoice and explicit caller-controlled correlation identities. [Contract C-5] */
export interface InvoiceSubmission {
    /** Run full Tables3–88 controls with caller-supplied authority evidence before transport. */
    validationContext?: BodyControlContext;
    /** Invoice to sign and encrypt. [Contract C-4] */
    invoice: Invoice;
    /** Memory issuing this invoice. [Contract C-5] */
    fiscalId: string;
    /** Caller UUID; never silently regenerated on resubmission. [Contract C-5] */
    requestTraceId: string;
}
function list(values: readonly string[], key: string): URLSearchParams {
    if (!Array.isArray(values) || values.length === 0 || values.some(v => typeof v !== 'string' || !v))
        throw new ValidationError(key, 'nonempty string list required');
    const params = new URLSearchParams();
    for (const value of values)
        params.append(key, value);
    return params;
}
/** Parse the reviewed ISO instant without truncating sub-millisecond precision. [RC_TICS.IS_v1.6 §8 pp.34–41; QA-11] */
function instant(value: string, field: string): bigint {
    const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,9}))?(Z|[+-]\d{2}:\d{2})$/.exec(value);
    if (!match)
        throw new ValidationError(field, 'ISO timestamp with timezone and at most nine fractional digits required');
    const [yearText, monthText, dayText] = match[1]!.slice(0, 10).split('-');
    const year = Number(yearText), month = Number(monthText), day = Number(dayText);
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    if (month < 1 || month > 12)
        throw new ValidationError(field, 'valid calendar date required');
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]!;
    if (day < 1 || day > days)
        throw new ValidationError(field, 'valid calendar date required');
    const zone = match[3]!;
    if (zone !== 'Z' && (Number(zone.slice(1, 3)) > 23 || Number(zone.slice(4, 6)) > 59))
        throw new ValidationError(field, 'valid timezone offset required');
    const base = Date.parse(`${match[1]}${zone}`);
    if (!Number.isFinite(base))
        throw new ValidationError(field, 'valid ISO timestamp required');
    const fraction = BigInt(match[2] === undefined ? '0' : match[2].padEnd(9, '0'));
    return BigInt(base) * 1000000n + fraction;
}
function windowParams(params: URLSearchParams, window: InquiryWindow): URLSearchParams {
    if ((window.start === undefined) !== (window.end === undefined))
        throw new ValidationError('window', 'both start and end are required');
    if (window.start !== undefined && window.end !== undefined) {
        const start = instant(window.start, 'window.start'), end = instant(window.end, 'window.end');
        if (start > end || end - start > 604800000000000n)
            throw new ValidationError('window', 'ordered valid dates spanning at most one week required');
        params.set('start', window.start);
        params.set('end', window.end);
    }
    return params;
}
function message(raw: unknown): ContentMessage {
    const row = object(raw);
    const severity = text(row.errorType);
    if (severity !== 'ERROR' && severity !== 'WARNING')
        throw new ProtocolError('Unknown content severity');
    return { code: text(row.code), message: text(row.message), errorType: severity };
}
/** Parse a Java/RC_TICS payment error without inventing an invoice severity. [RC_TICS.IS_v1.6 §11 pp.45–47; Java ErrorModel] */
function paymentError(raw: unknown): PaymentError {
    const row = object(raw);
    return { code: text(row.code), message: text(row.message) };
}
function inquiryResults(raw: unknown): InquiryResult[] {
    return array(raw).map(value => {
        const row = object(value);
        const status = text(row.status);
        if (!['SUCCESS', 'FAILED', 'IN_PROGRESS', 'NOT_FOUND', 'TIMEOUT'].includes(status))
            throw new ProtocolError('Unknown processing status');
        let data: InquiryResult['data'] = null;
        if (row.data !== null) {
            const nested = object(row.data);
            if (typeof nested.success !== 'boolean')
                throw new ProtocolError();
            data = { error: array(nested.error).map(message), warning: array(nested.warning).map(message), success: nested.success };
        }
        return { referenceNumber: text(row.referenceNumber), uid: text(row.uid), status: status as InquiryResult['status'], data, packetType: row.packetType === null ? null : text(row.packetType), fiscalId: text(row.fiscalId), sign: text(row.sign) };
    });
}
/** Validate and copy the Java payment request without retaining caller objects. [Contract C-7; RC_TICS.IS_v1.6 §11 pp.45–47] */
function paymentPayload(payment: PaymentRegistration): PaymentRegistration {
    if (!payment || !hasTaxIdShape(payment.taxId))
        throw new ValidationError('taxId', '22-character tax identifier shape required');
    if (!Number.isSafeInteger(payment.paidAmount) || payment.paidAmount < 0)
        throw new ValidationError('paidAmount', 'nonnegative safe integer required');
    if (!Number.isSafeInteger(payment.paymentDate) || payment.paymentDate < 0)
        throw new ValidationError('paymentDate', 'nonnegative Unix milliseconds required');
    if (!['CHEQUE', 'BARTER', 'CASH', 'POS', 'INTERNET', 'CARD', 'TRANSFER', 'OTHER'].includes(payment.paymentMethod))
        throw new ValidationError('paymentMethod', 'documented payment method required');
    const payload: PaymentRegistration = { taxId: payment.taxId, paidAmount: payment.paidAmount, paymentDate: payment.paymentDate, paymentMethod: payment.paymentMethod };
    for (const field of ['terminalNumber', 'referenceNumber'] as const)
        if (payment[field] !== undefined) {
            if (typeof payment[field] !== 'string')
                throw new ValidationError(field, 'string required');
            payload[field] = payment[field];
        }
    return payload;
}
/** Node-only client for the reviewed Moadian collection protocol. [Contract C-1–C-10] */
export class MoadianClient {
    #validationMode: 'local' | 'full';
    #credentials: SigningCredentials;
    #exchange: HttpExchange;
    #keyId: string | undefined;
    /** Load credentials once; protected calls obtain fresh server nonces. [Contract C-3] */
    constructor(config: MoadianConfig) {
        this.#validationMode = config.validationMode ?? 'local';
        if (!['local', 'full'].includes(this.#validationMode))
            throw new ValidationError('validationMode', 'local or full required');
        this.#credentials = new SigningCredentials(config);
        this.#keyId = config.keyId;
        this.#exchange = new HttpExchange({ ...config, credentials: this.#credentials });
    }
    /** Acquire an unauthenticated one-use challenge; default TTL remains server-side. [RC_TICS.IS_v1.6 §5-1-1 p.10] */
    async nonce(timeToLive?: number): Promise<Nonce> {
        const params = new URLSearchParams();
        if (timeToLive !== undefined) {
            if (!Number.isInteger(timeToLive) || timeToLive < 10 || timeToLive > 200)
                throw new ValidationError('timeToLive', '10–200 seconds required');
            params.set('timeToLive', String(timeToLive));
        }
        const row = object(await this.#exchange.request('nonce', params, undefined, false));
        return { nonce: text(row.nonce), expDate: text(row.expDate) };
    }
    /** Obtain server time and encryption keys; no implicit key selection/rotation. [RC_TICS.IS_v1.6 §6 p.17–18] */
    async serverInformation(): Promise<ServerInformation> {
        const row = object(await this.#exchange.request('server-information', new URLSearchParams(), undefined));
        return { serverTime: number(row.serverTime), publicKeys: array(row.publicKeys).map(v => { const k = object(v); return { key: text(k.key), id: text(k.id), algorithm: text(k.algorithm), purpose: number(k.purpose) }; }) };
    }
    /** Sign/encrypt invoices with an explicitly chosen or purpose-one selected server key, then submit. [Contract C-4, C-5, C-8; RC_TICS.IS_v1.6 §6 pp.17–18] */
    async submit(invoices: readonly InvoiceSubmission[], serverKey?: ServerKey): Promise<SubmissionReceipt> {
        if (!Array.isArray(invoices) || !invoices.length || invoices.length > 1000)
            throw new ValidationError('invoices', 'batch size must be 1–1000');
        for (const [index, item] of invoices.entries()) {
            if (!item || typeof item !== 'object' || Array.isArray(item))
                throw new ValidationError(`invoices[${index}]`, 'invoice submission object required');
            if (this.#validationMode === 'full' && item.validationContext === undefined)
                throw new ValidationError('validationContext', 'full mode requires authority context for each invoice');
            validateInvoice(item.invoice, item.validationContext);
        }
        const selected = serverKey === undefined ? selectServerKey((await this.serverInformation()).publicKeys, this.#keyId) : validateServerKey(serverKey);
        return this.submitPackets(invoices.map(v => ({ header: { fiscalId: v.fiscalId, requestTraceId: v.requestTraceId }, payload: encryptJws(this.#credentials.signJson(serializeInvoice(v.invoice)), selected) })));
    }
    /** Submit already protected packets without re-signing or automatic retry. [RC_TICS.IS_v1.6 §7-1 p.32–33] */
    async submitPackets(packets: readonly InvoicePacket[]): Promise<SubmissionReceipt> {
        if (!Array.isArray(packets) || !packets.length || packets.length > 1000)
            throw new ValidationError('packets', 'batch size must be 1–1000');
        const ids = new Set<string>();
        for (const [index, packet] of packets.entries()) {
            if (!packet || typeof packet !== 'object' || Array.isArray(packet) || !packet.header || typeof packet.header !== 'object' || Array.isArray(packet.header))
                throw new ValidationError(`packets[${index}]`, 'packet envelope with header required');
            if (!/^[A-Z0-9]{6}$/.test(packet.header.fiscalId) || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(packet.header.requestTraceId))
                throw new ValidationError('packet.header', 'fiscal identity and UUID required');
            if (ids.has(packet.header.requestTraceId))
                throw new ValidationError('requestTraceId', 'duplicate identifier within batch');
            ids.add(packet.header.requestTraceId);
            if (!/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+){4}$/.test(packet.payload))
                throw new ValidationError('payload', 'compact JWE required');
        }
        const row = object(await this.#exchange.request('invoice', new URLSearchParams(), packets));
        return { timestamp: number(row.timestamp), result: array(row.result).map(v => {
                const item = object(v);
                if (item.packetType !== null || item.data !== null)
                    throw new ProtocolError();
                return { uid: text(item.uid), packetType: null, referenceNumber: text(item.referenceNumber), data: null };
            }) };
    }
    /** Inquiry by server tracking identities; query key repeats per identity. [RC_TICS.IS_v1.6 §8-1 p.34–35] */
    async inquiryByReference(referenceIds: readonly string[], window: InquiryWindow = {}): Promise<InquiryResult[]> { return inquiryResults(await this.#exchange.request('inquiry-by-reference-id', windowParams(list(referenceIds, 'referenceIds'), window), undefined)); }
    /** Inquiry by caller identities within one fiscal memory. [RC_TICS.IS_v1.6 §8-2 p.38] */
    async inquiryByUid(uidList: readonly string[], fiscalId: string, window: InquiryWindow = {}): Promise<InquiryResult[]> {
        if (!/^[A-Z0-9]{6}$/.test(fiscalId))
            throw new ValidationError('fiscalId', 'six uppercase ASCII letters/digits required');
        const params = windowParams(list(uidList, 'uidList'), window);
        params.set('fiscalId', fiscalId);
        return inquiryResults(await this.#exchange.request('inquiry-by-uid', params, undefined));
    }
    /** Time-range inquiry with server-side defaults. [RC_TICS.IS_v1.6 §8-3 p.40] */
    async inquiry(options: RangeInquiry = {}): Promise<InquiryResult[]> {
        const params = windowParams(new URLSearchParams(), options);
        for (const [key, max] of [['pageNumber', Number.MAX_SAFE_INTEGER], ['pageSize', 100]] as const) {
            const value = options[key];
            if (value !== undefined) {
                if (!Number.isSafeInteger(value) || value < 1 || value > max)
                    throw new ValidationError(key, 'invalid page value');
                params.set(key, String(value));
            }
        }
        if (options.status !== undefined) {
            if (!['SUCCESS', 'FAILED', 'TIMEOUT', 'IN_PROGRESS'].includes(options.status))
                throw new ValidationError('status', 'invalid range filter');
            params.set('status', options.status);
        }
        return inquiryResults(await this.#exchange.request('inquiry', params, undefined));
    }
    /** Taxpayer identity/status observation. [RC_TICS.IS_v1.6 §9-2 p.43] */
    async taxpayer(economicCode: string): Promise<TaxpayerInformation> {
        if (!/^\d+$/.test(economicCode))
            throw new ValidationError('economicCode', 'numeric economic identifier required');
        const row = object(await this.#exchange.request('taxpayer', new URLSearchParams({ economicCode }), undefined));
        const status = text(row.taxpayerStatus);
        if (!['NOT_ALLOCATED', 'ACTIVE', 'DEACTIVATED', 'TEMPORARY_UNAUTHORIZE', 'PERMANENT_UNAUTHORIZE', 'ARTICLE_2_SUBJECT'].includes(status))
            throw new ProtocolError('Unknown taxpayer status');
        return { nameTrade: text(row.nameTrade), taxpayerStatus: status as TaxpayerInformation['taxpayerStatus'], nationalId: text(row.nationalId) };
    }
    /** Fiscal-memory identity/status observation. [RC_TICS.IS_v1.6 §9-1 p.42] */
    async fiscalInformation(memoryId: string): Promise<FiscalInformation> {
        if (!/^[A-Z0-9]{6}$/.test(memoryId))
            throw new ValidationError('memoryId', 'six uppercase letters/digits required');
        const row = object(await this.#exchange.request('fiscal-information', new URLSearchParams({ memoryId }), undefined));
        return { nameTrade: text(row.nameTrade), fiscalStatus: text(row.fiscalStatus), nationalId: text(row.nationalId), economicCode: text(row.economicCode) };
    }
    /** Observe cartable states without fabricating buyer-reaction mutation. [RC_TICS.IS_v1.6 §10 p.44–45] */
    async cartable(taxIds: readonly string[]): Promise<CartableResult[]> {
        if (!Array.isArray(taxIds) || taxIds.length === 0 || taxIds.some(id => !hasTaxIdShape(id)))
            throw new ValidationError('taxIds', '22-character tax identifier shape required');
        const result = array(await this.#exchange.request('inquiry-invoice-status', list(taxIds, 'taxIds'), undefined));
        return result.map(v => {
            const row = object(v);
            const taxId = text(row.taxId);
            if (!hasTaxIdShape(taxId))
                throw new ProtocolError('Invalid cartable tax identifier');
            const invoiceStatus = row.invoiceStatus === null ? null : text(row.invoiceStatus);
            const article6Status = row.article6Status === null ? null : text(row.article6Status);
            const error = row.error === null ? null : text(row.error);
            if (invoiceStatus !== null && !['REJECTED', 'APPROVED', 'SYSTEMIC_APPROVED', 'IMPOSSIBLE_REACTION', 'AWAITING_REACTION', 'NO_NEED_REACTION', 'CANCELED'].includes(invoiceStatus) || article6Status !== null && !['EXCEEDED', 'NOT_EXCEEDED'].includes(article6Status) || error !== null && !['NOT_FOUND', 'ACCESS_DENIED'].includes(error))
                throw new ProtocolError('Unknown cartable observation');
            return { taxId, invoiceStatus: invoiceStatus as CartableResult['invoiceStatus'], article6Status: article6Status as CartableResult['article6Status'], error: error as CartableResult['error'] };
        });
    }
    /** Preserve the unresolved authority payment contract without performing a write. [Contract C-7,C-10; RC_TICS.IS_v1.6 §11 pp.45–47] */
    async payment(payment: PaymentRegistration): Promise<PaymentRegistrationResult> {
        paymentPayload(payment);
        throw new ContractGapError('UG-02', {
            field: 'payment',
            code: 'PAYMENT_CONTRACT_UNVERIFIED',
            message: 'PAYMENT_CONTRACT_UNVERIFIED: authority payment contract requires external confirmation',
        });
    }
    /** Register a payment using supplied Java SDK 2.0.33 RequestProviderImpl
     * POST contract and RegisterPaymentRequestDto/RegisterPaymentResultModel.
     * [RC_TICS.IS_v1.6 §11 pp.45–47] */
    async registerPayment(payment: PaymentRegistration): Promise<PaymentRegistrationResult> {
        const payload = paymentPayload(payment);
        const response = object(await this.#exchange.request('invoice-payment', new URLSearchParams(), payload));
        const requestStatus = text(response.requestStatus);
        if (!['SUCCESS', 'FAILED', 'TIMEOUT'].includes(requestStatus))
            throw new ProtocolError('Unknown payment request status');
        return { requestStatus: requestStatus as PaymentRegistrationResult['requestStatus'], error: array(response.error).map(paymentError), createDate: number(response.createDate) };
    }
    /** Keep the unreviewed buyer-reaction mutation explicit without claiming a remote operation exists. [Contract C-6; RC_TICS.IS_v1.6 §10 pp.44–45] */
    reactToInvoice(): never { throw new ValidationError('reactToInvoice', 'operation is outside the reviewed client surface'); }
}
