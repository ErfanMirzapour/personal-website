# Publication and SEO runbook

## Current checkpoint

The selected dark developer-notebook design is deployed at `https://erfanmirzapour.pages.dev`. The apex and `www` custom domains are attached to the Pages project and are waiting for the Cloudflare DNS zone and nameserver change. Google Search Console is not configured yet.

Preview builds default to `noindex` and a disallowing `robots.txt`. Production builds use `PUBLIC_SITE_ENV=production`, exclude comparison designs and draft content, and allow indexing.

## Pull request previews

`.github/workflows/preview.yml` deploys every same-repository pull request to the Pages project as a preview branch named `pr-<number>` and comments the link on the PR. The comment updates on each push: the alias URL (`pr-<number>.erfanmirzapour.pages.dev`) always shows the latest commit, and the second link is that commit's own deployment. Previews build with `PUBLIC_SITE_ENV=preview`, so they are `noindex` and serve a disallowing `robots.txt`. Fork PRs get no preview because they cannot read the secrets.

One-time setup: create a GitHub environment named `preview` and give it the same `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` secrets as `production`. Do not add required reviewers to it, or previews will wait for approval. Previews never touch the production branch, so a PR cannot publish the live site.

## Deployment policy

Pull requests run checks and a preview, but never publish the production site. **Merging to `main` deploys production.** `.github/workflows/production.yml` runs on every push to `main`: it installs with Bun, runs type checks, builds the production output, runs the production-output tests, and uploads `dist` to Cloudflare Pages. Deploys run one at a time and in order, so the newest commit on `main` is always the one that ends up live. Treat a merge as a release: wait for the PR checks and review the PR preview first.

The footer shows the `package.json` version and links to the GitHub Release for it. After a successful deploy the workflow creates the `vX.Y.Z` release (with generated notes) if it does not exist yet, so the link always works. Bump the version in the PR when the change should show a new version:

- Patch (`v1.0.1`): copy corrections, dependency/security updates, accessibility fixes, and small styling bugs.
- Minor (`v1.1.0`): a new article, portfolio section, major content update, or backward-compatible feature.
- Major (`v2.0.0`): a redesign, route migration, or other change that intentionally breaks stable URLs or established behavior.

A merge that does not change the version still deploys; it just reuses the existing release.

Configure the GitHub `production` environment with `CLOUDFLARE_ACCOUNT_ID` and a scoped `CLOUDFLARE_API_TOKEN` that can edit Pages. Environment rules apply to every deploy: a required reviewer on `production` makes each merge wait for approval, and a branch restriction must allow `main`. Keep Cloudflare automatic Git production builds disabled so the `main` workflow remains the single production trigger. Consider branch protection on `main` (required `quality` check) because a push there goes live.

The initial `v1.0.0` release is gated on the custom domain becoming active, live Lighthouse checks reaching the agreed targets, and Search Console readiness.

On 2026-09-15, local production builds of the homepage and writing index each scored 100 for Lighthouse performance, accessibility, best practices, and SEO, with zero layout shift and zero total blocking time. Repeat these measurements on the custom domain because local laboratory results do not include real Cloudflare, DNS, or network behavior.

## Domain: erfanmirzapour.ir

The domain owner has confirmed control. Earlier DNS lookups returned SERVFAIL; this is not proof of expiry. Do a fresh authoritative check at launch.

- Export/record the existing DNS zone before changes. Preserve MX, SPF, DKIM, DMARC and all other unrelated records. DNS checks alone cannot discover every service or selector; obtain the zone listing from the dashboard.
- Add the domain to the owner’s Cloudflare account. For the apex on Pages, Cloudflare DNS nameservers are required. Copy the **exact two assigned nameservers** from Cloudflare into the current domain registrar’s dashboard; do not guess values. If DNSSEC is enabled, coordinate DS records with the provider’s documented migration flow.
- Add `erfanmirzapour.ir` and `www.erfanmirzapour.ir` through Pages custom domains. Follow the records supplied by Cloudflare and wait for certificates to become active.
- `_redirects` redirects www to the canonical apex while retaining the path. Verify real HTTP behavior, including query strings, on Cloudflare. Configure the provider-hostname redirect via Cloudflare rules after validating the custom domain; do not guess a pages.dev hostname now.
- Verify HTTPS, apex/www redirects, deep article URLs, and existing email delivery after the DNS change.

## SEO

The site generates static HTML, unique titles/descriptions, canonical URLs, Open Graph/Twitter text metadata, Person JSON-LD, and article BlogPosting JSON-LD. No invented image metadata. Drafts and future articles do not produce routes. Sitemap excludes preview routes and 404.

Only the selected production build allows indexing. CI verifies unique titles, descriptions, and canonical URLs; matching Open Graph metadata; logical page headings; structured data; sitemap membership; and draft exclusion. Check the final HTML and `robots.txt` again at the live domain. `noindex` is not access control; development samples remain absent from deployed files.

Create a Google Search Console Domain property for erfanmirzapour.ir in the owner’s account. Add its exact TXT verification token to DNS, verify ownership, and submit https://erfanmirzapour.ir/sitemap-index.xml. Use URL Inspection for the homepage. Search Console needs the owner’s account access; it is not configured by source code alone.

## Rollback

Select the last known-good production deployment in Cloudflare Pages and use its rollback action. Then revert the faulty PR through a new GitHub PR; merging it deploys the reverted output, so source, release history, and deployed output converge. Rolling back in Cloudflare only lasts until the next merge to `main` deploys again. Avoid force-pushing `main` or moving an existing release tag. Confirm the domain serves the restored content and canonical metadata.

## Codex GitHub review

The repository must be connected in Codex cloud and enabled in Codex Code review settings. Request review by commenting `@codex review` on the PR. A posted trigger alone is not a completed review: verify a reaction/review appears. If unavailable, ask the owner to enable the new repository, retaining the PR for review rather than claiming approval.
