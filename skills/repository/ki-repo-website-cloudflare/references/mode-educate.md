---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode EDUCATE — scaffold Cloudflare hosting

Scaffold Cloudflare Workers Static Assets hosting for a new Knowledge Islands site, once per site; later changes go through CONFORM or AUDIT. The contract is [the Cloudflare hosting standard](standard-cloudflare-hosting.md).

## Contents

- [1. Before you start — prerequisites](#1-before-you-start--prerequisites)
- [2. Create the site `wrangler.jsonc`](#2-create-the-site-wranglerjsonc)
- [3. Add the script family to `package.json`](#3-add-the-script-family-to-packagejson)
- [4. Reconcile `.gitignore`](#4-reconcile-gitignore)
- [5. Mark the repo with `.ki.toml`](#5-mark-the-repo-with-kitoml)
- [6. First deploy — workers.dev subdomain](#6-first-deploy--workersdev-subdomain)
- [7. Wire the custom domain](#7-wire-the-custom-domain)
- [8. Add the `www` redirect rule](#8-add-the-www-redirect-rule)
- [9. Set up Cloudflare Workers Builds (CI/CD)](#9-set-up-cloudflare-workers-builds-cicd)
- [10. Write the Cloudflare guide](#10-write-the-cloudflare-guide)
- [11. Verify](#11-verify)

---

## 1. Before you start — prerequisites

| What                                                    | Where                                       |
| ------------------------------------------------------- | ------------------------------------------- |
| Cloudflare account with Workers access                  | dash.cloudflare.com                         |
| Optional custom domain added to Cloudflare              | Cloudflare DNS dashboard for the zone       |
| `wrangler` CLI in `devDependencies`                     | `bun add -D wrangler`                       |
| A built `dist/` produced by [`ki-repo-website`](../../ki-repo-website/SKILL.md)                | run `bun run ki:site:build` once to confirm |

Wrangler authentication and every Cloudflare control-plane operation below are explicit operator steps; the hosted rubric never launches them. Log in to Wrangler before doing anything else:

```bash
bunx wrangler login
```

This opens a browser OAuth flow and stores user-scoped credentials outside the repository. Re-run only if they expire or you switch accounts.

---

## 2. Create the site `wrangler.jsonc`

Create it at the **site root** selected by `[skills.ki-repo-website].site-root` (default `apps/site`), from the shape in [standard §5.1](standard-cloudflare-hosting.md#51-the-minimal-wranglerjsonc), adapting `name`, `compatibility_date` (today's date, `YYYY-MM-DD`) and `assets.directory`. The directory is relative to the config file: `"./dist"` or `"dist"` with the build output beside it, as the [standard](standard-cloudflare-hosting.md#43-the-dist-seam) sets.

---

## 3. Add the script family to `package.json`

Add `deploy`, `preview`, `upload` and `clean` to `<site-root>/package.json` ([standard §4.5](standard-cloudflare-hosting.md#45-the-script-family), illustrated in [the exemplars](exemplars.md#packagejson--the-hosting-script-family)), and the root `ki:site:deploy`, `ki:site:preview` and `ki:site:upload` aliases with the values in [standard §5.2](standard-cloudflare-hosting.md#52-the-public-hosting-aliases). The build and dev operations and the `ki:site:build` / `ki:site:dev` aliases belong to `ki-repo-website`; do not redefine them here.

---

## 4. Reconcile `.gitignore`

Declare `ki-repo-website-cloudflare`, then let [`ki-repo`](../../../keystone/ki-repo/SKILL.md) compose these unanchored rules into the root `.gitignore`:

```gitignore
dist/
.wrangler/
.dev.vars
```

The unanchored rules cover flat and workspace layouts. `ki-repo-website` owns `dist/`; this skill contributes `.wrangler/` and `.dev.vars`. Do not write a competing workspace-specific block from this skill.

---

## 5. Mark the repo with `.ki.toml`

Keep the implicit `apps/site` default out of configuration. Add `site-root` to `[skills.ki-repo-website]` only for an override.

Keep the selected site root on the website-core table and make the hosting table keyless:

```toml
[skills.ki-repo-website]

[skills.ki-repo-website-cloudflare]
```

If `.ki.toml` does not yet exist, create it at the repo root. Other skills may already have their own tables in it — just append.

---

## 6. First deploy — workers.dev subdomain

Build the site and deploy. On first deploy, Cloudflare creates the Worker and assigns a `<name>.<account-subdomain>.workers.dev` URL — no custom domain is needed yet.

```bash
bun run ki:site:build   # produce dist/
bun run ki:site:deploy  # upload to Cloudflare
```

Expected output includes `Published <name> (Uploaded …)` and a `*.workers.dev` URL. Open it in a browser to confirm the site loads. If the deploy fails:

- `No such file or directory: dist` → the build did not run, or `assets.directory` is wrong. Re-check the relative path.
- `Authentication error` → run `bunx wrangler login` again.
- `workers.dev is disabled` → Workers is disabled on the account subdomain; enable it at **Workers & Pages → Settings** in the dashboard, or skip to §7 (custom-domain routes work independently of `workers.dev`).

---

## 7. Wire the custom domain

Skip this section when the workers.dev URL is the intended public endpoint. A custom domain is optional and its absence is conformant.

Configure the custom domain in the **Cloudflare dashboard** or through `wrangler.jsonc` (`routes` with `custom_domain: true`); Cloudflare honours it only if the domain's DNS is managed in the same account ([standard §4.4](standard-cloudflare-hosting.md#44-the-site-wranglerjsonc-shape)).

1. Go to **Workers & Pages → Overview → `<name>` → Settings → Domains & Routes → Add → Custom Domain**.
2. Enter the apex domain (`example.com`) and select **Add Custom Domain**, or declare `custom_domain: true` under `routes` and redeploy. Cloudflare creates the DNS record itself.
3. `www` is not a custom domain: it redirects to the apex (§8).

After a redeploy (`bun run ki:site:deploy`) the domain resolves once DNS propagates, which may take a few minutes.

---

## 8. Add the `www` redirect rule

Create the zone's redirect rule in the dashboard, not in Wrangler, with the values in [standard §5.4](standard-cloudflare-hosting.md#54-the-www-redirect-rule) (zone → **Rules → Redirect Rules → Create rule**). Test with `curl -I https://www.example.com`: the response is `301` with `Location: https://example.com/`.

---

## 9. Set up Cloudflare Workers Builds (CI/CD)

Workers Builds replaces manual deploys, under [standard §4.6](standard-cloudflare-hosting.md#46-cicd): a push to `main` builds and redeploys, and no GitHub Actions deploy workflow is kept.

1. Go to **Workers & Pages → `<name>` → Settings → Build**.
2. Connect the GitHub repository, authorising the Cloudflare GitHub App if prompted. Linking the app to a Cloudflare account is a one-time dashboard step by hand: there is no API for it, so a run cannot do it.
3. Set the **build command** to `bun run ki:site:build` and the **deploy command** to `bun run ki:site:deploy` (or `bunx wrangler deploy` when no package script exists).
4. For a monorepo, set the optional **root directory** to where those commands resolve. Do not configure a deploy directory; `assets.directory` owns the output path.
5. Confirm the branch is `main`, save, then watch **Workers & Pages → `<name>` → Deployments** after the next push.

---

## 10. Write the Cloudflare guide

Record every dashboard-owned setting from the steps above in **`docs/guides/developer/cloudflare.md`** ([standard §4.10](standard-cloudflare-hosting.md#410-the-cloudflare-guide--dashboard-owned-settings)): the Workers Builds build command, deploy command and root directory (§9), the domain and redirect choices (§7–8) and whether `workers.dev` serves (§6). Link to `wrangler.jsonc` for what the config already declares. A dashboard change and its guide edit travel together.

---

## 11. Verify

Run the mechanical checker to confirm the hosting config is conformant:

```bash
ki repo audit --repo <repo-root> --skill ki-repo-website-cloudflare
```

All items should be `PASS`. The two most common first-run findings:

- **`assets.directory` path wrong** — confirm it resolves relative to where `wrangler.jsonc` lives, not the repo root.
- **`dist/` not gitignored** — add `dist/` to `.gitignore`.

Also confirm end-to-end manually:

1. `bun run ki:site:preview` — builds locally and serves through the real Worker runtime at `http://localhost:8787`. Check that the site loads and internal links work.
2. `bun run ki:site:deploy` — deploys to production. Confirm the workers.dev URL responds; when a custom domain is configured, also confirm it resolves and the `www` redirect returns 301.
