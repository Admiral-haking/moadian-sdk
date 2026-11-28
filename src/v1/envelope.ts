import { randomBytes, createCipheriv, createPublicKey, publicEncrypt, constants } from 'node:crypto';
import { CryptoError } from '../diagnostics/errors.js';
/** V1 encrypted fields. Reference: taxapi@1.1.0 pem.js generateInvoiceRequest.
 * No plaintext symmetric key is exposed in the return value. [JAVA-GUIDE pp.16–21; RC_TICS.IS_v1.6 §7 pp.19–33] */
export interface V1Envelope {
    data: string;
    iv: string;
    symmetricKey: string;
    encryptionKeyId: string;
}
/** Legacy XOR/AES-256-GCM envelope with RSA-OAEP-SHA256 wrapping of ASCII hex
 * key bytes. Reference: taxapi@1.1.0 pem.js and send-invoice.js.
 * This encoding must never be reused for the V2 JWE protocol. [JAVA-GUIDE pp.16–21; RC_TICS.IS_v1.6 §7 pp.19–33] */
export function encryptV1(payload: string, server: {
    id: string;
    key: string;
}): V1Envelope {
    const key = randomBytes(32);
    try {
        try {
            const iv = randomBytes(12);
            const bytes = Buffer.from(payload, 'utf8');
            for (let i = 0; i < bytes.length; i++)
                bytes[i] = bytes[i]! ^ key[i % key.length]!;
            const cipher = createCipheriv('aes-256-gcm', key, iv);
            const encrypted = Buffer.concat([cipher.update(bytes), cipher.final(), cipher.getAuthTag()]);
            const rsa = createPublicKey({ key: Buffer.from(server.key, 'base64'), format: 'der', type: 'spki' });
            if (rsa.asymmetricKeyType !== 'rsa' || !server.id)
                throw new Error();
            const wrapped = publicEncrypt({ key: rsa, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(key.toString('hex'), 'utf8'));
            return { data: encrypted.toString('base64'), iv: iv.toString('hex'), symmetricKey: wrapped.toString('base64'), encryptionKeyId: server.id };
        }
        catch {
            throw new CryptoError('V1 encryption failed');
        }
    }
    finally {
        key.fill(0);
    }
}
