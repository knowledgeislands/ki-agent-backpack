---
name: ki-subagents
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: agentic-ecosystems
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Define or assess runtime-neutral KI subagent roles: identity, delegation purpose, instructions, lane,
  grounding, hand-offs, orchestration, and evidence. Use before a native projection; use `ki-subagents-claude`
  or `ki-subagents-chatgpt` for runtime files, and `ki-agentic-ecosystems` for what a subagent is.
argument-hint: 'audit | conform | educate | refresh | help'
---

# KI subagents

## Position

What a subagent is, in the industry's sense, is `ki-agentic-ecosystems`' [subagent card](../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.subagent.md); this skill says how to define a role one takes and run it, the practice rather than the vocabulary.

This is the runtime-neutral parent for a subagent role. It owns the role's stable identity, selection purpose, core instructions, lane, grounding, hand-offs, orchestration intent, and evidence that selecting the role improves an outcome. It owns no runtime field, file extension, activation, effective setting, or execution claim. It does own the role register and the install run that places every registered role into a host by an agent run, since no `ki` tool surface serves subagent roles.

It is a family lead: each runtime's projection belongs in a runtime reference in this skill, its text under a Runtime binding heading. Its current runtime members are `ki-subagents-claude` and `ki-subagents-chatgpt`.

Use [`ki-subagents-claude`](../ki-subagents-claude/SKILL.md) to project an approved role into Claude Code Markdown/YAML; that file is the designated primary projection and carries the role record, as the [record and projections](references/standard-portable-subagents.md#43-record-and-projections) section sets out. Use [`ki-subagents-chatgpt`](../ki-subagents-chatgpt/SKILL.md) to project it into Codex standalone TOML. Choose the adapter only after this semantic work is explicit; do not copy one runtime's fields into the other.

## Operating modes

### Mode AUDIT

1. Establish the role's identity, purpose and delegation cues without naming a runtime.
2. Review the core instructions for a bounded lane, grounding-before-action, explicit hand-offs, and intended orchestration.
3. Record evidence from representative work that the role was selected appropriately and improved the result. Source shape alone is not outcome evidence.
4. Check that every role source is registered (REGISTER-1): the backpack's `subagents/_index.md` links each one, so the install run picks every one up.
5. Route native serialization and source-payload checks to the selected adapter. Installation is the install run's, from the register, under [register and install](references/standard-portable-subagents.md#45-register-and-install); route activation, effective configuration, and execution to an authorised host/runtime evidence owner.

### Mode CONFORM

Repair only portable role prose and evidence. Do not add native fields or publish a runtime artifact here. A native projection requires the matching adapter and host authority.

### Mode EDUCATE

Explain the portable semantic boundary and its adapter off-ramps without authoring a native projection.

### Mode REFRESH

**Precondition:** REFRESH writes only in the canonical `ki-agent-backpack` source checkout. From an installed copy, stop and route the source refresh to that backpack.

Refresh this role contract from local decisions and recorded outcome evidence. Runtime specifications belong only to adapter source lists.

### Mode HELP

Explain the parent, its semantic boundary, its adapters, and its modes, then stop.

## References

- [Portable role standard](references/standard-portable-subagents.md)
- [Rubric](references/rubric.md)
- [Sources](references/sources.md)
