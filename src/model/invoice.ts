/** Local exact-decimal input; numeric wire tokens remain numbers. [Contract C-4, C-8] */
export type DecimalInput = string | number;
/** Table 2 field group; presence depends on context. [Contract C-4, C-8] */
export interface InvoiceHeader {
    /** شماره منحصر به فرد مالیاتی — unique tax number. I, §7/Table 2, p. 19; I, §8-1/Table 3, p. 24. [Contract C-8] */
    taxid: string;
    /** تاریخ و زمان صدور صورتحساب (میالدی) — invoice issue date and time, Gregorian. I, §7/Table 2, p. 19; I, §8-2/Table 4, pp. 25–26. [Contract C-8] */
    indatim: DecimalInput;
    /** تاریخ و زمان ثبت صورتحساب (میالدی) — invoice registration date and time, Gregorian. I, §7/Table 2, p. 19; I, §8-3/Table 5, pp. 27–28. [Contract C-8] */
    indati2m?: DecimalInput;
    /** نوع صورتحساب — invoice type. I, §7/Table 2, p. 19; I, §8-4/Table 6, p. 28. [Contract C-8] */
    inty: DecimalInput;
    /** سریال صورتحساب داخلی حافظه مالیاتی — internal invoice serial of the tax memory. I, §7/Table 2, p. 19; I, §8-5/Table 7, p. 29. [Contract C-8] */
    inno?: string;
    /** شماره منحصر به فرد مالیاتی صورتحساب مرجع — unique tax number of the reference invoice. I, §7/Table 2, p. 19; I, §8-6/Table 8, pp. 30–31. [Contract C-8] */
    irtaxid?: string;
    /** الگوی صورتحساب — invoice pattern. I, §7/Table 2, p. 19; I, §8-7/Table 9, pp. 31–32. [Contract C-8] */
    inp: DecimalInput;
    /** موضوع صورتحساب — invoice subject. I, §7/Table 2, p. 19; I, §8-8/Table 10, pp. 32–33. [Contract C-8] */
    ins: DecimalInput;
    /** شماره اقتصادی فروشنده — seller economic number. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    tins: string;
    /** نوع شخص خریدار — buyer person type. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    tob?: DecimalInput;
    /** شماره/شناسه ملی/شناسه مشارکت مدنی/کد فراگیر اتباع غیرایرانی خریدار — buyer national number, national identifier, civil-partnership identifier or unified code for non-Iranian persons. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    bid?: string;
    /** شماره اقتصادی خریدار — buyer economic number. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    tinb?: string;
    /** کد شعبه فروشنده — seller branch code. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    sbc?: string;
    /** کد پستی خریدار — buyer postal code. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    bpc?: string;
    /** کد شعبه خریدار — buyer branch code. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    bbc?: string;
    /** نوع پرواز — flight type. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    ft?: DecimalInput;
    /** شماره گذرنامه خریدار — buyer passport number. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    bpn?: string;
    /** شماره پروانه گمرکی — customs licence number. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    scln?: string;
    /** کد گمرک محل اظهار فروشنده — customs code of the seller's declaration location. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    scc?: string;
    /** شماره کوتاژ اظهارنامه گمرکی — customs declaration quota number. I, §7/Table 2, p. 19; I, §8-10/Table 12, p. 36. [Contract C-8] */
    cdcn?: string;
    /** تاریخ کوتاژ اظهارنامه گمرکی — customs declaration quota date. I, §7/Table 2, p. 19; I, §8-11/Table 13, p. 37. [Contract C-8] */
    cdcd?: DecimalInput;
    /** شماره قرارداد پیمانکاری — contracting agreement number. I, §7/Table 2, p. 19; I, §8-9/Table 11, pp. 33–35. [Contract C-8] */
    crn?: string;
    /** شماره اشتراک/شناسه قبض بهره‌بردار — subscriber number / beneficiary bill identifier. I, §7/Table 2, p. 19; I, §8-12/Table 14, p. 38. [Contract C-8] */
    billid?: string;
    /** مجموع مبلغ قبل از کسر تخفیف — total amount before discount. I, §7/Table 2, p. 19; I, §8-13/Table 15, p. 39. [Contract C-8] */
    tprdis?: DecimalInput;
    /** مجموع تخفیفات — total discounts. I, §7/Table 2, p. 19; I, §8-14/Table 16, pp. 39–40. [Contract C-8] */
    tdis?: DecimalInput;
    /** مجموع مبلغ پس از کسر تخفیف — total amount after discount. I, §7/Table 2, p. 20; I, §8-15/Table 17, p. 40. [Contract C-8] */
    tadis?: DecimalInput;
    /** مجموع مالیات بر ارزش افزوده — total value-added tax. I, §7/Table 2, p. 20; I, §8-16/Table 18, p. 40. [Contract C-8] */
    tvam?: DecimalInput;
    /** مجموع سایر مالیات، عوارض و وجوه قانونی — total of other taxes, duties and legal funds. I, §7/Table 2, p. 20; I, §8-17/Table 19, p. 41. [Contract C-8] */
    todam?: DecimalInput;
    /** مجموع صورتحساب — invoice total. I, §7/Table 2, p. 20; I, §8-18/Table 20, pp. 41–42. [Contract C-8] */
    tbill?: DecimalInput;
    /** مجموع وزن خالص — total net weight. I, §7/Table 2, p. 20; I, §8-19/Table 21, p. 42. [Contract C-8] */
    tonw?: DecimalInput;
    /** مجموع ارزش ریالی — total rial value. I, §7/Table 2, p. 20; I, §8-20/Table 22, p. 43. [Contract C-8] */
    torv?: DecimalInput;
    /** مجموع ارزش ارزی — total foreign-currency value. I, §7/Table 2, p. 20; I, §8-21/Table 23, p. 44. [Contract C-8] */
    tocv?: DecimalInput;
    /** روش تسویه — settlement method. I, §7/Table 2, p. 20; I, §8-22/Table 24, p. 45. [Contract C-8] */
    setm?: DecimalInput;
    /** مبلغ پرداختی نقدی — cash paid amount. I, §7/Table 2, p. 20; I, §8-23/Table 25, p. 46. [Contract C-8] */
    cap?: DecimalInput;
    /** مبلغ نسیه — credit amount. I, §7/Table 2, p. 20; I, §8-24/Table 26, p. 47. [Contract C-8] */
    insp?: DecimalInput;
    /** مجموع سهم مالیات بر ارزش افزوده از پرداخت — total VAT share of payment. I, §7/Table 2, p. 20; I, §8-25/Table 27, p. 48. [Contract C-8] */
    tvop?: DecimalInput;
    /** مالیات موضوع ماده ۱۷ — tax under Article 17. I, §7/Table 2, p. 20; I, §8-26/Table 28, p. 49. [Contract C-8] */
    tax17?: DecimalInput;
    /** شماره اقتصادی آژانس — agency economic number. I, §7/Table 2, p. 21; I, §8-62/Table 64, p. 80. [Contract C-8] */
    tinc?: string;
    /** شماره بارنامه — waybill number. I, §7/Table 2, p. 21; I, §8-65/Table 67, p. 82. [Contract C-8] */
    lno?: string;
    /** شماره بارنامه مرجع — reference waybill number. I, §7/Table 2, p. 21; I, §8-66/Table 68, p. 82. [Contract C-8] */
    lrno?: string;
    /** کشور مبدا — origin country. I, §7/Table 2, p. 22; I, §8-67/Table 69, p. 83. [Contract C-8] */
    ocu?: string;
    /** شهر مبدا — origin city. I, §7/Table 2, p. 22; I, §8-68/Table 70, p. 83. [Contract C-8] */
    oci?: string;
    /** کشور مقصد — destination country. I, §7/Table 2, p. 22; I, §8-69/Table 71, p. 84. [Contract C-8] */
    dco?: string;
    /** شهر مقصد — destination city. I, §7/Table 2, p. 22; I, §8-70/Table 72, p. 84. [Contract C-8] */
    dci?: string;
    /** شناسه ملی/شماره ملی/شناسه مشارکت مدنی/کد فراگیر اتباع غیر ایرانی فرستنده — sender national identifier, national number, civil-partnership identifier or unified code for a non-Iranian person. I, §7/Table 2, p. 22; I, §8-71/Table 73, p. 85. [Contract C-8] */
    tid?: string;
    /** شناسه ملی/شماره ملی/شناسه مشارکت مدنی/کد فراگیر اتباع غیر ایرانی گیرنده — receiver national identifier, national number, civil-partnership identifier or unified code for a non-Iranian person. I, §7/Table 2, p. 22; I, §8-72/Table 74, p. 85. [Contract C-8] */
    rid?: string;
    /** نوع بارنامه/نوع حمل — waybill type / transport type. I, §7/Table 2, p. 22; I, §8-73/Table 75, p. 86. [Contract C-8] */
    lt?: DecimalInput;
    /** شماره ناوگان — fleet number. I, §7/Table 2, p. 22; I, §8-74/Table 76, p. 86. [Contract C-8] */
    cno?: string;
    /** شماره ملی/کد فراگیر اتباع غیر ایرانی راننده در حمل و نقل جاده‌ای — national number / unified code of the non-Iranian driver in road transport. I, §7/Table 2, p. 22; I, §8-75/Table 77, p. 87. [Contract C-8] */
    did?: string;
    /** کالاهای حمل شده — transported goods. I, §7/Table 2, p. 22; I, §8-76/Table 78, p. 87. [Contract C-8] */
    sg?: readonly import('../controls/shipping-goods.js').ShippingGood[];
    /** شناسه کالای حمل شده — transported-goods identifier. I, §7/Table 2, p. 22; I, §8-77/Table 79, p. 87. [Contract C-8] */
    sgid?: string;
    /** شرح کالای حمل شده — transported-goods description. I, §7/Table 2, p. 22; I, §8-78/Table 80, p. 88. [Contract C-8] */
    sgt?: string;
    /** شماره اعلامیه فروش بورس — commodity-exchange sales announcement number. I, §7/Table 2, p. 22; I, §8-79/Table 81, p. 89. [Contract C-8] */
    asn?: string;
    /** تاریخ اعلامیه فروش بورس — commodity-exchange sales announcement date. I, §7/Table 2, p. 22; I, §8-80/Table 82, p. 90. [Contract C-8] */
    asd?: DecimalInput;
    /** شناسه یکتای بیمه‌نامه — unique insurance-policy identifier. I, §7/Table 2, p. 22; I, §8-81/Table 83, p. 91. [Contract C-8] */
    in?: string;
    /** شناسه یکتای الحاقیه — unique endorsement identifier. I, §7/Table 2, p. 22; I, §8-82/Table 84, p. 91. [Contract C-8] */
    an?: string;
    /** قاعده ارسال صورتحساب — invoice submission rule. I, §7/Table 2, p. 22; I, §8-84/Table 86, p. 93. [Contract C-8] */
    insr?: DecimalInput;
    /** یادداشت ۱ — note 1. I, §7/Table 2, p. 22; I, §8-85/Table 87, p. 94. [Contract C-8] */
    nti1?: string;
    /** یادداشت ۲ — note 2. I, §7/Table 2, p. 22; I, §8-86/Table 88, p. 94. [Contract C-8] */
    nti2?: string;
}
/** Table 2 field group; presence depends on context. [Contract C-4, C-8] */
export interface InvoiceLine {
    /** شناسه کالا/خدمت — goods/service identifier. I, §7/Table 2, p. 20; I, §8-27/Table 29, pp. 50–51. [Contract C-8] */
    sstid?: string;
    /** شرح کالا/خدمت — goods/service description. I, §7/Table 2, p. 20; I, §8-28/Table 30, p. 51. [Contract C-8] */
    sstt?: string;
    /** تعداد/مقدار — quantity/amount. I, §7/Table 2, p. 20; I, §8-29/Table 31, pp. 51–52. [Contract C-8] */
    am?: DecimalInput;
    /** واحد اندازه‌گیری — measurement unit. I, §7/Table 2, p. 20; I, §8-30/Table 32, p. 52; U, pp. 1–4. [Contract C-8] */
    mu?: string;
    /** وزن خالص — net weight. I, §7/Table 2, p. 20; I, §8-31/Table 33, p. 52. [Contract C-8] */
    nw?: DecimalInput;
    /** مبلغ واحد — unit amount. I, §7/Table 2, p. 20; I, §8-32/Table 34, pp. 53–54. [Contract C-8] */
    fee?: DecimalInput;
    /** میزان ارز — currency amount. I, §7/Table 2, p. 20; I, §8-33/Table 35, p. 54. [Contract C-8] */
    cfee?: DecimalInput;
    /** نوع ارز — currency type. I, §7/Table 2, p. 20; I, §8-34/Table 36, p. 54. [Contract C-8] */
    cut?: string;
    /** نرخ برابری ارز با ریال/نرخ فروش ارز — exchange-rate parity with rial / currency sale rate. I, §7/Table 2, p. 20; I, §8-35/Table 37, pp. 55–56. [Contract C-8] */
    exr?: DecimalInput;
    /** ارزش ریالی کالا — rial value of goods. I, §7/Table 2, p. 20; I, §8-36/Table 38, p. 56. [Contract C-8] */
    ssrv?: DecimalInput;
    /** ارزش ارزی کالا — foreign-currency value of goods. I, §7/Table 2, p. 20; I, §8-37/Table 39, p. 57. [Contract C-8] */
    sscv?: DecimalInput;
    /** مبلغ قبل از تخفیف — amount before discount. I, §7/Table 2, p. 20; I, §8-38/Table 40, p. 58. [Contract C-8] */
    prdis?: DecimalInput;
    /** مبلغ تخفیف — discount amount. I, §7/Table 2, p. 20; I, §8-39/Table 41, pp. 58–59. [Contract C-8] */
    dis?: DecimalInput;
    /** مبلغ بعد از تخفیف — amount after discount. I, §7/Table 2, p. 20; I, §8-40/Table 42, p. 60. [Contract C-8] */
    adis?: DecimalInput;
    /** نرخ مالیات بر ارزش افزوده — value-added tax rate. I, §7/Table 2, p. 20; I, §8-41/Table 43, pp. 61–62. [Contract C-8] */
    vra?: DecimalInput;
    /** مبلغ مالیات بر ارزش افزوده — value-added tax amount. I, §7/Table 2, p. 20; I, §8-42/Table 44, pp. 62–63. [Contract C-8] */
    vam?: DecimalInput;
    /** موضوع سایر مالیات و عوارض — subject of other taxes and duties. I, §7/Table 2, p. 20; I, §8-43/Table 45, pp. 63–65. [Contract C-8] */
    odt?: string;
    /** نرخ سایر مالیات و عوارض — rate of other taxes and duties. I, §7/Table 2, p. 20; I, §8-43/Table 45, pp. 63–65. [Contract C-8] */
    odr?: DecimalInput;
    /** مبلغ سایر مالیات و عوارض — amount of other taxes and duties. I, §7/Table 2, p. 20; I, §8-43/Table 45, pp. 63–65. [Contract C-8] */
    odam?: DecimalInput;
    /** موضوع سایر وجوه قانونی — subject of other legal funds. I, §7/Table 2, p. 20; I, §8-43/Table 45, pp. 63–65. [Contract C-8] */
    olt?: string;
    /** نرخ سایر وجوه قانونی — rate of other legal funds. I, §7/Table 2, p. 21; I, §8-43/Table 45, pp. 63–65. [Contract C-8] */
    olr?: DecimalInput;
    /** مبلغ سایر وجوه قانونی — amount of other legal funds. I, §7/Table 2, p. 21; I, §8-43/Table 45, pp. 63–65. [Contract C-8] */
    olam?: DecimalInput;
    /** اجرت ساخت — construction fee. I, §7/Table 2, p. 21; I, §8-44/Table 46, p. 66. [Contract C-8] */
    consfee?: DecimalInput;
    /** سود فروشنده — seller profit. I, §7/Table 2, p. 21; I, §8-45/Table 47, p. 67. [Contract C-8] */
    spro?: DecimalInput;
    /** حق‌العمل — commission. I, §7/Table 2, p. 21; I, §8-46/Table 48, p. 68. [Contract C-8] */
    bros?: DecimalInput;
    /** جمع کل اجرت، حق‌العمل و سود — total construction fee, commission and profit. I, §7/Table 2, p. 21; I, §8-47/Table 49, p. 69. [Contract C-8] */
    tcpbs?: DecimalInput;
    /** سهم نقدی از پرداخت — cash share of payment. I, §7/Table 2, p. 21; I, §8-48/Table 50, p. 70. [Contract C-8] */
    cop?: DecimalInput;
    /** سهم مالیات بر ارزش افزوده از پرداخت — VAT share of payment. I, §7/Table 2, p. 21; I, §8-49/Table 51, p. 71. [Contract C-8] */
    vop?: DecimalInput;
    /** شماره قرارداد معامله از طریق شخص ثالث — third-party transaction contract number. I, §7/Table 2, p. 21; I, §8-50/Table 52, p. 72. [Contract C-8] */
    bsrn?: string;
    /** مبلغ کل کالا/خدمت — total goods/service amount. I, §7/Table 2, p. 21; I, §8-51/Table 53, p. 73. [Contract C-8] */
    tsstam?: DecimalInput;
    /** عیار — purity. I, §7/Table 2, p. 21; I, §8-61/Table 63, p. 79. [Contract C-8] */
    cui?: DecimalInput;
    /** نرخ خرید ارز — currency purchase rate. I, §7/Table 2, p. 21; I, §8-63/Table 65, p. 80. [Contract C-8] */
    cpr?: DecimalInput;
    /** ماخذ مالیات بر ارزش افزوده — VAT base in the currency-sale pattern. I, §7/Table 2, p. 21; I, §8-64/Table 66, p. 81. [Contract C-8] */
    sovat?: DecimalInput;
    /** مبلغ پایه مالیات بر ارزش افزوده — VAT base amount. I, §7/Table 2, p. 22; I, §8-83/Table 85, p. 92. [Contract C-8] */
    vba?: DecimalInput;
    /** Guide-only field retained for typed input compatibility; rejected by local validation because it is outside the reviewed invoice surface. [JAVA-GUIDE p.10–11] */
    hs?: unknown;
}
/** Table 2 field group; presence depends on context. [Contract C-4, C-8] */
export interface InvoicePayment {
    /** شماره سوئیچ پرداخت — payment switch number. I, §7/Table 2, p. 21; I, §8-52/Table 54, p. 74. [Contract C-8] */
    iinn?: string;
    /** شماره پذیرنده فروشگاهی — merchant acquirer number. I, §7/Table 2, p. 21; I, §8-53/Table 55, p. 74. [Contract C-8] */
    acn?: string;
    /** شماره پایانه — terminal number. I, §7/Table 2, p. 21; I, §8-54/Table 56, p. 75. [Contract C-8] */
    trmn?: string;
    /** روش پرداخت — payment method. I, §7/Table 2, p. 21; I, §8-55/Table 57, p. 75. [Contract C-8] */
    pmt?: DecimalInput;
    /** شماره پیگیری/شماره مرجع — tracking number / reference number. I, §7/Table 2, p. 21; I, §8-56/Table 58, p. 76. [Contract C-8] */
    trn?: string;
    /** شماره کارت پرداخت‌کننده صورتحساب — invoice payer card number. I, §7/Table 2, p. 21; I, §8-57/Table 59, p. 76. [Contract C-8] */
    pcn?: string;
    /** شماره/شناسه ملی/کد فراگیر اتباع غیر ایرانی پرداخت‌کننده صورتحساب — payer number, national identifier or unified code for a non-Iranian payer. I, §7/Table 2, p. 21; I, §8-58/Table 60, p. 76. [Contract C-8] */
    pid?: string;
    /** تاریخ و زمان پرداخت — payment date and time. I, §7/Table 2, p. 21; I, §8-59/Table 61, p. 77. [Contract C-8] */
    pdt?: DecimalInput;
    /** مبلغ پرداختی — paid amount. I, §7/Table 2, p. 21; I, §8-60/Table 62, pp. 77–78. [Contract C-8] */
    pv?: DecimalInput;
    /** Guide-only field retained for typed input compatibility; rejected by local validation because it is outside the reviewed invoice surface. [JAVA-GUIDE p.10–11] */
    vatpid?: unknown;
    /** Guide-only field retained for typed input compatibility; rejected by local validation because it is outside the reviewed invoice surface. [JAVA-GUIDE p.10–11] */
    vatbid?: unknown;
}
/** Invoice aggregate. [RC_TICS.IS_v1.6 §7 p.19] */
export interface Invoice {
    /** Aggregate header. [Contract C-4] */
    header: InvoiceHeader;
    /** Goods/service lines. [Contract C-4] */
    body: readonly InvoiceLine[];
    /** Recorded payment details. [Contract C-4] */
    payments: readonly InvoicePayment[];
}
