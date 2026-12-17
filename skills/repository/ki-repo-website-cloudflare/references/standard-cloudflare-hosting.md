---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:24:19Z
ki-status: in force
---

# The Cloudflare hosting standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Selected sites](#41-selected-sites)
  - [4.2 Model — Workers Static Assets, not Pages](#42-model--workers-static-assets-not-pages)
  - [4.3 The `dist/` seam](#43-the-dist-seam)
  - [4.4 The site `wrangler.jsonc` shape](#44-the-site-wranglerjsonc-shape)
  - [4.5 The script family](#45-the-script-family)
  - [4.6 CI/CD](#46-cicd)
  - [4.7 Credential access](#47-credential-access)
  - [4.8 Zero Trust team naming](#48-zero-trust-team-naming)
  - [4.9 Branch previews behind Access](#49-branch-previews-behind-access)
  - [4.10 The Cloudflare guide — dashboard-owned settings](#410-the-cloudflare-guide--dashboard-owned-settings)
  - [4.11 Every domain's www redirects to its apex](#411-every-domains-www-redirects-to-its-apex)
  - [4.12 Boundaries — what is not in scope](#412-boundaries--what-is-not-in-scope)
- [5. Reference](#5-reference)
  - [5.1 The minimal `wrangler.jsonc`](#51-the-minimal-wranglerjsonc)
  - [5.2 The public hosting aliases](#52-the-public-hosting-aliases)
  - [5.3 Branch-preview API calls](#53-branch-preview-api-calls)
  - [5.4 The www redirect rule](#54-the-www-redirect-rule)

## 1. Introduction

The normative, quotable reference for serving a built static site on Cloudflare — what good hosting looks like, and why. The audit rubric ([rubric.md](rubric.md)) turns each section into checkable items; the procedure is in the [SKILL.md](../SKILL.md). See [the source list](sources.md) for provenance.

This skill owns the **deploy/serve delta for the site Worker**. The `dist/` it serves is [`ki-repo-website`](../../ki-repo-website/SKILL.md)'s output (the seam); the toolchain is [`ki-engineering`](../../ki-engineering/SKILL.md)'s. Both are referenced here, not restated. **Companion Workers are out of scope.**

The model is simple. A site is one Cloudflare Worker with an `assets` block and no server-side code, which serves the built `dist/` directly at the edge ([4.2](#42-model--workers-static-assets-not-pages)); the build and hosting layers meet only at `dist/` ([4.3](#43-the-dist-seam)). The rules then say what the Worker's configuration holds ([4.4](#44-the-site-wranglerjsonc-shape)), which scripts run it ([4.5](#45-the-script-family)), how it is deployed from git ([4.6](#46-cicd)), how credentials are read ([4.7](#47-credential-access)) and how an account's Zero Trust team is named ([4.8](#48-zero-trust-team-naming)). Branch previews are off unless a site opts in, and [4.9](#49-branch-previews-behind-access) is the procedure for those that do. Settings that only the dashboard can hold are recorded in a repository guide ([4.10](#410-the-cloudflare-guide--dashboard-owned-settings)), every domain's `www` redirects to its apex ([4.11](#411-every-domains-www-redirects-to-its-apex)), and [4.12](#412-boundaries--what-is-not-in-scope) says where everything else belongs. The literal configuration, the alias values, the API calls and the redirect rule are in [5.1](#51-the-minimal-wranglerjsonc) to [5.4](#54-the-www-redirect-rule).

[Back to contents](#contents)

## 2. Scope

Serving the selected site's built `dist/` from one Cloudflare Worker with Static Assets.

### 2.1 In scope

- Which sites the hosting overlay covers.
- The Workers Static Assets model, the `dist/` seam and the site `wrangler.jsonc`.
- The hosting script family, CI/CD through Workers Builds, and branch previews behind Access.
- Cloudflare credential access and Zero Trust team naming.
- The repository's Cloudflare guide for dashboard-owned settings.
- Every domain's `www` redirect to its apex.

[Back to contents](#contents)

### 2.2 Out of scope

The full list, with each item's home, is in [Boundaries](#412-boundaries--what-is-not-in-scope). In short:

- Companion Workers, and general Cloudflare, Workers and Wrangler usage: the `cloudflare` and `wrangler` skills.
- Building the `dist/`: `ki-repo-website` with its selected implementation.
- The toolchain: `ki-engineering`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Site Worker** | The one Cloudflare Worker with an `assets` block and no `main` that serves the selected site's `dist/`. **Standard:** this one, [4.2](#42-model--workers-static-assets-not-pages) |
| **`dist/` seam** | The one place the hosting and build layers meet: the build output that `assets.directory` points at. **Standard:** this one, [4.3](#43-the-dist-seam) |
| **Companion Worker** | Any other Worker, with a `main` entry, bindings, crons or secrets; out of scope here. **Standard:** this one, [4.12](#412-boundaries--what-is-not-in-scope) |
| **Version URL** | The URL of an undeployed Worker version made by `wrangler versions upload`, which branch previews use. **Standard:** this one, [4.9](#49-branch-previews-behind-access) |
| **Cloudflare guide** | `docs/guides/developer/cloudflare.md`, recording the settings only the dashboard owns. **Standard:** this one, [4.10](#410-the-cloudflare-guide--dashboard-owned-settings) |
| **www redirect** | The zone's dynamic redirect rule that answers every request to `www.<zone>` with a 301 to the apex, so no app is served on `www`. **Standard:** this one, [4.11](#411-every-domains-www-redirects-to-its-apex) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part: which sites, the model and seam, configuration, scripts, CI/CD, credentials, team naming, branch previews, the guide and the boundaries.

### 4.1 Selected sites

The hosting overlay applies to the single core-selected site or, with a named multi-site registry, every registered site by default. `[skills.ki-repo-website-cloudflare]` may use `sites = ["name"]` to select a non-empty subset of known names, and never declares paths; its only other keys are the deliberate 404 policy, the declared Worker paths and the declared non-default Wrangler config names of [the Wrangler shape](#44-the-site-wranglerjsonc-shape). Every selected site receives a separate hosting audit subject. The existing keyless form remains the complete single-site contract.

[Back to contents](#contents)

### 4.2 Model — Workers Static Assets, not Pages

The site is **one Cloudflare Worker serving Static Assets**. The Worker has an `assets` block naming a directory of built files; `wrangler deploy` uploads them and wires the Worker. There is no server-side code for this static deployment — the assets are served directly at the edge.

- **Workers Static Assets**, deployed with `wrangler deploy`. Cloudflare recommends Workers for new static sites and SPAs; Pages is not the house deployment target for new projects. A `wrangler pages deploy` command is a finding.
- **`pages_build_output_dir` is the legacy Pages marker.** Its presence is a failure even when scripts use `wrangler deploy`. Replace it with `"assets": { "directory": "./dist" }`.
- **One `wrangler.jsonc` per deployable.** The **site** Worker's config carries an `assets` block and no `main`. The absence of `main` is load-bearing: an assets-only Worker executes no server-side code, which is what allows a repository to state mechanically that its published deployment has no control plane.
- The site root — and thus where its `wrangler.jsonc` lives — is owned by `[skills.ki-repo-website].site-root`, which defaults to **`apps/site`**. The Cloudflare table is a keyless hosting opt-in: it consumes the core location rather than accepting a second site-root declaration. An explicit flat consumer (`site-root = "."`, with config at the repo root) remains valid.

[Back to contents](#contents)

### 4.3 The `dist/` seam

The hosting layer and the build layer meet at exactly one place: the **`dist/` directory**.

- The selected website implementation **emits** `dist/`. This skill **serves** it by pointing `assets.directory` at that exact build output.
- **`assets.directory` is relative to the `wrangler.jsonc` file**: `"./dist"` when the config is at the repo root and `"dist"` in the canonical `apps/site/` application workspace. A different core-selected layout may use another relative path, but it must resolve to the build's actual `dist/` output.
- **The build runs before deploy.** `dist/` is gitignored and regenerated; deploy reads whatever the last build produced. A `ki:site:preview` script chains build → `wrangler dev` for a local check against the real Worker runtime.
- Neither layer needs the other's internals — only the `dist/` path. That is what makes the split clean and the hosting skill reusable for any static `dist/`.

[Back to contents](#contents)

### 4.4 The site `wrangler.jsonc` shape

`wrangler.jsonc` (JSONC — comments encouraged, in the house voice explaining each block) is the one file that declares the site Worker. The minimal conformant shape is in [5.1](#51-the-minimal-wranglerjsonc).

Required fields:

- **`name`** — the Worker name (kebab-case, usually the repo/site name).
- **`compatibility_date`** — a pinned `YYYY-MM-DD`. (For a pure-assets Worker there is no runtime code, but the field is set.)
- **`assets.directory`** — the `dist/` seam (§4.3).
- **`observability.enabled: true`** — so `console.*` / request logs are queryable in the dashboard, not just live `wrangler tail`.

Optional when the site has a custom domain; omission is conformant and leaves the deployment on its workers.dev URL:

- **`routes` with `custom_domain: true`** — the apex only. `www` is never a Workers custom domain: it redirects to the apex under [§4.11](#411-every-domains-www-redirects-to-its-apex). Without a custom domain, the Worker URL is `<name>.<account-subdomain>.workers.dev`, not `<name>.pages.dev`. In the dashboard the operator path is **Workers & Pages → Overview → Worker → Settings → Domains & Routes → Add → Custom Domain**; “Workers & Pages” remains the correct navigation label.
- **An active zone on the same account** — a custom domain requires the hostname to belong to a zone in the Cloudflare account that owns the Worker, because Cloudflare creates the proxied DNS record and issues the certificate itself rather than reading DNS you host elsewhere.
  - That record is a proxied `AAAA` record to `100::`, read-only and gone when the domain is detached, so a custom domain's readiness is read from the account's Workers domains, not from whether such records exist ([the exemplars](exemplars.md#moving-a-site-to-another-account), step 4).
  - The two zone setups that keep authoritative DNS with another provider, partial (CNAME) setup and subdomain setup, are plan-gated: partial setup needs a Business or Enterprise plan and subdomain setup is Enterprise-only. So where a domain is hosted outside Cloudflare the only Free or Pro route to a custom domain is delegating the whole apex zone to Cloudflare nameservers.
  - Deleting a custom domain does not remove its certificate; retire that separately under SSL/TLS → Edge Certificates.
  - A zone cannot move between accounts; moving a site to another account is the recipe in [the exemplars](exemplars.md#moving-a-site-to-another-account).

Other `assets` keys (`html_handling`, `not_found_handling`, `binding`, `run_worker_first`, `base_path`) are optional and per-site; do not require them.

For `[skills.ki-repo-website-interactive]`, `assets.not_found_handling` is not optional: set it to `"single-page-application"` so browser navigation to a client-side route returns `index.html`.

An interactive app may instead choose a real 404 for unknown addresses, so crawlers and links see a missing page as missing. It records the choice in both places: `assets.not_found_handling = "404-page"` in the site's `wrangler.jsonc`, and `not-found-handling = "404-page"` under `[skills.ki-repo-website-cloudflare]`, whose one other key is `sites`. `WCF-24` then passes; either half alone fails, since a Wrangler value nobody declared is indistinguishable from a mistake. Record the reason in the repository's decision records.

A static site may also keep one deliberate dynamic path, such as a small JSON endpoint. It sets `main` in `wrangler.jsonc` and `assets.run_worker_first` to an array of exactly those path patterns, so every other request is still served from the assets and runs no code, and it declares the same patterns as `worker-paths = ["/api/*"]` under `[skills.ki-repo-website-cloudflare]`. `WCF-23` then passes. A `main` with no declaration, `run_worker_first = true`, a pattern set that differs from the declared one, or an empty or relative pattern all fail. Record the endpoint and its reason in a decision record.

A site may deliberately keep its Wrangler config at a name Wrangler never picks up, so that a plain `wrangler deploy` cannot publish it: an apex config held as `wrangler.apex.jsonc` beside a `wrangler.preview.jsonc` that a guarded `deploy` script names with `--config`. It declares each such file by bare name under `[skills.ki-repo-website-cloudflare]` as `wrangler-configs = ["wrangler.apex.jsonc", "wrangler.preview.jsonc"]`: a non-empty array of distinct `wrangler*.jsonc`, `.json` or `.toml` names, none of them a default name, each read in the selected site's folder. The declared files that exist then count as the site's Worker configs for `WCF-1`, `WCF-3` and `WCF-21`, and every check that reads the site config (assets directory, name, observability, routes, `www`, 404 policy, Worker paths) runs on each of them. A missing declared file counts for nothing, and a malformed declaration fails `WCF-21` and makes no file count. Record why each file is held back in the repository's decision records and the Cloudflare guide.

[Back to contents](#contents)

### 4.5 The script family

The public hosting alias may resolve through the exact selected-package terminal command, one exact `self:site:<primary>:<operation>` hop, or exact `turbo run <operation>` delegation when root `turbo.json` declares that operation. The hosting seam checks exact `deploy`, `preview`, or `upload` task presence without duplicating `ki-engineering`'s generic task-graph adoption and quality checks. Direct `--cwd` command chains, undeclared or mismatched tasks, additional shell commands, missing aliases, and cyclic forwarding remain invalid.

The selected site's `<site-root>/package.json` owns local operations, and declares `wrangler` among its locked devDependencies, so that each `bunx wrangler` script runs the declared version and never fetches one:

- **`deploy`** → `bunx wrangler deploy`.
- **`preview`** → build, then `bunx wrangler dev` through the real Worker runtime.
- **`upload`** → `bunx wrangler versions upload` — create an undeployed Worker version and its Version URL for Workers Builds. It is optional, except that a site with `preview_urls: true` must declare it and its public alias, because its non-production trigger runs `ki:site:upload` ([§4.9](#49-branch-previews-behind-access)). This is a credentialed remote mutation: only an explicitly authorised operator or Workers Builds service may run it. Audits, conformance, local builds, tests, and dry evaluation inspect the manifest without invoking Wrangler.
- **`clean`** → removes `dist/` and `.wrangler/`; the website core owns the build-output part of that lifecycle.

The repository root owns the public aliases, `ki:site:deploy`, `ki:site:preview` and, whenever the upload script exists, `ki:site:upload`. For the default root each runs the matching script in `apps/site`; an explicitly flat site runs `bun run <operation>` instead. The values are in [5.2](#52-the-public-hosting-aliases). This keeps public orchestration stable without duplicating `ki:site:*` names inside the application package.

The root `ki:site:build` / `ki:site:dev` aliases and local build/dev operations belong to `ki-repo-website`, not here. `.wrangler/` is gitignored.

[Back to contents](#contents)

### 4.6 CI/CD

- **Cloudflare Workers Builds (git integration)** is the only deploy path: a push/merge to `main` triggers Cloudflare to build and deploy. The repo keeps no GitHub Actions deploy workflow, not even as a fallback while a first build is checked; Actions do only content work before deploy, as below.
- Workers Builds runs a **build command** followed by a **deploy command**. The house pair is `bun run ki:site:build` and `bun run ki:site:deploy` (or the equivalent `bunx wrangler deploy`). There is no Pages-style “deploy directory” setting; `assets.directory` in Wrangler owns that path. Use the optional root directory only to choose the project working directory in a monorepo.
- Builds of every other branch are off by default and run only where a site opts in under [§4.9](#49-branch-previews-behind-access): they upload an undeployed version and never run `wrangler deploy`.
- A repo **may** run a **GitHub Action for pre-deploy content work** (e.g. applying content, optimising images) that commits to `main` and lets Workers Builds deploy the result — but that Action is content tooling, not the hosting standard.
- **Commit-SHA injection** (`WORKERS_CI_COMMIT_SHA` surfaced into the page, e.g. as a `<meta>`) is an optional nicety, not required.

[Back to contents](#contents)

### 4.7 Credential access

A run separately authorised to read Cloudflare credentials reads them only through `~/bin/cf-token`, minting its own short-lived least-privilege token, under `ki-env-binding`'s [credential access standard](../../../environment/ki-env-binding/references/standard-credential-access.md#42-cloudflare-through-cf-token).

[Back to contents](#contents)

### 4.8 Zero Trust team naming

Each Cloudflare account's Zero Trust team, which gives the Access login its `<team>.cloudflareaccess.com` domain, is named for that account's own identity in kebab case: the personal account's team is `midnight-ninja` and the 5G Emerge account's is `5g-emerge`. A team never keeps the name of another territory or of a project it once hosted, and carries no stale suffix such as `-io`. The naming is applied uniformly across accounts.

What the login page shows depends on what the account hosts:

- **A dedicated account,** hosting one organisation's sites, names itself: its organisation name equals its team domain, as in the 5G Emerge account, and the login page's text belongs to the account, with no other territory's header or footer.
- **An account hosting several sites** shows nothing specific to any one of them: the organisation is "Private", the login header "Private sign-in", with no logo or footer; every Access application is named "Private site"; and the team address names no site. What matters is that the sign-in screen is neutral.

A team rename is a change to the Access organisation, which makes it connection-critical under the background-run [connection-critical rule](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#484-connection-critical-changes):

1. **Restore path first.** Save the current team domain, organisation name and login text, and the identity providers' redirect URLs. To undo a rename while the old name is still unclaimed, put those values back on the account's Access organisation.
2. **Rename, never delete.** Deleting an organisation locks its name permanently; a rename frees the old name for any account to claim. To move a name between two accounts, free it in one and claim it in the other straight away.
3. **Dependants.** What a rename breaks or changes:
   - A team rename is blocked while dashboard SSO is on.
   - Identity providers outside Cloudflare need the new redirect URL; WARP clients must be enrolled again under the new team name; anyone signed in under the old issuer signs in again.
   - A Worker that checks the Access token itself, its `iss` and the certificates from the team domain, is repointed and redeployed in the same step.
   - Browsers keep the old `CF_Authorization` cookie, which the edge passes but a strict Worker rejects, so the Worker clears an invalid cookie and redirects to sign-in, with a plain "please sign in again" page as fallback; visitors are never expected to sign out by hand.
   - A rename leaves the signing keys as they are, so a Worker may keep accepting an old session whose signature verifies, whose audience is its own and which was issued before the rename.
   - The edge itself rejects a bogus cookie, so test a Worker's stale-sign-in path locally, not through the edge.
   - Found moving the personal account's sites on 21 and 22 November 2026.
4. **Confirm.** Re-read the organisation and each identity provider's redirect URL, check that the login endpoint answers, and check that every Access application is intact.
5. **References.** The territory that owns any document or configuration naming the old team domain updates it there.

[Back to contents](#contents)

### 4.9 Branch previews behind Access

**Branch previews are off by default.** A site has them only where it expressly opts in: neither Version URLs nor Worker Previews is part of a new site's standard setup, or enabled as one, to avoid that complexity. This section is the procedure a site follows once it opts in.

A site that opts in builds every non-production branch into an **undeployed preview version**, reachable only through **Cloudflare Access**. Production keeps serving the version last deployed from `main`; nothing promotes a preview except a push to `main`. The pattern was proven on a live site on 18 October 2026 and changes only dashboard state plus one `wrangler.jsonc` key, so it is safe to adopt and to undo, provided the six points below are followed in order.

1. **Restore path first.** Before any change, save the current state as JSON, each part beside the call that puts it back, with policy email addresses redacted and no token. Read the Worker's tag, its Builds triggers, each trigger's variables, the `workers.dev` and preview flags, the Access applications and reusable policies, and the live deployment (the calls are in [5.3](#53-branch-preview-api-calls)). Test one undo call by writing a saved value back unchanged. Record the restore steps in the guide ([§4.10](#410-the-cloudflare-guide--dashboard-owned-settings)): turn preview URLs off and set `preview_urls` false on `main`, delete the non-production trigger, and only then delete the preview Access application.
2. **Token status and expiry.** Check the token before the restore capture ([5.3](#53-branch-preview-api-calls)), and stop if it is inactive or expires within the run. An expired token stops the run before any change, which is the safe failure.
3. **Scoped token.** A `wrangler` OAuth session usually cannot read the Builds API, which needs a **user-scoped** API token. Use one with Workers Scripts Edit, Workers Builds Configuration Edit, Access: Apps and Policies Edit, and Account Settings Read, held in a secret store and never written to the repository or the restore capture.
4. **Non-production trigger and command.** A Worker has at most two Workers Builds triggers: production, on the production branch, and preview, on every other branch. The dashboard shows the preview trigger as **Settings → Build → Branch control → Enable Preview Builds** and its **Preview command**; the API holds it as the second trigger. Create it with the Builds trigger call in [5.3](#53-branch-preview-api-calls), copying the production trigger's `external_script_id`, `repo_connection_uuid` and `build_token_uuid`, with `branch_includes ["*"]`, `branch_excludes ["main"]`, the production build command, and the house `bun run ki:site:upload` as its deploy (Preview) command, which runs `bunx wrangler versions upload`. Never use `wrangler deploy` there: it publishes production from any branch. The undo is to delete the trigger.
5. **Access before `preview_urls`.** Create a self-hosted Access application for `*-<worker>.<account-subdomain>.workers.dev` plus the bare `<worker>.<account-subdomain>.workers.dev`, and attach the site's reusable allow policy with no bypass. The partial wildcard matches both version URLs and branch-alias URLs, and a hostname application takes precedence over Worker-level and account-level Access. Then turn previews on with the subdomain call in [5.3](#53-branch-preview-api-calls), which sets `previews_enabled` true, check that a preview URL returns 302 to the team's Access login, and only then commit `preview_urls: true`. Every production deploy re-applies `wrangler.jsonc`, so a false value there switches previews off again.
6. **Gotchas.** `preview_urls: false` silently gives branch uploads no URL, and turning `workers_dev` off does not turn previews off. A branch cut before the upload script exists fails its preview build until it is rebased on `main`. Production bypass paths do not carry over to previews. The preview deny page is Cloudflare's default, not the site's own access page. The build log prints both preview URLs — the version URL `<version-prefix>-<worker>.<account-subdomain>.workers.dev` and the branch alias `<branch>-<worker>.<account-subdomain>.workers.dev` — which is the easiest way to find them. A Version URL and its branch alias stop working once version retention deletes that version; an alias does not keep its version alive.

This section uses **Version URLs**, created by `wrangler versions upload`. Cloudflare's newer **Worker Previews**, created by `wrangler preview`, are a separate model: new Workers default to it, and an existing Worker's switch to it is one-way, after which a custom Preview command must invoke `wrangler preview`. Do not make that switch under this section; a site that opts in while its Worker is already on Worker Previews is a recorded gap until the house standard adopts that model.

[Back to contents](#contents)

### 4.10 The Cloudflare guide — dashboard-owned settings

Part of a deployment's contract lives in the Cloudflare dashboard, where no versioned file can express it: the Workers Builds build command, deploy command, and root directory; custom-domain and redirect choices; whether `workers.dev` serves. A hosted repository therefore carries **`docs/guides/developer/cloudflare.md`** — the developer and maintainer guide for every Cloudflare aspect of that repository. The exact role stays inside the audience route governed by [`ki-guides`](../../../authoring/ki-guides/SKILL.md) rather than bypassing it with a root-level file.

A site with `preview_urls: true` adds preview rows to the guide: the non-production trigger's branch filters, build command and Preview command; the preview Access application's hostnames, login method and policy; the `previews_enabled` flag beside `workers.dev`; and the restore path saved before the change ([§4.9](#49-branch-previews-behind-access)).

The split rule: **`wrangler.jsonc` owns everything it can express; the guide records only what the dashboard owns**, as the exact values an operator enters — a build-command row, a redirect rule — so the dashboard can be reconstructed from the repository alone and a settings change is visible in review. The guide duplicates nothing the config already declares; it links to `wrangler.jsonc` for the versioned half. When a dashboard setting changes, the guide changes in the same breath — a guide that trails the dashboard is drift, exactly the kind this file exists to catch.

[Back to contents](#contents)

### 4.11 Every domain's www redirects to its apex

Every domain's `www` host answers with a 301 redirect to its apex, and no app or site is served there. This is a fixed rule for every domain.

The model is knowledgeislands.info's. The redirect is a dynamic redirect rule on the zone, recorded in the Cloudflare guide ([§4.10](#410-the-cloudflare-guide--dashboard-owned-settings)) as the exact values an operator enters; the rule is set out in [5.4](#54-the-www-redirect-rule): it matches requests to `www.<zone>` and answers each with a 301 to the apex.

A site may deliberately keep a `www` host as a Worker custom domain, for example a live apex site and its `www` domain that its owner has decided to leave untouched. It declares each such host with its reason under `[skills.ki-repo-website-cloudflare]` as `kept-www-domains = { "www.example.com" = "Kept by the owner's decision of 14 December 2026." }`: a non-empty table of `www.` hosts, each with a non-empty reason. `WCF-28` then passes for the declared hosts only; a `www` custom domain not named, an empty table or a missing reason still fails. Remove the entry when the host moves to the zone redirect.

The `www` DNS record is a proxied `AAAA` record to `100::`, which only gives the proxy a request for the rule to answer; it is not a Workers custom domain, and the site Worker's `routes` name the apex alone ([§4.4](#44-the-site-wranglerjsonc-shape)).

Two lessons from putting the model in place on 22 November 2026:

- **Token scope.** A token that edits redirect rules also needs Zone Read on the zone, not the redirect-rules permission alone.
- **Checking a new hostname.** Check a new `www` host against 1.1.1.1 with the address pinned, after reading the address from 1.1.1.1 (the commands are in [5.4](#54-the-www-redirect-rule)). The local resolver may have cached the name's earlier absence, and that negative cache lasts up to 30 minutes.

[Back to contents](#contents)

### 4.12 Boundaries — what is not in scope

This standard governs **only the site Worker** — the one that serves `dist/`. Out of scope, with their homes:

- **Companion Workers** — a bot, an ingress/webhook receiver, an API, anything with a `main` entry and bindings (R2, Durable Objects + their `migrations`, KV, D1), `triggers.crons`, or `vars`/secrets. These are real Workers but **not** the static site; they route to the generic `cloudflare` / `wrangler` skills. The audit notes their presence and moves on.
- **Workers Builds build variables** — not yet a house pattern; record them in the guide when a site sets them.
- **General Cloudflare/Workers/wrangler usage** — `wrangler dev` mechanics, general Access mechanics, binding configuration, secret management, deploy flags, runtime APIs → the `cloudflare` / `wrangler` skills.
- **Building the `dist/`** → `ki-repo-website` plus exactly one of [`ki-repo-website-content`](../../ki-repo-website-content/SKILL.md) or [`ki-repo-website-interactive`](../../ki-repo-website-interactive/SKILL.md).
- **The toolchain** (Bun, lint/deps, tsconfig/biome) → `ki-engineering`.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 The minimal `wrangler.jsonc`

The minimal conformant shape of the site Worker's configuration, as [4.4](#44-the-site-wranglerjsonc-shape) sets it.

```jsonc
{
  // <site> — Cloudflare Workers Static Assets deployment.
  "name": "<site-name>",
  "compatibility_date": "<YYYY-MM-DD>",
  // The selected website implementation builds dist/ beside this file.
  // Path is relative to THIS file.
  "assets": { "directory": "dist" },
  // Persist Workers logs in the dashboard (Workers & Pages → <name> → Logs).
  "observability": { "enabled": true }
}
```

[Back to contents](#contents)

### 5.2 The public hosting aliases

The values of the root aliases of [4.5](#45-the-script-family).

| Alias | Default root (`apps/site`) | Explicitly flat site |
| --- | --- | --- |
| `ki:site:deploy` | `bun run --cwd apps/site deploy` | `bun run deploy` |
| `ki:site:preview` | `bun run --cwd apps/site preview` | `bun run preview` |
| `ki:site:upload` | `bun run --cwd apps/site upload` | `bun run upload` |

[Back to contents](#contents)

### 5.3 Branch-preview API calls

The calls that the numbered points of [4.9](#49-branch-previews-behind-access) make, with the point that uses each.

| Point | Purpose | Call |
| --- | --- | --- |
| 1 | Read the Worker's tag | `GET /accounts/{account_id}/workers/scripts` |
| 1 | Read the Builds triggers | `GET /accounts/{account_id}/builds/workers/{worker_tag}/triggers` |
| 1 | Read each trigger's variables | `GET /accounts/{account_id}/builds/triggers/{trigger_uuid}/environment_variables` |
| 1 | Read the `workers.dev` and preview flags | `GET /accounts/{account_id}/workers/scripts/{name}/subdomain` |
| 2 | Verify the token | `GET /user/tokens/verify` |
| 4 | Create the non-production trigger | `POST /accounts/{account_id}/builds/triggers` |
| 5 | Turn previews on | `POST /accounts/{account_id}/workers/scripts/{name}/subdomain {"enabled":false,"previews_enabled":true}` |

[Back to contents](#contents)

### 5.4 The www redirect rule

The dynamic redirect rule of [4.11](#411-every-domains-www-redirects-to-its-apex), as the values an operator enters.

| Field | Value |
| --- | --- |
| When incoming requests match | `http.host eq "www.<zone>"` |
| Type | Dynamic |
| URL | `wildcard_replace(http.request.full_uri, r"http*://www.<zone>/*", r"https://<zone>/${2}")` |
| Status code | `301` |
| Preserve query string | Off (`preserve_query_string: false`); the wildcard replacement already carries the path and query |

The commands for checking a new `www` host: read the address with `dig @1.1.1.1 www.<zone> AAAA`, then check it with the address pinned, `curl -sI --resolve www.<zone>:443:<address> https://www.<zone>/`.

[Back to contents](#contents)
