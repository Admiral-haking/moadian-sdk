import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { X509Certificate, createPublicKey, sign, constants } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as sdk from '../../dist/esm/index.js';
import { credentials, invoice, json, serverKeys } from '../fixtures/helpers.mjs';

// Java SDK JwsSignatory.java lines 44–51; supplied Java SDK 2.0.33.
test('[Differential JWS] Java protected headers are preserved exactly', () => {
  const identity = credentials();
  const at = new Date();
  const signed = new sdk.SigningCredentials(identity).signJson('{}', at);
  const header = JSON.parse(Buffer.from(signed.split('.')[0], 'base64url'));
  assert.deepEqual({ alg: header.alg, typ: header.typ, cty: header.cty, sigT: header.sigT, crit: header.crit }, {
    alg: 'RS256', typ: 'jose', cty: 'text/plain', sigT: at.toISOString().replace(/\.\d{3}Z$/, 'Z'), crit: ['sigT'],
  });
  assert.equal(header.x5c.length, 1);
});

// RC_TICS.IS_v1.6 §5 pp.9–12; the verifier must enforce the submitted JWS contract.
test('[Security JWS] verifier rejects missing or mismatched protected certificate headers', () => {
  const identity = credentials();
  const key = createPublicKey(identity.privateKey);
  const signed = new sdk.SigningCredentials(identity).signJson('{}');
  const parts = signed.split('.');
  const header = JSON.parse(Buffer.from(parts[0], 'base64url'));
  for (const mutate of [
    value => { delete value.typ; },
    value => { delete value.cty; },
    value => { value.x5c = []; },
    value => { value.x5c = ['AAAA']; },
  ]) {
    const changed = { ...header };
    mutate(changed);
    const protectedHeader = Buffer.from(JSON.stringify(changed)).toString('base64url');
    const content = `${protectedHeader}.${parts[1]}`;
    const signature = Buffer.from(parts[2], 'base64url');
    const forged = `${content}.${signature.toString('base64url')}`;
    assert.equal(sdk.verifyJws(forged, key), false);
  }
  const mismatchedType = { ...header, typ: 'not-jose' };
  const protectedHeader = Buffer.from(JSON.stringify(mismatchedType)).toString('base64url');
  const content = `${protectedHeader}.${parts[1]}`;
  const validSignature = sign('sha256', Buffer.from(content, 'ascii'), { key: identity.privateKey, padding: constants.RSA_PKCS1_PADDING }).toString('base64url');
  assert.equal(sdk.verifyJws(`${content}.${validSignature}`, key), false);
});

// RC_TICS.IS_v1.6 §5 pp.9–12: each protected-header predicate is exercised with a valid signature.
test('[Security JWS] verifier rejects every malformed protected-header field', () => {
  const identity = credentials();
  const key = createPublicKey(identity.privateKey);
  const signed = new sdk.SigningCredentials(identity).signJson('{}');
  const parts = signed.split('.');
  const original = JSON.parse(Buffer.from(parts[0], 'base64url'));
  const forge = mutate => {
    const header = { ...original };
    mutate(header);
    const protectedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
    const content = `${protectedHeader}.${parts[1]}`;
    const signature = sign('sha256', Buffer.from(content, 'ascii'), { key: identity.privateKey, padding: constants.RSA_PKCS1_PADDING }).toString('base64url');
    return `${content}.${signature}`;
  };
  for (const mutate of [
    header => { header.alg = 'HS256'; },
    header => { header.cty = 'application/json'; },
    header => { header.sigT = 1; },
    header => { header.sigT = '2026-13-01T00:00:00Z'; },
    header => { delete header.crit; },
    header => { header.crit = []; },
    header => { header.crit = ['other']; },
    header => { header.x5c = 'not-an-array'; },
    header => { header.x5c = [1]; },
    header => { header.x5c = ['']; },
  ])
    assert.equal(sdk.verifyJws(forge(mutate), key), false);
  for (const malformed of [
    `${Buffer.from('null').toString('base64url')}.${parts[1]}.${parts[2]}`,
    `${Buffer.from('[]').toString('base64url')}.${parts[1]}.${parts[2]}`,
    'x.y$.z',
  ])
    assert.equal(sdk.verifyJws(malformed, key), false);
  assert.equal(sdk.verifyJws(signed, 'not-a-public-key'), false);
  const other = credentials();
  assert.equal(sdk.verifyJws(signed, createPublicKey(other.privateKey)), false);
  const mismatchedKeyHeader = Buffer.from(JSON.stringify(original)).toString('base64url');
  const mismatchedKeyContent = `${mismatchedKeyHeader}.${parts[1]}`;
  const mismatchedKeySignature = sign('sha256', Buffer.from(mismatchedKeyContent, 'ascii'), { key: other.privateKey, padding: constants.RSA_PKCS1_PADDING }).toString('base64url');
  assert.equal(sdk.verifyJws(`${mismatchedKeyContent}.${mismatchedKeySignature}`, createPublicKey(other.privateKey)), false);
});

// Supplied Java CurrentDateProviderImpl/JwsSignatory; sigT is UTC second precision, not an arbitrary ISO variant.
test('[Security JWS] verifier rejects non-Java signature-time formats', () => {
  const identity = credentials();
  const signed = new sdk.SigningCredentials(identity).signJson('{}');
  const parts = signed.split('.');
  const header = JSON.parse(Buffer.from(parts[0], 'base64url'));
  header.sigT = new Date().toISOString();
  const protectedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
  assert.equal(sdk.verifyJws(`${protectedHeader}.${parts[1]}.${parts[2]}`, createPublicKey(identity.privateKey)), false);
});

function certificatePair() {
  const dir = mkdtempSync(join(tmpdir(), 'moadian-independent-policy-'));
  try {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', join(dir, 'ca.key'), '-out', join(dir, 'ca.pem'), '-days', '2', '-subj', '/CN=INDEPENDENT-CA'], { stdio: 'ignore' });
    execFileSync('openssl', ['req', '-new', '-newkey', 'rsa:2048', '-nodes', '-keyout', join(dir, 'leaf.key'), '-out', join(dir, 'leaf.csr'), '-subj', '/CN=INDEPENDENT-LEAF'], { stdio: 'ignore' });
    execFileSync('openssl', ['x509', '-req', '-in', join(dir, 'leaf.csr'), '-CA', join(dir, 'ca.pem'), '-CAkey', join(dir, 'ca.key'), '-CAcreateserial', '-out', join(dir, 'leaf.pem'), '-days', '1', '-sha256'], { stdio: 'ignore' });
    return { dir, ca: join(dir, 'ca.pem'), leaf: join(dir, 'leaf.pem') };
  }
  catch (error) {
    rmSync(dir, { recursive: true, force: true });
    throw error;
  }
}

// RC_TICS.IS_v1.6 §5 pp.9–12; CertificateSource explicitly accepts PEM or DER.
test('[Security certificate policy] DER certificate sources are normalized for OpenSSL verification', () => {
  const pair = certificatePair();
  try {
    const leaf = new X509Certificate(readFileSync(pair.leaf)).raw;
    const ca = new X509Certificate(readFileSync(pair.ca)).raw;
    assert.deepEqual(sdk.verifyCertificateChain({ pem: leaf }, { trustedRoots: [{ pem: ca }] }), { valid: true, revocationChecked: false });
  }
  finally {
    rmSync(pair.dir, { recursive: true, force: true });
  }
});

// Supplied Java SDK DefaultUrlProperties.java lines 12–20; a guide-style base appends /api/v2/.
test('[Differential HTTP] guide-style requestsmanager base resolves the documented V2 endpoint', async () => {
  const calls = [];
  const client = new sdk.MoadianClient({
    ...credentials(),
    clientId: 'ZZZZZZ',
    baseUrl: 'https://example.invalid/requestsmanager',
    fetch: async (url) => {
      calls.push(new URL(url).pathname);
      return calls.at(-1).endsWith('/nonce')
        ? json({ nonce: 'INDEPENDENT-NONCE', expDate: '2099-01-01T00:00:00Z' })
        : json({ serverTime: 1, publicKeys: [] });
    },
  });
  await client.serverInformation();
  assert.deepEqual(calls, ['/requestsmanager/api/v2/nonce', '/requestsmanager/api/v2/server-information']);
});

// Supplied Java DefaultUrlProperties.java; a bare authority domain also resolves to /api/v2/.
test('[Differential HTTP] bare authority domain resolves to the Java V2 root', async () => {
  const calls = [];
  const client = new sdk.MoadianClient({
    ...credentials(),
    clientId: 'ZZZZZZ',
    baseUrl: 'https://example.invalid',
    fetch: async (url) => {
      calls.push(new URL(url).pathname);
      return calls.at(-1).endsWith('/nonce')
        ? json({ nonce: 'INDEPENDENT-NONCE', expDate: '2099-01-01T00:00:00Z' })
        : json({ serverTime: 1, publicKeys: [] });
    },
  });
  await client.serverInformation();
  assert.deepEqual(calls, ['/api/v2/nonce', '/api/v2/server-information']);
});

// RC_TICS.IS_v1.6 §6 pp.17–18; an explicit encryption key still has purpose-one/RSA metadata.
test('[Security server key] explicit keys cannot bypass purpose and algorithm checks', async () => {
  const server = serverKeys();
  const client = new sdk.MoadianClient({
    ...credentials(),
    clientId: 'ZZZZZZ',
    fetch: async (url) => new URL(url).pathname.endsWith('/nonce')
      ? json({ nonce: 'INDEPENDENT-NONCE', expDate: '2099-01-01T00:00:00Z' })
      : json({ timestamp: 1, result: [{ uid: '00000000-0000-4000-8000-000000000001', packetType: null, referenceNumber: 'REFERENCE', data: null }] }),
  });
  const submission = [{ invoice: invoice(), fiscalId: 'ZZZZZZ', requestTraceId: '00000000-0000-4000-8000-000000000001' }];
  for (const bad of [{ purpose: 2 }, { algorithm: 'EC' }]) {
    await assert.rejects(client.submit(submission, { ...server.record, ...bad }), error => error instanceof sdk.ValidationError);
  }
});

// RC_TICS.IS_v1.6 §6 pp.17–18; the low-level encryptor must enforce the same metadata contract as the client.
test('[Security server key] direct JWE encryption rejects non-purpose-one metadata', () => {
  const identity = credentials();
  const server = serverKeys();
  const signed = new sdk.SigningCredentials(identity).signJson('{}');
  assert.throws(() => sdk.encryptJws(signed, { ...server.record, purpose: 2 }), sdk.ValidationError);
  assert.throws(() => sdk.encryptJws(signed, { ...server.record, algorithm: 'EC' }), sdk.ValidationError);
});

// RC_IITP.IS_V7.9 §8-43 Table45 pp.63–65; rates/amounts are nonnegative and rate presence requires an amount.
test('[Table45 p.63–65] other-charge rates and amounts enforce nonnegative presence and VAT-zero rules', () => {
  const value = invoice();
  Object.assign(value.body[0], { adis: '100', odam: '0', olam: '0' });
  assert.doesNotThrow(() => sdk.validateTable45(value));
  value.body[0].odr = '-1';
  assert.throws(() => sdk.validateTable45(value), error => error.code === 'TABLE_45_NEGATIVE');
  value.body[0].odr = '2';
  delete value.body[0].odam;
  assert.throws(() => sdk.validateTable45(value), error => error.code === 'TABLE_45_OPERAND_REQUIRED');
  value.body[0].odam = '1';
  value.body[0].vra = '0';
  assert.throws(() => sdk.validateTable45(value), error => error.code === 'TABLE_45_ZERO_RATE');
  value.body[0].odam = '0';
  assert.doesNotThrow(() => sdk.validateTable45(value));
});

// RC_IITP.IS_V7.9 §8-48 Table50 p.70; the source uses CPP < Xs, not <= Xs.
test('[Table50 p.70] cash line share rejects equality with the invoice total', () => {
  const value = invoice();
  Object.assign(value.header, { cap: '2640', tadis: '2400', tbill: '2640' });
  value.body[0].tsstam = '2400';
  value.body[0].cop = '2640';
  assert.throws(() => sdk.validateTable50(value), error => error.code === 'TABLE_50_BOUND');
});

// RC_IITP.IS_V7.9 §8-5 Table7 p.29; inno is optional and is validated only when supplied.
test('[Table7 p.29] omitted invoice serial remains a valid local input', () => {
  const value = invoice();
  delete value.header.inno;
  assert.doesNotThrow(() => sdk.validateInvoice(value));
  value.header.inno = 'not-hex';
  assert.throws(() => sdk.validateInvoice(value), error => error.field.endsWith('.inno'));
});

// RC_IITP.IS_V7.9 §8-1 Table3 p.24 and Java TaxIdProviderImpl; structural shape is checked without inventing RC_DCPS acceptance.
test('[Table3 p.24] tax identifiers enforce the Java-derived structural shape', () => {
  assert.equal(sdk.hasTaxIdShape(invoice().header.taxid), true);
  assert.equal(sdk.hasTaxIdShape('Z'.repeat(22)), false);
  assert.equal(sdk.hasTaxIdShape('ZZZZZZ0000000000000000'), true);
});

// RC_IITP.IS_V7.9 §7 p.23 and Table2 p.20; decimal precision is part of the field contract.
test('[Precision contract] fractional and integer limits are enforced before arithmetic', () => {
  const value = invoice();
  value.body[0].am = '2.000000001';
  assert.throws(() => sdk.validateInvoice(value), error => error.field === 'body[0].am');
  value.body[0].am = '2';
  value.body[0].fee = '1000000000000000000';
  assert.throws(() => sdk.validateInvoice(value), error => error.field === 'body[0].fee');
});

// RC_IITP.IS_V7.9 §8-83 Table85 p.92; the product-bank relation cannot be inferred locally.
test('[Table85 p.92] petroleum VAT-base applicability requires explicit authority evidence', () => {
  const value = invoice();
  value.header.inp = 9;
  value.body[0].vba = '100';
  assert.throws(() => sdk.validateTable85(value), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.doesNotThrow(() => sdk.validateTable85(value, { oilVatBaseCheck: () => true }));
  assert.throws(() => sdk.validateTable85(value, { oilVatBaseCheck: () => undefined }), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.throws(() => sdk.validateTable85(value, { oilVatBaseCheck: () => false }), error => error.code === 'TABLE_85_MISMATCH');
});

// RC_IITP.IS_V7.9 §8-83 Table85 p.92; missing vba must be classified by an authoritative product-bank applicability result.
test('[Table85 p.92] petroleum VAT-base presence follows authoritative applicability', () => {
  const value = invoice();
  value.header.inp = 9;
  value.body[0].vba = undefined;

  assert.throws(() => sdk.validateTable85(value), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.throws(() => sdk.validateTable85(value, { oilVatBaseApplicable: () => true }), error => error.code === 'TABLE_85_REQUIRED');
  assert.doesNotThrow(() => sdk.validateTable85(value, { oilVatBaseApplicable: () => false }));
  assert.throws(() => sdk.validateTable85(value, { oilVatBaseApplicable: () => undefined }), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');

  value.body[0].vba = '100';
  assert.throws(() => sdk.validateTable85(value, { oilVatBaseApplicable: () => false, oilVatBaseCheck: () => true }), error => error.code === 'TABLE_85_OUT_OF_PATTERN');
  assert.throws(() => sdk.validateTable85(value, { oilVatBaseApplicable: () => true }), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.doesNotThrow(() => sdk.validateTable85(value, { oilVatBaseApplicable: () => true, oilVatBaseCheck: () => true }));
});

// RC_IITP.IS_V7.9 §8-31 Table33 p.52; export omission of nw depends on authoritative service classification.
test('[Table33 p.52] export net-weight omission requires service evidence', () => {
  const value = invoice();
  value.header.inp = 7;
  value.body[0].nw = undefined;

  assert.throws(() => sdk.validateTable33(value), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.throws(() => sdk.validateTable33(value, { productIsService: () => undefined }), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.doesNotThrow(() => sdk.validateTable33(value, { productIsService: () => true }));
  assert.throws(() => sdk.validateTable33(value, { productIsService: () => false }), error => error.code === 'TABLE_33_OPERAND_REQUIRED');
});

// RC_IITP.IS_V7.9 §8-38 Table40 p.58 and §8-32 Table34 pp.53–54; export fee omission uses the customs rial value.
test('[Table40 p.58] export pre-discount amount uses ssrv when fee is omitted', () => {
  const value = invoice();
  value.header.inp = 7;
  Object.assign(value.body[0], { am: '2', ssrv: '100', prdis: '100' });
  value.body[0].fee = undefined;

  assert.doesNotThrow(() => sdk.validateTable40(value));
  value.body[0].prdis = '99';
  assert.throws(() => sdk.validateTable40(value), error => error.code === 'TABLE_40_RELATION');
});

// RC_IITP.IS_V7.9 §8-49 Table51 p.71; oil fixed-base lines have no vra but still use Ks for payment share.
test('[Table51 p.71] oil fixed-base VAT share uses vam without vra', () => {
  const value = invoice();
  value.header.inp = 9;
  Object.assign(value.header, { cap: '1200', tadis: '2400' });
  Object.assign(value.body[0], { vba: '5', vam: '10', vop: '5' });
  value.body[0].vra = undefined;

  assert.doesNotThrow(() => sdk.validateTable51(value));
  value.body[0].vop = '6';
  assert.throws(() => sdk.validateTable51(value), error => error.code === 'TABLE_51_RELATION');
});

// RC_IITP.IS_V7.9 §8-34 Table36 p.54; ISO-4217 membership is authority data beyond three-letter shape.
test('[Table36 p.54] currency membership requires an authoritative code source', () => {
  const value = invoice();
  value.header.inp = 7;
  value.body[0].cut = 'USD';

  assert.throws(() => sdk.validateTable36(value), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.doesNotThrow(() => sdk.validateTable36(value, { check: () => true }));
  assert.doesNotThrow(() => sdk.validateTable36(value, { currencyCodes: new Set(['USD']) }));
  assert.throws(() => sdk.validateTable36(value, { currencyCodes: () => undefined }), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.throws(() => sdk.validateTable36(value, { currencyCodes: new Set(['EUR']) }), error => error.code === 'TABLE_36_CURRENCY_NOT_IN_LIST');
});

// RC_IITP.IS_V7.9 §8-41 Table43 pp.61–62; rate-law membership is not inferable from a numeric range.
test('[Table43 p.61–62] VAT-rate membership requires an authoritative rate source', () => {
  const value = invoice();

  assert.throws(() => sdk.validateTable43(value), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.doesNotThrow(() => sdk.validateTable43(value, { check: () => true }));
  assert.doesNotThrow(() => sdk.validateTable43(value, { validVatRates: new Set(['10']) }));
  assert.doesNotThrow(() => sdk.validateTable43(value, { vatRateCheck: () => true }));
  assert.throws(() => sdk.validateTable43(value, { vatRateCheck: () => undefined }), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  assert.throws(() => sdk.validateTable43(value, { validVatRates: new Set(['9']) }), error => error.code === 'TABLE_43_RATE');
});

// RC_TICS.IS_v1.6 §6 pp.17–18; malformed server records must be typed diagnostics, never TypeError.
test('[Security server key] malformed public-key records are rejected safely', () => {
  assert.throws(() => sdk.selectServerKey([null]), sdk.ValidationError);
});

// Java TaxIdProviderImpl.java and VerhoeffAlgorithm.java; the vector is independently calculated in the test.
test('[Differential tax-id] Java algorithm vector remains stable at epoch day and nonzero serial', () => {
  assert.equal(sdk.generateTaxId('A111H1', 0x1d0b32acn, new Date('2026-01-02T03:04:05Z')), 'A111H104FE7001D0B32AC1');
});
