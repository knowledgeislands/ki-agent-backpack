---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode AUDIT — check the site against the standard

1. **Run the common layer first.** Run [`ki repo audit --repo <repo> --skill ki-engineering`](../../ki-engineering/SKILL.md) for the shared toolchain rather than re-deriving it here.
2. **Run the website audit.** Run `ki repo audit --skill ki-repo-website --repo <repo>`; confirm `site-root` is safe, the root `ki:site:*` aliases are present, and the selected site's manifest and `dist/` ignore seam agree. The same session audits the implementation `[skills.ki-repo-website].implementation` selects and reports the other not applicable:
   - The content implementation consumes `[skills.ki-repo-website].site-root` and inspects the Eleventy dependency and configuration, config-less Tailwind entry, site source layout, script semantics, SEO partial, portable output seam, and opt-in.
   - The interactive implementation takes all its app evidence from the core-selected `site-root`.
3. **Apply the judgment items.** Read the judgment criteria in [the rubric](rubric.md). For a content site, verify that semantic tokens drive the palette, `_data` is the single source of structure, content uses Markdown and cascade data appropriately, SEO metadata is wired site-wide, and public sites ship discovery assets.
4. **Check the generated boundary explicitly.** Build the site explicitly when execution is authorised; the hosted rubric remains read-only and does not run the build. For a content site, resolve `<site-root>` from `[skills.ki-repo-website].site-root`. When the audited change removes or renames a route, run `ki:site:clean` immediately before the declared build, since Eleventy does not remove obsolete output itself, and confirm the former route is absent. Build through the declared script, inspect representative HTML in `<site-root>/dist/` for portable relative links, and confirm that generated output is not hand-maintained.
5. **Name the hosting audit when applicable.** Run any independently declared hosting adapter; if Cloudflare serves the site, run [`ki repo audit --repo <repo> --skill ki-repo-website-cloudflare`](../../ki-repo-website-cloudflare/SKILL.md) separately.
6. **Report location, criterion, and fix.** Group findings by FAIL, WARN, and POLISH, citing `file:line` when available. Record explicit build evidence separately from hosted rubric evidence.
