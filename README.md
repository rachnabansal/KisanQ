# KisanQ

[Queue walkthrough](codex-evidence/stages/05-test.md#phase-6) · [Queue migration notes](docs/supabase.md#queue-setup)

The operator queue desk requires migration 003, which has only been run locally. The admin dashboard remains a preview.

A multilingual farmer procurement app. Centre search is public and requires the configured backend. Farmers with a verified phone and profile can book, reschedule, cancel and print QR tickets against the configured database. Staff dashboards still use sample data. [Sign-in walkthrough](codex-evidence/stages/05-test.md#phase-4) · [Booking walkthrough](codex-evidence/stages/05-test.md#phase-5).

![KisanQ landing page](codex-evidence/verification/ui/home.png)

## Local development

Use Node 26 with npm and uv. The backend pins Python 3.13. Open two PowerShell terminals in the project root.

**API**

```powershell
Set-Location backend
uv sync --locked --group ml
uv run uvicorn app.main:app --reload
```

**Web**

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173 and select Centres to check connectivity. Vite proxies /api to port 8000. API docs are at http://127.0.0.1:8000/docs. Production hosting will need an equivalent /api route.

For the UI tests run `npm.cmd run build` then `npm.cmd run test:ui` in frontend with Chrome installed. The tests provide a local directory fixture.

## Layout

- frontend/src contains React pages grouped by farmer, operator and admin, shared components, hooks, services, translations and the Supabase client.
- backend/app holds FastAPI routes, settings, models, schemas and services. Run `uv run python -m pytest -q` from backend.
- database holds future PostgreSQL migrations and seed data.
- ml holds notebooks, local datasets and trained models. Use `uv run --group ml` from backend for ML scripts.
- docs and tests are reserved for design notes and end-to-end tests.

Run `npm.cmd run build` in frontend to check TypeScript and generate the PWA in dist. The Workbox glob override resolves npm audit findings. Recheck it when upgrading Workbox.

## Configuration

See [Supabase setup](docs/supabase.md) and [Codex evidence](codex-evidence/SUMMARY.md). Browser tests use a separate build with synthetic accounts and queue events. Notifications, procurement and payment workflows are pending.
