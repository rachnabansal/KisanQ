# KisanQ evidence manifest

**[Try the demo](https://kisanq.pages.dev/demo/) · [Video](../docs/KisanQ.webm) · [Submission brief](../docs/submission.md) · [Public app](https://kisanq.pages.dev/) · [Commit history](https://github.com/rachnabansal/KisanQ/commits/main/)**

## Phase 14 · Final live walkthrough

Cloudflare Pages serves [c4b5aeb](https://github.com/rachnabansal/KisanQ/commit/c4b5aeb) at [kisanq.pages.dev](https://kisanq.pages.dev/). Both public browser checks passed after an initial Render 502. See the [release log and limitations](stages/07-ship.md#phase-14) and the [walkthrough test](../frontend/e2e/reviewer.spec.ts).

[Farmer · 43 minutes](verification/phase14/farmer.png) · [Operator · 21 minutes](verification/phase14/operator.png) · [Admin · all centres](verification/phase14/admin.png) · [Mobile · Mandya](verification/phase14/mobile.png). All screenshots use fictional data and simulated forecasts.

## Phase 13 · Judging readiness

Start with the [farmer's problem](../README.md), then follow the [independent review and retest](stages/06-review.md#phase-13). The [Phase 13 record](exports/phase13.md) maps the five criteria to decisions, code and test evidence. The [workflow](../.github/workflows/validate.yml) runs on pushes and pull requests. [GitHub Actions results](https://github.com/rachnabansal/KisanQ/actions/workflows/validate.yml)

The Phase 12 recording predates the Phase 13 fixes. Phase 14 deployed those fixes. No hosted farmer accounts or payment services were used to validate the changes.

## Phase 12 · Judge's guide

The weights come from the supplied rubric. The deployed app is [af713a6](https://github.com/rachnabansal/KisanQ/commit/af713a6). Phase 12 repeated the checks on [66c1f40](https://github.com/rachnabansal/KisanQ/commit/66c1f40), which added release evidence and live tests. This submission changes only documentation, media and offline verification.

| Criterion | Weight | What to inspect |
| --- | ---: | --- |
| Lifecycle coverage and depth | 30 | Follow the [eight stages](#lifecycle-trace) from the initial brief through the public release and repeatable checks. |
| Codex capability use and fit | 25 | [Repository instructions](../AGENTS.md), [session](exports/phase12.md), [SQL access tests](../database/schema.test.mjs), [browser automation](../frontend/e2e/reviewer.spec.ts) and [recording review](verification/phase12/media.md). The owner controlled sign-ins and approvals. |
| Model and reasoning-effort discipline | 20 | [Observed settings](#observed-settings) and [stage logs](stages). The app's [training](../ml/train.py) and [evaluation](verification/phase9/metrics.json) are distinct from Codex model use. |
| Working result and engineering craft | 15 | [Final checks](verification/phase12/checks.txt), [access boundaries](../database/procurement.test.mjs), [deployment and rollback](../docs/release.md), [mobile evidence](verification/phase10/mobile.png) and [diagrams](../docs/architecture.md). |
| Problem worth solving and originality | 10 | Compare [slot choice](verification/phase10/farmer.png), [staffing simulation](verification/phase10/operator.png) and [centre workload](verification/phase10/admin.png). [Pilot measures](../docs/architecture.md#what-a-centre-pilot-should-measure) identify outcomes that need field testing. |

## Lifecycle trace

Phase 12 has one [exact request](exports/phase12.md#exact-request). Earlier prompts and artifacts are indexed below by release.

| Stage | Goal and prompt intent | Model / effort | Decision and evidence |
| --- | --- | --- | --- |
| [Understand](stages/01-understand.md) | Reduce waiting and uncertainty | M1 | Separate appointment planning from arrival order in the [brief](../docs/submission.md). |
| [Plan](stages/02-plan.md) | Choose a stack and access model | M1 | [Diagrams](../docs/architecture.md) show identity, data ownership and the independent demo. |
| [Build](stages/03-build.md) | Implement bookings, dispatch, inspection and payments | M1 | [Database migrations](../database/migrations), [app](../frontend/src) and [demo](../frontend/demo) separate hosted workflows from fictional data. |
| [Debug](stages/04-debug.md) | Diagnose signup, layout and launch errors | M1 | [Throttling retry](stages/05-test.md#signup-retry) and [release verification](stages/07-ship.md#public-release) document failures and retests. |
| [Test](stages/05-test.md) | Check access, role flows and public links | M1 | [20 local tests and two public checks](verification/phase12/checks.txt). |
| [Review](stages/06-review.md) | Protect accounts and inspect the walkthrough | M1 | [Transcript](../docs/walkthrough.md) and [media review](verification/phase12/media.md). |
| [Ship](stages/07-ship.md) | Publish an accessible challenge entry | M1 | [Live reviewer path](https://kisanq.pages.dev/demo/) and [recovery instructions](../docs/release.md). |
| [Automate](stages/08-automate.md) | Make checks repeatable | M1 | [Offline checker](../scripts/check_submission.py), [report](verification/phase12/pack.txt) and [browser checks](../frontend/e2e/reviewer.spec.ts). |

## Observed settings

For the historical entries through Phase 12, M1 means Codex, GPT-6 family. Exact per-turn model ID and reasoning effort were unavailable. No model or effort changes were observed, so there are no recorded escalation decisions. No subagents or Codex cloud sessions are claimed for those phases. Phase 13 documents its separate review below.

Used deterministic SQL tests for capacity, centre isolation and finality. Used browser checks for role transitions, reload and mobile layout. Chose local predictions to avoid sending farmer questions or queue details to an external model. Reported model accuracy applies to simulations. The account-free reviewer path cannot establish hosted authentication behaviour.

---

## Phase 10 and hosting · main · af713a6

[Live reviewer demo](https://kisanq.pages.dev/demo/) · [Application](https://kisanq.pages.dev/) · [API health](https://kisanq-api.onrender.com/api/v1/health) · [Release checklist](../docs/release.md)

| Stage | Scope and decision | Evidence |
| --- | --- | --- |
| Understand | Remove account and backend prerequisites for judges | [Prompt record](stages/05-test.md#phase-10) |
| Plan | Separate ephemeral records from the connected app | [Boundaries](../docs/release.md#boundaries) |
| Build | Share forecast logic across both entries | [Dashboard](../frontend/src/Outlook.tsx) and [simulation](../frontend/demo/Scenario.tsx) |
| Debug | Correct clipped selector and verify recovery from initial 522 | [Notes](stages/05-test.md#phase-10) |
| Test | 20 local tests and production build | [Checks](verification/phase10/checks.txt) |
| Review | Four public demo screenshots with synthetic records | [Farmer](verification/phase10/farmer.png) · [Operator](verification/phase10/operator.png) · [Admin](verification/phase10/admin.png) · [Mobile](verification/phase10/mobile.png) |
| Ship | Pages direct upload and Render Free | [Release log](stages/07-ship.md#public-release) |
| Automate | Repeatable live checks | [Script](../frontend/e2e/reviewer.spec.ts) · [Output](verification/phase10/live.txt) |

Codex, GPT-6 family. Exact runtime ID and effort were unavailable. No effort change was observed. The two earlier local-only follow-ups below were included in this publication.

## Phase 9 · Forecasts and email access · main · 3d76070

[Stage log and five reviewed screenshots](stages/05-test.md#phase-9) · [Synthetic evaluation](verification/phase9/metrics.json) · [Test and build output](verification/phase9/checks.txt) · [Training](../ml/train.py) · [Browser inference](../frontend/src/ml) · [Email and language tests](../frontend/e2e/phase9.spec.ts)

Codex integrated email alongside phone and tested local forecasts against the booking and queue rules. Mean absolute errors on synthetic holdouts were 5.75 minutes and 6.89 percentage points. Real-world performance and inbox delivery remain unverified.

## Phase 8 · Notifications and hosted rollout · main · 905eb87

[Three reviewed screenshots and rollout observations](stages/05-test.md#phase-8) · [Test log](verification/phase8-checks.txt) · [Inbox and consent tests](../database/notifications.test.mjs) · [Provider tests](../backend/tests/test_notifications.py) · [Worker guide](../docs/supabase.md#notifications)

Stages 3–8 include private event alerts, consent, provider isolation, hosted permission checks, release and repeatable browser tests. Migrations 003–005 were published together. The earlier local-only notes below describe the state at those earlier commits. SMS delivery, authenticated hosted Realtime and scheduled production reminders were not exercised.

## Phase 7 · Procurement and payment tracking · main · f84da10

[Inspection, payment, receipt and report gallery](stages/05-test.md#phase-7) · [Checks](verification/phase7-checks.txt) · [SQL](../database/migrations/004_procurement.sql) · [Local demo](../README.md#try-phase-7-locally-without-an-sms-account) · [End-to-end test](../frontend/demo-tests/procurement.spec.ts)

Stages 3–8 cover authority checks, weight and INR calculations, print layout, reconciliation, mobile review and automated tests. The isolated demo uses local PostgreSQL and simulated identities. No hosted writes or financial transfers.

## Phase 6 · Queue desk and farmer updates · main · bf096c6

[Four captioned screenshots](stages/05-test.md#phase-6) · [Verification output](verification/phase6-checks.txt) · [SQL](../database/migrations/003_queue.sql) · [Browser workflow](../frontend/e2e/queue.spec.ts)

Stages 3–8 cover queue transitions, scanning, privacy, simulated push delivery and publication. The migration is versioned in Git and has not been applied to hosted Supabase. The screenshots use local fixtures.

## Phase 5 · Smart booking and digital tokens · main · 96205b0

[Screenshot gallery and scope](stages/05-test.md#phase-5) · [Checks](verification/phase5-checks.txt) · [Migration](../database/migrations/002_visits.sql) · [Browser scenario](../frontend/e2e/visits.spec.ts)

Stages 3–8 cover capacity ranking, transactional moves, screenshot review, the hosted schedule and automated regression checks. Phase 4 was published at e9f41da. Authentication and booking in browser screenshots are simulated.

## Phase 4 · Phone authentication and registration · main · afabce7

[Four captioned screenshots and test scope](stages/05-test.md#phase-4) · [Checks](verification/phase4-checks.txt) · [Browser test](../frontend/e2e/account.spec.ts) · [Setup](../docs/supabase.md#phone-sign-in)

Stages 3–6 and 8 cover implementation, debugging, role restrictions and repeatable Auth fixtures. Hosted phone login was disabled at inspection. These images show simulated sessions. Live delivery and hosted profile writes remain pending.

## Phase 3 · UI and navigation · main · 572b8be

[Annotated screenshot gallery](stages/03-build.md#phase-3) · [Test output](verification/ui-checks.txt) · [Playwright workflow](../frontend/e2e/navigation.spec.ts)

Stages 3–6 and 8 cover six routes, three UI languages and five widths. Captures use synthetic data. No public app hosting is implied by GitHub publication.

## Hosted milestone · main · fb0103ab8d48c90a7a745ebac5b8be6e5bdd5446

| Challenge criterion | Weight | Evidence and limits |
|---|---:|---|
| Lifecycle coverage and depth | 30 | Eight baseline logs below and [hosted migration](stages/07-ship.md). The app is still a development preview. |
| Codex capability use and fit | 25 | [Repo instructions](../AGENTS.md), dashboard via computer-use, SQL checks and [automated smoke test](../backend/verify_live.py). The user provisioned Supabase and set local environment values. |
| Model and reasoning-effort discipline | 20 | Codex, GPT-6 family. Exact model ID and effort were unavailable. No switch observed. Deterministic tests checked permissions and data instead of relying on generated claims. |
| Working result and engineering craft | 15 | [Hosted and local output](verification/hosted.txt), stages 5–8. Vite preview reached FastAPI and live Supabase. [Run locally](../README.md). |
| Problem worth solving and originality | 10 | Capacity checks and queue timestamps support the goal of reducing time spent waiting at procurement centres. No measured impact yet. |

The following baseline records describe the earlier local run.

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

## Historical checklist at the original baseline

- [x] Check local revision, ignored environment files, evidence links and logs.
- [x] Review and caption five desktop and mobile screenshots.
- [x] Connect hosted Supabase, seed demo data and verify public reads and anonymous denials.
- [ ] Verify authenticated sessions, Realtime event delivery and concurrent bookings.
- [x] The subsequent [public release](stages/07-ship.md#public-release) is available on Cloudflare Pages.

For local recovery use a fresh checkout of the tested baseline. See [hosted recovery](../docs/supabase.md).

[Local AI validation scenario](stages/05-test.md#role-scenario) · ba60075 · initially local, published with Phase 10

[Email throttling and retry](stages/05-test.md#signup-retry) · d2bbfb5 · initially local, published with Phase 10

[Pre-submission review](stages/06-review.md#pre-submission-review) of 40ef3e6 includes fresh local checks and thread-level model metadata.
