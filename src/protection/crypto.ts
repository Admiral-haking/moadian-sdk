import { createPrivateKey, createPublicKey, X509Certificate, KeyObject, constants, sign, verify, randomBytes, publicEncrypt, createCipheriv } from 'node:crypto';
import { CryptoError, ValidationError } from '../diagnostics/errors.js';
import type { ServerKey } from '../model/exchange.js';
import { validateServerKey } from './server-keys.js';
import { verifyCertificateChain } from './certificate-policy.js';
import type { CertificatePolicy } from './certificate-policy.js';
/** PEM key and certificate inputs; never retained in errors/logs. [Contract C-3] */
export interface CredentialInput {
    /** Caller-owned signing private key. [Contract C-3] */
    privateKey?: string | Buffer | KeyObject;
    /** Synchronous RSA PKCS#1 v1.5 SHA-256 provider for nonexportable hardware
     * keys. Receives exact signing bytes and returns raw signature bytes. */
    externalSigner?: (input: Buffer) => Buffer;
    /** Caller-owned signing certificate in PEM or DER. [Contract C-3] */
    certificate: string | Buffer;
    /** Optional caller-supplied trust/revocation policy; absent means server-side trust only. [RC_TICS.IS_v1.6 §5 pp.9–12] */
    certificatePolicy?: CertificatePolicy;
}
/** Matched local signing identity; remote trust/revocation remains server-validated. [Contract C-3] */
export class SigningCredentials {
    #key: KeyObject | undefined;
    #externalSigner: ((input: Buffer) => Buffer) | undefined;
    #certificate: X509Certificate;
    /** Load RSA credentials and verify public-key correspondence. [Contract C-3] */
    constructor(input: CredentialInput) {
        try {
            this.#certificate = new X509Certificate(input.certificate);
            if (input.externalSigner !== undefined) {
                if (typeof input.externalSigner !== 'function' || input.privateKey !== undefined || this.#certificate.publicKey.asymmetricKeyType !== 'rsa')
                    throw new Error();
                this.#externalSigner = input.externalSigner;
            }
            else {
                if (input.privateKey === undefined)
                    throw new Error();
                this.#key = input.privateKey instanceof KeyObject ? input.privateKey : createPrivateKey(input.privateKey);
                if (this.#key.type !== 'private' || this.#key.asymmetricKeyType !== 'rsa')
                    throw new Error();
                const a = createPublicKey(this.#key).export({ type: 'spki', format: 'der' });
                const b = this.#certificate.publicKey.export({ type: 'spki', format: 'der' });
                if (!a.equals(b))
                    throw new Error();
            }
        }
        catch {
            throw new CryptoError('RSA private key and matching X.509 certificate required');
        }
        if (input.certificatePolicy !== undefined) {
            const verification = verifyCertificateChain({ pem: input.certificate }, input.certificatePolicy);
            if (!verification.valid)
                throw new CryptoError('Signing certificate failed the configured trust policy');
        }
    }
    /** Sign valid JSON with exact UTF-8/base64url JWS input and UTC sigT. [Contract C-3, C-4] */
    signJson(payload: string, at = new Date()): string {
        if (Number.isNaN(at.getTime()))
            throw new ValidationError('sigT', 'valid date required');
        if (at.getTime() < Date.parse(this.#certificate.validFrom) || at.getTime() > Date.parse(this.#certificate.validTo))
            throw new CryptoError('Signing certificate is outside its validity interval');
        try {
            JSON.parse(payload);
        }
        catch {
            throw new ValidationError('payload', 'valid JSON required');
        }
        try {
            const header = { alg: 'RS256', typ: 'jose', cty: 'text/plain', x5c: [this.#certificate.raw.toString('base64')], sigT: at.toISOString().replace(/\.\d{3}Z$/, 'Z'), crit: ['sigT'] };
            const content = Buffer.from(JSON.stringify(header), 'utf8').toString('base64url') + '.' + Buffer.from(payload, 'utf8').toString('base64url');
            const bytes = Buffer.from(content, 'ascii');
            const signature = this.#externalSigner
                ? this.#externalSigner(bytes)
                : sign('sha256', bytes, { key: this.#key!, padding: constants.RSA_PKCS1_PADDING });
            if (this.#externalSigner && (!Buffer.isBuffer(signature) || !verify('sha256', bytes, { key: this.#certificate.publicKey, padding: constants.RSA_PKCS1_PADDING }, signature)))
                throw new Error();
            return content + '.' + signature.toString('base64url');
        }
        catch {
            throw new CryptoError();
        }
    }
    /** Sign the nonce/client binding for one request. [RC_TICS.IS_v1.6 §5-1-2 p.11] */
    signIdentity(nonce: string, clientId: string, at = new Date()): string {
        if (!nonce || !clientId)
            throw new ValidationError('identity', 'nonce and clientId required');
        return this.signJson(JSON.stringify({ nonce, clientId }), at);
    }
}
/** Verify compact RS256 JWS cryptographically with an explicitly supplied key; does not establish trust. [Contract C-3, C-5] */
export function verifyJws(compact: string, publicKey: string | Buffer | KeyObject): boolean {
    try {
        const parts = compact.split('.');
        if (parts.length !== 3 || !parts.every(p => /^[A-Za-z0-9_-]+$/.test(p)))
            return false;
        const header: unknown = JSON.parse(Buffer.from(parts[0]!, 'base64url').toString('utf8'));
        if (!header || typeof header !== 'object' || Array.isArray(header))
            return false;
        const fields = header as Record<string, unknown>;
        if (fields.alg !== 'RS256' || fields.typ !== 'jose' || fields.cty !== 'text/plain' || typeof fields.sigT !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(fields.sigT) || Number.isNaN(Date.parse(fields.sigT)))
            return false;
        if (!Array.isArray(fields.crit) || fields.crit.length !== 1 || fields.crit[0] !== 'sigT')
            return false;
        if (!Array.isArray(fields.x5c) || fields.x5c.length < 1 || typeof fields.x5c[0] !== 'string' || !fields.x5c[0])
            return false;
        const key = publicKey instanceof KeyObject ? publicKey : createPublicKey(publicKey);
        if (key.asymmetricKeyType !== 'rsa')
            return false;
        const certificate = new X509Certificate(Buffer.from(fields.x5c[0], 'base64'));
        if (!certificate.publicKey.export({ type: 'spki', format: 'der' }).equals(key.export({ type: 'spki', format: 'der' })))
            return false;
        return verify('sha256', Buffer.from(`${parts[0]}.${parts[1]}`, 'ascii'), { key, padding: constants.RSA_PKCS1_PADDING }, Buffer.from(parts[2]!, 'base64url'));
    }
    catch {
        return false;
    }
}
/** Encrypt compact signed invoice using RSA-OAEP-256/A256GCM and protected-header AAD. [RC_TICS.IS_v1.6 §7-1-3 p.22–23] */
export function encryptJws(signedInvoice: string, serverKey: ServerKey): string {
    validateServerKey(serverKey);
    const signedParts = signedInvoice.split('.');
    if (signedParts.length !== 3 || signedParts.some(part => !/^[A-Za-z0-9_-]+$/.test(part)))
        throw new ValidationError('signedInvoice', 'compact JWS required');
    if (!serverKey.id)
        throw new ValidationError('kid', 'explicit server key identity required');
    const secret = randomBytes(32);
    try {
        try {
            const text = serverKey.key.includes('-----BEGIN') ? serverKey.key : `-----BEGIN PUBLIC KEY-----\n${serverKey.key}\n-----END PUBLIC KEY-----`;
            const key = createPublicKey(text);
            if (key.asymmetricKeyType !== 'rsa' || key.asymmetricKeyDetails?.modulusLength !== 4096)
                throw new CryptoError('Server encryption key must be 4096-bit RSA');
            const header = Buffer.from(JSON.stringify({ alg: 'RSA-OAEP-256', enc: 'A256GCM', kid: serverKey.id }), 'utf8').toString('base64url');
            const iv = randomBytes(12);
            const cipher = createCipheriv('aes-256-gcm', secret, iv);
            cipher.setAAD(Buffer.from(header, 'ascii'));
            const ciphertext = Buffer.concat([cipher.update(signedInvoice, 'utf8'), cipher.final()]);
            const wrapped = publicEncrypt({ key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, secret);
            return [header, wrapped.toString('base64url'), iv.toString('base64url'), ciphertext.toString('base64url'), cipher.getAuthTag().toString('base64url')].join('.');
        }
        catch (e) {
            if (e instanceof CryptoError)
                throw e;
            throw new CryptoError();
        }
    }
    finally {
        secret.fill(0);
    }
}
/** Preserve the historical module-level selector while routing to the purpose-one implementation. [RC_TICS.IS_v1.6 §6 pp.17–18] */
export { selectServerKey } from './server-keys.js';
