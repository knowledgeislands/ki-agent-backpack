---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Pulse

`ki-acquire pulse` runs one bounded, on-demand knowledge-acquisition pulse and retains no standing state. It was the `ki-pulse` process skill until the Acquire guild folded it into its lead. Read [the Pulse standard](standard-pulse.md) before Capture, Scan, or Triage. It defines the invocation-scoped brief, common signal shape, evidence rules, dispositions, and destination owners.

Invoked as `pulse capture <url-or-source> [reason]`, `pulse scan <interest-or-query> [sources]` or `pulse triage [current-signals]`. With `pulse` alone and no clear contextual signal, explain the three operations, the transient default, limits and off-ramps, then stop without browsing or writing; in an interactive session only, ask which operation and required input the user intends.

## Shared boundary

Pulse may inspect public content and user-supplied material the user is entitled to provide. It creates no Pulse-owned configuration, subscription, credential store, inbox, log, backlog, bookmark collection, or monitoring record. It does not use authenticated scraping, reopen an unbounded signal history, select work, or implement a recommendation.

Every result is transient unless the user explicitly authorises a durable hand-off and the destination owner is available. Resolve destinations from the current host and repository; never assume a personal Knowledge Base or this backpack is the owner.

## Operations

### Capture

Accept exactly one explicitly submitted URL or source and the user's optional reason for interest. A casual link mention is not capture authority.

Resolve only available metadata. If content is inaccessible, preserve the submitted source, observed date, resolvable author, user context, `unread / content unavailable`, and uncertainty. Never invent a title, subject, summary, or claim. An explicit capture request may authorise the minimal reading-candidate hand-off, but only through its destination owner.

### Scan

Require an invocation-scoped brief containing at least one interest or discovery query. It may also name bounded public sources. Refuse an absent or empty brief.

Inspect only the supplied interests, queries, and optional sources. Consider at most ten leads and return at most five cited observations, prioritised by relevance to the brief rather than popularity. The brief expires with the invocation: do not persist, infer, broaden, or subscribe to it.

### Triage

Triage only signals gathered or supplied for the current invocation. Signal Triage sorts observations; it is not the roadmap `triage` status. For each signal, preserve evidence and uncertainty, verify any actionable technical or governance claim against a primary source where one exists, and assign exactly one disposition: **Read / learn**, **Watch**, **Act**, or **Discard**.

Propose or perform no implementation. If a durable destination is unavailable or unconfirmed, return the cited disposition as transient session output and create nothing.

## Finish

Return the bounded observations with their source metadata, access state, uncertainty, exactly one disposition, and proposed destination. State what was inaccessible, what could not be verified, and which hand-offs—if any—the user authorised. Never imply that a proposed destination accepted a signal unless its owner actually did.

## Off-ramps

- Harbour's capture (cairn.harbour) owns a **Read / learn** candidate: it preserves it and later curates it.
- [`ki-radar`](../../../agentic-ecosystems/ki-radar/SKILL.md)'s REFRESH owns an **Act** on an agentic or model signal: the act fires its return trigger, and Pulse edits no radar snapshot.
- Any other owning governance skill's REFRESH mode owns its own normative-source refresh.
- [`ki-work next`](../../ki-work/SKILL.md) owns finite work capture and selection in the owning repository.
- An existing owning record owns a durable watch trigger; without one, Watch stays transient.
