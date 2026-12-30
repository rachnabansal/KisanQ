# KisanQ development database

## Notifications

Migrations 001–005 have been applied to the original project. On a fresh database apply the numbered files in order. [005_notifications.sql](../database/migrations/005_notifications.sql) creates alerts for new booking, queue, procurement and payment events. It does not backfill past activity. The inbox displays up to 100 recent alerts with Realtime refresh, a 30-second fallback and a manual refresh. Headings and controls use the selected language. Most event descriptions are English. No browser push permission is required.

The farmer SMS switch records consent. It defaults to off. An opt-out skips waiting messages. Login OTP uses separate Supabase Auth settings. No third-party provider, paid account or recurring schedule was enabled during rollout.

### Optional server worker

Use a protected server environment. Never place provider credentials or a Supabase service key in Vite or source control. The worker reads backend/.env or environment variables. Copy variable names from [the backend template](../backend/.env.example). Leave both flags false to make no requests.

1. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server only. Set RUN_VISIT_REMINDERS=true to generate a single reminder for each still-booked visit within 24 hours, at least an hour after booking. This can run while SMS is disabled.
2. For SMS choose SMS_PROVIDER=twilio with account SID, auth token and a valid sender, or SMS_PROVIDER=msg91 with auth key and an approved template ID per listed event. MSG91 VAR1 is the formatted token. VAR2 is the time in IST for booking and reminder events or the counter for calls. Verify template approvals, rates, consent and destination support before use.
3. Only after approval, set SEND_SMS=true. Run `uv run python -m app.notifications` from backend on a server scheduler, for example once a minute. Each invocation claims up to 25 eligible messages for confirmed Indian phone numbers. There is no scheduler inside FastAPI. Never run an enabled production worker as a test.
4. Review kisanq_private.sms_outbox states with a trusted database administrator. Submitted means the provider accepted a request. The worker does not track carrier delivery receipts. Verify failed and ambiguous claimed submissions with the provider before retrying. Claims are not automatically replayed. Queue notices expire after five minutes, other alerts after one hour. Opting out does not recall a request already submitted.

To disable delivery, stop the scheduler and set both flags false. Preserve inbox records and reconcile in-flight claims. Use a reviewed follow-up migration for database changes.

## Procurement and payments

[Migration 004](../database/migrations/004_procurement.sql) was applied with 003 and 005 during Phase 8. The local demo uses the same SQL with simulated identities.

Operators can inspect in-service or completed tokens for their centre. Grade A, B or C approves the accepted weight at an operator-entered INR/kg rate after confirmation. Unfit requires a rejection reason. These are demonstration categories and rates. Decisions cannot be overwritten through the app. An approval creates a pending payment. Centre operators and admins can record processing, failure, retry and paid status. A paid record needs a unique external reference and is final. The app records external outcomes only. It has no bank integration. Farmers see their own records. Refresh the view to retrieve changes from other sessions.

## Queue setup

[003_queue.sql](../database/migrations/003_queue.sql) follows 002. It was applied to the original hosted project during Phase 8. Until enabled on other projects, the queue desk reports setup pending.

For a future hosted rollout, apply 003 once after backup and check that queue_state is in the Realtime publication. Test a same-day ticket using separate farmer and assigned operator accounts. Use HTTPS or localhost with camera permission, or enter a token manually. Check-in accepts the booking day in India time. Operators dispatch by arrival order across the centre. Rejoining places a missed token at the back. Counters start at one and can be paused at zero after service finishes. Unresolved entries remain until processed. Completing queue service does not approve procurement.

Farmers open a ticket to see its position. The wait estimate assumes five minutes per service round and divides the waiting and occupied places ahead across active counters. It is not a measured prediction. Centre revisions signal clients to refetch. A 15-second refresh and window focus also request updates. Verify simultaneous calls, actual Realtime delivery and device camera behavior before a production launch.

## Booking setup

Migration 002 and the week seed have already been applied to the original hosted project. On a new project, after 001 and demo.sql below, run [002_visits.sql](../database/migrations/002_visits.sql) once. Use [week.sql](../database/seeds/week.sql) to populate or extend the next seven days for the two synthetic centres. This is a one-time seed per execution. It does not refresh automatically.

The frontend calls slot_options, book_slot, my_tickets and change_visit through authenticated Supabase RPC. Times are displayed in India time. Moves keep the same crop, quantity and centre. The QR contains a booking reference. Always verify status and centre server-side before accepting it at check-in.

## Phone sign-in

In Supabase Authentication, configure the Phone provider with a supported SMS service and enable phone sign-in. Keep provider credentials in Supabase. See the [phone login guide](https://supabase.com/docs/guides/auth/phone-login). Ensure the sender can deliver to India, review rate limits and enable new user registration for farmers. No SMS credential belongs in Vite. The app assumes Indian mobile numbers and numeric codes of 6–10 digits.

Use a consented test number. Open Farmer, request a code, enter it privately and save a synthetic name and village. Confirm the profile persists across logout and sign-in. Verify the operator and admin routes stay restricted. Staff must already have an Auth account and a trusted role assignment. Operators also need a centre. Never publish phone numbers, codes, sessions or dashboard credentials.

The original KisanQ project already has migration 001 and the demo seed. Only follow step 1 on a fresh database. From backend run `.\.venv\Scripts\python.exe verify_live.py` for read-only checks against a hosted demo. This requires both local environment files. It checks the directory, crops and anonymous permission denials without logging credentials.

1. Use an empty Supabase development project. In its SQL editor run [001_kisanq.sql](../database/migrations/001_kisanq.sql) once, then [demo.sql](../database/seeds/demo.sql) for synthetic data. The seed creates tomorrow's slots in India time. Repeating it on the same day skips duplicates.
2. Copy missing .env files from the respective .env.example. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in backend/.env and VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env to the same project URL and publishable key. Never use a secret or service role key here.
3. Restart both servers per README. GET /api/v1/centres should list Mandya and Mysuru demo centres. The browser reads through FastAPI. The separate JS client is reserved for sign-in and subscriptions.
4. Before release, verify real sessions for two farmers and two centres, concurrent bookings, and Realtime delivery. Check that supabase_realtime includes queue_tokens, payments and procurements.

Auth users have one profile. Operators belong to one centre. Only trusted administrators should assign roles. Public access covers active centres and crops. Signed-in farmers can create their profile and call book_slot(p_slot,p_quantity_kg). Use this function for all bookings to serialize capacity checks. Operators have centre-scoped booking reads. Operational writes and cancellations are deferred. Each booking has one token, optional procurement and one payment record. Rates are in INR/kg. Queue events are recorded automatically.

Run npm.cmd ci then npm.cmd test in database for disposable PostgreSQL tests with mocked Auth. These tests cannot validate hosted Auth or network delivery. For rollback discard the disposable test instance. For a hosted project preserve a backup before migration and restore into a separate project if needed. Reverting code does not undo SQL.
