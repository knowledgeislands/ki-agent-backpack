# D12 migration

This file holds the temporary adjustments to [the D12 standard](standard-dodecakrisis.md), [the mailbox standard](standard-mailbox.md) and [the learning standard](standard-learning.md), so that they describe only the final state. Read the standards first; they win wherever the two differ. Delete each line once its condition is met, and this file whole once it is empty, with no edit to the standards.

| Adjustment | Until |
| --- | --- |
| The Docket has no binding: no mode makes, moves or reads Docket items, and an existing `<root>/12 Docket` label is left as it stands and is not reported as extra. Rule 8 stays a rule of the concept only | The owner answers DOCKET-HOME |
| D12 writes to a mailbox only once its server reports the protected list enforced with the owner's first entries set, so until then every mode stays read-only or a dry run | Each server reports its protected list enforced, and D12 reads it |
| `ki-muninn`'s `d12 sweep` and `d12 learn` run only as guarded dry runs; the Deposit routes' capture folders, the `eml.txt` form and the Short-lived sweep's `age` field follow there | Harbour's `ki-muninn` runs them with an approval |
| `mcp-m365`'s sign-in lacks the mailbox-settings scopes, so a Microsoft 365 mailbox can be audited but not conformed, swept or learnt from | The owner signs `hnr-mcp-m365` in again with those scopes |
