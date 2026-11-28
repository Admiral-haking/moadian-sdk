import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';
import {invoice} from '../fixtures/helpers.mjs';

const table = number => sdk[`validateTable${String(number).padStart(2, '0')}`];
const context = () => ({check: () => true, productBankCheck: () => true, currencyCodes: new Set(['USD']), customs: {currency: 'USD', rate: '100', value: '100', foreignValue: '2'}, validVatRates: new Set(['0', '9', '10', '15']), now: 2000, submissionAt: 2000, allowedIssueDelayMs: 2000});
const ordinary = () => {
  const value = invoice();
  Object.assign(value.header, {tob: 2, tinb: '00000000000', tprdis: '2469', tdis: '69', tadis: '2400', tvam: '240', todam: '0', tbill: '2640', setm: 1});
  Object.assign(value.body[0], {mu: '164', nw: '1', odam: '0', olam: '0', tsstam: '2640'});
  return value;
};
const aggregate = () => {
  const value = ordinary();
  Object.assign(value.header, {tprdis: '2469', tdis: '69', tadis: '2400', tvam: '240', todam: '0', tbill: '2640', tonw: '1', torv: '100', tocv: '1.1234', tvop: '1', tax17: '100'});
  Object.assign(value.body[0], {nw: '1', ssrv: '100', sscv: '1.1234', vop: '1'});
  return value;
};
const mixed = () => {
  const value = aggregate();
  Object.assign(value.header, {setm: 3, cap: '1000', insp: '1400'});
  return value;
};
const exported = () => {
  const value = ordinary();
  value.header.inp = 7;
  Object.assign(value.body[0], {am: '2', fee: '50', cut: 'USD', exr: '100', ssrv: '100', sscv: '2', vra: '0', vam: '0'});
  return value;
};
const gold = () => {
  const value = ordinary();
  value.header.inp = 3;
  Object.assign(value.body[0], {cui: '999.99', consfee: '100', spro: '50', bros: '25', tcpbs: '175'});
  return value;
};
const currency = () => {
  const value = ordinary();
  value.header.inp = 2;
  Object.assign(value.body[0], {cfee: '2', exr: '100', cpr: '80', sovat: '40'});
  return value;
};
const payment = () => {
  const value = ordinary();
  value.header.inty = 3;
  value.header.setm = 1;
  value.header.tbill = '1000';
  value.payments.push({iinn: '123456789', acn: '12345678901234', trmn: '12345678', pmt: 4, trn: '12345678901234', pcn: '1234567890123456', pid: '123456789012', pdt: '1720000000000', pv: '500'});
  return value;
};
const waybill = () => {
  const value = ordinary();
  value.header.inp = 8;
  Object.assign(value.header, {lno: '123456', ocu: '364', oci: '12345', dco: '364', dci: '54321', tid: '1234567890', rid: '12345678901', lt: 1, cno: 'VIN123', did: '1234567890'});
  return value;
};
const stock = () => {
  const value = ordinary();
  value.header.inp = 11;
  Object.assign(value.header, {asn: '123456789', asd: '00000'});
  return value;
};
const insurance = () => {
  const value = ordinary();
  value.header.inp = 13;
  Object.assign(value.header, {in: '123456789', an: '123456789012'});
  return value;
};
const oil = () => {
  const value = ordinary();
  value.header.inp = 9;
  value.body[0].vba = '100';
  return value;
};

// Each entry is one pass/fail contract test for one numbered table. The fail mutation is intentionally local to that table.
const cases = new Map([
  [3, [ordinary, value => { value.header.taxid = 'bad'; }, context]],
  [4, [ordinary, value => { value.header.indatim = 3000; }, context]],
  [5, [() => { const value = ordinary(); value.header.indati2m = 1500; return value; }, value => { value.header.indati2m = '500'; }, () => ({...context(), submissionAt: 2000, allowedIssueDelayMs: 500})]],
  [6, [ordinary, value => { value.header.inty = 4; }, context]],
  [7, [ordinary, value => { value.header.inno = '0'; }, context]],
  [8, [() => { const value = ordinary(); value.header.ins = 2; value.header.irtaxid = value.header.taxid; return value; }, value => { value.header.irtaxid = 'bad'; }, () => ({...context(), reference: ordinary()})]],
  [9, [ordinary, value => { value.header.inp = 99; }, context]],
  [10, [ordinary, value => { value.header.ins = 5; }, context]],
  [11, [() => { const value = ordinary(); value.header.tob = 2; value.header.tinb = '00000000000'; return value; }, value => { value.header.tins = 'bad'; }, context]],
  [12, [ordinary, value => { value.header.cdcn = 'x'.repeat(15); }, context]],
  [13, [() => { const value = ordinary(); value.header.cdcd = '00000'; return value; }, value => { value.header.cdcd = '99999'; }, context]],
  [14, [ordinary, value => { value.header.billid = 'bad'; }, context]],
  [15, [aggregate, value => { value.header.tprdis = '1'; }, context]],
  [16, [aggregate, value => { value.header.tdis = '1'; }, context]],
  [17, [aggregate, value => { value.header.tadis = '1'; }, context]],
  [18, [aggregate, value => { value.header.tvam = '1'; }, context]],
  [19, [aggregate, value => { value.header.todam = '1'; }, context]],
  [20, [aggregate, value => { value.header.tbill = '1'; }, context]],
  [21, [aggregate, value => { value.header.tonw = '2'; }, context]],
  [22, [aggregate, value => { value.header.torv = '1'; }, context]],
  [23, [aggregate, value => { value.header.tocv = '2'; }, context]],
  [24, [aggregate, value => { value.header.setm = 4; }, context]],
  [25, [mixed, value => { value.header.cap = '1'; }, context]],
  [26, [mixed, value => { value.header.insp = '1'; }, context]],
  [27, [aggregate, value => { value.header.tvop = '2'; }, context]],
  [28, [aggregate, value => { value.header.tax17 = '241'; }, context]],
  [29, [ordinary, value => { value.body[0].sstid = '1'; }, context]],
  [30, [ordinary, value => { value.body[0].sstt = 'x'.repeat(401); }, context]],
  [31, [ordinary, value => { value.body[0].am = '0'; }, context]],
  [32, [ordinary, value => { value.body[0].mu = '9999'; }, context]],
  [33, [ordinary, value => { value.body[0].nw = '0'; }, context]],
  [34, [ordinary, value => { value.body[0].fee = '0'; }, context]],
  [35, [() => { const value = ordinary(); Object.assign(value.body[0], {fee: '1234', cfee: '12.34', exr: '100'}); return value; }, value => { value.body[0].cfee = '0'; }, context]],
  [36, [exported, value => { value.body[0].cut = 'usd'; }, context]],
  [37, [exported, value => { value.body[0].exr = '0'; }, context]],
  [38, [exported, value => { value.body[0].ssrv = '0'; }, context]],
  [39, [exported, value => { value.body[0].sscv = '0'; }, context]],
  [40, [ordinary, value => { value.body[0].prdis = '1'; }, context]],
  [41, [ordinary, value => { value.body[0].dis = '2470'; }, context]],
  [42, [ordinary, value => { value.body[0].adis = '1'; }, context]],
  [43, [ordinary, value => { value.body[0].vra = '11'; }, context]],
  [44, [ordinary, value => { value.body[0].vam = '1'; }, context]],
  [45, [() => { const value = ordinary(); Object.assign(value.body[0], {odr: '2', odam: '48'}); return value; }, value => { value.body[0].odam = '49'; }, context]],
  [46, [gold, value => { value.body[0].consfee = '2469'; }, context]],
  [47, [gold, value => { value.body[0].spro = '175'; }, context]],
  [48, [gold, value => { value.body[0].bros = '175'; }, context]],
  [49, [gold, value => { value.body[0].tcpbs = '174'; }, context]],
  [50, [() => { const value = ordinary(); value.header.cap = '1200'; value.body[0].cop = '1320'; return value; }, value => { value.body[0].cop = '1'; }, context]],
  [51, [() => { const value = ordinary(); value.header.cap = '1200'; value.body[0].vop = '120'; return value; }, value => { value.body[0].vop = '1'; }, context]],
  [52, [() => { const value = ordinary(); value.body[0].bsrn = '123456'; return value; }, value => { delete value.body[0].bsrn; }, () => ({...context(), thirdPartyContract: true, thirdPartyContractCheck: () => true})]],
  [53, [ordinary, value => { value.body[0].tsstam = '1'; }, context]],
  [54, [payment, value => { delete value.payments[0].iinn; }, context]],
  [55, [payment, value => { value.payments[0].acn = '1'; }, context]],
  [56, [payment, value => { value.payments[0].trmn = '1'; }, context]],
  [57, [payment, value => { value.payments[0].pmt = 9; }, context]],
  [58, [payment, value => { value.payments[0].trn = '1'.repeat(15); }, context]],
  [59, [payment, value => { value.payments[0].pcn = '1'.repeat(15); }, context]],
  [60, [payment, value => { value.payments[0].pid = '1'.repeat(13); }, context]],
  [61, [payment, value => { value.payments[0].pdt = '1'.repeat(12); }, context]],
  [62, [payment, value => { value.payments[0].pv = '1001'; }, context]],
  [63, [gold, value => { value.body[0].cui = '0'; }, context]],
  [64, [() => { const value = ordinary(); value.header.tinc = '12345678901'; return value; }, value => { value.header.tinc = '1'; }, context]],
  [65, [currency, value => { value.body[0].cpr = '100'; }, context]],
  [66, [currency, value => { value.body[0].sovat = '201'; }, context]],
  [67, [waybill, value => { value.header.lno = 'x'; }, context]],
  [68, [() => { const value = waybill(); value.header.ins = 3; value.header.lrno = '123'; return value; }, value => { delete value.header.lrno; }, context]],
  [69, [waybill, value => { value.header.ocu = '36'; }, context]],
  [70, [waybill, value => { delete value.header.oci; }, context]],
  [71, [waybill, value => { value.header.dco = 'IRN'; }, context]],
  [72, [waybill, value => { delete value.header.dci; }, context]],
  [73, [waybill, value => { value.header.tid = '1'; }, context]],
  [74, [waybill, value => { value.header.rid = '1'; }, context]],
  [75, [waybill, value => { value.header.lt = 5; }, context]],
  [76, [waybill, value => { value.header.cno = 'x'.repeat(21); }, context]],
  [77, [waybill, value => { delete value.header.did; }, context]],
  [78, [waybill, value => { value.header.sg = [{sgid: '1234567890123', sgt: 'goods'}]; }, context]],
  [79, [() => { const value = waybill(); value.header.sgid = '1234567890123'; return value; }, value => { value.header.sgid = '1'; }, context]],
  [80, [() => { const value = waybill(); value.header.sgt = 'goods'; return value; }, value => { value.header.sgt = 'x'.repeat(401); }, context]],
  [81, [stock, value => { value.header.asn = '1'.repeat(31); }, context]],
  [82, [stock, value => { value.header.asd = '99999'; }, context]],
  [83, [insurance, value => { value.header.in = '1'.repeat(8); }, context]],
  [84, [insurance, value => { value.header.an = '1'.repeat(13); }, context]],
  [85, [oil, value => { value.body[0].vba = '-1'; }, context]],
  [86, [() => { const value = ordinary(); value.header.insr = 1; value.header.indati2m = 1500; return value; }, value => { value.header.insr = 2; }, () => ({...context(), submissionAt: 2000, allowedIssueDelayMs: 500})]],
  [87, [ordinary, value => { value.header.nti1 = 'x'.repeat(31); }, context]],
  [88, [ordinary, value => { value.header.nti2 = 'x'.repeat(31); }, context]],
]);

for (const [number, [make, mutate, makeContext]] of cases) {
  test(`[Table ${number}] contract pass/fail matrix`, () => {
    const pass = make();
    const passContext = makeContext();
    if (number === 78) {
      pass.header.sg = [{sgid: '1234567890123', sgt: 'goods'}];
      assert.doesNotThrow(() => table(number)(pass, passContext));
      const scoped = make();
      mutate(scoped);
      scoped.header.sg = [];
      assert.throws(() => table(number)(scoped, makeContext()), error => error.code === 'TABLE_78_REQUIRED');
      return;
    }
    assert.doesNotThrow(() => table(number)(pass, passContext));
    const failValue = make();
    mutate(failValue);
    assert.throws(() => table(number)(failValue, makeContext()), error => error instanceof sdk.ValidationError || error instanceof sdk.ControlValidationError);
  });
}
