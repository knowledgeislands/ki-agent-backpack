---
name: ki-work
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: keystone
ki-leads: work
ki-depends-on: []
ki-optional-depends-on: [ki-authoring, ki-decision-records, ki-delegation]
ki-shared-dependencies: [ki-skills:rubric, ki-work-roadmap:work-identifiers, ki-authoring:outside-fields]
ki-contributes: ['.ki.toml']
description: >
  Lead the Work guild: choose, plan, deliver, accept and recap work. Use `next` to capture prospective work or decide
  what comes next, `plan` to ready selected work, `implement` to deliver a pulled record to review, `accept` to close or
  cancel records, `recap` for a session recap or handoff, `design` to shape a new Project; also audit, choose or
  configure a repository's forward-work adapter: the local roadmap, or Linear's team, lifecycle mapping, hierarchy,
  dependencies, closure and remote-write safety.
argument-hint: 'accept <work> | accept prune [<record-or-glob>...] | audit <repo> | conform <repo> | design start <subject> | design resume <id> | educate <repo> | help | implement <work> | next [--review] | next defer <item> <horizon> | plan <work>... | recap [--runtime <runtime>] [--transcript <session-file>] | refresh'
---

# Work

This skill leads the Work guild: how work is chosen, planned, done, accepted and coordinated. It carries the work lifecycle as six subcommands, each loaded from its own reference only when called, and it selects one configured source of forward work; it never becomes a third tracker. The selected adapter owns record storage, identity allocation and its local structural rules; the subcommands use it to locate a record, assess readiness, record delivery or review evidence, and apply an explicitly authorised close or prune selection.

Read [the change-management adapter standard](references/standard-change-management-adapters.md) before selecting an adapter or changing shared lifecycle behaviour, and [the Linear adapter standard](references/standard-linear-adapter.md) before configuring or operating the remote Linear adapter. Read [the generated rubric](references/rubric.md) for its checkable contract, and [the sources](references/sources.md) when refreshing it.

## The lifecycle

```text
recap (optional current-session context)
  └─> next (capture, adoption, selection, promotion and deferral)
        ├─> accept (human-approved cancellation with resolution)
        └─> plan (make each selected record ready to pull, with its Pull section)
              └─> the pull, under ki-work-package (Ready into a work package, In progress)
                    └─> implement (one pulled record through its package to Awaiting review)
                          └─> accept (Awaiting review through Done, and explicit pruning)
design (shape a new Project or model before any record exists; its rollout goes to next)
```

Two boundaries the separate skills kept are rules of their subcommands: **`implement` never accepts its own work**, and stops at Awaiting review; **`accept` needs the owner's approval**, which a clean gate, a commit, a recap or silence never supplies, and only an approval quoted from the owner, a recorded window grant naming closure, or, for a delivery alone, the owner's recorded [quick lane](references/standard-acceptance.md#421-the-quick-lane) gives, there the territory's governor accepting for the owner when all seven conditions hold and the owner may reopen any within 7 days of its sign-off digest. Cancellations and everything outside those need the owner's exact approval. `ki bootstrap` activates this skill as a core user skill, so the subcommands work in any repository; they are not separate `.ki.toml` governance roots.

## The guild

Its other members, each with when to use it:

- **[`ki-work-roadmap`](../../work/ki-work-roadmap/SKILL.md)** to audit or shape flat local work records in `docs/roadmap/items/`, the default adapter in either shape. When a repository selects the remote Linear tracker, this skill's own [Linear adapter standard](references/standard-linear-adapter.md) governs it.
- **[`ki-work-recurring`](../../work/ki-work-recurring/SKILL.md)** for recurring work: templates, cadence and due runs.
- **`ki-work-package`** to create, resume, audit or tidy a work package in the Cairn store.
- **[`ki-coordination`](../../work/ki-coordination/SKILL.md)** while coordinating opened work, and for how every session replies.
- **[`ki-meeting`](../../work/ki-meeting/SKILL.md)** to call, hold or close a meeting at one node of the work tree.
- **[`ki-work-forge`](../../work/ki-work-forge/SKILL.md)** to reboot the forge, the estate's agentic factory, when the picture of what is in flight is lost, or to run one as a drill: a hard or soft shutdown, then a startup down the work tree.

## Shared model

`[skills.ki-work]` declares exactly one adapter and the matching adapter configuration is declared beside it: the `[skills.ki-work-roadmap]` table, or the `linear_` keys in `[skills.ki-work]` itself. `roadmap` is the default in a Project repository and a Knowledge Base alike; `kb-streams` is retired and warns where selected; `linear` is the explicit remote alternative. Resolution has no fallback: an absent, unknown, undeclared, or inapplicable declaration stops the process rather than guessing from a directory. This skill owns the abstract lifecycle and classification terms, while the owning adapter retains concrete status mapping, record storage, identity, and structural rules. The [Project registry standard](references/standard-project-registry.md) owns the portable shape of territory Projects and themes.

**What a roadmap holds.** A roadmap holds high-level, long-lived items: an understanding of what may be needed, which can sit there a long time. An item actually taken up is pulled into a work package and only then worked, as change documents with an outline, steps and open questions, under `ki-work-package`'s [three homes](../../work/ki-work-package/references/standard-work-package.md#three-homes): everything in hand has a package, however small, the package names the items it was pulled from, each pulled item is marked in progress and points to its package, and work started without an item gets one written afterwards. A record never carries a plan or tracks progress: `plan` makes it ready to pull, with a Pull section that seeds the package's first change document, and the package holds the plan from then on. Nothing is set aside: work no longer wanted closes as a cancelled change, and an over-full package closes or keeps its changes under `ki-work-package`'s [WIP reset](../../work/ki-work-package/references/standard-work-package.md#4101-wip-reset).

## Asking the owner

When the owner must decide, use the runtime's structured ask-user-questions interface if it exists, otherwise a prose question with the same context. Put a reasoned, evidence-backed recommendation first among the selectable responses, with its reason in the option description where supported. Give the canonical record link, a clickable one only where the interface renders it, otherwise in adjacent prose. A preselected response is never an answer or approval.

## Operating modes

The universal **AUDIT · CONFORM · EDUCATE · REFRESH** modes and the six work subcommands, **ACCEPT · DESIGN · IMPLEMENT · NEXT · PLAN · RECAP**. `help` / `-h` / `?`, or no recognised mode, emits generated HELP and stops; only in an interactive session does it also offer the mode choice and prompt for the target shown in `argument-hint`. A subcommand invoked with `help` explains itself from its reference and stops.

### Mode ACCEPT

`accept <work>` closes one reviewed record as done, or cancels an open record with an approved resolution; `accept prune <record-or-glob>...` deletes explicitly selected terminal records, and `accept prune` alone those terminal for 7 days with their commits landed (the standing prune), without asking the owner; a quick-lane record waits out its reopen window. Read [the accept reference](references/mode-accept.md) and follow it. It never chooses work, starts implementation or reconstructs missing verification.

### Mode AUDIT

Run `ki repo audit --skill ki-work --repo <repo>`. It verifies that the local table selects one supported, declared, applicable adapter mapping, and on a Capital checks its Project registry's step-back, close-out and idea-stage Projects (PROJ). Then run the resolved adapter's own audit; this selector neither interprets nor repairs adapter-specific configuration, and resolution alone is not an adapter audit. The Linear adapter's audit is this skill's LINEAR checks, which never call Linear ([4.5](references/standard-linear-adapter.md#45-operating-the-adapter)).

### Mode CONFORM

Run `ki repo conform --skill ki-work --repo <repo> --dry-run`. It makes no adapter selection, creates no tracker record, and changes no work record. It never infers an adapter from repository shape; set the declaration deliberately, then audit the selected adapter. It never creates, edits, moves, closes, archives, or deletes a Linear Issue.

### Mode DESIGN

`design start <subject>` or `design resume <id>` runs the design loop: a brief, independent reviews, one merged report, the owner's decisions and a piloted rollout, homed in a change document in the work's package. Read [the design reference](references/mode-design.md) and follow it; it starts each artefact from the templates in `assets/design/`. It writes no work record and never chooses for the owner.

### Mode EDUCATE

Run `ki repo educate --skill ki-work --repo <repo>` to render the adapter contract. Choose the Project or KB default only after confirming its primary structure; choose Linear only after confirming remote authority and the owning adapter configuration, and explain it as [the Linear adapter standard](references/standard-linear-adapter.md#45-operating-the-adapter) sets.

### Mode IMPLEMENT

`implement <work>` delivers one record pulled into a work package, from the baseline the pull recorded, through its package's change document and verification to Awaiting review. Read [the implement reference](references/mode-implement.md) and follow it. It never selects, replans, accepts its own work, prunes, pushes, releases or expands its authority.

### Mode NEXT

`next [--review]` captures substantive prospective work as unadopted triage records, or selects, adopts, promotes, defers, holds or releases work in the shared queue; `next defer <item> <horizon>` proposes one exact deferral. Read [the next reference](references/mode-next.md) and follow it. Adoption and every queue change other than bounded triage capture need the owner's confirmation.

### Mode PLAN

`plan <work>...` shapes selected Now or Next drafts until they are ready to pull, writing each one's Pull section. Read [the plan reference](references/mode-plan.md) and follow it. It never captures, selects, implements, closes or prunes work.

### Mode RECAP

`recap` recaps the live session: what changed, the decisions, the files touched, the work still open and the learning worth keeping, closing with an Actions checklist. Read [the recap reference](references/mode-recap.md) and follow it; [`scripts/recap-grounding.ts`](scripts/recap-grounding.ts) grounds it in current Git state. It routes future-work selection to `next` rather than acting on it.

### Mode REFRESH

**Precondition:** REFRESH writes only this canonical skill under `ki-agent-backpack`. Invoked from an installed copy, stop and redirect to the backpack.

On the cadence in [the sources](references/sources.md), compare supported adapters and the subcommands' use of them with [the adapter standard](references/standard-change-management-adapters.md), and re-check the runtime documentation the recap subcommand relies on and the Linear documentation the Linear adapter relies on. Add a new adapter only with an explicit mapping of its stable reference, lifecycle states, authority boundary, and close/prune semantics; record the normative change in the commit.
