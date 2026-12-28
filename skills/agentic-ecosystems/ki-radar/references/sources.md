---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-28T13:15:00Z
ki-refresh: external-spec · monthly
---

# Sources — where the radar standards come from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative, agentic subjects](#21-authoritative-agentic-subjects)
    - [2.1.1 Identity, specification, and governance](#211-identity-specification-and-governance)
    - [2.1.2 Independent implementation and local evidence](#212-independent-implementation-and-local-evidence)
    - [2.1.3 Agent coordination tooling](#213-agent-coordination-tooling)
    - [2.1.4 Agent-owned browser runtimes](#214-agent-owned-browser-runtimes)
    - [2.1.5 Structural vocabulary evidence](#215-structural-vocabulary-evidence)
  - [2.2 Authoritative, model subjects](#22-authoritative-model-subjects)
    - [2.2.1 Local owner sources](#221-local-owner-sources)
    - [2.2.2 Standards](#222-standards)
    - [2.2.3 Providers](#223-providers)
  - [2.3 Advisory, agentic subjects](#23-advisory-agentic-subjects)
  - [2.4 Advisory, model subjects](#24-advisory-model-subjects)
- [3. Last review](#3-last-review)
  - [3.1 Agentic subjects](#31-agentic-subjects)
  - [3.2 Model subjects](#32-model-subjects)

## 1. Introduction

The sources behind [the radar standard](standard-radar.md), [the agentic-radar standard](standard-agentic-radar.md), [the model-radar standard](standard-model-radar.md), [the model-tier standard](standard-model-tiers.md), the `agentic-radar.toml` and `model-radar.toml` snapshots and the [rubric](rubric.md). This is the one refresh ledger for both subject kinds, merged from the two radars' ledgers. Evidence identities and claim-level notes live in the snapshots; inclusion here does not by itself establish maturity, implementation, interoperability, recommendation or adoption.

[Back to contents](#contents)

## 2. Outside sources

The primary and corroborating sources accepted into the radar, by subject kind and source group. Each row names a subject, structure or source and the claims its sources support; local owner sources, published standards and providers govern the claims they back, while independent benchmark owners inform movement but none is universally authoritative.

### 2.1 Authoritative, agentic subjects

Each row's date is when its sources were last re-fetched; the weekly reviews of 22 and 23 November 2026 and the check of 2 December 2026 re-fetched every row dated on those days.

#### 2.1.1 Identity, specification, and governance

| Source | Governs | Last reviewed |
| --- | --- | --- |
| Model Context Protocol (MCP) | the [2026-07-28 specification](https://modelcontextprotocol.io/specification/2026-07-28/basic) is the normative protocol text; the [Agentic AI Foundation transfer announcement](https://blog.modelcontextprotocol.io/posts/2025-12-09-mcp-joins-agentic-ai-foundation/) establishes current governance; and the [SDK tier policy](https://modelcontextprotocol.io/community/sdk-tiers) defines scenario-based conformance expectations. The [release-cycle post](https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/) of 2026-11-11 moves specification releases to a six-month schedule and targets 2027-03-30 for the next. On 2026-12-28 the 2026-07-28 specification is still the latest release, and the [SDKs page](https://modelcontextprotocol.io/docs/sdk) lists seven Tier 1 SDKs. | 2026-12-28 |
| Agent Client Protocol (ACP) | the [version 1 protocol overview](https://agentclientprotocol.com/protocol/v1/overview), stable [schema v1.34.0 release](https://github.com/agentclientprotocol/agent-client-protocol/releases/tag/schema-v1.34.0), [schema v1.39.0 release](https://github.com/agentclientprotocol/agent-client-protocol/releases/tag/schema-v1.39.0), and [governance page](https://agentclientprotocol.com/community/governance) define the stable wire contract and interim joint stewardship by Zed and JetBrains. The [v1.25.0 release](https://github.com/agentclientprotocol/agent-client-protocol/releases/tag/schema-v1.25.0) (2026-10-09) stabilises session notices and session compaction, v1.30.0 (2026-11-09) the client system prompt, and v1.34.0 (2026-11-20) subagent sessions and plan operations; v1.34.1 (2026-11-21) was followed on 2026-11-23 by v1.35.0, which adds only an unstable attribution of MCP messages to a session and tool call and a schema fix, and v1.36.0 to v1.39.0 (2026-12-07 to 2026-12-16) stabilise authentication status, the speed config category, session titles and session options; v1.39.1 (2026-12-22), which only clarifies session and replay rules, is the latest stable release on 2026-12-28. The separately published [v2.0.0 beta 1 schema](https://github.com/agentclientprotocol/agent-client-protocol/releases/tag/schema-v2.0.0-beta.1) marks ACP v2's move to Preview, which carries no stability contract, beta 3 (2026-11-21) only adds documentation-level changes, and beta 9 (2026-12-22) is the newest on 2026-12-28: pre-stable counter-evidence, not a replacement for protocolVersion 1. | 2026-12-28 |
| Agent Host Protocol (AHP) | the [specification overview](https://microsoft.github.io/agent-host-protocol/specification/overview.html), [1.0.0 release](https://github.com/microsoft/agent-host-protocol/releases/tag/spec%2Fv1.0.0), and [versioning policy](https://microsoft.github.io/agent-host-protocol/specification/versioning) establish a 1.0 Microsoft protocol (released 2026-10-02) with SemVer compatibility within a MAJOR for Stable channels. The [1.1.0 release](https://github.com/microsoft/agent-host-protocol/releases/tag/spec%2Fv1.1.0) (2026-11-12) is current and a 1.2.0 draft is published; 1.1.0 promotes no channel and adds an experimental TCP channel. Root, Session, Chat, Terminal, Telemetry, and Resource watch are Stable; Canvas, Annotations, Changeset, MCP, TCP, and both Automation channels remain below Stable; unchanged on 2026-12-28, when 1.1.0 is still the latest specification release. | 2026-12-28 |
| Agent2Agent Protocol (A2A) | the [latest specification](https://a2a-protocol.org/latest/specification/) and [v1.0.1 release](https://github.com/a2aproject/A2A/releases/tag/v1.0.1) establish the current Linux Foundation protocol release, and the v1.0.1 release still the latest on 2026-12-28; the project's [Agentic AI Foundation post](https://a2a-protocol.org/latest/blog/2026/08/27/a-new-chapter-for-a2a-joining-the-agentic-ai-foundation/) of 2026-08-27 records its move into the foundation as a Growth Stage project. | 2026-12-28 |
| AGENTS.md | the [format site](https://agents.md/) describes the unversioned repository instruction format; the [Linux Foundation Agentic AI Foundation announcement](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation) records its transfer to foundation governance, which the format site states on 2026-12-28, still with no version, formal specification or conformance suite, and still reporting use in over 60,000 open-source projects. | 2026-12-28 |
| W3C AI Agent Protocol Community Group | the [Community Group page](https://www.w3.org/community/agentprotocol/) identifies the incubating group and its draft report; the [living protocol draft](https://w3c-cg.github.io/ai-agent-protocol/protocol.html) is exploratory Community Group work, not a W3C Recommendation; the group page still dates the draft report 2025-08-19, and on 2026-12-16 the living draft gained an Agent Authorization section with a companion specification. | 2026-12-22 |

> [!IMPORTANT]
> In this ledger, **ACP** means the Agent Client Protocol stewarded by Zed and JetBrains. It does not mean IBM's Agent Communication Protocol or AGNTCY's Agent Connect Protocol.

[Back to contents](#contents)

#### 2.1.2 Independent implementation and local evidence

| Source | Governs | Last reviewed |
| --- | --- | --- |
| MCP | [OpenAI Agents SDK](https://openai.github.io/openai-agents-js/guides/mcp/) and [Cloudflare Agents](https://developers.cloudflare.com/agents/model-context-protocol/) provide independent implementations. The local [ki-env-binding capability](https://github.com/knowledgeislands/ki-agent-backpack/tree/main/skills/environment/ki-env-binding) supplies bounded Knowledge Islands adoption evidence. On 2026-11-23 and 2026-12-28 the OpenAI SDK covers stdio, SSE, Streamable HTTP and hosted MCP tools, and Cloudflare's page still documents remote MCP servers, naming clients only in terminology. | 2026-12-28 |
| ACP | [Gemini CLI's ACP adapter](https://github.com/google-gemini/gemini-cli/blob/main/packages/cli/src/acp/README.md) and [CodeCompanion's ACP client](https://github.com/olimorris/codecompanion.nvim/blob/main/doc/codecompanion.txt) are independent implementations. Their [documented integration result](https://github.com/olimorris/codecompanion.nvim/discussions/2030) is bounded interoperability evidence. The ACP introduction still marks [full remote-agent support as work in progress](https://agentclientprotocol.com/get-started/introduction), unchanged on 2026-11-23 and 2026-12-28. | 2026-12-28 |
| AHP | the official [implementation catalogue](https://microsoft.github.io/agent-host-protocol/guide/implementations.html) lists Microsoft-project clients and reference surfaces plus independent clients and hosts, among them [pi-ahp](https://github.com/Qusic/pi-ahp), which stated AHP 1.0.0 and 0.9.0 support on 2026-11-23 but no version on 2026-12-28, and [ahpd](https://github.com/softov/ahpd), which states AHP 1.1.0 on both dates; AgentConnect is the only catalogue entry that names a version, as an AHP 1.0 host. Wyrd Company's independent [AHP server](https://github.com/wyrd-company/ahp-server) implements a bounded server surface and publishes compatibility tests against Microsoft's TypeScript client. That establishes multiple independent implementations, not an independently witnessed interoperability result. | 2026-12-28 |
| AHP adoption by agent host | checked on 2026-11-10, 2026-11-15, 2026-11-22 and 2026-12-28 against [Orca's releases](https://github.com/stablyai/orca/releases), [Claude's release notes](https://claude.com/changelog), moved from the support centre by 2026-12-28, and [OpenAI's changelog](https://learn.chatgpt.com/docs/changelog) for ChatGPT Desktop and ChatGPT Mobile. None names AHP support; each absence is dated counter-evidence on the AHP subject, not a finding that support is ruled out. | 2026-12-28 |
| A2A | [Google ADK](https://github.com/google/adk-docs/blob/main/docs/a2a/index.md) and [BeeAI Framework](https://github.com/i-am-bee/beeai-framework) provide independent implementations. The official [A2A technology compatibility kit](https://github.com/a2aproject/a2a-tck) covers the protocol bindings, but no reviewed public pass or certification matrix was found, still so on 2026-12-02. ADK's A2A guide covers Python, Go and Java, and on 2026-12-02 marks A2A experimental in ADK Go, Java and Kotlin. | 2026-12-02 |
| AGENTS.md | [OpenAI Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md) and [Visual Studio Code](https://code.visualstudio.com/docs/agent-customization/custom-instructions) implement the format independently; on 2026-12-02 Codex also reads a global file from `~/.codex`, prefers `AGENTS.override.md` in each directory and stops at a combined 32 KiB by default. The format site reports broad operational adoption, while VS Code's [custom instructions reference](https://code.visualstudio.com/docs/agents/reference/custom-instructions-reference) makes discovery differ by harness: nested `AGENTS.md` discovery is experimental and off by default only in the Local harness, which is deprecated and due for removal in February 2027. This repository's [AGENTS.md](https://github.com/knowledgeislands/ki-agent-backpack/blob/main/AGENTS.md) is the local adoption evidence. | 2026-12-02 |
| W3C AI Agent Protocol Community Group | no reviewed implementation, conformance result, or interoperability demonstration was found in the group's primary publications, still so on 2026-12-28. | 2026-12-28 |

[Back to contents](#contents)

#### 2.1.3 Agent coordination tooling

| Source | Governs | Last reviewed |
| --- | --- | --- |
| Orca orchestration | the [first implementation](https://github.com/stablyai/orca/pull/1188), merged on 28 April 2026, supplies reference-implementation evidence; the [orchestration documentation](https://orca.dev/docs/cli/orchestration) describes the experimental coordinator, workers, ask and reply, and gates. It is watched as a way agent hosts coordinate; since 20 November 2026, its mail is the channel between Cairn sessions in Orca. On 2026-12-28 it is still experimental and its panel still temporarily unavailable. | 2026-12-28 |
| Gas City | the [open-source orchestrator](https://github.com/gastownhall/gascity) supplies reference-implementation evidence; the [software-factory guide](https://gascity.com/guide/ai-software-factory/) describes Beads-backed durable work, configured coding workflows, routing, retries, and review gates; v1.5.3 (2026-12-16) is the latest stable release on 2026-12-28, after v1.5.2 (2026-12-10) bridged Beads 1.3 and 1.4; a multi-operator factory is still a stated direction. | 2026-12-28 |

These sources establish two implemented coordination tools and their primary abstractions. They do not establish comparative fitness, cross-tool interoperability, or a Knowledge Islands adoption decision.

[Back to contents](#contents)

#### 2.1.4 Agent-owned browser runtimes

| Source | Governs | Last reviewed |
| --- | --- | --- |
| Obscura | the [open-source implementation](https://github.com/h4ckf0r0day/obscura) documents a self-hosted Rust browser engine with CDP, Playwright, Puppeteer, rendering, storage, and MCP surfaces. The [product description](https://obscura.sh/#how) emphasises isolated zero-state sessions; that supports isolation. The project's [persistent cookies and storage guide](https://github.com/h4ckf0r0day/obscura/blob/main/docs/Persist-cookies-and-storage.md) documents opt-in persistent profiles through `--storage-dir`, hardened in v0.2.7 (2026-11-13); by 2026-12-28 it also describes logging in once so later runs start logged in, and v0.2.9 (2026-12-10) added named identities that pair a storage directory with proxy and browser settings. v0.3.0 (2026-12-27) is the latest release. That still leaves authenticated-profile provisioning and recurring ChatGPT fidelity for local evaluation. | 2026-12-28 |

[Back to contents](#contents)

#### 2.1.5 Structural vocabulary evidence

These sources bound recurring architecture terms without treating them as protocols or comparable standards in the radar snapshot.

| Source | Governs | Last reviewed |
| --- | --- | --- |
| Agent loop | the [OpenAI Agents SDK run loop](https://openai.github.io/openai-agents-js/guides/running-agents/) repeatedly invokes a model, interprets a final output, handoff, or tool call, and stops on final output or a bounded turn limit, ten turns by default on 2026-12-28. | 2026-12-28 |
| Supervisor or branching tree | the [OpenAI multi-agent guide](https://openai.github.io/openai-agents-js/guides/multi-agent/) and Anthropic's [multi-agent research system account](https://www.anthropic.com/engineering/multi-agent-research-system) describe a coordinating agent retaining responsibility while delegating bounded work, often in parallel, to specialists. A concrete system can include retries or shared workers and therefore need not be a literal tree. | 2026-12-28 |
| Graph-orchestrated execution | the [LangGraph Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api) models executable shared state with nodes and edges, including cycles, conditional branches, joins, and parallel fan-out. | 2026-12-28 |
| Knowledge graph | [RDF 1.1 Concepts](https://www.w3.org/TR/rdf11-concepts/) supplies a stable graph data model of subject-predicate-object triples. The broader term "knowledge graph" is not necessarily RDF and does not imply an execution engine. [RDF 1.2 Concepts](https://www.w3.org/TR/rdf12-concepts/) is a Candidate Recommendation Draft of 2026-11-16, so RDF 1.1 stays the cited Recommendation. | 2026-12-28 |
| Provenance graph | the W3C [PROV data model](https://www.w3.org/TR/prov-dm/) and [PROV-O ontology](https://www.w3.org/TR/prov-o/) model entities, activities, agents, derivation, use, generation, attribution, and responsibility. Provenance records lineage; it is not itself workflow execution or domain knowledge. | 2026-12-28 |

[Back to contents](#contents)

### 2.2 Authoritative, model subjects

By class, as the standard's evidence independence reads them.

#### 2.2.1 Local owner sources

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Local model-radar roadmap][local-roadmap] | Initial route ownership and recommendation (pinned commit) | 2026-12-28 |
| [Owner default-route decision][local-defaults] | 2026-10-06 default decision (pinned commit); owner-attested day-to-day use | 2026-12-28 |
| [Model-tier movement rule][local-successor-defaults] | Moving a default to its like-for-like successor; the 2026-12-28 owner decision under it is recorded in this ledger's changelog, not at the URL | 2026-12-28 |

[Back to contents](#contents)

#### 2.2.2 Standards

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Thoughtworks Technology Radar FAQ][thoughtworks-radar] | Source ring semantics | 2026-12-28 |
| [Open Source AI Definition 1.0][osi-osaid] | Open Source AI classification | 2026-12-28 |

[Back to contents](#contents)

#### 2.2.3 Providers

Provider evidence may establish identity, access, licence, pricing and lifecycle, not performance.

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Claude Opus 5 launch][claude-opus] | Identity, access, release | 2026-12-28 |
| [Claude Fable 5.1 model overview][claude-fable] | Identity, access, lifecycle | 2026-12-28 |
| [Claude model deprecations][claude-lifecycle] | Opus and Fable lifecycle | 2026-12-28 |
| [Claude Opus 5.6 model overview][claude-opus-56] | Identity, access, lifecycle, positioning | 2026-12-28 |
| [Claude Sonnet 5.6 model overview][claude-sonnet-56] | Identity, access, lifecycle, positioning | 2026-12-28 |
| [Current Claude models][claude-current] | Fable, Opus, Sonnet, and Haiku identities and effort | 2026-12-28 |
| [OpenAI model catalogue][openai-models] | Current flagship identities and access | 2026-12-28 |
| [OpenAI GPT-6 guide][openai-gpt-6] | Current GPT-6.3 Astra positioning | 2026-12-28 |
| [GPT-5.6 Sol model page][openai-sol] | Previous-family Sol identity, alias, and access | 2026-12-28 |
| [GPT-5.6 Terra model page][openai-terra] | Previous-family Terra identity and access | 2026-12-28 |
| [GPT-6.3 Astra model page][openai-gpt-6-3-astra] | Current Astra identity and access | 2026-12-28 |
| [Codex 0.177.3 release][openai-codex-0-177-3] | Earliest dated mention of GPT-6.3 Astra; Codex's own catalogue and providers | 2026-12-28 |
| [GPT-6 Astra model page][openai-gpt-6-astra] | Astra identity and access | 2026-12-28 |
| [GPT-6 Astra launch post][openai-astra] | Where Astra is offered, Azure and Amazon Bedrock, not its release date | 2026-12-28 |
| [GPT-6.1 Sol model page][openai-gpt-6-1-sol] | Fallback-route Sol identity and access | 2026-12-28 |
| [GPT-6 Sol model page][openai-gpt-6-sol] | Earlier Sol identity and access | 2026-12-28 |
| [Codex models][codex-models] | Models selectable in Codex | 2026-12-28 |
| [Claude model IDs and versions][claude-model-ids] | Fixed model identities against aliases, for the model-tier standard | 2026-12-28 |
| [Claude Code model configuration][claude-code-models] | Claude Code aliases and selectable models | 2026-12-28 |
| [Gemini CLI ACP mode][gemini-cli-acp] | Gemini CLI ACP support and access | 2026-12-28 |
| [OpenCode ACP support][opencode-acp] | OpenCode ACP support | 2026-12-28 |
| [Zed external agents][zed-agents] | ACP client integration of the routed agents | 2026-12-28 |
| [Gemini 3.8 Flash model page][gemini-flash] | Identity, capability, stable access | 2026-12-28 |
| [Gemini model deprecations][gemini-lifecycle] | Release and shutdown status | 2026-12-28 |
| [GLM-5.3 checkpoint][glm-53] | Identity, weights, deployment | 2026-12-28 |
| [GLM-5.3 licence][glm-53-license] | Exact weights licence | 2026-12-28 |
| [GLM-5.3-Flash release][glm-53-flash] | Identity, scale, deployment | 2026-12-28 |
| [GLM-5.3-Flash licence][glm-53-flash-license] | Exact weights licence | 2026-12-28 |
| [Kimi K3 repository][kimi-k3] | Identity, weights, access | 2026-12-28 |
| [Kimi K3 licence][kimi-k3-license] | Exact weights licence | 2026-12-28 |
| [Kimi K3.1 Pro repository][kimi-k31-pro] | Identity, weights, access | 2026-12-02 |
| [Kimi K3.1 Pro licence][kimi-k31-pro-license] | Exact weights licence | 2026-12-02 |
| [Qwen3.8 Max model page][qwen-max] | Exact hosted Max identity | 2026-12-28 |
| [Qwen3.8 repository][qwen-family] | Open-model family boundary | 2026-12-28 |
| [Qwen3.8-27B checkpoint][qwen-27b] | Workstation-lane weights and licence | 2026-12-28 |
| [Grok 4.6 launch][grok-launch] | Identity, release, hosted routes | 2026-12-28 |
| [Grok 4.6 model page][grok-model] | API identity and current access | 2026-12-28 |
| [Grok 4.7 launch][grok-47-launch] | Identity, release, hosted routes | 2026-12-28 |
| [Grok 4.7 model page][grok-47-model] | API identity and current access | 2026-12-28 |
| [SpaceXSI models and pricing index][xai-models] | Current recommended model and listed alternatives | 2026-12-28 |

[Back to contents](#contents)

### 2.3 Advisory, agentic subjects

None.

[Back to contents](#contents)

### 2.4 Advisory, model subjects

Independent benchmark and methodology owners.

| Source | Informs | Last reviewed |
| --- | --- | --- |
| [BenchLM methodology][benchlm] | BenchAlign aggregation and uncertainty | 2026-12-02 |
| [AA Intelligence methodology][aa-intelligence] | Intelligence Index v5.1.1 | 2026-12-28 |
| [AA Coding Agent methodology][aa-coding] | Coding Agent Index v2.1 | 2026-12-28 |
| [Arena-Rank methodology][arena-rank] | Bradley–Terry ranking and uncertainty | 2026-12-02 |
| [Arena leaderboard policy][arena-policy] | Public model and data policy | 2026-12-02 |
| [Arena leaderboard changelog][arena-changelog] | Leaderboard method and data changes | 2026-12-02 |
| [SWE-bench leaderboards][swe-bench] | Current benchmark-family shape | 2026-12-22 |
| [Terminal-Bench 4.1][terminal-bench] | Current terminal benchmark | 2026-12-02 |
| [Harbor core concepts][harbor] | Task-environment evaluation unit | 2026-12-28 |
| [HELM repository][helm] | Framework and leaderboard scope | 2026-12-22 |
| [HELM maintenance policy][helm-maintenance] | Maintenance lifecycle | 2026-12-28 |

[Back to contents](#contents)

## 3. Last review

The latest review of each subject kind, and what it is watching.

### 3.1 Agentic subjects

The latest review, on 23 November 2026, re-fetched the sources the 22 November review had left at their 15 November dates, the structural vocabulary and the independent-implementation pages for MCP, ACP, A2A and AGENTS.md, and rechecked the fast-moving releases; the 22 November review had re-fetched every other row. ACP's latest stable schema is still v1.34.1, A2A still v1.0.1 and AHP still spec v1.1.0, no agent host names AHP support, and no stance or movement needs to change. A check on 2 December 2026 brought `agentic-radar.toml`'s root date and the dates of the evidence those reviews re-fetched up to them, leaving at their earlier dates the records no review has re-fetched since, found ACP's latest stable schema now v1.35.0 of 2026-11-23, re-fetched the A2A and AGENTS.md implementation and AGENTS.md format sources, found ADK's A2A guide now marking only Go, Java and Kotlin experimental, and recorded Codex's global file, `AGENTS.override.md` preference and 32 KiB default cap; no stance or movement changed.

A focused check on 22 December 2026 re-fetched the evidence last read on 15 November: the MCP foundation post, the ACP v1.23.0, v1.24.1 and v2 alpha 5, 7 and 8 releases, the AHP specification and its v0.9.0 and v1.0.0 releases, Orca's first orchestration pull request and the W3C Community Group draft. It found the draft's new Agent Authorization section and corrected the Orca and ACP alpha notes. It did not fold in ACP's newer releases, stable v1.36.0 to v1.39.1 and v2 beta 4 to beta 9, which the next monthly review takes up.

A focused check on 28 December 2026 re-fetched the evidence last read on 22 November and re-checked the nine subjects that rested on it: the MCP specification and SDK tiers, the ACP and AHP releases and AHP's versioning policy, the AHP host checks against Orca, Claude and ChatGPT, Orca's orchestration page, the W3C group page, Obscura's repository, persistence guide and site, Gas City's repository and guide, the A2A releases and the AGENTS.md site. It folded in ACP's stable releases to v1.39.1, which stabilise authentication status, the speed config category, session titles and session options, and v2 beta 9; recorded Obscura v0.3.0 and its named identities, Gas City v1.5.3 and the move of Claude's release notes to its changelog; and found no agent host naming AHP support. No stance or movement changed.

A second focused check on 28 December 2026 re-fetched the seventeen agentic evidence records last read on 23 November: the OpenAI and Cloudflare MCP implementations and the local binding, the ACP overview, governance, introduction, v2 beta 1 release and the Gemini CLI and CodeCompanion implementations, the AHP catalogue and its three independent hosts, and the A2A specification, release and foundation post. pi-ahp's README no longer states a protocol version, and the A2A foundation post names goose beside MCP and AGENTS.md; nothing else changed, and no stance or movement changed.

The monthly review completed on 28 December 2026, after the focused checks had brought every agentic subject and evidence record within the month. It re-read the structural vocabulary sources: the OpenAI Agents SDK run loop, still ten turns by default; the OpenAI orchestration guide and Anthropic's multi-agent research account; the LangGraph Graph API; RDF 1.1 Concepts, still the cited Recommendation beside the RDF 1.2 Candidate Recommendation Draft of 2026-11-16; and PROV-DM and PROV-O, unchanged Recommendations of 2013. Nothing in them moves a term, and `agentic-radar.toml`'s root date moves to the review.

**Watching:**

- Seek public cross-implementation conformance or interoperability results for AHP, A2A, and AGENTS.md rather than inferring them from package or implementation counts.
- Obscura documents persistent profiles; moving the browser runtime inward still needs a bounded local ChatGPT acquisition trial, which is [`ki-work next`](../../../keystone/ki-work/SKILL.md)'s to capture.
- ACP v2 is in Preview with beta schemas; watch for its stabilisation, which is the ACP subject's return trigger.

[Back to contents](#contents)

### 3.2 Model subjects

The latest review, on 23 November 2026, rechecked every tracked source, including the standards, licences and local owner sources, and found no ring, support level, applicability or default that needs to change; the data updates it found are held as proposals under Watching. Provider identities, lifecycles and licences are otherwise unchanged since 22 November, the model-tier tables still match the Claude models overview and the GPT-6 guide, and the Thoughtworks FAQ still names the fourth ring Caution, as the radar's local adaptation of its four rings reads. A check on 2 December 2026 brought `model-radar.toml`'s root and evidence dates up to that review and re-fetched the benchmark sources it had held as proposals: BenchLM now reads BenchAlign v6.0, method bench-align-v6.0-2026-11-19, with data of 2026-11-27; Arena's changelog runs to 2026-11-30 and records the 17 November Alignment Index and 18 November Agent Arena method changes; Terminal-Bench 4.1's newest entries are of 2026-11-18. It also fetched Kimi K3.1 Pro's own repository and licence and added it as a model identity with no route.

A focused check on 22 December 2026 re-fetched the SWE-bench leaderboards and the HELM policy and repository. HELM is unchanged; SWE-bench's newest leaderboard entry is dated 26 February 2026, so its data date moves back to that from 1 May 2026.

A focused check on 28 December 2026 re-fetched the provider, route and benchmark sources behind the 42 model, route and benchmark records last reviewed on 22 November. Anthropic now leads with Opus 5.6 and Sonnet 5.6, with Opus 5.5 and Sonnet 5.5 moved among the older models still available and Claude Code's `opus` alias and default resolving to Opus 5.6; OpenAI's catalogue now leads with GPT-6.3 Astra, the only model its GPT-6 guide covers; Codex removed GPT-5.6 Sol and Terra from its picker on 2 December and switches their threads from 23 December, so the GPT-5.6 Sol route moves to not-integrated and hold; the Artificial Analysis Intelligence Index moves to v5.1.1 of December 2026; Gemini 4 Argon is deprecated in favour of Carbon; and the Grok model index moved to docs.grok.com, under the provider now named SpaceXSI. The open-weight checkpoints, licences and the other routes are unchanged. It did not re-fetch the Claude Opus 5 launch, the GLM-5.3-Flash release post, the Kimi K3 licence or the Grok launch and model pages, and it left the model-tier tables, then naming Opus 5.5 and Sonnet 5.5, to the later change that day.

Later on 28 December 2026, Claude Opus 5.6 and Sonnet 5.6 and GPT-6.3 Astra joined as model identities with no route, each from its provider model page, and the model-tier `reasoning` and `standard` candidates moved to Opus 5.6 and Sonnet 5.6 with the Codex family evidence rechecked; no route or default moved. A second focused check that day re-fetched the twelve model evidence records last read on 23 and 24 November: the local roadmap and default-decision commits, Harbor, the HELM policy, the Claude Opus 5 launch, the GPT-6 Astra launch post, the GLM-5.3-Flash release post, the Kimi K3 licence and the Grok launch and model pages. The Grok pages moved to spacexsi.com and docs.grok.com and name the provider SpaceX Super Intelligence, so the Grok provider now reads SpaceXSI; Z.AI's posts present GLM-5.4 as its latest flagship, which has no radar identity. The Thoughtworks FAQ, the Open Source AI Definition and the Claude model IDs page were left to the monthly review.

The monthly review completed on 28 December 2026, after the focused checks had brought every model, route and benchmark record within the month. It re-read the Thoughtworks FAQ, which still names the fourth ring Caution; the Open Source AI Definition, still version 1.0 with its data-information, code and parameter requirements; and the Claude model IDs page, which still treats each ID from the 4.6 generation on as a fixed snapshot and keeps aliases for older models only. It also added the Codex 0.177.3 release as dated evidence for GPT-6.3 Astra in Codex, cited the Codex models page for the GPT-5.6 picker removal, and moved the GPT-6.2 Astra catalogue and guide citations, and the guide citation for GPT-6.2 Sol, to counter-evidence. No ring, support level, applicability, tier or default changed, and `model-radar.toml`'s root date moves to the review.

Later on 28 December 2026 the owner decided that a default moves to its provider's like-for-like successor without baseline runs, as the model-tier standard's movement rule sets. Claude Code on Claude Opus 5.6 and Codex on GPT-6.2 Sol joined as the default routes, with the owner's decision as their local evidence, and the routes on Opus 5.5 and GPT-6.1 Sol moved from default to available as fallbacks, still at Adopt.

**Watching:**

- reassess provider availability, retirement notices, pricing, route support, benchmark versions, and data dates during every monthly refresh.
- do not promote an open-weight model to Open Source AI Definition conformance without evidence for the definition's data-information, code, and parameter requirements.
- keep hosted `qwen3.8-max` separate from Apache-2.0 Qwen3.8 open-weight checkpoints.
- HELM has been in maintenance mode since 2026-06-01 and stays watch-level corroborating evidence, not a frontier-primary source.
- decide whether GPT-6.1 Terra, Qwen4 Max and the Gemini 4 models join the radar as model identities; none has a route. Claude Opus 5.6 and Sonnet 5.6 and GPT-6.3 Astra joined as model identities with no route on 2026-12-28, and the model-tier `reasoning` and `standard` candidates moved to Opus 5.6 and Sonnet 5.6. Gemini 4 Argon, released on 2026-10-13, was deprecated with its calls redirected to Carbon from 2026-12-15; Carbon, Hydrogen, Neon, Live and Helium have no shutdown date. Claude Mythos 5.2 is limited to verified organisations.
- watch for a formal Claude Haiku 4.5 deprecation notice. On 2026-11-23 and 2026-12-28 it is still active on the deprecations page with no notice, its not-sooner-than date of 2026-10-15 has passed, and the models overview lists it among older models; Anthropic gives at least 60 days' notice before retiring a publicly released model, so, with no notice on 2026-12-28, it cannot retire before about 2027-02-26. It has no route today.
- GPT-6.1 Sol, a fallback route's model, and GPT-6 Astra have left OpenAI's catalogue and GPT-6 guide, with no deprecation notice; the catalogue now leads with GPT-6.3 Astra and GPT-6.2 Sol, and the guide covers only GPT-6.3 Astra; watch for one, and for Codex dropping either model. On 2026-11-23 and 2026-12-28 both model pages show no notice and Codex still lists both; GPT-6.2 Astra has also left the catalogue, though Codex still lists it.
- the default routes are Claude Code on Opus 5.6 and Codex on GPT-6.2 Sol, the like-for-like successors the owner moved them to on 2026-12-28 under the model-tier movement rule; Opus 5.5 and GPT-6.1 Sol stay available as fallbacks until they retire. Watch each new default for a problem in use, which calls for the baseline cases.

[Back to contents](#contents)

[aa-coding]: https://artificialanalysis.ai/methodology/coding-agents-benchmarking/
[aa-intelligence]: https://artificialanalysis.ai/methodology/intelligence-benchmarking
[arena-changelog]: https://arena.ai/company/leaderboard-changelog
[arena-policy]: https://arena.ai/blog/policy
[arena-rank]: https://arena.ai/blog/arena-rank
[benchlm]: https://benchlm.ai/methodology
[claude-fable]: https://platform.claude.com/docs/en/models/fable-5-1/overview
[claude-code-models]: https://code.claude.com/docs/en/model-config
[claude-current]: https://platform.claude.com/docs/en/models/overview

[claude-opus-56]: https://platform.claude.com/docs/en/models/opus-5-6/overview

[claude-sonnet-56]: https://platform.claude.com/docs/en/models/sonnet-5-6/overview
[claude-lifecycle]: https://platform.claude.com/docs/en/about-claude/model-deprecations
[claude-opus]: https://www.anthropic.com/news/claude-opus-5
[codex-models]: https://learn.chatgpt.com/docs/models
[gemini-cli-acp]: https://geminicli.com/docs/cli/acp-mode
[gemini-flash]: https://aistudio.google.com/docs/models/gemini-3.8-flash
[gemini-lifecycle]: https://aistudio.google.com/docs/deprecations
[glm-53-flash-license]: https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/LICENSE
[glm-53-flash]: https://autoclaw.z.ai/blog/model/glm-5.3-flash/
[glm-53-license]: https://huggingface.co/zai-org/GLM-5.3/blob/main/LICENSE
[glm-53]: https://huggingface.co/zai-org/GLM-5.3
[grok-launch]: https://spacexsi.com/news/grok-4-6
[grok-model]: https://docs.grok.com/developers/models/grok-4.6
[grok-47-launch]: https://spacexsi.com/news/grok-4-7
[grok-47-model]: https://docs.grok.com/developers/models/grok-4.7
[harbor]: https://docs.harborframework.com/core-concepts/index
[helm-maintenance]: https://github.com/stanford-crfm/helm/blob/main/docs/maintenance_mode.md
[helm]: https://github.com/stanford-crfm/helm
[kimi-k3]: https://github.com/MoonshotAI/Kimi-K3
[kimi-k3-license]: https://github.com/MoonshotAI/Kimi-K3/blob/main/LICENSE
[kimi-k31-pro]: https://huggingface.co/moonshotai/Kimi-K3.1-Pro
[kimi-k31-pro-license]: https://huggingface.co/moonshotai/Kimi-K3.1-Pro/blob/main/LICENSE
[local-defaults]: https://github.com/knowledgeislands/ki-agent-backpack/commit/709f49fec523f596d1b388391bff6aed39ac5198
[local-roadmap]: https://github.com/knowledgeislands/ki-agent-backpack/blob/dd45807722a06cf3e54686f4eaa38c1149836e3a/docs/roadmap/KI-HARNESS-REV-003-establish-model-radar.md
[local-successor-defaults]: https://github.com/knowledgeislands/ki-agent-backpack/blob/main/skills/agentic-ecosystems/ki-radar/references/standard-model-tiers.md#45-when-a-tier-default-moves
[openai-astra]: https://openai.com/index/gpt-6-astra/
[openai-gpt-6]: https://developers.openai.com/api/docs/guides/latest-model
[claude-model-ids]: https://platform.claude.com/docs/en/about-claude/models/model-ids-and-versions
[openai-gpt-6-1-sol]: https://developers.openai.com/api/docs/models/gpt-6.1-sol
[openai-gpt-6-3-astra]: https://developers.openai.com/api/docs/models/gpt-6.3-astra
[openai-codex-0-177-3]: https://github.com/openai/codex/releases/tag/rust-v0.177.3

[openai-gpt-6-astra]: https://developers.openai.com/api/docs/models/gpt-6-astra
[openai-gpt-6-sol]: https://developers.openai.com/api/docs/models/gpt-6-sol
[openai-models]: https://developers.openai.com/api/docs/models
[opencode-acp]: https://opencode.ai/docs/acp/
[openai-sol]: https://developers.openai.com/api/docs/models/gpt-5.6-sol
[openai-terra]: https://developers.openai.com/api/docs/models/gpt-5.6-terra
[osi-osaid]: https://opensource.org/ai/open-source-ai-definition
[qwen-27b]: https://huggingface.co/Qwen/Qwen3.8-27B
[qwen-family]: https://github.com/QwenLM/Qwen3.8
[qwen-max]: https://docs.modelstudio.console.alibabacloud.com/en/model-studio/qwen3-8-max
[swe-bench]: https://www.swebench.com/
[terminal-bench]: https://www.tbench.ai/
[thoughtworks-radar]: https://www.thoughtworks.com/radar/faq
[xai-models]: https://docs.grok.com/developers/models
[zed-agents]: https://zed.dev/docs/ai/external-agents
