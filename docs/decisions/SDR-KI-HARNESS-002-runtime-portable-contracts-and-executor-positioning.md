---
ki-id: SDR-KI-HARNESS-002
title: 'Runtime-portable contracts and executor positioning'
date: 2026-12-27
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/sdr
ki-decision-type: strategy
---

# SDR-KI-HARNESS-002: Runtime-portable contracts and executor positioning

## Context

The agent-tooling market has settled into layers rather than competing products: applications, agent runtimes/harnesses (Hermes Agent, pi.dev, OpenClaw, Claude Code, the Codex CLI, the Claude Agent SDK, the OpenAI Agents SDK), orchestration primitives (MCP servers, memory, planning, subagents), and model providers. Knowledge Islands sits above the runtime layer: it is a governance-and-capability framework — territory boundaries, evidence and provenance rules, validation for accuracy, correctness, and completeness — and the runtimes are execution substrates beneath it that do not define the epistemic rules. The harness's artefacts (skills, agents, checkers, the `.ki.toml` contract) are Markdown and scripts that are portable in principle, but Claude Code is today the only environment that has ever executed them, and nothing has proven the portability. The candidate runtimes differ in philosophy: Hermes is a batteries-included, model-agnostic persistent agent (memory, scheduling, skills, delegation, channels); Pi is a deliberately minimal TypeScript core where extensions provide everything; OpenClaw is strongest as an always-reachable multi-channel gateway; and the Codex CLI is a Claude Code-adjacent terminal harness whose primitives map almost one-to-one onto Claude Code's, which makes it the most direct near-term portability probe. Extending a minimal runtime to feature parity with a batteries-included one, or nesting one generic runtime inside another, duplicates ownership of sessions, context, tools, and lifecycle.

## Decision

Knowledge Islands capabilities are expressed through portable contracts — skills, MCP interfaces, evidence and validation protocols, the `.ki.toml` binding — and never through the assumptions of any one runtime. Concretely:

- No runtime becomes the definition of the system; each is a conforming execution environment. Claude Code is the current one; Hermes is the intended first conforming environment for persistent, scheduled, steward-style work; Pi serves as the portability and conformance test and as a repo-local coding workbench; OpenClaw is deferred until a multi-channel gateway is specifically needed.
- Runtimes divide by workload and sit beside one another, never nested: persistent stewards and scheduled work on the batteries-included runtime; controlled, narrow, high-assurance work on the minimal one. Effort goes overwhelmingly into the Knowledge Islands contracts themselves, not into recreating one runtime's features in another.
- **Best tool for the job** is a central tenet, and "tool" spans deterministic scripts as much as model providers and tiers: a mechanical check where one suffices, then the cheapest sufficient intelligence tier, then frontier reasoning only where judgment is genuinely needed — extending the mechanical-first paradigm from capability to _capability independence_.
- **Meaning is defined once; each runtime's file is a projection.** `ki-subagents` owns a subagent's portable meaning: identity, purpose and selection description, instructions, lane, grounding, hand-offs, orchestration intent and outcome evidence. Its runtime references own each native serialization, the Claude Code Markdown file and the Codex TOML file. The portable record has no serialization of its own: the Claude Code file under a domain directory of `subagents/` is its designated primary projection, carrying `name`, `description` and the instruction body as record fields, and any other projection corresponds to it, the primary prevailing where they disagree. The `tools-ki` host owns publication and activation, selects only the target runtime's projection, and reports a capability it cannot map as unavailable.
- **Configuration names purpose types; each runtime binds its own models.** Governance configuration declares a model type, never a vendor model name: `frontier` for long-horizon autonomous execution, `reasoning` for the hardest one-shot judgment, `standard` for well-scoped default work, and `fast` for mechanical or bulk steps. `preferred_model_type` holds one of the four; the optional `[skills.ki-env-tokenomics.model_tier_bindings]` table binds each type to an ordered list of concrete models, and each runtime resolves the first it recognises. The checker validates the keys and holds no model ids; `ki-env-tokenomics` owns the type set and the public prompting guides carry the volatile resolution.
- Learned behaviour is **proposed, never silently promoted**: an agent may propose a memory entry or an improved skill, but promotion into governed territory passes through an explicit governance gate, as the Enactment Process already requires for knowledge-base content.

## Consequences

Skills, checkers, and configuration must avoid runtime-specific assumptions where avoiding them is cheap, and any that remain are deliberate and known. Adopting a second runtime becomes a conformance exercise against existing contracts rather than a rewrite, and implementing one narrow skill on a minimal runtime is the test that the standards are genuinely portable rather than one runtime's configuration under a Knowledge Islands label. The propose-versus-promote boundary extends governance from knowledge-base content to harness-side learning, which existing mechanisms do not yet gate uniformly. The best-tool-for-the-job tenet gives the mechanical/judgment split, `ki-env-tokenomics` model selection, and runtime subagent delegation a single articulated rationale.

Portability is strongest for skills, which have an external cross-runtime anchor in the open Agent Skills standard that Claude Code and Codex both track; instructions and MCP binding also work in both. For subagents no external standard anchors the portable layer, so cross-projection parity is house evidence, and source conformance never proves installation, activation or invocation. A runtime mechanism such as hooks or interactive Plan Mode is only as portable as its counterpart in each runtime: before building on one, check its coverage in each runtime's reference, where a native primitive on one runtime is no portability guarantee and a missing one needs a shim, an implementation or a conformance run first. A repository's `.ki.toml` hardcodes no vendor product name, so one configuration listing several runtimes' models per type works unchanged in each; adding a runtime means new runtime references and projections, not conditionals in the portable contracts.

## References

- [SDR-KI-HARNESS-001](SDR-KI-HARNESS-001-purpose-and-scope-of-the-agentic-harness.md) — the purpose and scope of the harness whose positioning this record sets.
- [ADR-KI-HARNESS-002](ADR-KI-HARNESS-002-mechanical-first-agent-judgment-progressively-enhances.md) — the mechanical-first paradigm this strategy generalises.
- [Hermes Agent](https://github.com/NousResearch/hermes-agent) — the batteries-included persistent runtime.
- [pi.dev](https://pi.dev) — the minimal TypeScript runtime.
- [OpenClaw](https://docs.openclaw.ai) — the multi-channel gateway runtime.
- [Agent Skills standard](https://agentskills.io) — the open cross-runtime skills format.
- [Codex subagents documentation](https://learn.chatgpt.com/docs/agent-configuration/subagents) — the Codex TOML subagent file format.
