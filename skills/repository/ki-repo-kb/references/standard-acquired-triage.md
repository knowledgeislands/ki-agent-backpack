---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:28:57Z
ki-status: in force
---

# Receiver triage of acquired packets

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Delivery](#41-delivery)
  - [4.2 Intake handling](#42-intake-handling)
  - [4.3 Receiver authority](#43-receiver-authority)

## 1. Introduction

How a Knowledge Base receives a packet the acquire port delivers to a territory principal: what the delivery holds, how the receiver handles it, and what the receiver may and may not do with it. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The receiver's handling of delivered acquired packets.

### 2.1 In scope

- What a delivery holds and when it is accepted.
- The receiver's intake handling: filing, turning into work or parking.
- What the receiver writes, records and leaves alone.

[Back to contents](#contents)

### 2.2 Out of scope

- The knowledge dispositions of each AI session: the [common acquisition receiver-local triage rule](../../../keystone/ki-acquire/references/standard-acquisition.md#48-receiver-local-triage) in `ki-acquire`.
- The working-area folders a Capital manages: the [principal standard](standard-principal.md#42-managed-working-area-folders).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Delivery** | A folder holding one whole capture package, delivered to a territory principal. **Standard:** this one, [4.1](#41-delivery) |
| **Intake handling** | The receiver's choice of where a packet goes or what work follows: file it, turn it into work, or park it. **Standard:** this one, [4.2](#42-intake-handling) |
| **Knowledge disposition** | What happened to the knowledge in each AI session. **Standard:** [common acquisition standard](../../../keystone/ki-acquire/references/standard-acquisition.md#48-receiver-local-triage) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Delivery

A delivery to a territory principal is accepted on delivery: the acquire port hands the packet over, and from then on the receiver starts triage from the delivered folder and owns what happens to its local copies. The acquire port alone delivers packets.

- **Where it goes.** The acquire port delivers straight into the Capital's Harbour area, `+/_harbour/`, as one folder per delivery. Nothing is delivered to a Capital until that Capital's lower-case `+/_harbour/` is in place.
- **How it is named.** `<YYYY-MM-DD>-<slug>`: the date of delivery, then a kebab-case slug, all in lower case, as `+/_harbour/2026-12-04-board-meeting/`.
- **What it holds.** The folder is the whole delivery and holds no subfolder: it contains one whole capture package, its files side by side, preserving original names and bytes without an extra manifest, dispatch ID or ledger. Several packages delivered together are several delivery folders, one each.

AUDIT warns, under PRINCIPAL-6, on a folder directly in `+/_harbour/` not named `<YYYY-MM-DD>-<slug>` in lower case, and on a delivery folder that holds a subfolder; it reads only folder names and moves nothing.

[Back to contents](#contents)

### 4.2 Intake handling

Choose the packet’s intake handling under the receiver’s local governance. This decides where it goes or what work follows; the [common acquisition receiver-local triage rule](../../../keystone/ki-acquire/references/standard-acquisition.md#48-receiver-local-triage) separately records what happened to the knowledge in each AI session: harvested, retained as source evidence, routed onward or no residual knowledge. Intake handling alone proves none of those outcomes. A partial session keeps its coverage gap and cannot be marked fully triaged or as containing no residual knowledge.

- **File the packet:** preserve the original package and its provenance when filing it in the appropriate local knowledge area. Any derived canonical knowledge follows the base's normal adoption and Enactment rules; delivery alone does not make it canonical.
- **Turn it into work:** use the receiver's selected work adapter and normal capture, selection and approval rules. Keep a source link to the packet; delivery does not automatically adopt work, make it Ready or authorise implementation.
- **Park it:** retain the packet in its delivery folder until the receiver can triage it. Parking needs no invented manifest, dispatch ledger or receipt written into the packet.

[Back to contents](#contents)

### 4.3 Receiver authority

The receiver owns a delivered packet, and its authority is bounded in both directions: it may not write back to the acquire port, and triage gives it no wider reach than the packet itself.

- **Nothing goes back to the acquire port.** Write nothing back into the acquire port. Handle a misdelivered packet case by case under receiver authority; there is no `returned <reason>` mark or automatic return route.
- **Dispositions are recorded beside the package, not in it.** Record session dispositions and their evidence in a labelled receiver-triage section of the package’s existing README or capture document under the common rule; do not alter preserved source text, provenance, filenames or original bytes.
- **A parked packet needs nothing more.** A parked packet needs no extra marker or document, and may remain unreviewed with its gaps visible.
- **Triage is not permission to destroy or send on.** Triage does not grant permission to delete originals, rewrite preserved source material or dispatch into another repository. Any later trade follows its own authority and intake rules.

[Back to contents](#contents)
