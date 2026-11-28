import { ExactDecimal } from '../../decimal/exact.js';
import type { DecimalInput, InvoiceLine } from '../../model/invoice.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
import { decimal, total, percentage, equalAmount } from './common.js';
/** Caller-supplied gold amounts; profit operands are not invented. [RC_IITP.IS_V7.9 Tables 42,44–49 p.60–69] */
export interface GoldCalculationInput {
    /** Raw line amount before discount. [Table 42 p.60] */ prdis: DecimalInput;
    /** Actual discount. [Table 42 p.60] */ dis: DecimalInput;
    /** Manufacture charge. [Table 46 p.66] */ consfee: DecimalInput;
    /** Documented caller-provided seller profit. [Table 47 p.67] */ spro: DecimalInput;
    /** Commission. [Table 48 p.68] */ bros: DecimalInput;
    /** Raw-gold VAT rate; fee component has its explicit 10% term. [Table 44 p.62] */ vra: DecimalInput;
    /** Applicable other-tax rate, not inferred from law. [Table 45 p.65] */ odr?: DecimalInput;
    /** Applicable other-fund rate. [Table 45 p.65] */ olr?: DecimalInput;
}
/** Calculated gold monetary fields. [RC_IITP.IS_V7.9 Tables 42,44–49,53 p.60–73] */
export interface GoldCalculation {
    /** Sum of charges, commission and profit. [Table 49 p.69] */ tcpbs: string;
    /** Raw amount plus fee total minus discount. [Table 42 p.60] */ adis: string;
    /** Fee VAT plus raw-base VAT, truncated after addition. [Table 44 p.62] */ vam: string;
    /** Other tax on the fee total. [Table 45 p.65] */ odam: string;
    /** Other legal funds on fee total. [Table 45 p.65] */ olam: string;
    /** Complete line amount. [Table 53 p.73] */ tsstam: string;
}
/** Gold branch, retaining the printed separate VAT terms. [RC_IITP.IS_V7.9 §8-40 Table 42 p.60; §8-42 Table 44 p.62; Tables 45–49 p.65–69] */
export function calculateGold(input: GoldCalculationInput): GoldCalculation {
    const raw = decimal(input.prdis, 'prdis', true);
    const discount = decimal(input.dis, 'dis');
    const fee = decimal(input.consfee, 'consfee');
    const profit = decimal(input.spro, 'spro');
    const commission = decimal(input.bros, 'bros');
    const rate = decimal(input.vra, 'vra');
    const tcpbs = total([fee.toString(), profit.toString(), commission.toString()]);
    for (const [field, value] of [['consfee', fee], ['spro', profit], ['bros', commission]] as const)
        if (value.compare(tcpbs) >= 0 || field === 'consfee' && value.compare(raw) >= 0)
            throw new ControlValidationError(field, 'GOLD_COMPONENT_BOUND', 'component must satisfy the printed strict bounds', input[field]);
    if (discount.compare(raw) > 0)
        throw new ControlValidationError('dis', 'GOLD_DISCOUNT_BOUND', 'discount exceeds raw amount', input.dis);
    const adis = raw.add(tcpbs).subtract(discount).truncate(0).toString();
    // Add both exact numerators before the final /100 truncation.
    const vam = ExactDecimal.from(tcpbs).multiply('10').add(raw.multiply(rate)).divide('100', 0).toString();
    const odam = percentage(tcpbs, input.odr ?? '0');
    const olam = percentage(tcpbs, input.olr ?? '0');
    return { tcpbs, adis, vam, odam, olam, tsstam: total([adis, vam, odam, olam]) };
}
/** Gold purity and supplied component relationships. [RC_IITP.IS_V7.9 Tables 46–49 p.66–69; Table 63 p.79] */
export function validateGoldLine(line: InvoiceLine): void {
    if (line.cui !== undefined && (decimal(line.cui, 'cui', true).compare('1000.00') > 0))
        throw new ControlValidationError('cui', 'GOLD_PURITY_RANGE', 'purity exceeds 1000', line.cui);
    const required = ['prdis', 'dis', 'consfee', 'spro', 'bros', 'vra'] as const;
    if (required.every(key => line[key] !== undefined)) {
        const input = Object.fromEntries(required.map(key => [key, line[key]])) as unknown as GoldCalculationInput;
        if (line.odr !== undefined)
            input.odr = line.odr;
        if (line.olr !== undefined)
            input.olr = line.olr;
        const calculated = calculateGold(input);
        for (const [field, table] of [['tcpbs', 49], ['adis', 42], ['vam', 44], ['odam', 45], ['olam', 45], ['tsstam', 53]] as const)
            equalAmount(line[field], calculated[field], field, table);
    }
}
