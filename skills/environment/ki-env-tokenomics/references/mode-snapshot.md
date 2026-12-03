---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode SNAPSHOT

Take one token snapshot under [the snapshot standard](standard-snapshot.md), only when the owner has asked for it or on a cadence the owner has set ([4.1](standard-snapshot.md#41-authority-and-privacy)).

1. **Set the window:** seven days to a stated UTC end, normally now, and the kind: `weekly`, `asked` or `baseline`. Find the previous snapshot's stem.
2. **Collect on each machine:** run the collection scripts the store's current baseline holds, on each machine whose agents are in scope, reading that machine's runtime logs as its runtime adapter describes: the per-machine collector with the window's end and length, then the merge-and-render script over the machines' totals files. Adjust only what the scripts say is the estate's own, such as how an agent is named from its project folder and the host's wake markers. A planned `ki tokens` command in `tools-ki` will replace these scripts: it collects, merges and renders under the standard and writes no findings, so steps 4 and 6 stay with this mode.
3. **Shape the data file:** bring the merged output to [the data format](standard-snapshot.md#47-data-format): add `schema`, `kind`, `taken`, `method`, `previous`, each agent's `account`, the `accounts` block and `changes`, keep the ten heaviest sessions as `top_sessions`, and drop any one-off cut the scripts emit.
4. **Write the report:** Since the last snapshot, then Headline findings, the [tables](standard-snapshot.md#45-breakdowns), Recommendations ranked by estimated weighted saving with a confidence each, and Method with its gaps.
5. **Check it** against [A good snapshot](standard-snapshot.md#48-a-good-snapshot), and place the two files under [the folder layout](standard-snapshot.md#46-folder-layout), committing them as the store's own rules require.
6. **Route the findings:** send each to its owner under [Findings and their owners](standard-snapshot.md#49-findings-and-their-owners). Change nothing else; a post outside the estate's own repositories waits for the owner's word on its exact text.
