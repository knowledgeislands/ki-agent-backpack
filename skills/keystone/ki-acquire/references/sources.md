---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2027-01-01T00:20:00Z
ki-refresh: external-spec · quarterly
---

# Sources — where the acquisition standards come from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 In-house](#211-in-house)
    - [2.1.2 The Granola provider](#212-the-granola-provider)
    - [2.1.3 The `chatgpt` provider](#213-the-chatgpt-provider)
  - [2.2 Advisory](#22-advisory)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the common acquisition standard](standard-acquisition.md), [the agent-session acquisition standard](standard-agent-session-acquisition.md), [the Pulse standard](standard-pulse.md), the provider references for [Granola](standard-provider-granola.md) and [ChatGPT](standard-provider-chatgpt.md), and the generated [rubric](rubric.md). Review the common standards alongside material changes to the common capture contract. The provider references own provider fidelity, capability limits and who may retire a source; their official surfaces are volatile, so REFRESH re-reads them on the quarterly cadence.

For the ChatGPT provider, REFRESH must inspect only privacy-minimised schemas and capability documentation. Never retain account identifiers, project identifiers, conversation identifiers, conversation text, files, credentials, or private URLs in this skill.

[Back to contents](#contents)

## 2. Outside sources

The Knowledge Islands model and the in-house repositories whose published text the standards follow, then each provider's published documentation and the in-house adapters and clients the provider references rely on.

### 2.1 Authoritative

#### 2.1.1 In-house

| Source | Governs | Last reviewed |
| --- | --- | --- |
| ACQ-PROCESS — [Knowledge Islands Acquisition Process](https://github.com/knowledgeislands/ki-principal/blob/main/pillars/Philosophy/Model/Processes/Acquisition%20Process/_index.md) | The durable lifecycle of acquisition and its rationale | Not recorded |
| ACQUIRE — Acquire's README, AGENTS.md and CAPTURE.md, its intake work `personal.reg.assistant-terra` and that package's design note `design/acquire-structure.md` | The port and staging model: the `captured/`, `context/` and `curated/<territory>/<island>/` layout, incremental curation, front-matter card origins, cross-territory copies, meetings as sources, lean captures, held historical captures and future ideas. Acquire's own text is the authority for them for now, and Acquire intake is the primary source for the acquisition structure | 2026-11-01 |
| MUNINN — Harbour's `ki-muninn` README, in krisb/ki-cairn-harbour | Executable Granola acquisition, outside the backpack; ChatGPT has no importer | 2026-12-31 |
| HARBOUR-GRANOLA — Harbour's Granola operator guide, `docs/guides/operator/granola.md`, and its importer, `packages/ki-muninn/granola/import.ts` and `granola/source.ts`, in krisb/ki-cairn-harbour, as of 31 December 2026 | Coverage by time, waiting meetings, whole-meeting capture, taking one meeting by its ID and the owner's deletion, which the Granola provider reference follows | 2026-12-31 |

[Back to contents](#contents)

#### 2.1.2 The Granola provider

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Granola MCP documentation][granola-mcp] | Official endpoint, OAuth, scopes, current tool descriptions | 2026-11-23 |
| [Shared-screen snapshots][granola-snapshots] | What a meeting's screenshots are, which the import takes whole | 2026-11-23 |

[Back to contents](#contents)

#### 2.1.3 The `chatgpt` provider

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Projects in ChatGPT][chatgpt-projects] | Official project grouping, chats, files, and instructions | 2026-11-23 |
| [Exporting ChatGPT history and data][chatgpt-export] | Official readable export and its delivery boundary | 2026-11-23 |
| [OpenAI Terms of Use][openai-terms] | The bar on automatically or programmatically extracting data, whose risk the owner accepts for the one browser read of the owner's own record | 2027-01-01 |
| OWNER-CHATGPT-2027-01-01 — the owner's decision of 1 January 2027 | The one browser read of the owner's own record, archiving on a verified capture's yes verdict, and deletion only from an approved list | 2027-01-01 |

[Back to contents](#contents)

### 2.2 Advisory

| Source | Informs | Last reviewed |
| --- | --- | --- |
| TOOLS-KI — tools-ki commit `26c754f3`, and its acquisition specification | The Granola ledger's removal, and the capture as the only record | Not recorded |
| TOOLS-KI-ACQUIRE — tools-ki commit `4faf9724` | `ki acquire` removed from tools-ki on 5 November 2026, its acquisition moving to `ki-muninn` | 2026-11-05 |
| [mcporter configuration][mcporter-config] | The Granola provider: HTTP transport, OAuth credential boundary, schema and CLI access | 2026-11-23 |
| Claude Code session layout: direct read-only directory listing of `~/.claude/projects/` under Claude Code 2.1.358, no session contents opened; Anthropic documents no transcript layout | [The agent-session standard](standard-agent-session-acquisition.md#43-runtime-binding-claude-session-reads): a session as `<id>.jsonl` beside its `<id>/` folder of `subagents/` and `tool-results/` | 2026-12-27 |

[Back to contents](#contents)

## 3. Last review

On 1 January 2027 the owner decided how ChatGPT capture treats the browser and the source. Reading the owner's own stored conversation record in the owner's own signed-in session is allowed, read-only, at a gentle rate and hash-checked against the capture, with the risk under OpenAI's terms of use accepted by the owner; every other kind of browser scraping and any undocumented private API stay banned. A verified capture's yes safe-to-delete verdict may archive the conversation, which can be undone, and an archived conversation is deleted only from a named list the owner has approved, which never holds a conversation under a legal hold or tied to live proceedings. [The ChatGPT provider reference](standard-provider-chatgpt.md) 4.1.1, 4.1.5 and 4.1.6 and rubric items CHATGPT-1 and CHATGPT-5 follow the decision, and the terms of use, updated on 16 January 2026, were read for their bar on programmatic extraction.

On 31 December 2026 the Granola and ChatGPT provider references were brought into line with Harbour's Granola guide and importer as they stood on 31 December 2026 (Harbour's history restarts at `d848690`). Granola is taken by time: a run takes owned meetings created after the receiver's progress time, plus those still waiting, and moves the time only to the newest meeting a finished listing returned; one older meeting comes in by its ID. The import only reads Granola, so the Acquired marker, the Triaged-to-Captured moves, the manual-release manifest, refreshing imports, separately exported screenshots and the complete date windows left the Granola reference, and the Historical export source, which backed only the dropped export gates, was retired, and the reference's rubric family went from ten items to seven. ChatGPT has no importer: `ki-muninn chatgpt import` and `export` were removed, and a ChatGPT capture has no executable importer: the receiving repository's capture route governs it. The outside documentation was not re-read.

On 23 November 2026 the review confirmed that the common standards and the rubric still follow the acquisition model and the in-house text behind them. The outside sources were last refreshed on 5 November 2026; Acquire's own text was last compared with the standards on 1 November 2026.

The Granola provider: Granola is withdrawing `list_meetings`, so enumeration uses `search_meetings`. Its live schema, read on the local bridge without calling any Granola tool, marks `list_meetings` deprecated in favour of `search_meetings` without keywords, and gives what the provider reference's complete-enumeration rule relied on: browsing newest first without a query, `captured_by_me_only`, a page cap of 100, cursor paging that may return short or empty pages, a `completion_status` of `incomplete` when continuation is unavailable, cursors that expire after 15 minutes, grouped duplicate recordings, `folder_id` taking in nested folders, and at most two concurrent calls. Its folder routing named folders by `fol_` IDs beside legacy UUIDs. The outside documentation was not re-read. The review before that, on 23 November 2026, re-read all four of the provider's outside sources and changed no rule.

The ChatGPT provider: the review on 23 November 2026 re-read both of its sources and changed no rule: Projects in ChatGPT offers no dedicated project export; the export page gives delivery within seven days and a 24-hour link, and mentions neither projects nor an incremental or API export.

**Watching:**

- `ki muninn`: tools-ki is to run Harbour's muninn as `ki muninn` once its `ki-<name>` extension mechanism, KI-TOOL-KI-CLI-176, lands; the provider references' how-to pointers follow it then.
- Granola: the MCP's advertised tools: thirteen at the last live inspection, on 16 October 2026, and 23 names on the local bridge on 23 November 2026, two more than the documentation and both mutations acquisition does not allowlist; and any change of shape in the reads acquisition allowlists.
- Granola: whether `search_meetings` keeps the browse shape that coverage by time in [4.1.2](standard-provider-granola.md#412-coverage-by-time) relies on: owned-only filtering, cursor paging to the end and an honest `completion_status`.
- Granola: the current omissions, tags, audio, content version and a deletion tombstone, should the MCP come to return them.
- Granola: grouped duplicate recordings are reported as not taken, tested against made-up replies only; confirm the report against a real grouping when one appears.
- ChatGPT: a supported incremental conversation-read interface, which would settle incremental readable acquisition, still an unresolved dependency.
- ChatGPT: whether an account export comes to expose complete project membership, write-ups, assets and stable project identifiers.
- ChatGPT: the Enterprise and Edu Compliance API, which exposes project data but lies outside a personal account; relevant only if an organisation-managed workspace is acquired.

[Back to contents](#contents)

[chatgpt-export]: https://help.openai.com/en/articles/7260999
[chatgpt-projects]: https://help.openai.com/en/articles/10169521-projects-in-chatgpt
[openai-terms]: https://openai.com/policies/terms-of-use/
[granola-mcp]: https://docs.granola.ai/help-center/sharing/integrations/mcp
[granola-snapshots]: https://docs.granola.ai/help-center/taking-notes/capture-shared-screens
[mcporter-config]: https://github.com/openclaw/mcporter/blob/main/docs/config.md
