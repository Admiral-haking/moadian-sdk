import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';
import {invoice} from '../fixtures/helpers.mjs';

function paymentInvoice() {
  const value = invoice();
  value.header.inty = 3;
  value.header.tbill = '1000';
  value.header.setm = 2;
  value.payments.push({iinn: '123456789', acn: '12345678901234', trmn: '12345678', pmt: 4, trn: '12345678901234', pcn: '1234567890123456', pid: '123456789012', pdt: '1720000000000', pv: '500'});
  return value;
}

const table = number => sdk[`validateTable${String(number).padStart(2, '0')}`];

test('[Table 54 p.74] type-three payment switch number is required and nine digits', () => {
  assert.doesNotThrow(() => table(54)(paymentInvoice()));
  const value = paymentInvoice();
  delete value.payments[0].iinn;
  assert.throws(() => table(54)(value), error => error.code === 'TABLE_54_REQUIRED');
});

test('[Table 55 p.74] merchant acquirer number is required and fourteen digits', () => {
  assert.doesNotThrow(() => table(55)(paymentInvoice()));
  const value = paymentInvoice();
  value.payments[0].acn = '1';
  assert.throws(() => table(55)(value), error => error.code === 'TABLE_55_FORMAT');
});

test('[Table 56 p.75] terminal number is required and eight digits', () => {
  assert.doesNotThrow(() => table(56)(paymentInvoice()));
  const value = paymentInvoice();
  value.payments[0].trmn = '1';
  assert.throws(() => table(56)(value), error => error.code === 'TABLE_56_FORMAT');
});

test('[Table 57 p.75] payment method is one of the eight documented values', () => {
  assert.doesNotThrow(() => table(57)(paymentInvoice()));
  const value = paymentInvoice();
  value.payments[0].pmt = 9;
  assert.throws(() => table(57)(value), error => error.code === 'TABLE_57_VALUE');
});

test('[Table 58 p.76] tracking/reference number is at most fourteen numeric digits', () => {
  assert.doesNotThrow(() => table(58)(paymentInvoice()));
  const value = paymentInvoice();
  value.payments[0].trn = '123456789012345';
  assert.throws(() => table(58)(value), error => error.code === 'TABLE_58_FORMAT');
});

test('[Table 59 p.76] payer card number is sixteen digits', () => {
  assert.doesNotThrow(() => table(59)(paymentInvoice()));
  const value = paymentInvoice();
  value.payments[0].pcn = '123456789012345';
  assert.throws(() => table(59)(value), error => error.code === 'TABLE_59_FORMAT');
});

test('[Table 60 p.76] payer identity is at most twelve numeric digits', () => {
  assert.doesNotThrow(() => table(60)(paymentInvoice()));
  const value = paymentInvoice();
  value.payments[0].pid = '1234567890123';
  assert.throws(() => table(60)(value), error => error.code === 'TABLE_60_FORMAT');
});

test('[Table 61 p.77] payment date is a thirteen-digit Unix value', () => {
  assert.doesNotThrow(() => table(61)(paymentInvoice()));
  const value = paymentInvoice();
  value.payments[0].pdt = '123456789012';
  assert.throws(() => table(61)(value), error => error.code === 'TABLE_61_FORMAT');
});

test('[Table 62 pp.77–78] paid value is nonnegative, bounded by tbill, and zero for credit settlement', () => {
  const cash = paymentInvoice();
  cash.header.setm = 1;
  assert.doesNotThrow(() => table(62)(cash));
  const bounded = paymentInvoice();
  bounded.payments[0].pv = '1001';
  assert.throws(() => table(62)(bounded), error => error.code === 'TABLE_62_BOUND');
  const credit = paymentInvoice();
  credit.payments[0].pv = '0';
  assert.doesNotThrow(() => table(62)(credit));
  credit.payments[0].pv = '1';
  assert.throws(() => table(62)(credit), error => error.code === 'TABLE_62_CREDIT');
});
