# Current project status

**Status:** M1 scaffold is implemented; the newsroom schema, reader application, SEO, search, engagement and cache-invalidation source has been added across the next milestones. Final integrated typecheck, lint, test, production build and runtime checks are still pending after the latest schema changes. The working tree has uncommitted changes on branch `lukecamille8-ctrl-news-platform-m1-bootstrap`.

- [x] Confirm requirement: no WordPress.
- [x] Research and select custom Next.js + Payload 3.x + PostgreSQL 18.x baseline.
- [x] Create WordPress-free foundation instructions and agent constitution.
- [x] Inspect user's PC prerequisites: Windows 11 Pro x64, Node 24.14.1, npm 11.11.0, Git 2.56.1, Docker 29.9.3 / Compose 5.7.1, daemon running, 15.4 GB RAM and 25.3 GB free disk. Do not retain machine-identifying information in the repository.
- [x] Verify Node 26.13.1 is available through a scoped npm package without changing the machine-wide Node installation.
- [x] Add the Next.js 16.5.0 + Payload 3.94.2 source scaffold, typed environment parser, local PostgreSQL 18.7 Compose service, reader pages, CMS admin/API routes, database health endpoint, role/access modules and focused tests.
- [x] Generate `package-lock.json`; install with the scoped Node 26.13.1 executable. Keep the machine-wide Node 24 unchanged.
- [x] Start the local Postgres service on loopback with a named volume; `pg_isready` succeeded.
- [x] Earlier integration smoke test in development returned HTTP 200 for `/`, `/admin`, and `/api/health`; health JSON was `{ "status": "ok" }`. Admin initialization pushed its schema in development. This was before the latest editorial and engagement collections were added and must be repeated.
- [x] Earlier production build and typecheck passed for the initial M1 scaffold; these must be rerun after final schema and frontend changes.
- [x] An earlier focused run passed 14 tests; more tests and changes have been added since, so rerun the full suite.
- [ ] Resolve outstanding integrated typecheck/test errors, run lint, full tests and production build against the final tree.
- [ ] Verify local database schema and the latest `/admin`, `/api/health`, reader, search, auth, and private-data routes.
- [ ] Generate and inspect versioned Payload/PostgreSQL migrations; never run destructive migration/reset commands.
- [ ] Re-run `npm audit`; currently reported production dependencies have five moderate advisories in Payload's pinned `drizzle-kit`/`@esbuild-kit` transitive chain, with no npm-reported automatic fix. Do not hide or silently accept higher severity findings.
- [ ] Record M1–M5 acceptance outcomes honestly; leave production/staging/Cloudflare and measured scale-out gates blocked because no cloud services, deployment or real traffic are authorized/available.

**Continuation:** Read `AGENTS.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/ROADMAP.md`, `docs/OPERATIONS.md`, and this file first. Check `git status --short --branch` before editing. The branch has uncommitted source/config/docs changes; a new worktree from this branch will not automatically contain this work until it is committed or explicitly carried over. Do not start a parallel writer on this worktree.

**Current implementation:** Next.js App Router + Payload integrated on one Node app; custom homepage, locale/article/author/section/search/account routes; PostgreSQL 18 Compose service; code-first newsroom collections and reader-account separation; staff role and published/draft access helpers; article drafts/versions, correction history, schedules and publish-event job queue; local image storage with MIME-signature check and size/type restrictions; reader bookmarks/follows/reactions/polls/moderated comments; private no-store APIs and origin/body-size guards; SQL-backed rate limits; SEO metadata/NewsArticle markup, general and 48-hour news sitemaps; custom internal path-revalidation endpoint.

No production service has been configured or deployed. Do not claim later milestone acceptance until its final code and checks pass.

## Production route + cache verification (2026-12-04)

Server: `npm run start` (Next.js 16.5.0), local Postgres up. Results:

| Route | Status | Cache-Control |
|---|---|---|
| / | 200 | public, max-age=0, s-maxage=60, stale-while-revalidate=300 |
| /en | 200 | public, max-age=0, s-maxage=60, stale-while-revalidate=300 |
| /api/health | 200 | private, no-store, max-age=0 |
| /api/v1/search?q=news | 200 | private, no-store, max-age=0 |
| /admin | 200 | private, no-store, max-age=0 |
| /api/users/me (no session) | 200 | private, no-store, max-age=0 |

Note: HANDOFF §4 assumed /articles, /search, /api/articles, /api/users/login, /api/articles/999999 routes which do not exist in this tree; actual routes are locale-prefixed (/en/...) and under /api/v1. Private routes carry no public cache directive. No Set-Cookie leaked on public cached responses. Verified locally only; push/PR/visibility pending GitHub auth.
