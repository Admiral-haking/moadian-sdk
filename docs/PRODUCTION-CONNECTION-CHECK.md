# Production connection check

## Current release status — 0.4.1

The 0.4.1 source is locally verified at 669 passing tests, 100.00% line,
99.95% branch, and 100.00% function coverage. The production observations
below are read-only V1 checks from an earlier run and are retained as evidence;
they are not an invoice-acceptance claim. The current release run used mock or
simulation transports only: no production invoice or payment was created. V2
authenticated acceptance remains outside local verification because the
registered public-key identifier is not accompanied by a matching X.509
certificate in this checkout for the SDK's `x5c` contract. The current SDK does
not fabricate a certificate or trust bundle; the guide documents that the
service validates the submitted certificate chain against its trusted
intermediate/root authorities.

The current residual register is limited to UG-01, UG-02, UG-11 and UG-12.
See `docs/SANDBOX-TEST-REPORT.md` for the simulation-only reproduction.

## V1 authenticated verification — 2026-11-25

Submission gate: no actual unsent sale has been supplied. Required inputs are
sale date, valid goods/service identifier, description, quantity, unit price in
rial, discount, applicable VAT and settlement details, plus confirmation that
the sale was not previously submitted. No production invoice payload is prepared
from invented sale data. Submission and subsequent receipt inquiry are pending
these inputs. V1 probes do not constitute V1 support in the released V2 SDK.

Using the existing registered private key, a standalone Node built-in probe
followed taxapi@1.1.0 get-token.js, get-fiscalId.js, merge.js and json.js.
No third-party code was executed and SDK V2 source was unchanged.

- POST `/req/api/self-tsp/sync/GET_TOKEN`: HTTP 200, 285 ms;
  response data fields `token`, `expiresIn`; token received and kept only in memory.
- POST `/req/api/self-tsp/sync/GET_FISCAL_INFORMATION`: HTTP 200, 181 ms;
  fields `nameTrade`, `fiscalStatus`, `economicCode`, `nationalId`;
  fiscal status `ACTIVE`. Identity field values were neither printed nor saved.
- Neither request returned top-level error codes.
- No invoice or payment was submitted.

This demonstrates live V1 authentication and fiscal-information access without
an X.509 certificate for this registered identity. Earlier certificate blockers
in this document apply to the current V2 SDK contract, not all supported routes.
It does not demonstrate invoice submission, acceptance, or V2 authentication.

Implementation references:
https://unpkg.com/taxapi@1.1.0/dist/v1/api/get-token.js
https://unpkg.com/taxapi@1.1.0/dist/v1/api/get-fiscalId.js

## Historical local verification rerun — 2026-11-25

Executed in the then-current checkout: `npm run build`, `npm test`, `npm run lint`,
`npm run format -- --check`, and `npm run test:coverage`. All exited 0. The
counts in this historical entry predate the 0.4.1 audit; use `docs/VERIFICATION.md`
for the current release totals. These local tests do not prove live
authenticated service acceptance.

Latest public production probes in this chat: nonce TTL 20 returned 200;
TTL 5 and 500 returned 400 with code 4146. Nonces were not recorded.
Authenticated happy paths, actual submission/inquiry flows and production
invoice/payment writes remain unexecuted. Missing matching certificate is
an execution blocker; fabricated invoice test fixtures must not be treated as
real sales. No assertion of complete live verification is made.

Date: 2026-11-14

User authorized production connection checks. No invoice or payment was submitted.
No private keys, certificates, tokens, fiscal identifiers or economic codes are
recorded here.

## Observed results

- Local RSA private-key integrity check: `Key is valid`.
- GET `https://tp.tax.gov.ir/requestsmanager/api/v2/nonce`: HTTP 200.
- Node fetch elapsed time: 286 ms.
- JSON fields: `nonce`, `expDate`; nonce length 50; expiry type string.
- Separate curl TLS verification result: 0 (successful).
- Expected local certificate file is absent; required connection environment
  variables were absent at inspection.

## Authentication requirement verified in current source

`src/client.ts` constructs `SigningCredentials` immediately. Its actual interface
expects key/certificate contents and `clientId`, rather than the path-based
constructor shown in the proposed sandbox plan. `src/protection/crypto.ts`
requires a matching X.509 certificate and includes its DER encoding in JWS `x5c`.
`docs/CONTRACT.md` cites RC_TICS.IS_v1.6 section 5-1, pages 9–12 for this contract.

Consequently no authenticated V2 request can currently be made through this
SDK with the private key alone. A registered signature-key identifier is not an
X.509 certificate. No certificate was fabricated and no authentication guard
was bypassed. This is an operator credential-provisioning requirement and the
UG-11 trust/authority boundary; optional local chain verification remains
available when the caller supplies roots/CRLs.

## Next action

## Follow-up tests

- Constructing the built SDK client with the existing private key and an empty
  certificate failed locally with `CryptoError`: `RSA private key and matching
  X.509 certificate required`. No protected request was issued by this test.
- GET nonce repeated: HTTP 200, 297 ms, fields `nonce` and `expDate`, nonce length 50.
- GET server-information without Authorization: HTTP 401, 127 ms; no JSON fields.
  This verifies unauthenticated rejection, not the correctness of a signed request.
- No invoice or payment was created. No certificate was synthesized or purchased.
- Public-key registration alone has not been demonstrated to satisfy this SDK's
  x5c authentication contract. Certificate-free protocols remain unverified.

Obtain the matching signing certificate accepted by the service, or authoritative
protocol evidence establishing a supported alternative to the current x5c
contract. Then configure the identity securely and run authenticated read-only
checks before any real invoice submission.
