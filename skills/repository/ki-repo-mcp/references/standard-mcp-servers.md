---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:00:00Z
ki-status: in force
---

# Workspace MCP Standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Project layout](#41-project-layout)
    - [4.1.1 Layer responsibilities](#411-layer-responsibilities)
  - [4.2 Config injection](#42-config-injection)
  - [4.3 Tool naming](#43-tool-naming)
  - [4.4 Access-level gate (annotation-driven)](#44-access-level-gate-annotation-driven)
    - [4.4.1 Tool classes](#441-tool-classes)
  - [4.5 Audit logging](#45-audit-logging)
  - [4.6 Security invariants](#46-security-invariants)
  - [4.7 Bun vs Node](#47-bun-vs-node)
  - [4.8 package.json](#48-packagejson)
  - [4.9 tsconfig / vitest / biome](#49-tsconfig--vitest--biome)
  - [4.10 .env.example & env vars](#410-envexample--env-vars)
  - [4.11 Docs](#411-docs)
  - [4.12 Protocol profiles](#412-protocol-profiles)
  - [4.13 Spec conformance: tool results, errors & metadata](#413-spec-conformance-tool-results-errors--metadata)
  - [4.14 OAuth security (auth-server repos)](#414-oauth-security-auth-server-repos)
- [5. Reference](#5-reference)
  - [5.1 The source layout](#51-the-source-layout)
  - [5.2 Config exports and fields](#52-config-exports-and-fields)
  - [5.3 Tool name prefixes](#53-tool-name-prefixes)
  - [5.4 Annotation presets](#54-annotation-presets)
  - [5.5 Package, script and environment values](#55-package-script-and-environment-values)

## 1. Introduction

A Model Context Protocol (MCP) server gives an agent a set of tools to act on something outside itself: a mailbox, a folder of notes, a set of Git repositories. Every stdio MCP server in the `knowledgeislands/` workspace is built to the same shape: `mcp-git-audit`, `mcp-ki-kb-fs`, `mcp-gsuite`, `mcp-m365`, `mcp-housekeeping-claude`, `mcp-housekeeping-chatgpt` and `mcp-acquire-whatsapp`. This is the reference the `ki-repo-mcp` skill codifies and audits against. Where repos disagree, the majority shape is the standard; documented per-repo exceptions are noted inline.

The model has four parts, and the rules follow from keeping them apart:

- **A thin tool layer over a real library.** A tool only validates its arguments, calls a function in the implementation layer and shapes the answer. The implementation takes its configuration as an argument, never reads the environment itself, and prints nothing, so the same code serves the tools, a command-line interface and the tests.
- **Risk decided by the operator, not by the agent.** Each tool is classed as one that reads, one that changes something recoverable, or one that cannot be undone, and the operator chooses how much of that range a running server registers. A tool above the level the operator chose is not registered at all.
- **Constrained paths and processes, and credentials kept out.** Paths are contained, subprocesses are bounded, and credentials stay out of results, errors and logs. Logging follows the configured mode, ordinarily recording writes, with the one documented exception in [section 4.4](#44-access-level-gate-annotation-driven).
- **Two layers of authority.** Most rules are the workspace's own convention; the last three sections trace to the MCP specification. A reader should always know which kind of rule they are applying.

The exact layout, config exports, tool-name prefixes, annotation presets and package and environment values are in [section 5](#5-reference). The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The standard applies only when a repository declares `[skills.ki-repo-mcp]` in `.ki.toml`. The optional `profile` key selects a supported whole-file projection from the [MCP shared-code standard](standard-mcp-shared-code.md); an absent key leaves existing utilities repository-owned. The optional `tool-name-exceptions` key lists tool names a repository keeps outside [the naming form](#43-tool-naming), with a comment above it giving the reason. Detected MCP-shaped source remains coverage evidence for [`ki-repo`](../../../keystone/ki-repo/SKILL.md), not selection authority for this skill.

### 2.1 In scope

- The workspace convention: source layout, config injection, tool naming, the access-level gate, audit logging, security invariants, and the MCP delta on the common engineering layer, in [4.1](#41-project-layout) to [4.11](#411-docs).
- The rules traced to the MCP specification: protocol profiles, tool results and errors, and OAuth security, in [4.12](#412-protocol-profiles) to [4.14](#414-oauth-security-auth-server-repos).

[Back to contents](#contents)

### 2.2 Out of scope

- The common engineering layer the MCP delta sits on: [`ki-engineering`](../../ki-engineering/SKILL.md).
- Repository settings and the presence of the universal root documents: `ki-repo`.
- Optional vendored utility profiles: the [MCP shared-code standard](standard-mcp-shared-code.md).
- Versioned source-release evidence and the installer hand-off: the [MCP source-distribution standard](standard-mcp-distribution.md).
- Enabling servers across client surfaces, including claude.ai connectors: the Environment guild's [`ki-env-binding`](../../../environment/ki-env-binding/SKILL.md) and [`ki-env-binding-claude`](../../../environment/ki-env-binding-claude/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Workspace convention** | The in-house majority shape the sibling servers share on top of the MCP specification. **Standard:** this one, [4](#4-rules) |
| **Access level** | One of `read`, `write` and `destructive`, nesting in that order, derived from a tool's annotations and gated by `MCP_<APP>_ACCESS_LEVEL`. **Standard:** this one, [4.4](#44-access-level-gate-annotation-driven) |
| **Tool class** | Read, Write or Destructive: what a tool does judged by whether it can be undone, which sets its annotation preset. **Standard:** this one, [4.4.1](#441-tool-classes) |
| **MCP delta** | What an MCP repository adds on top of the common engineering standard. **Standard:** this one, [4.8](#48-packagejson) |
| **Protocol profile** | The dated MCP revision a server's package family selects: legacy 2025-11-25 or modern 2026-07-28. **Standard:** this one, [4.12](#412-protocol-profiles) |

[Back to contents](#contents)

## 4. Rules

The workspace convention, then the rules traced to the specification.

> **Spec vs house style.** Sections 4.1–4.11 are the in-house **workspace convention**; §4.12–4.14 trace directly to the official MCP specification and supported SDK profiles tracked in [the source list](sources.md). The runtime dependency selects the applicable dated profile, so a legacy server is not falsely measured against modern-only requirements. When citing a rule, know which layer it comes from — never present a workspace preference as a protocol "MUST". Mode REFRESH in the [SKILL](../SKILL.md) re-anchors §4.12–4.14 (and the annotation semantics in §4.4) to the current spec.

### 4.1 Project layout

Every server keeps its source in a small set of folders, each with one job, so that a reader who knows one server can find their way around any other and a checker can tell when logic has crept into the wrong layer. The folder tree is in [5.1](#51-the-source-layout).

Top-level `src/` folders are identical across all seven repos: `config`, `main`, `mcp-server`, `tools`, `utils`, plus `cli` where a human-runnable command exists, and per-domain extras (`auth-server` in gsuite/m365; `types.ts`).

[Back to contents](#contents)

#### 4.1.1 Layer responsibilities

- **`config/`** is the only place the environment is read. `loadConfig(env?) → Config` builds the configuration. There is no module-level config singleton, and nothing reads the environment at import time.
- **`mcp-server/`** is wiring only. It calls `loadConfig()` once and builds the `AuditConfig` slice. It then builds a per-connection server factory that sets `server.registerTool = makeAccessGatedRegister(...)` and calls `registerXxxTools(server, config)` for each tool group. It passes that factory to `serveStdio`, as the modern profile in [protocol profiles](#412-protocol-profiles) sets, and logs readiness on **stderr**; a server still on the legacy profile connects a `StdioServerTransport` instead.
- **`tools/`** holds thin shells. Each validates its arguments with a `.strict()` zod schema, calls a `main/` function (passing the config slice it needs) and maps the result or thrown error to an MCP envelope through `jsonResult` or `errorResult`. `tools/**/index.ts` is coverage-excluded, so **never put logic here**.
- **`main/`** is the real implementation, grouped by concern and mirroring the tool groups. Each concern folder has an `index.ts` that re-exports it. Every entry point that touches the file system, the network or config takes its config, or the specific slice it needs (`safeRoots`, `rootPath`, `NotionConfig` and the like), as its **first argument**. There is no `console.*` here: functions return data and let the tool or the CLI present it. Reusable concerns are surfaced through the package `exports` map.
- **`cli/`** (optional) holds `cli.ts`, the `#!/usr/bin/env node` bin, and `index.ts`.
  - `cli.ts` loads `.env` itself (Node parity with Bun), parses arguments, dispatches to the **same** `main/` functions the tools use, and does **all** human-readable printing.
  - `cli/index.ts` re-exports the `main/` library surface.
  - The CLI verb surface mirrors the MCP tool surface, with the same resource and verb structure.
  - `cli.ts` is coverage-excluded; the `main/` functions it calls are not.
- **`utils/`** holds cross-MCP helpers that take the **specific primitive** they need, not the whole `Config`.
  - The common files kept in sync across siblings are `access-level.ts`, `annotations.ts`, `audit-log.ts`, and per-repo `paths`, `results` and `errors`.
  - Domain-specific utils live here too but are not shared: `git-exec.ts`, `mime.ts`, `html-sanitizer.ts`, `odata-helpers.ts`, `protected.ts` and `atomic-write.ts`.

[Back to contents](#contents)

### 4.2 Config injection

Configuration is read once, at the edge, and handed inward as a plain value. This keeps the implementation testable with a literal config and stops a stray environment read from changing behaviour in a place nobody looks.

- `loadConfig(env = process.env): Config` hydrates `process.env` from the package's `.env*` files by calling `process.loadEnvFile()` inside a try/catch, then parses the environment into a plain, immutable `Config`. Bun has no such API and throws `TypeError`, which the catch swallows, because Bun auto-loads `.env*` itself.
  - Resolve each file from the module's own location (`import.meta.url`), **not** `process.cwd()`. The compiled server is launched as `node /abs/path/dist/…` from an arbitrary working directory, so a `./`-relative path silently misses.
  - Load highest precedence first: `.env.local`, then `.env.${NODE_ENV}` (when `NODE_ENV` is set), then `.env`. `loadEnvFile` never overwrites an already-set variable, so the launcher's environment always wins over a file.
- **No module-level singleton.** Nothing reads `process.env` at import time outside `config/index.ts`. `main/` and `utils/` receive config as their first argument. Tests build a literal `Config` and pass it; they never mutate the environment and never call `loadConfig()`, which matters most for repos that walk real user directories.
- `config/index.ts` exports the access-level and audit-log types and constants, `loadConfig` and the parse helpers, as listed in [5.2](#52-config-exports-and-fields).
- `Config` always includes `accessLevel`, `auditLogMode`, `auditLogPath`, `auditLogMaxBytes` (default 10 MiB) and `auditLogKeep` (default 5), plus domain fields (`safeRoots`, `rootPath`, `auth`, …).
- **Divergence:** gsuite/m365 export `SERVER_NAME`/`SERVER_VERSION` from `config/index.ts`; others hard-code the name in `mcp-server` or `audit-log.ts`.

[Back to contents](#contents)

### 4.3 Tool naming

A tool's name is the first thing an agent sees, so every server names its tools the same way: `<app>_<resource>_<action>`, snake_case. The prefix each repository uses for `<app>` is in [5.3](#53-tool-name-prefixes).

- **Plural** resource for collection operations (`git_repos_scan`, `gsuite_email_messages_search`, `claude_code_sessions_list`).
- **Singular** for single-item operations (`claude_code_session_read`, `git_repo_commit`, `gsuite_email_message_get`).
- Metadata and lifecycle tools may drop the resource segment (`m365_about`, `gsuite_auth_start`).
- **Exception:** `mcp-ki-kb-fs`'s tools act on one implied resource, the Knowledge Base entry, so they drop the middle segment and take `<app>_<action>` (`kb_read`, `kb_list`, `kb_write`, `kb_search`), naming a resource only where another is meant (`kb_folder_create`). Accepted, because renaming them would break every client for no gain — do not flag.
- **Declared exceptions:** a repository that keeps other names records them in `[skills.ki-repo-mcp]` as `tool-name-exceptions = [...]`, with a comment above the key giving the reason and an entry under Exceptions in its `AGENTS.md`. The audit then reports them as declared rather than as a finding, and flags a listed name no tool registers.
- The CLI verb surface mirrors the tool names.

The house scheme is a deliberate **subset** of what the spec permits: per [TOOLS](sources.md), names SHOULD be 1–128 chars from `[A-Za-z0-9_.-]`. Snake_case `<app>_<resource>_<action>` stays well inside that, so a conformant house name is always a conformant spec name. The constraint to enforce is the house scheme, not the looser spec one.

[Back to contents](#contents)

### 4.4 Access-level gate (annotation-driven)

A server may expose tools that read, tools that change things and tools that cannot be undone. The operator, not the agent, decides which of those a running server registers, so the decision has to sit outside anything a tool or a caller can assert about itself. `utils/access-level.ts` exports `makeAccessGatedRegister(server, accessLevel, audit)`. At registration it derives a level from each tool's `annotations` and registers the tool only if that level is at most `config.accessLevel`:

- `readOnlyHint: true` → **read**
- `destructiveHint: true` → **destructive**
- explicit `readOnlyHint: false` AND `destructiveHint: false` → **write**
- anything else → **destructive** (fail-safe)

The four hints (`readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint`) and their semantics are defined by the spec ([TOOLS](sources.md)) and have been stable since revision 2025-03-26 (confirmed current through 2025-11-25). `destructiveHint` and `idempotentHint` are only meaningful when `readOnlyHint` is false. The gate reads them as a risk vocabulary, exactly as the spec intends.

The presets in `utils/annotations.ts` set `idempotentHint` (the `_IDEMPOTENT` variants) and `openWorldHint` (the `_REMOTE` variants) too, even though the gate keys only on read and destructive. The spec also warns clients to treat a server's annotations as **untrusted**, which is why the gate is the operator-controlled `MCP_<APP>_ACCESS_LEVEL`, not anything self-asserted at call time.

Levels nest `read ⊂ write ⊂ destructive`. The environment variable `MCP_<APP>_ACCESS_LEVEL` sets the level, with default `read`. Every tool sets `annotations` to a preset from `utils/annotations.ts`, listed in [5.4](#54-annotation-presets). Never bypass the register proxy; never derive the level from the tool name.

**Divergence:** the default access level is `read` everywhere except `mcp-acquire-whatsapp`, which defaults to `destructive`, and its audit log defaults to `off` rather than `writes`. A `read` default would unregister its six spool-writing acquisition tools, and a log on by default would keep a record of who the operator talks to. Its ADR-KI-MCP-WA-005 records both choices; the gate and the log are otherwise implemented as this standard sets — accepted, do not flag.

[Back to contents](#contents)

#### 4.4.1 Tool classes

Every KI MCP server classes its tools the same way, and a tool's annotation preset follows its class:

- **Read** (`READ_ONLY` presets): the tool only looks.
- **Write** (`WRITE` presets): anything that can be undone. This covers creating, editing and deleting drafts; moving mail to Deleted Items, Junk or a bin; labels, filing and rules; uploads; and filing or deleting calendar invitation and response emails.
- **Destructive** (`DESTRUCTIVE` presets): anything that cannot be undone. This covers emptying Deleted Items, Junk or a bin; permanent deletion; and sending anything in the operator's name, such as send, reply, reply-all and forward.

A tool whose arguments span two classes, such as a delete whose flag makes it permanent, takes the higher class or is split into two tools.

The danger the classes guard against is what cannot be taken back, above all what reaches other people in the operator's name, not the operator's own data moving somewhere it can be recovered from. Which classes a client sees is the operator's choice of the server's access level where the server is registered in MCPorter. A destructive tool is registered only when the operator has chosen the destructive level, so no agent reaches it without that express consent.

Two limits keep this honest:

- **Annotations are hints, not a guard.** The specification ([TOOLS](sources.md)) tells clients to treat a server's annotations as untrusted, a client may ignore them, and an agent running in a bypass permission mode is never asked. What holds is the access level, which stops a tool being registered at all, and the sign-in's scopes: a sign-in without a sending scope, such as Graph's `Mail.Send` or Gmail's `gmail.send`, cannot send, whatever a client does (item 4 of [OAuth security](#414-oauth-security-auth-server-repos), least-privilege scopes).
- **Classing sending as destructive is a deliberate KI widening.** The specification's `destructiveHint` marks a tool whose updates may not be additive, and a sent message adds rather than changes data. KI classes it destructive all the same, because once it reaches someone else it cannot be undone.

Whether a calendar action that tells other attendees, such as accepting, declining or cancelling an event, or creating or changing an event that sends invitations, counts as sending is not yet settled. Until it is, an audit reports how such a tool is classed as a point for judgment, not as a finding.

[Back to contents](#contents)

### 4.5 Audit logging

Logging follows the configured mode, which ordinarily records every change a server makes (the one documented exception is `mcp-acquire-whatsapp`, in [section 4.4](#44-access-level-gate-annotation-driven)), so that an operator can see afterwards what an agent did, and the record must never become a place secrets leak.

- `utils/audit-log.ts` exports the `AuditConfig` slice (`{ mode, path, maxBytes, keep }`), an `AuditEvent` shape, `appendAuditEvent(audit, event)` and `withAuditLog(audit, name, level, cb)`. `mcp-server` wires it through the gated register.
- The log is append-only JSONL with size-based rotation (`maxBytes` × `keep`).
- **Secrets never appear in the log.** Tokens, personal access tokens (PATs) and Bearer values are redacted; only ids, argument shapes, and status, scope and expiry are recorded.
- The tool boundary returns errors via `errorResult` (not `throw`), so the audit wrapper sees the `isError` envelope.

[Back to contents](#contents)

### 4.6 Security invariants

These rules keep a tool from being talked into touching something it should not: a path outside its roots, an option smuggled into a command, a process that never ends, or a secret in an error message. They apply to every server.

1. **Path containment is two-layer.** Every user path goes through a lexical normalize (rejects `..`, Windows separators) **and** a realpath check of the deepest existing ancestor against the allowed root(s) (catches symlink escape), before any `fs.*` / `execFile` / URL call. Validate against the **full** set of roots, threaded in as the first argument of the `main/` function.
2. **Cached results are re-validated.** A tool that consumes a prior tool's output (for example a scan envelope) re-checks every path against the live config before acting, so a cached result cannot widen the security boundary.
3. **Shell-out uses `execFile` with an argv array, never a shell string.** For git the call is `execFile('git', ['--no-optional-locks', '-C', repo, ...args], opts)`, and `--no-optional-locks` is mandatory.
4. **Subprocess calls are time- and memory-bounded.** Local commands use a short timeout (~8s), network commands a longer one (~60s); both are capped by `maxBuffer`. Network git sets `GIT_TERMINAL_PROMPT=0` so authentication prompts fail fast instead of hanging. Never spawn an unbounded subprocess.
5. **Directory walks are depth-limited** and prune hidden directories and `node_modules`.
6. **Identifier inputs that become argv or path tokens have tightened regex schemas** (remote and branch names, URLs, uuids, workspace, project and session ids): reject a leading `-` (option injection), `..`, and path separators. A bare `z.string().min(1)` is not acceptable.
7. **Destructive and non-idempotent tools expose `dry_run`, default `true`**, and only mutate when it is explicitly `false`. A dry run, whether a tool's `dry_run` argument or an optional CLI's `--dry-run` flag, covers the complete operation: preparatory steps (staging into an index, temporary or cache writes, lock or token acquisition, remote calls with effects) are side-effect-free as well as the final mutation. Pass native `--dry-run` through where git offers it; a flag combination that cannot be previewed without effects is rejected before any effect.
8. **Risky multi-state flags are enums, not booleans** (for example force-push: `force_mode: 'none' | 'with_lease' | 'force'`).
9. **All zod schemas are `.strict()` with bounded numerics** (`.int().max(N)`, array and string length caps).
10. **Per-item failures don't crash a batch.** They are aggregated into an `errors[]`.
11. **Errors and audit logs never leak secrets or absolute paths.** Surface caller input relative to the root. A 401 names a recovery path the caller can reach at its configured access level: where `*_auth_start` is registered at that level, name it; otherwise name the out-of-band remedy the repository ships (its `mcp-<name>-auth` bin or equivalent CLI) and the `MCP_<APP>_ACCESS_LEVEL` change that would expose the tool. A hint never names a tool that is not registered.

[Back to contents](#contents)

### 4.7 Bun vs Node

The Bun-install / Node-run split, the **`bun test` trap**, the `process.loadEnvFile()` parity call, and `NODE_ENV`-only-in-dev are the **common engineering standard**, owned by `ki-engineering`. Run `ki repo audit --skill ki-engineering --repo <repo>` for this layer; it is not re-checked here. The MCP-specific consequence is that `ki:server:mcp:dev` and `:inspect` set `NODE_ENV=development`, so production ignores `.env.*` and config must come from the client's `env` block.

[Back to contents](#contents)

### 4.8 package.json

`type`, `packageManager`, `engines`, `files`, aggregate and scoped audit wiring, lifecycle scripts, and the `build` and cli-chmod rule are the **common engineering standard** (`ki-engineering`). Copy them from a healthy sibling and let its hosted audit check them; they are not re-checked here. This section is the **MCP delta** on top, and the exact values are in [5.5](#55-package-script-and-environment-values):

- **`main` and `bin`.** `main` points at the server entry point and `bin` names it as `mcp-<name>`. A second entry is added for a CLI or an auth server where present.
- **`exports`.** Always the server entry, `./config` and `./package.json`, plus one entry per reusable `main/<concern>`.
- **`ki:server:mcp:*` scripts.** The dev, inspect and start scripts. OAuth repos with an `src/auth-server/` add the `ki:server:auth:*` pair (`ki:server:auth:dev` and `ki:server:auth:start`), and a repo with a CLI or smoke harness adds `ki:test:smoke`.
- **`ki:test:record` and `ki:test:replay` (record/replay harness).** A repo with mcporter integration recordings ships the pair together: `ki:test:record` captures a live run into `fixtures/recordings/`, and `ki:test:replay` runs against the committed fixture. Defining one without the other is drift (checked by the hosted MCP rubric).
- **CI: the smoke delta.** The common CI shape (`jdx/mise-action` plus one released `ki` plus direct `ki repo audit --repo .`, with `bun run test` only for tests the audit does not itself run) is `ki-engineering`'s. An MCP repo with a smoke harness also includes `bun run ki:test:smoke` in `.github/workflows/ci.yml`, the MCP delta checked by the hosted MCP rubric. The hosted audit verifies this workflow wiring and reports the explicit smoke command; it does not launch repository scripts.
- **Typed client: the `ki:generate:client` script.** Every repo ships a `ki:generate:client` script that emits a typed TypeScript client with `mcporter emit-ts`. The emitted `src/generated/client.ts` is committed, because it is the deliverable and not build output; it is excluded from vitest coverage. Run `bun run ki:generate:client` explicitly when refreshing it: the script is application code, not a host-owned `ki repo conform` repair. The `<server-name>` must match a registered mcporter instance (`mcporter list`).
- **Commit gate.** An MCP repository adds no hook content of its own. Its canonical hooks are the `ki-repo` frame with the `ki-engineering` package lines, published as worked examples under [`assets/githooks/`](../assets/githooks/). Copy them exactly, since `ki-repo` HOOK-4 compares each hook byte for byte ([ADR-KI-HARNESS-SKILLS-016](../../../../docs/decisions/ADR-KI-HARNESS-SKILLS-016-commit-gate-existence-and-content-are-owned-separately.md)).

[Back to contents](#contents)

### 4.9 tsconfig / vitest / biome

`tsconfig.json` (the shared compiled-TS base), `tsconfig.build.json`, and `biome.json` are the **common engineering standard** (`ki-engineering` §4.8–§4.11). When the repository selects Vitest by carrying `vitest.config.*`, that common layer also requires 100% coverage on all four metrics. Only under that selected profile does the **MCP delta** add its coverage `exclude` list: beyond the common `src/**/*.test.ts`, an MCP excludes its pure-wiring layers, which are listed in [5.5](#55-package-script-and-environment-values).

[Back to contents](#contents)

### 4.10 .env.example & env vars

The committed `.env*.example` template (real `.env.*` gitignored) and the `process.loadEnvFile` parity call are the **common engineering standard** (`ki-engineering` §4.12). The **MCP delta** is the variable prefix and a shared block of variables:

- The prefix is `MCP_<SCREAMING_SNAKE_APPNAME>_*`.
- The shared block, with its defaults, is the same across all repos and is listed in [5.5](#55-package-script-and-environment-values). Beyond it come the domain variables (`*_SAFE_ROOTS`, `*_ROOT`, OAuth client id and secret, PAT, …).

[Back to contents](#contents)

### 4.11 Docs

**Presence** of `README.md`, `CLAUDE.md` and `ROADMAP.md` is `ki-repo`'s layer (the first two universal and FAIL, `ROADMAP.md` a warn), as is where orientation lives: shared guidance in root `AGENTS.md`, which every agent host loads, imported by a `CLAUDE.md` that keeps only what is Claude's own. This section owns their **MCP content contract**, plus the three MCP-family root docs whose presence is the **MCP delta**:

- **`README.md`** is user-facing: tool catalog (purpose and I/O shape per tool), install and config, client setup, dev commands.
- **`AGENTS.md`** holds architecture invariants, security requirements, and what an agent needs beyond the README, for every agent host; `CLAUDE.md` imports it and does not restate them. It must stay in sync with the code: an `AGENTS.md` describing a layer that has since been renamed or moved (for example an `orchestrator/` section after the move to `cli/` + `main/`) is a finding.
- **`ROADMAP.md`** holds planned features and deprecations.
- **`CONTRIBUTING.md`** holds setup, dev loop, conventions (code, commits, testing) and a pre-PR checklist. _(MCP delta: presence required.)_
- **`SECURITY.md`** holds vulnerability reporting, scope (in and out), and supported versions; OAuth repos add a token-storage note. _(MCP delta: presence required.)_
- **`CHANGELOG.md`** holds release notes; it must be present **and non-empty** (an empty stub at 1.0.0 is a finding). _(MCP delta.)_

[Back to contents](#contents)

### 4.12 Protocol profiles

The MCP specification is revised by date, and the two revisions in use differ in what a server must do. A server therefore declares which one it follows by the package it depends on, and is judged against that one only. The server package family selects exactly one dated protocol profile. Do not add a claimable `.ki.toml` switch whose value can drift from executable code.

- **Legacy profile, MCP 2025-11-25.** `@modelcontextprotocol/sdk` major 1 selects the legacy profile. Its `StdioServerTransport` entry point and legacy result envelopes remain conformant; modern-only discovery and `resultType` checks do not apply.
- **Modern profile, MCP 2026-07-28.** `@modelcontextprotocol/server` major 2 selects the modern profile.
  - Each synchronous `jsonResult` and `errorResult` helper returns `resultType: "complete"`.
  - The stdio entry point supplies a per-connection server factory to the supported `serveStdio` boundary.
  - The SDK owns `server/discover`, protocol stamping, and conservative cache defaults. The repository smoke test proves that live boundary, so source audit does not require a local `server/discover` literal or handler.
- **Transition compatibility.** A modern server may retain deliberate legacy client fallback while the fleet migrates, but it remains a modern-profile server. The v2 `@modelcontextprotocol/client` package does not select the server profile.
- **Fail-closed selection.** Mixed server package families, unknown majors, a modern implementation retaining only the legacy server dependency, or a v2 server retaining the legacy SDK server boundary are violations. Migration remains receiver-owned work; the audit does not rewrite dependencies or server entry points.

[Back to contents](#contents)

### 4.13 Spec conformance: tool results, errors & metadata

These rules trace to the MCP spec's [TOOLS](sources.md) and [CHANGELOG](sources.md) pages of the server's [protocol profile](#412-protocol-profiles): 2025-11-25 for the legacy profile, 2026-07-28 for the modern one. They are how the thin `tools/` layer must shape what it returns.

- **Errors are Tool Execution Errors, not protocol errors.** The spec (clarified 2025-11-25, and unchanged in 2026-07-28) requires input-validation failures, API failures, and business-logic errors to be returned in the result envelope with `isError: true`, so the model can self-correct. Only malformed requests and unknown tools are JSON-RPC protocol errors. This is exactly why the house rule is **`errorResult` (return), never `throw`** at the tool boundary: a thrown zod or validation error would surface as a protocol error and also bypass the `withAuditLog` wrapper, which keys on the `isError` envelope. Confirm `errorResult` produces `{ content, isError: true }`.
- **Structured output is `outputSchema` + `structuredContent`, paired.**
  - A tool that returns machine-shaped data **SHOULD** declare an `outputSchema` (JSON Schema 2020-12) on registration and return the matching data in `structuredContent`, **and** (for backwards compatibility with older clients) the same JSON serialized in a text content block.
  - The cleanest path is to derive both from the same zod result schema via `zod-to-json-schema`, so schema and output cannot drift.
  - A tool that returns `structuredContent` without a declared `outputSchema`, or that uses `jsonResult` (returning JSON) without having adopted `structuredContent` at all, is a **WARN** finding. Plain text-only results need neither.
  - What `structuredContent` may hold follows the protocol profile: under 2025-11-25 it is a JSON object, so its `outputSchema` describes an object; under 2026-07-28 it may be any JSON value, such as an array, that conforms to the `outputSchema`.
- **Deterministic `tools/list` ordering.** Tools **SHOULD** be registered in a stable, predictable order within each tool-group file (for example alphabetical by tool name, or by natural CRUD order). Deterministic ordering improves prompt-cache hit rates for clients that hash the tool list. Randomised or nondeterministic registration order is a **WARN** finding.
- **`inputSchema` dialect.** The spec defaults schemas to JSON Schema 2020-12. zod-to-json-schema output is accepted by Claude; no action is needed unless a client rejects the emitted dialect, and then an explicit `$schema` is set.
- **Optional metadata** (`icons`, `title`) is available in both profiles but is not part of the house standard; adopt it per repo only if a client surfaces it. Async **Tasks** (2025-11-25's `execution.taskSupport`, an extension under 2026-07-28) are irrelevant to these short-lived stdio tools — do not flag their absence.

[Back to contents](#contents)

### 4.14 OAuth security (auth-server repos)

Only the OAuth repos, **mcp-gsuite** and **mcp-m365**, have an `auth-server/` and a token store; these items do not apply to the filesystem and subprocess repos. They trace to the spec's [SEC](sources.md) and [AUTH](sources.md) pages, whose 2025-11-25 and 2026-07-28 revisions agree on every item below except where item 8 says otherwise. The [security invariants](#46-security-invariants) still apply on top of these.

**Two roles, only one of them ours: items 1 to 6 apply, items 7 and 8 do not (yet).** Items 1 to 6 govern these repos' actual role: an OAuth **client** of a third-party identity provider (IdP: Google or Microsoft) running the loopback consent flow and holding the resulting downstream tokens. Items 7 and 8 come from the **MCP authorization framework**, which governs a server that is itself a **remote HTTP OAuth resource server** (and the authorization server fronting it). **No current workspace server occupies that role**, because all are stdio servers that obtain their own tokens, so items 7 and 8 are **N/A today**; they go live only if a server is deployed remotely. When citing items 7 and 8, say which role you mean.

1. **No token passthrough.** The server uses tokens it obtained for _itself_ against the downstream API (Google or Microsoft Graph); it must never accept a caller-supplied token and forward it. (Spec: "MCP servers MUST NOT accept any tokens that were not explicitly issued for the MCP server.")
2. **Authorization-code flow with PKCE and a single-use `state`.** The loopback OAuth flow generates a cryptographically random `state`, stores it server-side until the callback, validates an **exact** match, and expires or deletes it after one use. Reject a callback with missing or mismatched `state`.
3. **Exact `redirect_uri` match.** The loopback redirect is compared by exact string, not by prefix or wildcard.
4. **Least-privilege scopes.** Request only the scopes the shipped tools need; do not pre-request a broad catalog. Scope creep is a finding.
5. **SSRF discipline on any fetched URL.** Discovery, token and Graph endpoints are HTTPS and host-pinned to the known provider. Never fetch an attacker-influenceable URL, and never follow redirects to internal, loopback or link-local addresses (`169.254.169.254`, `10/172.16/192.168`, `::1`).
6. **Secure token storage and redaction.** Refresh and access tokens are stored with restrictive file permissions outside any served root, never logged, and redacted from the audit log and from error messages (already required by the invariant that errors and logs never leak secrets, item 11 of the [security invariants](#46-security-invariants)). A 401 never echoes the token; its recovery hint follows that same item, naming only a path reachable at the configured access level.
7. **RFC 8707 `resource` parameter and audience validation: _remote resource-server role only; N/A to current repos_.** Per the AUTH page, in both revisions: when an MCP **client** obtains a token to call a **remote** MCP server, it MUST include a `resource` parameter naming that server's canonical URI; the authorization server SHOULD bind it into the token's `aud`; and the server, **acting as an OAuth resource server**, MUST validate `aud` before accepting the token, rejecting any whose audience isn't itself (a token-passthrough defense, item 1). This governs the MCP authorization framework, not a third-party OAuth-client flow: the current stdio servers are not resource servers, and their IdPs (Google, Microsoft v2) scope tokens by **scope**, not RFC 8707 `resource`, so there is nothing to implement here today. The live protection for our servers is item 1 (no token passthrough).
8. **Client ID Metadata Documents (SHOULD): _authorization-server role only; N/A to current repos_.** Per the AUTH page, an **authorization server** SHOULD declare `client_id_metadata_document_supported: true` and accept URL-formatted `client_id` values. It fetches the JSON document at that URL over HTTPS, validates that its `client_id` matches the URL exactly, and validates the request's `redirect_uri` against its `redirect_uris`, with SSRF mitigations on the fetch (item 5). It is the preferred client-registration path: 2026-07-28 asks it of authorization servers and MCP clients alike, and deprecates Dynamic Client Registration, kept only for authorization servers without it. Our servers are OAuth **clients**, not authorization servers (the authorization server is Google or Microsoft), so they cannot declare CIMD and this does not apply; it goes live only for a workspace component that itself acts as an MCP authorization server.

[Back to contents](#contents)

## 5. Reference

Exact values the rules in section 4 point to. Each subsection names the rule that needs it.

[Back to contents](#contents)

### 5.1 The source layout

The folder tree that [project layout](#41-project-layout) and [layer responsibilities](#411-layer-responsibilities) describe:

```text
src/
├── config/index.ts        # loadConfig(env?) → Config; types/constants re-export
├── mcp-server/index.ts     # stdio wrapper (entry point) — coverage-excluded
├── tools/<group>/index.ts  # MCP tool definitions — coverage-excluded, no logic
├── main/<concern>/         # real implementation, library-usable; index.ts re-export per concern
├── cli/                    # OPTIONAL: cli.ts (bin, all printing) + index.ts (re-export)
└── utils/                  # cross-MCP helpers, kept in sync across siblings
```

[Back to contents](#contents)

### 5.2 Config exports and fields

What [config injection](#42-config-injection) requires of `config/index.ts`. The universal exports are:

- `type AccessLevel = 'read' | 'write' | 'destructive'`
- `const ACCESS_LEVELS = ['read','write','destructive'] as const`
- `const ACCESS_LEVEL_RANK = { read:1, write:2, destructive:3 }`
- `type AuditLogMode = 'off' | 'writes' | 'all'`
- `loadConfig`, plus parse helpers (`parseAccessLevel`, `parseAuditLogMode`, `parseNonNegativeInt`).

[Back to contents](#contents)

### 5.3 Tool name prefixes

The `<app>` prefix each repository uses under [tool naming](#43-tool-naming):

| Repo                     | `<app>` prefix(es)                                                   |
| ------------------------ | -------------------------------------------------------------------- |
| mcp-git-audit            | `git`                                                                |
| mcp-ki-kb-fs             | `kb`                                                                 |
| mcp-gsuite               | `gsuite`                                                             |
| mcp-m365                 | `m365`                                                               |
| mcp-housekeeping-claude  | `claude_code`, `claude_desktop`, `vscode`                            |
| mcp-housekeeping-chatgpt | `chatgpt`, `codex`                                                   |
| mcp-acquire-whatsapp     | `whatsapp`                                                           |

[Back to contents](#contents)

### 5.4 Annotation presets

The presets in `utils/annotations.ts` that every tool uses under [the access-level gate](#44-access-level-gate-annotation-driven): `READ_ONLY`, `WRITE`, `WRITE_IDEMPOTENT`, `WRITE_IDEMPOTENT_REMOTE`, `DESTRUCTIVE`, `DESTRUCTIVE_REMOTE`, `DESTRUCTIVE_ONESHOT`, plus `_REMOTE` and read variants per repo. `DESTRUCTIVE_ONESHOT` means the effect depends on current file-system or index state.

[Back to contents](#contents)

### 5.5 Package, script and environment values

The values behind [package.json](#48-packagejson), [tsconfig / vitest / biome](#49-tsconfig--vitest--biome) and [.env.example & env vars](#410-envexample--env-vars):

- **`main`** is `"main": "dist/mcp-server/index.js"`, and **`bin`** is `"bin": { "mcp-<name>": "dist/mcp-server/index.js" }`, plus a second entry for a CLI (`"mcp-<name>-<verb>": "dist/cli/cli.js"`) or an auth server (`"mcp-<name>-auth"`) where present.
- **`exports`** are always `"."` (→ `dist/mcp-server`), `"./config"` and `"./package.json"`, plus one entry per reusable `main/<concern>`.
- **`ki:server:mcp:*` scripts** are `ki:server:mcp:dev` and `ki:server:mcp:inspect` (both `NODE_ENV=development bun …`) and `ki:server:mcp:start` (`bun run build && node dist/mcp-server/index.js`).
- **Typed client command:** `mcporter emit-ts <server-name> --mode client --out src/generated/client.ts --types-out src/generated/types.d.ts`.
- **Coverage `exclude` list under the selected Vitest profile:** `src/mcp-server/index.ts`, `src/tools/**/index.ts`, `src/utils/annotations.ts`, plus `src/auth-server/**`, `src/cli/cli.ts`, and pure-data modules (`src/utils/notion-args.ts`) where present.
- **Shared environment block**, across all repos: `MCP_<APP>_ACCESS_LEVEL` (default `read`), `MCP_<APP>_AUDIT_LOG` (default `writes`), `MCP_<APP>_AUDIT_LOG_PATH` (default `~/.local/state/mcp-<name>/audit.jsonl`), `MCP_<APP>_AUDIT_LOG_MAX_BYTES` (10485760) and `MCP_<APP>_AUDIT_LOG_KEEP` (5).

[Back to contents](#contents)
