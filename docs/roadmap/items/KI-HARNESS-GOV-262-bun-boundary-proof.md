---
ki-id: KI-HARNESS-GOV-262
ki-area: GOV
title: Reported check defects
ki-theme: foundations
ki-component: repository
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Reported check defects

## Goal

The check defects islands reported are fixed: `ki-engineering`'s DESIGN-2 accepts a boundary failure proof run under Bun's test runner as well as Vitest, SCR-5's canonical `prepare` sets `core.hooksPath` only inside a Git checkout, `ki-repo`'s configuration checks catch a `node_modules` symlink and an unrecognised `.ki.toml` banner, `ki-repo`'s RUNTIMES-J1 and `ki-repo-kb`'s MEM-2 can both pass with a thin `CLAUDE.md`, and Infoschematics' decision records and `ki-decision-records`' BODY-11 agree on links to a repository's vocabulary and specifications.

## Context

DESIGN-2 proves the boundary checker still works by disabling a rule and confirming that a test then fails. Its proof finder, in `skills/repository/ki-engineering/scripts/rubric/contexts/boundaries.ts` from line 379, selects only a root or workspace member whose `test` script is exactly `vitest run`, and otherwise asks for "a runner-appropriate proof adapter". The engineering standard calls Vitest recommended, not mandated, and allows `bun test`. On 21 October 2026 hnr.site-eit and hnr.portal-framework reported that apps-eit and apps-home prove both halves of the boundary with `bun:test` and fail DESIGN-2 for that reason alone, and the HNR conform run of 1 November found three sites blocked. It travelled to the harness owner in KI > SoP's HARNESS-DEFECTS line of 25 October and was parked as HNR-PROOF. HNR's own HNR-PRINCIPAL-ENG-026 settles HNR's other harness asks but not this one.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md), and the report in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md).

## Boundary

DESIGN-2's proof runner selection, its message and its tests in `ki-engineering`, and the other topics as each below bounds them. Which boundaries a repository must declare does not change.

## Discussion

### HNR-PROOF: Should the harness add a Bun proof adapter rather than HNR moving its sites to Vitest?

- a) The harness gives way: DESIGN-2 gains a Bun test proof adapter, selected the same way as the Vitest one and held to the same executed-assertion checks. Recommended, high confidence: the standard lets a repository choose Bun's test runner, and the checker already names an adapter as the remedy.
- b) HNR moves its site tests to Vitest to satisfy the current proof.

### Guarded hooks prepare

SCR-5's canonical `prepare` script sets `core.hooksPath` only inside a Git checkout, so that an install from a `git archive` export no longer fails.

`ki-engineering`'s standard, at line 218 of `skills/repository/ki-engineering/references/standard-engineering.md`, makes `prepare` exactly `git config core.hooksPath .githooks`, followed by the isolated depcruise install where that root exists, and SCR-5 warns on any other form. On 22 October 2026 HNR > SoP reported, from HNR 5G Emerge Phase 2, that every repository copying that text fails `bun install` from a `git archive` export, as hand deploys and CI use, because there is no `.git` to configure. 5g-emerge-phase2 `0bdbf77` and 5g-emerge-phase3 fixed their copies locally, which SCR-5 now flags as drift. It reached the harness owner in KI > SoP's HARNESS-DEFECTS line of 25 October.

**Boundary.** The canonical `prepare` text, SCR-5's accepted forms and CONFORM's repair in `ki-engineering`, and any `ki-repo` hook text that repeats it. No change to the hooks themselves.

#### SCR-5-GUARD: Should the canonical `prepare` guard its Git step?

- a) Adopt `if [ -e .git ]; then git config core.hooksPath .githooks; fi && …`, the form the two HNR repositories already use, accept it under SCR-5 and let CONFORM write it. Recommended, high confidence: the reporter's proposal, proved in two repositories, and `-e` also covers a linked worktree's `.git` file.
- b) Keep the unconditional form and document `git archive` installs as unsupported.

### Ignore and banner checks

`ki-repo`'s configuration checks catch two cases they pass today: a `node_modules` symlink the managed ignore rule misses, and an unrecognised `.ki.toml` neighbourhood banner.

Two Valle Armonia findings, routed to the harness as feedback on 23 and 25 October 2026:

- **FILES-6 and a `node_modules` symlink.** The managed `node_modules/` rule does not match a symlink, and FILES-6's `LEGACY_EQUIVALENTS` in `skills/keystone/ki-repo/scripts/rubric/contexts/gitignore.ts` still strips `/node_modules` and `node_modules` as legacy equivalents, even from the unmanaged section. In apps-vallearmonia.com a replay committed a dangling `node_modules` symlink to `main` (`ece7827`), which hung Workers Builds' `bun install`; the repository fixed it locally (`a13802c`). The reporter proposed making the managed rule symlink-safe (`node_modules` without the slash) or no longer treating `/node_modules` as legacy.
- **FILES-9 and an unknown banner.** The configuration checker accepts an unrecognised banner such as `# Governance runtime` without comment, so FILES-9 passes while the configuration standard's exact ordered banners (`standard-configuration.md` 4.2.1) are not met; apps-vallearmonia.com and apps-markhowarth.com both carried it.

**Boundary.** The managed ignore rule, FILES-6's legacy equivalents and FILES-9's banner check in `ki-repo`, with their tests. No change to the banner set itself.

#### IGNORE-SYMLINK: How should the ignore contract cover a `node_modules` symlink?

- a) Make the managed rule `node_modules` without the trailing slash, so it matches a directory or a symlink, and stop folding a bare `node_modules` into the managed one. Recommended, medium confidence: the reporter's first option, one line in the managed block, and it fixes every repository at its next conform.
- b) Keep `node_modules/` and stop treating `/node_modules` as a legacy equivalent, so a repository may carry both.

#### BANNER-UNKNOWN: Should FILES-9 fail an unrecognised banner?

- a) Yes: a comment in banner form that is not one of the five neighbourhood banners fails FILES-9 and CONFORM proposes the right banner. Recommended, high confidence: the standard already fixes the exact banners, so the checker is only catching up.
- b) Warn only, leaving decorative comments to review.

### Thin CLAUDE.md memory anchor

`ki-repo`'s RUNTIMES-J1 and `ki-repo-kb`'s MEM-2 can both pass in one knowledge base, so that a thin `CLAUDE.md` no longer breaks the memory anchor.

RUNTIMES-J1 (`skills/keystone/ki-repo/references/rubric.md` line 282) asks a multi-runtime repository for a shared `AGENTS.md` orientation with a thin Claude import. MEM-2 (`skills/repository/ki-repo-kb/references/rubric.md` line 150) asks that root `CLAUDE.md` or `AGENTS.md` anchor the memory cascade before substantive work. On 25 October 2026 Valle Armonia reported that reducing va-principal's `CLAUDE.md` to a bare `@AGENTS.md` import broke MEM-2, so it was restored, and RUNTIMES-J1 cannot pass there. MEM-2's wording now accepts `AGENTS.md` as the anchor, which may already settle it; whether MEM-2's checker reads the anchor through the import is the open point.

**Boundary.** The two rules' wording and checkers. Where the memory anchor text lives in each knowledge base is owner work in that repository.

MEM-2-IMPORT settles it, ready for a run beside FORMAT-SWEEP-CHECKED (KI-HARNESS-GOV-290). The rule: "`ki-repo-kb`'s MEM-2 checker reads AGENTS.md when CLAUDE.md is only an `@AGENTS.md` import, so a repository that anchors the memory cascade in AGENTS.md passes; the rule is unchanged." Until it lands, the checker reads only the first of CLAUDE.md or AGENTS.md. This record carries that build rather than a second record.

#### Review

Lands under LAND-THEN-REVIEW; the owner's review of it rides on this record, as KI-HARNESS-GOV-290 sets out for these builds.

#### J1-MEM2: How do the thin import and the memory anchor fit together?

Answered as a) by MEM-2-IMPORT: the checker follows the import and the rule is unchanged, so RUNTIMES-J1's wording needs no exception.

- a) MEM-2 accepts the anchor in `AGENTS.md` reached through `CLAUDE.md`'s import, and both rules say so; first check whether today's checker already does, and close this if it does. Recommended, medium confidence: it keeps one orientation home, which is the point of RUNTIMES-J1, and the rule text already names `AGENTS.md`.
- b) Name a knowledge base's memory anchor as a justified RUNTIMES-J1 exception, so `CLAUDE.md` keeps it.

### Decision record vocabulary links

Infoschematics' decision records and `ki-decision-records`' BODY-11 agree on links to a repository's vocabulary and specifications.

BODY-11 (`skills/authoring/ki-decision-records/references/rubric.md` line 134) fails a record that links to anything but a sibling Decision Record or an external URL, so that a record reads fully on its own. Infoschematics had 26 of its 54 records carrying 76 such links, 61 to `docs/reference/vocabulary.md` and 15 to specifications. Its `AGENTS.md` asks for a vocabulary link only in guides, designs and specifications, but its docs README says documents "should link to one another rather than repeat one another". Each vocabulary term has a stable id, so a record can name it without a link. It reached the guild through the same harvest of the legacy as the topics above, and the question's full text is in the same legacy discussions.

**Boundary.** BODY-11's wording and check, and the routing of Infoschematics' owner work to HNR's summit. No record is rewritten from here.

#### HNR-DR-LINKS: Should Infoschematics' decision records name vocabulary terms and specs in plain text, rather than the harness allowing links to them?

- a) HNR gives way: each record names the term with its stable vocabulary id, as "Flow (`flow`)", and names the specification, with no link and no copied definition; the docs README notes decision records as the exception. Recommended, medium confidence: the harness rule is deliberate and recent, and Infoschematics' own orientation does not ask for links in records, but Kris has not weighed its link-rather-than-repeat principle against it.
- b) The harness gives way narrowly: BODY-11 allows links to a repository's declared canonical vocabulary and specifications. Preferred by the blind review.
- c) A per-repository BODY-11 exception in Infoschematics' `.ki.toml`, with its reason.

### Merged in

KI-HARNESS-GOV-263, KI-HARNESS-GOV-264, KI-HARNESS-GOV-265 and KI-HARNESS-GOV-276 were cancelled as merged into this record, as parts of one piece of work. Each topic above carries its goal, context, boundary and open questions.
