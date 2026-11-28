import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, verify } from 'node:crypto';

test('V1 rejects sparse arrays and array properties omitted by JSON serialization', async () => {
  const { normalizeV1 } = await import('../../dist/esm/v1/crypto.js');
  assert.throws(() => normalizeV1({ body: new Array(1) }));
  const array = [1]; array.extra = 'not-on-wire';
  assert.throws(() => normalizeV1(array));
});

// Legacy V1 normalization/signature contract; live GET_TOKEN reference probe.
test('V1 normalization preserves sorted flattened values, escaping and array indices', async () => {
  const { normalizeV1 } = await import('../../dist/esm/v1/crypto.js');
  assert.equal(normalizeV1({ z: null, a: ['a#b', '', false, 0] }), 'a##b###false#0##');
  assert.equal(normalizeV1({ b: { z: 'last', a: 'first' }, a: 12 }), '12#first#last');
});

// Legacy V1 packet authentication: RSA PKCS#1 v1.5 with SHA-256.
test('V1 signatures verify independently against the exact normalized bytes', async () => {
  const { signV1 } = await import('../../dist/esm/v1/crypto.js');
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const signature = signV1({ b: 'two', a: 'one' }, privateKey);
  assert.equal(verify('RSA-SHA256', Buffer.from('one#two'), publicKey, Buffer.from(signature, 'base64')), true);
  assert.equal(verify('RSA-SHA256', Buffer.from('changed'), publicKey, Buffer.from(signature, 'base64')), false);
});
