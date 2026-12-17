---
name: ki-acquire
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: keystone
ki-leads: acquire
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Lead the Acquire guild and govern source-independent knowledge capture: supplied scope, honest coverage, faithful
  preservation, verified destinations and staging in a port. Use for common acquisition rules, and for `pulse`: capture
  a submitted link, scan bounded public sources for what changed, or triage signals; `ki-acquire-chatgpt` and
  `ki-acquire-granola` own their providers' contracts.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | pulse capture <source> | pulse scan <query> | pulse triage | refresh'
---

# Knowledge acquisition

Read [the common acquisition standard](references/standard-acquisition.md), then the receiving repository's capture entry point and only the applicable source route. Keep capture simple: establish scope, find any existing capture, route, preserve, verify and report. Curating captures into cards, and dispatch, belong to Harbour (cairn.harbour).

This skill owns the common capture contract; provider skills add source completeness and capability rules. Repository guides supply local paths, publication authority and environment steps. Knowledge Islands owns the durable lifecycle and rationale. Executable importers live outside the backpack: Harbour's muninn (krisb/ki-cairn-harbour, `packages/ki-muninn/`) runs the acquisition the [`ki-acquire-granola`](../../acquire/ki-acquire-granola/SKILL.md) and [`ki-acquire-chatgpt`](../../acquire/ki-acquire-chatgpt/SKILL.md) provider skills govern, which `ki acquire` in tools-ki ran until 5 November 2026, and will run as `ki muninn` once tools-ki's `ki-<name>` extension mechanism, KI-TOOL-KI-CLI-176, lands. The [generated rubric](references/rubric.md) holds the review criteria. This skill accepts no repository configuration properties.

This skill leads the Acquire guild, which brings knowledge in from outside. Its members: `ki-acquire-chatgpt` and `ki-acquire-granola` for each provider's capture contract, and [`ki-dodecakrisis`](../../acquire/ki-dodecakrisis/SKILL.md) for sorting a mailbox before Deposit. [`ki-exchange-dynamics`](../../authoring/ki-exchange-dynamics/SKILL.md), which analyses a captured conversation or meeting, belongs to the Authoring guild. The PULSE mode below discovers and triages current signals.

For owner-selected Claude or Codex full-session capture, read [the agent-session acquisition guidance](references/standard-agent-session-acquisition.md). It owns exception-based session import; [`ki-env-housekeeping-claude`](../../environment/ki-env-housekeeping-claude/SKILL.md) and [`ki-env-housekeeping-chatgpt`](../../environment/ki-env-housekeeping-chatgpt/SKILL.md) retain inventory, memory and cleanup.

## Operating modes

For `help`, `-h`, `?` or no recognised mode, explain the contract, modes and provider off-ramps without capturing anything; offer a mode choice only in an interactive session.

### Mode AUDIT

Run `ki repo audit --skill ki-acquire --repo <repo>`, then review supplied capture evidence against the standard. The mechanical audit does not prove fidelity; missing evidence stays a named gap. Do not contact a provider merely to complete an audit.

### Mode CONFORM

Run AUDIT, then `ki repo conform --skill ki-acquire --repo <repo> --dry-run`. The host may regenerate rubric publication. This mode does not choose routes, rewrite source bytes, publish captures or retire sources.

### Mode EDUCATE

Explain the common workflow and the repository's capture entry point, and route provider-specific completeness to its skill. Do not acquire content to demonstrate the contract.

### Mode PULSE

`pulse capture <url-or-source> [reason]`, `pulse scan <interest-or-query> [sources]` or `pulse triage [current-signals]` runs one bounded, on-demand pulse and keeps no standing state. Read [the pulse reference](references/mode-pulse.md) and follow it; it loads [the Pulse standard](references/standard-pulse.md). [`ki-radar`](../../agentic-ecosystems/ki-radar/SKILL.md) owns durable landscape posture.

### Mode REFRESH

REFRESH writes only in the canonical `ki-agent-backpack` repository; from an installed copy, stop and redirect there. Read [the sources](references/sources.md), compare the durable acquisition model and actual capture practice, then make and verify the smallest correction. Provider capability refresh stays with its provider skill.
