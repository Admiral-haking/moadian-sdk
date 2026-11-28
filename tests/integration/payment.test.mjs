import test from 'node:test';
import assert from 'node:assert/strict';
import { MoadianClient } from '../../dist/esm/index.js';
import { credentials } from '../fixtures/helpers.mjs';

test('payment validates each input and rejects an unknown request status', async () => {
  const request = { taxId: 'ZZZZZZ0000000000000000', paidAmount: 100, paymentDate: 1700000000000, paymentMethod: 'CASH' };
  let count = 0;
  const client = new MoadianClient({ ...credentials(), clientId: 'ABCDEF', fetch: async url => {
    count++;
    return new Response(JSON.stringify(url.endsWith('/nonce') ? { nonce: 'test', expDate: '2099' } : { requestStatus: 'UNKNOWN', error: [], createDate: 1 }));
  }});
  for (const change of [{ taxId: 'bad' }, { paymentDate: -1 }, { paymentMethod: 'UNKNOWN' }, { terminalNumber: 1 }, { referenceNumber: 1 }])
    await assert.rejects(client.registerPayment({ ...request, ...change }));
  assert.equal(count, 0);
  await assert.rejects(client.registerPayment({ ...request, terminalNumber: '0001' }), e => e.name === 'ProtocolError');
});

test('payment uses the Java SDK POST body and parses request status', async () => {
  const payment = { taxId: 'ZZZZZZ0000000000000000', paidAmount: 100, paymentDate: 1700000000000, paymentMethod: 'CASH', referenceNumber: 'test' };
  const calls = [];
  const client = new MoadianClient({ ...credentials(), clientId: 'ABCDEF', fetch: async (url, init) => {
    if (url.endsWith('/nonce')) return new Response(JSON.stringify({ nonce: 'synthetic', expDate: '2099' }));
    calls.push({ url, init });
    return new Response(JSON.stringify({ requestStatus: 'SUCCESS', error: [], createDate: 1700000000001 }));
  }});
  assert.equal((await client.registerPayment(payment)).requestStatus, 'SUCCESS');
  assert.equal(calls[0].url.endsWith('/invoice-payment'), true);
  assert.equal(calls[0].init.method, 'POST');
  assert.deepEqual(JSON.parse(calls[0].init.body), payment);
  await assert.rejects(client.registerPayment({ ...payment, paidAmount: -1 }));
  assert.equal(calls.length, 1);
});

// RC_TICS.IS_v1.6 §11 pp.45–47; Java RegisterPaymentResultModel/ErrorModel: payment errors contain code/message only.
test('payment parses the documented code/message error shape', async () => {
  const payment = { taxId: 'ZZZZZZ0000000000000000', paidAmount: 100, paymentDate: 1700000000000, paymentMethod: 'CASH' };
  const client = new MoadianClient({ ...credentials(), clientId: 'ABCDEF', fetch: async url =>
    new Response(JSON.stringify(url.endsWith('/nonce')
      ? { nonce: 'synthetic', expDate: '2099' }
      : { requestStatus: 'FAILED', error: [{ code: 'PAYMENT-001', message: 'declined' }], createDate: 1700000000002 })) });
  const result = await client.registerPayment(payment);
  assert.deepEqual(result, {
    requestStatus: 'FAILED',
    error: [{ code: 'PAYMENT-001', message: 'declined' }],
    createDate: 1700000000002,
  });
});
