---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode CONFORM — bring the site up to standard

**Precondition:** Run [Mode AUDIT](mode-audit.md) first so the change starts from a concrete gap list.

Conform never materialises the implicit `apps/site` default. It writes `site-root` only when an explicit non-default root has been selected. The host publishes only bounded `.ki.toml` proposals; [`ki-repo`](../../../keystone/ki-repo/SKILL.md) composes `.gitignore`, while source scaffolding, builds, deployments and other external work remain explicit.

1. **Apply the safe hosted repair.** Run `ki repo conform --skill ki-repo-website --dry-run --repo <repo>`, review the `site-root` declaration and generated-output proposals, then apply. The selected site root remains solely `[skills.ki-repo-website].site-root`; an implementation consumes it and never introduces a second path key. The repository composer contributes the corresponding `<site-root>/dist/` ignore once for the complete operation. Malformed or symlinked configuration and unsafe paths remain report-only.
2. **Choose the implementation deliberately.** Choose or change the site root or the `content` or `interactive` implementation deliberately; conform does not infer architecture, move files, or run builds.
3. **Repair source and configuration gaps deliberately.** For a content site, use [the Eleventy site standard](standard-eleventy-site.md) and [the exemplars](exemplars.md) for the Eleventy configuration, Tailwind token pair, layouts, partials, content model, and script family. For an interactive app, source scaffolding, site-root moves, and dependency changes require deliberate authoring against [the interactive website standard](standard-app-site.md). The hosted conform transaction does not scaffold or rewrite application code.
4. **Conform adjacent layers separately.** Address [`ki-engineering`](../../ki-engineering/SKILL.md) common-toolchain findings and [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md) Markdown/TOML style. Run [`ki-repo-website-cloudflare`](../../ki-repo-website-cloudflare/SKILL.md) only when the repository owns that deployment layer.
5. **Verify explicitly.** Re-run the website audit, build through the declared script, inspect representative generated links under `<site-root>/dist/`, and run any applicable hosting audit. Deployment remains an operator action and is never performed by this skill's hosted conform transaction.

Work that leaves the site-build layer goes to the owners named under Boundaries in [the skill](../SKILL.md).
