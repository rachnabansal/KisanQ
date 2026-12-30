# KisanQ

A farmer can book a delivery window, see a queue estimate after check-in and follow the inspection and payment record. Operators dispatch by arrival order. Administrators can see where expected arrivals may require more staffing.

**[Try the live reviewer demo](https://kisanq.pages.dev/demo/)** · [Open KisanQ](https://kisanq.pages.dev/) · [API health](https://kisanq-api.onrender.com/api/v1/health) · [Review the evidence](codex-evidence/SUMMARY.md)

[Watch the captioned demo](https://raw.githubusercontent.com/rachnabansal/KisanQ/main/docs/KisanQ.webm) · [Transcript](docs/walkthrough.md) · [Submission brief](docs/submission.md) · [System and database diagrams](docs/architecture.md)

![Reviewer booking and queue simulation](codex-evidence/verification/phase10/farmer.png)

## Try the interactive reviewer demo

No account, API, database or SMS setup is needed for the demo. From the repository root run the following with Node 26.

```powershell
npm.cmd ci --prefix frontend
npm.cmd run build --prefix frontend
npm.cmd run preview --prefix frontend -- --host 127.0.0.1 --port 4173
```

Open [the reviewer demo](http://127.0.0.1:4173/demo/) or use **Try interactive demo** on the homepage. All data is fictional and resets on reload.

1. As Farmer, choose **Book 14:00** for the Mandya Paddy example. Try a payment question in the assistant.
2. As Operator, set two counters. Compare the wait forecast, serve six people and call KQ-0027. Switch back to Farmer for the counter assignment.
3. Inspect a separate completed visit, KQ-0021, using fictional weights and rates. See the decision in the farmer inbox. No transfer or text is sent.
4. As Admin, compare booked capacity and predicted arrivals, then filter to Mandya. **Reset demo** restores the starting data.

[Release checklist](docs/release.md) · [Evidence pack](codex-evidence/SUMMARY.md)

## Notifications

Open **Farmer → Notifications** to filter updates, mark them read or set an SMS preference. The [local demo](#try-phase-7-locally-without-an-sms-account) uses fictional records and never sends a text. [Screenshot gallery](codex-evidence/stages/05-test.md#phase-8) · [Worker configuration](docs/supabase.md#notifications)

The original Supabase project now has migrations 001–005. In-app updates are created by database events. External SMS and scheduled reminders need a separately configured backend worker. SMS sign-in is configured independently.

## Try Phase 7 locally without an SMS account

Use Node 26 and npm from the repository root. The separate validation server runs all five migrations on disposable in-memory PostgreSQL and seeds fictional visits. It has no Supabase credentials, sends no messages and cannot transfer money.

```powershell
npm.cmd ci --prefix database
npm.cmd ci --prefix frontend
npm.cmd run demo --prefix frontend
```

Open [the demo](http://127.0.0.1:5174/demo/) using the exact loopback address. As Operator select KQ-0021, measure 448 kg, accept 440.50 kg and set a sample rate of ₹25.25/kg. Confirm the ₹11,122.63 approval. Mark processing, then record a fictional external payment reference. Switch to Farmer to print the receipt or Admin to filter by centre. Use Unfit and a reason on KQ-0023 to test rejection. Restart the demo to reset the records. Never expose this development server publicly.

[Phase 7 screenshots](codex-evidence/stages/05-test.md#phase-7) · [Database notes](docs/supabase.md#procurement-and-payments)

[Queue walkthrough](codex-evidence/stages/05-test.md#phase-6) · [Queue migration notes](docs/supabase.md#queue-setup)

The operator queue desk requires migration 003. The admin forecast reads upcoming slot counts through migration 002.

## Email and phone access

In Farmer choose Email → Register with email, use at least eight characters, confirm the inbox link, then return to Farmer and sign in to complete the profile. Enable Email in Supabase Auth with confirmations and allow the exact app root URL in redirect settings for each environment. Check delivery with a test mailbox before launch. Staff need preassigned profiles. Phone OTP remains available when SMS is configured. A separate email signup has its own identity and history. SMS requires a verified phone.

## Local predictions

Run `uv run --locked --group ml python ../ml/train.py` from backend to regenerate the synthetic history, coefficients and [metrics](codex-evidence/verification/phase9/metrics.json). Rebuild the frontend after training. Run `npm.cmd run test:ui` from frontend to exercise forecasts, multilingual help and email using isolated fixtures. See the [evaluation](codex-evidence/stages/05-test.md#phase-9) for assumptions. Predictions are experimental. No centre outcomes were used.

A multilingual farmer procurement app. Centre search is public and requires the configured backend. Farmers with a verified phone or email and a completed profile can book, reschedule, cancel and print QR tickets against the configured database. [Sign-in walkthrough](codex-evidence/stages/05-test.md#phase-4) · [Booking walkthrough](codex-evidence/stages/05-test.md#phase-5).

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

Open http://localhost:5173 and select Centres to check connectivity. Vite proxies /api to port 8000. API docs are at http://127.0.0.1:8000/docs. The published frontend uses a separate Render API origin with a public directory fallback.

For the UI tests run `npm.cmd run build` then `npm.cmd run test:ui` in frontend with Chrome installed. The tests provide a local directory fixture.

## Layout

- frontend/src contains React pages grouped by farmer, operator and admin, shared components, hooks, services, translations and the Supabase client.
- backend/app holds FastAPI routes, settings, models, schemas and services. Run `uv run python -m pytest -q` from backend.
- database holds PostgreSQL migrations, test fixtures and seed data.
- ml contains the training script. Generated browser weights are in frontend/src/ml. Use `uv run --group ml` from backend for ML scripts.
- docs contains the reviewer guide, design and release notes. Browser tests live in frontend/e2e and frontend/demo-tests.

Run `npm.cmd run build` in frontend to check TypeScript and generate the PWA in dist. The Workbox glob override resolves npm audit findings. Recheck it when upgrading Workbox.

## Configuration

See [Supabase setup](docs/supabase.md) and [Codex evidence](codex-evidence/SUMMARY.md). Browser tests use a separate build with synthetic accounts and queue events. Run `npm.cmd run test:demo` in frontend for the procurement and inbox workflows.
