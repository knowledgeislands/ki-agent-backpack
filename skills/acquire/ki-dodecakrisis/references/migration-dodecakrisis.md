# D12 migration

This file holds the temporary adjustments to [the D12 standard](standard-dodecakrisis.md), [the mailbox standard](standard-mailbox.md) and [the learning standard](standard-learning.md), so that they describe only the final state, as set under MIGRATION-OVERLAY. Read the standards first; they win wherever the two differ. Delete each line once its condition is met, and this file whole once it is empty, with no edit to the standards.

| Adjustment | Until |
| --- | --- |
| The Docket has no binding: no mode makes, moves or reads Docket items, and an existing `<root>/12 Docket` label is left as it stands and is not reported as extra. Rule 8 stays a rule of the concept only | The owner answers DOCKET-HOME |
| D12 is being taken forward now, led in Harbour (cairn.harbour, D12-NOW). The tool gaps are under way, not a hold: the protected list (T1) landed in `mcp-gsuite` and `mcp-m365` on 22 November 2026 and is live on the machine that runs them, but D12 writes to a mailbox only once its server reports the list enforced with the owner's first entries set, so until then every mode stays read-only or a dry run | Each server reports its protected list enforced, and D12 reads it |
| `ki-muninn`'s `d12 sweep` and `d12 learn` are Harbour's, built there and running as guarded dry runs; the Deposit routes' capture folders, the `eml.txt` form and the Short-lived sweep's `age` field follow there | Harbour's `ki-muninn` runs them with an approval |
| `mcp-m365`'s rule, category and change tools (T3) landed on 22 November 2026 and are live on the machine that runs them, but its sign-in still lacks the mailbox-settings scopes (T4), so a Microsoft 365 mailbox can be audited but not conformed, swept or learnt from | The owner signs `hnr-mcp-m365` in again with those scopes |
