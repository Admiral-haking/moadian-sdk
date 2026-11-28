import { ProtocolError, TransportError, ValidationError, mapApiError } from '../diagnostics/errors.js';
import { SigningCredentials } from '../protection/crypto.js';
/** Injectable fetch boundary for offline integration; production default is Node fetch. [Contract C-3, C-5] */
export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;
/** Explicit engineering configuration; no undocumented timeout/retry default. [Contract C-7, C-9] */
export interface ExchangeOptions {
    /** Signing identity. [Contract C-3] */
    credentials: SigningCredentials;
    /** Fiscal-memory or entrusted-provider identity. [Contract C-3] */
    clientId: string;
    /** Override only by explicit caller choice; no sandbox mapping inferred. [Contract C-9] */
    baseUrl?: string;
    /** Sandbox transport is not part of the reviewed endpoint contract. [RC_TICS.IS_v1.6 §§4,7–8 pp.6,32–41] */
    environment?: 'documented' | 'sandbox';
    /** No timeout policy is applied by this SDK; explicit values are rejected locally. [RC_TXPS.EC_V02 §2.1 p.4] */
    timeout?: number;
    /** No retry policy is applied by this SDK; explicit values are rejected locally. [RC_TXPS.EC_V02 §2.1 p.4] */
    retryPolicy?: unknown;
    /** Offline/test transport injection. [Contract C-10] */
    fetch?: FetchLike;
    /** Signature-time source for deterministic tests; defaults to current UTC time. [Contract C-3] */
    clock?: () => Date;
}
/** Internal shape guard shared by response parsers. [Contract C-7] */
export function object(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== 'object' || Array.isArray(value))
        throw new ProtocolError();
    return value as Record<string, unknown>;
}
/** Internal string guard. [Contract C-7] */
export function text(value: unknown): string {
    if (typeof value !== 'string')
        throw new ProtocolError();
    return value;
}
/** Internal numeric guard for non-monetary response values. [Contract C-7] */
export function number(value: unknown): number {
    if (typeof value !== 'number' || !Number.isFinite(value))
        throw new ProtocolError();
    return value;
}
/** Internal array guard. [Contract C-7] */
export function array(value: unknown): unknown[] {
    if (!Array.isArray(value))
        throw new ProtocolError();
    return value;
}
/** Normalize the documented host or `/requestsmanager` base to the V2 API root. [RC_TICS.IS_v1.6 §4 pp.6–7; Java SDK guide pp.4–5] */
function normalizeBaseUrl(value: string | undefined): string {
    try {
        const url = new URL(value ?? 'https://tp.tax.gov.ir/requestsmanager/api/v2/');
        if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
            throw new Error();
        const path = url.pathname.replace(/\/+$/, '');
        if (path === '')
            url.pathname = '/api/v2/';
        else if (/\/requestsmanager$/i.test(path))
            url.pathname = `${path}/api/v2/`;
        else if (/\/requestsmanager\/api\/v2$/i.test(path))
            url.pathname = `${path}/`;
        else
            url.pathname = `${path}/`;
        return url.toString();
    }
    catch {
        throw new ProtocolError('HTTPS base URL without credentials/query/fragment required');
    }
}
/** HTTP/authentication exchange; internal implementation behind MoadianClient. [Contract C-3, C-5] */
export class HttpExchange {
    private readonly fetcher: FetchLike;
    private readonly base: string;
    private readonly clock: () => Date;
    constructor(private readonly options: ExchangeOptions) {
        if (options.timeout !== undefined || options.retryPolicy !== undefined)
            throw new ValidationError('transportPolicy', 'timeout and retryPolicy are not supported by the reviewed client');
        if (options.environment === 'sandbox')
            throw new ValidationError('environment', 'sandbox transport is not part of the reviewed endpoint contract');
        if (!options.clientId)
            throw new ProtocolError('Client identity is required');
        this.base = normalizeBaseUrl(options.baseUrl);
        const fetcher = options.fetch ?? globalThis.fetch;
        if (typeof fetcher !== 'function')
            throw new ValidationError('fetch', 'function required');
        this.fetcher = fetcher;
        this.clock = options.clock ?? (() => new Date());
    }
    async request(path: string, query: URLSearchParams, body: unknown, protectedRequest = true): Promise<unknown> {
        let auth: string | undefined;
        if (protectedRequest) {
            const nonce = object(await this.request('nonce', new URLSearchParams(), undefined, false));
            auth = this.options.credentials.signIdentity(text(nonce.nonce), this.options.clientId, this.clock());
        }
        const url = new URL(path, this.base);
        url.search = query.toString();
        const headers: Record<string, string> = { accept: 'application/json' };
        if (auth)
            headers.Authorization = `Bearer ${auth}`;
        const init: RequestInit = { method: body === undefined ? 'GET' : 'POST', headers, redirect: 'error' };
        if (body !== undefined) {
            headers['Content-Type'] = 'application/json';
            init.body = JSON.stringify(body);
        }
        let response: Response;
        try {
            response = await this.fetcher(url.toString(), init);
        }
        catch {
            throw new TransportError();
        }
        let result: unknown;
        try {
            result = await response.json();
        }
        catch {
            throw new ProtocolError('Expected JSON response');
        }
        if (!response.ok) {
            const errors = object(result).errors;
            if (Array.isArray(errors) && errors.length) {
                const codes = errors.flatMap(error => {
                    if (!error || typeof error !== 'object' || Array.isArray(error))
                        return [];
                    const code = (error as Record<string, unknown>).code;
                    return typeof code === 'string' && code.length > 0 && code.length <= 64 ? [code] : [];
                });
                if (codes.length)
                    throw mapApiError(codes[0]!, response.status, codes);
            }
            throw new ProtocolError('HTTP failure without a recognized outer error envelope');
        }
        return result;
    }
}
