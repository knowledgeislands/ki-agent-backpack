---
ki-document-type: exemplars@2026-11-17T00:55:00Z
---

# MCP Server Exemplars

## Contents

- [Reference implementations](#reference-implementations)
- [Selected patterns](#selected-patterns)

Curated patterns for authoring or auditing a Knowledge Islands MCP server. Adapt them to the server's tool surface and env-var namespace; do not copy them wholesale. The rules are in [standard-mcp-servers.md](standard-mcp-servers.md), and the spec and community sources are in [sources.md](sources.md).

## Reference implementations

- [`mcp-git-audit`](https://github.com/knowledgeislands/mcp-git-audit): layout, config, access-level gate, audit logging, testing.
- [`mcp-gsuite`](https://github.com/knowledgeislands/mcp-gsuite): the auth-server variant, with a dual bin, an OAuth client and `auth-server/` beside `mcp-server/`.

## Selected patterns

### `package.json` — the MCP delta

The `name`, `bin`, `main`, `exports` and `files` fields are the MCP contract on top of the engineering baseline. `name` follows the scoped `@knowledgeislands/mcp-<name>` convention. `bin` exposes `mcp-<name>` pointing at the compiled stdio entry point. `exports` exposes the server entry, config, each `main/<concern>` surface, and `./package.json` — nothing from `tools/` (those are internal shells). `files` is `["dist"]` only; source is never published.

```json
{
  "name": "@knowledgeislands/mcp-git-audit",
  "description": "MCP server — git working-tree and upstream repository audit.",
  "version": "1.0.0",
  "bin": { "mcp-git-audit": "dist/mcp-server/index.js" },
  "main": "dist/mcp-server/index.js",
  "files": ["dist"],
  "exports": {
    ".": {
      "types": "./dist/mcp-server/index.d.ts",
      "import": "./dist/mcp-server/index.js"
    },
    "./config": {
      "types": "./dist/config/index.d.ts",
      "import": "./dist/config/index.js"
    },
    "./repo-audit": {
      "types": "./dist/main/repo-audit/index.d.ts",
      "import": "./dist/main/repo-audit/index.js"
    },
    "./package.json": "./package.json"
  },
  "engines": { "node": ">=22.0.0" }
}
```

An auth-server repo (e.g. `mcp-gsuite`) adds a second `bin` entry: `"mcp-gsuite-auth": "dist/auth-server/index.js"` and an `./auth` export pointing at `dist/main/auth/`.

### stdio entry point — `src/mcp-server/index.ts`

The entry point loads config, creates the server, wires the access-gated register, registers tool groups and connects over stdio. Startup diagnostics go to **stderr** (stdout is the MCP wire). It holds no logic and is **coverage-excluded**.

```typescript
#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { loadConfig, SERVER_VERSION } from '../config/index.js'
import { registerRepoAuditTools, registerRepoSyncTools } from '../tools/index.js'
import { makeAccessGatedRegister } from '../utils/access-level.js'

const config = loadConfig()

console.error(`mcp-git-audit starting...`)
console.error(`  MCP_GIT_AUDIT_ACCESS_LEVEL=${config.accessLevel}`)

const server = new McpServer({ name: 'mcp-git-audit', version: SERVER_VERSION })
server.registerTool = makeAccessGatedRegister(server, config.accessLevel, {
  mode: config.auditLogMode,
  path: config.auditLogPath,
  maxBytes: config.auditLogMaxBytes,
  keep: config.auditLogKeep
})

registerRepoAuditTools(server, config)
registerRepoSyncTools(server, config)

const transport = new StdioServerTransport()
await server.connect(transport)
console.error(`mcp-git-audit ready`)
```

### Client registration — `.mcp.json` / `mcpServers` entry

The registration block for Claude Code (`.mcp.json` at the repo root) or Claude Desktop (`mcpServers` in the JSON config). It runs the compiled `dist/mcp-server/index.js` under `node` (the Bun-install / Node-run split). Env vars are the only configuration surface.

```json
{
  "mcpServers": {
    "mcp-git-audit": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-git-audit/dist/mcp-server/index.js"],
      "env": {
        "MCP_GIT_AUDIT_SAFE_ROOTS": "~/dev:~/projects",
        "MCP_GIT_AUDIT_ACCESS_LEVEL": "read"
      }
    }
  }
}
```

The access level defaults to `read` when the env var is absent; set it explicitly so the registration is self-documenting.

### Conditional Vitest coverage config — excluding the server wiring layer

This applies only when the repository selects the Vitest profile by carrying `vitest.config.*`. Coverage is 100 % on all four metrics over `main/` and `utils/`; the entry point, tool-registration shells, annotation constants and generated code are excluded as wiring and data, not behaviour. The environment block neutralises git global and system config so tests are isolated from the developer's own.

```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    fileParallelism: false,
    env: {
      GIT_CONFIG_GLOBAL: '/dev/null',
      GIT_CONFIG_SYSTEM: '/dev/null',
      GIT_CONFIG_COUNT: '0'
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.test.ts',
        'src/generated/**', // typed clients from codegen
        'src/mcp-server/index.ts', // stdio wiring — coverage-excluded
        'src/tools/**/index.ts', // tool registration shells — no logic
        'src/utils/annotations.ts' // pure data constants
      ],
      thresholds: { lines: 100, functions: 100, branches: 100, statements: 100 }
    }
  }
})
```
