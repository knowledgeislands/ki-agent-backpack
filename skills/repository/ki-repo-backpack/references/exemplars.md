---
ki-document-type: exemplars@2026-11-17T00:55:00Z
---

# Compatible backpack exemplars

Worked examples of the source-backpack container and its installed compatible payload. They illustrate the [standard](standard-compatible-backpack.md) and add no requirements.

## Source-backpack layout

The four shelves stay visible in source even when a shelf is intentionally empty:

```text
skills/
  README.md
  foundations/
    ki-authoring/
      SKILL.md
subagents/
  README.md
  governance/
    ki-skills-lead.md
evals/
  README.md
  scenarios/
hooks/
  README.md
  plan-stamp/
    plan-stamp.sh
    plan-stamp.test.ts
CLAUDE.md
ROADMAP.md
.ki.toml
```

Semantic grouping beneath `skills/` is valid; capability identity still comes from the leaf directory and its `SKILL.md` name. MCP servers stay in independently released `mcp-*` repositories, off the shelves.

## Installed compatible payload

The verified archive publishes only the supported capability-bearing directories:

```text
<installed owner>/<installed repository>/
  skills/
  subagents/
  hooks/
```

The installed path supplies backpack identity and physical source. Runtime discovery links are separate, host-managed activation state pointing into this verified installation, never at a source checkout.

## Backpack declaration

A source backpack declares its capability namespace in `[skills.ki-repo-backpack]`:

```toml
[skills.ki-repo]

[skills.ki-repo-backpack]
prefix = "ki"

[skills.ki-skills]
```

CONFORM may append a keyless marker when only the table is missing ([4.7](standard-compatible-backpack.md#47-backpack-declaration)); it cannot infer the prefix, and missing, prefix-less or unsafe configuration stays a manual case.
