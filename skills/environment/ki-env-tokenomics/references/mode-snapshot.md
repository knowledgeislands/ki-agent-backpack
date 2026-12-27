---
ki-document-type: mode@2026-11-17T00:55:00Z
ki-revised: 2026-12-04T21:22:00Z
---

# Mode SNAPSHOT

Take one token snapshot under [the snapshot standard](standard-snapshot.md), only when the owner has asked for it or on a cadence the owner has set ([4.1](standard-snapshot.md#41-authority-and-privacy)).

Run it with `ki tokens`, which needs ki 0.19.0 or later: check `ki --version`. A package manager may still serve an older ki without `tokens`, and a rig may run ki from the tools-ki checkout until its package catches up. The command applies the standard's method and writes no findings, so reading the figures into findings and routing them stay with this mode.

1. **Set the window:** seven days to a stated UTC end, normally now, and the kind: `weekly`, `asked` or `baseline`. The command names the previous snapshot's stem from the store's folder.
2. **Collect on each other machine:** run `ki tokens collect --machine <name> --end <UTC end> --output <file>` on each other machine whose agents are in scope. It reads only that machine's own runtime logs, as its runtime reference describes, and each machine's file is its own totals, never another's logs. Use the same `--end` everywhere, since a merge refuses windows that differ.
3. **Preview:** on the machine that takes the snapshot, `ki tokens snapshot <other machines' files>... --kind <kind> --end <UTC end>` collects that machine's own totals, merges the others' files, names the stem and the previous snapshot, and prints the destination paths and the report: the change since the previous snapshot, [the tables](standard-snapshot.md#45-breakdowns) and the method. It writes nothing. `ki tokens merge` combines machines' files alone, but its output names no previous snapshot.
4. **Write:** the same command with `--write` places `<stem>.json` and `<stem>.md` in the store's working tree without committing, refusing a stem already there.
5. **Read the figures:** fill `changes` in `<stem>.json` under [the data format](standard-snapshot.md#47-data-format), and add Headline findings and Recommendations, ranked by estimated weighted saving with a confidence each, to `<stem>.md`. The command writes none of these; `ki tokens report <stem>.json` prints its report again.
6. **Check it** against [A good snapshot](standard-snapshot.md#48-a-good-snapshot). Whoever keeps the folder then commits the two files under the store's own rules.
7. **Route the findings:** send each to its owner under [Findings and their owners](standard-snapshot.md#49-findings-and-their-owners). Change nothing else; a post outside the estate's own repositories waits for the owner's word on its exact text.
