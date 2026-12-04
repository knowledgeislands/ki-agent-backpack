---
ki-document-type: mode@2026-11-17T00:55:00Z
ki-revised: 2026-12-04T21:10:00Z
---

# Mode SNAPSHOT

Take one token snapshot under [the snapshot standard](standard-snapshot.md), only when the owner has asked for it or on a cadence the owner has set ([4.1](standard-snapshot.md#41-authority-and-privacy)).

Run it with `ki tokens`, which needs ki 0.19.0 or later: check `ki --version`. A package manager may still serve an older ki without `tokens`, and a rig may run ki from the tools-ki checkout until its package catches up. The command applies the standard's method and writes no findings, so reading the figures into findings and routing them stay with this mode.

1. **Set the window:** seven days to a stated UTC end, normally now, and the kind: `weekly`, `asked` or `baseline`. Find the previous snapshot's stem; the command names it from the store's folder.
2. **Collect on each machine:** run `ki tokens collect --machine <name> --end <UTC end> --output <file>` on each machine whose agents are in scope. It reads only that machine's own runtime logs, as its runtime adapter describes, and each machine's file is its own totals, never another's logs.
3. **Merge the machines:** pass the other machines' files to `ki tokens merge <file>...` with this machine's own, or give them to the next step, which merges them. Use the same `--end` everywhere, since a merge refuses windows that differ.
4. **Report:** `ki tokens report <data file>` draws [the tables](standard-snapshot.md#45-breakdowns) and the change since the previous snapshot. Read the figures, then write Headline findings and Recommendations ranked by estimated weighted saving with a confidence each, and fill `changes` in the data file under [the data format](standard-snapshot.md#47-data-format). The command writes none of these.
5. **Snapshot:** `ki tokens snapshot [<other machine's file>...] --kind <kind>` previews the stem, the destination paths and the report, and writes nothing. With `--write` it places `<stem>.json` and `<stem>.md` in the store's working tree without committing, refusing a stem already there. Whoever keeps the folder commits them under the store's own rules.
6. **Check it** against [A good snapshot](standard-snapshot.md#48-a-good-snapshot), then add the findings and recommendations to the report.
7. **Route the findings:** send each to its owner under [Findings and their owners](standard-snapshot.md#49-findings-and-their-owners). Change nothing else; a post outside the estate's own repositories waits for the owner's word on its exact text.
