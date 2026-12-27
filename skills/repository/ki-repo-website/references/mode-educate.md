---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode EDUCATE — scaffold a website

Use `[skills.ki-repo-website]` without `site-root` for the implicit `apps/site` default. Add `site-root` only for an explicit override; do not materialise defaults.

1. **Decide the purpose.** Decide whether the website is content-led or one interactive application.
2. **Establish the repository shell.** Apply [`ki-repo`](../../../keystone/ki-repo/SKILL.md) and [`ki-engineering`](../../ki-engineering/SKILL.md) first so the repository has its governed root package, Bun workspace support, TypeScript checking, and canonical configuration.
3. **Create the selected site application workspace.** Create the website under `apps/site`, or declare `site-root = "."` or another safe relative override under `[skills.ki-repo-website]`; subsequent steps resolve `<site-root>` from the core table. Keep output at `<site-root>/dist/`.
   - **Content:** start with `apps/site/eleventy.config.ts`, `apps/site/package.json`, `apps/site/tsconfig.json`, and the `apps/site/src/` layout from [the Eleventy site standard](standard-eleventy-site.md). Add config-less Tailwind 4, the TypeScript and JSON5 data extensions, the portable URL transform, the Nunjucks layout/partial structure, and the script family illustrated by [the exemplars](exemplars.md). Adapt tokens, content, navigation, and metadata to the site's purpose.
   - **Interactive:** scaffold a TypeScript React Vite application at `apps/site` by default, following [the interactive website standard](standard-app-site.md).
4. **Establish the seam.** Establish ordinary `build` and `clean` plus capability-owned `ki:site:dev` in the selected site's `package.json`; expose root `ki:site:build`, `ki:site:dev`, and `ki:site:clean`, with root development delegating the same package-local key; ignore the selected root's local `dist/` output.
5. **Declare governance.** Declare `[skills.ki-repo-website]` with exactly one `implementation = "content"` or `implementation = "interactive"`; add `site-root` to it only for an override.
6. **Verify before handoff.** Run the `ki-engineering` and website audits, then run the site's build. Add a hosting adapter independently when publication requires one; if Cloudflare will serve the output, apply [`ki-repo-website-cloudflare`](../../ki-repo-website-cloudflare/SKILL.md) as a separate layer.
