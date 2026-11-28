# Identifiers

| Name | Format, scope, producer, lifetime | Evidence |
| --- | --- | --- |
| taxid | 22 characters, components 6+5+10+1; generated for each invoice; algorithm delegated to missing format document | [RC_IITP.IS_V7.9 §8-1 Table 3 p.24] |
| fiscalId | Tax-memory identity, 6 uppercase letters/digits according to error 4148; used in packets and inquiry | [RC_TXPS.EC_V02 Table 1 p.8]; [RC_TICS.IS_v1.6 §7-1 p.32] |
| economicCode | Economic-file lookup identifier; complete allocation/lifetime not specified | [RC_TICS.IS_v1.6 §9-2 p.43] |
| nationalId | File-owner identity returned by taxpayer/memory inquiry; complete allocation/lifetime not specified | [RC_TICS.IS_v1.6 §9 p.42–43] |
| clientId | Tax-memory identity for taxpayer, entrusted-provider identity for provider | [RC_TICS.IS_v1.6 §5-1-2 p.11] |
| requestTraceId | UUID assigned by caller; unique within a submission; repeated per-memory ids make uid inquiry ambiguous | [RC_TICS.IS_v1.6 §7-1 p.32–33] |
| uid | Echo of submitted requestTraceId | [RC_TICS.IS_v1.6 §7-1 p.32] |
| referenceNumber | Server submission tracking identifier; cross-environment scope/lifetime not specified | [RC_TICS.IS_v1.6 §7-1 p.32] |
| inno | 10-character hexadecimal fiscal serial; generation/allocation governance not specified here | [RC_IITP.IS_V7.9 §8-5 Table 7 p.29] |
| irtaxid | 22-character reference invoice identifier; subject-specific applicability | [RC_IITP.IS_V7.9 §8-6 Table 8 p.30] |

Never invent check digits, date epoch conversion or allocation policy from the component lengths.
