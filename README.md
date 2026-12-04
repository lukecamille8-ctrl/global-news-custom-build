# Global News Platform — Custom-Build Foundation

This is the **WordPress-free foundation package** for the custom global news platform.

It is an architecture and engineering hand-off kit, not a claim that a production website has already been installed or deployed. The previous `global-news-platform-starter` package is a WordPress build and must **not** be used for this project.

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

## First action: inspect this PC

No assumptions are made about the operating system or installed software. Run the appropriate read-only diagnostic:

- Windows: `scripts/doctor.ps1` in PowerShell.
- macOS/Linux: `bash scripts/doctor.sh` in Terminal.

The scripts only inspect versions, available commands, memory and disk space. They do not install, modify, delete, or deploy anything.

For Windows PowerShell, from this extracted folder:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\doctor.ps1
```

For macOS/Linux:

```bash
bash ./scripts/doctor.sh
```

Copy the complete output into the chat. The next instructions will be tailored to the detected OS and installed versions; do not install anything blindly.

## Read in this order

1. `AGENTS.md` — rules for every coding agent.
2. `docs/ARCHITECTURE.md` — the selected architecture and its rationale.
3. `docs/DECISIONS.md` — alternatives considered and decisions made.
4. `docs/ROADMAP.md` — implementation milestones and acceptance checks.
5. `docs/OPERATIONS.md` — data safety, deployment and production boundaries.

## Initial development targets

- Local CMS/admin route: `/admin`.
- Local public site: `/`.
- Local PostgreSQL: `localhost:5432` (only after the database container is configured and started).
- No Cloudflare account, paid service, public domain, or production credential is required for local development.

The exact setup commands and application scaffold will be chosen after the PC diagnostic, using the compatible stable package versions recorded in `docs/ARCHITECTURE.md` and a committed lockfile.
