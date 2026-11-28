import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ContractGapError, CryptoError, ValidationError } from '../diagnostics/errors.js';
/** A certificate supplied either as PEM/DER bytes or as a caller-owned file. [RC_TICS.IS_v1.6 §5 pp.9–12] */
export type CertificateSource = {
    readonly pem: string | Buffer;
} | {
    readonly path: string;
};
/** Explicit caller-owned trust and revocation policy; no system trust store is consulted. [RC_TICS.IS_v1.6 §5 pp.9–12] */
export interface CertificatePolicy {
    /** One or more authority-provided trust anchors. */
    readonly trustedRoots: readonly CertificateSource[];
    /** Authority-provided intermediate certificates, in any chain order. */
    readonly intermediates?: readonly CertificateSource[];
    /** Authority-provided CRLs. Supplying them enables revocation checking. */
    readonly crls?: readonly CertificateSource[];
    /** Require CRL verification instead of allowing a chain-only result. */
    readonly requireRevocation?: boolean;
    /** Certificate validation time; defaults to the current clock. */
    readonly at?: Date;
    /** Optional executable override for an installed OpenSSL 3-compatible verifier. */
    readonly opensslPath?: string;
}
/** Safe result of an explicit certificate policy check; OpenSSL diagnostics are never returned. [RC_TICS.IS_v1.6 §5 pp.9–12] */
export interface CertificateVerification {
    readonly valid: boolean;
    readonly revocationChecked: boolean;
}
/** Normalize caller-owned certificate bytes without returning path or content diagnostics. [RC_TICS.IS_v1.6 §5 pp.9–12] */
function material(source: CertificateSource, field: string): Buffer {
    try {
        if ('pem' in source) {
            if (!(typeof source.pem === 'string' || Buffer.isBuffer(source.pem)) || source.pem.length === 0)
                throw new Error();
            return Buffer.from(source.pem);
        }
        if ('path' in source && typeof source.path === 'string' && source.path.length > 0)
            return readFileSync(source.path);
    }
    catch {
        throw new ValidationError(field, 'certificate material could not be read');
    }
    throw new ValidationError(field, 'PEM/DER material or a nonempty path is required');
}
/** Create a private transient PEM bundle for the system verifier. [RC_TICS.IS_v1.6 §5 pp.9–12] */
function writeBundle(directory: string, name: string, sources: readonly CertificateSource[], field: string): string {
    const bytes = Buffer.concat(sources.map(source => {
        const value = material(source, field);
        return Buffer.concat([value, Buffer.from('\n')]);
    }));
    const path = join(directory, name);
    writeFileSync(path, bytes, { mode: 0o600 });
    return path;
}
/** Report missing authority trust/revocation evidence without exposing verifier output. [Contract C-7,C-10; RC_TICS.IS_v1.6 §5 pp.9–12] */
function policyGap(field: string, code: string, message: string): ContractGapError {
    return new ContractGapError('UG-11', { field, code, message });
}
/**
 * Verify a signing certificate against caller-supplied roots and optional CRLs.
 * The verifier is intentionally opt-in because the supplied authority material
 * does not publish roots or revocation endpoints. The tax authority validates
 * the submitted x5c chain server-side; local verification is opt-in and
 * requires caller-supplied material. [RC_TICS.IS_v1.6 §5 pp.9–12]
 */
export function verifyCertificateChain(leaf: CertificateSource, policy: CertificatePolicy): CertificateVerification {
    if (!policy || !Array.isArray(policy.trustedRoots) || policy.trustedRoots.length === 0)
        throw policyGap('certificatePolicy.trustedRoots', 'TRUST_ANCHOR_UNAVAILABLE', 'TRUST_ANCHOR_UNAVAILABLE: explicit authority trust anchors are required for local verification');
    if (policy.requireRevocation && (!Array.isArray(policy.crls) || policy.crls.length === 0))
        throw policyGap('certificatePolicy.crls', 'REVOCATION_EVIDENCE_UNAVAILABLE', 'REVOCATION_EVIDENCE_UNAVAILABLE: caller-supplied revocation evidence is required');
    const at = policy.at ?? new Date();
    if (!(at instanceof Date) || Number.isNaN(at.getTime()))
        throw new ValidationError('certificatePolicy.at', 'valid date required');
    const openssl = policy.opensslPath ?? 'openssl';
    if (typeof openssl !== 'string' || openssl.length === 0)
        throw new ValidationError('certificatePolicy.opensslPath', 'nonempty executable path required');
    try {
        execFileSync(openssl, ['version'], { stdio: 'ignore' });
    }
    catch {
        throw new CryptoError('Configured certificate verifier is unavailable');
    }
    const directory = mkdtempSync(join(tmpdir(), 'moadian-cert-policy-'));
    try {
        const leafPath = writeBundle(directory, 'leaf.pem', [leaf], 'certificatePolicy.leaf');
        const rootPath = writeBundle(directory, 'trusted-roots.pem', policy.trustedRoots, 'certificatePolicy.trustedRoots');
        const args = ['verify', '-purpose', 'any', '-trusted_first', '-no-CAfile', '-no-CApath', '-trusted', rootPath];
        if (policy.intermediates?.length)
            args.push('-untrusted', writeBundle(directory, 'intermediates.pem', policy.intermediates, 'certificatePolicy.intermediates'));
        const revocationChecked = Boolean(policy.crls?.length);
        if (revocationChecked) {
            args.push('-CRLfile', writeBundle(directory, 'crls.pem', policy.crls!, 'certificatePolicy.crls'), '-crl_check_all');
        }
        args.push('-attime', String(Math.floor(at.getTime() / 1000)), leafPath);
        const result = spawnSync(openssl, args, { stdio: ['ignore', 'ignore', 'ignore'] });
        if (result.error)
            throw new CryptoError('Configured certificate verifier could not be executed');
        return { valid: result.status === 0, revocationChecked };
    }
    finally {
        rmSync(directory, { recursive: true, force: true });
    }
}
