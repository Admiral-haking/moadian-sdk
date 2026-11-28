# Reviewed flows

Every protected request obtains a new nonce, signs nonce/clientId with certificate header and uses Bearer authorization [RC_TICS.IS_v1.6 §5-1 p.9–11]. Nonce GET is unauthenticated, accepts optional timeToLive 10–200, default 30 [§5-1-1 p.10].

| Operation | Request | Outcome | Evidence |
| --- | --- | --- | --- |
| Server information | GET server-information | serverTime/publicKeys | [RC_TICS.IS_v1.6 §6 p.17–18] |
| Invoice submission | Sign invoice JWS; encrypt JWE; POST invoice array | receipt, followed by inquiry | [RC_TICS.IS_v1.6 §7 p.19–33] |
| Reference inquiry | GET inquiry-by-reference-id, repeated referenceIds, optional start/end | processing result list | [RC_TICS.IS_v1.6 §8-1 p.34–35] |
| UID inquiry | GET inquiry-by-uid, repeated uidList, fiscalId, optional start/end | processing result list | [RC_TICS.IS_v1.6 §8-2 p.38] |
| Range inquiry | GET inquiry, pageNumber/pageSize/status/start/end | processing result list | [RC_TICS.IS_v1.6 §8-3 p.40] |
| Memory inquiry | GET fiscal-information?memoryId | identity/status observation | [RC_TICS.IS_v1.6 §9-1 p.42] |
| Taxpayer inquiry | GET taxpayer?economicCode | identity/status observation | [RC_TICS.IS_v1.6 §9-2 p.43] |
| Cartable inquiry | GET inquiry-invoice-status, repeated taxIds | cartable observation list | [RC_TICS.IS_v1.6 §10 p.44–45] |
| Payment registration | Explicit `registerPayment()` Java-selected POST invoice-payment; ambiguous `payment()` stops with UG-02 | method and shape conflict, guarded before ambiguous writes | [RC_TICS.IS_v1.6 §11 p.45–47] |

No buyer-reaction write API is defined here. No automatic polling, retry delay or client timeout policy is established by these flows. Omitted inquiry windows use server defaults, not client-generated dates. Range inquiry defaults to page 1/size 10, size 1–100. A complete 1-week boundary convention remains unresolved.
