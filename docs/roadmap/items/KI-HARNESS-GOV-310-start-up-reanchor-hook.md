---
ki-id: KI-HARNESS-GOV-310
ki-area: GOV
title: Start-up re-anchor hook
ki-theme: foundations
ki-component: agentic-ecosystems
ki-priority: high
ki-size: m
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-26T20:01:19Z
ki-updated-at: 2026-12-26T20:01:19Z
---

# Start-up re-anchor hook

## Goal

A bot on an agent host has its start-up order put in front of it after every automatic compaction and at the start of every scheduled run, so it re-anchors before it acts, as `ki-agentic-bots` 4.2 sets.

## Context

`ki-agentic-bots` 4.2 has every fresh session, scheduled run, new chat and compaction re-anchor first, by reading the bot's soul, its store's bootstrap file and its package before anything else. A compaction the host runs on its own gives the bot only a summary, with nothing to prompt the re-anchor, so the bot acts on the summary instead. The `coordinator-reminder` hook already fires after a compaction, but it points only to `ki-coordination`'s re-anchoring for a coordinating session and names no bot's start-up files, so it is the natural place to extend. A scheduled run starts with only its prompt, and nothing checks that the prompt carries the start-up order.

## Boundary

- **In:** a hook in the backpack's hook payload, for Claude Code's session-start event after a compaction and at a scheduled run's start, that names the bot's start-up files from its own configuration; its tests; and the line in `ki-agentic-bots` that names the hook.
- **Out:** binding the hook into each host's settings, which the user-environment manager does; the start-up order itself, which the store's bootstrap file keeps.

## Pull

Taken up after the skill merges. The hook is a rule the harness enforces, so it goes to Kris before it lands.

## Discussion

Whether a Codex projection is needed is settled when the record is taken up.
