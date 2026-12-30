# 7. Ship

Scope on main at 762d82d5cada75ef42f3bda0c97897d604d1db16 · M1 · [Session](../exports/session.md)

Prepare hosted setup. Defer release until connected.

## User prompt 3

```text
Let's proceed with Phase 2 – Database design and Supabase integration. Let me know what is needed from my end.
```

## Decisions and verification

At baseline there was no remote or release. Restore from a backup for hosted rollback.

## Hosted run · main · fb0103ab8d48c90a7a745ebac5b8be6e5bdd5446

Exact prompt excerpt

> I have created the Supabase project and updated both .env files. Let's proceed with the database migration, sample data insertion and live connectivity verification. Update the Codex evidence as well.

The user supplied a public GitHub repository and rubric. Codex used the computer-use skill and signed-in SQL editor because publishable credentials do not authorize schema changes. Both local environment files matched. An initial loopback preview failed. A temporary loopback server provided the reviewed SQL and was stopped. The copied query matched the migration, seed and count query before execution.

Supabase warned that RLS was missing. The migration enables it dynamically before commit, so the editor ran the original SQL without automatic edits. The returned row was 10 RLS-enabled public tables, 2 centres, 3 crops, 6 slots and 3 matching Realtime publication entries. The seed uses synthetic data only. The migration and seed commit separately. Do not rerun migration 001 on this project.

The first HTTP preview check used a reserved PowerShell variable. Renaming it allowed the check to complete. [Results](../verification/hosted.txt) include the real HTTP proxy path and a separate FastAPI TestClient run backed by live Supabase. No authenticated transactions or Realtime events were attempted. No public web app was deployed.

[Source](../../docs/supabase.md) · [Local verification](../verification/local.txt) · [Metadata and recovery](../SUMMARY.md)

## Public release

Published application af713a6 from main using Cloudflare Pages direct upload (25 files) and a Render Free Python service. The first HTTP requests to Pages returned 522. Subsequent responses served the expected HTML and the public browser tests passed. Render health returned ok and the centres endpoint returned two results with the Pages origin allowed. Verified the live demo journey and responsive layouts without connecting it to hosted records. Updated Supabase Site URL and root redirect with user approval, retaining both localhost entries.

[Public app](https://kisanq.pages.dev/) · [Demo](https://kisanq.pages.dev/demo/) · [API health](https://kisanq-api.onrender.com/api/v1/health) · [Rebuild and rollback](../../docs/release.md)

This is the first public release. If recovery is necessary before a previous deployment exists, redeploy the tested artifacts or withdraw the affected site, and restore the previous localhost Auth destination if appropriate. No schema changes were made.

## Phase 12 submission

Main at 66c1f40 · M1 · [Exact request and capability record](../exports/phase12.md). The [submission brief](../../docs/submission.md) links the public app, isolated demo, repository, evidence and recording. Public GitHub publication was authorized. Portal submission remains with the owner. Reverting the Phase 12 documentation commit leaves the deployment unchanged.
