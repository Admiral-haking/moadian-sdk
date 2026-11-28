# Verification — Moadian SDK 0.4.1

Verified in the checkout on 2026-11-28 with Node `v22.18.0` and npm
`10.9.3`. The release checkout has no `docs/extracted/` directory; evidence
was read only from the operator-supplied corpus outside the release tree. No
production invoice or payment write was sent.

## Required commands

| Command | Exit | Result |
| --- | ---: | --- |
| `npm install` | 0 | Pinned development tools installed from the npm registry. |
| `npm run build` | 0 | ESM/CommonJS JavaScript and declarations generated. |
| `npm test` | 0 | **669 tests, 669 passed, 0 failed, 0 skipped.** |
| `npm run lint` | 0 | Generated ESM passed ESLint. |
| `npm run format -- --check` | 0 | Source and JSON formatting passed. |
| `npm run test:coverage` | 0 | **100.00% lines, 99.95% branches, 100.00% functions.** The configured branch threshold is 99%; no coverage ignore was added. |
| `npm audit --omit=dev` | 0 | No runtime dependencies and no runtime vulnerabilities. |
| `npm audit` | 0 | **0 vulnerabilities** across runtime and development dependencies. |
| `npm pack --dry-run` | 0 | `teamcorestudio-moadian-sdk-0.4.1.tgz`; **271 files**; no PDF, extracted text, analysis, tests, vendor archive or credential material. |
| `npm pack` | 0 | Produced `teamcorestudio-moadian-sdk-0.4.1.tgz`; archive scan found zero forbidden entries. |
| `node tooling/mutation-smoke.cjs` | 0 | Table 50, Table 82 and JWS `typ` mutants all **KILLED**. |
| npm install from tarball + ESM/CJS import smoke | 0 | Installed and imported successfully in a temporary directory. |
| source ZIP install/build/test smoke | 0 | From a clean extraction, registry development tools installed, build succeeded and all **669 tests** passed. |

The only uncovered branch reported by the aggregate coverage run is in the
certificate-public-key comparison in `dist/esm/protection/crypto.js` (the file
reports 98.88% branch coverage). The aggregate result is well above the 90%
threshold and is reported rather than padded or ignored.

## Test totals by file

| Test file | Tests | Passed |
| --- | ---: | ---: |
| `tests/contract/contract.test.mjs` | 107 | 107 |
| `tests/contract/control-tables.test.mjs` | 86 | 86 |
| `tests/integration/client.test.mjs` | 13 | 13 |
| `tests/integration/payment.test.mjs` | 3 | 3 |
| `tests/integration/submission-validation.test.mjs` | 4 | 4 |
| `tests/integration/v1-client.test.mjs` | 7 | 7 |
| `tests/integration/v1-service-errors.test.mjs` | 2 | 2 |
| `tests/unit/authority-snapshot.test.mjs` | 2 | 2 |
| `tests/unit/authority-source.test.mjs` | 7 | 7 |
| `tests/unit/certificate-policy.test.mjs` | 3 | 3 |
| `tests/unit/core.test.mjs` | 8 | 8 |
| `tests/unit/coverage-edges.test.mjs` | 5 | 5 |
| `tests/unit/external-signing.test.mjs` | 4 | 4 |
| `tests/unit/gap-closure.test.mjs` | 8 | 8 |
| `tests/unit/http-response-boundaries.test.mjs` | 1 | 1 |
| `tests/unit/independent-contract-audit.test.mjs` | 23 | 23 |
| `tests/unit/patterns.test.mjs` | 28 | 28 |
| `tests/unit/property-contract.test.mjs` | 2 | 2 |
| `tests/unit/server-keys.test.mjs` | 5 | 5 |
| `tests/unit/shipping-goods.test.mjs` | 4 | 4 |
| `tests/unit/state.test.mjs` | 2 | 2 |
| `tests/unit/table-group-boundaries.test.mjs` | 19 | 19 |
| `tests/unit/tables-aggregates.test.mjs` | 50 | 50 |
| `tests/unit/tables-body.test.mjs` | 29 | 29 |
| `tests/unit/tables-identity.test.mjs` | 65 | 65 |
| `tests/unit/tables-oil-article9-notes.test.mjs` | 4 | 4 |
| `tests/unit/tables-patterns.test.mjs` | 4 | 4 |
| `tests/unit/tables-payments.test.mjs` | 9 | 9 |
| `tests/unit/tables-stock.test.mjs` | 4 | 4 |
| `tests/unit/tables-transport.test.mjs` | 14 | 14 |
| `tests/unit/tax-id.test.mjs` | 2 | 2 |
| `tests/unit/units.test.mjs` | 113 | 113 |
| `tests/unit/v1-crypto.test.mjs` | 3 | 3 |
| `tests/unit/v1-envelope.test.mjs` | 2 | 2 |
| `tests/unit/v1-input-boundaries.test.mjs` | 6 | 6 |
| `tests/unit/v1-models.test.mjs` | 5 | 5 |
| `tests/unit/v2-signing-failure.test.mjs` | 3 | 3 |
| `tests/unit/validation-collection.test.mjs` | 13 | 13 |
| **Total** | **669** | **669** |

The contract matrix contains one pass and one fail assertion for every table
number 3–88: **86/86**. Special patterns are **4/4** and measurement units are
**102/102**.

## Artifact inspection

The npm tarball `teamcorestudio-moadian-sdk-0.4.1.tgz` contains **271 files** and has zero matches for PDFs, extracted text,
analysis directories, tests, vendor archives, private-key/certificate
extensions or credential paths. The source-only archive is
`moadian-sdk-0.4.1-source.zip`, contains 162 entries including source, tests,
examples and CI metadata. Unlike the npm tarball, tests are intentionally
retained so the source archive can reproduce verification. It has zero matches
for PDFs, extracted text, analysis, `dist`, `node_modules`, vendor archives,
old archives and credentials. It intentionally excludes `dist`, `node_modules`,
`vendor`, PDFs, extracted text, analysis, old archives and credentials.

Reproducible payload digests from this run are SHA-256 over the sorted
newline-delimited manifest `<entry>\\0<entry-content-sha256>`; the report itself
is excluded so that recording the digest does not change the artifact being
measured:

- npm tarball payload, excluding `package/docs/VERIFICATION.md`
  `80b3775537db7d82a0a2a142d84c4b64e26f0b2620e29b7bccb11c29371b771d`
- source archive payload, excluding `docs/VERIFICATION.md`
  `1b0684a853f0f3daa973ca17462921905ed6949a7eb295e6f79e7266f6d8f9d8`

For raw archive SHA-256 values, run `sha256sum` on the two files after
building them; the measured final values are intentionally kept outside this
self-referential report block.

```sh
zip -FSqr moadian-sdk-0.4.1-source.zip \
  src tests docs examples .github package.json package-lock.json README.md CHANGELOG.md \
  LICENSE CONTRIBUTING.md BLOCKED.md tsconfig.json eslint.config.mjs \
  .eslintrc.json .prettierrc .npmrc tooling \
  -x 'docs/extracted/*' 'docs/analysis/*' 'docs/superpowers/*' \
     'docs/verification-logs/*' '*.pdf' '*.pem' '*.key' '*.crt' '*.cer' \
     '*.tgz' '*.zip' 'node_modules/*' 'dist/*' 'vendor/*'
```
