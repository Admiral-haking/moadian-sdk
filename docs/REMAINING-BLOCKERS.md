# Remaining blockers — 0.4.1

These are explicit external/operator prerequisites, not hidden fallback paths:

1. A matching X.509 signing certificate is absent from the current operator
   checkout. The SDK will not build an `x5c` value from a public-key identifier
   or fabricate a certificate.
2. RC_TICS authentication/payment text is available in the operator corpus
   but is not packaged; RC_DCPS acceptance material and official trust-anchor
   evidence are absent. The four residuals are documented in
   `RESIDUAL-UNKNOWNS.md`.
3. A real invoice and durable tax-ID serial allocation were not supplied.
4. The verification policy for this run permits simulation/mock transport only.
   Therefore no production invoice or payment write is attempted.

The local task is not blocked: build, tests, package inspection and mutation
smoke are runnable offline. Live sandbox/production verification is a separate
operator-authorized activity after certificate and authority data are provided.
