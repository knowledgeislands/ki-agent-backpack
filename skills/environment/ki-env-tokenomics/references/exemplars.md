---
ki-document-type: exemplars@2026-11-17T00:55:00Z
ki-revised: 2026-12-04T21:10:00Z
---

# Tokenomics exemplars

## A portable declaration

```toml
[skills.ki-env-tokenomics]
preferred_model_type = "standard"

[skills.ki-env-tokenomics.budgets]
total = 30000
```

The declaration expresses portable policy. Runtime-specific model names, compression integration, and measured context surfaces are reported only by a selected runtime adapter.

## A snapshot: worked example

A baseline snapshot of one estate, taken on 2 December 2026 under [the snapshot standard](standard-snapshot.md): seven days to a stated UTC end, two machines, 22 bots, 76,074 model calls. Figures are weighted millions, labelled `~`.

### The data file

The top of a data file in the proposed format, with generic names for the bot, machine and seat:

```json
{
  "schema": "token-economics/1",
  "kind": "baseline",
  "taken": "2026-12-02T17:50:00Z",
  "method": "ki tokens 0.19.0",
  "previous": null,
  "window": { "start": "2026-11-25T17:50:00Z", "end": "2026-12-02T17:50:00Z" },
  "weights": { "i": 1, "cc": 1.25, "cr": 0.1, "o": 5 },
  "bots": {
    "bot-a": {
      "machine": "machine-a",
      "account": "seat-1",
      "total": { "i": 0, "cc": 0, "cr": 0, "o": 0, "calls": 0, "w": 0 },
      "wakes": { "mail": { "n": 0, "w": 0, "tok": {}, "noreply": 0, "noreply_w": 0 } }
    }
  },
  "accounts": {
    "seat-1": { "total": { "i": 0, "cc": 0, "cr": 0, "o": 0, "calls": 0, "w": 0 }, "bots": ["bot-a"] }
  }
}
```

### Headline findings, and where each went

| Finding | Figures | Lever and owner |
| --- | --- | --- |
| Subagents and runs carry most of the cost | ~1,220 of ~1,751 (70%); runs work at a median context of 85,000 to 145,000 tokens, so the cost is re-reading context, not output | Model mix: [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md)'s model rule and lean brief, and [`ki-radar`](../../../agentic-ecosystems/ki-radar/SKILL.md) before any default moves |
| One frontier model runs nearly everything | 99% of weighted tokens; cache reads 58%, cache writes 26%, output 16% | Model mix: as above |
| The fixed reload is half of what wakes cost | first calls ~260 of ~530 in main chats (49%); 22% of wakes cold, their cache writes ~148 against ~12 had the cache been warm | Reload size: the store's bootstrap file, souls and memories; cache lifetime to the runtime adapter |
| Most wakes are not the owner | owner 14%, mail 24%, task or run notifications 23%, automation 32%, the heaviest per wake | Wakes: [`ki-agentic-bots`](../../../agentic-ecosystems/ki-agentic-bots/SKILL.md)' wake rules |
| Many wakes carry nothing | 21% of wakes ended NO_REPLY, ~84 (16% of wake cost); 45% of mail wakes | Wakes: the bootstrap file's mail rules; what the host wakes a bot for, as a query to the owner with the exact text for the host's owner |
| A housekeeper starts afresh nearly every wake | 42% of its cost is first calls | Reload size: that bot's soul and host settings |
| Codex is small beside Claude | ~2% of the Claude total, on one machine | None: watched in the next snapshot |

The recommendations were ranked by estimated weekly saving with a confidence each; savings that act on the same first-call cost overlap, so the report flagged them rather than adding them up.
