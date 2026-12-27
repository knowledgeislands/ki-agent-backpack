---
ki-id: ADR-KI-HARNESS-005
title: 'Installation, activation and lifecycle scopes'
date: 2026-12-27
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/adr
ki-decision-type: architecture
---

# ADR-KI-HARNESS-005: Installation, activation and lifecycle scopes

## Context

Preparing a user's agent environment and making one repository govern itself are unrelated jobs. One command doing both makes global skills depend on a local checkout, presents a repository action as the first onboarding step, and blurs who writes runtime settings.

A governed repository needs to run its mechanical checks without an LLM or a `package.json`, while its declared operations must come from verified user-installed compatible harnesses rather than a copied repository executor. The same machine can hold declared repository intent, managed repository activation state, and user-level harness and activation state at once, and the words clean, uninstall and doctor describe different effects on those surfaces.

## Decision

Knowledge Islands keeps user installation, activation and repository operation as separate contracts with strictly separate write scopes.

- **Separate surfaces.** Installed harnesses, runtime discovery links and a repository's declaration are separate surfaces with separate owners. The host owns verified harness registration, configuration, cache and state in standard XDG locations; installing a harness creates neither repository state nor runtime links. User-scope activation owns managed discovery links in the selected user runtime, and repository-scope activation owns the selected repository's declaration update and its managed repository links. Neither scope expands into the other, and normal operation never copies a full skill into a repository or a runtime discovery directory.
- **Native repository operation.** The host reads the selected repository's `.ki.toml`, requires every explicit dependency to be declared, and resolves operations only from verified installed compatible harnesses. A repository-local `ki-self`, explicitly declared and authored at `.agents/skills/ki-self/`, is direct source consumption; any runtime projection of it is a managed link.
- **Hook payloads.** `ki` publishes hook payloads as harness content but never writes runtime settings or registers hooks. A user-environment manager, currently chezmoi, binds them into settings as the sole writer of its managed entries. `ki-git` owns the stale Git-lock guard's safety semantics.
- **Scoped lifecycle.** Repository CLEAN removes only proven managed links and explicitly migrated legacy state, keeping the declaration and authored material. UNINSTALL ends adoption at one explicitly selected scope: repository UNINSTALL removes only KI-owned declaration and activation state, and user UNINSTALL only KI-owned harness registrations, user links and the dedicated KI hook namespace. DOCTOR is read-only at either scope and recommends the next operation. Every operation resolves its scope physically, snapshots and rechecks each candidate, and refuses on missing, altered, unfamiliar, linked or concurrently changed material rather than broaden; recovery after a refusal is inspection or DOCTOR.
- **Legacy state.** Existing `.ki` runners, manifests, copied checkers and payloads, and legacy launchers are migration inputs only: never an execution fallback, and removed only with complete ownership proof.

Re-running installation or activation is the idempotent update path for its own scope. `tools-ki` owns the command grammar and `homebrew-tap` the distribution.

## Consequences

- Getting started installs verified harnesses, then activates skills explicitly at user or repository scope; automation and agent sessions use the same native operations.
- A clean clone stays declarative through `.ki.toml` and needs the verified compatible harnesses before it can run governance; it carries no checker copy, aggregate runner or manifest.
- Installation, hook publication and runtime registration are independently testable, and runtime registration can change without giving the CLI or a Git policy skill installation authority.
- CLEAN is recoverable by repository-scope activation from the retained declaration and never removes adoption; UNINSTALL is idempotent only after a successful selected-scope removal and never silently repairs or adopts partial state.

## References

- [ADR-KI-HARNESS-002](ADR-KI-HARNESS-002-mechanical-first-agent-judgment-progressively-enhances.md) — the mechanical-first stance that makes repository self-sufficiency possible.
- [ADR-KI-HARNESS-004](ADR-KI-HARNESS-004-validate-down-ki-toml-contract.md) — the repository declaration that activation updates and operations read.
