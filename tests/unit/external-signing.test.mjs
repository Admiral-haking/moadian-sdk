import test from 'node:test';
import assert from 'node:assert/strict';
import { sign, constants, createPublicKey } from 'node:crypto';
import { credentials } from '../fixtures/helpers.mjs';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { SigningCredentials, verifyJws, CryptoError } from '../../dist/esm/index.js';

test('external RSA signer creates a certificate-bound JWS without exporting its key', () => {
  const identity = credentials();
  const signer = new SigningCredentials({ certificate: identity.certificate, externalSigner: input => sign('sha256', input, { key: identity.privateKey, padding: constants.RSA_PKCS1_PADDING }) });
  assert.equal(verifyJws(signer.signJson('{}'), createPublicKey(identity.privateKey)), true);
});

test('external signing rejects mismatched signatures and redacts provider errors', () => {
  const identity = credentials();
  for (const externalSigner of [() => Buffer.from('bad'), () => { throw new Error('token-pin-secret'); }]) {
    const signer = new SigningCredentials({ certificate: identity.certificate, externalSigner });
    assert.throws(() => signer.signJson('{}'), error => error instanceof CryptoError && !error.message.includes('token-pin-secret'));
  }
});

test('external signer configuration rejects ambiguous credentials and invalid providers', () => {
  const identity = credentials();
  assert.throws(() => new SigningCredentials({ ...identity, externalSigner: () => Buffer.alloc(0) }), CryptoError);
  assert.throws(() => new SigningCredentials({ certificate: identity.certificate }), CryptoError);
  assert.throws(() => new SigningCredentials({ certificate: identity.certificate, externalSigner: 'invalid' }), CryptoError);
  const signer = new SigningCredentials({ certificate: identity.certificate, externalSigner: () => 'invalid' });
  assert.throws(() => signer.signJson('{}'), CryptoError);
});

test('external RSA signing rejects a certificate for an elliptic-curve key', () => {
  const directory = mkdtempSync(join(tmpdir(), 'moadian-ec-test-'));
  try {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-keyout', join(directory, 'key.pem'), '-out', join(directory, 'cert.pem'), '-days', '1', '-subj', '/CN=INVALID-TEST-ONLY'], { stdio: 'ignore' });
    assert.throws(() => new SigningCredentials({ certificate: readFileSync(join(directory, 'cert.pem')), externalSigner: () => Buffer.alloc(0) }), CryptoError);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
