# Architecture decisions and alternatives

## Decision 1 — Custom Next.js frontend, not WordPress

**Selected:** Next.js 16.5.0 App Router + TypeScript for the public reader-facing product (Payload documents compatibility with Next 16.4.5+ within 16.x).

**Alternatives considered:**

- WordPress custom theme/plugin: fastest content-first bootstrap and broad ecosystem, but retains a PHP/plugin-oriented CMS as the core data model. Rejected because the explicit product requirement is an original custom application, not a WordPress-based site.
- Astro: excellent for content-heavy static delivery and island interactivity. Rejected as the primary application because this product needs a broad authenticated reader experience, complex interactive flows and deep React ecosystem integration; Astro remains a viable rendering approach for a more static publication.
- SvelteKit: strong full-stack framework with a clean adapter model and excellent performance potential. Rejected as the default because Next.js/React has the wider hiring, component, integration and AI-agent ecosystem, and Payload has a direct Next integration.

## Decision 2 — Payload CMS 3.x as editorial engine, not a prebuilt site

**Selected:** Payload 3.x stable line, configured in source code and embedded in the Next.js application.

**Alternatives considered:**

- Build every CMS function from raw database tables and a hand-written admin: maximal control, but creates a large security-sensitive scope (editorial permissions, drafts, revisions, locking, admin forms, uploads, auditing and localization). Rejected for initial foundation because it diverts engineering effort from the actual reader product.
- Strapi: capable headless CMS, but Payload's TypeScript-first integration with Next and built-in version/draft/access-control primitives make it the more coherent choice for this stack.
- Directus: strong database-centric admin and APIs, but the product requires code-defined content behavior and close integration with Next.js; Payload is the better fit.

**Version policy:** Payload 3.94.2 was the latest stable release shown on 24 November 2026. Payload 4 was still beta in the latest release listing; stay on supported stable 3.x until v4 is stable and migration compatibility is reviewed.

## Decision 3 — PostgreSQL, not D1/SQLite as the primary application database

**Selected:** PostgreSQL 18.x.

**Why:** relational content, editorial state, transactions, foreign keys, indexing, search and future reader data fit a mature relational database. The official support table lists PostgreSQL 18.7 as supported through November 2030. Avoid using PostgreSQL 19 on day one because it was released only recently in November 2026 and may take time to be supported by managed database providers and the ecosystem.

**Alternatives:** SQLite/D1 can be valuable for edge-local workloads but should not become the authoritative data store for this editorial + reader product at the outset. MongoDB offers flexibility but the relationships and consistency needs point more naturally to SQL.

## Decision 4 — Modular monolith first

**Selected:** one deployable Next.js + Payload application, PostgreSQL, object storage, CDN.

**Rejected initially:** microservices, Kubernetes, Kafka, separate auth service, dedicated search cluster and multi-region write database. These add cost and operational failure modes before the product has real usage data. We will keep module boundaries and extract only after metrics or independent team ownership justify it.

## Decision 5 — CDN-first public delivery

**Selected:** explicit Cloudflare caching for public, anonymous HTML and static assets, plus targeted invalidation on publication.

**Important caveats:** HTML/JSON are not cached by Cloudflare by default; a Cache Rule is needed. “Cache Everything” can cache dynamic content and expose private data if route/cookie boundaries are wrong. Next's default self-hosted cache is not automatically shared across multiple instances. We will test cache isolation and build a shared cache coordination strategy before multi-instance scale-out.
