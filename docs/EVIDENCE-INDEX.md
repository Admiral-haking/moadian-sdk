# Evidence index — release 0.4.1

This index records the evidence actually available in the checkout. It does
not convert a source citation into a live-authority acceptance claim.

## Corpus availability and scope

The current release checkout intentionally does not contain `docs/extracted/`
or the raw PDFs. The audit used the operator-supplied corpus that exists
outside this checkout (under `/home/alikheiri/tax_SDK/doc` in the audit
workspace); no document was downloaded or copied into the package. The paths
in the table are therefore logical evidence labels, not files shipped in the
release. Claims that require a corpus not present in that operator set remain
unverified.

## Supplied primary corpus

| Evidence | Local source | Runtime use |
| --- | --- | --- |
| `RC_IITP.IS_V7.9` | Operator corpus: `RC_IITP_IS_V7_9_2.pdf` | Invoice field catalogue and Tables 3–88. |
| `RC_TICS.IS_v1.6` | Operator corpus: `ازدیبهشت ماه 1405.pdf` | Authentication, nonce, submission, inquiry and payment resources, pp.9–12, 18–46. |
| `RC_UMGS.ST_V1.18` | Operator corpus: `RC_UMGS_ST_V1_18.pdf` | 102 measurement-unit codes, pp.1–4. |
| `RC_TXPS.EC_V02` | Operator corpus: `اسفند.pdf` | Error-code and diagnostic evidence, §2.1 p.4 and tables. |
| Java SDK 2.0.33 | Operator corpus: `tax-collect-data-sdk-java-tax-collect-data-sdk-2.0.33/` | Differential DTO, URL, JWS/JWE, payment and tax-ID evidence. |
| Java SDK guide | Operator corpus: `راهنمای کاربری SDK اتصال به زیرسامانه_ی جمع_آوری java_7.pdf` | Integration and endpoint examples, pp.4–5, 10–24. |

`RC_TICS.IS_v1.6.pdf` is present in the operator corpus and was read for the
authentication and payment anchors above; it is not copied into this checkout
or package. RC_DCPS acceptance material is not present. Claims depending on
RC_DCPS remain **unverified**; the implementation uses the supplied guide/Java
source where they corroborate the same behavior. No PDF was downloaded for
this release.

## Source-to-evidence map

| Source files | Evidence anchor |
| --- | --- |
| `src/model/invoice.ts`, `src/controls/catalogue.ts` | `RC_IITP.IS_V7.9` §7 p.23 and Tables 3–28 pp.24–49. |
| `src/controls/units.ts` | `RC_UMGS.ST_V1.18` pp.1–4. |
| `src/controls/tables/identity.ts` | `RC_IITP.IS_V7.9` Tables 3–14 pp.24–35. |
| `src/controls/tables/aggregates.ts` | `RC_IITP.IS_V7.9` Tables 15–28 pp.36–49. |
| `src/controls/tables/body.ts` | `RC_IITP.IS_V7.9` Tables 29–53 pp.50–73. |
| `src/controls/tables/payments.ts` | `RC_IITP.IS_V7.9` Tables 54–62 pp.74–78. |
| `src/controls/tables/gold-currency.ts` | `RC_IITP.IS_V7.9` Tables 63–66 pp.79–81 and supplied Java pattern DTOs. |
| `src/controls/tables/transport.ts`, `src/controls/shipping-goods.ts` | `RC_IITP.IS_V7.9` Tables 67–80 pp.82–88; Java `HeaderDto`/`ShippingGoodDto`. |
| `src/controls/tables/stock-insurance.ts` | `RC_IITP.IS_V7.9` Tables 81–84 pp.89–91. |
| `src/controls/tables/oil-article9-notes.ts` | `RC_IITP.IS_V7.9` Tables 85–88 pp.91–94. |
| `src/controls/patterns/{common,currency,export,gold,oil}.ts` | `RC_IITP.IS_V7.9` pattern notes and Tables 43–66 pp.61–81. |
| `src/controls/authority.ts`, `src/controls/authority-source.ts` | `RC_IITP.IS_V7.9` Tables 29, 36–39, 43, 52 pp.50–73; explicit caller-owned source boundary. |
| `src/controls/invoice.ts` | `RC_IITP.IS_V7.9` Tables 3–88 pp.24–94; aggregate diagnostics are SDK-local. |
| `src/decimal/exact.ts` | `RC_IITP.IS_V7.9` §7 p.23 and field precision rules. |
| `src/diagnostics/{codes,control-error,errors}.ts` | `RC_TXPS.EC_V02` §2.1 p.4 and Tables 7–9 pp.18–33. |
| `src/model/state.ts` | `RC_IITP.IS_V7.9` §§5–6 pp.15–18; transition map is frozen local policy. |
| `src/model/tax-id.ts` | `RC_IITP.IS_V7.9` Table 3 p.24 plus Java `TaxIdProviderImpl`/`VerhoeffAlgorithm`; shape only because RC_DCPS acceptance evidence is absent. |
| `src/protection/crypto.ts` | Java `JwsSignatory.java` and `JweEncryptor.java`; guide pp.15, 21–22. Server trust remains unverified. |
| `src/protection/server-keys.ts` | Java `ServerInformationModel`/`KeyModel`; guide p.15. |
| `src/protection/certificate-policy.ts` | Guide certificate discussion pp.10–12; local policy is opt-in and caller-owned. |
| `src/exchange/http.ts` | Java `DefaultUrlProperties.java`/`GsbUrlProperties.java`; guide pp.4–5. |
| `src/client.ts`, `src/model/exchange.ts` | Java `RequestProviderImpl` and DTO/model classes; guide pp.15, 21–24. |
| `src/v1/{client,crypto,envelope,errors,index,models}.ts` | Java guide pp.10–24 and legacy client source; V1 live acceptance is not claimed. |
| `src/index.ts`, `src/v1/index.ts` | Public exports only; each behavior is cited at its implementation above. |

## Table coverage index

The contract suite has one pass/fail subtest for every table number:

| Tables | PDF pages | Runtime module |
| ---: | ---: | --- |
| 3–14 | 24–35 | `identity.ts` |
| 15–28 | 36–49 | `aggregates.ts` |
| 29–53 | 50–73 | `body.ts` |
| 54–62 | 74–78 | `payments.ts` |
| 63–66 | 79–81 | `gold-currency.ts` |
| 67–80 | 82–88 | `transport.ts` |
| 81–84 | 89–91 | `stock-insurance.ts` |
| 85–88 | 91–94 | `oil-article9-notes.ts` |

The implementation count is 86/86 tables, 4/4 named special patterns and
102/102 units. These are local code/test counts, not a statement that the
remote service accepted every possible value.

For the file-by-file release map, including every `src` module and its test
anchor, see [SOURCE-TRACEABILITY.md](SOURCE-TRACEABILITY.md).
