# Error evidence

[RC_TXPS.EC_V02 §2.1 p.4]: outer timestamp/requestTraceId/errors, each error code/message. Preserve code strings, original layers, and all duplicate-code contexts. Tables 1–6 contain authentication/submission/inquiry/new-transfer/legacy errors; Table 7 describes content-code construction; Table 8 maps field numbers; Table 9 gives common content errors.

The supplied error transcription remains unchanged in analysis/km-05b-error.md and the shipped catalogue preserves known identities without guessing recovery or retry policy. Local failures have SDK categories distinct from server code strings. Tables 3–88 control diagnostics are SDK-local and carry field paths; they are not fabricated remote error codes.
