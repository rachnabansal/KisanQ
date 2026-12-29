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
