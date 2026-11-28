# Calculation contract

All arithmetic follows field-specific decimal truncation [RC_IITP.IS_V7.9 §7 p.23]. Local decimal calculations use scaled integers as an engineering representation; numeric strings accepted by local helpers must be serialized as JSON numbers for numeric wire fields.

| Relation | Condition | Output precision | Evidence |
| --- | --- | --- | --- |
| prdis = am × fee | Ordinary line; special patterns have additional rules | 0 decimals | [RC_IITP.IS_V7.9 §8-38 Table 40 p.58] |
| adis = prdis − dis | Ordinary line | 0 decimals | [RC_IITP.IS_V7.9 §8-40 Table 42 p.60] |
| adis = prdis + tcpbs − dis | Gold pattern | 0 decimals | [RC_IITP.IS_V7.9 §8-40 Table 42 p.60] |
| vam = adis × vra / 100 | Ordinary VAT calculation | 0 decimals | [RC_IITP.IS_V7.9 §8-42 Table 44 p.62] |
| vam = tcpbs × 10 / 100 + prdis × vra / 100 | Gold pattern; intermediate truncation sequence requires care | 0 decimals | [RC_IITP.IS_V7.9 §8-42 Table 44 p.62] |
| vam = sovat × vra / 100 | Currency-sale pattern | 0 decimals | [RC_IITP.IS_V7.9 §8-42 Table 44 p.62] |
| cop = tsstam × cap / tadis | Multiplication before division | 0 decimals; denominator-zero behavior unknown | [RC_IITP.IS_V7.9 §8-48 Table 50 p.70] |
| vop = vam × cap / tadis | Multiplication before division | 0 decimals; denominator-zero behavior unknown | [RC_IITP.IS_V7.9 §8-49 Table 51 p.71] |
| tprdis = sum(prdis); tdis = sum(dis) | Field present under pattern | 0 decimals | [RC_IITP.IS_V7.9 §8-13 Table 15 p.39]; [§8-14 Table 16 p.39] |

These formulas are implemented alongside the complete Tables 15–88 control catalogue. Currency/rate and other authority facts are caller-supplied where the source requires them; absent facts produce typed authority-evidence diagnostics. Calendar/timezone handling for day-valued fields follows the explicit local field checks and does not claim an external authority conversion.

## Completion Phase 2 — special branches

Added exact gold, currency, oil and export calculations under src/controls/patterns, each with independent positive/negative relation tests. Gold adds both exact numerators before one final /100 truncation [Table44 p.62]. Currency accepts audited sovat and validates bounds; it does not invent netting operands [Table66 p.81]. Oil requires a choice between authoritative per-unit fixed amount and ordinary rate [Table44 p.63]. Export calculates fee ratio, zero VAT and explicitly applicable other-tax/fund rates against the rial base [Tables20/34/43–45 p.41–65]. Test transaction amounts are synthetic vectors of the printed formulas, not falsely attributed worked examples.

Applicability, mandatory presence and external evidence checks remain for the ordered table phases; standalone arithmetic is not a claim that those controls have already been implemented.
