import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import * as sdk from '../../dist/esm/index.js';
import {MoadianV1Client} from '../../dist/esm/v1/index.js';
import {credentials, invoice, json} from '../fixtures/helpers.mjs';

test('[Contract C-7] ContractGapError remains an import-compatible diagnostic class', () => {
  const error = new sdk.ContractGapError('legacy-compatibility');
  assert.equal(error.gap, 'legacy-compatibility');
  assert.equal(error.category, 'contract-gap');
  assert.equal(error.code, 'legacy-compatibility');
  assert.equal(error.field, 'contract');
  assert.deepEqual(error.fieldErrors, [{field: 'contract', code: 'legacy-compatibility'}]);
  const detailed = new sdk.ContractGapError('UG-11', {field: 'body[0].sstid', code: 'SSTID_PRODUCT_BANK_UNAVAILABLE', value: 'safe-test-value'});
  assert.deepEqual(detailed.fieldErrors, [{field: 'body[0].sstid', code: 'SSTID_PRODUCT_BANK_UNAVAILABLE', value: 'safe-test-value'}]);
});

test('[RC_IITP Table3 p.24] tax-id generation rejects omitted inputs as validation, not UG-01', () => {
  assert.throws(() => sdk.generateTaxId(), error => error instanceof sdk.ValidationError && error.field === 'memoryId');
});

test('[RC_TICS §7 pp.19–33] V1 submission requires a caller-supplied tax-id', async () => {
  const {privateKey} = generateKeyPairSync('rsa', {modulusLength: 2048});
  const client = new MoadianV1Client({fiscalId: 'ABCDEF', privateKey});
  await assert.rejects(
    client.submit([{uid: 'one', invoice: {header: {}}}], 'token', {id: 'server', key: 'unused'}),
    error => error instanceof sdk.ValidationError && error.field === 'invoice.header.taxid',
  );
});

test('[UG-02; RC_TICS §11 pp.45–47] ambiguous payment(request) stays a contract gap without a network write', async () => {
  const calls = [];
  const payment = {
    taxId: 'ZZZZZZ0000000000000000',
    paidAmount: 1000,
    paymentDate: 1700000000000,
    paymentMethod: 'CASH',
  };
  const client = new sdk.MoadianClient({
    ...credentials(),
    clientId: 'ZZZZZZ',
    fetch: async (url, init) => {
      calls.push({url: new URL(url), init});
      if (new URL(url).pathname.endsWith('/nonce'))
        return json({nonce: 'NONCE-FOR-TEST', expDate: '2099-01-01T00:00:00Z'});
      return json({requestStatus: 'SUCCESS', error: [], createDate: 1700000000000});
    },
  });
  await assert.rejects(client.payment(payment), error =>
    error instanceof sdk.ContractGapError &&
    error.gap === 'UG-02' &&
    error.code === 'PAYMENT_CONTRACT_UNVERIFIED' &&
    error.field === 'payment');
  assert.equal(calls.length, 0);
});

test('[UG-12; RC_IITP Tables78–80 pp.87–88; Java HeaderDto] root serialization keeps sg behind the authority-shape gap', () => {
  const value = invoice();
  value.header.inp = 8;
  value.header.sg = [{sgid: '1234567890123', sgt: 'Shoes'}];
  assert.throws(() => sdk.serializeInvoice(value), error =>
    error instanceof sdk.ContractGapError && error.gap === 'UG-12' && error.field === 'header.sg');
  value.header.sg = [{sgid: 'bad', sgt: 'Shoes'}];
  assert.throws(() => sdk.serializeInvoice(value), error => error instanceof sdk.ValidationError && error.field === 'header.sg[0].sgid');
});

test('[UG-01/UG-11; RC_IITP Tables3 and 29 pp.24,50–51] missing authority evidence remains explicit', () => {
  assert.throws(() => sdk.validateTable03(invoice(), {}), error =>
    error instanceof sdk.ContractGapError && error.gap === 'UG-01' && error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.throws(() => sdk.validateTable29(invoice(), {}), error =>
    error instanceof sdk.ContractGapError && error.gap === 'UG-11' && error.code === 'SSTID_PRODUCT_BANK_UNAVAILABLE');
});

test('[UG-11; RC_TICS §6 pp.17–18] absent purpose-one server key remains a contract boundary', () => {
  assert.throws(() => sdk.selectServerKey([{id: 'signing', key: 'key', algorithm: 'RSA', purpose: 2}]), error =>
    error instanceof sdk.ContractGapError && error.gap === 'UG-11' && error.code === 'SERVER_ENCRYPTION_KEY_UNAVAILABLE');
});

test('[UG-11; RC_TICS §5 pp.9–12] missing trust anchors remain a contract boundary', () => {
  assert.throws(() => sdk.verifyCertificateChain(undefined, undefined), error =>
    error instanceof sdk.ContractGapError && error.gap === 'UG-11' && error.code === 'TRUST_ANCHOR_UNAVAILABLE');
});
