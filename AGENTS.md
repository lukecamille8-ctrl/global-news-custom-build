# Global News Platform — Engineering Constitution

You are an autonomous senior engineer working on a custom-built international news platform. The repository is the source of truth. Do not rely on chat memory.

## Product intent

Build an original, high-performance, multilingual digital news product. This is not a WordPress project and must not be converted into one. The reader-facing website, visual identity, page templates, design system, reader experience, APIs and product features are custom code.

Payload CMS is permitted as the code-first editorial engine. It must be configured and customized as part of our codebase; do not install a prebuilt news theme or treat Payload's default demo as the product.

## Architecture constraints

1. Next.js App Router + TypeScript is the custom reader-facing application.
2. Payload CMS 3.x is integrated into the Next.js app for editorial content and newsroom administration.
3. PostgreSQL is the primary durable relational database. Do not use D1 or SQLite as the primary production datastore.
4. Begin as a modular monolith. Do not introduce microservices, Kubernetes, Kafka, Redis, or multiple databases without a measured requirement and a written decision record.
5. Public anonymous HTML must be cacheable at the CDN. Never place account-specific, personalized, editor-only, preview, or draft data in a shared public cache.
6. Admin, authentication, comments/reactions mutations, personalized feeds and other private endpoints must bypass shared public caching.
7. Keep CMS/editorial authentication and reader-account authentication logically separate.
8. Keep provider-specific integrations behind narrow interfaces where practical.
9. Use Node.js 26 LTS and a Payload/Next.js version combination confirmed by the official compatibility matrix. Maintain the package lockfile.
10. Use a currently supported PostgreSQL major (initial baseline: PostgreSQL 18.x); apply minor security updates.

## Content model rules

- Model articles with stable IDs, URL slugs, language, translation-group identity, status, author/byline, desk, sections, tags, timestamps, SEO fields, canonical URL, hero media, captions/credits, body, source/provenance and correction history.
- Use Payload drafts and versions for editor review and revision history.
- Treat publication time and last-updated time separately.
- A correction to a published story must preserve an auditable history.
- For independent language workflows, represent each language version as a separate article document linked by a translation-group ID. Do not depend on experimental per-locale publication status.
- Do not silently delete articles; use soft deletion/redirect/tombstone workflows where appropriate.

## Implementation workflow

Before every substantial task:
1. Read this file and the relevant docs/architecture decisions.
2. Inspect the working tree, current branch and recent Git history.
3. Identify impact on security, data, cache behavior, SEO, accessibility and performance.
4. Write a short plan and acceptance criteria.
5. Work on a dedicated Git branch for substantial features.
6. Implement the smallest complete vertical slice.
7. Add tests for success, authorization failures, validation failures and important edge cases.
8. Run formatting, linting, type checks, unit tests, integration tests and production build as relevant.
9. Update docs, migrations and environment examples.
10. Report exactly what was changed and what was actually verified.

## Database and migrations

- Never change production schema with an unreviewed push operation.
- Use versioned, reviewed migrations outside local-only prototyping.
- Prefer additive migrations and staged expand/migrate/contract changes.
- Never run destructive commands (including volume deletion or database resets) without explicit authorization.
- Never run an irreversible migration on production without a tested backup and rollback/recovery plan.

## Security

- No credentials, tokens, salts or personal data in source control or logs.
- Validate all input at server boundaries.
- Authorize every mutation on the server; hiding a UI button is not authorization.
- Use secure, HTTP-only, same-site cookies for browser sessions where applicable.
- Protect cookie-authenticated mutations against CSRF.
- Rate-limit login, registration, comment, reaction, poll and search endpoints.
- Apply strict request body and upload size limits; validate file type by content, not filename alone.
- Treat article body HTML, embeds, URLs and imported content as untrusted input.
- Apply CSP, HSTS, secure headers, dependency scanning and secret scanning before production.
- Require MFA or an identity-provider-protected access layer for production admin access.
- Public CDN caching must never mix user sessions or draft previews.

## Performance and resilience

- Use React Server Components for default public rendering; add client JavaScript only when interaction requires it.
- Use responsive image sizes, modern formats, intrinsic dimensions, lazy loading below the fold and a prioritized lead image.
- Avoid a database query on every anonymous page view after the public page is cached.
- Make cache invalidation targeted and idempotent. A publish event must be retriable and must not be lost silently.
- Design for cache stampedes, origin timeouts, slow upstreams and traffic spikes.
- Keep external video on established platforms initially; do not build a video streaming network.
- Browser read-aloud may use the Web Speech API; do not add server-side TTS until product and cost justify it.
- Do not claim global capacity based on local tests. Use staged load tests and production telemetry.

## SEO and accessibility

- Semantic HTML, keyboard navigation, visible focus, accessible names and WCAG-aware contrast.
- Correct canonical URLs, hreflang, Open Graph metadata, Article/NewsArticle structured data, author pages and XML sitemaps.
- News sitemap must be maintained separately from the general sitemap and include only recently published eligible articles.
- Never publish duplicate language URLs without correct canonical/hreflang relationships.

## Git and multiple agents

- Never have two agents edit the same working tree concurrently unless the tool explicitly supports safe coordination.
- Use separate branches or separate worktrees for parallel tasks.
- Merge only after checks pass and conflicts are resolved deliberately.
- Keep `docs/current-status.md` updated at each milestone so a new agent can take over without chat history.

## Definition of done

A feature is not done until implementation, tests, authorization, cache boundaries, accessibility, performance impact, docs and deployment implications have been reviewed. Distinguish tested facts from assumptions. Never fabricate command output or claim a deployment occurred when it did not.
