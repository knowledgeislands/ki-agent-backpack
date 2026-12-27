---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-27T11:30:00Z
ki-refresh: external-spec · quarterly
---

# Sources — ki-env-binding

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 In-house](#211-in-house)
    - [2.1.2 External specifications](#212-external-specifications)
    - [2.1.3 The `claude` family](#213-the-claude-family)
    - [2.1.4 The `chatgpt` family](#214-the-chatgpt-family)
  - [2.2 Advisory](#22-advisory)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind the [cross-surface binding standard](standard-cross-surface-binding.md), the [credential access standard](standard-credential-access.md), the runtime references for the `claude` family ([binding](standard-runtime-claude.md) and [connectors](standard-runtime-claude-connectors.md)) and the `chatgpt` family ([binding](standard-runtime-chatgpt.md)), and the [rubric](rubric.md). Mode REFRESH re-examines each source, confirms the standard still matches, bumps the `last reviewed` dates, and refreshes the Last review block. The commit records what changed.

[Back to contents](#contents)

## 2. Outside sources

The portable standards follow the canonical source they keep, the MCP transport vocabulary and mcporter's configuration. The runtime references follow each runtime's own MCP configuration documentation, and the claude.ai connector documentation informs the connector reference.

### 2.1 Authoritative

The house's canonical source, then the outside specifications.

#### 2.1.1 In-house

| Source | Governs | Last reviewed |
| --- | --- | --- |
| SRC — Canonical XDG `mcp-servers.yaml` | House-owned portable location, closed schema, and client targeting | 2026-12-27 |
| CREDS — the chezmoi source's credential helpers, `~/bin/chezmoi/op-cache`, `chezmoi-op` and `~/bin/cf-token` | The readers the credential access standard names, their call forms and cache | 2026-11-22 |

[Back to contents](#contents)

#### 2.1.2 External specifications

| Source | Governs | Last reviewed |
| --- | --- | --- |
| MCP — [MCP transports](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) | Protocol transport vocabulary | 2026-12-27 |
| MCP-2026 — [MCP transports, revision 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports) | The same vocabulary in the current revision | 2026-12-27 |
| MCPORTER — [mcporter configuration](https://github.com/openclaw/mcporter/blob/main/docs/config.md) | Explicit config selection, merged target caveat, and definition representation | 2026-12-27 |

[Back to contents](#contents)

#### 2.1.3 The `claude` family

| Source | Governs | Last reviewed |
| --- | --- | --- |
| CC — [Claude Code MCP configuration](https://code.claude.com/docs/en/mcp) | Native JSON definitions and explicit HTTP/SSE types | 2026-11-22 |
| [ADR-KI-HARNESS-001](../../../../docs/decisions/ADR-KI-HARNESS-001-the-ki-naming-model-and-the-backpack-as-source.md) | No Claude Cowork plugin projection, behind the [`claude` runtime reference](standard-runtime-claude.md#414-claude-cowork) | 2026-11-24 |

[Back to contents](#contents)

#### 2.1.4 The `chatgpt` family

| Source | Governs | Last reviewed |
| --- | --- | --- |
| CLI — [Codex MCP documentation](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) | Native merge writer and MCP state boundaries | 2026-11-22 |
| TOML — [Codex configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference) | TOML location and full non-secret MCP fields | 2026-11-22 |

[Back to contents](#contents)

### 2.2 Advisory

The claude.ai connector documentation behind the [connector reference](standard-runtime-claude-connectors.md); each date is the source's last REFRESH.

| Source | Informs | Last reviewed |
| --- | --- | --- |
| [Use connectors to extend Claude's capabilities](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities) | Per-conversation toggles, per-tool permission modes and account connectors | 2026-11-22 |
| [Get started with custom connectors using remote MCP](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) | Custom remote-MCP connectors and their OAuth client settings | 2026-11-22 |
| [Authorize MCP connectors for your entire organization](https://support.claude.com/en/articles/15537633-authorize-mcp-connectors-for-your-entire-organization) | Organization connectors, admin policies and Enterprise-managed auth | 2026-11-22 |
| [Control MCP server access for your organization (Claude Code)](https://code.claude.com/docs/en/managed-mcp) | `managed-mcp.json`, `allowedMcpServers` / `deniedMcpServers` and the claude.ai connector settings in Claude Code | 2026-11-22 |
| [Server-managed settings (Claude Code)](https://code.claude.com/docs/en/server-managed-settings) | The server-managed settings claims in 4.1.6 and 4.1.7.3: the direct `api.anthropic.com` connection, the `ANTHROPIC_BASE_URL` bypass and `forceRemoteSettingsRefresh` | Not yet reviewed |

[Back to contents](#contents)

## 3. Last review

The latest review, on 27 December 2026, re-read the three sources past the quarterly cadence, with no criterion changed. The canonical source still fits [4.1](standard-cross-surface-binding.md#41-the-canonical-source): `$KI_MCP_SOURCE` overrides the XDG path, and every entry carries only portable fields, recognised client tokens and exactly one definition. MCP's transports page, in revision 2025-11-25 and in the current revision 2026-07-28, now listed beside it, still defines stdio and Streamable HTTP as the standard transports, with HTTP+SSE reached only through backward compatibility, so the `http`, `sse` and `streamable_http` client tokens stand. mcporter's configuration still selects one layer with `--config` or `MCPORTER_CONFIG`, an explicit layer can still import editor servers, and its entries still carry `command`, `args`, `env`, `url`, `headers`, `auth: "oauth"` and `lifecycle`; its further `refreshable_bearer` auth and `protocolVersion` field are outside the portable schema and change no rule.

The review of 22 November 2026 checked the in-house credential helpers against the [credential access standard](standard-credential-access.md), with no criterion changed.

The `claude` family's sources were last re-read on 22 November 2026. Claude Code's MCP configuration still matches [the `claude` runtime reference](standard-runtime-claude.md#412-claude-code-and-claude-desktop): a stdio entry may omit `type`, a URL entry without `type` is an error, and the project `.mcp.json` and the scopes stand, while its `ws` transport, `streamable-http` alias and deprecated SSE change no rule. [The connector reference](standard-runtime-claude-connectors.md) follows the current connector articles and managed-MCP page.

The `chatgpt` family's sources were last rechecked on 22 November 2026 against Codex CLI 0.171.0. `codex mcp add`, `codex mcp get <name> --json` and `codex mcp remove` exist, and the further `[mcp_servers]` fields the configuration reference lists, such as `bearer_token_env_var`, header helpers, `auth`, approval modes and `startup_readiness`, are ones [partial-update recovery](standard-runtime-chatgpt.md#413-partial-update-recovery) treats as fields the renderer cannot replay.

**Watching:**

- The source schema and mcporter's representation; re-anchor the portable standards when either changes.
- Every Claude-native configuration contract and the native Codex command and TOML shape; refresh the runtime reference when any changes.
- The server-managed settings claims in the connector reference, 4.1.6 and 4.1.7.3, to check against the server-managed settings page at the next REFRESH.
- The replayable snapshot subset in [partial-update recovery](standard-runtime-chatgpt.md#413-partial-update-recovery): if KI entries come to need `bearer_token_env_var`, headers or OAuth, the renderer's subset has to widen before it can replace them.

[Back to contents](#contents)
