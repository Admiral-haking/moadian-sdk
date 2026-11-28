import test from 'node:test';
import assert from 'node:assert/strict';

test('authority snapshot connects product, service, currency and VAT checks using copied records', async () => {
  const { createAuthorityContext } = await import('../../dist/esm/controls/authority.js');
  const products = [{ sstid: '1234567890123', service: true, vatRate: '10.00' }];
  const context = createAuthorityContext({ products, currencies: ['IRR', 'USD'] });
  products[0].vatRate = '20';
  assert.equal(context.productBankCheck('1234567890123'), true);
  assert.equal(context.productBankCheck('9999999999999'), false);
  assert.equal(context.productIsService('1234567890123'), true);
  assert.equal(context.productIsService('9999999999999'), undefined);
  assert.equal(context.vatRateCheck('1234567890123', '10'), true);
  assert.equal(context.vatRateCheck('1234567890123', '20'), false);
  assert.equal(context.currencyCodes.has('USD'), true);
});

test('authority snapshot rejects ambiguous or malformed records', async () => {
  const { createAuthorityContext } = await import('../../dist/esm/controls/authority.js');
  assert.throws(() => createAuthorityContext({ products: [{ sstid: 'bad', service: true, vatRate: '10' }], currencies: ['USD'] }));
  const record = { sstid: '1234567890123', service: false, vatRate: '10' };
  assert.throws(() => createAuthorityContext({ products: [record, record], currencies: ['USD'] }));
  assert.throws(() => createAuthorityContext({ products: [], currencies: ['usd'] }));
  for (const vatRate of ['-1', '101'])
    assert.throws(() => createAuthorityContext({ products: [{ ...record, vatRate }], currencies: ['USD'] }));
  const context = createAuthorityContext({ products: [], currencies: [] });
  assert.equal(context.vatRateCheck('9999999999999', '10'), false);
});
