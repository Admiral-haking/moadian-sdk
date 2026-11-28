# Invoice data contract

Primary catalogue: [RC_IITP.IS_V7.9 §7 Table 2 p.19] through p.22. Every identifier below was checked against the supplied PDF Table 2. Metadata retained below is a candidate transcription from the supplied frozen field catalogue; a complete independent control-row audit remains outstanding (V-01). It is not evidence of complete local validation.

## taxid

- meaning: شماره منحصر به فرد مالیاتی — unique tax number.
- location: Header (سرآمد).
- format: String, length 22 characters.
- presence: Mandatory.
- condition: The source labels the field mandatory for the invoice.
- dependencies: The identifier has the structure governed by the tax-identifier format referenced from Table 3; it must be unique and nonrepeating.
- citation: I, §7/Table 2, p. 19; I, §8-1/Table 3, p. 24.

## indatim

- meaning: تاریخ و زمان صدور صورتحساب (میالدی) — invoice issue date and time, Gregorian.
- location: Header (سرآمد).
- format: Numeric, maximum 13 integer digits and 0 decimal digits; Unix time with millisecond precision.
- presence: Mandatory.
- condition: The source requires it for each issued invoice.
- dependencies: It must not be later than the current time, must agree with the date component of taxid, and is ordered against reference, customs, waybill and exchange-announcement dates under the applicable patterns.
- citation: I, §7/Table 2, p. 19; I, §8-2/Table 4, pp. 25–26.

## indati2m

- meaning: تاریخ و زمان ثبت صورتحساب (میالدی) — invoice registration date and time, Gregorian.
- location: Header (سرآمد).
- format: Numeric, maximum 13 integer digits and 0 decimal digits; Unix time with millisecond precision.
- presence: Conditional-mandatory.
- condition: Mandatory when the elapsed time from invoice issuance to submission exceeds the permitted period for the Article 9 submission case; out-of-pattern when that elapsed time is within the permitted period.
- dependencies: It must not be later than the current time, must be at least indatim for the stated invoice subjects, and is ordered against the reference registration time when both invoices are Article 9 invoices.
- citation: I, §7/Table 2, p. 19; I, §8-3/Table 5, pp. 27–28.

## inty

- meaning: نوع صورتحساب — invoice type.
- location: Header (سرآمد).
- format: Numeric, length 1 digit.
- presence: Mandatory.
- condition: The source requires the field for the invoice.
- dependencies: The documented values identify electronic invoice type one, type two and type three; the type affects buyer-information requirements and the treatment of the total in the type-two case.
- citation: I, §7/Table 2, p. 19; I, §8-4/Table 6, p. 28.

## inno

- meaning: سریال صورتحساب داخلی حافظه مالیاتی — internal invoice serial of the tax memory.
- location: Header (سرآمد).
- format: String, length 10 characters; the control rule describes a hexadecimal serial form.
- presence: Optional.
- condition: The source labels it optional; when supplied, the serial is subject to the tax-memory sequencing and nonrepetition controls.
- dependencies: It must increase and not repeat within the tax memory and participates in the tax-identifier composition governed by the referenced format document.
- citation: I, §7/Table 2, p. 19; I, §8-5/Table 7, p. 29.

## irtaxid

- meaning: شماره منحصر به فرد مالیاتی صورتحساب مرجع — unique tax number of the reference invoice.
- location: Header (سرآمد).
- format: String, length 22 characters.
- presence: Conditional-mandatory.
- condition: Required for corrective, cancellation and return-from-sale subjects; the control table also states subject and reference conditions under which the field is not applicable.
- dependencies: The referenced tax number must identify a valid existing invoice; reference subject, time-window, tax-memory and cartable constraints apply, and a cancelled reference cannot be reused.
- citation: I, §7/Table 2, p. 19; I, §8-6/Table 8, pp. 30–31.

## inp

- meaning: الگوی صورتحساب — invoice pattern.
- location: Header (سرآمد).
- format: Numeric, maximum 2 digits.
- presence: Mandatory.
- condition: The source requires one permitted pattern value.
- dependencies: The pattern selects the permitted invoice type, business scope and pattern-specific fields, including aviation, export, transport, chain sale, commodity exchange, insurance, utility and currency-sale controls.
- citation: I, §7/Table 2, p. 19; I, §8-7/Table 9, pp. 31–32.

## ins

- meaning: موضوع صورتحساب — invoice subject.
- location: Header (سرآمد).
- format: Numeric, length 1 digit.
- presence: Mandatory.
- condition: The source requires the subject value for the invoice.
- dependencies: The documented subject values distinguish original, corrective, cancellation and return-from-sale invoices; subject restrictions govern reference use and pattern-specific behavior.
- citation: I, §7/Table 2, p. 19; I, §8-8/Table 10, pp. 32–33.

## tins

- meaning: شماره اقتصادی فروشنده — seller economic number.
- location: Header (سرآمد).
- format: Numeric string; length is 11 or 14 according to the applicable case.
- presence: Mandatory.
- condition: Required for the seller; the recorded value must correspond to the taxpayer registration information.
- dependencies: Seller registration, invoice pattern, transport role and chain-sale rules govern the accepted value.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## tob

- meaning: نوع شخص خریدار — buyer person type.
- location: Header (سرآمد).
- format: Numeric, length 1 digit.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern and required where buyer information is in scope; buyer information is not mandatory for the expressly listed type-one export, commodity-exchange, type-two and type-three cases.
- dependencies: Values identify individual, legal person, civil partnership and non-Iranian person; the value selects the required buyer identifier and postal information.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## bid

- meaning: شماره/شناسه ملی/شناسه مشارکت مدنی/کد فراگیر اتباع غیرایرانی خریدار — buyer national number, national identifier, civil-partnership identifier or unified code for non-Iranian persons.
- location: Header (سرآمد).
- format: Numeric string; national identifier length 11, national number length 10, civil-partnership identifier length 11, and unified code for non-Iranian persons length 12.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern and buyer person type; the type-one rules require the applicable buyer identifier with postal code for an individual or non-Iranian buyer, while legal-person and civil-partnership cases use the buyer economic number instead.
- dependencies: Buyer person type, invoice type, invoice pattern, residence/identity case and buyer postal code determine applicability.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## tinb

- meaning: شماره اقتصادی خریدار — buyer economic number.
- location: Header (سرآمد).
- format: Numeric string; length is 11 or 14 according to the applicable case.
- presence: Conditional-mandatory.
- condition: Determined by invoice type, pattern and buyer person type; it is required for the documented type-one legal-person and civil-partnership cases and for the stated credit, currency-sale, transport and chain-sale cases.
- dependencies: Buyer registration, buyer person type, pattern-specific credit eligibility, transport payer role and chain-sale participant list govern the value.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## sbc

- meaning: کد شعبه فروشنده — seller branch code.
- location: Header (سرآمد).
- format: Numeric string, length 4 digits.
- presence: Optional.
- condition: Optional in the structural table; where the taxpayer has a branch, an entered code must match electronic registration, and omission for a branch uses the main branch under the stated rule.
- dependencies: Seller branch registration and taxpayer business identity.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## bpc

- meaning: کد پستی خریدار — buyer postal code.
- location: Header (سرآمد).
- format: Numeric string, length 10 digits.
- presence: Optional in the structural table; conditional-mandatory for the type-one individual or non-Iranian buyer case when buyer identity is required.
- condition: The type-one individual/non-Iranian rule requires the applicable identifier together with the postal code; the source exempts the listed cases where buyer information is not mandatory.
- dependencies: Buyer person type, invoice type, invoice pattern and buyer identity.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## bbc

- meaning: کد شعبه خریدار — buyer branch code.
- location: Header (سرآمد).
- format: Numeric string, length 4 digits.
- presence: Optional.
- condition: The field is optional in the structural table; the buyer-information and buyer-branch context controls any use.
- dependencies: Buyer registration and buyer identity information.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## ft

- meaning: نوع پرواز — flight type.
- location: Header (سرآمد).
- format: Numeric, length 1 digit.
- presence: Conditional-mandatory.
- condition: Mandatory for the airplane-ticket invoice pattern; the permitted values distinguish domestic flight and international flight.
- dependencies: The flight type determines the passenger identity rule for domestic flights; the airplane-ticket pattern and buyer/passenger case govern related fields.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## bpn

- meaning: شماره گذرنامه خریدار — buyer passport number.
- location: Header (سرآمد).
- format: String, length 9 characters.
- presence: Optional in the structural table; conditional-mandatory in the stated non-resident foreign passenger and foreign-buyer currency-sale cases.
- condition: Required for a non-Iranian non-resident passenger under the airplane-ticket pattern, and for the specified non-Iranian currency-sale buyer without a unified code.
- dependencies: Buyer person type, residence case, invoice pattern and availability of the non-Iranian unified code.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## scln

- meaning: شماره پروانه گمرکی — customs licence number.
- location: Header (سرآمد).
- format: Numeric string, maximum 14 characters.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern, with the export/customs conditions stated in the control table.
- dependencies: Export pattern and customs declaration information.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## scc

- meaning: کد گمرک محل اظهار فروشنده — customs code of the seller's declaration location.
- location: Header (سرآمد).
- format: Numeric string, length 5 digits.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern and applicable export/customs case.
- dependencies: Export pattern and customs declaration information.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## cdcn

- meaning: شماره کوتاژ اظهارنامه گمرکی — customs declaration quota number.
- location: Header (سرآمد).
- format: String, maximum 14 characters.
- presence: Conditional-mandatory.
- condition: Optional in the export pattern; when present, it must exactly match the customs declaration quota number. It is required for the stated one-to-one matching needed for system zero-rate treatment.
- dependencies: Export invoice pattern, customs declaration and one-to-one invoice/declaration correspondence.
- citation: I, §7/Table 2, p. 19; I, §8-10/Table 12, p. 36.

## cdcd

- meaning: تاریخ کوتاژ اظهارنامه گمرکی — customs declaration quota date.
- location: Header (سرآمد).
- format: Numeric, length 5 digits; Unix date at day precision using the documented truncation method.
- presence: Conditional-mandatory.
- condition: Optional in the export pattern, but required in the stated customs-based zero-rate and tax-incentive case when those benefits are claimed.
- dependencies: It must not be later than indatim or the current date; a corrective export invoice date cannot precede the reference declaration date.
- citation: I, §7/Table 2, p. 19; I, §8-11/Table 13, p. 37.

## crn

- meaning: شماره قرارداد پیمانکاری — contracting agreement number.
- location: Header (سرآمد).
- format: Numeric string, maximum 12 characters.
- presence: Conditional-mandatory.
- condition: Mandatory for the contracting-agreement invoice pattern; the registered number must be present in the taxpayer cartable.
- dependencies: Contracting pattern and the agreement record in the taxpayer cartable.
- citation: I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35.

## billid

- meaning: شماره اشتراک/شناسه قبض بهره‌بردار — subscriber number / beneficiary bill identifier.
- location: Header (سرآمد).
- format: Numeric string, maximum 19 characters.
- presence: Conditional-mandatory.
- condition: Mandatory in the utility-bill invoice pattern and supplied by the relevant utility company.
- dependencies: The entered value must equal the value held in the taxpayer cartable.
- citation: I, §7/Table 2, p. 19; I, §8-12/Table 14, p. 38.

## tprdis

- meaning: مجموع مبلغ قبل از کسر تخفیف — total amount before discount.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern; when present it is the invoice-level sum of line amounts before discount and must be greater than zero.
- dependencies: Line-level pre-discount amounts prdis and the general truncation rule for rial values.
- citation: I, §7/Table 2, p. 19; I, §8-13/Table 15, p. 39.

## tdis

- meaning: مجموع تخفیفات — total discounts.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Optional.
- condition: It may be zero or greater than zero; when recorded it is the sum of line discount amounts.
- dependencies: Line-level discount amounts dis and the invoice's general decimal/truncation rule.
- citation: I, §7/Table 2, p. 19; I, §8-14/Table 16, pp. 39–40.

## tadis

- meaning: مجموع مبلغ پس از کسر تخفیف — total amount after discount.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern; the value may be zero or greater than zero and is the sum of line amounts after discount.
- dependencies: Line-level after-discount amounts adis and the invoice-level discount relation.
- citation: I, §7/Table 2, p. 20; I, §8-15/Table 17, p. 40.

## tvam

- meaning: مجموع مالیات بر ارزش افزوده — total value-added tax.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Mandatory.
- condition: The source labels the invoice-level VAT total mandatory; it may be zero or greater than zero under the control rule.
- dependencies: Line-level VAT amounts vam and the VAT-base and rate controls.
- citation: I, §7/Table 2, p. 20; I, §8-16/Table 18, p. 40.

## todam

- meaning: مجموع سایر مالیات، عوارض و وجوه قانونی — total of other taxes, duties and legal funds.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern and applicable other-tax, duty or legal-fund rows.
- dependencies: Line-level odam and olam amounts and the subject/rate/amount controls in Table 45.
- citation: I, §7/Table 2, p. 20; I, §8-17/Table 19, p. 41.

## tbill

- meaning: مجموع صورتحساب — invoice total.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern; the value is governed by the invoice-total calculation rules.
- dependencies: Invoice-level pre-discount, discount, after-discount, VAT, other-tax, duty, legal-fund, cash and credit amounts as applicable.
- citation: I, §7/Table 2, p. 20; I, §8-18/Table 20, pp. 41–42.

## tonw

- meaning: مجموع وزن خالص — total net weight.
- location: Header (سرآمد).
- format: Decimal; the control table specifies the permitted numeric precision for this total.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; it aggregates applicable line net weights.
- dependencies: Line-level nw values, the applicable goods pattern and the kilogram rule for net weight.
- citation: I, §7/Table 2, p. 20; I, §8-19/Table 21, p. 42.

## torv

- meaning: مجموع ارزش ریالی — total rial value.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; the total is positive where the applicable pattern requires it.
- dependencies: Line-level ssrv values and the applicable currency conversion and customs-declaration controls.
- citation: I, §7/Table 2, p. 20; I, §8-20/Table 22, p. 43.

## tocv

- meaning: مجموع ارزش ارزی — total foreign-currency value.
- location: Header (سرآمد).
- format: Decimal; maximum 14 integer digits and 4 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; the total is positive where the applicable customs or foreign-currency pattern requires it.
- dependencies: Line-level sscv values, customs declaration value and the four-decimal foreign-currency truncation rule.
- citation: I, §7/Table 2, p. 20; I, §8-21/Table 23, p. 44.

## setm

- meaning: روش تسویه — settlement method.
- location: Header (سرآمد).
- format: Numeric, length 1 digit.
- presence: Conditional-mandatory.
- condition: Determined by invoice type and pattern; the documented values are cash, credit and cash/credit.
- dependencies: The value controls whether cap and insp are required; type-two and type-three invoices use cash settlement under the stated rule.
- citation: I, §7/Table 2, p. 20; I, §8-22/Table 24, p. 45.

## cap

- meaning: مبلغ پرداختی نقدی — cash paid amount.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Mandatory when setm is cash/credit; it must be greater than zero and less than the invoice total under that condition.
- dependencies: tbill, tvam, todam, insp and the settlement method setm; the control table states the cash-amount relation.
- citation: I, §7/Table 2, p. 20; I, §8-23/Table 25, p. 46.

## insp

- meaning: مبلغ نسیه — credit amount.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Mandatory when setm is cash/credit; it must be greater than zero and less than the invoice total under that condition.
- dependencies: tbill, tvam, todam, cap and the settlement method setm; the control table states the credit-amount relation.
- citation: I, §7/Table 2, p. 20; I, §8-24/Table 26, p. 47.

## tvop

- meaning: مجموع سهم مالیات بر ارزش افزوده از پرداخت — total VAT share of payment.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern; when present it is the sum of line VAT-payment shares and may be zero or greater than zero.
- dependencies: Line-level vop values and the invoice payment structure.
- citation: I, §7/Table 2, p. 20; I, §8-25/Table 27, p. 48.

## tax17

- meaning: مالیات موضوع ماده ۱۷ — tax under Article 17.
- location: Header (سرآمد).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Optional.
- condition: The source labels it optional; if supplied it may be zero or greater than zero and cannot exceed tvam.
- dependencies: tvam is the upper bound for the Article 17 tax amount.
- citation: I, §7/Table 2, p. 20; I, §8-26/Table 28, p. 49.

## sstid

- meaning: شناسه کالا/خدمت — goods/service identifier.
- location: Body (بدنه).
- format: Numeric string, length 13 digits.
- presence: Mandatory.
- condition: Required for each goods/service line.
- dependencies: The value must match the organisation's goods/service identifier bank, the taxpayer activity information where applicable, the VAT law and the pattern-specific goods, transport, currency-sale, commodity-exchange and chain-sale restrictions.
- citation: I, §7/Table 2, p. 20; I, §8-27/Table 29, pp. 50–51.

## sstt

- meaning: شرح کالا/خدمت — goods/service description.
- location: Body (بدنه).
- format: String, maximum 400 characters.
- presence: Optional.
- condition: The source labels it optional. Its control table states that it currently has no additional rule; an additional validation rule is not specified in documentation.
- dependencies: The field is the title of the goods/service line; any further dependency is not specified in documentation.
- citation: I, §7/Table 2, p. 20; I, §8-28/Table 30, p. 51.

## am

- meaning: تعداد/مقدار — quantity/amount.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 8 decimal digits.
- presence: Mandatory.
- condition: Required for each line; it must be greater than zero. In export, it represents the quantity in the customs declaration; in airplane-ticket and waybill patterns, the source limits the value to one per line.
- dependencies: Goods/service identifier, measurement unit and commodity-exchange announcement where the pattern requires comparison.
- citation: I, §7/Table 2, p. 20; I, §8-29/Table 31, pp. 51–52.

## mu

- meaning: واحد اندازه‌گیری — measurement unit.
- location: Body (بدنه).
- format: String/numeric code, maximum 8 characters.
- presence: Optional.
- condition: The source labels it optional; when supplied it must be selected from the latest measurement-unit coding document, and commodity-exchange invoices must match the sales announcement unit for the stated benefit.
- dependencies: The latest goods/service measurement-unit document RC_UMGS.ST and, for the commodity-exchange pattern, the exchange sales announcement.
- citation: I, §7/Table 2, p. 20; I, §8-30/Table 32, p. 52; U, pp. 1–4.

## nw

- meaning: وزن خالص — net weight.
- location: Body (بدنه).
- format: Decimal; maximum 15 integer digits and 8 decimal digits; recorded in kilograms.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; it is optional for an export line whose goods/service identifier represents a service, and otherwise the applicable goods/customs rule requires a positive value.
- dependencies: Customs declaration, goods/service identifier, line quantity and the kilogram unit rule.
- citation: I, §7/Table 2, p. 20; I, §8-31/Table 33, p. 52.

## fee

- meaning: مبلغ واحد — unit amount.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 8 decimal digits.
- presence: Conditional-mandatory.
- condition: Required for rial or foreign-currency goods/service sale lines; optional in the export pattern under the documented relation to rial value and quantity.
- dependencies: am, ssrv, cfee and exr as applicable; in the waybill pattern it equals the base freight cost.
- citation: I, §7/Table 2, p. 20; I, §8-32/Table 34, pp. 53–54.

## cfee

- meaning: میزان ارز — currency amount.
- location: Body (بدنه).
- format: Decimal; maximum 14 integer digits and 4 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; outside currency-sale, the source relates it to fee divided by the exchange rate and requires a positive result.
- dependencies: fee and exr; the currency-sale pattern supplies the pattern-specific use.
- citation: I, §7/Table 2, p. 20; I, §8-33/Table 35, p. 54.

## cut

- meaning: نوع ارز — currency type.
- location: Body (بدنه).
- format: String, length 3 characters.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; currency-sale and export invoices must use the documented ISO 4217 code and export currency must match the customs declaration.
- dependencies: Currency-sale or export pattern, the ISO currency coding source and customs declaration.
- citation: I, §7/Table 2, p. 20; I, §8-34/Table 36, p. 54.

## exr

- meaning: نرخ برابری ارز با ریال/نرخ فروش ارز — exchange-rate parity with rial / currency sale rate.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 8 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in currency-sale invoices it is the sale rate for the transaction date, and in exports it must match the customs-licence rate.
- dependencies: indatim, currency type, customs declaration and the positive-rate condition.
- citation: I, §7/Table 2, p. 20; I, §8-35/Table 37, pp. 55–56.

## ssrv

- meaning: ارزش ریالی کالا — rial value of goods.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in customs-backed goods lines it must be positive and equal the rial value in the customs licence.
- dependencies: Customs quota number, customs declaration, line goods/service value and export matching.
- citation: I, §7/Table 2, p. 20; I, §8-36/Table 38, p. 56.

## sscv

- meaning: ارزش ارزی کالا — foreign-currency value of goods.
- location: Body (بدنه).
- format: Decimal; maximum 14 integer digits and 4 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in customs-backed goods lines it must be positive and match the customs declaration for export.
- dependencies: Customs licence, currency type and export declaration.
- citation: I, §7/Table 2, p. 20; I, §8-37/Table 39, p. 57.

## prdis

- meaning: مبلغ قبل از تخفیف — amount before discount.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; the source requires a positive result and defines it as the line quantity multiplied by the unit amount, with pattern-specific currency-sale and airplane-ticket relations.
- dependencies: am, fee, cfee and exr as applicable.
- citation: I, §7/Table 2, p. 20; I, §8-38/Table 40, p. 58.

## dis

- meaning: مبلغ تخفیف — discount amount.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Optional.
- condition: Optional under the structural rule; if present it is zero or greater than zero and is restricted by the applicable line and reference-invoice controls.
- dependencies: prdis, adis and the source's subject-specific no-change rules for corrective, return and cancellation invoices.
- citation: I, §7/Table 2, p. 20; I, §8-39/Table 41, pp. 58–59.

## adis

- meaning: مبلغ بعد از تخفیف — amount after discount.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; it is the positive or zero after-discount amount governed by the line discount relation.
- dependencies: prdis and dis; subject-specific comparison with the reference invoice applies where stated.
- citation: I, §7/Table 2, p. 20; I, §8-40/Table 42, p. 60.

## vra

- meaning: نرخ مالیات بر ارزش افزوده — value-added tax rate.
- location: Body (بدنه).
- format: Decimal; maximum 3 integer digits and 2 decimal digits.
- presence: Mandatory.
- condition: Required for each applicable goods/service line; in the documented export, commodity-exchange and chain-sale patterns the rate is zero, while the specified petroleum case is out-of-pattern.
- dependencies: sstid, VAT law, special-goods law, pollution rate, taxpayer call-up status and subject/reference consistency.
- citation: I, §7/Table 2, p. 20; I, §8-41/Table 43, pp. 61–62.

## vam

- meaning: مبلغ مالیات بر ارزش افزوده — value-added tax amount.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Mandatory.
- condition: Required for each applicable line; it may be zero or greater than zero, with distinct calculation conditions for ordinary, gold, currency-sale and petroleum patterns.
- dependencies: adis, vra, tcpbs, sovat, vba and am as applicable to the pattern.
- citation: I, §7/Table 2, p. 20; I, §8-42/Table 44, pp. 62–63.

## odt

- meaning: موضوع سایر مالیات و عوارض — subject of other taxes and duties.
- location: Body (بدنه).
- format: String, maximum 255 characters.
- presence: Optional.
- condition: Optional when the applicable goods/service is subject to the other-tax and duty structure; not required when the goods/service is not legally subject to VAT under the stated rule.
- dependencies: sstid and the related odr and odam values.
- citation: I, §7/Table 2, p. 20; I, §8-43/Table 45, pp. 63–65.

## odr

- meaning: نرخ سایر مالیات و عوارض — rate of other taxes and duties.
- location: Body (بدنه).
- format: Decimal; maximum 3 integer digits and 2 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by the goods/service identifier under applicable law; the source permits a rate-driven calculation or a fixed amount where no rate is determined.
- dependencies: sstid, odt, odam and adis.
- citation: I, §7/Table 2, p. 20; I, §8-43/Table 45, pp. 63–65.

## odam

- meaning: مبلغ سایر مالیات و عوارض — amount of other taxes and duties.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern and the goods/service identifier; the field is not required when the goods/service is not subject to the relevant legal charge.
- dependencies: odt, odr, adis and the goods/service-specific rate or fixed-amount rule.
- citation: I, §7/Table 2, p. 20; I, §8-43/Table 45, pp. 63–65.

## olt

- meaning: موضوع سایر وجوه قانونی — subject of other legal funds.
- location: Body (بدنه).
- format: String, maximum 255 characters.
- presence: Optional.
- condition: Optional when the applicable goods/service is subject to the legal-fund structure; not required where the source's non-subject condition applies.
- dependencies: sstid and the related olr and olam values.
- citation: I, §7/Table 2, p. 20; I, §8-43/Table 45, pp. 63–65.

## olr

- meaning: نرخ سایر وجوه قانونی — rate of other legal funds.
- location: Body (بدنه).
- format: Decimal; maximum 3 integer digits and 2 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by the goods/service identifier and applicable law; the source permits a rate-driven calculation or fixed amount where no rate is determined.
- dependencies: sstid, olt, olam and adis.
- citation: I, §7/Table 2, p. 21; I, §8-43/Table 45, pp. 63–65.

## olam

- meaning: مبلغ سایر وجوه قانونی — amount of other legal funds.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern and the goods/service identifier; not required when the goods/service is outside the applicable legal charge.
- dependencies: olt, olr, adis and the goods/service-specific rate or fixed-amount rule.
- citation: I, §7/Table 2, p. 21; I, §8-43/Table 45, pp. 63–65.

## consfee

- meaning: اجرت ساخت — construction fee.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Applicable to the gold, jewellery and platinum invoice pattern; outside that pattern the field is not applicable under the pattern controls.
- dependencies: Gold-pattern line amount and the total of construction fee, commission and seller profit.
- citation: I, §7/Table 2, p. 21; I, §8-44/Table 46, p. 66.

## spro

- meaning: سود فروشنده — seller profit.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Applicable to the gold, jewellery and platinum invoice pattern; outside that pattern the field is not applicable under the pattern controls.
- dependencies: Gold-pattern line amount and the total of construction fee, commission and seller profit.
- citation: I, §7/Table 2, p. 21; I, §8-45/Table 47, p. 67.

## bros

- meaning: حق‌العمل — commission.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Applicable when the invoice pattern and activity represent commission; outside the applicable commission case the field is not applicable.
- dependencies: Commission activity, line amount and the total of construction fee, commission and seller profit.
- citation: I, §7/Table 2, p. 21; I, §8-46/Table 48, p. 68.

## tcpbs

- meaning: جمع کل اجرت، حق‌العمل و سود — total construction fee, commission and profit.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Applicable to the gold, jewellery and platinum pattern where the component fields are in scope.
- dependencies: consfee, bros and spro; the control table defines the total relationship.
- citation: I, §7/Table 2, p. 21; I, §8-47/Table 49, p. 69.

## cop

- meaning: سهم نقدی از پرداخت — cash share of payment.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Applicable when line-level payment allocation is in scope; the value is governed by the cash-payment and settlement conditions.
- dependencies: Line amount, cash paid amount cap and the applicable payment-share rules.
- citation: I, §7/Table 2, p. 21; I, §8-48/Table 50, p. 70.

## vop

- meaning: سهم مالیات بر ارزش افزوده از پرداخت — VAT share of payment.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Applicable when line-level payment allocation is in scope; the value is governed by the VAT payment-share relation.
- dependencies: Line VAT amount, tvop and the applicable payment and settlement conditions.
- citation: I, §7/Table 2, p. 21; I, §8-49/Table 51, p. 71.

## bsrn

- meaning: شماره قرارداد معامله از طریق شخص ثالث — third-party transaction contract number.
- location: Body (بدنه).
- format: Numeric string, maximum 12 characters.
- presence: Conditional-mandatory.
- condition: Applicable where the transaction is made through a third party under the relevant invoice pattern.
- dependencies: Third-party transaction context and the related invoice pattern.
- citation: I, §7/Table 2, p. 21; I, §8-50/Table 52, p. 72.

## tsstam

- meaning: مبلغ کل کالا/خدمت — total goods/service amount.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern; when applicable it aggregates the goods/service line amount under the stated line-total rule.
- dependencies: Line-level prdis, dis, adis and the applicable pattern-specific calculation.
- citation: I, §7/Table 2, p. 21; I, §8-51/Table 53, p. 73.

## iinn

- meaning: شماره سوئیچ پرداخت — payment switch number.
- location: Payments (اطلاعات پرداخت).
- format: Numeric string, length 9 digits.
- presence: Conditional-mandatory.
- condition: Determined by the applicable payment record and invoice pattern; the source does not make it universal across all invoices.
- dependencies: The payment record and the other payment-information fields.
- citation: I, §7/Table 2, p. 21; I, §8-52/Table 54, p. 74.

## acn

- meaning: شماره پذیرنده فروشگاهی — merchant acquirer number.
- location: Payments (اطلاعات پرداخت).
- format: Numeric string, length 14 digits.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern; mandatory for the type-three payment-device case under the control table.
- dependencies: The number is issued by the relevant authority under the tax-memory identifier standard.
- citation: I, §7/Table 2, p. 21; I, §8-53/Table 55, p. 74.

## trmn

- meaning: شماره پایانه — terminal number.
- location: Payments (اطلاعات پرداخت).
- format: Numeric string, length 8 digits.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern; mandatory for the type-three payment-device case under the control table.
- dependencies: The number is issued by the relevant authority under the tax-memory identifier standard.
- citation: I, §7/Table 2, p. 21; I, §8-54/Table 56, p. 75.

## pmt

- meaning: روش پرداخت — payment method.
- location: Payments (اطلاعات پرداخت).
- format: Numeric, maximum 2 digits.
- presence: Conditional-mandatory.
- condition: Determined by the invoice pattern; the documented values cover cheque, barter, cash, point of sale, internet payment gateway, card-to-card, account transfer and other.
- dependencies: Payment-information context and the applicable invoice pattern.
- citation: I, §7/Table 2, p. 21; I, §8-55/Table 57, p. 75.

## trn

- meaning: شماره پیگیری/شماره مرجع — tracking number / reference number.
- location: Payments (اطلاعات پرداخت).
- format: Numeric string, maximum 14 characters.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; mandatory for the type-three payment-device case under the control table.
- dependencies: The value is the transaction tracking or payment-reference number recorded by the relevant authority.
- citation: I, §7/Table 2, p. 21; I, §8-56/Table 58, p. 76.

## pcn

- meaning: شماره کارت پرداخت‌کننده صورتحساب — invoice payer card number.
- location: Payments (اطلاعات پرداخت).
- format: Numeric string, length 16 digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; mandatory for the type-three payment-device case under the control table.
- dependencies: It identifies the card of the person who paid the invoice and is recorded by the relevant authority.
- citation: I, §7/Table 2, p. 21; I, §8-57/Table 59, p. 76.

## pid

- meaning: شماره/شناسه ملی/کد فراگیر اتباع غیر ایرانی پرداخت‌کننده صورتحساب — payer number, national identifier or unified code for a non-Iranian payer.
- location: Payments (اطلاعات پرداخت).
- format: Numeric string, maximum 12 characters.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; mandatory for the type-three payment-device case under the control table.
- dependencies: Payer identity and the relevant authority's registration of the payment-device owner.
- citation: I, §7/Table 2, p. 21; I, §8-58/Table 60, p. 76.

## pdt

- meaning: تاریخ و زمان پرداخت — payment date and time.
- location: Payments (اطلاعات پرداخت).
- format: Numeric, 13 integer digits and 0 decimal digits; Unix time at day precision.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; mandatory for the type-three payment-device case under the control table.
- dependencies: The field records the date of the payment event for the invoice.
- citation: I, §7/Table 2, p. 21; I, §8-59/Table 61, p. 77.

## pv

- meaning: مبلغ پرداختی — paid amount.
- location: Payments (اطلاعات پرداخت).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern and payment transaction; it is zero for credit settlement and may be zero or greater than zero, but cannot exceed tbill.
- dependencies: tbill and setm; the field is recorded for each transaction or cash payment at invoice issuance.
- citation: I, §7/Table 2, p. 21; I, §8-60/Table 62, pp. 77–78.

## cui

- meaning: عیار — purity.
- location: Body (بدنه).
- format: Decimal; maximum 4 integer digits and 2 decimal digits.
- presence: Conditional-mandatory.
- condition: Applicable to the gold, jewellery and platinum pattern; the value must be greater than zero and no greater than 1000.00.
- dependencies: Gold purity for the sold gold item.
- citation: I, §7/Table 2, p. 21; I, §8-61/Table 63, p. 79.

## tinc

- meaning: شماره اقتصادی آژانس — agency economic number.
- location: Header (سرآمد).
- format: Numeric string, length 11 or 14 according to the applicable case.
- presence: Optional.
- condition: Used when an air-ticket agent sells the ticket but the airline issues the invoice; the structural row remains optional.
- dependencies: Airplane-ticket pattern and travel-agency seller role.
- citation: I, §7/Table 2, p. 21; I, §8-62/Table 64, p. 80.

## cpr

- meaning: نرخ خرید ارز — currency purchase rate.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 8 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in the currency-sale pattern it is the purchase rate on the transaction day and must be greater than zero and less than exr.
- dependencies: exr and the currency-sale pattern.
- citation: I, §7/Table 2, p. 21; I, §8-63/Table 65, p. 80.

## sovat

- meaning: ماخذ مالیات بر ارزش افزوده — VAT base in the currency-sale pattern.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 0 decimal digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in currency-sale invoices the value is bounded by cfee multiplied by exr and by cfee multiplied by the difference between exr and cpr, subject to the stated legal deduction rule.
- dependencies: cfee, exr, cpr, odam and olam.
- citation: I, §7/Table 2, p. 21; I, §8-64/Table 66, p. 81.

## lno

- meaning: شماره بارنامه — waybill number.
- location: Header (سرآمد).
- format: Numeric string, maximum 18 characters.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in the waybill pattern it is the waybill number issued by the relevant authority.
- dependencies: Waybill invoice pattern and the competent issuing authority.
- citation: I, §7/Table 2, p. 21; I, §8-65/Table 67, p. 82.

## lrno

- meaning: شماره بارنامه مرجع — reference waybill number.
- location: Header (سرآمد).
- format: Numeric string, maximum 18 characters.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; required in the stated case where an original waybill was cancelled and a new waybill was issued.
- dependencies: Original waybill cancellation and preservation of waybill issuance sequence.
- citation: I, §7/Table 2, p. 21; I, §8-66/Table 68, p. 82.

## ocu

- meaning: کشور مبدا — origin country.
- location: Header (سرآمد).
- format: Numeric string, length 3 digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; mandatory in the waybill pattern and recorded according to the announced country coding.
- dependencies: Waybill pattern and the country coding table.
- citation: I, §7/Table 2, p. 22; I, §8-67/Table 69, p. 83.

## oci

- meaning: شهر مبدا — origin city.
- location: Header (سرآمد).
- format: Numeric string, maximum 5 digits.
- presence: Conditional-mandatory.
- condition: In the waybill pattern, mandatory when the origin country is Iran; it must follow the announced city coding.
- dependencies: ocu, waybill pattern and the city coding table.
- citation: I, §7/Table 2, p. 22; I, §8-68/Table 70, p. 83.

## dco

- meaning: کشور مقصد — destination country.
- location: Header (سرآمد).
- format: Numeric string, length 3 digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; mandatory in the waybill pattern and recorded according to the announced country coding.
- dependencies: Waybill pattern and the country coding table.
- citation: I, §7/Table 2, p. 22; I, §8-69/Table 71, p. 84.

## dci

- meaning: شهر مقصد — destination city.
- location: Header (سرآمد).
- format: Numeric string, maximum 5 digits.
- presence: Conditional-mandatory.
- condition: In the waybill pattern, mandatory when the destination country is Iran; it must follow the announced city coding.
- dependencies: dco, waybill pattern and the city coding table.
- citation: I, §7/Table 2, p. 22; I, §8-70/Table 72, p. 84.

## tid

- meaning: شناسه ملی/شماره ملی/شناسه مشارکت مدنی/کد فراگیر اتباع غیر ایرانی فرستنده — sender national identifier, national number, civil-partnership identifier or unified code for a non-Iranian person.
- location: Header (سرآمد).
- format: Numeric string; national identifier length 11, national number length 10, civil-partnership identifier length 11, and non-Iranian unified code length 12.
- presence: Conditional-mandatory.
- condition: Mandatory in the waybill pattern for the identity information of the sender of the transported goods.
- dependencies: Waybill pattern and sender identity type.
- citation: I, §7/Table 2, p. 22; I, §8-71/Table 73, p. 85.

## rid

- meaning: شناسه ملی/شماره ملی/شناسه مشارکت مدنی/کد فراگیر اتباع غیر ایرانی گیرنده — receiver national identifier, national number, civil-partnership identifier or unified code for a non-Iranian person.
- location: Header (سرآمد).
- format: Numeric string; national identifier length 11, national number length 10, civil-partnership identifier length 11, and non-Iranian unified code length 12.
- presence: Conditional-mandatory.
- condition: Mandatory in the waybill pattern for the identity information of the receiver of the transported goods.
- dependencies: Waybill pattern and receiver identity type.
- citation: I, §7/Table 2, p. 22; I, §8-72/Table 74, p. 85.

## lt

- meaning: نوع بارنامه/نوع حمل — waybill type / transport type.
- location: Header (سرآمد).
- format: Numeric, length 1 digit.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in the waybill pattern the values are road, rail, air and sea transport.
- dependencies: The value selects the fleet-number and driver-identity rules.
- citation: I, §7/Table 2, p. 22; I, §8-73/Table 75, p. 86.

## cno

- meaning: شماره ناوگان — fleet number.
- location: Header (سرآمد).
- format: Alphanumeric string, maximum 20 characters.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in the waybill pattern it records the road vehicle VIN, train number, flight number or ship number according to transport type.
- dependencies: lt and waybill transport service.
- citation: I, §7/Table 2, p. 22; I, §8-74/Table 76, p. 86.

## did

- meaning: شماره ملی/کد فراگیر اتباع غیر ایرانی راننده در حمل و نقل جاده‌ای — national number / unified code of the non-Iranian driver in road transport.
- location: Header (سرآمد).
- format: Numeric string; national number length 10 or non-Iranian unified code length 12.
- presence: Conditional-mandatory.
- condition: Mandatory when the waybill transport type is road transport.
- dependencies: lt and the driver's identity type.
- citation: I, §7/Table 2, p. 22; I, §8-75/Table 77, p. 87.

## sg

- meaning: کالاهای حمل شده — transported goods.
- location: Header (سرآمد).
- format: Array; field length is not specified in documentation.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in the waybill pattern it contains information related to goods transported by the freight fleet.
- dependencies: Waybill transport record and its nested transported-goods information.
- citation: I, §7/Table 2, p. 22; I, §8-76/Table 78, p. 87.

## sgid

- meaning: شناسه کالای حمل شده — transported-goods identifier.
- location: Header (سرآمد).
- format: Numeric string, length 13 digits.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in the waybill pattern it identifies the transported goods.
- dependencies: The identifier must match the goods/service identifier bank.
- citation: I, §7/Table 2, p. 22; I, §8-77/Table 79, p. 87.

## sgt

- meaning: شرح کالای حمل شده — transported-goods description.
- location: Header (سرآمد).
- format: String, maximum 400 characters.
- presence: Conditional-mandatory.
- condition: Determined by invoice pattern; in the waybill pattern it describes the transported goods.
- dependencies: Waybill transport record and the transported-goods identifier.
- citation: I, §7/Table 2, p. 22; I, §8-78/Table 80, p. 88.

## asn

- meaning: شماره اعلامیه فروش بورس — commodity-exchange sales announcement number.
- location: Header (سرآمد).
- format: Numeric string, maximum 30 characters.
- presence: Conditional-mandatory.
- condition: Mandatory in the commodity-exchange pattern for each covered trading symbol under the source's stated exchange case.
- dependencies: Commodity-exchange seller and goods data must match the announcement for the stated system treatment.
- citation: I, §7/Table 2, p. 22; I, §8-79/Table 81, p. 89.

## asd

- meaning: تاریخ اعلامیه فروش بورس — commodity-exchange sales announcement date.
- location: Header (سرآمد).
- format: Numeric, length 5 digits; Unix date at day precision.
- presence: Conditional-mandatory.
- condition: Determined by the commodity-exchange pattern; the date must not be later than indatim.
- dependencies: Commodity-exchange sales announcement and invoice issue date.
- citation: I, §7/Table 2, p. 22; I, §8-80/Table 82, p. 90.

## in

- meaning: شناسه یکتای بیمه‌نامه — unique insurance-policy identifier.
- location: Header (سرآمد).
- format: Numeric string, minimum 9 and maximum 12 characters.
- presence: Conditional-mandatory.
- condition: Determined by the insurance-services invoice pattern; it identifies the original policy received from the central insurance authority.
- dependencies: Insurance-service pattern and policy continuity between issued invoices.
- citation: I, §7/Table 2, p. 22; I, §8-81/Table 83, p. 91.

## an

- meaning: شناسه یکتای الحاقیه — unique endorsement identifier.
- location: Header (سرآمد).
- format: Numeric string, minimum 9 and maximum 12 characters.
- presence: Conditional-mandatory.
- condition: Determined by the insurance-services invoice pattern; it identifies the endorsement received from the central insurance authority.
- dependencies: Insurance-service pattern and policy endorsement continuity.
- citation: I, §7/Table 2, p. 22; I, §8-82/Table 84, p. 91.

## vba

- meaning: مبلغ پایه مالیات بر ارزش افزوده — VAT base amount.
- location: Body (بدنه).
- format: Decimal; maximum 18 integer digits and 4 decimal digits.
- presence: Conditional-mandatory.
- condition: Mandatory for the stated petroleum-products pattern and product-identifier case; out-of-pattern for the specified non-covered petroleum product case.
- dependencies: Petroleum pattern, invoice subject, sstid and the base amount held in the goods/service identifier source.
- citation: I, §7/Table 2, p. 22; I, §8-83/Table 85, p. 92.

## insr

- meaning: قاعده ارسال صورتحساب — invoice submission rule.
- location: Header (سرآمد).
- format: Numeric, maximum 2 digits.
- presence: Conditional-mandatory.
- condition: Mandatory and set to 1 when the time from issuance to submission exceeds the permitted period for an Article 9 invoice; out-of-pattern when the interval is within the permitted period.
- dependencies: indatim, indati2m and the permitted submission period; the field selects the Article 9 submission treatment when the other stated rules are met.
- citation: I, §7/Table 2, p. 22; I, §8-84/Table 86, p. 93.

## nti1

- meaning: یادداشت ۱ — note 1.
- location: Header (سرآمد).
- format: String, maximum 30 characters.
- presence: Optional.
- condition: The field permits explanations supplied by the seller or buyer; any other condition is not specified in documentation.
- dependencies: Any dependency beyond the explanatory purpose is not specified in documentation.
- citation: I, §7/Table 2, p. 22; I, §8-85/Table 87, p. 94.

## nti2

- meaning: یادداشت ۲ — note 2.
- location: Header (سرآمد).
- format: String, maximum 30 characters.
- presence: Optional.
- condition: The field permits explanations supplied by the seller or buyer; any other condition is not specified in documentation.
- dependencies: Any dependency beyond the explanatory purpose is not specified in documentation.
- citation: I, §7/Table 2, p. 22; I, §8-86/Table 88, p. 94.