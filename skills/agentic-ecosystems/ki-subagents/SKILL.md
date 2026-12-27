---
name: ki-subagents
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: agentic-ecosystems
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Define, audit or write KI subagent roles: runtime-neutral identity, delegation purpose, instructions, lane,
  grounding, hand-offs, orchestration and evidence, and their native agent files, Claude Code Markdown/YAML and Codex TOML,
  with their source shape and fields. Use `ki-agentic-ecosystems` for what a subagent is and `ki-skills` for a SKILL.md.
argument-hint: 'audit [agent-or-dir] | conform [agent] | educate [description] | refresh | help'
---

# KI subagents

## Position

What a subagent is, in the industry's sense, is `ki-agentic-ecosystems`' [subagent card](../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.subagent.md); this skill says how to define a role one takes and run it, the practice rather than the vocabulary.

This is the runtime-neutral parent for a subagent role. It owns the role's stable identity, selection purpose, core instructions, lane, grounding, hand-offs, orchestration intent, and evidence that selecting the role improves an outcome. Its portable rules own no runtime field, file extension, activation, effective setting, or execution claim. It does own the role register and the install run that places every registered role into a host by an agent run, since no `ki` tool surface serves subagent roles.

It is a family lead: each runtime's projection is a runtime reference in this skill, its text under a Runtime binding heading, loaded only for that runtime. The [`claude` runtime reference](references/standard-runtime-claude.md) projects an approved role into Markdown/YAML; that file is the designated primary projection and carries the role record, as the [record and projections](references/standard-portable-subagents.md#43-record-and-projections) section sets out. The [`chatgpt` runtime reference](references/standard-runtime-chatgpt.md) projects it into standalone TOML. Choose a runtime reference only after this semantic work is explicit; do not copy one runtime's fields into the other.

## Runtime binding

Each runtime's own sense of a subagent is on its vendor card: Anthropic's [subagent card](../../keystone/ki-agentic-ecosystems/knowledge/vendors/anthropic/anthropic.subagent.md) and OpenAI's [subagent card](../../keystone/ki-agentic-ecosystems/knowledge/vendors/openai/openai.subagent.md).

- **Claude Code.** The backpack currently preserves candidate Claude source files under `subagents/`, but the host does not publish them to `.claude/agents` or consume its advertised `subagents` path. A clean audit therefore proves only a repository-owned source payload. Installation, selection precedence, activation, effective permissions, and execution are unavailable without a host and authorised runtime evidence path. The CLAUDE checks audit Claude source definitions only, never portable semantics, skills or effective runtime state.
- **Codex.** Codex reads custom agent files from `.codex/agents/` or `~/.codex/agents/`, but the `ki` host has no Codex subagent capability/path or generic publisher. Only an authorised candidate source payload may be inspected; publication, installation, activation, effective model/profile/MCP state, and execution are unavailable and must be routed to a future host/runtime integration. Do not write `.codex/agents/`, user-home configuration, or host payload paths; no publisher currently exists.

Roles reach either runtime only through the install run in [register and install](references/standard-portable-subagents.md#45-register-and-install); no `ki` tool surface is to be added for them.

## Operating modes

The universal four **AUDIT · CONFORM · EDUCATE · REFRESH**, with HELP; EDUCATE here also writes a new agent.

### Mode AUDIT

1. Establish the role's identity, purpose and delegation cues without naming a runtime.
2. Review the core instructions for a bounded lane, grounding-before-action, explicit hand-offs, and intended orchestration.
3. Record evidence from representative work that the role was selected appropriately and improved the result. Source shape alone is not outcome evidence.
4. Check that every role source is registered (REGISTER-1): the backpack's `subagents/_index.md` links each one, so the install run picks every one up.
5. Run `ki repo audit --skill ki-subagents --repo <path>`. Besides REGISTER-1, it checks the native source of each runtime the repository's `supported_runtimes` names, under that runtime's reference: CLAUDE for Markdown/YAML under `subagents/`, CODEX for TOML under `.codex/agents/`. A runtime's checks also run where its sources are found or the table sets its key, `claude_sources` or `chatgpt_sources`, and wherever `supported_runtimes` cannot be read; otherwise they are not applicable. Audit results concern only physical candidate source files: report source evidence separately from all runtime claims, since a pass never establishes that a runtime discovered, selected, or ran an agent.
6. Installation is the install run's, from the register, under [register and install](references/standard-portable-subagents.md#45-register-and-install); route activation, effective configuration, and execution to an authorised host/runtime evidence owner.

### Mode CONFORM

Run AUDIT first. Repair portable role prose and evidence without adding native fields or publishing a runtime artifact. A native projection requires the matching runtime reference and host authority: correct only its source definition, through its responsible author, then rerun its runtime checks. No CONFORM operation publishes an agent; placing a role in a host is the install run's work, driven from the register.

### Mode EDUCATE

Explain the portable semantic boundary, each runtime reference's native source boundary and the host-unavailable status, without publishing an agent. To write a new agent, establish the semantic definition first, then author a runtime's source form under its runtime reference, with the [projection examples](references/exemplars.md), only when a backpack source payload is intended. Do not claim that writing it installs or activates an agent.

### Mode REFRESH

**Precondition:** REFRESH writes only in the canonical `ki-agent-backpack` source checkout. From an installed copy, stop and route the source refresh to that backpack — or, for a pattern recurring across bases, route it through [`ki-repo-kb`](../../repository/ki-repo-kb/SKILL.md)'s IMPROVE mode instead.

Refresh the portable role contract from local decisions and recorded outcome evidence. For each runtime reference, re-fetch that runtime's subagent documentation listed in [the sources](references/sources.md), compare native field and source-discovery claims with the reference and the TypeScript items, then regenerate the publication with `ki dev skill rubric ki-subagents --write`. Keep each runtime's source claims in its own reference and portable semantics in the portable standard. Do not infer host publication or runtime activation from the source documentation.

### Mode HELP

Invoked as `help`, `-h` or `?`, or with no recognisable mode, explain the parent, its semantic boundary, its runtime references, and its modes, then stop, taking no action; only in an interactive session also offer the mode choice through the host's question tool, prompting for any `argument-hint` target the chosen mode shows.

## Notes

- Run the host audit, then judge. Structured items own the mechanical layer; the model owns the judgment layer.
- A WARN is not a FAIL. Length and the third-person-description heuristic are recommendations: report them, but an agent can ship over a soft cap with a reason.
- For a `SKILL.md` use [`ki-skills`](../../keystone/ki-skills/SKILL.md).

## References

- [Portable role standard](references/standard-portable-subagents.md)
- [`claude` runtime reference](references/standard-runtime-claude.md)
- [`chatgpt` runtime reference](references/standard-runtime-chatgpt.md)
- [Projection examples](references/exemplars.md)
- [Rubric](references/rubric.md)
- [Sources](references/sources.md)
