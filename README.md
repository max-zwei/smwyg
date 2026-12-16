# smwyg

Show me what you got! This is an infrastructure pilot, not the redesigned portfolio.

## Quick start

Use Node **26.12.1** (`.nvmrc`) and npm **12.2.2** on macOS or Linux. Run from the repository root. With nvm, run `nvm install` and `nvm use`; if needed, install `npm@12.2.2` in that runtime. Check `node -v` and `npm -v`.

```sh
npm ci
npx playwright install chromium --only-shell
npm run dev
```

Open http://localhost:4321/ → Example project → Deutsch. After installation, the example needs no credentials, CMS, translation service or remote images. Its content is synthetic. On a minimal Linux machine, install the Playwright system dependencies if Chromium reports missing libraries.

| Root command | Result |
| --- | --- |
| `npm run studio` | Independent editor on http://localhost:3333/; requires a Sanity account with project access. This edits the real dataset. |
| `npm run build` | Local example only → `apps/web/dist-fixture/`. Never publish this directory. |
| `npm run build:studio` | Standalone editor bundle → `apps/studio/dist/`. |
| `npm run verify` | Type checks, Studio schema validation, Vitest, both builds, HTML and link checks, then desktop and touch Chromium tests. Reserve port 4173. |
| `npm run copy:export` | Trusted manual export only. See below. |
| `npm run build:pilot` | Validates published data and reviewed copy, generates static assets in `apps/web/dist/`, then checks HTML and links. Does not deploy. |

## Architecture

Decision: [[Projects/Portfolio/Portfolio infrastructure brief for Julius]] (private Pellet vault, revision 2). Astro/Vite owns static routes, metadata, sitemaps and local image optimization. React is configured for interactive islands; the initial routes need no client app. [DESIGN.md](DESIGN.md) is a template awaiting a frame and route.

### Editorial workflow

Open the [hosted Studio](https://smwyg.sanity.studio/) and sign in. The hosted and local editors use the same dataset. Publishing a document makes it publicly readable even when the website is offline. Studio code and schema deployments are separate from editing content.

Sanity `9d8q1wf6` / `production` owns project documents, categories, localized titles and ordered Story and Image sections. Use public-cleared media even in drafts. Enter English first; missing German fields fall back to English. Publish a new category inline before publishing its project. Keep the same slug when changing titles. URLs are `/projects/<slug>/` and `/de/projects/<slug>/`. A build reads the published perspective directly without a token and rejects empty or malformed results.

### Interface copy

`apps/web/src/locales.json` is the reviewed snapshot from Tolgee project `37298`. The `projects` label is tagged `portfolio-ui` and takes no placeholders. Review changes in both English and German. On trusted code only, supply a read-only `TOLGEE_API_KEY` from a secret store and run `npm run copy:export`. Both reviewed exports must pass validation before an atomic replacement. Review the JSON diff and run `npm run verify` before accepting it. No build or browser needs the key.

## Pilot runbook — target reserved, publishing not connected

1. Target `smwyg-pilot` only. Set `PILOT_ORIGIN=https://smwyg-pilot.max-zwei.workers.dev` for the pilot build. Never attach the live domain. After separate release approval, confirm the free-tier budget and branch, grant Workers Builds access only to this repository, and pin the same toolchain. From the repository root run `npm ci && npm run build:pilot`. Only on success, use `npx --yes wrangler@4.173.1 deploy --config wrangler.pilot.json` as the Workers Builds deploy command. This enables the pilot endpoint and preview URLs. The config serves only `apps/web/dist`. Never reuse stale output from a failed run. No second publisher.
2. Enable [branch previews](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/) with public inputs only. Verify `noindex` in HTML and response headers. Configure build-failure notifications with run links. Keep the [branch deploy hook](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/) private in Sanity. POST on published `project` and `category` create/update/delete events, excluding drafts and versions. Do not send document bodies. Test draft saves, publish, reorder, edit, and unpublish with another published project present. Unpublishing the last project intentionally fails the build, leaving the last good page online; for an urgent takedown, disable serving separately.
3. Before testing failure, privately back up the dataset including assets, Tolgee export and reviewed snapshot with the Git SHA and known-good Worker version. Fail a disposable pilot build and confirm the prior URL still works. Pause the Sanity webhook and auto-builds, restore the last verified Worker version, and check both languages. If needed, restore data to an isolated dataset first and validate before replacing any live data. Resume hooks only after a successful rebuild and smoke check. Record evidence on the original issue.
