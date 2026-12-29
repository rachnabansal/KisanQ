# KisanQ evidence manifest

Branch main · tested source `762d82d5cada75ef42f3bda0c97897d604d1db16`. The evidence commit follows this combined baseline. Earlier phases had no separate commits. This is a retrospective grouping of one desktop conversation. Intermediate stage names are provisional because only Understand and Automate were specified.

**M1** — Codex, GPT-6 family. Exact model ID and reasoning effort unavailable. No documented effort changes. Used PowerShell, Git, npm, uv and local tests. No cloud runs, subagents, skills or manual user edits recorded. The user selected KisanQ and initiated Phase 2.

| Stage log | Goal | Prompt intent | Model / effort | Decision | Artifact |
|---|---|---|---|---|---|
| [Understand](stages/01-understand.md) | Identify farmer needs | Translate the brief into requirements | M1 | Support phone access and status tracking | [Source](../README.md) |
| [Plan](stages/02-plan.md) | Choose a starter stack | Set up KisanQ | M1 | Keep React and FastAPI separate | [Source](../frontend/vite.config.ts) |
| [Build](stages/03-build.md) | Model procurement | Implement Phase 2 | M1 | Use one payment per booking and row-level security | [Source](../database/migrations/001_kisanq.sql) |
| [Debug](stages/04-debug.md) | Resolve setup failures | Make local setup reproducible | M1 | Use uv and pin the Workbox glob override | [Source](../frontend/package.json) |
| [Test](stages/05-test.md) | Verify access and builds | Exercise database integration | M1 | Use disposable PostgreSQL and HTTP mocks | [Source](../database/schema.test.mjs) |
| [Review](stages/06-review.md) | Audit evidence | Sanitize and index artifacts | M1 | Keep curated excerpts and synthetic records | [Source](../AGENTS.md) |
| [Ship](stages/07-ship.md) | Prepare hosted setup | Identify required user inputs | M1 | Defer release until connected | [Source](../docs/supabase.md) |
| [Automate](stages/08-automate.md) | Repeat verification | Capture command output | M1 | Use a local PowerShell runner | [Source](../scripts/verify.ps1) |

## Shared files at the same source revision

- [Curated session](exports/session.md) maps prompts to stages 1–8.
- [Command output](verification/local.txt) covers stages 3–6 and 8. Run [verify.ps1](../scripts/verify.ps1) after installing dependencies.

## Release checklist

- [x] Check local revision, ignored environment files, evidence links and logs.
- [ ] Capture annotated screenshots. None included yet.
- [ ] Connect the hosted project and verify Auth, Realtime and concurrent bookings.
- [ ] Match public repository, history, AGENTS.md, evidence path and deployed version. No remote or live URL supplied.

For local recovery use a fresh checkout of the tested baseline. See [hosted recovery](../docs/supabase.md).
