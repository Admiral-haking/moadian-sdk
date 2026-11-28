import test from 'node:test';
import assert from 'node:assert/strict';

test('legacy identity optional fields and null packet types retain their documented shape', async () => {
  const { parseV1TaxpayerInformation, parseV1InquiryResults } = await import('../../dist/esm/v1/models.js');
  const data = { nameTrade: 'TEST', nationalId: '00000000000', taxpayerStatus: 'ACTIVE', taxpayerType: 'NATURAL', postalcodeTaxpayer: '0000000000', addressTaxpayer: 'TEST' };
  assert.deepEqual(parseV1TaxpayerInformation(data), data);
  assert.equal(parseV1TaxpayerInformation({ ...data, addressTaxpayer: null }).addressTaxpayer, undefined);
  const row = { uid: 'one', referenceNumber: 'ref', status: 'NOT_FOUND', packetType: null, fiscalId: 'ABCDEF', sign: '', data: null };
  assert.deepEqual(parseV1InquiryResults([row]), [row]);
});

test('legacy inquiries preserve receipt status and validate nested content errors', async () => {
  const { parseV1InquiryResults } = await import('../../dist/esm/v1/models.js');
  const row = { uid: 'one', referenceNumber: 'ref', status: 'FAILED', packetType: 'INVOICE.V01', fiscalId: 'ABCDEF', sign: '', data: { error: [{ code: '03001', message: 'synthetic', errorType: 'ERROR' }], warning: [], success: false } };
  assert.deepEqual(parseV1InquiryResults([row]), [row]);
  assert.equal(parseV1InquiryResults([{ ...row, status: 'NOT_FOUND', data: null }])[0].data, null);
  assert.throws(() => parseV1InquiryResults([{ ...row, data: { error: [], warning: [], success: 'false' } }]));
  assert.throws(() => parseV1InquiryResults([{ ...row, status: 1 }]));
});

test('legacy receipts preserve per-packet failure details and reject missing correlation IDs', async () => {
  const { parseV1Receipts } = await import('../../dist/esm/v1/models.js');
  const receipts = [{ uid: 'one', referenceNumber: 'ref' }, { uid: 'two', referenceNumber: null, errorCode: '04111', errorDetail: 'synthetic rejection' }];
  assert.deepEqual(parseV1Receipts(receipts), receipts);
  for (const malformed of [{}, [null], [{ referenceNumber: 'ref' }], [{ uid: 'one', errorCode: 4111 }]])
    assert.throws(() => parseV1Receipts(malformed));
});

test('legacy identity responses preserve identifiers as strings and reject malformed status', async () => {
  const { parseV1FiscalInformation, parseV1TaxpayerInformation } = await import('../../dist/esm/v1/models.js');
  const common = { nameTrade: 'SYNTHETIC', nationalId: '00000000000' };
  assert.deepEqual(parseV1FiscalInformation({ ...common, economicCode: '00000000001', fiscalStatus: 'ACTIVE' }), { ...common, economicCode: '00000000001', fiscalStatus: 'ACTIVE' });
  assert.deepEqual(parseV1TaxpayerInformation({ ...common, taxpayerStatus: 'ACTIVE' }), { ...common, taxpayerStatus: 'ACTIVE' });
  assert.throws(() => parseV1FiscalInformation({ ...common, economicCode: 1, fiscalStatus: 'ACTIVE' }));
  assert.throws(() => parseV1TaxpayerInformation({ ...common, taxpayerStatus: null }));
});

test('legacy server information parser preserves valid fields and rejects malformed keys', async () => {
  const { parseV1ServerInformation } = await import('../../dist/esm/v1/models.js');
  const data = { serverTime: 1000, publicKeys: [{ id: 'id', key: 'public', algorithm: 'RSA', purpose: 1 }] };
  assert.deepEqual(parseV1ServerInformation(data), data);
  for (const value of [null, {}, { ...data, serverTime: '1000' }, { ...data, publicKeys: [{}] }])
    assert.throws(() => parseV1ServerInformation(value));
});
