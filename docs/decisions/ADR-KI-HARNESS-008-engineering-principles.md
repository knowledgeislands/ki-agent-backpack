---
ki-id: ADR-KI-HARNESS-008
title: 'Engineering principles'
date: 2026-12-27
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/adr
ki-decision-type: architecture
---

# ADR-KI-HARNESS-008: Engineering principles

## Context

Knowledge Islands code spans the backpack, MCP servers, command-line tools, package repositories and websites. Each needs installing, running, linting, type-checking and dependency hygiene, and several repeat small security-sensitive utilities, installers and packaging controls. Without one toolchain, every repository carries different configuration, script names and lock files, and the governance checkers cannot read them consistently. Independent copies of shared code drift silently, while a mandatory package-registry dependency adds publication, availability, namespace and support obligations to repositories that already build from a checkout.

## Decision

- **One TypeScript toolchain.** Every Knowledge Islands TypeScript repository uses Bun for package management and development, Biome for TypeScript and JSON formatting and linting, `tsc --noEmit` for type-checking and knip for dependency and dead-code hygiene; built output runs on supported Node. Each repository keeps an intentional `knip.json` describing its real entry points, generated surfaces and justified exceptions. The `ki` host is the governance entrypoint, and package scripts keep a small surface of universal lifecycle names, capability-owned `ki:` names and repository-owned `self:` names; `ki-engineering` owns the exact script and configuration contract.
- **Shared code is vendored whole from one owner, digest-checked.** Stable cross-repository source is distributed as whole-file vendored copies from one owning repository, with a deterministic manifest, content digests and visible provenance. The owner defines what it offers by behaviour and trust boundary rather than by filename; a receiving repository opts in explicitly, and receiver-specific behaviour such as security policy, credentials or tool identity stays in separate repository-owned seams. A managed copy is never edited locally: a change goes upstream and is re-vendored. `ki-repo-packages` owns the contract for vendored package source trees, and `ki-repo-mcp`'s shared-code standard the profiles servers and tools vendor.

## Consequences

- Cross-repository tooling and the governance checkers meet one predictable configuration, script and lock-file shape, and contributors and CI run the same commands.
- A new published entry point must be represented in `knip.json`, or the audit makes the false-positive risk visible for a human to resolve.
- Changing the toolchain or a compatibility floor is a repository decision with a documented rationale.
- Repositories keep buildable local copies of shared code without a package registry, while drift against the one reviewed source is detectable; whole-file ownership keeps the integrity check simple but forbids local edits, so an extension needs its own seam.

## References

- [GDR-KI-HARNESS-003](GDR-KI-HARNESS-003-versioned-source-installation-for-mcp-servers.md) — servers and tools build and install from tagged Git source.
- [knip.dev](https://knip.dev) — dependency and dead-code analysis.
