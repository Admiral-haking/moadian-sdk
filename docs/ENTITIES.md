# Entities and ownership

| Entity | Producer | Consumer | Identifier and evidence |
| --- | --- | --- | --- |
| Nonce | Collection server | Signing caller | nonce; [RC_TICS.IS_v1.6 §5-1-1 p.10] |
| Identity assertion | Caller | Collection server | clientId and nonce; [RC_TICS.IS_v1.6 §5-1-2 p.11] |
| Certificate | Certificate issuer | Caller and server | x5c; [RC_TICS.IS_v1.6 §5-1-2 p.11] |
| Invoice | Taxpayer issuer | Collection service | taxid; [RC_IITP.IS_V7.9 §8-1 Table 3 p.24] |
| Packet | Caller | Collection service | fiscalId/requestTraceId; [RC_TICS.IS_v1.6 §7-1 p.32] |
| Submission receipt | Collection service | Caller | uid/referenceNumber; [RC_TICS.IS_v1.6 §7-1 p.32] |
| Processing result | Collection service | Caller | referenceNumber/uid/fiscalId; [RC_TICS.IS_v1.6 §8-1 p.35] |
| Taxpayer observation | Collection service | Caller | nationalId/economicCode lookup; [RC_TICS.IS_v1.6 §9-2 p.43] |
| Memory observation | Collection service | Caller | memoryId lookup; [RC_TICS.IS_v1.6 §9-1 p.42] |
| Cartable observation | Collection service | Caller | taxId; [RC_TICS.IS_v1.6 §10 p.44] |
| Payment request/result | Caller/server | Server/caller | taxid versus taxId unresolved; [RC_TICS.IS_v1.6 §11 p.45–47] |

Invoice type, pattern, subject, line, payment details and reference relationships are specified by the invoice instruction, not by receipt status. Their complete control catalogue remains in DATA-CONTRACT.md and the supplied PDF.
