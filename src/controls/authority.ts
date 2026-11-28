import { ValidationError } from '../diagnostics/errors.js';
import { ExactDecimal } from '../decimal/exact.js';
import type { BodyControlContext } from './tables/body.js';
/** Caller-supplied authoritative product record for Tables29,33,43.
 * Source retrieval and effective-date selection belong to the source adapter. */
export interface AuthorityProduct {
    sstid: string;
    service: boolean;
    vatRate: string;
}
/** Bind a copied authority snapshot to existing controls. Tables29,33,36,43
 * pp.50–62. Accepts explicit source records, without inferring current tax law. */
export function createAuthorityContext(snapshot: {
    products: readonly AuthorityProduct[];
    currencies: readonly string[];
}): BodyControlContext & {
    currencyCodes: ReadonlySet<string>;
} {
    if (!snapshot || !Array.isArray(snapshot.products) || !Array.isArray(snapshot.currencies))
        throw new ValidationError('authority', 'products and currencies arrays required');
    const products = new Map<string, AuthorityProduct>();
    for (const record of snapshot.products) {
        if (!record || typeof record !== 'object' || Array.isArray(record))
            throw new ValidationError('products', 'product records required');
        if (!/^\d{13}$/.test(record.sstid) || typeof record.service !== 'boolean' || products.has(record.sstid))
            throw new ValidationError('products', 'unique valid product records required');
        const rate = ExactDecimal.from(record.vatRate);
        if (rate.compare('0') < 0 || rate.compare('100') > 0)
            throw new ValidationError('vatRate', 'rate must be between zero and one hundred');
        products.set(record.sstid, { sstid: record.sstid, service: record.service, vatRate: rate.toString() });
    }
    const currencies = new Set(snapshot.currencies);
    if ([...currencies].some(code => !/^[A-Z]{3}$/.test(code)))
        throw new ValidationError('currencies', 'three uppercase ASCII letters required');
    return {
        currencyCodes: currencies,
        productBankCheck: id => products.has(id),
        productIsService: id => products.get(id)?.service,
        vatRateCheck: (id, rate) => {
            const record = products.get(id);
            return record !== undefined && ExactDecimal.from(record.vatRate).equals(rate);
        },
    };
}
/** Caller-owned source snapshot binding for Tables29, 36–39, 43 and 52; no
 * authority endpoint, product-bank result or trust anchor is invented here.
 * [RC_IITP.IS_V7.9 §8 Tables29,36–39,43,52 pp.50–73; RC_TICS.IS_v1.6 §4 p.6] */
