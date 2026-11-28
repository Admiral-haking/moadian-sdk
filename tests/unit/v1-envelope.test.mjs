import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, privateDecrypt, createDecipheriv, constants } from 'node:crypto';

// V1 reference pem.js/send-invoice.js: hex key wrap, hex IV, GCM tag suffix, XOR.
test('V1 envelope decrypts independently back to UTF-8 invoice bytes', async () => {
  const { encryptV1 } = await import('../../dist/esm/v1/envelope.js');
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const server = { id: 'test-key', key: publicKey.export({ type: 'spki', format: 'der' }).toString('base64') };
  const payload = JSON.stringify({ description: 'حمل', amount: 100 });
  const first = encryptV1(payload, server);
  const second = encryptV1(payload, server);
  assert.notEqual(first.iv, second.iv);
  assert.equal(first.encryptionKeyId, 'test-key');
  const keyHex = privateDecrypt({ key: privateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(first.symmetricKey, 'base64')).toString();
  assert.match(keyHex, /^[0-9a-f]{64}$/);
  assert.match(first.iv, /^[0-9a-f]{24}$/);
  const key = Buffer.from(keyHex, 'hex');
  const encrypted = Buffer.from(first.data, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(first.iv, 'hex'));
  decipher.setAuthTag(encrypted.subarray(-16));
  const xored = Buffer.concat([decipher.update(encrypted.subarray(0, -16)), decipher.final()]);
  const plain = Buffer.from(xored.map((v, i) => v ^ key[i % 32]));
  assert.equal(plain.toString(), payload);
  assert.equal('key' in first, false);
});

test('V1 envelope rejects invalid server keys without exposing input', async () => {
  const { encryptV1 } = await import('../../dist/esm/v1/envelope.js');
  assert.throws(() => encryptV1('secret-invoice', { id: 'id', key: 'bad-key' }), e => !e.message.includes('secret-invoice') && !e.message.includes('bad-key'));
});
