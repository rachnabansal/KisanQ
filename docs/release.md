# KisanQ release checklist

## Published build

[Cloudflare Pages](https://kisanq.pages.dev/) serves a direct upload of the contents of frontend/dist built with VITE_API_ORIGIN=https://kisanq-api.onrender.com and the two public Supabase variables. The Render Python web service uses the public main branch, backend root, `uv sync --locked --no-dev` and `uv run --no-sync uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Configure SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY on Render. The Pages origin is explicitly allowed by the API. Rebuild and upload for future changes and verify Render is serving the intended commit. A Git push alone does not publish the Pages build.

Run the read-only production checks from frontend in a fresh PowerShell shell with `$env:REVIEW_LIVE="1"; npm.cmd run test:ui -- --timeout=75000`. Clear REVIEW_LIVE before running the fixture suite. The public checks simulate demo actions in memory only and require no account.

## Build and inspect

Use Node 26 with the checked-in lockfile. Set the root directory to frontend, run npm ci and npm run build, and serve dist at the domain root with directory indexes. Keep the trailing slash on /demo/. Do not serve repository files or expose the Vite development or SQL fixture servers.

The reviewer entry point needs no environment variables. For the full app configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY at build time. Browser environment values are public. Never include a service key, SMS credential, training history or real contact information. The optional same-origin GET /api/v1/centres proxy can route to FastAPI. If unavailable, production uses the active public centre projection through Supabase RLS. Keep any SMS worker separate.

1. Run the checks in AGENTS.md, plus npm run test:ui and npm run test:demo from frontend. Confirm dist includes index.html, demo/index.html and _headers.
2. Open /demo/ in a private window. Book the suggested slot, switch roles and reset. Verify no authentication or hosted API calls. Test reload and a narrow screen. Clear an old service worker if testing a previous deployment.
3. For the connected app, configure the exact production HTTPS origin and root redirect in Supabase. Retain local redirects for development. Use separate authorized test identities to verify confirmation email, farmer-only access, operator centre scope, live queue updates and admin refresh. Never give reviewers real staff credentials.
4. Verify that SMS stays disabled unless provider configuration, consent and delivery tests have been completed. Review the Supabase and API error logs without copying identifiers into evidence. Check centre availability and refresh expired demo slots before judging.
5. Record the public URL, tested SHA, smoke-test results and known limitations. Roll back by restoring the previous verified deployment and rebuilding the same revision with its environment. Phase 10 requires no database rollback.

## Boundaries

The browser demo simulates one future visit and a separate ledger of previous visits. Changing the number of counters compares synthetic predictions with one counter. Actual savings have not been measured. Demo interactions are ephemeral and independent per tab. The local SQL preview exercises real migrations separately. Production requires live integration checks even when browser fixtures pass.
