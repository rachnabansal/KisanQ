# KisanQ development database

## Procurement and payments

[Migration 004](../database/migrations/004_procurement.sql) is local only. For a future hosted rollout, review 003 and 004 together and apply them in order after approval. The local demo uses the same SQL with simulated identities. No hosted migration has been performed for either phase.

Operators can inspect in-service or completed tokens for their centre. Grade A, B or C approves the accepted weight at an operator-entered INR/kg rate after confirmation. Unfit requires a rejection reason. These are demonstration categories and rates. Decisions cannot be overwritten through the app. An approval creates a pending payment. Centre operators and admins can record processing, failure, retry and paid status. A paid record needs a unique external reference and is final. The app records external outcomes only. It has no bank integration. Farmers see their own records. Refresh the view to retrieve changes from other sessions.

## Queue setup

[003_queue.sql](../database/migrations/003_queue.sql) follows 002. It has only been applied to the disposable local test database. Until enabled on a project, the queue desk reports setup pending. Existing booking and QR functions remain available.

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
