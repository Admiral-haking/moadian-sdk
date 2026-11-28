# Historical completion QA checkpoint — Phases1–4

This file records the intermediate P1–P4 state. It is not a current defect
register. The independent 0.4.1 audit supersedes the historical disposition
language below. Current status, evidence limits and residuals are documented in
`docs/STATUS.md`, `docs/RESIDUAL-UNKNOWNS.md`, and `docs/VERIFICATION.md`.
Tables 3–88, all patterns and units, full orchestration, exact windows,
error-list preservation, typed payment requests, and low-level Java-compatible
`sg` validation are locally implemented and tested. The public root `sg`
serializer path remains gated. The audit still leaves
UG-01, UG-02, UG-11 and UG-12 open/partially verified because live authority
acceptance and the missing external materials are not established.

Earlier report: qa-defect-report.md. Current reported completion is deliberately
local and partially verified.

QA-C05 is resolved in 0.4.1: package.json and package-lock.json now use pinned
registry development tools, so the vendor-free source ZIP and a clean GitHub
clone install without a missing local file dependency.

- QA-C01 — Critical — src/controls/invoice.ts: identity/aggregate groups are not yet orchestrated. Existing mandatory inno/type/pattern/body assumptions need source-required reconciliation at Phase6; new standalone Table7 is source-correct about optional serial.
- QA-C02 — Critical — Tables29–88/pattern presence: remaining phases pending. Table32 membership and four arithmetic helpers do not establish full rule coverage.
- QA-C03 — Major — docs/EVIDENCE-INDEX.md: new files linked to primary evidence; exhaustive primary and all-source indexing still incomplete.
- QA-C04 — Major — runtime external authority: locally represented as a typed authority-evidence diagnostic; the SDK does not fabricate a remote validation result. Live trust/authority evidence remains within UG-11.
- QA-C05 — **Resolved in 0.4.1** — the source distribution uses pinned registry development tools and no missing `file:vendor` dependency targets.
- QA-C06 — Major — Phase7 source reconciliation: embedded unit labels already differed from PDF; type2/no-buyer and optional serial summaries were also corrected. Do not assume embedded subject-transition or terminal-status summaries prevail over source/frozen D07.
- QA-C07 — Major — error code namespaces: SDK-local TABLE_x/MU_NOT_IN_LIST cannot be falsely labelled literal RC_TXPS remote codes. Direct known taxCode is attached only where supported.
- QA-C08 — Major — original candidate catalogue/pattern presence/full formulas and primary row audit remain V-01/V-02 completion obligations.

The P1–P4 executable result recorded here was 380 tests with 99.94% line and
96.35% branch coverage. It is historical provenance, not the current release
metric and not a full-source completeness certificate.
