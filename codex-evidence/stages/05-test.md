# 5. Test

Scope on main at 762d82d5cada75ef42f3bda0c97897d604d1db16 · M1 · [Session](../exports/session.md)

Verify access and builds. Use disposable PostgreSQL and HTTP mocks.

## User prompt 3

```text
Let's proceed with Phase 2 – Database design and Supabase integration. Let me know what is needed from my end.
```

## Decisions and verification

Checked duplicate and full slots, farmer isolation, operator scope, role escalation and simulated API failures. Real concurrency and hosted sessions remain unverified.

[Source](../../database/schema.test.mjs) · [Local verification](../verification/local.txt) · [Metadata and recovery](../SUMMARY.md)

## Phase 4

Branch main · afabce7871b3634d479ac72a1943c4199289a809 · Codex, GPT-6 family. Exact model ID and effort setting unavailable. No model change recorded.

> Let's proceed with Phase 4 – Authentication and Farmer Registration as recommended. Let me know what is needed from my end for OTP integration. Update the Codex evidence pack with screenshots as well.

Following AGENTS.md, ran the database and API checks, frontend build and two Chrome workflows. Used the screenshot capture skill with Playwright. The hosted settings check showed registration open and phone authentication disabled. No SMS sent or hosted test user created. Browser tests use a separate build targeting a dummy host and intercept requests. The first test fixture used a URL method as a value. Calling it fixed both tests. [Results](../verification/phase4-checks.txt).

The app uses the existing Supabase profile policies. Self-registration omits role and centre. Staff login disables user creation. Browser routing supplements database permissions. The tests exercised an invalid code, profile creation and editing, reload, denied access to both staff routes and logout. Verify live SMS and persisted profiles separately after [provider setup](../../docs/supabase.md). No database migration. To withdraw the UI, revert the Phase 4 code and rebuild. The previous workspaces were public previews.

### Mobile login · 390 px
The farmer form accepts an Indian mobile number and offers sign-in or registration.
![Mobile sign-in](../verification/phase4/auth-login.png)

### Code entry · 390 px
The test number is masked. Resend is temporarily disabled and no code is shown.
![Code entry](../verification/phase4/auth-verify.png)

### Registration · 390 px
The synthetic farmer enters a name and village. There is no role selector.
![Registration](../verification/phase4/auth-register.png)

### Restored session · 1280 px
The edited sample village persists after reload in the fixture. The dashboard marks queue and payment data as illustrative.
![Profile after reload](../verification/phase4/auth-profile.png)

## Phase 5

Main at 96205b01b38981467cd132082a600d129694bc1e. Codex, GPT-6 family. Exact model ID and effort unavailable. No model change observed.

> Yes, publish Phase 4 to GitHub. Let's proceed with Phase 5 – Smart Slot Booking and Digital Token Generation while I configure SMS. Update the Codex evidence pack with screenshots as well.

The user approved hosted functions, synthetic scheduling and Phase 5 publication. Followed AGENTS.md, used computer-use for the signed-in SQL editor and the screenshot capture skill with isolated Chrome fixtures. Hosted SQL returned 84 demo slots, 1,680 places, seven days and false for anonymous my_tickets execution. The SQL selection was compared with the local source before execution.

Ranking uses remaining capacity as a share of total capacity, then earlier start time. It does not predict delays. Embedded PostgreSQL checked privacy, cancellation, duplicate booking, successful replacement and preservation of the original when the target was full. A stale conflict warning found during screenshot review was fixed and covered by a new assertion. [Verification output](../verification/phase5-checks.txt).

The screenshots use fictional records and dates. Hosted SMS, authenticated production bookings, parallel load and operator scanning were not tested. For rollback revert the UI to e9f41da, keeping additive functions and booking records intact. Review dependencies before withdrawing RPC access.

### Slot choice · 1280 px
The afternoon has 17 spaces left compared with three in the morning. The full window is disabled.

![Availability](../verification/phase5/slots.png)

### Confirmation · 390 px
The farmer reviews the centre, quantity, date and local time before the write.

![Review visit](../verification/phase5/review.png)

### Ticket · 390 px
The simulated token contains a synthetic booking identifier. Print and PDF use the browser print dialog.

![QR ticket](../verification/phase5/ticket.png)

### Change or cancel · 390 px
The replacement has a new token and earlier time. Cancellation needs a second confirmation.

![Cancellation prompt](../verification/phase5/cancel.png)

## Phase 6

Tested main at bf096c66e5bd70ebfcf920f2c7a845955b7409e4. Codex, GPT-6 family. Exact model ID and effort setting unavailable. No switch recorded.

> Let's proceed with Phase 6 – Real-Time Queue Management as recommended while I configure SMS. Update the Codex evidence pack with screenshots as well and publish the changes to GitHub.

The user explicitly kept the migration local. Followed AGENTS.md and the screenshot capture skill. No SMS, live camera, hosted database write or external farmer record was used. Revert the Phase 6 UI to 63490a8 for the previous demo. No hosted rollback is needed.

Embedded PostgreSQL tests covered centre isolation, private position results, duplicate scans, day restrictions, counter conflicts, FIFO dispatch, missed-token re-entry and service completion. The QR test initially supplied a static canvas and timed out. Repeated synthetic camera frames let jsQR decode the rendered ticket. Playwright simulated the Supabase WebSocket and RPCs, including a missing migration. The farmer and operator sequences are separate illustrative states. No hosted delivery or parallel load test is claimed.

[Checks](../verification/phase6-checks.txt) · [Operational assumptions](../../docs/supabase.md#queue-setup). To reproduce the screenshots after installing dependencies in frontend, set the PowerShell QUEUE environment variable to a local output directory and run npm.cmd run test:ui.

### Farmer waiting · 390 px
Two waiting ahead and one occupied counter produce a 15-minute estimate under the five-minute baseline.

![Farmer waiting](../verification/phase6/waiting.png)

### Farmer called · 390 px
An intercepted WebSocket event triggers a fresh position lookup and a direction to counter 1.

![Farmer called](../verification/phase6/called.png)

### Operator check-in · 390 px
The scanned token joins at the back. A second counter is available.

![Mobile desk](../verification/phase6/mobile.png)

### Dispatch · 1280 px
Counter 2 calls the first waiting token. Operators can start service, mark a missed call or restore a missed token to the queue.

![Desktop desk](../verification/phase6/desk.png)

## Phase 7

Main · f84da109601778f721edbf9c37ec094bcca03e27. Codex, GPT-6 family. Exact model ID and effort not exposed. No switch observed.

> Let's proceed with Phase 7 – Procurement and Payment Tracking as recommended. Keep the database migrations local for now. Update the Codex evidence pack with screenshots as well and publish the changes to GitHub. Can you keep running the local server for me to validate

Used AGENTS.md, the capture screenshot skill and Playwright. The user requested local migrations, so the role selector exists in a separate loopback preview with simulated identities. Its SQL runs in memory. The regular app uses authenticated Supabase calls. No hosted migration, live Auth verification or bank transfer was attempted. Restarting the preview restores the fixtures. The previous app revision is 6078eb2.

[Verification output](../verification/phase7-checks.txt) covers two database tests, two API tests, the production build, four existing browser flows and a separate preview workflow. SQL tests cover unauthorized access, invalid weights, final decisions, payment retries and duplicate references. During screenshot review, the selected ticket scrolled out of view after resizing to mobile. Added selection tracking and a browser assertion. Print CSS was tested using emulated print media. No physical printer was used.

### Inspection · 1280 px
The Mandya operator reviews measured and accepted weights separately. PostgreSQL rounds 440.50 kg at ₹25.25/kg to ₹11,122.63.

![Inspection](../verification/phase7/inspection.png)

### Recording an external payment · 1280 px
A synthetic reference is entered for confirmation. The payment stays in processing until the user confirms.

![Payment](../verification/phase7/payment.png)

### Farmer receipt · 390 px
The same sample purchase appears in the farmer history with its recorded status and printable receipt.

![Receipt](../verification/phase7/receipt.png)

### Admin report · 1280 px
The approval filter shows four purchases spanning two centres, with outstanding and paid totals.

![Report](../verification/phase7/report.png)

## Phase 8

Main · 905eb874abfc4c5237ffe067c37666793e7b8edc · Codex, GPT-6 family. Exact model ID and effort settings were unavailable. No model change observed.

> Let's proceed with Phase 8 – SMS and Notifications. publish migrations to supabase. Update the Codex evidence pack with screenshots, publish the changes to GitHub . Stop the local preview for me

Followed AGENTS.md. Used the computer-use skill for the signed-in dashboard and the screenshot capture skill with Playwright. The user asked for a cost comparison. SMS sending remained off. The first server stop request also targeted the regular app and API. Automatic approval review rejected it. The narrower action stopped only the requested preview. Temporary SQL and browser test servers were also closed.

### Release observations

The hosted preflight found the booking function and confirmed all three later migrations were pending. The SQL editor flagged the private outbox. Explicit RLS was added to the outbox before execution and synchronized to the versioned SQL. Migrations 003, 004 and 005 ran within one transaction. The results showed 11 public tables with RLS, 2 matching Realtime entries (queue_state and notifications), 11 expected functions, no authenticated execution of claim_sms and zero queued SMS rows.

Read-only checks returned 200 for the public directory and 401 for anonymous reads of queue_state, notifications, procurements, payments, queue_board, inbox_snapshot and procurement_report. Phone authentication was disabled at verification. No provider worker or production schedule ran. No hosted user session, handset delivery or push notification was tested.

[Local verification](../verification/phase8-checks.txt) covers three PostgreSQL tests, five Python tests including mocked Twilio and MSG91 requests, four UI workflows, two local demo workflows and the production build. The local test doubles do not send traffic to carriers. [Operational recovery](../../docs/supabase.md#notifications) covers stopping dispatch and reconciling submissions. Reverting frontend code alone will not undo the hosted schema.

### Farmer inbox · desktop

The inbox panel shows fictional procurement and payment updates with SMS off by default.

![Desktop inbox](../verification/phase8/inbox.png)

### Unread alerts · mobile

The opt-in switch is stored in the test database. The simulation caption distinguishes it from a carrier delivery.

![Mobile unread alerts](../verification/phase8/mobile.png)

### Read state · mobile

Marking all updates read clears the unread filter results. The browser test also checks persistence after reload.

![Cleared unread list](../verification/phase8/read.png)

## Phase 9

Tested main revision 3d7607041bb4fdcafa377ae7061c24ba7fa17937. Codex, GPT-6 family. Exact model ID and reasoning effort setting unavailable. No observed effort change.

> Let's proceed with Phase 9 – AI and Machine Learning as recommended. Use synthetic historical data to train and evaluate the models. Update the Codex evidence pack with screenshots and evaluation metrics, and publish the changes to GitHub.

> Can you add alongwith Phone one more authentication provider like Email

### Decisions and evaluation

Followed AGENTS.md, README and Supabase notes. Used the local CLI, locked scikit-learn group and screenshot skill with Playwright. No subagents or cloud training. Small Ridge models run in the browser from exported coefficients. No farmer data enters training. The assistant matches character trigrams against labeled examples locally and returns curated guidance. It cannot read account status.

From backend run `uv run --locked --group ml python ../ml/train.py`. Seed 1837 generates 180 days. Fit on Jan 1 through May 24, 2025 and evaluate once per example on May 25 through June 29. The ignored synthetic history is reproducible. The [metrics file](../verification/phase9/metrics.json) includes RMSE, R² and 90th percentile errors. Load errors there are fractions. Wait metrics precede display rounding.

| Test | Training / held out | Prior rule | Model |
| --- | --- | --- | --- |
| Wait MAE in minutes | 11,520 / 2,880 | 11.41 | 5.75 |
| Arrival share MAE in percentage points | 1,728 / 432 | 11.89 | 6.89 |
| Least loaded or tied among eligible pairs | 212 test pairs | 85.38% | 88.21% |

The queue simulator assigns visits to the next available counter with random service durations and daily pace. The five-minute baseline differs from the simulated average service time, which favors learning that difference. The model uses queue depth, counter count and baseline. Above 30 ahead or five counters the app keeps the rule alone. Slot simulation varies booking lead, demand, capacity, time of day, weekends and attendance. Only snapshot fill, lead and calendar features enter the model. Same-day centre and crop pairs exclude full options. Earlier wins ties. Outside 0–7 days or 15–25 capacity the booking view uses booked share. Admin staffing advice uses an illustrative 80% threshold. No automated dispatch. Validate with real centre outcomes before operational reliance.

Six help intents matched all 18 held-out questions in English, Hindi and Kannada. Three unrelated prompts correctly fell back. These short variants overlap training vocabulary and do not establish general language accuracy.

### Verification and review

The first build exposed a shadowed forecast import. The first browser run required a JSON import attribute. Fixed both and mocked centre discovery in the email fixture. [Final output](../verification/phase9/checks.txt) covers database npm.cmd test (3), backend uv run python -m pytest -q (5), frontend npm.cmd run build, test:ui (6) and test:demo (2). Includes centre isolation, role checks, signup confirmation prompt and password session refresh. Set AI_CAPTURE to ../codex-evidence/verification/phase9 in frontend before test:ui to refresh captures.

Reviewed synthetic browser fixtures at the tested revision.

![Blank email form alongside Phone](../verification/phase9/email.png)
![Local payment guidance without account lookup](../verification/phase9/assistant.png)
![Queue model alongside the five-minute rule](../verification/phase9/wait.png)
![Lower predicted occupancy recommended and full slot excluded](../verification/phase9/slots.png)
![Admin outlook sorted by predicted arrivals as a share of capacity](../verification/phase9/forecast.png)

Hosted settings indicated email enabled with confirmation required. No real signup, delivery, redirect, SMS or deployment test. No schema or hosted writes. User action for production is to verify redirect URLs and mailbox delivery. Separate identities retain separate histories. Roll back by reverting 3d76070 to restore 782c456 application behaviour.

## Role scenario

Local revision ba60075. Request “I have updated the Site URL and Redirect URLs in Supabase. Can you add sample data for me to validate all the AI features and let me know how to log in as Admin and Operator?”

Codex, exact effort unavailable. SQL editor confirmed 12 additional demo slots with conflicts skipped and no staff profiles. No staff accounts created. Local simulation only for congestion and counter changes. [Scenario test](../../frontend/demo-tests/ai.spec.ts) checked the predicted change from 43 to 21 minutes, afternoon recommendation, payment help and admin staffing advice. Scoped the receipt test to ledger articles after new slot cards caused a selector collision. Database 3, backend 5, UI 6 and demo 3 passed. Frontend build passed. No hosted staff sign-in tested.

## Signup retry

d2bbfb5 · Hosted Auth reported HTTP 429. The initial simulated rejection lacked the SDK error code, so the localized handler also recognizes the email limit message. Six browser tests passed including a mocked retry. Build passed. Database and backend checks passed during diagnosis. Live delivery remains unverified.

## Phase 10

> Let's proceed with Phase 10 – Production readiness, enhanced Admin analytics and interactive reviewer demo as recommended. Update the Codex evidence pack with screenshots and publish the changes to GitHub.

> Also deploy Cloudflare Pages and the Render API

> Yes, update Supabase redirects

Deployed application revision af713a6359402b375ffd8da80621097b5041374b. The companion evidence commit includes the live Playwright configuration. Used AGENTS.md, local shell, browser automation and screenshot capture guidance. No subagents. Codex GPT-6 family, exact ID and effort unavailable. The user supplied signed-in sessions and approved deployment and Auth changes. No addresses, dashboard exports or credentials are included.

The old SQL fixture server was local only. A second static entry provides disposable browser records and reuses the display components. The home page can retrieve the public directory through Supabase when the API is unavailable. Kept the independent SQL fixture and database tests for access checks. Static role switching does not validate hosted authorization.

[Local results](../verification/phase10/checks.txt) cover npm.cmd test in database (3), uv run python -m pytest -q in backend (6), frontend production build, test:ui (8) and test:demo (3). First visual review found clipped centre options. Restored native select sizing and reran narrow-width checks. The initial archive scan matched a literal SDK prefix. Checked the context and scanned for populated secret keys before publishing. [Live results](../verification/phase10/live.txt) cover demo isolation, reset and the public API from the real Pages origin.

Reviewed public screenshots from the production Playwright journey. These use the same fictional example throughout.

![Farmer chooses between three windows with one sold out](../verification/phase10/farmer.png)
![Second counter changes the model estimate from 43 to 21 minutes](../verification/phase10/operator.png)
![After booking, 58 of 80 places are booked and two windows exceed the forecast threshold](../verification/phase10/admin.png)
![Mandya filter on a 390 pixel screen shows 45 of 60 booked](../verification/phase10/mobile.png)

The forecast difference is simulated. Receipt actions use separate historical visits. No real payment, SMS, email confirmation, authenticated multi-session queue or staff sign-in was exercised on the public release.

## Phase 12 submission

Main at 66c1f40 · M1 · [Exact request and capability record](../exports/phase12.md). Repeated the required database, backend and frontend checks, both fixture suites and the public browser checks. [Results](../verification/phase12/checks.txt) include 20 local tests and two live checks. No live sign-in was required.
