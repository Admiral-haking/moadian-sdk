import type { ServerKey } from '../model/exchange.js';
import { ContractGapError, ValidationError } from '../diagnostics/errors.js';
/** Selectable purpose-one server encryption key is absent from the authority response. [Contract C-7,C-10; RC_TICS.IS_v1.6 §6 pp.17–18] */
class ServerKeyUnavailableError extends ContractGapError {
    /** Report the missing response input without fabricating a server key. [RC_TICS.IS_v1.6 §6 pp.17–18] */
    constructor() {
        super('UG-11', {
            field: 'publicKeys',
            code: 'SERVER_ENCRYPTION_KEY_UNAVAILABLE',
            message: 'SERVER_ENCRYPTION_KEY_UNAVAILABLE: purpose-one server encryption key is required',
        });
    }
}
/** Validate the server metadata required before RSA-OAEP encryption. [RC_TICS.IS_v1.6 §6 pp.17–18; Java SDK guide p.15] */
export function validateServerKey(key: ServerKey): ServerKey {
    if (!key || typeof key !== 'object' || typeof key.id !== 'string' || key.id.length === 0 || typeof key.key !== 'string' || key.key.length === 0)
        throw new ValidationError('serverKey', 'id and key are required');
    if (key.purpose !== 1)
        throw new ValidationError('serverKey.purpose', 'purpose-one encryption key required');
    if (key.algorithm !== 'RSA')
        throw new ValidationError('serverKey.algorithm', 'RSA encryption key required');
    return key;
}
/** Select a purpose-one server encryption key, requiring keyId only for ambiguity. [RC_TICS.IS_v1.6 §6 pp.17–18] */
export function selectServerKey(publicKeys: readonly ServerKey[], keyId?: string): ServerKey {
    if (!Array.isArray(publicKeys))
        throw new ValidationError('publicKeys', 'array required');
    const candidates: ServerKey[] = [];
    for (const [index, key] of publicKeys.entries()) {
        if (!key || typeof key !== 'object')
            throw new ValidationError(`publicKeys[${index}]`, 'server key record required');
        if (key.purpose === 1)
            candidates.push(key);
    }
    if (candidates.length === 0)
        throw new ServerKeyUnavailableError();
    if (keyId !== undefined) {
        const selected = candidates.find(key => key.id === keyId);
        if (!selected)
            throw new ValidationError('keyId', 'must identify a purpose-one server encryption key');
        return validateServerKey(selected);
    }
    if (candidates.length !== 1)
        throw new ValidationError('keyId', 'required when multiple purpose-one server encryption keys are returned');
    return validateServerKey(candidates[0]!);
}
