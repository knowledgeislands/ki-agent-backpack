---
ki-id: KI-HARNESS-GOV-308
ki-area: GOV
title: Admin-area absorptions
ki-theme: foundations
ki-component: keystone
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-26T19:49:40Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Admin-area absorptions

## Goal

Local rules that Capitals keep in their admin areas, which an existing skill can hold, move into that skill, so each rule is said once and every repository that pulls the skill in gets it, and the backpack's evals test the core rules every bot works under strongly enough that a skill change weakening one of them fails an eval.

## Context

An audit of the Capitals' admin areas found these candidates:

- **Release cascade:** ki-principal's `admin/operations/processes/release-cascade.md` into `ki-repo-tools`'s release standard, at medium confidence.
- **Decision-record and design note formats:** HNR's Capital's ADR and design note-format rules into `ki-decision-records`.
- **Cowork configuration layers:** HNR's Capital's account of them into `ki-env-binding`'s Claude runtime reference, `standard-runtime-claude.md`.
- **Design improvement process:** HNR's Capital's process into `ki-design`.
- **Paperclip working convention:** HNR's Capital's convention into `ki-work-roadmap`, but only if Paperclip is in use: Moss judges it retired, at medium confidence, so this one is not absorbed unless Kris says Paperclip is back.

HNR's material comes through Moss, HNR's lead, and only its general rule moves: nothing that names HNR's work, clients or people enters the backpack.

## Boundary

- **In:** each rule's general form, written into the owning skill's standard with its rubric where one applies; the Capital's local copy then points to the skill.
- **Out:** editing another territory's Capital, which its lead does once the skill holds the rule; anything specific to one territory's work.

## Pull

Taken up after the held skill merges land, since some target skills change in them. Each absorption is a rule change and goes to Kris before it lands. When a rule from HNR's Capital lands in its skill, Moss is told by mail, so the local note can be marked ready to remove; removing it is Kris's decision.

## Discussion

Which rules move, and in what form, is settled with Kris rule by rule when the record is taken up.

### Core rule evals

The backpack's evals test the core rules every bot works under, such as the always-ask list, the territory boundary and the no-history rule, strongly enough that a skill change weakening one of them fails an eval.

The admin-area audit asked for the evals for core rules to be strengthened alongside moving local rules into skills, so that a rule a skill absorbs stays tested once it leaves the Capital.

**Boundary.**

- **In:** evals in the backpack for rules its skills hold.
- **Out:** rules that live only in the Cairn store's bindings, which the store keeps.

Which core rules each eval covers is settled when the record is taken up.

### Merged in

KI-HARNESS-GOV-309 was cancelled as merged into this record on 27 December 2026, in the consolidation pass of cairn.apex change 10, step 2, as parts of one piece of work. Each topic above carries its goal, context, boundary and open questions.
