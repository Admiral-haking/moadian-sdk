import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';
import {invoice} from '../fixtures/helpers.mjs';

const table = number => sdk[`validateTable${String(number).padStart(2, '0')}`];

test('[Table 81 p.89] commodity-exchange announcement number is required and at most thirty digits', () => {
  const value = invoice();
  value.header.inp = 11;
  value.header.asn = '123456789';
  assert.doesNotThrow(() => table(81)(value));
  value.header.asn = '1'.repeat(31);
  assert.throws(() => table(81)(value), error => error.code === 'TABLE_81_FORMAT');
});

test('[Table 82 p.90] commodity-exchange announcement date is a bounded Unix day not later than indatim', () => {
  const value = invoice();
  value.header.inp = 11;
  value.header.asn = '123456789';
  value.header.asd = '00000';
  assert.doesNotThrow(() => table(82)(value));
  value.header.indatim = 86400000;
  value.header.asd = 1;
  assert.doesNotThrow(() => table(82)(value));
  value.header.asd = '99999';
  assert.throws(() => table(82)(value), error => error.code === 'TABLE_82_ORDER');
  value.header.asd = 100000;
  assert.throws(() => table(82)(value), error => error.code === 'TABLE_82_FORMAT');
});

test('[Table 83 p.91] insurance policy identifier is nine through twelve digits', () => {
  const value = invoice();
  value.header.inp = 13;
  value.header.in = '123456789';
  assert.doesNotThrow(() => table(83)(value));
  value.header.in = '12345678';
  assert.throws(() => table(83)(value), error => error.code === 'TABLE_83_FORMAT');
});

test('[Table 84 p.91] insurance endorsement identifier is nine through twelve digits', () => {
  const value = invoice();
  value.header.inp = 13;
  value.header.an = '123456789012';
  assert.doesNotThrow(() => table(84)(value));
  value.header.an = '1'.repeat(13);
  assert.throws(() => table(84)(value), error => error.code === 'TABLE_84_FORMAT');
});
