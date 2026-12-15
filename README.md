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

Sanity `9d8q1wf6` / `production` owns project documents, categories, localized titles and ordered Story and Image sections. Use public-cleared media even in drafts. Enter English first; missing German fields fall back to English. Publish a new category inline before publishing its project. Keep the same slug when changing titles. URLs are `/projects/<slug>/` and `/de/projects/<slug>/`. A build reads the published perspective directly without a token and rejects empty or malformed results.

### Interface copy

The initial `apps/web/src/locales.json` is marked `fixture`. In Tolgee project `37298`, tag the `projects` label `portfolio-ui` and review English and German. The current label takes no placeholders. On trusted code only, supply a read-only `TOLGEE_API_KEY` from a secret store and run `npm run copy:export`. Both reviewed exports must pass validation before an atomic replacement. Review the JSON diff and run `npm run verify` before accepting it. No build or browser needs the key.

## Pilot runbook — not connected

1. After separate approval, select a dedicated Worker and branch, confirm the free-tier budget, and set `PILOT_ORIGIN` to its HTTPS `workers.dev` origin without a trailing slash. Do not attach the live domain. In Workers Builds, pin the same toolchain, run `npm ci && npm run build:pilot`, and serve **only** `apps/web/dist` as Static Assets on success. Never reuse stale output from a failed run. No second publisher.
2. Enable [branch previews](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/) with public inputs only. Verify `noindex` in HTML and response headers. Configure build-failure notifications with run links. Keep the [branch deploy hook](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/) private in Sanity. POST on published `project` and `category` create/update/delete events, excluding drafts and versions. Do not send document bodies. Test draft saves, publish, reorder, edit, and unpublish with another published project present. Unpublishing the last project intentionally fails the build, leaving the last good page online; for an urgent takedown, disable serving separately.
3. Before testing failure, privately back up the dataset including assets, Tolgee export and reviewed snapshot with the Git SHA and known-good Worker version. Fail a disposable pilot build and confirm the prior URL still works. Pause the Sanity webhook and auto-builds, restore the last verified Worker version, and check both languages. If needed, restore data to an isolated dataset first and validate before replacing any live data. Resume hooks only after a successful rebuild and smoke check. Record evidence on the original issue.
