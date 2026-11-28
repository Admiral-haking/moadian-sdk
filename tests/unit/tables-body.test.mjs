import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';
import {invoice} from '../fixtures/helpers.mjs';

const context = () => ({
  check: () => true,
  productBankCheck: () => true,
  currencyCodes: new Set(['USD']),
  customs: {currency: 'USD', rate: '100', value: '100', foreignValue: '2'},
  validVatRates: new Set(['0', '9', '10', '15']),
});
const main = () => {
  const value = invoice();
  value.header.tob = 2;
  value.header.tinb = '00000000000';
  value.header.tprdis = '2469';
  value.header.tdis = '69';
  value.header.tadis = '2400';
  value.header.tvam = '240';
  value.header.todam = '0';
  value.header.tbill = '2640';
  value.header.setm = 1;
  value.body[0].mu = '164';
  value.body[0].nw = '1';
  value.body[0].odam = '0';
  value.body[0].olam = '0';
  value.body[0].tsstam = '2640';
  return value;
};
const table = number => sdk[`validateTable${String(number).padStart(2, '0')}`];
const fails = (number, mutate, code = `TABLE_${number}`) => {
  const value = main();
  mutate(value);
  assert.throws(() => table(number)(value, context()), error => error.code.startsWith(code));
};

test('[Table29 p.50–51] product identifier accepts an authoritative bank match and rejects bad shape', () => {
  assert.doesNotThrow(() => table(29)(main(), context()));
  fails(29, value => { value.body[0].sstid = '1'; }, 'TABLE_29_SHAPE');
});
test('[Table30 p.51] description length is bounded', () => {
  assert.doesNotThrow(() => table(30)(main(), context()));
  fails(30, value => { value.body[0].sstt = 'x'.repeat(401); }, 'TABLE_30_LENGTH');
});

test('[Table31 p.51–52] quantity is positive and one for airplane invoices', () => {
  assert.doesNotThrow(() => table(31)(main(), context()));
  const airplane = main();
  airplane.header.inp = 6;
  airplane.body[0].am = '1';
  assert.doesNotThrow(() => table(31)(airplane, context()));
  fails(31, value => { value.body[0].am = '0'; }, 'TABLE_31_NOT_POSITIVE');
  airplane.body[0].am = '2';
  assert.throws(() => table(31)(airplane, context()), error => error.code === 'TABLE_31_ONE_PER_LINE');
});

test('[Table32 p.52] measurement unit uses the frozen unit list', () => {
  assert.doesNotThrow(() => table(32)(main(), context()));
  fails(32, value => { value.body[0].mu = '9999'; }, 'TABLE_32_MU_NOT_IN_LIST');
});

test('[Table33 p.52] net weight is positive while export services may omit it', () => {
  assert.doesNotThrow(() => table(33)(main(), context()));
  fails(33, value => { value.body[0].nw = '0'; }, 'TABLE_33_NOT_POSITIVE');
  const service = main();
  service.header.inp = 7;
  delete service.body[0].nw;
  service.productIsService = true;
  assert.doesNotThrow(() => table(33)(service, {...context(), productIsService: () => true}));
});

test('[Table34 p.53–54] unit amount is positive and export fee follows rial value divided by quantity', () => {
  assert.doesNotThrow(() => table(34)(main(), context()));
  const exported = main();
  exported.header.inp = 7;
  exported.body[0].ssrv = '100';
  exported.body[0].am = '2';
  exported.body[0].fee = '50';
  assert.doesNotThrow(() => table(34)(exported, context()));
  fails(34, value => { value.body[0].fee = '0'; }, 'TABLE_34_NOT_POSITIVE');
  exported.body[0].fee = '49';
  assert.throws(() => table(34)(exported, context()), error => error.code === 'TABLE_34_RELATION');
});

test('[Table35 p.54] non-currency cfee is fee divided by exchange rate', () => {
  const value = main();
  value.body[0].cfee = '12.34';
  value.body[0].exr = '100';
  value.body[0].fee = '1234';
  assert.doesNotThrow(() => table(35)(value, context()));
  value.body[0].cfee = '0';
  assert.throws(() => table(35)(value, context()), error => error.code === 'TABLE_35_NOT_POSITIVE');
});

test('[Table36 p.54] currency code has ISO shape and injected membership/customs match', () => {
  const value = main();
  value.header.inp = 7;
  value.body[0].cut = 'USD';
  assert.doesNotThrow(() => table(36)(value, context()));
  value.body[0].cut = 'usd';
  assert.throws(() => table(36)(value, context()), error => error.code === 'TABLE_36_FORMAT');
});

test('[Table37 p.55–56] exchange rate is positive and export can match customs', () => {
  const value = main();
  value.header.inp = 7;
  value.body[0].exr = '100';
  assert.doesNotThrow(() => table(37)(value, context()));
  value.body[0].exr = '0';
  assert.throws(() => table(37)(value, context()), error => error.code === 'TABLE_37_NOT_POSITIVE');
});

test('[Table38 p.56] rial value is positive and customs-backed export value matches', () => {
  const value = main();
  value.header.inp = 7;
  value.body[0].ssrv = '100';
  assert.doesNotThrow(() => table(38)(value, context()));
  value.body[0].ssrv = '0';
  assert.throws(() => table(38)(value, context()), error => error.code === 'TABLE_38_NOT_POSITIVE');
});

test('[Table39 p.57] foreign value is positive and customs-backed export value matches', () => {
  const value = main();
  value.header.inp = 7;
  value.body[0].sscv = '2';
  assert.doesNotThrow(() => table(39)(value, context()));
  value.body[0].sscv = '0';
  assert.throws(() => table(39)(value, context()), error => error.code === 'TABLE_39_NOT_POSITIVE');
});

test('[Table40 p.58] before-discount amount follows the applicable pattern formula', () => {
  assert.doesNotThrow(() => table(40)(main(), context()));
  fails(40, value => { value.body[0].prdis = '1'; }, 'TABLE_40_RELATION');
});

test('[Table41 p.58–59] discount is nonnegative and cannot exceed the pre-discount amount', () => {
  assert.doesNotThrow(() => table(41)(main(), context()));
  fails(41, value => { value.body[0].dis = '2470'; }, 'TABLE_41_BOUND');
});

test('[Table42 p.60] after-discount amount follows ordinary and gold formulas', () => {
  assert.doesNotThrow(() => table(42)(main(), context()));
  fails(42, value => { value.body[0].adis = '1'; }, 'TABLE_42_RELATION');
});

test('[Table43 p.61–62] valid VAT rates and zero-rate pattern rules are enforced', () => {
  assert.doesNotThrow(() => table(43)(main(), context()));
  fails(43, value => { value.body[0].vra = '11'; }, 'TABLE_43_RATE');
  const exported = main();
  exported.header.inp = 7;
  exported.body[0].vra = '10';
  assert.throws(() => table(43)(exported, context()), error => error.code === 'TABLE_43_ZERO');
});

test('[Table44 p.62–63] VAT amount uses ordinary and special bases', () => {
  assert.doesNotThrow(() => table(44)(main(), context()));
  fails(44, value => { value.body[0].vam = '1'; }, 'TABLE_44_RELATION');
});

test('[Table45 p.63–65] other taxes and funds use the applicable base', () => {
  const value = main();
  value.body[0].odr = '2';
  value.body[0].odam = '48';
  assert.doesNotThrow(() => table(45)(value, context()));
  value.body[0].odam = '49';
  assert.throws(() => table(45)(value, context()), error => error.code === 'TABLE_45_RELATION');
});

test('[Table46 p.66] gold construction fee satisfies strict component bounds', () => {
  const value = main();
  value.header.inp = 3;
  Object.assign(value.body[0], {consfee: '100', spro: '50', bros: '25', tcpbs: '175'});
  assert.doesNotThrow(() => table(46)(value, context()));
  value.body[0].consfee = '2469';
  assert.throws(() => table(46)(value, context()), error => error.code === 'TABLE_46_BOUND');
});

test('[Table47 p.67] gold seller profit is bounded by total components', () => {
  const value = main();
  value.header.inp = 3;
  Object.assign(value.body[0], {consfee: '100', spro: '50', bros: '25', tcpbs: '175'});
  assert.doesNotThrow(() => table(47)(value, context()));
  value.body[0].spro = '175';
  assert.throws(() => table(47)(value, context()), error => error.code === 'TABLE_47_BOUND');
});

test('[Table48 p.68] gold commission is bounded by total components', () => {
  const value = main();
  value.header.inp = 3;
  Object.assign(value.body[0], {consfee: '100', spro: '50', bros: '25', tcpbs: '175'});
  assert.doesNotThrow(() => table(48)(value, context()));
  value.body[0].bros = '175';
  assert.throws(() => table(48)(value, context()), error => error.code === 'TABLE_48_BOUND');
});

test('[Table49 p.69] gold total is the exact component sum and upper bound', () => {
  const value = main();
  value.header.inp = 3;
  Object.assign(value.body[0], {consfee: '100', spro: '50', bros: '25', tcpbs: '175'});
  assert.doesNotThrow(() => table(49)(value, context()));
  value.body[0].tcpbs = '174';
  assert.throws(() => table(49)(value, context()), error => error.code === 'TABLE_49_RELATION');
});

test('[Table50 p.70] cash share uses line total times cash divided by after-discount total', () => {
  const value = main();
  value.header.cap = '1200';
  value.body[0].cop = '1320';
  assert.doesNotThrow(() => table(50)(value, context()));
  value.body[0].cop = '1';
  assert.throws(() => table(50)(value, context()), error => error.code === 'TABLE_50_RELATION');
});

test('[Table51 p.71] VAT share uses VAT times cash divided by after-discount total and is zero at zero rate', () => {
  const value = main();
  value.header.cap = '1200';
  value.body[0].vop = '120';
  assert.doesNotThrow(() => table(51)(value, context()));
  value.body[0].vra = '0';
  value.body[0].vam = '0';
  value.body[0].vop = '1';
  assert.throws(() => table(51)(value, context()), error => error.code === 'TABLE_51_ZERO_RATE');
});

test('[Table52 p.71–72] third-party contracts require bsrn and authoritative match', () => {
  const value = main();
  value.thirdPartyContract = true;
  value.body[0].bsrn = '123456';
  assert.doesNotThrow(() => table(52)(value, {...context(), thirdPartyContract: true}));
  delete value.body[0].bsrn;
  assert.throws(() => table(52)(value, {...context(), thirdPartyContract: true}), error => error.code === 'TABLE_52_REQUIRED');
});

test('[Table53 p.72–73] line total is the sum of base, VAT and other charges', () => {
  assert.doesNotThrow(() => table(53)(main(), context()));
  fails(53, value => { value.body[0].tsstam = '1'; }, 'TABLE_53_RELATION');
});

test('[Table29 p.50–51] pattern-specific product-bank rules use the declared external predicate', () => {
  for (const [pattern, rule] of [[8, 4], [2, 5], [11, 6], [14, 7], [14, 8]]) {
    const value = main();
    value.header.inp = pattern;
    assert.throws(() => table(29)(value, { ...context(), check: (tableNumber, ruleNumber) => !(tableNumber === 29 && ruleNumber === rule) }), error => error.code === `TABLE_29_RULE_${rule}`);
  }
  const commission = main();
  commission.header.inp = 14;
  assert.throws(() => table(29)(commission, { ...context(), chainCommissionSeller: true, check: (tableNumber, ruleNumber) => !(tableNumber === 29 && ruleNumber === 9) }), error => error.code === 'TABLE_29_RULE_9');
});

test('[Tables31,34,42 p.51–60] stock, waybill and exchange-benefit comparisons use their printed rule numbers', () => {
  const stock = main();
  stock.header.inp = 11;
  assert.throws(() => table(31)(stock, { ...context(), check: (tableNumber, ruleNumber) => !(tableNumber === 31 && ruleNumber === 5) }), error => error.code === 'TABLE_31_RULE_5');
  const waybill = main();
  waybill.header.inp = 8;
  assert.throws(() => table(34)(waybill, { ...context(), check: (tableNumber, ruleNumber) => !(tableNumber === 34 && ruleNumber === 4) }), error => error.code === 'TABLE_34_RULE_4');
  assert.throws(() => table(42)(stock, { ...context(), check: (tableNumber, ruleNumber) => !(tableNumber === 42 && ruleNumber === 5) }), error => error.code === 'TABLE_42_RULE_5');
});

test('[Table43 p.61–62] exemption, special-product, pollution and call-up branches are explicit', () => {
  const exempt = main();
  assert.throws(() => table(43)(exempt, { ...context(), vatExempt: true }), error => error.code === 'TABLE_43_EXEMPT');
  const special = main();
  assert.throws(() => table(43)(special, { ...context(), specialVatProduct: true, check: (tableNumber, ruleNumber) => !(tableNumber === 43 && ruleNumber === 3) }), error => error.code === 'TABLE_43_RULE_3');
  const pollution = main();
  assert.throws(() => table(43)(pollution, { ...context(), pollutionControlledProduct: true, check: (tableNumber, ruleNumber) => !(tableNumber === 43 && ruleNumber === 4) }), error => error.code === 'TABLE_43_RULE_4');
  const notCalledUp = main();
  assert.throws(() => table(43)(notCalledUp, { ...context(), vatCallupExempt: true }), error => error.code === 'TABLE_43_CALLUP_EXEMPT');
});

test('[Table45 p.63–65] zero VAT requires zero other-tax/fund amounts', () => {
  const value = main();
  value.body[0].vra = '0';
  value.body[0].odr = '0';
  value.body[0].odam = '1';
  assert.throws(() => table(45)(value, context()), error => error.code === 'TABLE_45_ZERO_RATE');
});
