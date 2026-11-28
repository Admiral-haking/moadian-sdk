# Error handling

Catch MoadianError for SDK diagnostics. ContractGapError.gap links directly to RESIDUAL-UNKNOWNS.md. Local ValidationError codes are local categories, not fabricated tax-server error codes. UnknownError preserves an unrecognized remote identity without a guessed message/recovery [Contract C-7].

The SDK never logs secrets or signed payloads. Do not log your config, credentials or raw protected packets. Outer request failures and nested invoice processing errors remain distinct; the latter are returned by inquiry. Invoice table validation invokes every applicable check and reports all independent local field errors in `ValidationError.fieldErrors` or `ContractGapError.fieldErrors`. Missing caller authority evidence is reported as `ContractGapError` with `AUTHORITY_EVIDENCE_REQUIRED` and UG-01/UG-11; incomplete trust-anchor or revocation evidence is UG-11. `header.sg` low-level shape errors remain nested Table 78–80 diagnostics, while the public root path reports UG-12 until authority-side compound-shape evidence is available.

No automatic retry is implemented. A network failure may leave the submission outcome unknown. Use the documented inquiry identities for investigation; do not infer that the server rejected or did not receive a request. Explicit timeout/retry options are rejected locally rather than assigned a guessed policy [RC_TXPS.EC_V02 §2.1 p.4; Contract C-5,C-7].

The named explicit code catalogue and contextual messages are exported as errorCatalogue. Each row retains its evidence citation and duplicate-code contexts. Common content codes are included; dynamically constructed Table 7 combinations and illustrative-only codes are not claimed to be an exhaustive finite enum. Per-row recovery must remain source-bound.
