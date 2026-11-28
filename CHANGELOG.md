# Changelog

## 0.4.1 — 2026-11-28

Independent audit and simulation-only release follow-up. Added deterministic
property checks, three-target mutation smoke tests, malformed-envelope guards,
Java-compatible compact JWS/JWE boundary tests, honest evidence indexing and
release/blocker reports. Completed the Table 29–88 audit with fail-closed
authority checks for export service classification, ISO-4217 membership,
VAT-rate membership and petroleum VAT-base applicability, plus the documented
export and oil arithmetic boundaries. The package remains local-contract
complete for Tables 3–88, 4/4 patterns and 102/102 units, verified by 669
tests. Corrected Table 62 so the zero-payment rule applies to credit
settlement (`setm=2`) rather than cash settlement. The only remaining open
residuals are UG-01, UG-02, UG-11 and UG-12; no production invoice or payment
write was performed.

The earlier 0.4.0 “closed” wording is retained as historical changelog
provenance, not as a live-authority acceptance claim. This release records the
four boundaries as open/partially verified until the missing authority and
certificate evidence is supplied.

## 0.4.0 — 2026-11-28

Closed the four former runtime gap boundaries using the supplied official Java
SDK and Moadian protocol evidence. Tax-ID generation now validates required
explicit inputs, V1 rejects missing tax IDs as local validation, and
`MoadianClient.payment(request)` uses the typed `POST /invoice-payment` flow.
Integrated the Java `HeaderDto.sg` / `ShippingGoodDto` array into invoice
validation and serialization. Reclassified missing caller authority evidence,
missing purpose-one server keys, and incomplete optional local certificate
policies as safe typed diagnostics; default signing continues to rely on the
service's documented server-side trust. Added focused gap-closure tests and
updated release evidence. Local verification passes 637 tests with 100% line,
branch, and function coverage.

## 0.3.1 — 2026-11-28

Completed the source-audit follow-up after the 0.3.0 snapshot. Added explicit
authority-snapshot loading and effective-date validation, certificate-chain and
CRL policy checks, exact nanosecond inquiry-window validation, full-validation
mode coverage, outer API error-code preservation, and the remaining
pattern-specific Table29/31/34/42/43/45 checks. Reconciled the `sg` schema and
tax-ID implementation documentation. The suite passes 629 tests with 100%
line, branch and function coverage. Live tax-authority invoice/payment
acceptance remains unclaimed; runtime ContractGapError boundaries are UG-01
(legacy no-input tax-ID call), UG-02 (legacy payment mutation method), UG-11
(authority/trust evidence), and UG-12 (transported-goods `sg` shape).

## 0.3.0 — 2026-11-27

Added the independent `moadian-sdk/v1` client with RSA private-key authentication,
server/fiscal/taxpayer queries, UID/reference/Jalali-range inquiries and encrypted
INVOICE.V01 submission. Live V1 authentication and fiscal reads passed.
Submission is verified offline. Expanded the suite to 590 passing tests with
100% lines, branches and functions, enforced by the coverage command.
Preserved the four explicit UG-01, UG-02, UG-11 and UG-12 boundaries.
No runtime dependencies were added.

## 0.2.0 — 2026-11-14

Completed Phases 5–8. Added control-table validators and tests for Tables 29–88, full Tables 3–88 invoice orchestration with collected field-level diagnostics, frozen subject-state transitions, purpose-one server-key selection with `keyId`, and explicit `baseUrl` configuration. Updated the evidence index and residual register; only UG-01, UG-02, UG-11, and UG-12 remain as `ContractGapError` boundaries. Published source and npm package artifacts are verified by the local release command set.

## Unreleased — completion checkpoint P1–P4

Added 102-row primary-PDF unit membership, four exact special arithmetic branches, dedicated controls for Tables3–28 and explicit external-context/eligibility observations. Total380 tests pass;90/90 coverage gate passes. Full orchestration, remaining table phases and the0.2.0 release are pending; this is not a production-complete release.

## 0.1.0 — Unreleased

Initial reviewed protocol implementation. Completeness and production-readiness depend on docs/STATUS.md and unresolved coverage V-01.
