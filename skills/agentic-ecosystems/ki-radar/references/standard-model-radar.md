---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-28T13:15:00Z
ki-status: in force
---

# Model radar standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Authority and boundary](#41-authority-and-boundary)
  - [4.2 Snapshot schema](#42-snapshot-schema)
    - [4.2.1 The root](#421-the-root)
    - [4.2.2 Models](#422-models)
    - [4.2.3 Executable routes](#423-executable-routes)
    - [4.2.4 Benchmarks](#424-benchmarks)
    - [4.2.5 Evidence](#425-evidence)
  - [4.3 Dates and freshness](#43-dates-and-freshness)
  - [4.4 Evidence and movement review](#44-evidence-and-movement-review)
- [5. Reference](#5-reference)
  - [5.1 Model properties](#51-model-properties)
  - [5.2 Route properties](#52-route-properties)
  - [5.3 Benchmark properties](#53-benchmark-properties)
  - [5.4 Evidence record properties](#54-evidence-record-properties)

## 1. Introduction

This standard defines a portable evidence and lifecycle contract for reviewing language models and executable model-agent routes. It separates identity, route support, recommendation, retirement, benchmark applicability, and evidence so that no single score silently becomes policy. It is one of `ki-radar`'s two subject standards: [the radar standard](standard-radar.md) holds what both share, the evidence core, the monthly cadence and the one REFRESH. The sources behind it are in [the sources file](sources.md).

The rules start with who decides: the committed snapshot is the structured current state, and outside sources support single claims without overriding reviewed local judgment ([4.1](#41-authority-and-boundary)). They then set the shape of the snapshot, a root and four kinds of record, models, executable routes, benchmarks and evidence, and the checks that expose contradictions between them ([4.2](#42-snapshot-schema)). The last two parts say how dates and freshness work ([4.3](#43-dates-and-freshness)) and what a reviewer judges beyond mechanical validity ([4.4](#44-evidence-and-movement-review)). The property names and permitted values are in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

The model radar's committed snapshot and its review.

### 2.1 In scope

- The `model-radar.toml` snapshot's schema: models, executable routes, benchmarks and evidence.
- Dates, freshness and the refresh cadence.
- How evidence and recommendation movement are reviewed.

[Back to contents](#contents)

### 2.2 Out of scope

- Bounded discovery: [`ki-acquire pulse`](../../../keystone/ki-acquire/SKILL.md).
- Portable purpose categories: [`ki-env-tokenomics`](../../../environment/ki-env-tokenomics/SKILL.md); runtime configuration: the runtime adapters.
- Downstream work adoption: [`ki-work next`](../../../keystone/ki-work/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Snapshot** | The committed `model-radar.toml`, the radar's structured current state. **Standard:** this one, [4.1](#41-authority-and-boundary) |
| **Executable route** | A model reached through a named agent, protocol and access, with its own recommendation and support. **Standard:** this one, [4.2.3](#423-executable-routes) |
| **Recommendation** | A route's ring: `adopt`, `trial`, `assess` or `hold`. **Standard:** this one, [4.2.3](#423-executable-routes) |
| **Evidence record** | A reviewed source with its unit and independence, referenced by models, routes and benchmarks. **Standard:** this one, [4.2.5](#425-evidence) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Authority and boundary

The committed `model-radar.toml` snapshot is the structured current state. External sources support individual claims but do not override reviewed local judgment. `ki-acquire pulse` owns bounded discovery, `ki-env-tokenomics` owns portable purpose categories, runtime adapters own runtime configuration, and `ki-work next` owns downstream work adoption.

AUDIT is read-only. CONFORM may regenerate only the derived rubric publication. Every change to authored radar state remains diagnostic or guarded because correcting a record can change recommendation, support, or retirement meaning.

[Back to contents](#contents)

### 4.2 Snapshot schema

The root, then each of the four record tables.

[Back to contents](#contents)

#### 4.2.1 The root

The root contains `schema = 1`, one `reviewed_on` ISO calendar date, and exactly four map tables: `models`, `routes`, `benchmarks`, and `evidence`. Each record key is its stable lower-case hyphenated identity and each record repeats that value in `id`. Stable identities do not encode a recommendation or lifecycle state.

[Back to contents](#contents)

#### 4.2.2 Models

A model has a stable identity and display name, and records its provider, how open it is, under which licence, its retirement state, when it was reviewed and the evidence for and against it. The exact property names and permitted values are in [5.1](#51-model-properties). Three rules apply to the values:

- `openness` applies to the exact variant; family association is not evidence.
- `license` is the exact reviewed licence name or identifier, not a generic open/proprietary label.
- `retirement` says whether the model is `active`, `retiring` or `retired`.

[Back to contents](#contents)

#### 4.2.3 Executable routes

A route is a model reached through a named agent, protocol and access, and it carries its own recommendation, support and movement. The exact property names and permitted values are in [5.2](#52-route-properties). Two rules apply to the values:

- A self-hosted route still names its practical locality.
- `movement` describes the current review, not maturity.

`default` support requires `adopt`; a default route cannot use a retiring or retired model. A route for a retired model must be `not-integrated` and `hold`. These checks expose contradictions but do not choose the repair.

[Back to contents](#contents)

#### 4.2.4 Benchmarks

A benchmark records who owns it, what unit it measures, its domain and metric, its constraints, reproducibility, risks and run cost, how applicable it is, where it is in its lifecycle, when it was published and its data as of, when it was reviewed, its evidence and, optionally, a successor. The exact property names and permitted values are in [5.3](#53-benchmark-properties).

A retired benchmark is `not-applicable` and may name an existing successor. A current benchmark cannot be `not-applicable`. Publication and data dates remain distinct so old data beneath a recently edited page stays visible.

[Back to contents](#contents)

#### 4.2.5 Evidence

An evidence record identifies a reviewed source, with its unit and how independent it is, and may carry notes. The exact property names and permitted values are in [5.4](#54-evidence-record-properties). The `unit` uses the same vocabulary as benchmark units.

Every evidence or counter-evidence reference resolves to one evidence record. Counter-evidence is retained rather than averaged away. Provider evidence may establish identity, access, licence, pricing, and lifecycle, but provider-reported performance alone cannot justify inward recommendation movement.

[Back to contents](#contents)

### 4.3 Dates and freshness

All dates use real `YYYY-MM-DD` calendar values. The snapshot and each record must not be future-dated. Freshness and cadence follow [the radar standard](standard-radar.md#44-dates-and-cadence): the one REFRESH runs monthly, or earlier when a material release or deprecation warrants it, and a review older than 35 days, a month and four days of grace, warns, but elapsed time alone does not invalidate historical evidence.

[Back to contents](#contents)

### 4.4 Evidence and movement review

Mechanical validity is only the floor. Reviewers determine whether:

- the evidence evaluates the declared unit and use case;
- materially independent sources corroborate consequential claims where available;
- cost, latency, context, privacy, licence, route availability, and feasible hardware remain visible;
- a trial or adoption has local-fit evidence from public or synthetic work proportional to its consequence, except a default moved to its like-for-like successor under the model-tier standard's [movement rule](standard-model-tiers.md#45-when-a-tier-default-moves); and
- the rationale preserves material uncertainty and counter-evidence.

No benchmark or composite score is universally authoritative. Results from unlike units may corroborate one another but must not be numerically merged without an explicit defensible method.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 Model properties

The properties of a model record ([4.2.2](#422-models)), and the values they may take:

A model records `id`, `display_name`, `provider`, `openness`, `license`, `retirement`, `reviewed_on`, `evidence`, and `counter_evidence`.

- `openness` is `proprietary`, `open-weight`, or `open-source-ai-definition`. It applies to the exact variant; family association is not evidence.
- `retirement` is `active`, `retiring`, or `retired`.
- `license` is the exact reviewed licence name or identifier, not a generic open/proprietary label.

### 5.2 Route properties

The properties of an executable route ([4.2.3](#423-executable-routes)), and the values they may take:

A route records `id`, `model`, `agent`, `protocol`, `access`, `locality`, `recommendation`, `support`, `movement`, `reviewed_on`, `evidence`, and `counter_evidence`.

- `access` is `vendor-api`, `gateway-api`, `subscription-agent`, or `self-hosted`.
- `locality` is `laptop`, `workstation`, `server`, `cluster`, or `unavailable`. A self-hosted route still names its practical locality.
- `recommendation` is `adopt`, `trial`, `assess`, or `hold`.
- `support` is `default`, `available`, `evaluation`, or `not-integrated`.
- `movement` is `new`, `inward`, `outward`, or `unchanged` and describes the current review, not maturity.

### 5.3 Benchmark properties

The properties of a benchmark ([4.2.4](#424-benchmarks)), and the values they may take:

A benchmark records `id`, `display_name`, `owner`, `unit`, `domain`, `metric`, `constraints`, `reproducibility`, `risks`, `run_cost`, `applicability`, `lifecycle`, `published_on`, `data_as_of`, `reviewed_on`, `evidence`, and optional `successor`.

- `unit` is `bare-model`, `provider-endpoint`, `model-agent`, or `task-environment`.
- `applicability` is `primary`, `corroborating`, `discovery`, or `not-applicable`.
- `lifecycle` is `current`, `watch`, or `retired`.

### 5.4 Evidence record properties

The properties of an evidence record ([4.2.5](#425-evidence)), and the values they may take:

An evidence record contains `id`, `title`, `url`, `unit`, `independence`, and `reviewed_on`, plus optional `notes`.

- `unit` uses the same vocabulary as benchmark units.
- `independence` is `provider`, `independent`, or `local`.

[Back to contents](#contents)
