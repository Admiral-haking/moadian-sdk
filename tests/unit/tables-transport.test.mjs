import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';
import {invoice} from '../fixtures/helpers.mjs';

function waybill() {
  const value = invoice();
  value.header.inp = 8;
  Object.assign(value.header, {lno: '123456', ocu: '364', oci: '12345', dco: '364', dci: '54321', tid: '1234567890', rid: '12345678901', lt: 1, cno: 'VIN123', did: '1234567890'});
  return value;
}

const table = number => sdk[`validateTable${String(number).padStart(2, '0')}`];

test('[Table 67 p.82] waybill number is required and at most eighteen numeric digits', () => {
  assert.doesNotThrow(() => table(67)(waybill()));
  const value = waybill();
  value.header.lno = 'x';
  assert.throws(() => table(67)(value), error => error.code === 'TABLE_67_FORMAT');
});

test('[Table 68 p.82] reference waybill number is conditional and bounded', () => {
  const value = waybill();
  value.header.ins = 3;
  value.header.lrno = '123';
  assert.doesNotThrow(() => table(68)(value));
  delete value.header.lrno;
  assert.throws(() => table(68)(value), error => error.code === 'TABLE_68_REQUIRED');
});

test('[Table 69 p.82] origin country is a three-digit waybill code', () => {
  assert.doesNotThrow(() => table(69)(waybill()));
  const value = waybill();
  value.header.ocu = '36';
  assert.throws(() => table(69)(value), error => error.code === 'TABLE_69_FORMAT');
});

test('[Table 70 p.83] Iranian origin requires a five-digit origin city code', () => {
  assert.doesNotThrow(() => table(70)(waybill()));
  const value = waybill();
  delete value.header.oci;
  assert.throws(() => table(70)(value), error => error.code === 'TABLE_70_REQUIRED');
});

test('[Table 71 p.84] destination country is a three-digit waybill code', () => {
  assert.doesNotThrow(() => table(71)(waybill()));
  const value = waybill();
  value.header.dco = 'IRN';
  assert.throws(() => table(71)(value), error => error.code === 'TABLE_71_FORMAT');
});

test('[Table 72 p.84] Iranian destination requires a five-digit destination city code', () => {
  assert.doesNotThrow(() => table(72)(waybill()));
  const value = waybill();
  delete value.header.dci;
  assert.throws(() => table(72)(value), error => error.code === 'TABLE_72_REQUIRED');
});

test('[Table 73 p.85] sender identity is required at a documented ten, eleven or twelve digits', () => {
  assert.doesNotThrow(() => table(73)(waybill()));
  const value = waybill();
  value.header.tid = '1';
  assert.throws(() => table(73)(value), error => error.code === 'TABLE_73_FORMAT');
});

test('[Table 74 p.85] receiver identity is required at a documented ten, eleven or twelve digits', () => {
  assert.doesNotThrow(() => table(74)(waybill()));
  const value = waybill();
  value.header.rid = '1';
  assert.throws(() => table(74)(value), error => error.code === 'TABLE_74_FORMAT');
});

test('[Table 75 p.86] transport type is one through four', () => {
  assert.doesNotThrow(() => table(75)(waybill()));
  const value = waybill();
  value.header.lt = 5;
  assert.throws(() => table(75)(value), error => error.code === 'TABLE_75_VALUE');
});

test('[Table 76 p.86] fleet number is required and at most twenty alphanumeric characters', () => {
  assert.doesNotThrow(() => table(76)(waybill()));
  const value = waybill();
  value.header.cno = 'x'.repeat(21);
  assert.throws(() => table(76)(value), error => error.code === 'TABLE_76_FORMAT');
});

test('[Table 77 p.87] road transport requires a ten- or twelve-digit driver identity', () => {
  assert.doesNotThrow(() => table(77)(waybill()));
  const value = waybill();
  delete value.header.did;
  assert.throws(() => table(77)(value), error => error.code === 'TABLE_77_REQUIRED');
});

test('[Table 78 p.87] transported-goods array requires the recovered Java DTO shape', () => {
  assert.throws(() => table(78)(waybill()), error => error.code === 'TABLE_78_REQUIRED');
  const value = waybill();
  value.header.sg = [{sgid: '1234567890123', sgt: 'goods'}];
  assert.doesNotThrow(() => table(78)(value));
});

test('[Table 79 p.87] transported-goods identifier is thirteen digits when exposed by the caller', () => {
  const value = waybill();
  value.header.sgid = '1234567890123';
  assert.doesNotThrow(() => table(79)(value, {productBankCheck: () => true}));
  value.header.sgid = '1';
  assert.throws(() => table(79)(value, {productBankCheck: () => true}), error => error.code === 'TABLE_79_FORMAT');
});

test('[Table 80 p.88] transported-goods description is at most four hundred characters', () => {
  const value = waybill();
  value.header.sgt = 'goods';
  assert.doesNotThrow(() => table(80)(value));
  value.header.sgt = 'x'.repeat(401);
  assert.throws(() => table(80)(value), error => error.code === 'TABLE_80_LENGTH');
});
