# Evidence — supplied authoritative corpus register

This is the register for the operator-supplied corpus used during the audit.
The current checkout does not contain `docs/extracted/` or the raw PDFs; the
files were available outside the release tree under
`/home/alikheiri/tax_SDK/doc`. No network retrieval or copy into the package
was performed. Hashes identify the supplied bytes; the authority boundary is
the user-designated corpus. Text layers exist; no OCR was used. Raw
documents/extractions are excluded from the npm tarball. RC_TICS is available
in that external corpus; RC_DCPS acceptance material is not.

## RC_IITP.IS_V7.9
- Uploaded filename: `RC_IITP_IS_V7_9_2.pdf`
- SHA-256: `fb333770cddafd92d4ed3a5db0a21c1b0c47305431598f297f70fe5dd4c416be`
- Pages: 116
- Logical extract label (not present in this checkout): `extracted/RC_IITP.IS_V7.9.txt`
- Cover text:
```text
‫م رات ظام پایا ی و ی و ساما ودیان‬

‫ﺷﻨﺎﺳﻪ ﺳﻨﺪ‪:‬‬

‫‪RC_IITP.IS _V7.9‬‬

‫تير مﺎه ﺳﺎل ‪١٤٠٥‬‬
```

## RC_TICS.IS_v1.6
- Uploaded filename: `ازدیبهشت ماه 1405.pdf`
- SHA-256: `a4995c5a1f8766338a3816d28fd87bd3488dce6f91514557d304fe17d7eb595e`
- Pages: 48
- Logical extract label (not present in this checkout): `extracted/RC_TICS.IS_v1.6.txt`
- Cover text:
```text
‫دفتر توسعه خوداظهاری و تمکین داوطلبانه‬
‫سند‬
‫«دستورالعمل فنی اتصال به سامانه مودیان»‬

‫شناسه سند‪:‬‬
‫‪RC_TICS.IS_v1.6‬‬
‫شهریور ‪۱۴۰۴‬‬
```

## RC_UMGS.ST_V1.18
- Uploaded filename: `RC_UMGS_ST_V1_18.pdf`
- SHA-256: `f02700c754cc9a315ad5254645dd19a9eacd81b01345db6d61723e89f23b8665`
- Pages: 4
- Logical extract label (not present in this checkout): `extracted/RC_UMGS.ST_V1.18.txt`
- Cover text:
```text
‫ن‬
‫ت‬
‫ظی‬
‫مق‬
‫ه‬
‫م‬
‫ا‬
‫ف‬
‫مرکز م رر ت‪ ،‬نظام پایاهن اهی رواگش ی وساماهن ودیان‬
‫« واحداهی اندا زهگیری کاال‪/‬خدمت»‬
‫شناسه سند‪RC_UMGS.ST_V1.18 :‬‬

‫اردیبهشت ‪1404‬‬
```

## RC_TXPS.EC_V02
- Uploaded filename: `اسفند.pdf`
- SHA-256: `a9871275a21069e405e103cea0c80585ed44e43fbf7b9da954214e03b4999b84`
- Pages: 33
- Logical extract label (not present in this checkout): `extracted/RC_TXPS.EC_V02.txt`
- Cover text:
```text
‫ن‬
‫ت‬
‫ظی‬
‫مق‬
‫ه‬
‫م‬
‫ا‬
‫مرکز م رر ت‪ ،‬نظام پایاهن اهی فرواگش ی وساماهن ودیان‬
‫« کد خط اهی ساماهن مودیان»‬
‫شناسه سند‪RC_TXPS.EC_V02 :‬‬

‫اسفند ‪1402‬‬
```

## JAVA-GUIDE
- Uploaded filename: `راهنمای کاربری SDK اتصال به زیرسامانه_ی جمع_آوری java_7.pdf`
- SHA-256: `d83622ecd1e5f7bf4322e3106fe389e8ef76699090f8a3959e3c6a36de25f10b`
- Pages: 28
- Logical extract label (not present in this checkout): `extracted/JAVA-GUIDE.txt`
- Cover text:
```text
‫دفتر توسعه خوداظهاری و تمکین داوطلبانه‬
‫سند‬

‫«راهنمای اتصال به سامانه مودیان از طریق ‪ SDK‬جاوا همراه با‬
‫گواهی امضاء»‬

‫فروردین ‪۱۴۰5‬‬
```

## Inventory only: attachments-omaggghv.zip
- Entries: 7
- SHA-256: `d645c0c8994faa4ae7f4defadd765711080ae16f141bb2211c7e117c5d57313e`
- No entry content used for behavioral rules.

## Inventory only: tax-collect-data-sdk-java-tax-collect-data-sdk-2.0.33.zip
- Entries: 130
- SHA-256: `533483dd85db86007f318d75d667c2a107e258f5c130fab4b8cf90d6d6c3cb3b`
- No entry content used for behavioral rules.

## Supported requirement groups

- RC_IITP.IS_V7.9: invoice meaning, fields, presence, arithmetic and controls.
- RC_TICS.IS_v1.6: authentication, protection, submission, inquiry, taxpayer/memory/cartable/payment resources.
- RC_UMGS.ST_V1.18: measurement-unit codes.
- RC_TXPS.EC_V02: outer/nested error representations, catalogue/code construction.
- JAVA-GUIDE: supplementary guide, with version/field tensions retained.

All source URLs are `uploaded`. No request was made to an external server in this resumed implementation. Earlier downloaded mirrors are historical and do not override the supplied corpus.

All five supplied cover pages were also rendered with pdftoppm and visually inspected. The printed identifiers and dates agree with this register; the connection filename date does not override the printed شهریور ۱۴۰۴ cover.
