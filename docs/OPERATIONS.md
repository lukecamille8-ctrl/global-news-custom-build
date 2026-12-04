# Operations and safety boundaries

## Local development

- Keep local development separate from staging and production.
- Use `.env.local` or local secret files excluded from Git; never commit real keys.
- Keep PostgreSQL in a named Docker volume. `docker compose down` stops containers but retains data; `docker compose down -v` deletes named volumes and must not be used casually.
- Back up local data before migrations that may drop/reshape fields.
- Do not place credentials in screenshots or diagnostic output.

## Production data

- Managed PostgreSQL with automated backups and point-in-time recovery.
- Test restore procedures, not only backup creation.
- Use least-privilege database roles.
- Require reviewed migrations and staged expand/migrate/contract schema changes.
- Never reset or rebuild a production database as a troubleshooting shortcut.

## Cache privacy

Public pages may be shared between visitors only when the response is identical for all anonymous visitors. Do not share-cache:

- admin routes, draft previews, unpublished media;
- login, registration, account, profile, reader preference or subscription pages;
- any response that includes cookies, user identity or personalized recommendations;
- comment/reaction/poll mutations or private API data.

Cache rules must be tested with two different authenticated users and an anonymous browser. A cache HIT is not sufficient evidence by itself; confirm response content and cache headers.

## Cloud resources and cost

No cloud resource, paid plan, domain, DNS change, API token or production deployment is created during M0/M1. Cloudflare and managed database costs will be decided only after a measured staging design and budget review.

## Incident basics

- Capture the UTC timestamp, deployment ID, request/trace ID and a redacted error summary.
- Do not paste secrets or full personal data into logs or chat.
- Prefer rollback to a known-good deployment for a bad release; do not make unreviewed schema/data changes under pressure.
- Record the incident, impact, mitigation and follow-up action in the repository.
