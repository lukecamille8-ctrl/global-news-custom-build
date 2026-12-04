# Architecture — custom global news platform

**Decision date:** 3 December 2026  
**Status:** approved baseline; validate exact patch versions and PC prerequisites before installation.

## 1. Product requirements driving the architecture

- An original, fully custom reader-facing website—not a WordPress theme, page builder or news-site template.
- A newsroom capable of publishing frequently, handling drafts/review/revisions, corrections, authors, desks, categories, assets and scheduled publication.
- Multiple languages with independent editorial review and publication state per language.
- Public article pages that can be delivered from CDN cache, including during large traffic spikes.
- Optional reader accounts, bookmarks, follows, comments, reactions, polls, alerts and personalized feeds.
- AI-assisted workflows without making any single AI vendor or coding agent indispensable.
- Low-cost local development and a path to production infrastructure without premature microservices.

The ambition of 5–20 million pageviews/day is a design input, not a demonstrated capacity claim. At 20 million views/day the arithmetic average is about 231 pageviews/second. Real traffic is bursty and geographically distributed; launch sizing must be based on load tests, edge cache hit ratio, origin request rate and p95/p99 latency.

## 2. Chosen stack

| Layer | Choice | Why |
|---|---|---|
| Public web application | Next.js 16 App Router + TypeScript | Strong SSR/SEO ecosystem, server/client rendering mix, self-hosting and Docker support, broad developer/AI-agent familiarity. |
| Editorial engine | Payload CMS 3.x, integrated into the Next app | Code-first schema, custom admin, drafts, versions, access control, localization and PostgreSQL adapter. Avoids rebuilding newsroom fundamentals while leaving the actual website fully custom. |
| Runtime | Node.js 26 LTS | Current Active LTS line. Use a security-patched 26.x release supported by Payload. |
| Primary database | PostgreSQL 18.x | Mature relational transactions, constraints, indexes, full-text search and long support runway. Avoid adopting a newly released major until cloud/driver ecosystem support is mature. |
| Local environment | Docker Desktop/Engine for PostgreSQL; Node runs on host | More responsive and simpler frontend development than containerizing every process on Windows/macOS. |
| Media | Cloudflare R2 behind a custom domain in production | S3-compatible object storage; public media can use Cloudflare edge cache. Local dev can use local storage. |
| CDN/security | Cloudflare DNS/CDN/WAF | Global edge delivery; explicit HTML cache rules and targeted invalidation. |
| Tests | Vitest or Node test runner, Playwright, typecheck and production build | Unit, API, editorial permission, end-to-end and deployment checks. |

### Compatibility baseline verified on 3 December 2026

- Payload's official installation guide lists Node ranges including `^22.23.5`, `^24.22.3`, and `>=26.13.1`, and Next.js `16.4.5` or later within the 16.x line (before 17). We therefore use Node 26.13.1+ LTS and a compatible stable Next 16.x release.
- Payload stable v3.94.2 was released 24 November 2026. Payload v4 is still beta in the latest release listing; do not select a beta for this initial production foundation.
- Node.js 26 entered Active LTS on 28 October 2026; Node 26.13.1 was a security release on 11 November 2026.
- PostgreSQL 18.7 is listed as supported, with support for major version 18 through November 2030. PostgreSQL 19 was released in November 2026; use 18.x for the initial foundation rather than immediately adopting a brand-new major.

The exact patch versions and transitive dependencies must be locked in `package-lock.json` and upgraded through routine reviewed maintenance. Do not use floating `latest` dependencies in production.

## 3. What “built from scratch” means here

The website itself is custom software:

- Original design system, brand, navigation, homepage and article layouts.
- Custom story cards, topic pages, author pages, search, live coverage and reader interactions.
- Custom mobile and desktop behavior, accessibility and performance budgets.
- Custom SEO, structured data, sitemaps, localization and analytics integrations.
- Custom API contracts and business rules.

Payload is the editorial engine, not a website builder. We use it for the non-trivial, security-sensitive primitives a newsroom needs: document persistence, draft/published states, version history, access control, admin screens, uploads and APIs. We will write our own collection configurations, roles, editorial workflow and admin customization. We will not use WordPress, a WordPress theme, a purchased news template, or a no-code site builder.

Writing every CMS foundation feature from scratch would add substantial cost and security risk without improving the public reader experience. Payload keeps those internals replaceable behind a content-access layer; the reader-facing application does not depend on Payload-specific types everywhere.

## 4. Application topology: modular monolith first

Initial local and staging topology:

```text
Readers / Editors
       |
       v
Cloudflare DNS + CDN + WAF
       |
       v
Next.js + Payload application (one deployable Node app)
   |                     |
   |                     +--> /admin and editorial API (authenticated, not cached)
   |                     +--> custom public website (cacheable anonymous pages)
   |                     +--> /api/v1 reader endpoints (route-specific cache policy)
   |
   +--> PostgreSQL 18 (durable source of truth)
   |
   +--> local media in development / R2 via adapter in production
   |
   +--> publish outbox / retryable background jobs
```

Keep modules internally separated: `articles`, `authors`, `sections`, `taxonomy`, `media`, `editorial-workflow`, `reader-identity`, `engagement`, `search`, `notifications`, `analytics`, `seo`, `cache-invalidation`. Do not deploy each as a microservice at the start.

## 5. Content model and language strategy

Core article data:

- stable ID; slug; language code; translation-group ID;
- headline, standfirst/deck, summary, body, hero image, captions and media credits;
- author/byline, editor, desk, section, tags, entities and source/provenance;
- draft/review/published/embargoed/archived state;
- first published at, scheduled at, last materially updated at;
- SEO title/description, canonical URL, social metadata;
- correction notes and immutable version history.

**Language publication:** create one article document per language, joined by a translation-group ID. This allows (for example) an English article to be published while its French translation remains in review. Payload's `localizeStatus` is documented as experimental; do not make independent publication status depend on that feature. The site routes language explicitly, e.g. `/en/...`, `/fr/...`, and emits `hreflang` only for actual translations.

## 6. Public page rendering and caching

- Use Next.js Server Components for public content pages. Client components are reserved for interactions that need browser state.
- Build public pages as cacheable output where content is not tied to a viewer. Keep reader personalization in separate API calls so the HTML shell remains safe to share.
- Cache static assets with immutable, content-hashed URLs.
- Configure Cloudflare Cache Rules to cache only explicitly public page routes and approved asset paths. Exclude `/admin`, auth, preview, account, private API, mutation API and any request carrying session-specific state.
- Cloudflare does not cache HTML/JSON by default. A deliberate Cache Rule is required. Never blindly apply “Cache Everything” to every route: dynamic/personalized content could leak between users.
- Use publish events to invalidate affected article, section, author, homepage and sitemap cache entries. Cache-tag purge is preferable for related resources; exact-URL purge is a safe fallback. The origin must emit approved tags or use the Cloudflare purge API.
- Treat invalidation as durable and retryable (outbox/job). Make invalidation idempotent and narrowly scoped to avoid a cache-miss stampede.
- Next.js self-hosted cache defaults are local to each server instance. When multiple app instances are added, introduce a shared cache handler and shared tag coordination, or use a deliberately designed shared/CDN cache layer. Do not assume one instance's invalidation updates every other instance.
- Start with one app instance in local/staging. Horizontal scale only after measuring bottlenecks and configuring shared cache semantics.

## 7. Database and background work

PostgreSQL is the source of truth for editorial data and, later, reader data. Use explicit migrations and regular backups. For public reads, cache rendered output rather than issuing a database query for every anonymous pageview.

Use a transactional outbox for side effects from a publish operation: cache invalidation, search index update, notifications and syndication. A background runner claims events, retries transient errors and records terminal failures. Do not make external HTTP calls inside a database transaction.

Do not store every anonymous pageview as a PostgreSQL row. Use an analytics platform or aggregated event pipeline; only store product events needed for durable business logic.

## 8. Reader features: progressive rollout

Phase later, not all at initial launch:

- Reader authentication is separate from staff CMS authentication.
- Preferences, follows, bookmarks, reading history and subscriptions are private data; never embed them in shared cached HTML.
- Comments, reactions, poll votes and notifications require server-side authorization, rate limits, abuse controls and moderation tools.
- Use SSE or bounded polling for live updates initially. Add WebSockets/edge coordination only when measurements show the need.
- Use browser Web Speech API for basic read-aloud. Embed established video providers; do not operate a streaming CDN at launch.

## 9. Search strategy

Start with PostgreSQL full-text search for a modest launch and verify language-specific tokenization/relevance. Introduce a dedicated search service only when typo tolerance, ranking, language coverage, query volume or database load justifies it. Keep a search adapter so the reader app does not depend on a single engine.

## 10. Media strategy

Use local storage in development. In production, place original media in R2 and serve public optimized variants through a custom domain. R2's `r2.dev` development endpoint is not the production CDN path. Separate private/draft media from publicly served assets. Prefer immutable versioned object keys; overwrite avoidance reduces stale cached image problems.

## 11. Production posture

- Node application behind a reverse proxy/load balancer; do not expose the Node process directly to the Internet.
- Cloudflare WAF/CDN in front; admin access additionally protected by MFA or identity-aware access.
- Managed PostgreSQL with automated backups and point-in-time recovery for production.
- R2 version/lifecycle policy and controlled access.
- Centralized logs, error reporting, metrics and uptime checks.
- Staging environment, CI gates, tested migrations, rollback plan and restore drills.
- Load tests that include cache HIT and MISS paths, geographic distribution, publish bursts and dynamic API load.

## 12. Capacity arithmetic (not a promise)

20,000,000 pageviews/day ÷ 86,400 seconds/day ≈ 231 average pageviews/second. With an even 10× burst, the instantaneous average over that burst window is around 2,315 views/second. If an overall 99% of public HTML requests are satisfied from cache, the theoretical origin rate from those HTML views averages around 2.3 requests/second; real origin load will be higher due to geography/edge misses, cache expiration, APIs, images, crawlers, bot traffic and non-uniform bursts. Measure actual `CF-Cache-Status`, cache-hit ratio by route/region, origin RPS, TTFB and p95/p99 latency. Never size production from this arithmetic alone.
