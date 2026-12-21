---
name: ki-env-housekeeping-chatgpt
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: environment
ki-depends-on: [ki-env-housekeeping]
ki-runtime-binding: true
ki-supported-runtimes: [chatgpt-codex]
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Audit ChatGPT opaque local-store evidence and Codex local memory or repository-scoped sessions. Use for
  ChatGPT store change detection, Codex memory reconciliation, or reviewed Codex thread cleanup;
  `ki-acquire-chatgpt` owns readable ChatGPT conversation acquisition.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | refresh'
---

# ChatGPT-family state housekeeping

This skill is the ChatGPT-family home for the distinct ChatGPT and Codex state surfaces, whose stores and controls stay separate. It composes [`ki-env-housekeeping`](../ki-env-housekeeping/SKILL.md), the family's lead, which holds the rules every agent host shares, and adds the ChatGPT and Codex surfaces and controls. [The Codex memory standard](references/standard-codex-memory.md) governs the repository-first memory decision; [the Codex state standard](references/standard-codex-state.md) governs exact physical-repository session selection and permanent-deletion safeguards.

Use the provider-neutral lifecycle: **acquire → stage → harvest → durable knowledge → archive/delete source**.

## ChatGPT local store

`mcp-housekeeping-chatgpt` exposes read-only `chatgpt_sessions_discover`, `chatgpt_sessions_list`, `chatgpt_session_read` and `chatgpt_sessions_checkpoint` over the configured installed-app store. Its `*.data` records are opaque: discovery returns identity, provenance, timestamps, size and hash; `read` returns exact bytes as base64 without claiming decoded conversation content. The MCP never writes KI state, changes the ChatGPT store, decrypts a private format, archives or deletes a source session.

Repository staging records the opaque source locator, timestamp, byte count and hash but does not commit the opaque payload bytes by default: they hold no readable knowledge and stay permanently recoverable from Git after a later deletion. Retain them only outside Git, in an explicitly approved source store, when the receiver has a justified need. Harbour's `ki-muninn chatgpt` commands own repository-context staging of a prepared capture.

[`ki-acquire-chatgpt`](../../acquire/ki-acquire-chatgpt/SKILL.md) owns readable project routing, complete-conversation fidelity, incremental content versions, receiver staging and later retirement evidence. Opaque records may support its identity and change-detection layer, never substitute for readable content.

## Codex memory and sessions

Codex local memory is off by default, but every declaring repository must explicitly set `auto_memory = "disabled" | "transition" | "enabled"` in its `[skills.ki-env-housekeeping-chatgpt]` table under the lead's [native-memory policy](../ki-env-housekeeping/references/standard-housekeeping.md#41-native-memory-policy). Unset is **FAIL**; transition and retained memory under disabled policy are **WARN**. Enabled requires express human approval and a trusted project-scoped opt-in. The store is shared under the selected Codex home, not isolated by repository. Never create empty memory files, delete existing memories, or change chezmoi-managed user settings as a checker repair. [The Codex memory standard](references/standard-codex-memory.md) holds the rest.

For Codex session capture, use [`ki-acquire`](../../keystone/ki-acquire/SKILL.md)'s agent-session acquisition guidance; the lead's [session-source rule](../ki-env-housekeeping/references/standard-housekeeping.md#43-session-sources) applies. This skill retains exact-repository, content-minimised inventory and separately reviewed deletion through the experimental app-server adapter in `scripts/app-server.ts`. Read [the Codex AUDIT procedure](references/mode-audit.md) before inventory and [the Codex CONFORM procedure](references/mode-conform.md) before deletion.

## Operating modes

### Mode HELP

Explain this boundary and stop without reading or changing any source session.

### Mode AUDIT

Composes `ki-env-housekeeping` first. Run `ki repo audit --skill ki-env-housekeeping-chatgpt` for the explicit Codex memory policy and bounded local-store evidence. Missing, unreadable, or unsafe evidence is unavailable or failing evidence, never a fallback to arbitrary paths. Codex session inventory is a separate explicit operation described in the Codex AUDIT procedure.

### Mode CONFORM

There is no local-store or memory-file conform action. Acquisition and any later source-retention decision are separate, explicitly authorised operations. Codex session deletion requires the Codex CONFORM procedure and exact confirmation; it is never an automatic repository conform action.

### Mode EDUCATE

Explain the opaque ChatGPT store, shared Codex memory store, four comparable provider operations, exact Codex session identity and deletion boundary, default exclusion of opaque payload bytes from Git, and the separation of provider reads from KI staging and harvest.

### Mode REFRESH

REFRESH writes only the canonical `ki-env-housekeeping-chatgpt` source in `ki-agent-backpack`; when invoked from an installed copy, stop and redirect to the backpack. Revalidate ChatGPT store containment, Codex memory controls, and the Codex app-server protocol using [the refresh procedure](references/mode-refresh.md). Source mutation remains unavailable except reviewed Codex session deletion.

## Off-ramps

- Durable knowledge promotion belongs to Knowledge Islands Principal's acquisition lifecycle.
- Repository staging belongs to Harbour's `ki-muninn chatgpt` commands, in krisb/ki-cairn-harbour.
- Archive or delete requires a later verified acquisition and harvest decision.
