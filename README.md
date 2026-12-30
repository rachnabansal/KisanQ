# KisanQ

## Notifications

Open **Farmer → Notifications** to filter updates, mark them read or set an SMS preference. The [local demo](#try-phase-7-locally-without-an-sms-account) uses fictional records and never sends a text. [Screenshot gallery](codex-evidence/stages/05-test.md#phase-8) · [Worker configuration](docs/supabase.md#notifications)

The original Supabase project now has migrations 001–005. In-app updates are created by database events. External SMS and scheduled reminders need a separately configured backend worker. SMS sign-in is configured independently.

## Try Phase 7 locally without an SMS account

Use Node 26 and npm from the repository root. The separate validation server runs all four migrations on disposable in-memory PostgreSQL and seeds fictional visits. It has no Supabase credentials, sends no messages and cannot transfer money.

```powershell
npm.cmd ci --prefix database
npm.cmd ci --prefix frontend
npm.cmd run demo --prefix frontend
```

Open [the demo](http://127.0.0.1:5174/demo/) using the exact loopback address. As Operator select KQ-0021, measure 448 kg, accept 440.50 kg and set a sample rate of ₹25.25/kg. Confirm the ₹11,122.63 approval. Mark processing, then record a fictional external payment reference. Switch to Farmer to print the receipt or Admin to filter by centre. Use Unfit and a reason on KQ-0023 to test rejection. Restart the demo to reset the records. Never expose this development server publicly.

[Phase 7 screenshots](codex-evidence/stages/05-test.md#phase-7) · [Database notes](docs/supabase.md#procurement-and-payments)

[Queue walkthrough](codex-evidence/stages/05-test.md#phase-6) · [Queue migration notes](docs/supabase.md#queue-setup)

The operator queue desk requires migration 003. The admin overview still uses sample data.

A multilingual farmer procurement app. Centre search is public and requires the configured backend. Farmers with a verified phone and profile can book, reschedule, cancel and print QR tickets against the configured database. [Sign-in walkthrough](codex-evidence/stages/05-test.md#phase-4) · [Booking walkthrough](codex-evidence/stages/05-test.md#phase-5).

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

See [Supabase setup](docs/supabase.md) and [Codex evidence](codex-evidence/SUMMARY.md). Browser tests use a separate build with synthetic accounts and queue events. Run `npm.cmd run test:demo` in frontend for the procurement and inbox workflows.
