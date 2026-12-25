---
ki-document-type: change@0.x.x
ki-revised: 2026-12-25T10:00:00Z
ki-status: rolling out
ki-inputs:
  - example/seat-pool@main
ki-outputs:
  - example/seat-pool:docs/pool.md
---

# Seat pool opening size

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Outline](#4-outline)
- [5. Steps](#5-steps)
- [6. Changes](#6-changes)
- [7. Open](#7-open)

## 1. Introduction

A first request to an empty pool waits while a seat starts. The pool should be ready before anyone asks, within a small and predictable cost.

## 2. Scope

### 2.1 In scope

- The pool opens with two seats, so a first request is served at once.
- A seat idle for an hour is closed, down to the opening size.

### 2.2 Out of scope

- Growing the pool above two seats under load: seats are added by hand, because load has not yet shown a need.
- Opening one seat only, which leaves a second simultaneous request waiting.

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Seat** | One running worker that serves requests. **Standard:** none yet |
| **Opening size** | The number of seats the pool starts with and falls back to. **Standard:** none yet |

## 4. Outline

The pool starts two seats when it opens and keeps at least that many while it runs. Each seat serves one request at a time. A seat idle for an hour closes unless it is one of the two kept. The opening size is a setting with a default of two, so a deployment can change it without a release.

> - **Change** 1 in [6. Changes](#6-changes): the pool opens with the opening size.
> - **Open** 1 in [7.1 Questions](#71-questions): how long a seat may take to start.

## 5. Steps

1. [x] Add the opening size setting with a default of two.
2. [ ] Start the opening seats when the pool opens.
3. [ ] Close an idle seat after an hour, never below the opening size. Waits on the question about seat start-up time.

## 6. Changes

| No. | Where | Before | After |
| --- | --- | --- | --- |
| 1 | `example/seat-pool:docs/pool.md`, Opening, from [4. Outline](#4-outline) | The pool opens empty and starts a seat on the first request. | The pool opens with two seats, set by the opening size. |

## 7. Open

### 7.1 Questions

#### 7.1.1 START-TIME: How long may a seat take to start?

- **Context.** The opening seats start while the pool opens. If starting a seat can take a minute, the pool would open late; the pool's owner needs to say how late is acceptable.
- **Recommendation.** Allow up to thirty seconds, then open anyway and start the rest in the background.
- Benefit: high · Cascade: contained · Confidence: medium (the slowest hosts are unmeasured) · Waits on: none
- **Confidence.** Medium: thirty seconds suits the usual case, but the slowest hosts are unmeasured.
- **Reasoning.** Opening late hurts every request, while a seat arriving late hurts only the second simultaneous one.
- **Confidence checks.** A start-up time measured on the slowest host would settle it.
- **From:** [4. Outline](#4-outline)

### 7.2 Gaps

None.

### 7.3 Consequences

None.
