# Security audit — 0.4.1

## Controls verified

- Private keys and certificates are accepted from caller memory/objects only;
  error messages do not contain key material.
- RSA private-key/public-certificate correspondence is checked before signing.
- JWS uses the Java-compatible protected header, certificate `x5c`, UTC-second
  `sigT`, RS256 and critical `sigT` marker.
- JWE uses a fresh 32-byte AES key, 12-byte IV, A256GCM AAD and RSA-OAEP with
  SHA-256; the temporary AES key is zeroed in `finally`.
- Server keys require purpose 1, algorithm RSA and explicit ambiguity handling.
- HTTPS base URLs reject credentials, query/fragment injection and unsupported
  transport-policy options.
- Response parsers reject malformed shapes and do not retain raw response
  bodies or transport exception text.
- Ambiguous `payment()` is validated and stopped as UG-02 before transport;
  only the explicit Java-selected `registerPayment()` simulation path can
  construct a payment POST.
- Missing authority/product-bank/server-key evidence is fail-closed as UG-11;
  the public root `header.sg` path remains fail-closed as UG-12.
- No production credential, certificate, token or generated secret is included
  in the package or source archive. Test credentials are ephemeral and marked
  test-only.

## Trust boundary

`verifyJws` proves cryptographic correspondence only. It does not establish
Moadian trust, revocation or authority identity. Optional certificate policy
verification requires caller-supplied roots/CRLs. Official trust anchors and
service-side acceptance remain UG-11.

## Verification

Negative and hostile-input tests are in `tests/unit/certificate-policy.test.mjs`,
`tests/unit/external-signing.test.mjs`, `tests/unit/v2-signing-failure.test.mjs`,
`tests/unit/independent-contract-audit.test.mjs`, and the HTTP response-boundary
tests. Mutation smoke killed the Table 50 equality, Table 82 day-conversion and
JWS `typ`-enforcement mutants; see [MUTATION-TEST-REPORT.md](MUTATION-TEST-REPORT.md).

## Secret-scan disposition

The release-path heuristic secret scan reports two lines in
`tests/integration/v1-client.test.mjs` where a deterministic in-memory mock
token is returned and asserted. They are test fixtures, not operator
credentials; the npm `files` allowlist excludes tests, and no private key,
certificate, token or account secret is present in the package or source
archive. No scan finding was suppressed.
