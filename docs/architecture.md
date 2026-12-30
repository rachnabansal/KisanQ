# How KisanQ works

A slot limits scheduled arrivals. A token establishes the order of service after check-in. These answer different questions for a farmer arriving with a crop. When should I travel, and how long will I wait once I arrive?

## System architecture

```mermaid
flowchart TB
  F[Farmer] --> Web
  O[Centre operator] --> Web
  A[Administrator] --> Web
  subgraph Pages[Cloudflare Pages]
    Web[React and TypeScript PWA]
    ML[Local prediction and help]
    Web --> ML
    Demo[Reviewer demo] --> ML
    Demo <--> Memory[Fictional records in this tab]
  end
  Judges[Reviewers] --> Demo
  Web -->|Public centre directory| API[Render FastAPI]
  API -->|Public projection| DB
  Web --> Auth[Supabase Auth]
  Auth -->|Session| Web
  Web <-->|Scoped RPC and row policies| DB[(Supabase PostgreSQL)]
  DB --> Realtime[Realtime]
  Realtime -->|Queue invalidation and inbox| Web
  DB -.-> Outbox[Private SMS outbox]
  Outbox -.-> Worker[Optional notification worker]
  Worker -.-> SMS[Configured SMS provider]
  Train[Offline synthetic training] -->|Ridge coefficients| ML
```

The app can query the public directory directly if the API is unavailable. Signed-in workflows use Supabase and database functions. A service key is unnecessary in either browser entry. Dashed arrows show optional SMS delivery. The reviewer page uses the same UI and forecast code with a separate in-memory simulation. It has no access to hosted accounts through its sample role controls.

## Database relationships

```mermaid
erDiagram
  AUTH_USERS ||--o| PROFILES : owns
  PROCUREMENT_CENTRES o|--o{ PROFILES : assigns_operator
  PROCUREMENT_CENTRES ||--o{ SLOTS : offers
  CROPS ||--o{ SLOTS : specifies
  PROFILES ||--o{ BOOKINGS : makes
  SLOTS ||--o{ BOOKINGS : allocates
  BOOKINGS ||--o| QUEUE_TOKENS : issues
  QUEUE_TOKENS ||--o{ QUEUE_HISTORY : records
  PROCUREMENT_CENTRES ||--o| QUEUE_STATE : controls
  QUEUE_TOKENS ||--o| PROCUREMENTS : evaluated
  PROCUREMENTS ||--o| PAYMENTS : settles
  PROFILES ||--o{ NOTIFICATIONS : receives
  BOOKINGS o|--o{ NOTIFICATIONS : concerns
  NOTIFICATIONS ||--o| SMS_OUTBOX : schedules
  PROFILES {
    uuid id PK
    text role
    uuid centre_id FK
  }
  SLOTS {
    uuid id PK
    uuid centre_id FK
    uuid crop_id FK
    timestamptz starts_at
    int capacity
  }
  BOOKINGS {
    uuid id PK
    uuid slot_id FK
    uuid farmer_id FK
    numeric quantity_kg
    timestamptz cancelled_at
  }
  QUEUE_TOKENS {
    uuid booking_id PK
    bigint token UK
    text status
    timestamptz checked_in_at
  }
  PROCUREMENTS {
    uuid booking_id PK
    numeric accepted_kg
    numeric rate_inr_per_kg
    numeric total_inr
  }
  PAYMENTS {
    uuid booking_id PK
    text status
    text transaction_ref UK
  }
```

This diagram selects key fields. The [five migrations](../database/migrations) are authoritative. A partial unique index prevents duplicate active visits for one farmer and slot. Booking locks serialize capacity checks. Dispatches lock centre state. Row policies and explicit RPC checks enforce ownership and centre boundaries. Staff roles are assigned separately from public signup.

## Operational decisions

- **Arrival planning.** Compare available slots for the same date, crop and centre. Fall back to booked share when model coverage is incomplete. Keep full slots unavailable.
- **Queue.** Check in on the scheduled India date. Dispatch by check-in order. A paused counter has no wait prediction. The forecast never changes priority.
- **Inspection.** Staff record measured and accepted weights. Grade, rate and accepted kilograms determine the displayed amount. Rejections carry a reason. A paid reference records an external outcome. KisanQ does not move funds.
- **Privacy.** Queue changes trigger a scoped refresh. The farmer sees a position, not the full roster. Inbox delivery and optional SMS consent are separate from phone authentication.
- **Recovery.** See the [deployment and rollback checklist](release.md) and [database guide](supabase.md). Hosted writes require separate authorization.

## Design decisions

This Phase 13 review compares the implemented choices against alternatives using the same farmer outcomes as the [submission brief](submission.md).

| Decision | Alternative considered in review | Benefit and cost |
| --- | --- | --- |
| Reserve a window, dispatch by check-in | Serve strictly by appointment time | A late vehicle cannot displace someone already waiting. A window cannot promise an exact service time. |
| Lock the slot in PostgreSQL before counting bookings | Check remaining capacity only in the browser | Two devices can show the last place at once. The database serializes decisions for that slot, so one farmer may need to choose again. |
| Predict locally from synthetic examples | Send queue inputs to a hosted model | The demo works without a prediction service. Calibration against real centre conditions is still needed. |
| Keep the reviewer simulation separate from shared records | Give reviewers a shared authenticated account | Everyone can reset their own example. Separate tests must establish database isolation and concurrent booking behaviour. |

## What a centre pilot should measure

Compare matched days by crop, centre and staffing. Measure median and 90th percentile minutes from check-in to first call, missed slots, peak queue size, absolute forecast error and time from approval to payment. Track sample sizes and missing timestamps. Use aggregated results with centre permission. No field measurements are claimed here.
