---
name: ki-keystone
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: baseline
ki-guild: keystone
ki-leads: keystone
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Lead the Keystone guild, the guild of guilds: the guild map of every KI skill, where a session starts in a repository,
  and the rule for joining Keystone. Use to find which guild and lead skill own a piece of work, to audit a skill
  collection's guild tree, or for `bootstrap`, first-time KI setup and activation through the `ki` CLI; `ki-skills` owns
  guild rules and skill shape.
argument-hint: 'audit <repo> | bootstrap | conform <repo> | educate <repo> | help | refresh'
---

# Keystone

Keystone is the guild of guilds: it holds what every other guild rests on, and each guild's lead. This skill mostly signposts. Find the guild whose purpose fits the work, open its lead, and let the lead disclose the member you need. [The Keystone standard](references/standard-keystone.md) holds the rules this skill audits; `ki-skills`' guilds standard sets what a guild and a lead are.

## Where to start

A session starts from the work it is given, through two skills:

- **`ki-coordination`** when it is opened on a piece of work: its opener, `Bootstrap <id> ... under ki-coordination`, picks the work package up, and its reply forms set how every session replies, opened or not.
- **`ki-work`** to choose, plan, deliver, accept or recap work: `next` when nothing is chosen yet, and its other subcommands from there.

From there the guild map below finds the lead for whatever the work touches: `ki-repo` for the repository and the skills it declares, `ki-authoring` for anything written down, and `ki-agentic-ecosystems` for the words.

On a machine not yet set up, or when a skill will not activate, start with this skill's BOOTSTRAP mode below.

## The guilds

Each guild's purpose, in a line:

| Guild | What it is for |
| --- | --- |
| Keystone | What every other guild rests on, and each guild's lead |
| Repository | The repository contract and each kind of repository's structure |
| Work | How work is chosen, planned, done, accepted and coordinated |
| Agentic ecosystems | Its words, and agents at work: subagents, delegation, and watching the field |
| Acquire | Bringing knowledge in from outside |
| Environment | Where agents run: tools and access, limits, and the state agent hosts leave |
| Design | All design, technical as well as visual: how a design is shaped, before Authoring's skills write it down |
| Authoring | Documents and writing things down: formats, READMEs, decisions, specifications, guides and diagrams |

## The guild map

Generated from every skill's frontmatter, the guild it declares and the guild it leads; never edit it by hand. Each lead is also a member of Keystone, so it appears there too.

<!-- ki-keystone:guild-map:start -->

| Guild | Lead | Members |
| --- | --- | --- |
| Keystone | `ki-keystone` | [`ki-acquire`](../ki-acquire/SKILL.md), [`ki-agentic-ecosystems`](../ki-agentic-ecosystems/SKILL.md), [`ki-authoring`](../ki-authoring/SKILL.md), [`ki-design`](../ki-design/SKILL.md), [`ki-env`](../ki-env/SKILL.md), [`ki-knowledge-graph`](../ki-knowledge-graph/SKILL.md), [`ki-repo`](../ki-repo/SKILL.md), [`ki-skills`](../ki-skills/SKILL.md), [`ki-work`](../ki-work/SKILL.md) |
| Acquire | [`ki-acquire`](../ki-acquire/SKILL.md) | [`ki-acquire-chatgpt`](../../acquire/ki-acquire-chatgpt/SKILL.md), [`ki-acquire-granola`](../../acquire/ki-acquire-granola/SKILL.md), [`ki-dodecakrisis`](../../acquire/ki-dodecakrisis/SKILL.md) |
| Agentic ecosystems | [`ki-agentic-ecosystems`](../ki-agentic-ecosystems/SKILL.md) | [`ki-agentic-bots`](../../agentic-ecosystems/ki-agentic-bots/SKILL.md), [`ki-delegation`](../../agentic-ecosystems/ki-delegation/SKILL.md), [`ki-radar`](../../agentic-ecosystems/ki-radar/SKILL.md), [`ki-subagents`](../../agentic-ecosystems/ki-subagents/SKILL.md), [`ki-subagents-chatgpt`](../../agentic-ecosystems/ki-subagents-chatgpt/SKILL.md), [`ki-subagents-claude`](../../agentic-ecosystems/ki-subagents-claude/SKILL.md) |
| Authoring | [`ki-authoring`](../ki-authoring/SKILL.md) | [`ki-decision-records`](../../authoring/ki-decision-records/SKILL.md), [`ki-diagrams`](../../authoring/ki-diagrams/SKILL.md), [`ki-exchange-dynamics`](../../authoring/ki-exchange-dynamics/SKILL.md), [`ki-guides`](../../authoring/ki-guides/SKILL.md), [`ki-specs`](../../authoring/ki-specs/SKILL.md) |
| Design | [`ki-design`](../ki-design/SKILL.md) | [`ki-design-inspiration`](../../design/ki-design-inspiration/SKILL.md), [`ki-design-system`](../../design/ki-design-system/SKILL.md) |
| Environment | [`ki-env`](../ki-env/SKILL.md) | [`ki-env-binding`](../../environment/ki-env-binding/SKILL.md), [`ki-env-binding-chatgpt`](../../environment/ki-env-binding-chatgpt/SKILL.md), [`ki-env-binding-chezmoi`](../../environment/ki-env-binding-chezmoi/SKILL.md), [`ki-env-binding-claude`](../../environment/ki-env-binding-claude/SKILL.md), [`ki-env-housekeeping`](../../environment/ki-env-housekeeping/SKILL.md), [`ki-env-housekeeping-chatgpt`](../../environment/ki-env-housekeeping-chatgpt/SKILL.md), [`ki-env-housekeeping-claude`](../../environment/ki-env-housekeeping-claude/SKILL.md), [`ki-env-tokenomics`](../../environment/ki-env-tokenomics/SKILL.md), [`ki-env-tokenomics-chatgpt`](../../environment/ki-env-tokenomics-chatgpt/SKILL.md), [`ki-env-tokenomics-claude`](../../environment/ki-env-tokenomics-claude/SKILL.md) |
| Repository | [`ki-repo`](../ki-repo/SKILL.md) | [`ki-calendars`](../../repository/ki-calendars/SKILL.md), [`ki-engineering`](../../repository/ki-engineering/SKILL.md), [`ki-git`](../../repository/ki-git/SKILL.md), [`ki-repo-backpack`](../../repository/ki-repo-backpack/SKILL.md), [`ki-repo-dotfiles-chezmoi`](../../repository/ki-repo-dotfiles-chezmoi/SKILL.md), [`ki-repo-kb`](../../repository/ki-repo-kb/SKILL.md), [`ki-repo-mcp`](../../repository/ki-repo-mcp/SKILL.md), [`ki-repo-packages`](../../repository/ki-repo-packages/SKILL.md), [`ki-repo-tools`](../../repository/ki-repo-tools/SKILL.md), [`ki-repo-website`](../../repository/ki-repo-website/SKILL.md), [`ki-repo-website-cloudflare`](../../repository/ki-repo-website-cloudflare/SKILL.md), [`ki-repo-website-content`](../../repository/ki-repo-website-content/SKILL.md), [`ki-repo-website-interactive`](../../repository/ki-repo-website-interactive/SKILL.md) |
| Work | [`ki-work`](../ki-work/SKILL.md) | [`ki-coordination`](../../work/ki-coordination/SKILL.md), [`ki-meeting`](../../work/ki-meeting/SKILL.md), [`ki-work-forge`](../../work/ki-work-forge/SKILL.md), [`ki-work-linear`](../../work/ki-work-linear/SKILL.md), [`ki-work-package`](../../work/ki-work-package/SKILL.md), [`ki-work-recurring`](../../work/ki-work-recurring/SKILL.md), [`ki-work-roadmap`](../../work/ki-work-roadmap/SKILL.md) |

<!-- ki-keystone:guild-map:end -->

## Joining Keystone

A skill joins Keystone only when it leads a guild, or when every guild rests on it, as `ki-skills` and `ki-knowledge-graph` do. A skill that serves one guild joins that guild, however widely it is used. Keystone stays minimal; `ki-skills`' guilds standard has the rest of the guild rules.

## Boundaries

- **`ki-skills`** owns what a guild and a lead are, how skills are named and how membership is declared.
- **Each lead** owns its own guild: which members it has and when to use each.
- **`ki-repo-backpack`** owns how a backpack publishes its skills, including the catalogue on its `skills/_index.md`, grouped by the same guilds.

## Operating modes

For `help`, `-h`, `?` or no recognised mode, explain Keystone, where to start, the guilds and the joining rule without changing anything; offer a mode choice only in an interactive session.

### Mode AUDIT

Run `ki repo audit --skill ki-keystone --repo <repo>`. In a repository with no skill collection, every criterion is not applicable. In a backpack, the audit checks that each skill declares its guild, that each guild has one lead in Keystone, and that the guild map is current; then review the joining rule and each lead's disclosure against [the standard](references/standard-keystone.md).

### Mode BOOTSTRAP

`bootstrap` explains first-time Knowledge Islands activation through the `ki` CLI: `ki bootstrap`, installed backpacks, user and repository skill activation, native repository operations, machine readiness for coordinating work, and local backpack development. Read [the bootstrap reference](references/mode-bootstrap.md) and follow it; it loads [the bootstrap standard](references/standard-bootstrap.md) and [the exemplars](references/exemplars.md) as needed. It changes no user or repository state. Route exact command and option questions to `ki --help`, and `.ki.toml` declarations, their resolution, the activation flow and the local registry to `ki-repo`.

### Mode CONFORM

Run AUDIT, then `ki repo conform --skill ki-keystone --repo <repo> --dry-run`. The host may regenerate the rubric publication; regenerate the guild map with `ki dev skill generate ki-keystone --write`. This mode never moves a skill between guilds; that is decided, then declared in the skill's frontmatter.

### Mode EDUCATE

Name the guild and the lead for the work in hand, from the guild map, and say where a session starts. For a new skill, say which guild it joins and why, under the joining rule.

### Mode REFRESH

REFRESH writes only in the canonical `ki-agent-backpack` repository; from an installed copy, stop and redirect there. Read [the sources](references/sources.md), compare the guild purposes and the joining rule with the sources they rest on, then make and verify the smallest correction and regenerate the guild map. For the bootstrap guidance, follow the refresh steps at the end of [the bootstrap reference](references/mode-bootstrap.md).
