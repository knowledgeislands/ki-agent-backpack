---
name: ki-skills
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: keystone
ki-depends-on: []
ki-shared-modules: [rubric]
description: >
  Create, audit, review, extract, or optimise Agent Skills. Use for SKILL.md scope, descriptions, progressive
  disclosure, scripts, references, rubrics, guild membership, or reusable capability analysis; use `ki-subagents` for
  agent roles, `ki-repo-backpack` for bundle layout, and `ki-keystone` for the guild map and which lead owns a piece of
  work.
argument-hint: 'audit <skill-or-repo> | conform <skill> | educate <description> | extract <repo> [--history <path>...] | help | optimise <skill> | refresh | review <skill-or-repo>'
---

# Knowledge Islands Skills

You are helping author or audit **Agent Skills** — directories with a `SKILL.md` (frontmatter + body), per the [Agent Skills open standard](https://agentskills.io/). This skill is the house rubric for what a _good_ skill looks like and the procedures that apply it. It governs skill _quality_, not installation: the canonical home is the **ki-agent-backpack** repository, whose `README.md` covers install and structure.

Every criterion is mechanical, judgment, or both ([the two aspects](references/standard-agent-skills.md#42-two-aspect-model)). **Always run the host first** (`ki repo audit --skill ki-skills`); never eyeball what deterministic code checks better.

Load the applicable standards and [the generated rubric](references/rubric.md) (each criterion cites its standard section) before an AUDIT, CONFORM, or EDUCATE, and [the exemplars](references/exemplars.md) when a rule needs a worked example:

- [The Agent Skills standard](references/standard-agent-skills.md): the portable contract and established authoring practice.
- [The Knowledge Islands standard](references/standard-knowledge-islands.md): the house contract, including the three kinds (`governance`, `process`, `knowledge`).
- [The guilds standard](references/standard-guilds.md): how skills group into guilds, each led by one lead skill, with Keystone as the guild of guilds; [`ki-keystone`](../ki-keystone/SKILL.md) holds the guild map and finds the lead for a piece of work.
- The file formats, each file naming its format and version in its front matter: [`SKILL.md`](references/standard-formats-skill.md), [a mode file](references/standard-formats-mode.md), [`exemplars.md`](references/standard-formats-exemplars.md) and [the generated `rubric.md`](references/standard-formats-rubric.md). Load the one for the file you write or audit.
- [The rubric-authoring standard](references/standard-rubric-authoring.md): the catalogue, session, context and host boundary, and when a criterion earns a mechanical check. Load it to write or review a governance rubric.
- [The candidate-finding standard](references/standard-candidate-findings.md), with the [REVIEW](references/mode-review.md) and [EXTRACT](references/mode-extract.md) procedures.

## Operating modes

Like every governance skill it carries the four universal acting modes **AUDIT · CONFORM · EDUCATE · REFRESH** — EDUCATE here writes a new skill — plus **EXTRACT** (identify candidate reusable capabilities from an explicitly scoped repository and history), **OPTIMISE** (push a compliant skill toward excellent) and **REVIEW** (assess a skill's architecture and automation opportunities). Its required non-acting HELP entry point explains the skill and stops when invoked as `help` / `-h` / `?`; the generated HELP block names its purpose, invocation, modes, and off-ramps. With no mode it gives the same explanation, then, in an interactive session only, offers the mode choice through the host's question tool, prompting for any `argument-hint` target the chosen mode shows.

### Mode AUDIT — review an existing skill

Review a skill (or every skill in a repo) against the rubric and report.

**Auditing a whole repo? Keep mechanics central; isolate only judgment** ([ADR-KI-HARNESS-AGENTS-001](../../../docs/decisions/ADR-KI-HARNESS-AGENTS-001-subagent-isolation-for-multi-skill-invocation.md)): run the linter's whole-repo pass (COLL-1) and the description-reciprocity review (COLL-2) in the main context. For a large review, use runtime subagents to fan out only independent [J] review after capturing the mechanical output; each reviewer receives one bounded concern and returns findings for the orchestrator to synthesise. When [`ki-delegation`](../../agentic-ecosystems/ki-delegation/SKILL.md) is active in the same scope, read its standard before creating a durable delegation packet. Rank findings by the foundations-first review priority in [ADR-KI-HARNESS-SKILLS-003](../../../docs/decisions/ADR-KI-HARNESS-SKILLS-003-dependency-order-for-multi-skill-composition.md); executable order comes from `ki-depends-on:` instead. Do not maintain a runtime-specific workflow to re-run the checker fleet.

1. **Run the host.** Run `ki repo audit --skill ki-skills --repo <repo>` against the repository containing the target skill; it exits non-zero on any `FAIL`, and the summary counts judgment aspects as unevaluated. Capture the findings verbatim rather than re-deriving them. Repository scope is required because the cross-skill collision pass (COLL-1) compares siblings.
2. **Read the `SKILL.md`** (and any `references/`, `scripts/`, `assets/`) and apply the **judgment** ([J]-tagged) criteria from [the rubric](references/rubric.md) — the linter owns the [M] ones. Focus on:
   - **Description** — what it does _and_ when to use it, with concrete trigger phrases, earning its standing source cost.
   - **Altitude & conciseness** — nothing a competent agent already knows; rarely-read detail in `references/`.
   - **Progressive disclosure** — every bundled file referenced from `SKILL.md` with when to load it; no orphans.
   - **Knowledge Islands fit** — a _standard_ skill hard-coding no base, and every claimed composition a necessary prerequisite in `ki-depends-on:` (area KI-SHAPE).
   - **Collision & longevity** — for each shared or overlapping trigger, **each** description names the other as an off-ramp; volatile facts are resolved at runtime or carry a refresh path (areas COLL and LONG).
3. **Report** as a table: criterion → verdict (✅ pass / ⚠️ warn / ❌ fail) → the specific fix. Lead with FAILs, then WARNs, then a one-line overall verdict. Cite the rubric criterion number. Offer to apply the fixes. This skill audits itself: after changing the rubric, re-run AUDIT on `ki-skills`.

### Mode CONFORM — bring an existing skill into line

1. Run **AUDIT** first to get the fix list.
2. **Apply the fixes in place** — `description`, body altitude, progressive disclosure, links, frontmatter — per [the rubric](references/rubric.md), touching only what a criterion calls for and leaving the skill's voice intact.
3. **Re-run AUDIT** (and the linter) until it is clean.

### Mode EDUCATE — write a new skill

1. **Clarify scope first**: what should fire the skill (the triggers), what kind it is ([the Knowledge Islands standard](references/standard-knowledge-islands.md#42-skill-shape)), and how it relates to siblings. Declare **composition** only when selecting this skill necessarily selects and runs the sibling first.
2. **Scaffold** `<name>/SKILL.md` with `references/`, `scripts/`, `assets/` only as needed. The directory name **is** the `name:` frontmatter (lowercase, hyphenated, in sync).
3. **Write to the rubric, not from memory** — open [the rubric](references/rubric.md) and satisfy each criterion as you draft.
4. **Self-audit before finishing** — run Mode AUDIT on the new skill. EDUCATE and AUDIT share one rubric on purpose.
5. **Declare its refresh cadence** — give the new skill's `references/sources.md` its `ki-refresh` cadence (LONG-2). REFRESH runs on demand; once a skill's stalest source is older than its cadence plus 14 days' grace, LONG-3 warns for two months and then fails.

### Mode EXTRACT — identify reusable capabilities from a project

Inspect one explicitly named repository and, only when supplied, its explicitly selected history inputs to find candidate reusable skills, scripts, references, agents, or hooks.

Read and follow [the EXTRACT procedure](references/mode-extract.md). It produces candidate findings and reconciles them with the canonical roadmap; it never mines unselected history or writes a skill, roadmap item, plan, agent, hook, or script without a later explicit user request.

### Mode OPTIMISE — push a compliant skill toward excellent

**Precondition: the skill is already clean.** OPTIMISE improves a skill with zero FAIL; if AUDIT is not clean, run CONFORM first. It works _above_ the caps, not at them: the target is **discoverability-per-token**, not the shortest possible skill.

1. **Measure the footprint** with [`ki-env-tokenomics`](../../environment/ki-env-tokenomics/SKILL.md)'s environment-level `skills_surface`; a per-skill projection belongs in an explicit host capability, not a private runner or a dormant rubric mode.
2. **Token-efficiency (SIZE-3 / SIZE-4).** Cut what a competent agent already knows, restated context, and ceremony. Lift rarely-read detail into `references/`, which _moves_ tokens off the every-fire path without deleting function. When many independently invoked modes dominate the body, use **mode-routing** (REF-5; [the mode-router shape](references/standard-agent-skills.md#442-progressive-disclosure)).
3. **Discoverability (DESC-7 / DESC-9 / COLL-2).** Front-load the single most important trigger; where a sibling is genuinely adjacent, add non-triggers and reciprocal off-ramps. Use the whole-repo **COLL-1** pass as evidence of which phrases collide.
4. **Hold the tension.** A cut that costs a trigger, or an off-ramp that bloats the `description` past its standing cost, is a regression even when each looks like a local win; the tie-breaker is value-per-token of the **standing** surface, the `description`, over the on-demand body and references.
5. **Re-audit.** OPTIMISE must leave the skill clean: nothing here may introduce a FAIL or WARN.

### Mode REFRESH — re-anchor best practice

**Precondition:** REFRESH edits this skill's own canonical files, which exist only in `ki-agent-backpack`. Invoked from an installed copy, it stops here and names the backpack as where to run it — or, for a pattern recurring across bases, routes it through [`ki-repo-kb`](../../repository/ki-repo-kb/SKILL.md)'s IMPROVE mode instead.

Keep the rubric current — the standard and the community move, and this is why the skill tracks its own sources. Run on its declared cadence (see `references/sources.md`), or when asked "is the skills rubric current".

1. **Read [the source list](references/sources.md)** — the tracked authoritative + community sources, each with a `last reviewed` date and what it governs. For Agent Skills, fetch its [documentation index](https://agentskills.io/llms.txt) first, reconcile the listed page inventory (add new pages and retire removed ones), then review every current page individually.
2. **Re-fetch each source** (WebFetch/WebSearch) and **diff against the current [Agent Skills](references/standard-agent-skills.md) and [Knowledge Islands](references/standard-knowledge-islands.md) standards plus [rubric](references/rubric.md)**: new required/optional frontmatter fields, changed caps (length, line, token budgets), new anti-patterns, deprecations. Scan the declared discovery sources' landing pages for newly published articles materially relevant to agent skills, agentic practice, or authoring workflows; treat those articles as discovery evidence, not a normative standard. Note where sources disagree.
3. **Scan our own skills** in the ki-agent-backpack repo for emergent patterns that work but aren't yet codified — promote the good ones into the standard + rubric; flag drift that contradicts them. On each cadence, review their judgment-only and hybrid AUDIT criteria for deterministic subchecks, and their diagnostic or guarded mechanical CONFORM results for newly safe automatic repairs. Record a concrete failing case and the remaining judgment or authority boundary for each candidate; an evidenced no-change result is valid.
4. **Propose a diff** to the applicable standard and the structured item definitions under `scripts/rubric/items/`; update a criterion's mechanical execution when new evidence can be checked deterministically. Confirm before writing, then republish [the readable rubric](references/rubric.md) with `ki dev skill rubric ki-skills --write`.
5. **Update [the source list](references/sources.md)** — bump each `last reviewed` date, add any new source, retire any dead one, and refresh the `## Last review` block (what's confirmed, open watch-items). The record of _what changed_ is the commit itself — history lives in git, not a changelog. This step is mandatory: the source list is the skill's memory of where best practice comes from.

### Mode REVIEW — assess an existing skill's evolution opportunities

Assess an existing skill or skill set beyond rubric conformance: its guidance, references, scripts, repeated procedures, and appropriate automation boundary.

Read and follow [the REVIEW procedure](references/mode-review.md). It begins with AUDIT, produces candidate findings, and reconciles them with the canonical roadmap; it does not silently alter the reviewed skill or create follow-on work.
