import test from 'node:test';
import assert from 'node:assert/strict';
import { invoice } from '../fixtures/helpers.mjs';
import { validatePaymentTables } from '../../dist/esm/controls/tables/payments.js';
import { validateStockInsuranceTables } from '../../dist/esm/controls/tables/stock-insurance.js';
import { validateOilArticle9NotesTables } from '../../dist/esm/controls/tables/oil-article9-notes.js';
import { validateGoldCurrencyTables } from '../../dist/esm/controls/tables/gold-currency.js';
import { validateTransportTables } from '../../dist/esm/controls/tables/transport.js';
import * as body from '../../dist/esm/controls/tables/body.js';
import * as controls from '../../dist/esm/index.js';

// Table11: a main chain invoice requires buyer economic identification even for type2.
test('chain invoices require the buyer economic code', () => {
  const value = invoice();
  Object.assign(value.header, { inp: 14, inty: 2 });
  assert.throws(() => controls.validateTable11(value, { check: () => true }),
    e => e.code === 'TABLE_11_CHAIN_REQUIRED');
});

// Tables4–5 pp.25–28: omitted submission clocks fall back to the policy clock or wall clock.
test('issue and registration controls work with either fallback clock', () => {
  const value = invoice();
  value.header.indatim = Date.now() - 1000;
  for (const clock of [{}, { now: Date.now() }]) {
    const context = { ...clock, allowedIssueDelayMs: 60_000, check: () => true };
    assert.doesNotThrow(() => controls.validateTable04(value, context));
    assert.doesNotThrow(() => controls.validateTable05(value, context));
  }
});

// Tables11,24: buyer and mixed settlement inputs have independent presence rules.
test('buyer ID without a subtype and mixed settlement without credit follow their table rules', () => {
  const value = invoice();
  value.header.bid = '0123456789';
  value.header.inty = 2;
  assert.doesNotThrow(() => controls.validateTable11(value, { check: () => true }));
  value.header.inty = 1;
  Object.assign(value.header, { setm: 3, cap: '100' });
  assert.throws(() => controls.validateTable24(value), e => e.code === 'TABLE_24_MIXED_AMOUNTS_REQUIRED');
});

// Tables45,51,53: shared decimal validation must retain the table and field.
test('negative body amounts and rates retain their original diagnostics', () => {
  for (const [table, field] of [[45, 'odr'], [45, 'odam'], [51, 'vop'], [53, 'tsstam']]) {
    const value = invoice();
    value.body[0][field] = '-1';
    assert.throws(() => body[`validateTable${table}`](value),
      e => e.code === `TABLE_${table}_NEGATIVE` && e.field === `body[0].${field}`);
  }
});

// Tables37,52,63,65–66: numeric equality and distinct diagnostic paths.
test('customs rates, contract identifiers and precious-metal or currency operands retain distinct rules', () => {
  const value = invoice();
  const line = value.body[0];
  value.header.inp = 7;
  line.exr = '100.00';
  assert.doesNotThrow(() => body.validateTable37(value, { customs: { rate: 100 } }));
  assert.throws(() => body.validateTable37(value, { customs: { rate: {} } }), e => e.code === 'TABLE_37_CUSTOMS_MISMATCH');
  line.bsrn = 'invalid';
  assert.throws(() => body.validateTable52(value), e => e.code === 'TABLE_52_FORMAT');
  line.bsrn = '123456';
  assert.throws(() => body.validateTable52(value, { thirdPartyContract: true, thirdPartyContractCheck: () => false }),
    e => e.code === 'TABLE_52_CONTRACT_MISMATCH');
  value.header.inp = 3;
  assert.throws(() => controls.validateTable63(value), e => e.code === 'TABLE_63_REQUIRED');
  value.header.inp = 2;
  assert.throws(() => controls.validateTable65(value), e => e.code === 'TABLE_65_REQUIRED');
  Object.assign(line, { cpr: 80, cfee: 2, sovat: -1 });
  assert.throws(() => controls.validateTable66(value), e => e.code === 'TABLE_66_NEGATIVE');
});

// Tables31–34 pp.51–54: pattern-specific comparisons require authority evidence.
test('body controls request evidence for commodity, export and waybill operands', () => {
  for (const [table, pattern, line, rule] of [
    [31, 11, {}, 5], [32, 11, { mu: '164' }, 2],
    [33, 7, { nw: 1 }, 2], [34, 8, {}, 4],
  ]) {
    const value = invoice();
    value.header.inp = pattern;
    Object.assign(value.body[0], line);
    const observed = [];
    body[`validateTable${table}`](value, { check: (...args) => { observed.push(args.slice(0, 2)); return true; } });
    assert.deepEqual(observed, [[table, rule]]);
  }
  const value = invoice();
  value.header.inp = 7;
  delete value.body[0].fee;
  assert.doesNotThrow(() => body.validateTable34(value));
  assert.throws(() => body.validateTable33(value), e => e.gap === 'UG-11' && e.code === 'AUTHORITY_EVIDENCE_REQUIRED');
});

// Tables42–45 pp.60–65 and Table53 pp.72–73: optional operands and special bases.
test('body calculations apply the documented bases and zero defaults', () => {
  const value = invoice();
  const line = value.body[0];
  delete line.dis;
  line.adis = line.prdis;
  assert.doesNotThrow(() => body.validateTable41(value));
  assert.doesNotThrow(() => body.validateTable42(value));
  delete line.adis;
  assert.doesNotThrow(() => body.validateTable42(value));
  value.header.inp = 9;
  delete line.vra;
  Object.assign(line, { vba: '5', vam: '10', adis: '2400', tsstam: '2410' });
  assert.doesNotThrow(() => body.validateTable43(value));
  assert.doesNotThrow(() => body.validateTable44(value));
  assert.doesNotThrow(() => body.validateTable53(value));
  Object.assign(line, { ssrv: '100', odr: '2', odam: '2', vam: '0', tsstam: '102' });
  value.header.inp = 7;
  assert.doesNotThrow(() => body.validateTable45(value));
  delete line.odam;
  line.tsstam = '100';
  assert.doesNotThrow(() => body.validateTable53(value));
  value.header.inp = 3;
  Object.assign(line, { tcpbs: '200', odam: '4' });
  assert.doesNotThrow(() => body.validateTable45(value));
  line.odt = 'x'.repeat(256);
  assert.throws(() => body.validateTable45(value), e => e.code === 'TABLE_45_LENGTH');
});

// Tables35,44,53 pp.54,62–63,72–73: mandatory monetary fields cannot be omitted.
test('mandatory body monetary fields reject omission in their applicable tables', () => {
  const ordinary = invoice();
  delete ordinary.body[0].vam;
  assert.throws(() => body.validateTable44(ordinary), e => e.code === 'TABLE_44_OPERAND_REQUIRED');

  const total = invoice();
  delete total.body[0].tsstam;
  assert.throws(() => body.validateTable53(total), e => e.code === 'TABLE_53_OPERAND_REQUIRED');

  const currency = invoice();
  currency.header.inp = 2;
  currency.body[0].cfee = '0';
  assert.throws(() => body.validateTable35(currency), e => e.code === 'TABLE_35_NOT_POSITIVE');
});

// Tables54,62 pp.74–78; Tables79,81–83 pp.87–91; Table86 pp.92–93.
test('table diagnostics distinguish missing fields, malformed values and caller-evidence failures', () => {
  const cases = [
    [54, { inty: 3 }, [], {}, 'TABLE_54_REQUIRED'],
    [62, {}, [{ pv: true }], {}, 'TABLE_62_FORMAT'],
    [62, {}, [{ pv: '-1' }], {}, 'TABLE_62_NEGATIVE'],
    [79, { inp: 8, sg: [] }, [], {}, 'TABLE_78_REQUIRED'],
    [79, { inp: 8, sgid: '1' }, [], {}, 'TABLE_79_FORMAT'],
    [79, { inp: 8, sgid: '1234567890123' }, [], {}, 'TABLE_79_PRODUCT_BANK_UNAVAILABLE'],
    [79, { inp: 8, sgid: '1234567890123' }, [], { productBankCheck: () => false }, 'TABLE_79_PRODUCT_BANK_MISMATCH'],
    [81, { inp: 11 }, [], {}, 'TABLE_81_REQUIRED'],
    [82, { inp: 11 }, [], {}, 'TABLE_82_REQUIRED'],
    [82, { inp: 11, asd: '123456' }, [], {}, 'TABLE_82_FORMAT'],
    [83, { inp: 13 }, [], {}, 'TABLE_83_REQUIRED'],
    [86, {}, [], { submissionAt: 999, allowedIssueDelayMs: 0 }, 'TABLE_86_TIME'],
    [86, { insr: 1 }, [], { submissionAt: 1001, allowedIssueDelayMs: 0 }, 'TABLE_86_REQUIRED'],
  ];
  for (const [table, header, payments, context, code] of cases) {
    const value = invoice();
    Object.assign(value.header, header);
    value.payments = payments;
    assert.throws(() => controls[`validateTable${table}`](value, context),
      e => e.code === code || e.gap === code, `Table ${table} must report ${code}`);
  }
  const oil = invoice();
  oil.header.inp = 9;
  assert.throws(() => controls.validateTable85(oil), error => error.gap === 'UG-11' && error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
});

// Table41 pp.58–59: foreign-currency bound applies independently of prdis.
test('currency discount cannot exceed the converted amount even with a higher stated gross', () => {
  const value = invoice();
  value.header.inp = 2;
  Object.assign(value.body[0], { cfee: '2', exr: '100', prdis: '250', dis: '200' });
  assert.doesNotThrow(() => body.validateTable41(value));
  value.body[0].dis = '201';
  assert.throws(() => body.validateTable41(value), e => e.code === 'TABLE_41_BOUND');
});

// Tables63–66 pp.79–81: gold group must check the calculated monetary values.
test('gold group rejects inconsistent manufacture-charge totals', () => {
  const value = invoice();
  value.header.inp = 3;
  Object.assign(value.body[0], { cui: '750', consfee: '100', spro: '50', bros: '25', tcpbs: '176' });
  assert.throws(() => validateGoldCurrencyTables(value), e => e.field === 'tcpbs');
});

// Tables29–53 pp.50–73: verify complete ordinary-line group and final total.
test('body group validates a full ordinary line and detects the last-table mismatch', () => {
  const value = invoice();
  Object.assign(value.body[0], { nw: '1', mu: '164', tsstam: '2640', odam: '0', olam: '0' });
  assert.doesNotThrow(() => body.validateBodyTables(value, {
    productBankCheck: () => true,
    validVatRates: new Set(['10']),
  }));
  value.body[0].tsstam = '2641';
  assert.throws(() => body.validateBodyTables(value, {
    productBankCheck: () => true,
    validVatRates: new Set(['10']),
  }), e => e.code === 'TABLE_53_RELATION');
});

// Tables29,36–39 pp.50–57: unavailable/mismatched external evidence is distinct.
test('product-bank and customs failures retain their specific diagnostics', () => {
  const value = invoice();
  assert.throws(() => body.validateTable29(value), e => e.code === 'SSTID_PRODUCT_BANK_UNAVAILABLE');
  assert.throws(() => body.validateTable29(value, { productBankCheck: () => false }), e => e.code === 'TABLE_29_PRODUCT_BANK_MISMATCH');
  value.header.inp = 7;
  Object.assign(value.body[0], { cut: 'USD', exr: '100', ssrv: '100', sscv: '2' });
  assert.throws(() => body.validateTable36(value, { currencyCodes: new Set() }), e => e.code === 'TABLE_36_CURRENCY_NOT_IN_LIST');
  assert.throws(() => body.validateTable36(value, { currencyCodes: () => false }), e => e.code === 'TABLE_36_CURRENCY_NOT_IN_LIST');
  assert.throws(() => body.validateTable36(value, {
    currencyCodes: new Set(['USD']),
    customs: { currency: 'EUR' },
  }), e => e.code === 'TABLE_36_CUSTOMS_MISMATCH');
  for (const [table, field, expected] of [[37, 'rate', '101'], [38, 'value', '101'], [39, 'foreignValue', '3']]) {
    assert.throws(() => body[`validateTable${table}`](value, { customs: { [field]: expected } }), e => e.code === `TABLE_${table}_CUSTOMS_MISMATCH`);
  }
});

// Tables42–44 pp.60–63: gold/currency/oil/export use distinct VAT bases.
test('special VAT bases and corrective rate checks reject mismatches', () => {
  const value = invoice();
  Object.assign(value.body[0], { prdis: '100', dis: '10', adis: '120', tcpbs: '30', vra: '10', vam: '13' });
  value.header.inp = 3;
  assert.doesNotThrow(() => body.validateTable42(value));
  assert.doesNotThrow(() => body.validateTable44(value));
  value.header.inp = 2; value.body[0].sovat = '50'; value.body[0].vam = '5';
  assert.doesNotThrow(() => body.validateTable44(value));
  value.header.inp = 9; value.body[0].vba = '7'; value.body[0].am = '2'; value.body[0].vam = '14';
  assert.doesNotThrow(() => body.validateTable44(value));
  assert.throws(() => body.validateTable43(value), e => e.code === 'TABLE_43_OIL_FIXED_BASE');
  value.header.inp = 7; value.body[0].vam = '0';
  assert.doesNotThrow(() => body.validateTable44(value));
  value.header.inp = 1; value.header.ins = 2;
  const reference = invoice(); reference.body[0].vra = '9';
  assert.throws(() => body.validateTable43(value, { reference }), e => e.code === 'TABLE_43_REFERENCE_RATE');
  assert.throws(() => body.validateTable43(value, { vatRateCheck: () => false }), e => e.code === 'TABLE_43_RATE');
  value.body[0].vra = '101';
  assert.throws(() => body.validateTable43(value), e => e.code === 'TABLE_43_RATE');
});

// Tables54–62 pp.74–78: group must reach the final amount control.
test('payment group accepts an optional ordinary payment and rejects a credit amount', () => {
  const value = invoice();
  value.payments = [{ pmt: 1, pv: '1' }];
  value.header.setm = 1;
  assert.doesNotThrow(() => validatePaymentTables(value));
  value.header.setm = 2;
  value.payments[0].pv = '0';
  assert.doesNotThrow(() => validatePaymentTables(value));
  value.payments[0].pv = '1';
  assert.throws(() => validatePaymentTables(value), e => e.code === 'TABLE_62_CREDIT');
});

// Tables81–84 pp.89–91: group must reach endorsement validation.
test('insurance group validates original policy and endorsement independently', () => {
  const value = invoice();
  Object.assign(value.header, { inp: 13, in: '123456789', an: '123456789' });
  assert.doesNotThrow(() => validateStockInsuranceTables(value));
  value.header.an = '1';
  assert.throws(() => validateStockInsuranceTables(value), e => e.code === 'TABLE_84_FORMAT');
});

// Tables85–88 pp.91–94: notes must run after oil and Article9 controls.
test('oil and note group reaches the second note without oil applicability', () => {
  const value = invoice();
  assert.doesNotThrow(() => validateOilArticle9NotesTables(value));
  value.header.nti2 = 'x'.repeat(31);
  assert.throws(() => validateOilArticle9NotesTables(value), e => e.code === 'TABLE_88_LENGTH');
});

// Tables63–66 pp.79–81: group delegates currency formulas after presence checks.
test('currency group invokes the frozen pattern validator after field controls', () => {
  const value = invoice();
  value.header.inp = 2;
  Object.assign(value.body[0], { cfee: '2', exr: '100', cpr: '80', sovat: '40', dis: '0', vra: '10', prdis: '200', adis: '200', vam: '4', tsstam: '204' });
  assert.doesNotThrow(() => validateGoldCurrencyTables(value));
  value.body[0].vam = '5';
  assert.throws(() => validateGoldCurrencyTables(value));
});

// Tables67–80 pp.82–88: ordinary invoices must bypass all waybill-only controls.
test('transport group leaves ordinary invoice fields outside waybill controls', () => {
  const value = invoice();
  value.header.sg = [];
  assert.doesNotThrow(() => validateTransportTables(value));
  value.header.inp = 8;
  assert.throws(() => validateTransportTables(value), e => e.code === 'TABLE_67_REQUIRED');
});
