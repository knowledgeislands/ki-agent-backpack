---
ki-id: KI-HARNESS-GOV-279
ki-area: GOV
title: Harvested island learnings
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: l
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Harvested island learnings

## Goal

The learnings HNR's project work sent the guild that are still missing from the skills are each folded into their owner or let go on purpose: the four from 5G Emerge Phase 2, incremental document-library sync and Archify showcase layout from Phase 3, no version labels and motion and scale from the robots site, and demo credentials behind Access from 5G Emerge.

## Context

On 8 November 2026 hnr.prj.5g-emerge-phase2 answered the guild's SKILL-HARVEST call with five learnings and their owners. The fifth, that a push to `main` deploys through Workers Builds, has landed in `ki-repo-website-cloudflare`. The other four are not in today's skills:

- generated data stamped from its source's modification time, and idempotence checked by hashing two runs' output: `ki-engineering`;
- Nunjucks helpers in Markdown and loop-generated tables: `ki-repo-website`'s [Eleventy site standard](../../../skills/repository/ki-repo-website/references/standard-eleventy-site.md), with the conform fix owned by `ki-authoring`;
- source documents read-only, with a data queries register: `ki-acquire`;
- rejected checklist items: `ki-authoring`.

The reply gave one line each, so the detail sits in the project's own repository, apps-io.5g-emerge.phase2.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The learnings are in the [legacy decisions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/decisions.md), under 8 November 12:22 GMT.

## Boundary

Reading each learning's detail from the project that sent it and folding it into its named owner skill, or letting it go with a reason. No change to any site.

## Discussion

### PHASE2-LEARNINGS: How are the four learnings taken in?

- a) One read-only run reads each learning's working form in apps-io.5g-emerge.phase2, then each lands in its owner skill as a short rule or pattern, or is let go with a reason where it is project-specific. Recommended, medium confidence: the owners are named, but the one-line reply is too thin to write rules from.
- b) Ask the project's work to write each up first.

### Demo credentials behind Access

The ban on credentials in tracked files and Kris's narrow exception for demo credentials on one Access-protected site agree in writing, so that no run infers permission from Access alone.

hnr.prj.5g-emerge-p2ms3 reported in November 2026 that Kris allowed demo credentials on its Access-protected site only, a narrow exception that the house ban on credentials in tracked files does not mention. Its learning: never infer permission from Access alone. No backpack standard names the exception or the rule that Access is not permission (`ki-repo-website-cloudflare`'s credential section, 4.7, covers Cloudflare's own credentials only).

**Boundary.** The wording of the credentials ban where it lives, in `ki-engineering` and `ki-repo-website-cloudflare`, and where a site-specific exception is recorded. No credential is moved or read from here.

#### DEMO-CREDS: Where does an exception like this live?

- a) The ban stays absolute in the standards, which add that Access never counts as permission; a site-specific exception is a Decision Record in that site's repository, citing Kris's words, and the checker honours only an exception so recorded. Recommended, medium confidence: it keeps the house rule simple and makes each exception visible where it applies.
- b) Add a demo-credentials allowance to the standard for any Access-protected site.

### Incremental document-library sync

`ki-acquire` describes incremental sync from a document library, as 5G Emerge Phase 3 proved it.

From hnr.prj.5g-emerge-phase3 in November 2026: an incremental document-library sync makes a manifest-first check, fetches changed files only, keeps one previous copy and takes allowlisted columns only. No acquire skill covers a document library today; the manifest in `ki-acquire`'s [Granola provider reference](../../../skills/keystone/ki-acquire/references/standard-provider-granola.md#419-source-retirement) is a different, manual-release manifest.

**Boundary.** A pattern in `ki-acquire`'s standard for syncing from a document library. No new acquirer skill, and no change to the project's sync.

#### DOCLIB-SYNC: Where does the pattern land?

- a) A short incremental-sync pattern in `ki-acquire`'s standard, read from the project's working sync first, general enough for any document library. Recommended, medium confidence: one proven case, and the four rules are source-neutral.
- b) Wait for a second document-library source before writing it down.

### No version labels

`ki-engineering` says whether version labels such as V1 and V2 may appear in code, names, routes and copy.

From hnr.prj.site-robots in November 2026: V1, V2 and the like never appear in code, file names, routes, alt text, copy or record titles; source-store file names are exempt. `ki-engineering`'s standard has no such rule today.

**Boundary.** One naming rule in `ki-engineering`, and a mechanical check only if it can avoid false positives such as API versions.

#### VERSION-LABELS: Should the rule be a house rule?

- a) Yes, as a judgement rule: name a thing for what it is, never its version, with source-store file names and external API versions exempt. Recommended, medium confidence: one project's rule, but it matches how the backpack already names things.
- b) Leave it with the project.

### Motion and scale

`ki-design-system` carries the motion and scale rules the robots site found.

From hnr.prj.site-robots in November 2026: pointer parallax moves only the far and middle layers, keeps the foreground and standing figures fixed together, and respects reduced motion; characters keep a consistent scale. `ki-design-system`'s standard has no motion or parallax rule today.

**Boundary.** A motion and scale section in `ki-design-system`'s standard, as guidance for any repository that declares it.

#### MOTION-SCALE: How do the rules land?

- a) As a short guidance section, with reduced motion as the one rule every design keeps and the parallax layering as a worked pattern. Recommended, medium confidence: reduced motion is general, the layering one site's practice.
- b) Leave them with the site.

### Archify showcase layout

`ki-diagrams` carries the Archify layout lessons 5G Emerge Phase 3 found for a showcase diagram.

From hnr.prj.5g-emerge-phase3 in November 2026: route through one hub node, fit within 1440 by 900, look at it in light and dark, and set `ARCHIFY_UPDATE_CHECK_DISABLED=1` for unattended runs. `ki-diagrams`' standard already covers dual light and dark export and Archify's own layout facts (corrected on backpack `main` `927c5cc0c`), but not the hub routing, the viewport fit or the update-check switch.

**Boundary.** Layout guidance and the unattended-run switch in `ki-diagrams`. No diagram is redrawn from here.

#### ARCHIFY-SHOWCASE: How do the lessons land?

- a) The update-check switch as a rule for unattended runs, checked against Archify's current release first; the hub routing and the 1440 by 900 fit as layout guidance for showcase diagrams. Recommended, medium confidence: the switch is mechanical and general, the layout one project's taste.
- b) Leave them with the project.

### Merged in

KI-HARNESS-GOV-274, KI-HARNESS-GOV-280, KI-HARNESS-GOV-281, KI-HARNESS-GOV-282, KI-HARNESS-GOV-283 were cancelled as merged into this record on 27 December 2026, in the consolidation pass of cairn.apex change 10, step 2, as parts of one piece of work. Each topic above carries its goal, context, boundary and open questions.
