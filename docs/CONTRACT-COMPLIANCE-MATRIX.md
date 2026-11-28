# Contract compliance matrix — 0.4.1

| Scope | Implementation | Evidence | Verification |
| --- | --- | --- | --- |
| Tables 3–14 | `src/controls/tables/identity.ts` | RC_IITP Tables 3–14 pp.24–35 | `tests/unit/tables-identity.test.mjs`, contract matrix |
| Tables 15–28 | `src/controls/tables/aggregates.ts` | RC_IITP Tables 15–28 pp.36–49 | `tests/unit/tables-aggregates.test.mjs`, contract matrix |
| Tables 29–53 | `src/controls/tables/body.ts` | RC_IITP Tables 29–53 pp.50–73 | `tests/unit/tables-body.test.mjs`, contract matrix |
| Tables 54–62 | `src/controls/tables/payments.ts` | RC_IITP Tables 54–62 pp.74–78 | `tests/unit/tables-payments.test.mjs`, contract matrix |
| Tables 63–66 | `src/controls/tables/gold-currency.ts` | RC_IITP Tables 63–66 pp.79–81 | `tests/unit/tables-patterns.test.mjs`, contract matrix |
| Tables 67–80 | `src/controls/tables/transport.ts` | RC_IITP Tables 67–80 pp.82–88; Java DTOs | `tests/unit/tables-transport.test.mjs`, shipping-goods tests, contract matrix |
| Tables 81–84 | `src/controls/tables/stock-insurance.ts` | RC_IITP Tables 81–84 pp.89–91 | `tests/unit/tables-stock.test.mjs`, contract matrix |
| Tables 85–88 | `src/controls/tables/oil-article9-notes.ts` | RC_IITP Tables 85–88 pp.91–94 | `tests/unit/tables-oil-article9-notes.test.mjs`, contract matrix |
| Special patterns | `src/controls/patterns/*.ts` | RC_IITP pattern rules; Phase 2 source notes | `tests/unit/patterns.test.mjs`, `tables-patterns.test.mjs` |
| Units | `src/controls/units.ts` | RC_UMGS pp.1–4 | `tests/unit/units.test.mjs` |
| Authentication | `src/protection/crypto.ts` | Java `JwsSignatory.java`, `JweEncryptor.java`; guide pp.15,21–22 | core, external-signing, independent audit tests |
| Transport | `src/exchange/http.ts`, `src/client.ts` | Java URL/request providers; guide pp.4–5,21–24 | integration/client and response-boundary tests |

The contract test contains one explicit pass and one explicit fail assertion for
each table number 3 through 88: **86/86**. It uses synthetic test data only.
