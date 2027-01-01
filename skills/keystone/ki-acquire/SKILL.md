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
  Lead the Acquire guild and govern knowledge capture: supplied scope, honest coverage, faithful preservation, verified
  destinations and staging in a port. Use for common acquisition rules; to import or audit Granola meetings (read-only
  MCP, taken by time after `processed_until`, waiting meetings, folder routing, whole transcripts and screenshots, one
  capture per meeting); to capture or audit Claude and Codex sessions or ChatGPT conversations (no importer; digest or
  full-thread, routing, end point in README front matter); and for `pulse`: capture a submitted link, scan bounded public
  sources for what changed, or triage signals. Harbour's `ki-muninn` runs the Granola import; source deletion is never
  the importer's, and each provider reference sets who deletes.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | pulse capture <source> | pulse scan <query> | pulse triage | refresh'
---

# Knowledge acquisition

Read [the common acquisition standard](references/standard-acquisition.md), then the receiving repository's capture entry point and only the applicable source route. Keep capture simple: establish scope, find any existing capture, route, preserve, verify and report. Curating captures into cards, and dispatch, belong to Harbour (cairn.harbour).

This skill owns the common capture contract and leads the Acquire guild, which brings knowledge in from outside; its provider references add source completeness and capability rules, repository guides supply local paths, publication authority and environment steps, and Knowledge Islands owns the durable lifecycle and rationale. The [generated rubric](references/rubric.md) holds the review criteria. This skill accepts no repository configuration properties.

The Acquire guild has no members besides this lead. [`ki-exchange-dynamics`](../../authoring/ki-exchange-dynamics/SKILL.md), which analyses a captured conversation or meeting, belongs to the Authoring guild. Executable importers live outside the backpack: Harbour's muninn (krisb/ki-cairn-harbour, `packages/ki-muninn/`) runs the Granola import, and a `chatgpt` provider capture has no executable importer: the receiving repository's capture route governs it.

Each provider's capture contract is a reference loaded only for that provider, after the common standard: [the Granola provider reference](references/standard-provider-granola.md) for Granola meetings, and [the `chatgpt` provider reference](references/standard-provider-chatgpt.md) for readable conversations from that provider. Each closes with its execution and mode notes, which add to the modes below.

For owner-selected Claude or Codex full-session capture, read [the agent-session acquisition guidance](references/standard-agent-session-acquisition.md), which owns exception-based session import; [`ki-env-housekeeping`](../../environment/ki-env-housekeeping/SKILL.md) retains inventory, memory and cleanup in its Claude and ChatGPT runtime references.

## Operating modes

For `help`, `-h`, `?` or no recognised mode, explain the contract, modes and provider off-ramps without capturing anything; offer a mode choice only in an interactive session.

### Mode AUDIT

Run `ki repo audit --skill ki-acquire --repo <repo>`, then review supplied capture evidence against the standard and, for a provider capture, its provider reference and rubric family. The mechanical audit does not prove fidelity; missing evidence stays a named gap. Do not contact a provider merely to complete an audit.

### Mode CONFORM

Run AUDIT, then `ki repo conform --skill ki-acquire --repo <repo> --dry-run`. The host may regenerate rubric publication. This mode does not choose routes, rewrite source bytes, publish captures or retire sources.

### Mode EDUCATE

Explain the common workflow and the repository's capture entry point, and provider-specific completeness from its provider reference. Do not acquire content to demonstrate the contract.

### Mode PULSE

`pulse capture <url-or-source> [reason]`, `pulse scan <interest-or-query> [sources]` or `pulse triage [current-signals]` runs one bounded, on-demand pulse and keeps no standing state. Follow [the pulse reference](references/mode-pulse.md). [`ki-radar`](../../agentic-ecosystems/ki-radar/SKILL.md) owns durable landscape posture.

### Mode REFRESH

REFRESH writes only in the canonical `ki-agent-backpack` repository; from an installed copy, stop and redirect there. Read [the sources](references/sources.md), compare the durable acquisition model and actual capture practice, then make and verify the smallest correction. Provider capability refresh follows each provider reference's REFRESH note and its sources' quarterly cadence.
