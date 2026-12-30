# 8. Automate

Scope on main at 762d82d5cada75ef42f3bda0c97897d604d1db16 · M1 · [Session](../exports/session.md)

Repeat verification. Use a local PowerShell runner.

## User prompt 4 (exact excerpt)

```text
**1. Structure an evidence folder in your repo**
```

## Decisions and verification

Ran all three checks in sequence. The runner stops on failure. No hosted CI or scheduled monitoring has run.

[Source](../../scripts/verify.ps1) · [Local verification](../verification/local.txt) · [Metadata and recovery](../SUMMARY.md)

## Phase 12 submission

Main at 66c1f40 · M1 · [Exact request and capability record](../exports/phase12.md). Run python scripts/check_submission.py from the root with Python 3.13. It validates local paths, eight logs, split chronology and media signature. [Output](../verification/phase12/pack.txt). Use the [release guide](../../docs/release.md) for live checks.
