---
name: ki-design-system
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: design
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
ki-contributes: ['.ki.toml']
description: >
  Create, audit or refresh how a repository keeps its user-interface design: token source, design guide, component
  library sorted by atomic design, the annotated board, and design work from brief to wireframe and mock-up. Use for
  visual design method; `ki-design` covers design of any kind and `ki-design-inspiration` visual references.
argument-hint: 'audit [dir] | conform [dir] | help | educate [dir] | refresh'
---

# Knowledge Islands Design System standard

You are applying the **Knowledge Islands Design System standard** - one way to keep the knowledge behind a user interface: values in the token source, the practical how in a design guide, stable behaviour in Specifications, the why in Decision Records, and checks that keep them true. Read [the Design System standard](references/standard-design-system.md) before establishing, auditing or changing a design system; [the rubric](references/rubric.md) publishes its checkable criteria, [the annotated board](references/standard-annotated-board.md) gives the method for the interface's standing review board, [the design levels](references/standard-design-levels.md) set how a round of design is drawn, [exemplars](references/exemplars.md) point at a conforming repository, and [sources](references/sources.md) lists what it rests on.

## What this skill owns

1. **The placement model** - which home holds each kind of design knowledge: values, how, what, why, when and proof; and the design system folder, `docs/design/design-system/`, the one home of an app's or package's design system, with each published view's copy under its `projections/<name>/`.
2. **The component library** - every component library sorted by atomic design into tokens, atoms, molecules, organisms, templates and pages, with one components document giving each component its signature, what it owns and does not own, and its hand-offs; and the shells, designed from the outside in, each owning its state, with the page chrome, one header of title and every control with no page bar beneath it, and the capture overlay rules.
3. **The design work method** - the steps a visual design takes through this skill's files around [`ki-design`](../../keystone/ki-design/SKILL.md)'s loop of brief, options and review: review on the annotated board, options drawn at three levels, information architecture, wireframe and mock-up, then build, consolidate and retire, and what each step leaves behind; and the design book, in which an agreed design keeps its final boards, named by level, beside its design document; the book keeps only current, proposed and alternative work, each marked with its standing.
4. **The annotated board** - the standing projection of the built interface, with numbered pages and coded regions the owner quotes, and [`scripts/annotate-board.ts`](scripts/annotate-board.ts), which prints the in-page region collector and builds the coded overlays and their local previews from a site's board plan and screenshots. [`scripts/compare-pairs.ts`](scripts/compare-pairs.ts) compares two folders of same-named screenshots and records the differing-pixel count of every pair, the pair evidence a "no visible change" claim needs.
5. **The floor** - four requirements every adopting design system meets: one home for values, readable contrast, meaning never by colour alone, and keyboard parity.
6. **The mechanical checker** - `ki repo audit --skill ki-design-system` checks the `.ki.toml` declaration, that the token sources, design guide and design checks exist, that the guide names its token sources, and that the guide repeats no literal colour value, and warns where the design system folder is missing or a view's copy names no publishing account.

A repository's own design guide, tokens and decisions stay with that repository. The formats of guides, Specifications, Decision Records and work records stay with [`ki-guides`](../../authoring/ki-guides/SKILL.md), [`ki-specs`](../../authoring/ki-specs/SKILL.md), [`ki-decision-records`](../../authoring/ki-decision-records/SKILL.md) and [`ki-work-roadmap`](../../work/ki-work-roadmap/SKILL.md); token build mechanics for content sites stay with [`ki-repo-website-content`](../../repository/ki-repo-website-content/SKILL.md). Design of any kind stays with `ki-design`, visual references with [`ki-design-inspiration`](../ki-design-inspiration/SKILL.md), and packaging a web component library with [`ki-repo-packages`](../../repository/ki-repo-packages/SKILL.md).

## Operating modes

Carries the universal **AUDIT · CONFORM · EDUCATE · REFRESH**. Invoked as `help` / `-h` / `?`, it explains itself and stops - the generated HELP block (name, purpose, invocation, modes, off-ramps), taking no action. With no mode it does the same, then, in an interactive session only, offers the mode choice via `AskUserQuestion`, prompting for any `argument-hint` target the chosen mode shows.

### Mode EDUCATE

→ Read [references/mode-educate.md](references/mode-educate.md)

### Mode AUDIT

→ Read [references/mode-audit.md](references/mode-audit.md)

### Mode CONFORM

→ Read [references/mode-conform.md](references/mode-conform.md)

### Mode REFRESH

→ Read [references/mode-refresh.md](references/mode-refresh.md)

## Notes

- **Method, not content** - this skill never prescribes how an interface looks. A repository's guide, tokens and decisions do that; the skill says where they live and how they stay true.
- **Supported form factors only** - every design, board, mock-up, screenshot and review is made only at the form factors the product declares ([4.8.1](references/standard-design-system.md#481-supported-form-factors)). Atrium apps, such as the Wayfinder, Compass and Beacon, are desktop only, from 1280 px up: never draw, capture or review a phone or narrow-width view of one. Stoa sites stay responsive.
- **Design work** - a request that changes what readers see follows [Design work, from brief to rule](references/standard-design-system.md#48-design-work-from-brief-to-rule): review on the annotated board, then brief, options and the owner's decision before the build, and consolidation into the guide, Specifications, Decision Records and checks after it.
- **Review checklist** - every mark-up point that states a general expectation becomes a numbered, named rule in [the review checklist](references/standard-design-system.md#482-the-review-checklist). The independent visual reviewer runs every rule before Checked, and a change reaches the owner only when it passes all of them.
- **Headless browsers close** - a screenshot, capture or board build that starts a headless browser, and any browser run on a shared workstation, follows [`ki-engineering` 4.2.6](../../repository/ki-engineering/references/standard-engineering.md#426-the-users-working-environment): throwaway profile, closed on every exit path, and screenshots only through the shared Obscura browser.
- **Canon** - [Canon](https://github.com/knowledgeislands/packages-canon) is the source for principles, names and patterns, which this skill cites rather than repeats; a disagreement with it goes to Canon's open issues, not settled here ([4.14](references/standard-design-system.md#414-canon-the-common-design-system)).
- **Files first, views only** - files, in Git or the declared sources store, are the source of truth for a design system and every artifact worth keeping. A cloud artifact or canvas is only a view, refreshed from the files and never edited as the source; only a seat in the account its index names republishes it, and files leave a cloud account only by being written to disk ([4.11](references/standard-design-system.md#411-projections)).
- The `ki` host owns findings, dry-run publication, reporting, and post-conform verification; judgment aspects are counted as unevaluated rather than emitted as synthetic mechanical findings.
