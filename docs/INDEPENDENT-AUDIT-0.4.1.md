# Independent audit — 0.4.1

## Scope

The audit re-read the P4 carry-forward/status documents, inspected the TypeScript
source and generated output, compared protocol-sensitive paths with the supplied
Java SDK 2.0.33, and exercised unit, contract, integration, property-style,
negative, boundary, differential, mutation and package-install checks.

Frozen P1–P4 implementations were not reimplemented. Additive changes were
limited to the validation call sites, public shape guards, security boundary
checks, evidence documents and tests required to verify them.

## Findings

| Area | Result |
| --- | --- |
| Tables | 86/86 tables have a validator and a contract pass/fail case. |
| Patterns | Gold, currency, oil and export: 4/4. |
| Units | 102/102 source-listed measurement units. |
| Orchestration | Tables run in source order under explicit full-validation context; field diagnostics are collected. |
| JWS/JWE | Java protected headers, UTC-second `sigT`, RSA matching, RSA-OAEP-256/A256GCM and compact-shape guards are tested. |
| State/key selection | Invalid state transitions and purpose-one key ambiguity are typed failures. |
| External evidence | Missing Table 3 authority evidence is UG-01; missing product-bank/customs/VAT/cartable/trust evidence fails closed as UG-11; supplied false values remain local control diagnostics. |
| Release hygiene | The npm package allowlist excludes PDFs, extracted text, analysis, tests, vendor archives and credentials; the source ZIP intentionally retains tests for reproducible verification. |

## Residual findings

Only UG-01, UG-02, UG-11 and UG-12 remain open/partially verified. The local
implementation is not presented as proof of live service acceptance. See
[RESIDUAL-UNKNOWNS.md](RESIDUAL-UNKNOWNS.md) and
[REMAINING-BLOCKERS.md](REMAINING-BLOCKERS.md).

## Evidence boundaries

The current checkout does not contain `docs/extracted/` or raw PDFs. The audit
used only the operator-supplied corpus outside this release tree; no PDF was
downloaded or packaged. `RC_TICS.IS_v1.6.pdf` is available there and was read
for the authentication/payment anchors; RC_DCPS acceptance material remains
absent. Claims depending on RC_DCPS are marked unverified rather than
inferred. The supplied Java source and guide are used only for behavior
directly visible there. [EVIDENCE-INDEX.md](EVIDENCE-INDEX.md)
