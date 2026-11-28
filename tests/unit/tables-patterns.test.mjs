import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';
import {invoice} from '../fixtures/helpers.mjs';

const table = number => sdk[`validateTable${String(number).padStart(2, '0')}`];

test('[Table 63 p.79] gold purity is greater than zero and at most 1000', () => {
  const value = invoice();
  value.header.inp = 3;
  value.body[0].cui = '999.99';
  assert.doesNotThrow(() => table(63)(value));
  value.body[0].cui = '0';
  assert.throws(() => table(63)(value), error => error.code === 'TABLE_63_RANGE');
});

test('[Table 64 p.80] agency economic number is optional but, when supplied, has eleven or fourteen digits', () => {
  const value = invoice();
  value.header.tinc = '12345678901';
  assert.doesNotThrow(() => table(64)(value));
  value.header.tinc = '1';
  assert.throws(() => table(64)(value), error => error.code === 'TABLE_64_FORMAT');
});

test('[Table 65 p.80] currency purchase rate is positive and below the sale rate', () => {
  const value = invoice();
  value.header.inp = 2;
  Object.assign(value.body[0], {cfee: '2', exr: '100', cpr: '80', sovat: '50'});
  assert.doesNotThrow(() => table(65)(value));
  value.body[0].cpr = '100';
  assert.throws(() => table(65)(value), error => error.code === 'TABLE_65_RANGE');
});

test('[Table 66 p.81] currency-sale VAT base stays between the purchase-margin and sale-rate bounds', () => {
  const value = invoice();
  value.header.inp = 2;
  Object.assign(value.body[0], {cfee: '2', exr: '100', cpr: '80', sovat: '40'});
  assert.doesNotThrow(() => table(66)(value));
  value.body[0].sovat = '201';
  assert.throws(() => table(66)(value), error => error.code === 'TABLE_66_RANGE');
});
