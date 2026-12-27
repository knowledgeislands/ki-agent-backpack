---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode REFRESH — re-anchor the standards to their sources

**Precondition:** REFRESH edits this skill's canonical files in `ki-agent-backpack`. If the skill is installed elsewhere, stop and run REFRESH in the backpack.

The hosted rubric does not fetch sources or rewrite its own contract; this mode researches and proposes an authored change.

1. **Read [the source list](sources.md).** Note each source, its last-reviewed date, the declared cadence, and the open watch-items.
2. **Re-fetch every authoritative source.** Check Eleventy configuration and lifecycle APIs, Tailwind's config-less `@import` and `@theme` idioms, and Lucide's delivery surface; recheck the official React and Vite sources. Distinguish upstream facts from Knowledge Islands house conventions.
3. **Diff the whole closed contract.** Review whether the purpose boundary, `apps/site` default, safe override contract, common seam, and implementation taxonomy remain current, and that the core-owned site-root contract still holds. Reconcile [the website core standard](standard-website.md), [the Eleventy site standard](standard-eleventy-site.md), [the interactive website standard](standard-app-site.md), [the rubric](rubric.md), the native rubric definition, the four mode procedures, and [the exemplars](exemplars.md). Keep provider details in their hosting skills. Scan conformant sites for useful emergent patterns, but treat them as examples rather than authority.
4. **Propose the change before writing.** Explain changed facts, affected criteria, migration consequences, and any judgment involved. Confirm before changing the canonical contract.
5. **Refresh provenance and verify.** Update each applicable `Last reviewed` date and the `## Last review` block in [the source list](sources.md), regenerate `references/rubric.md`, and run the skill's focused tests and [`ki-skills`](../../../keystone/ki-skills/SKILL.md) audit. Record what changed in the commit rather than adding a changelog.
