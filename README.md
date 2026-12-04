# Global News Platform

This repository is the custom, WordPress-free implementation of the global news platform. The reader-facing application is original Next.js code; Payload is used as a code-first editorial engine, not as a prebuilt site or theme.

## Chosen direction

- **Public website:** custom Next.js App Router application, designed and coded for this publication.
- **Editorial system:** Payload CMS 3.x, integrated into the same Next.js application. This is a code-first editorial engine, not a prebuilt WordPress site or news theme. We will write our own collections, access rules, workflows and admin customizations.
- **Primary database:** PostgreSQL 18.x.
- **Runtime:** Node.js 26 LTS.
- **Media:** Cloudflare R2 with a custom media domain for CDN delivery when we move to staging/production.
- **Delivery:** Cloudflare CDN in front of a Node.js application origin. Public anonymous pages are cacheable; admin, account and personalized endpoints are not shared-cacheable.
- **Development:** Docker for the local PostgreSQL service; application development runs directly on Node for a simpler Windows/macOS/Linux developer experience.

The initial product is a **modular monolith**, not a fleet of microservices. This minimizes operational overhead while preserving clear boundaries so independently loaded components can be extracted later when measured traffic or team ownership requires it.

## Important: do not start the old WordPress package

Do not run `docker compose up` from the old `global-news-platform-starter` folder. It contains WordPress and is superseded by this architecture.

## Local development

Requirements: Node.js `26.13.1` or newer in the 26.x line, npm, Git and Docker Compose. On Windows, keep Node 26 scoped to this project or use a runtime manager; do not replace machine-wide Node just for this repository.

1. Copy `.env.example` to `.env.local` and `.env.db.example` to `.env.db`. Keep both files private and use local-only values.
2. Start PostgreSQL: `npm run db:up`.
3. Install dependencies: `npm ci`.
4. Start the custom site and newsroom: `npm run dev`.
5. Open `http://localhost:3000` for the reader site, `http://localhost:3000/admin` for Payload, and `http://localhost:3000/api/health` for the database-backed health check.

The initial newsroom account can only be created while the users collection is empty. The admin and API routes are explicitly `private, no-store`; do not add them to a shared CDN cache.

Useful checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. The local PostgreSQL service uses a named volume. `npm run db:down` stops it without deleting data; never use `docker compose down -v` casually.

No cloud resource, paid service, public domain, production credential or deployment is part of local development. Read `AGENTS.md` and `docs/` before making architectural changes.
