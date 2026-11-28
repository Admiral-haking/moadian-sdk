# Contradictions and unresolved comparisons

The comparisons below remain source/document contradictions, not unimplemented
local SDK behavior. The 0.4.1 implementation retains the locally selected
payment method/shape
against the supplied Java request provider and the PDF's POST heading, while
still avoiding inferred authority endpoints, trust anchors, or tax rules.

- C-01: SDK guide setup references 2.0.32 [JAVA-GUIDE p.4], archive filename states 2.0.33; historical inventory mentions 2.0.35. Archives are not normative. No PDF establishes equivalence or a complete SDK-release authority order.
- C-02: Invoice instruction defines 102 data fields [RC_IITP.IS_V7.9 §7 Table 2 p.19–22]; error catalogue prints 84 catalogue rows including section markers [RC_TXPS.EC_V02 §3 Table 8 p.28–32]. Field and error-field identities are not interchangeable.
- C-03: Technical inquiry contains nested content error/warning arrays [RC_TICS.IS_v1.6 §8-1 p.35–37]; error catalogue outer request envelope has timestamp/requestTraceId/errors [RC_TXPS.EC_V02 §2.1 p.4]. Complete endpoint precedence is not established.
- C-04: Payment operation table says POST [RC_TICS.IS_v1.6 §11 p.45], worked request says GET [p.46].
- C-05: Payment prose describes an object [RC_TICS.IS_v1.6 §11 p.46], while the response example has invalid object/array delimiters [p.47]. The Java result model supplies the typed response shape used by 0.4.1; live authority conflict remains UG-02.
- C-06: Signature time UTC Z is defined, offset illustration includes Z+0330 [RC_TICS.IS_v1.6 §5-1-2 p.11].
- C-07: TIMEOUT omitted from reference-inquiry list [RC_TICS.IS_v1.6 §8-1 p.35] but included in range filter [§8-3 p.40].
- C-08: Payment input table uses taxid [RC_TICS.IS_v1.6 §11 p.45]; example uses taxId [p.46]. The supplied Java `RegisterPaymentRequestDto` and SDK request body use `taxId`; this is the selected typed wire contract.
- C-09: Optional incorrect values produce warnings, but data-format rules apply to all presence categories [RC_IITP.IS_V7.9 §7 p.23]. No universal local rejection policy can substitute for the individual controls.
- C-10: Guide-only hs/vatpid/vatbid versus absence in invoice Table 2 [JAVA-GUIDE p.10–11]; [RC_IITP.IS_V7.9 §7 Table 2 p.19–22].

The supplied connection cover is v1.6, 48 pages, شهریور ۱۴۰۴; no earlier-version discrepancy applies. The uploaded filename's 1405 is not used as its cover date. The separate old v1.4 mirror is historical only.

## C-11 — embedded unit labels versus supplied unit PDF

The completion prompt's unit labels include mistranscriptions. The PDF's rows are authoritative under D-01: 1689 ثوب (not نوب), 1680 طغرا (not ظرف), 1679 فوت مربع (not قوطی مربع), 1650 ساشه (not شانه), 1652 شعله (not شمعه), 1678 قیراط (not فیراط), 16130 مگا یونیت (not مگا بایت), among others. All 102 codes and labels are transcribed from the supplied PDF pages 3–4; no prompt typo is silently promoted to source terminology. [RC_UMGS.ST_V1.18 p.3–4]
