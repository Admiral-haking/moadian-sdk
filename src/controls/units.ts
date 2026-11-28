import { ControlValidationError } from '../diagnostics/control-error.js';
/** Exhaustive supplied unit-code catalogue; labels preserve printed PDF terminology. [RC_UMGS.ST_V1.18 p.3–4] */
export const measurementUnits = Object.freeze({
    /** Row 1. [RC_UMGS.ST_V1.18 p.3] */
    "1611": "لنگه",
    /** Row 2. [RC_UMGS.ST_V1.18 p.3] */
    "1612": "عدل",
    /** Row 3. [RC_UMGS.ST_V1.18 p.3] */
    "1613": "جعبه",
    /** Row 4. [RC_UMGS.ST_V1.18 p.3] */
    "1618": "توپ",
    /** Row 5. [RC_UMGS.ST_V1.18 p.3] */
    "1619": "ست",
    /** Row 6. [RC_UMGS.ST_V1.18 p.3] */
    "1620": "دست",
    /** Row 7. [RC_UMGS.ST_V1.18 p.3] */
    "1624": "کارتن",
    /** Row 8. [RC_UMGS.ST_V1.18 p.3] */
    "1627": "عدد",
    /** Row 9. [RC_UMGS.ST_V1.18 p.3] */
    "1628": "بسته",
    /** Row 10. [RC_UMGS.ST_V1.18 p.3] */
    "1629": "پاکت",
    /** Row 11. [RC_UMGS.ST_V1.18 p.3] */
    "1631": "دستگاه",
    /** Row 12. [RC_UMGS.ST_V1.18 p.3] */
    "1640": "تخته",
    /** Row 13. [RC_UMGS.ST_V1.18 p.3] */
    "1641": "رول",
    /** Row 14. [RC_UMGS.ST_V1.18 p.3] */
    "1642": "طاقه",
    /** Row 15. [RC_UMGS.ST_V1.18 p.3] */
    "1643": "جفت",
    /** Row 16. [RC_UMGS.ST_V1.18 p.3] */
    "1645": "متر مربع",
    /** Row 17. [RC_UMGS.ST_V1.18 p.3] */
    "1649": "پالت",
    /** Row 18. [RC_UMGS.ST_V1.18 p.3] */
    "1661": "دوجین",
    /** Row 19. [RC_UMGS.ST_V1.18 p.3] */
    "1668": "(رینگ)حلقه",
    /** Row 20. [RC_UMGS.ST_V1.18 p.3] */
    "1673": "قراص",
    /** Row 21. [RC_UMGS.ST_V1.18 p.3] */
    "1694": "قراصه ()bundle",
    /** Row 22. [RC_UMGS.ST_V1.18 p.3] */
    "1637": "لیتر",
    /** Row 23. [RC_UMGS.ST_V1.18 p.3] */
    "1650": "ساشه",
    /** Row 24. [RC_UMGS.ST_V1.18 p.3] */
    "1683": "کپسول",
    /** Row 25. [RC_UMGS.ST_V1.18 p.3] */
    "1656": "بندیل",
    /** Row 26. [RC_UMGS.ST_V1.18 p.3] */
    "1630": "(رول)حلقه",
    /** Row 27. [RC_UMGS.ST_V1.18 p.3] */
    "163": "قالب",
    /** Row 28. [RC_UMGS.ST_V1.18 p.3] */
    "1660": "شانه",
    /** Row 29. [RC_UMGS.ST_V1.18 p.3] */
    "1647": "متر مكعب",
    /** Row 30. [RC_UMGS.ST_V1.18 p.3] */
    "1689": "ثوب",
    /** Row 31. [RC_UMGS.ST_V1.18 p.3] */
    "1690": "نیم دوجین",
    /** Row 32. [RC_UMGS.ST_V1.18 p.3] */
    "1635": "قرقره",
    /** Row 33. [RC_UMGS.ST_V1.18 p.3] */
    "164": "کیلوگرم",
    /** Row 34. [RC_UMGS.ST_V1.18 p.3] */
    "1638": "بطری",
    /** Row 35. [RC_UMGS.ST_V1.18 p.3] */
    "161": "برگ",
    /** Row 36. [RC_UMGS.ST_V1.18 p.3] */
    "1625": "سطل",
    /** Row 37. [RC_UMGS.ST_V1.18 p.3] */
    "1654": "ورق",
    /** Row 38. [RC_UMGS.ST_V1.18 p.3] */
    "1646": "شاخه",
    /** Row 39. [RC_UMGS.ST_V1.18 p.3] */
    "1644": "قوطي",
    /** Row 40. [RC_UMGS.ST_V1.18 p.3] */
    "1617": "جلد",
    /** Row 41. [RC_UMGS.ST_V1.18 p.3] */
    "162": "تیوب",
    /** Row 42. [RC_UMGS.ST_V1.18 p.3] */
    "165": "متر",
    /** Row 43. [RC_UMGS.ST_V1.18 p.3] */
    "1610": "کالف",
    /** Row 44. [RC_UMGS.ST_V1.18 p.3] */
    "1615": "کیسه",
    /** Row 45. [RC_UMGS.ST_V1.18 p.3] */
    "1680": "طغرا",
    /** Row 46. [RC_UMGS.ST_V1.18 p.3] */
    "1639": "بشكه",
    /** Row 47. [RC_UMGS.ST_V1.18 p.3] */
    "1614": "گالن",
    /** Row 48. [RC_UMGS.ST_V1.18 p.3] */
    "1687": "فاقد بسته بندی",
    /** Row 49. [RC_UMGS.ST_V1.18 p.3] */
    "1693": "کارتن ()master case",
    /** Row 50. [RC_UMGS.ST_V1.18 p.3] */
    "166": "صفحه",
    /** Row 51. [RC_UMGS.ST_V1.18 p.3] */
    "1666": "مخزن",
    /** Row 52. [RC_UMGS.ST_V1.18 p.3] */
    "1626": "تانكر",
    /** Row 53. [RC_UMGS.ST_V1.18 p.3] */
    "1648": "دبه",
    /** Row 54. [RC_UMGS.ST_V1.18 p.3] */
    "1684": "سبد",
    /** Row 55. [RC_UMGS.ST_V1.18 p.3] */
    "169": "تن",
    /** Row 56. [RC_UMGS.ST_V1.18 p.3] */
    "1651": "بانكه",
    /** Row 57. [RC_UMGS.ST_V1.18 p.3] */
    "1633": "سیلندر",
    /** Row 58. [RC_UMGS.ST_V1.18 p.3] */
    "1679": "فوت مربع",
    /** Row 59. [RC_UMGS.ST_V1.18 p.4] */
    "168": "حلب",
    /** Row 60. [RC_UMGS.ST_V1.18 p.4] */
    "1665": "شیت",
    /** Row 61. [RC_UMGS.ST_V1.18 p.4] */
    "1659": "چلیك",
    /** Row 62. [RC_UMGS.ST_V1.18 p.4] */
    "1636": "جام",
    /** Row 63. [RC_UMGS.ST_V1.18 p.4] */
    "1622": "گرم",
    /** Row 64. [RC_UMGS.ST_V1.18 p.4] */
    "1616": "نخ",
    /** Row 65. [RC_UMGS.ST_V1.18 p.4] */
    "1652": "شعله",
    /** Row 66. [RC_UMGS.ST_V1.18 p.4] */
    "1678": "قیراط",
    /** Row 67. [RC_UMGS.ST_V1.18 p.4] */
    "16100": "میلي لیتر",
    /** Row 68. [RC_UMGS.ST_V1.18 p.4] */
    "16101": "میلي متر",
    /** Row 69. [RC_UMGS.ST_V1.18 p.4] */
    "16102": "میلي گرم",
    /** Row 70. [RC_UMGS.ST_V1.18 p.4] */
    "16103": "ساعت",
    /** Row 71. [RC_UMGS.ST_V1.18 p.4] */
    "16104": "روز",
    /** Row 72. [RC_UMGS.ST_V1.18 p.4] */
    "16105": "تن کیلومتر",
    /** Row 73. [RC_UMGS.ST_V1.18 p.4] */
    "1669": "کیلووات ساعت",
    /** Row 74. [RC_UMGS.ST_V1.18 p.4] */
    "1676": "نفر",
    /** Row 75. [RC_UMGS.ST_V1.18 p.4] */
    "16110": "ثانیه",
    /** Row 76. [RC_UMGS.ST_V1.18 p.4] */
    "16111": "دقیقه",
    /** Row 77. [RC_UMGS.ST_V1.18 p.4] */
    "16112": "ماه",
    /** Row 78. [RC_UMGS.ST_V1.18 p.4] */
    "16113": "سال",
    /** Row 79. [RC_UMGS.ST_V1.18 p.4] */
    "16114": "قطعه",
    /** Row 80. [RC_UMGS.ST_V1.18 p.4] */
    "16115": "سانتي متر",
    /** Row 81. [RC_UMGS.ST_V1.18 p.4] */
    "16116": "سانتي متر مربع",
    /** Row 82. [RC_UMGS.ST_V1.18 p.4] */
    "1632": "فروند",
    /** Row 83. [RC_UMGS.ST_V1.18 p.4] */
    "1653": "واحد",
    /** Row 84. [RC_UMGS.ST_V1.18 p.4] */
    "16108": "لیوان",
    /** Row 85. [RC_UMGS.ST_V1.18 p.4] */
    "16117": "نوبت",
    /** Row 86. [RC_UMGS.ST_V1.18 p.4] */
    "16118": "مگا وات ساعت",
    /** Row 87. [RC_UMGS.ST_V1.18 p.4] */
    "16119": "گیگا بایت بر ثانیه",
    /** Row 88. [RC_UMGS.ST_V1.18 p.4] */
    "1681": "ویال",
    /** Row 89. [RC_UMGS.ST_V1.18 p.4] */
    "1667": "حلقه (دیسك)",
    /** Row 90. [RC_UMGS.ST_V1.18 p.4] */
    "16120": "نسخه (جلد)",
    /** Row 91. [RC_UMGS.ST_V1.18 p.4] */
    "16121": "نفر-ساعت",
    /** Row 92. [RC_UMGS.ST_V1.18 p.4] */
    "16122": "کیلومتر",
    /** Row 93. [RC_UMGS.ST_V1.18 p.4] */
    "16125": "آمپر",
    /** Row 94. [RC_UMGS.ST_V1.18 p.4] */
    "16126": "میلي آمپر",
    /** Row 95. [RC_UMGS.ST_V1.18 p.4] */
    "16127": "مثقال",
    /** Row 96. [RC_UMGS.ST_V1.18 p.4] */
    "16128": "سیر",
    /** Row 97. [RC_UMGS.ST_V1.18 p.4] */
    "16129": "دفعه)(time",
    /** Row 98. [RC_UMGS.ST_V1.18 p.4] */
    "16130": "مگا یونیت",
    /** Row 99. [RC_UMGS.ST_V1.18 p.4] */
    "16131": "کادر",
    /** Row 100. [RC_UMGS.ST_V1.18 p.4] */
    "16132": "پرس",
    /** Row 101. [RC_UMGS.ST_V1.18 p.4] */
    "16133": "بلوک",
    /** Row 102. [RC_UMGS.ST_V1.18 p.4] */
    "16134": "نفر-ماه",
} as const);
/** Documented measurement-unit identity. [RC_UMGS.ST_V1.18 p.3–4] */
export type MeasurementUnitCode = keyof typeof measurementUnits;
/** Exact string membership only; no coercion or undocumented aliases. [RC_IITP.IS_V7.9 §8-30 Table 32 p.52; RC_UMGS.ST_V1.18 p.3–4] */
export function isMeasurementUnit(value: unknown): value is MeasurementUnitCode { return typeof value === "string" && Object.hasOwn(measurementUnits, value); }
/** Optional-field membership: an absent value is left to pattern presence rules. [RC_IITP.IS_V7.9 §8-30 Table 32 p.52] */
export function validateMeasurementUnit(value: unknown): asserts value is MeasurementUnitCode | undefined {
    if (value !== undefined && !isMeasurementUnit(value))
        throw new ControlValidationError("mu", "MU_NOT_IN_LIST", "measurement unit is not in the supplied list", value);
}
