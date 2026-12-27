---
ki-document-type: exemplars@2026-11-17T00:55:00Z
---

# Subagent projection examples

## Runtime binding: `claude`

Project a role already approved through the [portable role standard](standard-portable-subagents.md) into Claude Markdown/YAML, the [`claude` runtime reference](standard-runtime-claude.md)'s projection:

```md
---
name: change-reviewer
description: Reviews a bounded change when evidence-backed review is requested.
tools: [Read, Grep]
---

Read the approved role contract and its named evidence before producing the bounded review.
```

The example demonstrates only native source shape. It is not evidence that the role is published, selected, activated, or executed by the host.
