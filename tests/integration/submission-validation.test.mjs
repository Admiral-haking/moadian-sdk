import test from 'node:test';
import assert from 'node:assert/strict';
import { MoadianClient } from '../../dist/esm/index.js';
import { MoadianV1Client } from '../../dist/esm/v1/index.js';
import { credentials, invoice, serverKeys, json } from '../fixtures/helpers.mjs';

test('full sending mode requires authority context for every invoice before transport', async () => {
  const identity = credentials();
  let calls = 0;
  const fetch = async () => { calls++; throw new Error('unexpected network'); };
  const v2 = new MoadianClient({ ...identity, clientId: 'ABCDEF', fetch, validationMode: 'full' });
  await assert.rejects(v2.submit([{ invoice: invoice(), fiscalId: 'ABCDEF', requestTraceId: '00000000-0000-4000-8000-000000000001' }]), e => e.field === 'validationContext');
  const v1 = new MoadianV1Client({ privateKey: identity.privateKey, fiscalId: 'ABCDEF', fetch, validationMode: 'full' });
  await assert.rejects(v1.submit([{ uid: 'one', invoice: invoice() }], 'token', { id: 'test', key: 'unused' }), e => e.field === 'validationContext');
  assert.equal(calls, 0);
});

test('V1 and V2 enforce explicit full-validation context before network activity', async () => {
  const identity = credentials();
  let calls = 0;
  const fetch = async () => { calls++; throw new Error('network should not run'); };
  const value = invoice();
  value.body[0].sstid = 'bad';
  const validationContext = { check: () => true, productBankCheck: () => true, now: 2000, submissionAt: 2000, allowedIssueDelayMs: 2000 };
  const v2 = new MoadianClient({ ...identity, clientId: 'ABCDEF', fetch });
  await assert.rejects(v2.submit([{ invoice: value, fiscalId: 'ABCDEF', requestTraceId: '00000000-0000-4000-8000-000000000001', validationContext }]),
    error => error.fieldErrors?.some(item => item.field === 'body[0].sstid'));
  const v1 = new MoadianV1Client({ privateKey: identity.privateKey, fiscalId: 'ABCDEF', fetch });
  await assert.rejects(v1.submit([{ uid: 'one', invoice: value, validationContext }], 'token', { id: 'unused', key: 'unused' }),
    error => error.fieldErrors?.some(item => item.field === 'body[0].sstid'));
  assert.equal(calls, 0);
});

test('full mode runs the context-backed catalogue before signing and permits a valid invoice', async () => {
  const identity = credentials();
  const key = serverKeys();
  const validationContext = { check: () => true, productBankCheck: () => true, now: 2000, submissionAt: 2000, allowedIssueDelayMs: 2000 };
  const valid = invoice();
  valid.header.tob = 2;
  valid.header.tinb = '00000000000';
  valid.body[0].nw = '1';
  const paths = [];
  const fetch = async url => {
    const path = new URL(url).pathname.split('/').at(-1);
    paths.push(path);
    if (path === 'nonce') return json({ nonce: `NONCE-${paths.length}`, expDate: '2099-01-01T00:00:00Z' });
    return json({ timestamp: 1, result: [{ uid: '00000000-0000-4000-8000-000000000001', packetType: null, referenceNumber: 'REFERENCE', data: null }] });
  };
  const client = new MoadianClient({ ...identity, clientId: 'ABCDEF', fetch, validationMode: 'full' });
  const receipt = await client.submit([{ invoice: valid, fiscalId: 'ABCDEF', requestTraceId: '00000000-0000-4000-8000-000000000001', validationContext }], key.record);
  assert.equal(receipt.result[0].referenceNumber, 'REFERENCE');
  assert.deepEqual(paths, ['nonce', 'invoice']);
});

test('both client constructors reject an unknown validation mode', () => {
  const identity = credentials();
  assert.throws(() => new MoadianClient({ ...identity, clientId: 'ABCDEF', validationMode: 'remote' }), error => error.field === 'validationMode');
  assert.throws(() => new MoadianV1Client({ privateKey: identity.privateKey, fiscalId: 'ABCDEF', validationMode: 'remote' }), error => error.field === 'validationMode');
});
