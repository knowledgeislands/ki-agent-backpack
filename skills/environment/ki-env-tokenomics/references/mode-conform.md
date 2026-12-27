---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode CONFORM

CONFORM is report-only. Review only the declared selected-repository configuration and route a finding to the owner named in the audit; this skill does not change runtime or other-owner artifacts.

## Runtime binding

- **`claude-code`:** CONFORM is report-only unless a future item proves an existing safe, item-owned write. It emits no writes or commands because changing Claude instructions, settings, MCP access, or operational compression state can remove capability or destroy history.
- **`chatgpt-codex`:** CONFORM is report-only. It emits no writes or commands because no safe item-owned Codex configuration write is proven.
