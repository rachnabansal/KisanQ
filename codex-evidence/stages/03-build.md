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
