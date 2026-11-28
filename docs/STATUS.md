# Moadian SDK 0.4.1 status

## Release result

The SDK is locally implementation-complete for the reviewed surface and is
**production-ready only subject to the four documented residuals UG-01,
UG-02, UG-11 and UG-12**. It is not a claim of live tax-authority acceptance.
The current run uses simulation/mock transports only; no production invoice or
payment write was sent.

- Tables **3–88: 86/86** implemented and contract-tested.
- Special patterns **4/4**: gold, currency, oil and export.
- Measurement units **102/102**.
- Verification: **669/669 tests**, 100.00% line/function coverage and
  99.95% branch coverage; the remaining branch is the documented defensive
  certificate-comparison path in `protection/crypto.ts`.
- Full context validation invokes tables in source order and collects field
  errors; local mode preserves the prior compatibility behavior.
- V1/V2 protection and client code are exercised offline with ephemeral
  test-only credentials. No certificate or token is shipped.

## Exact remaining residuals

| Identifier | Current status |
| --- | --- |
| **UG-01** | **Open/partially verified.** Java-derived generation and structural 22-character shape are implemented, but full RC_DCPS acceptance/checksum and durable serial allocation are not documented in the local corpus. |
| **UG-02** | **Open/partially verified.** RC_TICS §11 and the Java POST `invoice-payment` request/result are implemented and mock-tested, but their remaining method/shape conflict prevents a live contract claim. |
| **UG-11** | **Open/partially verified.** Key/certificate matching, caller predicates and opt-in trust policy exist; missing authority/product-bank/server-key/trust/revocation evidence raises a typed gap. Official trust anchors, revocation service and server-side acceptance cannot be verified without the missing authority specification and real certificate. |
| **UG-12** | **Open/partially verified externally.** Java/RC_IITP establish `{sgid, sgt}` shape and local Tables 78–80 validation; remote acceptance and any authority-side shape nuance remain unverified. |

Runtime `ContractGapError` sites are deliberate and remain tied to the four
residual identifiers; they are fail-closed boundaries, not silently converted
live-authority claims:

- **UG-01** — `src/controls/tables/context.ts`, missing Table 3 tax-ID
  acceptance/uniqueness evidence.
- **UG-02** — `src/client.ts`, `MoadianClient.payment()` validates the request
  and stops before any payment POST; the explicit Java-selected
  `registerPayment()` path remains mock/simulation-only.
- **UG-11** — missing external table evidence in `context.ts`, product-bank
  evidence in `body.ts`/`transport.ts`, absent purpose-one server key in
  `protection/server-keys.ts`, and absent trust/revocation material in
  `protection/certificate-policy.ts`.
- **UG-12** — the public root invoice/serializer path gates `header.sg` in
  `src/controls/invoice.ts`; low-level Tables 78–80 still test the recovered
  Java DTO shape independently.

UG-03 through UG-10 are resolved in the local implementation with citations.
UG-13 is resolved as a bounded two-sided window rule. V-01 is scoped as local
table/pattern/unit completeness; V-02 is resolved for reproducible offline
verification and remains explicitly unverified for live authority writes.

## Verification commands

```sh
npm install
npm run build
npm test
npm run lint
npm run format -- --check
npm run test:coverage
npm pack --dry-run
npm pack
node tooling/mutation-smoke.cjs
```

See [RESIDUAL-UNKNOWNS.md](RESIDUAL-UNKNOWNS.md),
[GAP-VERIFICATION.md](GAP-VERIFICATION.md),
[SANDBOX-TEST-REPORT.md](SANDBOX-TEST-REPORT.md) and
[VERIFICATION.md](VERIFICATION.md). The file-by-file evidence map is
[SOURCE-TRACEABILITY.md](SOURCE-TRACEABILITY.md).
