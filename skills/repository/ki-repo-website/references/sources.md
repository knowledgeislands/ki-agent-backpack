---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-27T09:50:00Z
ki-refresh: external-spec · monthly
---

# Sources

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 Composition](#211-composition)
    - [2.1.2 Content implementation](#212-content-implementation)
    - [2.1.3 Interactive implementation](#213-interactive-implementation)
    - [2.1.4 In-house](#214-in-house)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the website core standard](standard-website.md), [the Eleventy site standard](standard-eleventy-site.md), [the interactive website standard](standard-app-site.md) and [the rubric](rubric.md). The core contract is a Knowledge Islands composition decision rather than an external technology standard; each implementation follows its upstream tools. Mode REFRESH re-fetches each source, diffs it against the standards, rubric and native rubric definition, then bumps the `last reviewed` dates and refreshes the Last review block.

[Back to contents](#contents)

## 2. Outside sources

The house's composition decision feeds the core. Two layers feed the content implementation: the **upstream tools** (Eleventy, Tailwind, Lucide) and the **in-house convention** the standard defines on top of them; Vite's and React's own documentation feeds the interactive implementation. A finding is "upstream-driven" only if it traces to an Authoritative table; everything else is house style and is labelled as such.

### 2.1 Authoritative

The composition decision, the upstream tools of each implementation, then the in-house layer the standards reference.

#### 2.1.1 Composition

| Source | Governs | Last reviewed |
| --- | --- | --- |
| TAXONOMY — `docs/decisions/ADR-KI-HARNESS-SKILLS-005-guild-folders-explicit-kind-and-implication-graph.md` | Purpose-specific composition and mutual exclusion | 2026-12-02 |

[Back to contents](#contents)

#### 2.1.2 Content implementation

| Source | Governs | Last reviewed |
| --- | --- | --- |
| ELEVENTY — [Eleventy docs][11ty] | Config API: `addTransform`, `addDataExtension`, `eleventy.before`, `dir` | 2026-11-22 |
| TAILWIND — [Tailwind CSS v4 docs][tw] | Config-less `@import "tailwindcss"`, `@theme inline`, the CLI | 2026-11-22 |
| LUCIDE — [Lucide docs][lucide] | Icon delivery (UMD passthrough, client educate) | 2026-11-22 |

[Back to contents](#contents)

#### 2.1.3 Interactive implementation

| Source | Governs | Last reviewed |
| --- | --- | --- |
| VITE — <https://vite.dev/guide/> | React templates, `index.html`, and `vite`/`vite build` lifecycle | 2026-11-22 |
| VITE-OUT — <https://vite.dev/config/build-options.html#build-outdir> | Default `dist` output | 2026-11-22 |
| REACT — <https://react.dev/learn/creating-a-react-app> | Client-only React applications and framework/build-tool selection | 2026-11-22 |

[Back to contents](#contents)

#### 2.1.4 In-house

The standards are self-contained; they are the source of truth for house style. Any conformant site repo that declares `implementation = "content"` under `[skills.ki-repo-website]` is an example, not a source.

| Source | Governs | Last reviewed |
| --- | --- | --- |
| ENG — [`ki-engineering`](../../ki-engineering/SKILL.md) | Separately coverage-selected toolchain layer (referenced, not restated) | 2026-11-22 |

[Back to contents](#contents)

## 3. Last review

TAXONOMY and [the website core standard](standard-website.md) agree on the neutral seam, exactly one purpose-specific implementation and an orthogonal hosting adapter; the `apps/site` default, override contract and lifecycle seam need no change.

All three content upstream sources and their package metadata are current, and `ki-engineering` owns the referenced toolchain layer. The Eleventy site standard's Eleventy 3, config-less Tailwind 4 and vanilla Lucide delivery contract holds: Eleventy is stable at 3.1.8 with 4.0 pre-release, Tailwind is at 4.3.5, and vanilla `lucide` 1.77.0 ships its UMD build with `createIcons()`.

All three interactive sources are reachable and the interactive website standard follows them: Vite treats a root `index.html` as the entry, scaffolds the `react` and `react-ts` templates with `vite` and `vite build` scripts, and defaults `build.outDir` to `dist`; React names Vite as a build tool for starting from scratch. The purpose boundary and the core-owned site-root contract hold.

**Watching:**

- Re-anchor Eleventy's config API when v4 becomes stable, and consider preferring `export const config` over returning `dir`. Continue to verify the vanilla Lucide UMD distribution and Tailwind's `@import` / `@theme` surface each refresh.

[Back to contents](#contents)

[11ty]: https://www.11ty.dev/docs/
[tw]: https://tailwindcss.com/docs
[lucide]: https://lucide.dev/guide/
