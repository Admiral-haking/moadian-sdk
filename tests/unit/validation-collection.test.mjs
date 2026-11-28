import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';
import {invoice} from '../fixtures/helpers.mjs';

function fullInvoice() {
  const value = invoice();
  Object.assign(value.header, {tob: 2, tinb: '00000000000', tprdis: '2469', tdis: '69', tadis: '2400', tvam: '240', todam: '0', tbill: '2640', setm: 1});
  Object.assign(value.body[0], {mu: '164', nw: '1', odam: '0', olam: '0', tsstam: '2640'});
  return value;
}

function context() {
  return {check: () => true, productBankCheck: () => true, validVatRates: new Set(['0', '9', '10', '15']), now: 2000, submissionAt: 2000, allowedIssueDelayMs: 2000};
}

test('[Table2, Table21] serializer preserves supplied net-weight precision when catalogue delegates it', () => {
  const value = fullInvoice();
  value.header.tonw = '1.23456789';
  assert.equal(JSON.parse(sdk.serializeInvoice(value)).header.tonw, 1.23456789);
});

test('[Table44,85] ordinary oil VAT is validated through the default entry point', () => {
  const value = fullInvoice();
  value.header.inp = 9;
  assert.doesNotThrow(() => sdk.validateInvoice(value));
  value.body[0].vam = '241';
  assert.throws(() => sdk.validateInvoice(value), e => e.field === 'vam');
});

test('[C-4,C-8, Table 2] serialization rejects malformed fields before producing an invoice', () => {
  const cases = [
    ['header', null, 'header', null],
    ['body', 'fee', 'body[0].fee', true],
    ['body', 'fee', 'body.fee', null],
    ['body', 'sstt', 'body[0].sstt', 42],
    ['body', 'sstid', 'body[0].sstid', 'A123456789012'],
    ['header', 'sg', 'header[0].sg', 'not-an-array'],
    ['header', 'inno', 'inno', 'ZZZZZZZZZZ'],
    ['header', 'taxid', 'taxid', 'Z'.repeat(21) + '\n'],
    ['header', 'ins', 'irtaxid', 2],
  ];
  for (const [group, key, field, input] of cases) {
    const value = fullInvoice();
    if (key === null) value[group] = input;
    else (group === 'header' ? value.header : value.body[0])[key] = input;
    assert.throws(() => sdk.serializeInvoice(value), e => e.field === field, field);
  }
});

test('[C-4, Table 2] serialization keeps exact payment amounts and string identifiers', () => {
  const value = fullInvoice();
  value.payments.push({ trn: '000123', pv: '100' });
  const serialized = sdk.serializeInvoice(value);
  assert.deepEqual(JSON.parse(serialized).payments, [{ trn: '000123', pv: 100 }]);
});

test('[C-8, Table32] aggregate validation attaches an invalid unit to the correct row', () => {
  const value = fullInvoice();
  value.body.push({ ...value.body[0], mu: 'invalid' });
  assert.throws(() => sdk.validateInvoice(value, context()), error =>
    error.fieldErrors.some(detail => detail.field === 'body[1].mu' && detail.code.includes('MU_NOT_IN_LIST')));
});

test('[C-8, UG-11, Tables3–88] missing authority evidence is collected while adapter failures remain unchanged', () => {
  const value = fullInvoice();
  assert.throws(() => sdk.validateInvoice(value, { ...context(), productBankCheck: undefined }),
    error => error instanceof sdk.ContractGapError && error.gap === 'UG-11' && error.code === 'SSTID_PRODUCT_BANK_UNAVAILABLE' && error.field === 'body[0].sstid');
  const outage = new Error('product bank unavailable');
  assert.throws(() => sdk.validateInvoice(value, { ...context(), productBankCheck: () => { throw outage; } }),
    error => error === outage);
});

test('[C-8, UG-11, Tables29 and 79] contract-gap details retain normalized field paths in aggregates', () => {
  const value = fullInvoice();
  value.header.inp = 8;
  Object.assign(value.header, { lno: '123456', ocu: '364', oci: '12345', dco: '364', dci: '54321', tid: '1234567890', rid: '12345678901', lt: 1, cno: 'VIN123', did: '1234567890', sgid: '1234567890123' });
  assert.throws(() => sdk.validateInvoice(value, { ...context(), productBankCheck: undefined }), error => {
    assert.equal(error instanceof sdk.AmadastValidationError, true);
    const gapDetails = error.fieldErrors.filter(detail => detail.code.includes('PRODUCT_BANK_UNAVAILABLE'));
    assert.ok(gapDetails.some(detail => detail.field === 'body[0].sstid'));
    assert.ok(gapDetails.some(detail => detail.field === 'header.sgid'));
    return gapDetails.every(detail => detail.code.length > 0);
  });
});

test('[C-8, Tables3–88] ordinary invoice passes all applicable controls with evidence', () => {
  assert.doesNotThrow(() => sdk.validateInvoice(fullInvoice(), context()));
});

test('[C-8, Table38] customs-value failure is collected once by orchestration', () => {
  const value = fullInvoice();
  value.header.inp = 7;
  Object.assign(value.header, {tprdis: '2469', tdis: '0', tadis: '2469', tvam: '0', todam: '0', tbill: '2469'});
  Object.assign(value.body[0], {
    nw: '1', fee: '1234.5', ssrv: '2469', sscv: '1', cut: 'USD', exr: '1',
    prdis: '2469', dis: '0', adis: '2469', vra: '0', vam: '0', odam: '0', olam: '0', tsstam: '2469'
  });
  assert.throws(() => sdk.validateInvoice(value, {
    ...context(),
    customs: {currency: 'USD', rate: '1', value: '2500', foreignValue: '1'}
  }), error => {
    const details = error.fieldErrors.filter(detail => detail.code === 'TABLE_38_CUSTOMS_MISMATCH');
    assert.equal(details.length, 1);
    assert.equal(details[0].field, 'body[0].ssrv');
    return true;
  });
});

test('[C-8, Table88] note-length failure is collected once by orchestration', () => {
  const value = fullInvoice();
  value.header.nti2 = 'x'.repeat(31);
  assert.throws(() => sdk.validateInvoice(value, context()), error => {
    const details = error.fieldErrors.filter(detail => detail.code === 'TABLE_88_LENGTH');
    assert.equal(details.length, 1);
    assert.equal(details[0].field, 'header.nti2');
    return true;
  });
});

test('[C-8, Tables63–66,85] context validation collects faults for special patterns', () => {
  for (const [inp, field, invalid] of [[2, 'cpr', '100'], [3, 'cui', '1001'], [7, 'ssrv', '0'], [9, 'vba', '-1']]) {
    const value = fullInvoice();
    value.header.inp = inp;
    Object.assign(value.body[0], { cfee: '2', cut: 'USD', exr: '100', sovat: '40', ssrv: '100', sscv: '2', [field]: invalid });
    assert.throws(() => sdk.validateInvoice(value, context()), error =>
      error instanceof sdk.ValidationError && error.fieldErrors.some(detail => detail.field === `body[0].${field}`));
  }
});

test('[Phase 8 orchestration] independent table failures are collected with normalized field paths', () => {
  const value = fullInvoice();
  value.body[0].sstid = 'bad';
  value.body[0].prdis = '1';
  value.header.tprdis = '2';
  assert.throws(() => sdk.validateInvoice(value, context()), error => {
    assert.equal(error instanceof sdk.AmadastValidationError, true);
    assert.equal(Array.isArray(error.fieldErrors), true);
    const fields = error.fieldErrors.map(field => field.field);
    assert.ok(fields.includes('body[0].sstid'));
    assert.ok(fields.includes('body[0].prdis'));
    assert.ok(fields.includes('header.tprdis'));
    return fields.length >= 3;
  });
});

test('[Phase 8 diagnostics] a single control error remains backward-compatible and carries one field error', () => {
  const error = new sdk.ControlValidationError('body[0].fee', 'TABLE_34_NOT_POSITIVE', 'test', '0');
  assert.equal(error.field, 'body[0].fee');
  assert.equal(error.code, 'TABLE_34_NOT_POSITIVE');
  assert.equal(error.fieldErrors.length, 1);
  assert.equal(error.fieldErrors[0].field, 'body[0].fee');
  assert.equal(error.fieldErrors[0].code, 'TABLE_34_NOT_POSITIVE');
});
