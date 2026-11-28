/** Server-issued challenge. [RC_TICS.IS_v1.6 §5-1-1 p.10] */
export interface Nonce {
    /** One-use random challenge. [Contract C-3] */
    nonce: string;
    /** Server expiry text, preserved without local re-interpretation. [Contract C-3] */
    expDate: string;
}
/** Server encryption-key record. [RC_TICS.IS_v1.6 §6 p.17–18] */
export interface ServerKey {
    /** Public key. [Contract C-4] */
    key: string;
    /** Key identity. [Contract C-4] */
    id: string;
    /** Server algorithm description. [Contract C-4] */
    algorithm: string;
    /** Server purpose code; purpose-one selection is implemented in the public key selector. [RC_TICS.IS_v1.6 §6 pp.17–18] */
    purpose: number;
}
/** Server information observation. [RC_TICS.IS_v1.6 §6 p.17–18] */
export interface ServerInformation {
    /** Server time. [Contract C-3] */
    serverTime: number;
    /** Encryption keys; purpose-one selection is deterministic and keyId resolves ambiguity. [RC_TICS.IS_v1.6 §6 pp.17–18] */
    publicKeys: readonly ServerKey[];
}
/** Protected packet. [RC_TICS.IS_v1.6 §7-1 p.32] */
export interface InvoicePacket {
    /** Caller correlation and fiscal identity. [Contract C-5] */
    header: {
        /** UUID, distinct within a request. [Contract C-5] */
        requestTraceId: string;
        /** Tax memory identity. [Contract C-5] */
        fiscalId: string;
    };
    /** Compact encrypted JWS. [Contract C-4] */
    payload: string;
}
/** Submission receipt; not final acceptance. [RC_TICS.IS_v1.6 §7-1 p.32] */
export interface SubmissionReceipt {
    /** Response timestamp. [Contract C-5] */
    timestamp: number;
    /** Per-packet tracking identifiers. [Contract C-5] */
    result: readonly {
        /** Echoed requestTraceId. [Contract C-5] */
        uid: string;
        /** Packet type is null at submission. [Contract C-5] */
        packetType: null;
        /** Server correlation identifier. [Contract C-5] */
        referenceNumber: string;
        /** No content result at receipt stage. [Contract C-5] */
        data: null;
    }[];
}
/** Observations do not define a transition graph. [Contract C-2] */
export type ProcessingStatus = 'SUCCESS' | 'FAILED' | 'IN_PROGRESS' | 'NOT_FOUND' | 'TIMEOUT';
/** Cartable status observation. [RC_TICS.IS_v1.6 §10 p.44] */
export type CartableStatus = 'REJECTED' | 'APPROVED' | 'SYSTEMIC_APPROVED' | 'IMPOSSIBLE_REACTION' | 'AWAITING_REACTION' | 'NO_NEED_REACTION' | 'CANCELED';
/** Content-result message; code string is preserved. [Contract C-7] */
export interface ContentMessage {
    /** Source code, including leading zeroes. [Contract C-7] */
    code: string;
    /** Source message. [Contract C-7] */
    message: string;
    /** Source severity label. [Contract C-7] */
    errorType: 'ERROR' | 'WARNING';
}
/** Nested invoice result, distinct from an outer API failure. [RC_TICS.IS_v1.6 §8-1 p.35–37] */
export interface InquiryResult {
    /** Server correlation. [Contract C-5] */
    referenceNumber: string;
    /** Caller correlation. [Contract C-5] */
    uid: string;
    /** Current observation, not a local state transition. [Contract C-2] */
    status: ProcessingStatus;
    /** Nested content outcome; NOT_FOUND nullability requires defensive handling. [Contract C-7] */
    data: {
        error: readonly ContentMessage[];
        warning: readonly ContentMessage[];
        success: boolean;
    } | null;
    /** Source packet type. [Contract C-5] */
    packetType: string | null;
    /** Fiscal identity. [Contract C-5] */
    fiscalId: string;
    /** Server JWS, retained but not logged. [Contract C-5] */
    sign: string;
}
/** Inquiry window. [RC_TICS.IS_v1.6 §8-1 p.34] */
export interface InquiryWindow {
    /** ISO timestamp; omit for server default. [Contract C-5] */
    start?: string;
    /** ISO timestamp; omit for server default. [Contract C-5] */
    end?: string;
}
/** Time-range inquiry filters. [RC_TICS.IS_v1.6 §8-3 p.40] */
export interface RangeInquiry extends InquiryWindow {
    /** Page number, server default 1. [Contract C-5] */
    pageNumber?: number;
    /** Page size 1–100, server default 10. [Contract C-5] */
    pageSize?: number;
    /** NOT_FOUND is not an allowed range filter. [Contract C-5] */
    status?: Exclude<ProcessingStatus, 'NOT_FOUND'>;
}
/** Taxpayer file observation. [RC_TICS.IS_v1.6 §9-2 p.43] */
export interface TaxpayerInformation {
    /** Display name. [Contract C-6] */
    nameTrade: string;
    /** Observed taxpayer state. [Contract C-2] */
    taxpayerStatus: 'NOT_ALLOCATED' | 'ACTIVE' | 'DEACTIVATED' | 'TEMPORARY_UNAUTHORIZE' | 'PERMANENT_UNAUTHORIZE' | 'ARTICLE_2_SUBJECT';
    /** File owner identity. [Contract C-6] */
    nationalId: string;
}
/** Memory observation. [RC_TICS.IS_v1.6 §9-1 p.42] */
export interface FiscalInformation {
    /** Source nameTrade field, preserved as named. [Contract C-6] */
    nameTrade: string;
    /** Server memory status; complete state vocabulary not supplied. [Contract C-2] */
    fiscalStatus: string;
    /** Owner identity. [Contract C-6] */
    nationalId: string;
    /** Economic file code. [Contract C-6] */
    economicCode: string;
}
/** Cartable observation. [RC_TICS.IS_v1.6 §10 p.44–45] */
export interface CartableResult {
    /** Tax identifier queried. [Contract C-6] */
    taxId: string;
    /** Null when lookup fails; nullability is defensive. [Contract C-6] */
    invoiceStatus: CartableStatus | null;
    /** Article 6 observation. [Contract C-6] */
    article6Status: 'EXCEEDED' | 'NOT_EXCEEDED' | null;
    /** Lookup failure code. [Contract C-6] */
    error: 'NOT_FOUND' | 'ACCESS_DENIED' | null;
}
