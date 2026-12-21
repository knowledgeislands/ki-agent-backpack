---
ki-document-type: exemplars@2026-11-17T00:55:00Z
---

# Cloudflare Hosting Exemplars

## Contents

- [Selected patterns](#selected-patterns)

These examples combine several governed artifacts and dashboard choices and define no rule. Load them when a standard clause needs a concrete `wrangler.jsonc`, script-family or CI/CD illustration, and adapt the site's `name`, `compatibility_date` and domain rather than copying. The contract is [the Cloudflare hosting standard](standard-cloudflare-hosting.md); provenance is in [the source list](sources.md).

## Selected patterns

### `wrangler.jsonc` — the conformant site Worker config

The config lives at the selected site root, canonically `apps/site/wrangler.jsonc`, so `assets.directory` is `"dist"`. The four required fields are in [standard §4.4](standard-cloudflare-hosting.md#44-the-site-wranglerjsonc-shape); a site with a domain adds an apex `routes` entry.

```jsonc
{
  // ki-repo-website — Cloudflare Workers deployment.
  // Model: Workers Static Assets for new projects; never use `wrangler pages deploy`.
  "name": "ki-repo-website",
  "compatibility_date": "2026-06-19",

  // Eleventy builds dist/ in this workspace; path is relative to THIS file.
  "assets": { "directory": "dist" },

  // Custom domain: the apex only. www redirects to it through a zone redirect rule.
  "routes": [{ "pattern": "knowledgeislands.info", "custom_domain": true }],

  // Persist Workers logs in the dashboard (Workers & Pages → ki-repo-website → Logs).
  "observability": { "enabled": true }
}
```

Optional `assets` keys are omitted when the defaults suit; an interactive app sets `not_found_handling` to `"single-page-application"`. A site without a custom domain omits `routes` and uses its workers.dev URL.

### `package.json` — the hosting script family

Local hosting operations live in `apps/site/package.json`, beside the build operations, so Wrangler finds the adjacent config without a scripted `cd`.

```json
{
  "scripts": {
    "deploy": "bunx wrangler deploy",
    "preview": "bun run build && bunx wrangler dev",
    "upload": "bunx wrangler versions upload",
    "clean": "rm -rf dist .wrangler"
  }
}
```

The root `package.json` delegates the public operations ([standard §5.2](standard-cloudflare-hosting.md#52-the-public-hosting-aliases)):

```json
{
  "scripts": {
    "ki:site:deploy": "bun run --cwd apps/site deploy",
    "ki:site:preview": "bun run --cwd apps/site preview",
    "ki:site:upload": "bun run --cwd apps/site upload"
  }
}
```

### Cloudflare Workers Builds — the CI/CD path

The rules are in [standard §4.6](standard-cloudflare-hosting.md#46-cicd). The minimal Workers Builds configuration, set in the dashboard and not in a workflow file:

```text
Build command:   bun run ki:site:build
Deploy command:  bun run ki:site:deploy
Root directory:  /  (the repo root, where the ki:site:* aliases live)
```

### Branch previews behind Access — the guide rows

The rows a guide records for a site with branch previews on, with account, hostnames and policy members as placeholders. The steps are in [standard §4.9](standard-cloudflare-hosting.md#49-branch-previews-behind-access).

`wrangler.jsonc` carries the versioned half:

```jsonc
{
  // Production is served only on the custom domain.
  "workers_dev": false,
  // Branch uploads get Version URLs, behind the preview Access application.
  "preview_urls": true
}
```

The guide records the non-production trigger beside the production one:

```markdown
Non-production branch builds are on, through a second trigger named "Preview branches":

| Setting | Value |
| --- | --- |
| Branches | Every branch except `main` |
| Root directory | Repository root |
| Build command | `bun run ki:site:build` |
| Preview command | `bun run ki:site:upload`, which runs `bunx wrangler versions upload` |
| Build variables | None, as for production |
```

It records the preview Access application with the site's own:

```markdown
| `workers.dev` | Off, from `wrangler.jsonc` |
| Preview URLs | On, from `wrangler.jsonc`, behind the preview application below |

A self-hosted application, "<site> preview URLs", covers `*-<worker>.<account-subdomain>.workers.dev`
and `<worker>.<account-subdomain>.workers.dev` on every path, with the same login method and the
same reusable allow policy as the site, and no bypass. It admits the same people, so it adds no seats.
```

It tells a reader where previews appear:

```markdown
A push to any branch other than `main` builds the site and uploads it as a preview version;
production keeps serving the version last deployed from `main`. Each build log ends with two addresses:

- the version URL, `https://<version-prefix>-<worker>.<account-subdomain>.workers.dev`
- the branch alias, `https://<branch>-<worker>.<account-subdomain>.workers.dev`, which follows the latest push to that branch
```

And it keeps the restore path saved before the change:

```markdown
### Restore path

The settings before branch previews were saved on <date>. To return to that state, in this order,
with a user-scoped API token holding Workers Scripts Edit, Workers Builds Configuration Edit and
Access: Apps and Policies Edit:

1. Turn preview URLs off: `POST /accounts/{account_id}/workers/scripts/<worker>/subdomain` with
   `{"enabled":false,"previews_enabled":false}`, and set `preview_urls` to false in `wrangler.jsonc`
   on `main`, or the next deploy turns them back on.
2. Delete the "Preview branches" trigger: `DELETE /accounts/{account_id}/builds/triggers/{trigger_uuid}`.
3. Only once preview URLs are off, delete the preview Access application:
   `DELETE /accounts/{account_id}/access/apps/{app_id}`.
```

### Moving a site to another account

A worked recipe for moving live sites between two Cloudflare accounts. It is connection-critical, so the restore path and the old account stay until the move is proved.

1. **New zone, not a move.** A zone cannot move between accounts: add the domain as a new full zone in the target account, where it stays pending until the registrar points at the new nameservers. Cloudflare assigns the nameserver pair per zone, not per account, so read it for each zone.
2. **Copy everything first.** Before the switch, copy DNS records, zone settings, rulesets and redirect rules, Email Routing, and each Worker built from its live commit, then check the copies are byte-identical to what the live sites serve.
3. **Builds before deletion.** Connect Workers Builds to the repository in the new account before deleting anything in the old one: deleting a Worker also deletes its Builds connection, and until the new one exists a push deploys nowhere. Say so if there will be a gap.
4. **Custom domains wait for an active zone.** A Workers custom domain cannot attach to a pending zone. Bridge with Worker routes until the zone is active, then switch to the custom domains the repository's `wrangler.jsonc` declares and remove the bridge routes and any records made for them; otherwise the first Builds deploy fails on the existing records. The proxied `AAAA` records to `100::` that the zone then shows are Cloudflare's own read-only records, one for each Workers custom domain, not bridging placeholders, and they go when the domain is detached. Judge readiness from `GET /accounts/<id>/workers/domains`, which lists each declared hostname, and an empty `GET /zones/<id>/workers/routes`, never from whether `100::` records exist.
5. **Email Routing after activation.** Email Routing can be enabled only once the zone is active, and destination addresses are verified separately in each account, by a message to the destination address.
6. **Checking the switch.** Ask the registry directly, as `dig +norec NS <domain> @a0.info.afilias-nst.info` for a `.info` domain; RDAP shows the registrar's change before the registry publishes it. Resolve through DNS over HTTPS against both `cloudflare-dns.com` and `dns.google`, because a Mac with DNS servers set by hand, or Tailscale MagicDNS with no global resolver, answers from that setting instead. Negative caching, a 1800-second SOA minimum on Cloudflare, explains "site not found" for up to half an hour; on a Mac, flush with `sudo dscacheutil -flushcache && sudo killall -HUP mDNSResponder`.
7. **Keep the old until the new serves.** Leave the old zone and Workers in place until the new zone serves under its new nameservers, and tidy them on a later day on the owner's word.

### `_redirects` and `_headers` — static asset rules

Place `_redirects` and `_headers` where the build's passthrough copies them to the `assets.directory` root, which Workers Static Assets reads.

A `_redirects` file for a common `www` → apex redirect (as a belt-and-suspenders fallback alongside the Cloudflare redirect rule):

```text
https://www.knowledgeislands.info/* https://knowledgeislands.info/:splat 301
```

A `_headers` file with security and cache headers appropriate for a static site:

```text
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

`/assets/*` sets a long-lived immutable cache on built assets; `/*` applies security headers to every response. Both are additive and leave Cloudflare's default `Content-Type` and compression alone.
