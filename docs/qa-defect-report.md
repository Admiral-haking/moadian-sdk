# Historical QA defect report

This is the P1–P4 checkpoint report. The findings below are retained for audit
traceability and do not describe the 0.4.1 source. The current audit result is
local implementation completeness with four external residuals still open or
partially verified: UG-01, UG-02, UG-11 and UG-12. Use `docs/STATUS.md`,
`docs/RESIDUAL-UNKNOWNS.md` and `docs/VERIFICATION.md` for current evidence.
The historical dispositions below are preserved and are not live-acceptance
claims.

| Historical finding | 0.4.1 audit disposition |
| --- | --- |
| QA-01/02/04/05 | Resolved for the local 86-table implementation and tests; external acceptance remains outside scope. |
| QA-03 | Resolved for the shipped TypeScript source through the evidence and source-traceability maps; absent source PDFs remain explicitly unverified. |
| QA-06 | Resolved locally: outer errors preserve the bounded error-code list. |
| QA-07 | Low-level Java `{sgid, sgt}` entries are validated; the public root invoice/serializer path remains deliberately gated as UG-12 until authority-side compound-shape acceptance is evidenced. |
| QA-08 | Resolved for the frozen local state map; no remote lifecycle mutation is inferred. |
| QA-09/10/13 | Scoped as historical source-analysis limitations; the supplied PDFs remain the normative local implementation source. |
| QA-11 | Resolved locally with exact UTC/offset and seven-day query-window validation. |
| QA-12 | Scoped: this environment verifies Node 22; Node 18/20 and live acceptance are not claimed without those runtimes/services. |

No solutions were prescribed in the original report. A passing executable check
did not close those historical documentary defects; the table above records the
current disposition.

| ID | Severity | Exact location | Finding |
| --- | --- | --- | --- |
| QA-01 | Critical | docs/DATA-CONTRACT.md introduction; src/controls/catalogue.ts | Candidate metadata is not independently audited against every primary control row. |
| QA-02 | Critical | src/controls/invoice.ts validateInvoice | Reviewed structural/ordinary checks do not cover all presence rules, reference/business/authorization checks or all special patterns. |
| QA-03 | Major | docs/EVIDENCE-INDEX.md | Page index is complete; complete verified section/table mapping is not. |
| QA-04 | Major | docs/CALCULATIONS.md | Reviewed formula subset does not enumerate every formula/control in Tables 15–88. |
| QA-05 | Major | src/diagnostics/codes.ts; tests/contract/contract.test.mjs | Identity tests do not establish every error trigger, dynamic content-code construction or recovery rule. |
| QA-06 | Major | src/exchange/http.ts request | First outer error identity only; remaining error list entries are not exposed by the error boundary. |
| QA-07 | Major | src/model/invoice.ts sg; src/controls/invoice.ts | Compound-array support is incomplete and raises local coverage validation failure; this is not documentary silence. |
| QA-08 | Major | docs/STATE-MACHINES.md | Observations are enumerated; actual transition semantics are unknown and correctly guarded. No complete terminal-state contract is established. |
| QA-09 | Major | analysis/domains/D1-identity-taxpayer-tax-memory.md §1; docs/RESIDUAL-UNKNOWNS.md UG-09 | Original D1/QKM-82–89 unavailable; rebuilt D1 is not a verbatim restoration. |
| QA-10 | Major | analysis/cross-domain-defects.md XD-02 | Historical domain dependency graph includes cycles; architectural dependency order cannot be substituted as evidence of semantic acyclicity. |
| QA-11 | Major | src/client.ts windowParams | Date.parse reduces sub-millisecond query precision and accepts more date forms than independently reviewed; exact boundary validation remains unverified. |
| QA-12 | Major | docs/VERIFICATION.md runtime section | Node 18/20/22 execution and live-server acceptance not established by installed Node 24 tests. |
| QA-13 | Major | analysis/domains D1–D10 §§3,7,13 | Historical domain outputs are compact summaries, not exhaustive independently verified rule/validation/self-test coverage. They are not normative for the current PDF-derived implementation. |

Scope/glossary/entity ownership: compact inventories exist, but exhaustive completeness remains unverified. Error and field catalogues retain distinct namespaces. No transition is synthesized. All historical OQ/QKM identifiers remain in preserved source registers; their meanings have not been independently re-derived as part of the current contract. Contradictions C-01–C-10 and residual UG/V entries remain explicit. No SDK implementation was used as normative behavior.
