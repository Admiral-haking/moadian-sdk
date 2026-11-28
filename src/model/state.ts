import { ControlValidationError } from '../diagnostics/control-error.js';
/** Public invoice-subject vocabulary used by the local lifecycle transition helper. [RC_IITP.IS_V7.9 §§5–6 pp.15–18; RC_TXPS.EC_V02 §2.1 p.4] */
export type InvoiceSubject = 'MAIN' | 'CORRECTIVE' | 'CANCELLATION' | 'RETURN';
/** Frozen subject transition map: cancellation and return have no outgoing local edge. [RC_IITP.IS_V7.9 §§5–6 pp.15–18; RC_TXPS.EC_V02 §2.1 p.4] */
export const invoiceSubjectTransitions: Readonly<Record<InvoiceSubject, readonly InvoiceSubject[]>> = Object.freeze({
    MAIN: Object.freeze(['CORRECTIVE'] as const),
    CORRECTIVE: Object.freeze(['CANCELLATION', 'RETURN'] as const),
    CANCELLATION: Object.freeze([] as const),
    RETURN: Object.freeze([] as const),
});
/** Recognize only the four locally modelled invoice subjects. [RC_IITP.IS_V7.9 §§5–6 pp.15–18] */
function isInvoiceSubject(value: string): value is InvoiceSubject {
    return Object.prototype.hasOwnProperty.call(invoiceSubjectTransitions, value);
}
/** Apply one frozen invoice-subject transition and reject every other edge. [RC_IITP.IS_V7.9 §§5–6 pp.15–18; RC_TXPS.EC_V02 §2.1 p.4] */
export function transitionState(current: string, next: string): InvoiceSubject {
    if (!isInvoiceSubject(current) || !isInvoiceSubject(next) || !invoiceSubjectTransitions[current].includes(next))
        throw new ControlValidationError('subject', 'STATE_INVALID_TRANSITION', 'invoice subject transition is not permitted', `${current}->${next}`);
    return next;
}
