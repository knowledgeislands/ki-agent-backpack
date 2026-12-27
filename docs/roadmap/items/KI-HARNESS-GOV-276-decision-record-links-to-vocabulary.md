---
ki-id: KI-HARNESS-GOV-276
ki-area: GOV
title: Decision record vocabulary links
ki-theme: foundations
ki-component: authoring
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-262
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Decision record vocabulary links

## Goal

Infoschematics' decision records and `ki-decision-records`' BODY-11 agree on links to a repository's vocabulary and specifications.

## Context

BODY-11 (`skills/authoring/ki-decision-records/references/rubric.md` line 134) fails a record that links to anything but a sibling Decision Record or an external URL, so that a record reads fully on its own. Infoschematics had 26 of its 54 records carrying 76 such links, 61 to `docs/reference/vocabulary.md` and 15 to specifications. Its `AGENTS.md` asks for a vocabulary link only in guides, designs and specifications, but its docs README says documents "should link to one another rather than repeat one another". Each vocabulary term has a stable id, so a record can name it without a link.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md).

## Boundary

BODY-11's wording and check, and the routing of Infoschematics' owner work to HNR's summit. No record is rewritten from here.

## Cancelled

Cancelled as merged into KI-HARNESS-GOV-262, on Kris's agreed roadmap list: it is a check rule an island reported through the same harvest, settled and tested in the same pass. Its goal, context, boundary and open question are carried in that record's Discussion under "Decision record vocabulary links". Nothing else is left outstanding.

## Discussion

### HNR-DR-LINKS: Should Infoschematics' decision records name vocabulary terms and specs in plain text, rather than the harness allowing links to them?

- a) HNR gives way: each record names the term with its stable vocabulary id, as "Flow (`flow`)", and names the specification, with no link and no copied definition; the docs README notes decision records as the exception. Recommended, medium confidence: the harness rule is deliberate and recent, and Infoschematics' own orientation does not ask for links in records, but Kris has not weighed its link-rather-than-repeat principle against it.
- b) The harness gives way narrowly: BODY-11 allows links to a repository's declared canonical vocabulary and specifications. Preferred by the blind review.
- c) A per-repository BODY-11 exception in Infoschematics' `.ki.toml`, with its reason.
