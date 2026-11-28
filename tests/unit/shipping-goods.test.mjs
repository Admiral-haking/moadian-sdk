import test from 'node:test';
import assert from 'node:assert/strict';
import { invoice } from '../fixtures/helpers.mjs';
import * as sdk from '../../dist/esm/index.js';
import { serializeInvoice, validateTable78, validateTable79, validateTable80 } from '../../dist/esm/index.js';

test('[UG-12; Tables78–80 p.87–88] low-level shipping shape is checked, but root serialization remains gated', () => {
  const value = invoice();
  value.header.inp = 8;
  value.header.sg = [{ sgid: '1234567890123', sgt: 'کفش' }];
  assert.throws(() => serializeInvoice(value), error => error instanceof sdk.ContractGapError && error.gap === 'UG-12' && error.field === 'header.sg');
  assert.doesNotThrow(() => validateTable78(value));
  const calls = [];
  validateTable79(value, { productBankCheck: id => { calls.push(id); return true; } });
  assert.deepEqual(calls, ['1234567890123']);
  assert.doesNotThrow(() => validateTable80(value));
});

// IITP Tables78–80 pp.87–88; Java HeaderDto.sg/List<ShippingGoodDto>.
test('transported goods accept the Java DTO array schema and preserve input', async () => {
  const { validateShippingGoods } = await import('../../dist/esm/controls/shipping-goods.js');
  const goods = [{ sgid: '1234567890123', sgt: 'کفش' }];
  const snapshot = JSON.stringify(goods);
  assert.doesNotThrow(() => validateShippingGoods(goods));
  assert.equal(JSON.stringify(goods), snapshot);
});

test('transported goods reject malformed arrays and report nested field paths', async () => {
  const { validateShippingGoods } = await import('../../dist/esm/controls/shipping-goods.js');
  for (const [value, field] of [[undefined, 'header.sg'], [{}, 'header.sg'], [[], 'header.sg'], [[null], 'header.sg[0]'], [[{ sgid: '1', sgt: 'goods' }], 'header.sg[0].sgid'], [[{ sgid: '1234567890123', sgt: 'x'.repeat(401) }], 'header.sg[0].sgt']]) {
    assert.throws(() => validateShippingGoods(value), error => error.field === field);
  }
});

test('shipping schema rejects extra fields and non-plain records', async () => {
  const { validateShippingGoods } = await import('../../dist/esm/controls/shipping-goods.js');
  for (const item of [[], new Date(), { sgid: '1234567890123', sgt: 'test', extra: 1 }, { sgid: '1234567890123', sgt: null }])
    assert.throws(() => validateShippingGoods([item]));
  const value = invoice();
  value.header.inp = 8;
  value.header.sg = [{ sgid: '1234567890123', sgt: 'test' }];
  assert.throws(() => validateTable79(value), e => e.code === 'TABLE_79_PRODUCT_BANK_UNAVAILABLE');
  assert.throws(() => validateTable79(value, { productBankCheck: () => false }), e => e.field === 'header.sg[0].sgid');
});
