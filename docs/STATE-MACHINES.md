# State observations and local invoice-subject transitions

Invoice subject transitions are the local state machine exposed by `transitionState()`:

| Current | Allowed next subject |
| --- | --- |
| MAIN | CORRECTIVE |
| CORRECTIVE | CANCELLATION, RETURN |
| CANCELLATION | none |
| RETURN | none |

Any other edge raises `STATE_INVALID_TRANSITION`. This map governs local subject requests only; server processing statuses and cartable statuses below remain observations and are never synthesized into lifecycle transitions. [RC_IITP.IS_V7.9 §§5–6 pp.15–18; RC_TICS.IS_v1.6 §8-1 p.35]

[RC_TICS.IS_v1.6 §8-1 p.35]: processing results SUCCESS, FAILED, IN_PROGRESS, NOT_FOUND. TIMEOUT is additionally present in the range filter [§8-3 p.40].

[RC_TICS.IS_v1.6 §10 p.44]: cartable REJECTED, APPROVED, SYSTEMIC_APPROVED, IMPOSSIBLE_REACTION, AWAITING_REACTION, NO_NEED_REACTION, CANCELED; Article 6 EXCEEDED/NOT_EXCEEDED; lookup NOT_FOUND/ACCESS_DENIED.

[RC_TICS.IS_v1.6 §9-2 p.43]: taxpayer NOT_ALLOCATED, ACTIVE, DEACTIVATED, TEMPORARY_UNAUTHORIZE, PERMANENT_UNAUTHORIZE, ARTICLE_2_SUBJECT.

[RC_TICS.IS_v1.6 §11 p.46]: payment request SUCCESS/FAILED.

For every state above, transition triggers and a complete terminal-state contract are FROZEN-UNKNOWN. The SDK may return observed states; it must not synthesize a state transition, poll automatically or translate TIMEOUT into FAILED. Nonce one-use and expiry are documented [§5-1 p.9–10]; race/expiry-boundary details are not.
