import { sign, constants, createPrivateKey, KeyObject } from 'node:crypto';
import { ValidationError, CryptoError } from '../diagnostics/errors.js';
/** Legacy V1 sorted flattened-value normalization. Reference: taxapi@1.1.0
 * dist/v1/utils/json.js; verified by production GET_TOKEN and fiscal queries.
 * This is separate from the V2 JWS contract. [JAVA-GUIDE pp.10–21; RC_TICS.IS_v1.6 §§5–7 pp.9–33] */
export function normalizeV1(input: unknown): string {
    const values = new Map<string, string>();
    const ancestors = new Set<object>();
    const visit = (value: unknown, path: string): void => {
        if (value === null || value === '') {
            values.set(path, '#');
        }
        else if (typeof value === 'string') {
            values.set(path, value.replace(/#/g, '##'));
        }
        else if (typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) {
            values.set(path, String(value));
        }
        else if (typeof value === 'object' && value !== null) {
            if (ancestors.has(value) || (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null))
                throw new ValidationError('payload', 'V1 plain JSON without cycles required');
            ancestors.add(value);
            if (Array.isArray(value) && (Object.keys(value).length !== value.length || Array.from({ length: value.length }, (_, index) => String(index)).some(index => !Object.hasOwn(value, index))))
                throw new ValidationError('payload', 'V1 dense arrays without extra properties required');
            for (const key of Object.keys(value)) {
                if (key.includes('.'))
                    throw new ValidationError('payload', 'V1 property names cannot contain dots');
                const part = Array.isArray(value) ? `E${key}` : key;
                visit((value as Record<string, unknown>)[key], path ? `${path}.${part}` : part);
            }
            ancestors.delete(value);
        }
        else {
            throw new ValidationError('payload', 'V1 finite JSON values required');
        }
    };
    visit(input, '');
    return [...values.keys()].sort().map(key => values.get(key)).join('#');
}
/** Legacy V1 RSA-SHA256 packet signature, PKCS#1 v1.5. Reference:
 * taxapi@1.1.0 dist/v1/utils/pem.js getSignedText; live GET_TOKEN probe. [JAVA-GUIDE pp.16–21; RC_TICS.IS_v1.6 §5 pp.9–12] */
export function signV1(input: unknown, privateKey: string | Buffer | KeyObject): string {
    const bytes = Buffer.from(normalizeV1(input), 'utf8');
    try {
        const key = privateKey instanceof KeyObject ? privateKey : createPrivateKey(privateKey);
        return sign('sha256', bytes, { key, padding: constants.RSA_PKCS1_PADDING }).toString('base64');
    }
    catch {
        throw new CryptoError('V1 RSA signing failed');
    }
}
