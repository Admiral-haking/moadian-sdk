import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { verifyCertificateChain, SigningCredentials, ValidationError, CryptoError } from '../../dist/esm/index.js';

function certificatePair() {
  const dir = mkdtempSync(join(tmpdir(), 'moadian-policy-test-'));
  try {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', join(dir, 'ca.key'), '-out', join(dir, 'ca.pem'), '-days', '2', '-subj', '/CN=TEST-CA'], { stdio: 'ignore' });
    execFileSync('openssl', ['req', '-new', '-newkey', 'rsa:2048', '-nodes', '-keyout', join(dir, 'leaf.key'), '-out', join(dir, 'leaf.csr'), '-subj', '/CN=TEST-LEAF'], { stdio: 'ignore' });
    execFileSync('openssl', ['x509', '-req', '-in', join(dir, 'leaf.csr'), '-CA', join(dir, 'ca.pem'), '-CAkey', join(dir, 'ca.key'), '-CAcreateserial', '-out', join(dir, 'leaf.pem'), '-days', '1', '-sha256'], { stdio: 'ignore' });
    return { dir, ca: join(dir, 'ca.pem'), leaf: join(dir, 'leaf.pem'), key: join(dir, 'leaf.key') };
  }
  catch (error) {
    rmSync(dir, { recursive: true, force: true });
    throw error;
  }
}

test('[RC_TICS §5] explicit roots verify a certificate chain without consulting system trust', () => {
  const pair = certificatePair();
  try {
    const result = verifyCertificateChain({ path: pair.leaf }, { trustedRoots: [{ path: pair.ca }], at: new Date() });
    assert.deepEqual(result, { valid: true, revocationChecked: false });
    const withIntermediate = verifyCertificateChain({ path: pair.leaf }, { trustedRoots: [{ path: pair.ca }], intermediates: [{ path: pair.ca }], at: new Date() });
    assert.equal(withIntermediate.valid, true);
    const withStringPem = verifyCertificateChain({ pem: readFileSync(pair.leaf, 'utf8') }, { trustedRoots: [{ pem: readFileSync(pair.ca, 'utf8') }], crls: [], at: new Date() });
    assert.equal(withStringPem.valid, true);
    const rejected = verifyCertificateChain({ path: pair.leaf }, { trustedRoots: [{ pem: readFileSync(pair.leaf) }], at: new Date() });
    assert.equal(rejected.valid, false);
  }
  finally { rmSync(pair.dir, { recursive: true, force: true }); }
});
test('[UG-11; RC_TICS §5] local trust policy reports missing authority material as contract gaps', () => {
  const pair = certificatePair();
  try {
    assert.throws(() => verifyCertificateChain({ path: pair.leaf }, { trustedRoots: [], at: new Date() }), error => error.code === 'TRUST_ANCHOR_UNAVAILABLE' && error.gap === 'UG-11' && error.field === 'certificatePolicy.trustedRoots');
    assert.throws(() => verifyCertificateChain({ path: pair.leaf }, { trustedRoots: [{ path: pair.ca }], requireRevocation: true }), error => error.code === 'REVOCATION_EVIDENCE_UNAVAILABLE' && error.gap === 'UG-11' && error.field === 'certificatePolicy.crls');
    const revokedCheck = verifyCertificateChain({ path: pair.leaf }, { trustedRoots: [{ path: pair.ca }], crls: [{ pem: readFileSync(pair.ca) }], at: new Date() });
    assert.equal(revokedCheck.revocationChecked, true);
    assert.equal(revokedCheck.valid, false);
    const requiredRevocation = verifyCertificateChain({ path: pair.leaf }, { trustedRoots: [{ path: pair.ca }], crls: [{ pem: readFileSync(pair.ca) }], requireRevocation: true, at: new Date() });
    assert.equal(requiredRevocation.revocationChecked, true);
    assert.throws(() => verifyCertificateChain({ path: pair.leaf }, { trustedRoots: [{ path: pair.ca }], at: new Date('invalid') }), error => error.field === 'certificatePolicy.at');
    assert.throws(() => verifyCertificateChain({ path: pair.leaf }, { trustedRoots: [{ path: pair.ca }], opensslPath: '/no/such/openssl' }), error => error instanceof CryptoError);
    assert.throws(() => verifyCertificateChain({ path: '/no/such/certificate' }, { trustedRoots: [{ path: pair.ca }] }), error => error.field === 'certificatePolicy.leaf');
    assert.throws(() => verifyCertificateChain({}, { trustedRoots: [{ path: pair.ca }] }), error => error.field === 'certificatePolicy.leaf');
    assert.throws(() => verifyCertificateChain({ pem: '' }, { trustedRoots: [{ path: pair.ca }] }), error => error.field === 'certificatePolicy.leaf');
    assert.throws(() => verifyCertificateChain({ path: '' }, { trustedRoots: [{ path: pair.ca }] }), error => error.field === 'certificatePolicy.leaf');
    assert.throws(() => verifyCertificateChain(undefined, { trustedRoots: [{ path: pair.ca }] }), error => error.field === 'certificatePolicy.leaf');
    assert.throws(() => verifyCertificateChain(undefined, undefined), error => error.code === 'TRUST_ANCHOR_UNAVAILABLE' && error.gap === 'UG-11' && error.field === 'certificatePolicy.trustedRoots');
    assert.throws(() => verifyCertificateChain(undefined, { trustedRoots: 'bad' }), error => error.code === 'TRUST_ANCHOR_UNAVAILABLE' && error.gap === 'UG-11' && error.field === 'certificatePolicy.trustedRoots');
    assert.throws(() => verifyCertificateChain(undefined, { trustedRoots: [{ path: pair.ca }], opensslPath: '' }), error => error.field === 'certificatePolicy.opensslPath');
    assert.throws(() => verifyCertificateChain(undefined, { trustedRoots: [{ path: pair.ca }], opensslPath: 7 }), error => error.field === 'certificatePolicy.opensslPath');
    const disappearing = join(pair.dir, 'disappearing-openssl');
    writeFileSync(disappearing, '#!/bin/sh\nrm -f "$0"\nexit 0\n', { mode: 0o700 });
    chmodSync(disappearing, 0o700);
    assert.throws(() => verifyCertificateChain({ path: pair.leaf }, { trustedRoots: [{ path: pair.ca }], opensslPath: disappearing }), error => error instanceof CryptoError);
  }
  finally { rmSync(pair.dir, { recursive: true, force: true }); }
});
test('[RC_TICS §5] certificate policy can be bound to the regular RSA signer', () => {
  const pair = certificatePair();
  try {
    const credentials = new SigningCredentials({ privateKey: readFileSync(pair.key), certificate: readFileSync(pair.leaf), certificatePolicy: { trustedRoots: [{ path: pair.ca }] } });
    assert.match(credentials.signJson('{"ok":true}', new Date()), /^.+\..+\..+$/);
    assert.throws(() => new SigningCredentials({ privateKey: readFileSync(pair.key), certificate: readFileSync(pair.leaf), certificatePolicy: { trustedRoots: [{ pem: readFileSync(pair.leaf) }] } }), error => error.code === 'LOCAL_CRYPTO');
  }
  finally { rmSync(pair.dir, { recursive: true, force: true }); }
});
