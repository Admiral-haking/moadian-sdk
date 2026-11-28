import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, verify, createPublicKey } from 'node:crypto';
const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const ok = data => new Response(JSON.stringify({ result: { data } }));
const fiscal = nameTrade => ({ nameTrade, fiscalStatus: 'ACTIVE', economicCode: '00000000000', nationalId: '00000000000' });
// V1 get-token.js/get-fiscalId.js reference wire contracts.
test('V1 authenticates and uses the token for fiscal information without a certificate', async () => {
  const { MoadianV1Client } = await import('../../dist/esm/v1/client.js');
  const requests = [];
  const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async (url, init) => {
    requests.push({ url, init, body: JSON.parse(init.body) });
    return ok(url.endsWith('GET_TOKEN') ? { token: 'ephemeral-test-token', expiresIn: 30 } : fiscal('TEST'));
  }});
  assert.deepEqual(await client.getToken(), { token: 'ephemeral-test-token', expiresIn: 30 });
  assert.deepEqual(await client.getFiscalInformation('ephemeral-test-token'), fiscal('TEST'));
  assert.equal(requests[0].body.packet.data.username, 'ABCDEF');
  assert.equal(requests[1].body.packet.data, 'ABCDEF');
  assert.equal(requests[1].init.headers.Authorization, 'Bearer ephemeral-test-token');
  assert.equal(requests[1].init.redirect, 'error');
  assert.ok(requests[0].body.signature.length > 100);
});

test('V1 does not retry and does not leak HTTP response credentials', async () => {
  const { MoadianV1Client } = await import('../../dist/esm/v1/client.js');
  let calls = 0;
  const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async () => {
    calls++; return new Response('secret-response', { status: 503 });
  }});
  await assert.rejects(client.getToken(), e => !e.message.includes('secret-response'));
  assert.equal(calls, 1);
});

// Legacy taxapi UID/range/economic modules and arjavand reference-number method.
test('V1 query methods encode distinct endpoint payloads', async () => {
  const { MoadianV1Client } = await import('../../dist/esm/v1/client.js');
  const seen = [];
  const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async (url, init) => {
    seen.push({ path: new URL(url).pathname, ...JSON.parse(init.body) });
    return ok(url.endsWith('GET_SERVER_INFORMATION') ? { serverTime: 1000, publicKeys: [] } : url.endsWith('GET_ECONOMIC_CODE_INFORMATION') ? { nameTrade: 'TEST', taxpayerStatus: 'ACTIVE', nationalId: '00000000000' } : []);
  }});
  await client.getServerInformation();
  await client.getTaxpayer('12345678901');
  await client.inquiryByUid(['one', 'two'], 'token');
  await client.inquiryByReferenceNumber(['ref'], 'token');
  await client.inquiryByTimeRange(14050101, 14050102, 'token');
  assert.equal(seen[0].path.endsWith('/GET_SERVER_INFORMATION'), true);
  assert.deepEqual(seen[1].packet.data, { economicCode: '12345678901' });
  assert.deepEqual(seen[2].packet.data, [{ uid: 'one', fiscalId: 'ABCDEF' }, { uid: 'two', fiscalId: 'ABCDEF' }]);
  assert.deepEqual(seen[3].packet.data, { referenceNumber: ['ref'] });
  assert.deepEqual(seen[4].packet.data, { startDate: 14050101, endDate: 14050102 });
  await assert.rejects(client.inquiryByUid([], 'token'));
  await assert.rejects(client.inquiryByTimeRange(14050102, 14050101, 'token'));
});

test('V1 rejects malformed and service-error envelopes', async () => {
  const { MoadianV1Client } = await import('../../dist/esm/v1/client.js');
  for (const payload of ['bad-json', 'null', '{}', '{"errors":[{"code":"4101"}]}', '{"result":{"errors":[{"code":"x"}],"data":{}}}']) {
    const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async () => new Response(payload) });
    await assert.rejects(client.getFiscalInformation('token'));
  }
});

// Legacy INVOICE.V01 enqueue contract; transport fake avoids production records.
test('V1 submission encrypts invoices, preserves caller UID and returns receipts', async () => {
  const { MoadianV1Client } = await import('../../dist/esm/v1/client.js');
  const { publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const server = { id: 'server', key: publicKey.export({ type: 'spki', format: 'der' }).toString('base64') };
  let sent;
  const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async (url, init) => {
    sent = { url, ...JSON.parse(init.body) };
    return new Response(JSON.stringify({ result: [{ uid: 'caller-uid', referenceNumber: 'receipt' }] }));
  }});
  const invoice = { header: { taxid: 'ZZZZZZ0000000000000000' }, body: [{ sstt: 'private-description' }], payments: [] };
  const snapshot = JSON.stringify(invoice);
  const receipts = await client.submit([{ uid: 'caller-uid', invoice }], 'token', server);
  assert.equal(receipts[0].referenceNumber, 'receipt');
  assert.equal(sent.url.endsWith('/async/normal-enqueue'), true);
  assert.equal(sent.packets[0].uid, 'caller-uid');
  assert.equal(sent.packets[0].packetType, 'INVOICE.V01');
  assert.equal(sent.packets[0].retry, false);
  assert.equal(JSON.stringify(sent).includes('private-description'), false);
  assert.equal(JSON.stringify(invoice), snapshot);
  await assert.rejects(client.submit([], 'token', server));
  await assert.rejects(client.submit([{ uid: 'x', invoice: { header: {} } }], 'token', server));
});

test('V1 malformed URL errors redact input and protected calls require a token', async () => {
  const { MoadianV1Client } = await import('../../dist/esm/v1/client.js');
  assert.throws(() => new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, baseUrl: 'not-a-url-secret' }), e => !JSON.stringify(e).includes('not-a-url-secret'));
  let calls = 0;
  const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async () => { calls++; return ok({}); } });
  await assert.rejects(client.getFiscalInformation(undefined));
  assert.equal(calls, 0);
});

test('V1 concurrent fiscal calls bind each token to an independently valid signature', async () => {
  const { MoadianV1Client } = await import('../../dist/esm/v1/client.js');
  const traces = new Set();
  const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async (url, init) => {
    const body = JSON.parse(init.body);
    const token = init.headers.Authorization.slice(7);
    // Hand-sorted fields: Authorization, data, dataSignature, encryptionKeyId,
    // fiscalId, iv, packetType, requestTraceId, retry, symmetricKey, timestamp, uid.
    const expected = [token, 'ABCDEF', '#', '#', 'ABCDEF', '#', 'GET_FISCAL_INFORMATION', init.headers.requestTraceId, 'false', '#', init.headers.timestamp, body.packet.uid].join('#');
    assert.equal(verify('RSA-SHA256', Buffer.from(expected), createPublicKey(privateKey), Buffer.from(body.signature, 'base64')), true);
    traces.add(init.headers.requestTraceId);
    return ok(fiscal(token));
  }});
  const results = await Promise.all(['first', 'second'].map(token => client.getFiscalInformation(token)));
  assert.deepEqual(results, [fiscal('first'), fiscal('second')]);
  assert.equal(traces.size, 2);
});
