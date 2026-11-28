import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { syncBuiltinESMExports } from 'node:module';
import { credentials } from '../fixtures/helpers.mjs';
import { serverKeys } from '../fixtures/helpers.mjs';
import { encryptV1 } from '../../dist/esm/v1/index.js';
import { SigningCredentials, CryptoError, verifyJws, encryptJws } from '../../dist/esm/index.js';

test('both encryption protocols erase temporary keys on success and failure', t => {
  const original = crypto.randomBytes;
  const temporaryKeys = [];
  t.mock.method(crypto, 'randomBytes', size => {
    const bytes = original(size);
    if (size === 32) temporaryKeys.push(bytes);
    return bytes;
  });
  syncBuiltinESMExports();
  t.after(() => { t.mock.restoreAll(); syncBuiltinESMExports(); });
  const server = serverKeys();
  const v1 = { id: 'test', key: server.publicKey.export({ type: 'spki', format: 'der' }).toString('base64') };
  encryptV1('{}', v1);
  assert.throws(() => encryptV1('{}', { id: 'test', key: 'invalid' }), CryptoError);
  encryptJws('a.b.c', server.record);
  assert.throws(() => encryptJws('a.b.c', { ...server.record, key: 'invalid' }), CryptoError);
  assert.equal(temporaryKeys.length, 4);
  for (const key of temporaryKeys) assert.ok(key.every(byte => byte === 0));
});

test('[C-3,C-5] JWS verification requires RS256 and RSA key material', () => {
  const input = credentials();
  const signed = new SigningCredentials(input).signJson('{}');
  const pem = crypto.createPublicKey(input.privateKey).export({ type: 'spki', format: 'pem' });
  assert.equal(verifyJws(signed, pem), true);
  const parts = signed.split('.');
  parts[0] = Buffer.from('{"alg":"HS256"}').toString('base64url');
  assert.equal(verifyJws(parts.join('.'), pem), false);
  const ec = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  assert.equal(verifyJws(signed, ec.publicKey), false);
  assert.throws(() => new SigningCredentials({ ...input, privateKey: ec.privateKey }), CryptoError);
  assert.throws(() => encryptJws(signed, { id: 'test', key: 'bad-key', algorithm: 'RSA', purpose: 1 }), CryptoError);
  const other = credentials();
  const partsForMismatch = signed.split('.');
  const contentForMismatch = `${partsForMismatch[0]}.${partsForMismatch[1]}`;
  const validOtherSignature = crypto.sign('sha256', Buffer.from(contentForMismatch, 'ascii'), { key: other.privateKey, padding: crypto.constants.RSA_PKCS1_PADDING }).toString('base64url');
  assert.equal(verifyJws(`${contentForMismatch}.${validOtherSignature}`, crypto.createPublicKey(other.privateKey)), false);
});

// RC_TICS.IS_v1.6 §5-1 pp.9–12: an unavailable signer must fail closed.
test('V2 emits a redacted CryptoError when the signing provider fails', t => {
  const signer = new SigningCredentials(credentials());
  t.after(() => {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  });
  t.mock.method(crypto, 'sign', () => { throw new Error('private-provider-diagnostic'); });
  syncBuiltinESMExports();
  assert.throws(() => signer.signJson('{}'), error =>
    error instanceof CryptoError && !JSON.stringify(error).includes('private-provider-diagnostic') &&
    !error.message.includes('private-provider-diagnostic'));
});
