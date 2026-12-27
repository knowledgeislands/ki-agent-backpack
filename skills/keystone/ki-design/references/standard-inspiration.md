---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:26:45Z
ki-status: in force
---

# Inspiration standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The collection](#41-the-collection)
  - [4.2 The brief](#42-the-brief)
  - [4.3 Choosing resources](#43-choosing-resources)
  - [4.4 Observing an example](#44-observing-an-example)
  - [4.5 What a selection returns](#45-what-a-selection-returns)
  - [4.6 Refreshing the collection](#46-refreshing-the-collection)
- [5. Reference](#5-reference)
  - [5.1 Examples](#51-examples)

## 1. Introduction

How `ki-design inspire` turns a curated collection of design galleries into useful references for the current website, app or component. This is a research and design process, with no required governance dependencies or implementation stack. The collection itself, with its URLs, routing notes and review dates, is in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

Finding visual references for a design and turning the selected examples into a direction.

### 2.1 In scope

- What the curated collection is and what including a source in it means.
- The brief an inspiration request starts from.
- Which resources a request starts with.
- How an example is observed, and what a selection returns.
- How the collection is refreshed.

[Back to contents](#contents)

### 2.2 Out of scope

- How any design is shaped, from its brief through options and review: [the design standard](standard-design.md).
- Keeping a design system: [`ki-design-system`](../../../design/ki-design-system/SKILL.md).
- Website repository structure: [`ki-repo-website`](../../../repository/ki-repo-website/SKILL.md).
- Implementing the selected direction, which runs under the current task's authority and toolchain.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Collection** | The curated set of design galleries and design tools listed in the sources file, each with its routing note. **Standard:** this one, [4.1](#41-the-collection) |
| **Routing note** | A source's note in the collection saying what it is useful for and what to check before borrowing from it. **Standard:** this one, [4.1](#41-the-collection) |
| **Selection** | The short set of inspected examples an inspiration request returns, each with its observation and adaptation. **Standard:** this one, [4.5](#45-what-a-selection-returns) |
| **Direction** | The coherent recommendation a selection concludes with, fitting the site's or app's content and identity. **Standard:** this one, [4.5](#45-what-a-selection-returns) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 The collection

Read [the source list](sources.md#222-inspiration-collection) when choosing resources or refreshing the collection. It owns the URLs, routing notes, and review dates. Inclusion of a gallery or design tool expresses interest in it, not approval of every design or output it contains, nor evidence of accessibility, conversion performance or implementation quality, nor a universal product recommendation.

[Back to contents](#contents)

### 4.2 The brief

Use the current brief: page or component, audience, intended action, visual preferences, and any existing brand or technical constraints. Ask only for missing context that would materially change the search; an exploratory request can start with a stated assumption.

[Back to contents](#contents)

### 4.3 Choosing resources

For a colour-system, palette, or gamut question, start with the focused colour resources before expanding into whole-site galleries. For an existing-brand reconstruction, use a brand-data resource to locate candidate assets and tokens, then verify them against the brand's authoritative source and usage rights.

For responsive typography or spacing scales, start with the fluid-design resource. Use the contrast resource as a validation boundary after selecting candidate colours; it complements rather than replaces contextual visual evaluation.

Choose the smallest useful set of resources from the source list. A component request normally starts with its specialist gallery; a broader page request can start with Unsection or MotionSites. Expand when the first sources do not offer a useful fit, preserving any sources the user explicitly requested.

[Back to contents](#contents)

### 4.4 Observing an example

Inspect promising entries visually using the available browser or image tools, and follow the original website when interaction or responsive behaviour matters. A text extract can establish a gallery's subject but cannot establish a design's appearance. For motion, observe a recording or live interaction; a still image does not establish timing or behaviour. If access is limited, identify the unverified aspects and offer accessible references without inventing observations.

[Back to contents](#contents)

### 4.5 What a selection returns

Return a short selection with a direct link to each inspected example, the observed design choice, why it fits the brief, and a concrete adaptation. Distinguish observation from proposed implementation. Assess the relevant tradeoffs: hierarchy and density for layouts, navigation and recovery for interactive components, and reduced motion and small-screen behaviour for animation.

Conclude with a coherent recommended direction that fits the site's or app's content and identity. Extract reusable principles rather than copying a site's branding or assembling incompatible pieces. If implementation is also requested, pass the selected direction into that work under the current task's authority and toolchain.

[Back to contents](#contents)

### 4.6 Refreshing the collection

Follow the cadence in [the source list](sources.md), or refresh when a link fails, a resource changes purpose, or the user asks to update the collection. Revisit each source, verify its current subject and access state, and reconcile its routing notes. Retain unavailable sources with an honest access note; update a URL only after establishing the destination's identity. Preserve user selections and distinguish proposed additions from accepted collection members. Record actual review dates and current limitations, then check the edited skill against [`ki-skills`](../../ki-skills/SKILL.md).

[Back to contents](#contents)

## 5. Reference

### 5.1 Examples

- **“Give this documentation site's navbar more character.”** Start with Navbar Gallery; compare how selected examples balance identity with navigation density, then propose an adaptation that preserves the documentation hierarchy.
- **“Find motion references for a restrained product page.”** Start with 60fps and relevant MotionSites examples; explain the observed interaction, where it could support the content, and a reduced-motion alternative.
- **“Find an interesting 404 page for our shop.”** Start with 404s; connect the visual idea to a clear route back to products or search.

[Back to contents](#contents)
