# Historical completion progress — Phases 1–4 checkpoint

This document is retained as an audit trail. It is not the current status: the
0.3.1 checkpoint was superseded by the 0.4.1 audit release. The current result
is 669 passing tests, 100.00% line/function and 99.95% branch coverage. See
`docs/STATUS.md` and `docs/VERIFICATION.md` for current evidence. The historical
P1–P4 counts below are retained only as provenance.

This is an intermediate continuation checkpoint, not the requested final 0.2.0 release. Context pressure is the sole stopping reason; every required PDF is present. No BLOCKED.md is written.

## Implemented this turn

1. Unit reference: 102/102 PDF rows, immutable exact-string map, runtime validator, exhaustive row tests. PDF labels override embedded transcription mistakes.
2. Four special arithmetic branches: gold, currency, oil and export. Standalone arithmetic and line checks are wired into existing validateInvoice; pattern applicability/presence/external checks remain for table orchestration.
3. Tables3–14: dedicated functions and ordered identity group; authoritative reference/context checks are explicit. Buyer optionality, optional serial and actual non-contiguous pattern/type matrix match the PDF. Systemic zero-rate eligibility conditions are observations, not fabricated rejection.
4. Tables15–28: dedicated exact sum and settlement functions plus ordered group. These validate present/applicable fields; complete Table1 presence/application orchestration is pending Phase6. They are not yet wired into the default validateInvoice path.

## Exact coverage wording

- Tests: 380 passing, 0 failed (124 baseline plus 256 new).
- ESM implementation coverage: 99.94% lines, 96.35% branches; unchanged 90/90 threshold passes.
- Dedicated numbered table functions: 26/86 (Tables3–28). This count does NOT mean all 26 are fully orchestrated or all 86 are implemented. Table32 unit membership is also integrated; its stock-exchange eligibility condition awaits Phase5.
- Special arithmetic branch coverage: 4/4. Full special-pattern compliance remains pending.
- Unit map: 102/102.
- Package version remains 0.1.0 until release Phase8. No final 0.2.0 tarball has been issued.

## Frozen-core preservation

Unchanged original source files:
- `src/client.ts`
- `src/controls/catalogue.ts`
- `src/decimal/exact.ts`
- `src/diagnostics/codes.ts`
- `src/diagnostics/errors.ts`
- `src/exchange/http.ts`
- `src/model/exchange.ts`
- `src/model/invoice.ts`
- `src/protection/crypto.ts`

Only original src/controls/invoice.ts and src/index.ts changed, additively, to connect/export new capabilities. Existing 124 test files remain unchanged. catalogue.ts remains the existing 102-field metadata catalogue; it was not replaced by a fabricated 86-table list.

## Independent per-file test totals

- `tests/contract/contract.test.mjs`: 107
- `tests/integration/client.test.mjs`: 9
- `tests/unit/core.test.mjs`: 8
- `tests/unit/patterns.test.mjs`: 28
- `tests/unit/tables-aggregates.test.mjs`: 50
- `tests/unit/tables-identity.test.mjs`: 65
- `tests/unit/units.test.mjs`: 113

## Important source corrections

- [RC_UMGS.ST_V1.18 p.3–4]: preserve labels ثوب/ساشه/طغرا/فوت مربع/مگا یونیت etc; do not copy prompt mistranscriptions.
- [RC_IITP.IS_V7.9 Table6 p.28]: type2 buyer fields are optional, not forbidden.
- [Table7 p.29]: inno is optional. Existing legacy root/type requirements still need minimal reconciliation at integration; new table function honors source optionality.
- [Table9 p.31]: type1 pattern set is 1,2,3,4,5,6,7,8,9,11,13,14; type2 is 1,3,9,13.
- [Table10 p.32]: return-subject exclusion concerns patterns7,8,11; foreign currency2 is not stock exchange11.
- [Table10 p.32]: cancellation type/pattern and referenced buyer fields are outside pattern. Do not invent illegal-presence rejection; preserve format rules and apply business rules to effective reference context.
- [Tables12–13 p.36–37]: systemic-zero-rate eligibility need not equal invoice validity; onNotice reports mismatched/unconfirmed conditions.
- [Table20 p.41–42]: export uses torv + tvam + todam; ordinary uses sum(tsstam).
- [Tables25–26 p.46–47]: mixed cap/insp subtract total VAT and other charges; both positive and below tbill.

## Remaining ordered work

Phase5 Tables29–53 -> Phase6 Tables54–88 plus full applicability/orchestration -> Phase7 verified source reference relations/server-key selection/sandbox -> Phase8 index, residuals, QA, full checks and version0.2.0 artifacts. See CARRY-FORWARD.md for precise next actions and audit caveats.
