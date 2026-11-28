import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';
import {invoice} from '../fixtures/helpers.mjs';

const table = number => sdk[`validateTable${String(number).padStart(2, '0')}`];
const ordinary = () => {
  const value = invoice();
  Object.assign(value.header, {tprdis: '2469', tdis: '69', tadis: '2400', tvam: '240', todam: '0', tbill: '2640', setm: 1});
  Object.assign(value.body[0], {mu: '164', nw: '1', odam: '0', olam: '0', tsstam: '2640'});
  return value;
};

test('[Tables 36–40 p.54–58] currency, customs-optional and airplane branches are exercised', () => {
  const currency = ordinary();
  currency.header.inp = 2;
  Object.assign(currency.body[0], {cut: 'USD', cfee: '2', exr: '100', cpr: '80', sovat: '40', prdis: '200'});
  assert.doesNotThrow(() => table(36)(currency, {currencyCodes: code => code === 'USD'}));
  assert.doesNotThrow(() => table(37)(currency, {check: () => true}));
  assert.doesNotThrow(() => table(40)(currency));
  const airplane = ordinary();
  airplane.header.inp = 6;
  airplane.body[0].am = '1';
  airplane.body[0].prdis = airplane.body[0].fee;
  assert.doesNotThrow(() => table(40)(airplane));
  const exportValue = ordinary();
  exportValue.header.inp = 7;
  exportValue.body[0].cut = 'USD';
  assert.doesNotThrow(() => table(36)(exportValue, {currencyCodes: new Set(['USD'])}));
  assert.doesNotThrow(() => table(38)({...exportValue, body: [{...exportValue.body[0], ssrv: '100'}]}));
  assert.doesNotThrow(() => table(39)({...exportValue, body: [{...exportValue.body[0], sscv: '2'}]}));
});

test('[Tables 41–51 pp.58–71] currency bounds, gold totals, allocation bounds and zero-rate shares reject their boundaries', () => {
  const currency = ordinary();
  currency.header.inp = 2;
  Object.assign(currency.body[0], {cfee: '2', exr: '100', dis: '201', prdis: '200'});
  assert.throws(() => table(41)(currency), error => error.code === 'TABLE_41_BOUND');
  const gold = ordinary();
  gold.header.inp = 3;
  Object.assign(gold.body[0], {consfee: '100', spro: '50', bros: '25', tcpbs: '100'});
  assert.throws(() => table(49)(gold), error => error.code === 'TABLE_49_RELATION');
  const allocated = ordinary();
  allocated.header.cap = '1200';
  allocated.body[0].cop = '-1';
  assert.throws(() => table(50)(allocated), error => error.code === 'TABLE_50_NEGATIVE');
  allocated.body[0].cop = '4000';
  assert.throws(() => table(50)(allocated), error => error.code === 'TABLE_50_BOUND');
  allocated.body[0].vop = '-1';
  assert.throws(() => table(51)(allocated), error => error.code === 'TABLE_51_NEGATIVE');
  allocated.body[0].vop = '1';
  allocated.body[0].vra = '0';
  assert.throws(() => table(51)(allocated), error => error.code === 'TABLE_51_ZERO_RATE');
  allocated.body[0].vop = '0';
  assert.doesNotThrow(() => table(51)(allocated));
});

test('[Tables 62,66 p.77–81] optional payment values and currency-base lower bounds are explicit', () => {
  const payment = ordinary();
  payment.payments.push({});
  assert.doesNotThrow(() => table(62)(payment));
  payment.payments[0].pv = '1';
  delete payment.header.tbill;
  payment.header.setm = 1;
  assert.doesNotThrow(() => table(62)(payment));
  const currency = ordinary();
  currency.header.inp = 2;
  Object.assign(currency.body[0], {cfee: '2', exr: '100', cpr: '80', sovat: '39'});
  assert.throws(() => table(66)(currency), error => error.code === 'TABLE_66_RANGE');
  currency.body[0].cpr = '100';
  assert.throws(() => table(66)(currency), error => error.code === 'TABLE_66_RANGE');
});

test('[Tables 80,84–86 p.88–93] required identifiers, oil-bank evidence and Article 9 context stay explicit', () => {
  const transport = ordinary();
  transport.header.inp = 8;
  transport.header.sgt = 'goods';
  transport.header.sg = [];
  assert.throws(() => table(80)(transport), error => error.code === 'TABLE_78_REQUIRED');
  const insurance = ordinary();
  insurance.header.inp = 13;
  assert.throws(() => table(84)(insurance), error => error.code === 'TABLE_84_REQUIRED');
  const oil = ordinary();
  oil.header.inp = 9;
  oil.body[0].vba = '100';
  assert.throws(() => table(85)(oil, {oilVatBaseCheck: () => false}), error => error.code === 'TABLE_85_MISMATCH');
  oil.header.insr = 1;
  assert.throws(() => table(86)(oil, {}), error => error instanceof sdk.ContractGapError && error.gap === 'UG-11' && error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
});

test('[Phase 8 shape boundary] context-backed validation reports malformed envelope input', () => {
  assert.throws(() => sdk.validateInvoice({header: {}, body: [], payments: []}, {}), sdk.ValidationError);
});
