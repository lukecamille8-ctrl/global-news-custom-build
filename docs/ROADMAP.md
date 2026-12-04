# Implementation roadmap and gates

Each milestone is completed and verified before the next begins. The local development stage does not create cloud resources or incur recurring infrastructure costs.

## M0 — PC inspection and safe preparation

- Detect OS, architecture, PowerShell/shell, installed Node/npm, Git, Docker/Compose, available RAM and disk.
- Decide which prerequisites are already satisfied; install only missing/outdated components.
- Create a project directory, initialize Git, preserve the old WordPress starter as an untouched archive if present.

**Gate:** diagnostic output reviewed; no destructive action; Git and required runtime verified.

## M1 — Application foundation

- Scaffold a blank Payload + Next.js TypeScript app using the compatible stable version matrix.
- Connect local PostgreSQL 18.x.
- Add typed environment validation, lint/format/typecheck/test scripts, health endpoint and Docker database service.
- Commit the generated lockfile and initial project structure.

**Gate:** CMS admin opens locally, database connection succeeds, app production build passes, no secrets committed.

## M2 — Editorial system

- Staff accounts and roles: reporter, editor, managing editor, administrator.
- Articles, authors, sections, tags, media, translation groups.
- Drafts, review, publish, scheduling, revisions, correction notes and audit trail.
- Permission tests for every role and document state.

**Gate:** an editor can draft, review, publish, update and restore an article version; unauthorized staff actions fail server-side.

## M3 — Original reader-facing website

- Brand tokens, responsive navigation, homepage, story cards, article pages, sections, author pages, search and language routes.
- Custom design; no prebuilt news theme.
- Accessibility and mobile performance checks.

**Gate:** representative articles render correctly on desktop/mobile; keyboard navigation, metadata and image behavior verified.

## M4 — SEO and public caching

- Canonical URLs, hreflang, structured data, robots, general sitemap and news sitemap.
- Cloudflare rules drafted and tested in staging only.
- Public HTML cache, static asset cache, explicit bypasses for admin/auth/private content.
- Publish outbox + targeted revalidation/purge.

**Gate:** publish/update/unpublish invalidates only the intended public pages; two users cannot see each other's private content through cache; cache HIT/MISS behavior verified.

## M5 — Reader experience

- Reader identity separated from CMS staff identity.
- Bookmarks, follows, reactions, polls, comments and moderation.
- Rate limits, abuse reporting and privacy controls.

**Gate:** authorization, privacy, rate-limit and moderation tests pass; private API responses are never shared-cacheable.

## M6 — Real-time, personalization and AI

- Live article updates using SSE/polling first.
- Personalized recommendations with explicit consent and privacy controls.
- AI translation/summarization/tagging as editor-assist, with human approval and provenance.
- Notification pipeline and retryable queue.

**Gate:** measurable product value, cost limits, failure handling and editorial review before enabling broadly.

## M7 — Production hardening and launch

- Managed PostgreSQL, backups/PITR, R2 media, CDN/WAF, TLS, domain, monitoring and error reporting.
- Staging deployment, CI/CD, rollback, restore drill and load tests.
- Security review, incident runbook and traffic ramp.

**Gate:** documented backup restore test, no critical/high unresolved vulnerabilities, measured cache hit rate and origin capacity, successful controlled load test, alerting verified.

## M8 — Scale-out only when measured

- Shared Next.js cache/tag coordination across app replicas.
- Dedicated search service, queue service, analytics pipeline or read replicas only when metrics justify each one.
- Multi-region strategy only after data consistency and operational ownership are designed.
