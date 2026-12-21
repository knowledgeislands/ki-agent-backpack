---
name: ki-delegation
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: agentic-ecosystems
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Govern agent delegation: routine background runs on the agent host's own subagents (run packet, prompt shape,
  authority footers, applying decisions, concurrency, monitoring) and durable packets for approved high-risk handoffs.
  Use when delegating to background agents or writing a delegation brief; `ki-coordination` governs the coordinating
  work.
argument-hint: 'audit <repo> | conform <repo> | educate <work-item> | help | refresh'
---

# Knowledge Islands delegation standard

`ki-delegation` owns two runtime-neutral contracts for delegating Knowledge Islands work to agents:

- **Background runs** - routine delegation to background agents: detachment, the run packet with its working-area marks, prompt shape with its lean brief, its model (Sonnet by default, Opus only where the brief says why) and its run cap (about 100 tool calls or one compaction, then a state file and a fresh run), authority tiers and their footers and grants, the always-ask list and outward-action rules every agent keeps, accountability for delegated work, carrying holds and guards through, tidying a run's leftovers, applying decisions, coordination, concurrency and monitoring, on the subagents of the session's own agent host, within the repositories its package names, never another session. Every agent report is an owner report in the shape the [`ki-coordination` standard](../../work/ki-coordination/references/standard-reporting.md#42-owner-report) sets. Read [the background-run standard](references/standard-background-runs.md) before starting or briefing a background agent. The coordinating work that starts runs - territory work or Project work, its responsiveness, report forms, glyph banner, openers, bootstrap, decision classes and working rules - is governed by [`ki-coordination`](../../work/ki-coordination/references/standard-coordination.md), which depends on this skill.
- **Delegation packets** - the durable, reviewable brief for an approved high-risk handoff, embedded in its work record. Read [the delegation-packet standard](references/standard-delegation-packets.md) before designing a packet.

[The generated rubric](references/rubric.md) carries the mechanical and judgment criteria, and [the sources](references/sources.md) the refresh review.

It does not select work, authorise execution, accept results, or transfer work between repositories. It sets a run's default model and length cap and leaves the model-purpose taxonomy to [`ki-env-tokenomics`](../../environment/ki-env-tokenomics/SKILL.md). Each agent host keeps its own runtime mechanics; this skill names one only as a labelled runtime-specific example, such as Claude Code's `/rename` or its Agent tool's `model` values.

Use a packet only when an approved delegated change has enough mutation risk, cross-agent handoff, or later audit need that its fixed decisions and authority boundaries must be durable. Every background run, with or without a packet, follows the background-run standard.

## Operating modes

Carries the universal **AUDIT · CONFORM · EDUCATE · REFRESH** modes.

Invoked as `help` / `-h` / `?`, it explains this boundary and stops.

### Mode AUDIT

Run `ki repo audit --skill ki-delegation --repo <repo>`.

The native rubric checks that this skill's authority footers exist, grant exactly their tier and carry the rule that confidential is never made public and the rule that nothing is posted in the owner's name outside their own repositories without their express permission for that post, which no brief can grant and over which no brief's body prevails, that each grant lifts only its own ban and that the machine grant never installs new software, then reviews run prompts against the background-run standard.

For durable packets, a roadmap record opts in by carrying `## Delegation` with both `### Locked decisions` and `### Escalate` sections plus a worker brief. The rubric checks the mechanically legible packet shape, then reviews whether packet activation, locked decisions, authority, isolation, escalation boundaries, return contract, and verification gates are actually sound.

Ordinary `## Delegation` plan notes without the packet marker remain under [`ki-work-roadmap`](../../work/ki-work-roadmap/SKILL.md) and are not a failure here.

### Mode CONFORM

Run `ki repo conform --skill ki-delegation --repo <repo> --dry-run` before applying it.

CONFORM makes no authored packet-content change.

It never creates a packet or run prompt, chooses a worker or model, invents a locked decision, alters an escalation boundary, or grants execution authority.

### Mode EDUCATE

For a background run, explain the run packet and prompt shape, and offer [the run-prompt skeleton](assets/run-prompt.md) with the right footer.

For one explicitly selected approved work record, explain or add the packet shape from [the delegation-packet standard](references/standard-delegation-packets.md).

Ask the delegating owner or planner to supply every semantic value; EDUCATE never guesses the delegation design or its authority tier.

### Mode REFRESH

**Precondition:** REFRESH writes only this canonical skill under `ki-agent-backpack`.

When invoked from an installed copy, stop and redirect to the backpack.

Read [the sources](references/sources.md), compare delegation practice and its sources against both standards and the rubric, then update the source review in the same commit as any normative change.

### Mode HELP

Explain the two contracts and when a packet is added to a run, delegating to the agent host's own subagents, coordinating work and its bootstrap in `ki-coordination`, the work package in [`ki-work-package`](../../work/ki-work-package/SKILL.md), Orca workers, when the owner asks for them, in Orca's own `orchestration` skill, subagent roles in [`ki-subagents`](../ki-subagents/SKILL.md), and model-purpose policy in `ki-env-tokenomics`.

## Notes

- A packet makes a high-risk runtime handoff durable, authority-bounded, and reviewable; it is not a separate execution lifecycle.
- An agent writes its report into its run packet, `$TMPDIR/ki-agents/<run>/`, beside the run's brief and outside every repository, or returns it as its final message, and the session that started it homes each outcome in the change document it reaches in the package of the reporting work named in the brief, or in a record, and each query in that change document's Open section; `ki-work-package` owns the package's closed list, entry points and tidy rules, and whatever the agent host keeps of the run is runtime only. A run report carrying a query closes its queries with the `ki-coordination` reply block, grouped by priority with each line's confidence, and closes with the glyph banner. Neither the packet nor the package is a Decision Record: in-force decisions are consolidated into their durable owner, and a prompt or record describes a decision by what it decided and its date, never by its number.
- Work lands, then is reviewed: within a remit from change documents worked through together, high-confidence or reversible work lands on `main` without waiting for the owner, a pull request only where something major is at stake and destructive work only on their word, and the work each unattended run or batch lands goes into its theme record, under [Landing, then review](references/standard-background-runs.md#462-landing-then-review).
- Coordinating work's Summary, recap since the mark and full summary are `ki-coordination`'s forms; each is an owner report in `ki-coordination`'s shape, and [`ki-work recap`](../../keystone/ki-work/SKILL.md) stays the single-session summary.
- The local rubric is the materialised domain contract; generic execution, reporting, transaction safety, and publication remain owned by `ki`.
