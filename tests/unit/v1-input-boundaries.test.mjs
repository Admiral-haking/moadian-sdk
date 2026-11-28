import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, createPublicKey } from 'node:crypto';
import { MoadianV1Client, normalizeV1, signV1, encryptV1 } from '../../dist/esm/v1/index.js';
const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });

test('legacy normalization rejects non-wire values and cycles with typed validation', () => {
  const cyclic = {}; cyclic.self = cyclic;
  for (const value of [undefined, NaN, Infinity, 1n, () => {}, new Date(), cyclic, { 'a.b': 1 }]) {
    assert.throws(() => normalizeV1(value), e => e.name === 'ValidationError');
  }
  assert.equal(normalizeV1(Object.assign(Object.create(null), { b: 'B', a: 'A' })), 'A#B');
  assert.equal(normalizeV1({ a: '', b: true, c: 0 }), '##true#0');
  assert.throws(() => signV1({ a: 1 }, 'invalid-key'), e => e.name === 'CryptoError');
  assert.equal(typeof signV1({ a: 1 }, privateKey.export({ type: 'pkcs8', format: 'pem' })), 'string');
});

test('legacy credential configuration rejects unsafe URLs and non-RSA private keys', () => {
  for (const baseUrl of ['http://example.test/', 'https://user:password@example.test/', 'https://example.test/?query=1', 'https://example.test/#hash']) {
    assert.throws(() => new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, baseUrl }));
  }
  assert.throws(() => new MoadianV1Client({ fiscalId: 'bad', privateKey }));
  assert.throws(() => new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey: 'invalid-key' }));
  assert.throws(() => new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey: createPublicKey(privateKey) }));
});

test('legacy client errors redact transport failures and malformed token responses', async () => {
  const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async () => { throw new Error('secret'); } });
  await assert.rejects(client.getToken(), e => !e.message.includes('secret'));
  for (const data of [null, {}, { token: 1 }, { token: '' }, { token: 'test', expiresIn: '30' }]) {
    const malformed = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async () => new Response(JSON.stringify({ result: { data } })) });
    await assert.rejects(malformed.getToken());
  }
  await assert.rejects(client.getFiscalInformation(''));
  await assert.rejects(client.getFiscalInformation('bad\r\nheader'));
  await assert.rejects(client.getTaxpayer('1'));
  await assert.rejects(client.inquiryByUid([''], 'token'));
});

test('legacy envelope rejects missing key id and non-RSA public material', () => {
  const { publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  assert.throws(() => encryptV1('data', { id: 'id', key: publicKey.export({ type: 'spki', format: 'der' }).toString('base64') }));
  assert.throws(() => encryptV1('data', { id: '', key: createPublicKey(privateKey).export({ type: 'spki', format: 'der' }).toString('base64') }));
});

test('legacy submission rejects duplicate UIDs and missing tokens before transport', async () => {
  let calls = 0;
  const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async () => { calls++; } });
  const row = { uid: 'same', invoice: { header: { taxid: 'test' } } };
  await assert.rejects(client.submit([row, row], 'token'), e => e.field === 'uid');
  await assert.rejects(client.submit([row], ''), e => e.field === 'token');
  await assert.rejects(client.submit({}, 'token'), e => e.field === 'invoices');
  await assert.rejects(client.submit([{ uid: 'missing', invoice: {} }], 'token'), e => e.name === 'ValidationError' && e.field === 'invoice.header.taxid');
  assert.equal(calls, 0);
});

test('legacy submission rejects a synchronous response in place of enqueue receipts', async () => {
  const serverKey = { id: 'test', key: createPublicKey(privateKey).export({ type: 'spki', format: 'der' }).toString('base64') };
  const client = new MoadianV1Client({
    fiscalId: 'ABCDEF', privateKey,
    fetch: async () => new Response(JSON.stringify({ result: { data: {} } })),
  });
  await assert.rejects(client.submit([{ uid: 'one', invoice: { header: { taxid: 'ZZZZZZ0000000000000000' } } }], 'token', serverKey),
    e => e.name === 'ProtocolError' && e.message.includes('receipt list'));
});
