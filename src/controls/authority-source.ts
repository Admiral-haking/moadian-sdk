import { ValidationError } from '../diagnostics/errors.js';
import { ExactDecimal } from '../decimal/exact.js';
import type { FetchLike } from '../exchange/http.js';
import type { BodyControlContext, CustomsReference } from './tables/body.js';
import { createAuthorityContext, type AuthorityProduct } from './authority.js';
/** Versioned snapshot accepted from an authority-owned product/customs source. [RC_IITP.IS_V7.9 Tables29,36–39,52,79 pp.50–57,71–72,87] */
export interface AuthoritySourceSnapshot {
    readonly version: string;
    readonly effectiveFrom: string;
    readonly effectiveTo?: string;
    readonly products: readonly AuthorityProduct[];
    readonly currencies: readonly string[];
    readonly customs?: CustomsReference;
    readonly contractNumbers?: readonly string[];
}
/** Strict decoder hook for the service-specific response shape; endpoint schemas are not supplied by the PDFs. [RC_TICS.IS_v1.6 §4 p.6] */
export type AuthoritySourceDecoder = (value: unknown) => AuthoritySourceSnapshot;
/** Explicit URL source configuration; no production or sandbox URL is inferred. [RC_TICS.IS_v1.6 §4 p.6] */
export interface AuthoritySourceOptions {
    readonly url: string;
    readonly decoder: AuthoritySourceDecoder;
    readonly fetch?: FetchLike;
    readonly headers?: Readonly<Record<string, string>>;
    readonly asOf?: Date;
}
/** Parse source-effective timestamps in a narrow UTC form. [RC_IITP.IS_V7.9 Tables29,36–39,52 pp.50–57,71–72] */
function date(value: unknown, field: string): number {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value))
        throw new ValidationError(field, 'UTC ISO timestamp required');
    const time = Date.parse(value);
    if (!Number.isFinite(time))
        throw new ValidationError(field, 'valid UTC ISO timestamp required');
    return time;
}
/** Copy and validate customs comparison values without deriving them from invoice data. [RC_IITP.IS_V7.9 Tables36–39 pp.54–57] */
function customs(value: CustomsReference | undefined): CustomsReference | undefined {
    if (value === undefined)
        return undefined;
    if (typeof value !== 'object' || value === null || Array.isArray(value))
        throw new ValidationError('customs', 'plain object required');
    const result: CustomsReference = {};
    if (value.currency !== undefined) {
        if (typeof value.currency !== 'string' || !/^[A-Z]{3}$/.test(value.currency))
            throw new ValidationError('customs.currency', 'three uppercase letters required');
        result.currency = value.currency;
    }
    for (const [key, field] of [['rate', 'customs.rate'], ['value', 'customs.value'], ['foreignValue', 'customs.foreignValue']] as const) {
        const input = value[key];
        if (input !== undefined) {
            const parsed = ExactDecimal.from(input);
            if (parsed.compare('0') <= 0)
                throw new ValidationError(field, 'positive decimal required');
            result[key] = parsed.toString();
        }
    }
    return result;
}
/** Validate a versioned external snapshot and its effective interval. [RC_IITP.IS_V7.9 Tables29,36–39,52 pp.50–57,71–72] */
function snapshot(value: AuthoritySourceSnapshot, asOf: Date): AuthoritySourceSnapshot {
    if (!value || typeof value !== 'object' || typeof value.version !== 'string' || !value.version)
        throw new ValidationError('authority.version', 'nonempty version required');
    const from = date(value.effectiveFrom, 'authority.effectiveFrom');
    const to = value.effectiveTo === undefined ? undefined : date(value.effectiveTo, 'authority.effectiveTo');
    if (to !== undefined && to <= from)
        throw new ValidationError('authority.effectiveTo', 'must be after effectiveFrom');
    if (!(asOf instanceof Date) || Number.isNaN(asOf.getTime()) || asOf.getTime() < from || to !== undefined && asOf.getTime() >= to)
        throw new ValidationError('authority.asOf', 'outside the source effective interval');
    if (!Array.isArray(value.products) || !Array.isArray(value.currencies))
        throw new ValidationError('authority', 'products and currencies arrays required');
    createAuthorityContext({ products: value.products, currencies: value.currencies });
    if (value.contractNumbers !== undefined && !Array.isArray(value.contractNumbers))
        throw new ValidationError('authority.contractNumbers', 'contract number array required');
    const contracts = value.contractNumbers === undefined ? undefined : new Set(value.contractNumbers);
    if (contracts && [...contracts].some(number => typeof number !== 'string' || !/^\d{1,12}$/.test(number)))
        throw new ValidationError('authority.contractNumbers', 'numeric contract numbers required');
    const customsValue = customs(value.customs);
    return {
        version: value.version,
        effectiveFrom: new Date(from).toISOString(),
        ...(to === undefined ? {} : { effectiveTo: new Date(to).toISOString() }),
        products: value.products.map(product => ({ ...product, vatRate: ExactDecimal.from(product.vatRate).toString() })),
        currencies: [...new Set(value.currencies)],
        ...(customsValue === undefined ? {} : { customs: customsValue }),
        ...(contracts === undefined ? {} : { contractNumbers: [...contracts] }),
    };
}
/** Convert a versioned source snapshot into the existing table context without guessing service fields. [RC_IITP.IS_V7.9 Tables29,36–39,52 pp.50–57,71–72] */
export function createAuthorityContextFromSource(value: AuthoritySourceSnapshot, asOf = new Date()): BodyControlContext {
    const checked = snapshot(value, asOf);
    const base = createAuthorityContext({ products: checked.products, currencies: checked.currencies });
    const context: BodyControlContext = { ...base };
    if (checked.customs !== undefined)
        context.customs = checked.customs;
    if (checked.contractNumbers !== undefined) {
        const contracts = new Set(checked.contractNumbers);
        context.thirdPartyContractCheck = number => contracts.has(number);
    }
    return context;
}
/** Fetch an explicit caller-selected authority endpoint and decode its versioned snapshot. [RC_TICS.IS_v1.6 §4 p.6] */
export async function loadAuthorityContext(options: AuthoritySourceOptions): Promise<BodyControlContext> {
    let url: URL;
    try {
        url = new URL(options.url);
    }
    catch {
        throw new ValidationError('authority.url', 'valid HTTPS URL required');
    }
    if (url.protocol !== 'https:' || url.username || url.password || url.hash)
        throw new ValidationError('authority.url', 'HTTPS URL without credentials or fragment required');
    if (typeof options.decoder !== 'function')
        throw new ValidationError('authority.decoder', 'decoder function required');
    let response: Response;
    try {
        response = await (options.fetch ?? globalThis.fetch)(url.toString(), {
            method: 'GET',
            headers: { accept: 'application/json', ...(options.headers ?? {}) },
            redirect: 'error',
        });
    }
    catch {
        throw new ValidationError('authority.url', 'authority source could not be reached');
    }
    if (!response.ok)
        throw new ValidationError('authority.url', 'authority source returned a non-success status');
    let raw: unknown;
    try {
        raw = await response.json();
    }
    catch {
        throw new ValidationError('authority.response', 'JSON authority snapshot required');
    }
    let decoded: AuthoritySourceSnapshot;
    try {
        decoded = options.decoder(raw);
    }
    catch {
        throw new ValidationError('authority.decoder', 'decoder rejected the authority response');
    }
    return createAuthorityContextFromSource(decoded, options.asOf ?? new Date());
}
