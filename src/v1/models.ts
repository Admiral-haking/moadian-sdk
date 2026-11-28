import { object, number, text, array } from '../exchange/http.js';
import { ProtocolError } from '../diagnostics/errors.js';
import type { ServerInformation } from '../model/exchange.js';
/** Legacy server response. Java SDK ServerInformationModel and KeyModel.
 * Public key strings retain the V1 wire representation, Base64 DER SPKI. [RC_TICS.IS_v1.6 §6 pp.17–18; JAVA-GUIDE pp.22–24] */
export type V1ServerInformation = ServerInformation;
/** Java InquiryResultModel and InvoiceValidationResponseModel.
 * Status remains a string so newly introduced service states remain visible. [RC_TICS.IS_v1.6 §8 pp.34–41; JAVA-GUIDE pp.22–24] */
export interface V1InquiryResult {
    uid: string;
    referenceNumber: string;
    status: string;
    packetType: string | null;
    fiscalId: string;
    sign: string;
    data: {
        error: V1ContentError[];
        warning: V1ContentError[];
        success: boolean;
    } | null;
}
/** Java ErrorModel content diagnostic, carrying caller-visible response text. [RC_TXPS.EC_V02 §3 pp.18–33; JAVA-GUIDE pp.22–24] */
export interface V1ContentError {
    code: string;
    message: string;
    errorType: string;
}
/** Parse legacy content-layer results using the supplied Java result DTOs. [RC_TICS.IS_v1.6 §8 pp.34–41; JAVA-GUIDE pp.22–24] */
export function parseV1InquiryResults(value: unknown): V1InquiryResult[] {
    const messages = (input: unknown): V1ContentError[] => array(input).map(item => {
        const data = object(item);
        return { code: text(data.code), message: text(data.message), errorType: text(data.errorType) };
    });
    return array(value).map(item => {
        const row = object(item);
        let content: V1InquiryResult['data'] = null;
        if (row.data !== null) {
            const data = object(row.data);
            if (typeof data.success !== 'boolean')
                throw new ProtocolError('V1 inquiry success must be boolean');
            content = { error: messages(data.error), warning: messages(data.warning), success: data.success };
        }
        return { uid: text(row.uid), referenceNumber: text(row.referenceNumber), status: text(row.status), packetType: row.packetType === null ? null : text(row.packetType), fiscalId: text(row.fiscalId), sign: text(row.sign), data: content };
    });
}
/** Legacy batch receipt, based on ResponsePacketModel and the V1 enqueue response.
 * Failure details are caller-visible response data and can contain invoice text. [RC_TICS.IS_v1.6 §7 pp.19–33; JAVA-GUIDE pp.22–24] */
export interface V1Receipt {
    uid: string;
    referenceNumber?: string | null;
    packetType?: string | null;
    data?: string | null;
    errorCode?: string | null;
    errorDetail?: string | null;
}
/** Parse enqueue receipts while preserving correlation and per-packet errors.
 * Reference: Java BatchResponseModel/ResponsePacketModel and V1 reference client. [RC_TICS.IS_v1.6 §7 pp.19–33; JAVA-GUIDE pp.22–24] */
export function parseV1Receipts(value: unknown): V1Receipt[] {
    return array(value).map(item => {
        const data = object(item);
        const receipt: V1Receipt = { uid: text(data.uid) };
        for (const field of ['referenceNumber', 'packetType', 'data', 'errorCode', 'errorDetail'] as const)
            if (data[field] !== undefined)
                receipt[field] = data[field] === null ? null : text(data[field]);
        return receipt;
    });
}
/** V1 own-memory response fields observed in live GET_FISCAL_INFORMATION. [RC_TICS.IS_v1.6 §9 p.42; JAVA-GUIDE pp.22–24] */
export interface V1FiscalInformation {
    nameTrade: string;
    nationalId: string;
    economicCode: string;
    fiscalStatus: string;
}
/** Java SDK EconomicCodeModel/TaxpayerModel shared identity response fields. [RC_TICS.IS_v1.6 §9 p.43; JAVA-GUIDE pp.22–24] */
export interface V1TaxpayerInformation {
    nameTrade: string;
    nationalId: string;
    taxpayerStatus: string;
    taxpayerType?: string;
    postalcodeTaxpayer?: string;
    addressTaxpayer?: string;
}
/** Parse the independently observed fiscal-memory response without identifier coercion. [RC_TICS.IS_v1.6 §9 p.42; JAVA-GUIDE pp.22–24] */
export function parseV1FiscalInformation(value: unknown): V1FiscalInformation {
    const data = object(value);
    return { nameTrade: text(data.nameTrade), nationalId: text(data.nationalId), economicCode: text(data.economicCode), fiscalStatus: text(data.fiscalStatus) };
}
/** Parse Java EconomicCodeModel fields and preserve optional address information. [RC_TICS.IS_v1.6 §9 p.43; JAVA-GUIDE pp.22–24] */
export function parseV1TaxpayerInformation(value: unknown): V1TaxpayerInformation {
    const data = object(value);
    const parsed: V1TaxpayerInformation = { nameTrade: text(data.nameTrade), nationalId: text(data.nationalId), taxpayerStatus: text(data.taxpayerStatus) };
    for (const field of ['taxpayerType', 'postalcodeTaxpayer', 'addressTaxpayer'] as const)
        if (data[field] !== undefined && data[field] !== null)
            parsed[field] = text(data[field]);
    return parsed;
}
/** Narrow legacy server keys before callers choose an encryption key.
 * Reference: supplied Java ServerInformationModel/KeyModel and live V1 probe. [RC_TICS.IS_v1.6 §6 pp.17–18; JAVA-GUIDE pp.22–24] */
export function parseV1ServerInformation(value: unknown): V1ServerInformation {
    const response = object(value);
    return {
        serverTime: number(response.serverTime),
        publicKeys: array(response.publicKeys).map(item => {
            const key = object(item);
            return { id: text(key.id), key: text(key.key), algorithm: text(key.algorithm), purpose: number(key.purpose) };
        }),
    };
}
