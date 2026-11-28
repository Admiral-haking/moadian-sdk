# Source traceability matrix — 0.4.1

This is the release-level source map. “Local” means the implementation and its
tests were exercised against the evidence available in this checkout. It does
not mean that the remote tax authority accepted every value. The supplied Java
SDK is a secondary implementation reference; the local PDFs remain normative
where they cover the same rule.

`RC_TICS.IS_v1.6.pdf` was read from the operator corpus outside the checkout
but is not packaged. RC_DCPS acceptance material remains absent. Rows that
depend on the latter are therefore marked as protocol-boundary or unverified
evidence in `docs/RESIDUAL-UNKNOWNS.md`; no missing claim is inferred.

| Source file | Official/local source anchor | Verification |
| --- | --- | --- |
| `src/client.ts` | RC_TICS §4 p.6, §§5–8 pp.9–41; Java request provider and guide pp.15, 21–24 | client integration and response-boundary tests; ambiguous `payment()` is UG-02, explicit `registerPayment()` is simulation-tested |
| `src/controls/authority-source.ts` | RC_IITP Tables 29, 36–39, 52, 79 pp.50–57, 71–72, 87; RC_TICS §4 p.6 | authority-source and snapshot tests |
| `src/controls/authority.ts` | RC_IITP Tables 29, 36–39, 43, 52 pp.50–57, 61–62, 71–72 | authority-source tests |
| `src/controls/catalogue.ts` | RC_IITP §7 and Tables 3–88 pp.23–94 | catalogue/contract tests |
| `src/controls/invoice.ts` | RC_IITP Tables 3–88 pp.24–94 | validation-collection and contract tests; root `header.sg` guard is UG-12 |
| `src/controls/patterns/common.ts` | RC_IITP §7 p.23; Tables 40–53 pp.58–73 | pattern and boundary tests |
| `src/controls/patterns/currency.ts` | RC_IITP Tables 40–44 pp.58–62; Tables 65–66 pp.80–81 | currency pattern tests |
| `src/controls/patterns/export.ts` | RC_IITP Tables 20, 34, 43–45 pp.41–42, 53, 61–65 | export pattern tests |
| `src/controls/patterns/gold.ts` | RC_IITP Tables 42, 44–49, 53 pp.60–73 | gold pattern tests |
| `src/controls/patterns/oil.ts` | RC_IITP Table 44 pp.62–63; Table 85 p.92 | oil pattern tests |
| `src/controls/shipping-goods.ts` | RC_IITP Tables 78–80 pp.87–88; Java `HeaderDto`/`ShippingGoodDto` | shipping-goods tests |
| `src/controls/tables/identity.ts` | RC_IITP Tables 3–14 pp.24–35 | identity table tests |
| `src/controls/tables/aggregates.ts` | RC_IITP Tables 15–28 pp.36–49 | aggregate table tests |
| `src/controls/tables/body.ts` | RC_IITP Tables 29–53 pp.50–73; authority-dependent membership and service rules are fail-closed as UG-11 | body table and independent audit tests |
| `src/controls/tables/context.ts` | RC_IITP Tables 3–14, 29, 36–39, 43, 52 pp.24–73 | authority/context tests; Table 3 missing acceptance is UG-01 and other missing authority evidence is UG-11 |
| `src/controls/tables/payments.ts` | RC_IITP Tables 54–62 pp.74–78; Java payment DTOs | payment/table tests |
| `src/controls/tables/gold-currency.ts` | RC_IITP Tables 63–66 pp.79–81; Java pattern DTOs | pattern/table tests |
| `src/controls/tables/transport.ts` | RC_IITP Tables 67–80 pp.82–88; Java transport DTOs | transport/table tests |
| `src/controls/tables/stock-insurance.ts` | RC_IITP Tables 81–84 pp.89–91 | stock/insurance tests |
| `src/controls/tables/oil-article9-notes.ts` | RC_IITP Tables 85–88 pp.91–94 | oil/article9/notes tests |
| `src/controls/units.ts` | RC_UMGS.ST_V1.18 pp.1–4 | 102-row unit tests |
| `src/decimal/exact.ts` | RC_IITP §7 p.23 and field precision catalogue | exact-decimal tests |
| `src/diagnostics/codes.ts` | RC_TXPS.EC_V02 §2.1 p.4; Tables 7–9 pp.18–33 | error catalogue/contract tests |
| `src/diagnostics/control-error.ts` | RC_TXPS.EC_V02 Tables 7–9 pp.18–33; local Contract C-8 | control/error tests |
| `src/diagnostics/errors.ts` | RC_TXPS.EC_V02 §2.1 p.4; Tables 7–9 pp.18–33 | error and validation-collection tests |
| `src/exchange/http.ts` | Java URL/request providers; guide pp.4–5, 21–24; RC_TICS §§4, 7–8 pp.6, 32–41 | HTTP and response-boundary tests |
| `src/index.ts` | Public surface corresponding to the cited implementation rows | package import smoke |
| `src/model/exchange.ts` | RC_TICS §§5–8 pp.10–41; Java response models | client/model tests |
| `src/model/invoice.ts` | RC_IITP §7 and Tables 3–88 pp.23–94 | model and contract tests |
| `src/model/state.ts` | RC_IITP §§5–6 pp.15–18; RC_TXPS §2.1 p.4 | state tests |
| `src/model/tax-id.ts` | RC_IITP Table 3 p.24; Java `TaxIdProviderImpl`/`VerhoeffAlgorithm`; RC_DCPS acceptance remains absent | tax-ID and property tests |
| `src/protection/certificate-policy.ts` | RC_TICS §5 pp.9–12; guide pp.10–12 | certificate-policy tests; missing trust/revocation evidence is UG-11 |
| `src/protection/crypto.ts` | RC_TICS §§5–6 pp.9–18; Java `JwsSignatory.java`/`JweEncryptor.java`; guide pp.15, 21–22 | crypto/external-signing/audit tests |
| `src/protection/server-keys.ts` | RC_TICS §6 pp.17–18; Java `ServerInformationModel`/`KeyModel`; guide p.15 | server-key tests; absent purpose-one authority key is UG-11 |
| `src/v1/client.ts` | RC_TICS §§5–9 pp.9–43; Java guide pp.16–24 | V1 client/integration tests |
| `src/v1/crypto.ts` | RC_TICS §§5–7 pp.9–33; Java guide pp.10–21; local V1 implementation reference | V1 crypto tests |
| `src/v1/envelope.ts` | RC_TICS §7 pp.19–33; Java guide pp.16–21; local V1 implementation reference | V1 envelope tests |
| `src/v1/errors.ts` | RC_TXPS §§2–3 pp.4–33; Java error/result models | V1 service-error tests |
| `src/v1/index.ts` | RC_TICS §§5–9 pp.9–43; Java guide pp.10–24 | V1 export/import tests |
| `src/v1/models.ts` | RC_TICS §§6, 8 pp.17–18, 34–41; Java response models | V1 model tests |

## Line-level capability and test anchors

The following anchors make the file-level map reproducible: line numbers refer
to the checked-in TypeScript source at release 0.4.1, and the bracketed test
IDs are the exact `node:test` name prefixes used by the listed test files.

| Capability | Implementation lines | Official source | Test ID(s) |
| --- | --- | --- | --- |
| Invoice shape, local/full orchestration, error collection and serialization | `src/controls/invoice.ts:28–296` | RC_IITP Tables 3–88 pp.24–94; Contract C-8 | `tests/unit/validation-collection.test.mjs` `[Phase 8 orchestration]`, `[C-8, Tables3–88]`; `tests/integration/submission-validation.test.mjs` `full mode` |
| Field catalogue, authority snapshots and caller-owned evidence context | `src/controls/catalogue.ts:2–1227`; `src/controls/authority.ts:6–47`; `src/controls/authority-source.ts:7–141`; `src/controls/tables/context.ts:5–64` | RC_IITP §7 and Tables 3–88 pp.23–94; RC_TICS §4 p.6 | `tests/contract/contract.test.mjs` `[C-4,C-8] all 102 field identifiers...`; `tests/unit/authority-source.test.mjs` `[Tables29,36,43,52]`, `[UG-11]`; `tests/unit/authority-snapshot.test.mjs` `authority snapshot...` |
| Identity controls Tables 3–14 | `src/controls/tables/identity.ts:27–286` | RC_IITP Tables 3–14 pp.24–35 | `tests/unit/tables-identity.test.mjs` `[Table3]`–`[Table14]`; `tests/contract/control-tables.test.mjs` `[Table 3]`–`[Table 14] contract pass/fail matrix` |
| Aggregate controls Tables 15–28 | `src/controls/tables/aggregates.ts:41–137` | RC_IITP Tables 15–28 pp.36–49 | `tests/unit/tables-aggregates.test.mjs` `[Table15]`–`[Table28]`; contract matrix `[Table 15]`–`[Table 28]` |
| Body-item controls Tables 29–53 | `src/controls/tables/body.ts:139–535` | RC_IITP Tables 29–53 pp.50–73; Tables33,36,40,43,51 authority/formula boundaries are explicit | `tests/unit/tables-body.test.mjs` `[Table29]`–`[Table53]`; `tests/unit/independent-contract-audit.test.mjs` `[Table33]`, `[Table36]`, `[Table40]`, `[Table43]`, `[Table51]`; contract matrix `[Table 29]`–`[Table 53]` |
| Payment controls Tables 54–62 | `src/controls/tables/payments.ts:38–126` | RC_IITP Tables 54–62 pp.74–78; Java payment DTOs | `tests/unit/tables-payments.test.mjs` `[Table54]`–`[Table62]`; contract matrix `[Table 54]`–`[Table 62]` |
| Gold/currency controls Tables 63–66 | `src/controls/tables/gold-currency.ts:28–87` | RC_IITP Tables 63–66 pp.79–81; Java pattern DTOs | `tests/unit/tables-patterns.test.mjs` `[Table63]`–`[Table66]`; contract matrix `[Table 63]`–`[Table 66]` |
| Transport controls Tables 67–80 and compound goods | `src/controls/tables/transport.ts:32–175`; `src/controls/shipping-goods.ts:4–28` | RC_IITP Tables 67–80 pp.82–88; Java `HeaderDto`/`ShippingGoodDto` | `tests/unit/tables-transport.test.mjs` `[Table67]`–`[Table80]`; `tests/unit/shipping-goods.test.mjs` `[UG-12]`; contract matrix `[Table 67]`–`[Table 80]` |
| Stock/insurance controls Tables 81–84 | `src/controls/tables/stock-insurance.ts:22–68` | RC_IITP Tables 81–84 pp.89–91 | `tests/unit/tables-stock.test.mjs` `[Table81]`–`[Table84]`; contract matrix `[Table 81]`–`[Table 84]` |
| Oil, Article 9 and notes Tables 85–88 | `src/controls/tables/oil-article9-notes.ts:18–95` | RC_IITP Tables 85–88 pp.91–94; Table85 applicability is caller-authority dependent | `tests/unit/tables-oil-article9-notes.test.mjs` `[Table85]`–`[Table88]`; `tests/unit/independent-contract-audit.test.mjs` `[Table85]`; contract matrix `[Table 85]`–`[Table 88]` |
| Special patterns | `src/controls/patterns/common.ts:5–23`; `currency.ts:5–45`; `export.ts:5–45`; `gold.ts:6–61`; `oil.ts:5–33` | RC_IITP §7 p.23 and Tables 40–66 pp.58–81 | `tests/unit/patterns.test.mjs` `[Tables42,44–49 p.60–69]`, `[Tables40–44,65–66 p.58–62,80–81]`, `[Export Tables20,34,43–45 p.41–42,53,61–65]`; `tests/unit/tables-patterns.test.mjs` `[Table 63 p.79]`–`[Table 66 p.81]` |
| Measurement-unit catalogue | `src/controls/units.ts:3–217` | RC_UMGS.ST_V1.18 pp.1–4; RC_IITP Table 32 p.52 | `tests/unit/units.test.mjs` `[U row ...]`, `[Table 32]` |
| Exact decimal arithmetic and numeric wire precision | `src/decimal/exact.ts:4–75` | RC_IITP §7 p.23 and field precision catalogue | `tests/unit/core.test.mjs` `[C-8] exact decimal...`; `tests/unit/property-contract.test.mjs` `[Property contract] exact decimals...` |
| Tax-ID derivation and unresolved acceptance gate | `src/model/tax-id.ts:21–46`; `src/controls/tables/context.ts:39–45` | RC_IITP Table 3 p.24; Java `TaxIdProviderImpl`/`VerhoeffAlgorithm`; RC_DCPS acceptance absent | `tests/unit/tax-id.test.mjs` `tax ID input boundaries...`, `tax ID generator...`; `tests/unit/gap-closure.test.mjs` `[RC_IITP Table3 p.24]...`; contract `[Table 3]` |
| Invoice-subject state machine | `src/model/state.ts:5–20` | RC_IITP §§5–6 pp.15–18 | `tests/unit/state.test.mjs` `[RC_TXPS transition map] MAIN...`, `[RC_TXPS transition map] cancellation...` |
| JWS signing, JWE encryption and verification | `src/protection/crypto.ts:20–150` | RC_TICS §§5–7 pp.9–23; Java `JwsSignatory.java`/`JweEncryptor.java` | `tests/unit/core.test.mjs` `[C-3,C-5]`; `tests/unit/external-signing.test.mjs`; `tests/unit/v2-signing-failure.test.mjs` |
| X.509 correspondence, validity, trust/revocation policy boundary | `src/protection/certificate-policy.ts:33–106` | RC_TICS §5 pp.9–12; guide pp.10–12 | `tests/unit/certificate-policy.test.mjs` `[RC_TICS §5]...`; `tests/unit/gap-closure.test.mjs` `[UG-11; RC_TICS §5]...` |
| Purpose-one server-key selection and `keyId` | `src/protection/server-keys.ts:4–46` | RC_TICS §6 pp.17–18; Java `ServerInformationModel`/`KeyModel` | `tests/unit/server-keys.test.mjs` `[RC_TICS §6 p.17–18] one...`, `multiple...`, `[UG-11; RC_TICS §6]...` |
| HTTP URL normalization, protected client operations and payment result parsing | `src/exchange/http.ts:25–134`; `src/client.ts:50–293` | RC_TICS §§4–11 pp.6, 9–18, 34–47; Java request provider/result models | `tests/integration/client.test.mjs`; `tests/integration/payment.test.mjs` `documented code/message error shape`; `tests/unit/http-response-boundaries.test.mjs` |
| V1 client, crypto, envelope, models, exports and service errors | `src/v1/client.ts:13–198`; `src/v1/crypto.ts:6–51`; `src/v1/envelope.ts:5–40`; `src/v1/errors.ts:5–19`; `src/v1/index.ts:3–13`; `src/v1/models.ts:6–109` | RC_TICS §§5–9 pp.9–43; Java guide pp.10–24 | `tests/integration/v1-client.test.mjs`; `tests/integration/v1-service-errors.test.mjs`; `tests/unit/v1-crypto.test.mjs`; `tests/unit/v1-envelope.test.mjs`; `tests/unit/v1-models.test.mjs` |
| Public exports, models and diagnostics | `src/index.ts:2–54`; `src/model/invoice.ts:2–230`; `src/model/exchange.ts:2–134`; `src/diagnostics/errors.ts:3–108` | RC_IITP §7 pp.23–94; RC_TICS §§5–11 pp.9–47; RC_TXPS §2.1 p.4 | `tests/contract/contract.test.mjs`; `tests/unit/core.test.mjs`; tarball ESM/CJS/V1 import smoke |
| Error catalogue and backward-compatible validation error types | `src/diagnostics/codes.ts:2–191`; `src/diagnostics/control-error.ts:3–33` | RC_TXPS.EC_V02 §2.1 p.4; Tables 7–9 pp.18–33; Contract C-8 | `tests/contract/contract.test.mjs` `[C-7]`; `tests/unit/validation-collection.test.mjs` `[Phase 8 diagnostics]` |

The contract matrix separately maps Tables 3–88 to one explicit pass and one
explicit fail assertion each: [CONTRACT-COMPLIANCE-MATRIX.md](CONTRACT-COMPLIANCE-MATRIX.md).
