# 3. Build

Scope on main at 762d82d5cada75ef42f3bda0c97897d604d1db16 · M1 · [Session](../exports/session.md)

Model procurement. Use one payment per booking and row-level security.

## User prompt 3

```text
Let's proceed with Phase 2 – Database design and Supabase integration. Let me know what is needed from my end.
```

## Decisions and verification

The booking function locks the slot and creates a token in the same transaction. Operational writes remain deferred. Embedded PostgreSQL accepted the migration and repeat seed.

[Source](../../database/migrations/001_kisanq.sql) · [Local verification](../verification/local.txt) · [Metadata and recovery](../SUMMARY.md)

## Phase 3

Tested main at 572b8be59d72bad6154f7a3b3ad85a6cf38b6655. Codex, GPT-6 family. Exact ID and reasoning effort unavailable. No change observed.

> Let's proceed with Phase 3 – UI/UX Design and Navigation as recommended. Make the interface professional, intuitive and mobile-friendly. Update the Codex evidence pack with screenshots as well.

Used AGENTS.md, the screenshot capture skill and Playwright against the production preview. A synthetic centre directory makes the test independent of account data. The application itself requests the FastAPI directory. Role data stays in memory. No authenticated writes or payments are performed.

The first mobile review showed compressed artwork. An explicit aspect ratio restored the field illustration. A filled selection state makes the active farmer panel visible. Chrome tested routes at 320, 390, 810, 1050 and 1440 pixels in English, Hindi and Kannada for horizontal overflow. The interaction sequence covers menu, search, selection, queue, payment, calling a token and inspecting capacity. This does not establish translation quality or physical device compatibility. [Results](../verification/ui-checks.txt). Revert the UI commit to recover the previous frontend. No database changes.

### Desktop home · 1440 px

Centre search and farmer entry appear above the three workspace shortcuts.

![Desktop landing page](../verification/ui/home.png)

### Mobile home · 390 px

The language picker remains visible beside the collapsed menu. Cards stack below the main actions.

![Mobile landing page](../verification/ui/mobile.png)

### Farmer · 390 px

Selecting Mandya and opening Queue highlights the token and shows two farmers ahead.

![Farmer queue](../verification/ui/farmer.png)

### Operator · 1280 px

After one simulated call, the counter advances to KQ–019 and two tokens remain waiting.

![Operator after advancing](../verification/ui/operator.png)

### Admin · 1280 px

The two centre bars show how 74 demo farmers are distributed across 120 places.

![Admin capacity](../verification/ui/admin.png)

## Phase 12 submission

Main at 66c1f40 · M1 · [Exact request and capability record](../exports/phase12.md). Produced a [captioned walkthrough](../../docs/KisanQ.webm) and [text version](../../docs/walkthrough.md) from the public simulation. No live records or application code changes.
