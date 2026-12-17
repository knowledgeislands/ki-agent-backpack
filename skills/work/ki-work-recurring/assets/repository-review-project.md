---
ki-id: EXAMPLE-HK-001
title: Repository review
ki-status: paused
ki-cadence: P1W
ki-last-run: null
ki-last-run-ref: null
ki-grace: P1D
ki-spawn-policy: manual
ki-spawn-horizon: next
ki-active-run: null
ki-theme: example-theme
ki-purpose: upkeep
---

# Repository review

## Goal

Assess whether this repository remains coherent, useful and directed towards its purpose, using the master [`ki-repo`](../../../keystone/ki-repo/SKILL.md) REVIEW checklist. Weekly and ad-hoc invocations share this definition; `ki-work-recurring` owns admission and successful-run reconciliation.

## Procedure

1. Before adoption, apply `ki-work-recurring`'s stock-review adoption rules: reconcile equivalent reviews, replace the example identity, agree scope, budget and evidence destination, and retain the pause until explicitly enabled. No external scheduler is required.
2. Before each run, check the shared active-run reservation. Reuse or report an unfinished run rather than duplicating it. Admit an ad-hoc run through the same guarded lifecycle with explicit authority; do not bypass a pause or falsify the due date.
3. Complete the `ki-repo` REVIEW invocation with the admitted revision, purpose, applicable checklist sections, depth/budget and last-reviewed baseline. State any missing baseline and evidence gaps. Bound weekly scope around material change and unresolved findings; use a separately agreed deeper scope when needed.
4. Perform the read-only REVIEW assessment. Cover purpose, consolidation, drift, learning and possible repositioning, redirection or retirement through the relevant master-checklist sections. Include the [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md) CONSOLIDATE assessment on every run, so its record-by-record disposition reaches the owner each cadence. Reconcile existing work and deeper reviews before proposing new findings or work. Do not substitute audit/conform output for judgement.
5. Return the assessment in the agreed format and destination, identifying findings, proposed routes, uncertainties and decisions needed. Evidence return is separately authorised; the assessment grants no implementation, work adoption, direction change, acceptance, pruning or publication authority.

## Successful-run evidence

The linked run identifies the reviewed revision, comparison baseline, scope, commands and results, material findings and proposed routes, evidence locator and unresolved gaps. A no-change conclusion needs the same bounded evidence. Retain any separate review record through `ki-repo`'s review-retention contract; durable conclusions belong in their normal repository homes. Only approved [`ki-work accept`](../../../keystone/ki-work/SKILL.md) closure records successful completion and clears the reservation; scheduler completion alone does neither.

## Obsolescence

Propose retirement only when an accepted replacement covers the review purpose or the repository's owner explicitly ends it. Resolve any active run and preserve evidence and outstanding findings before authorised disposal. Replacing an executor does not retire this obligation.
