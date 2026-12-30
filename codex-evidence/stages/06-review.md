# 6. Review

Scope on main at 762d82d5cada75ef42f3bda0c97897d604d1db16 · M1 · [Session](../exports/session.md)

Audit evidence. Keep curated excerpts and synthetic records.

## User prompt 4 (exact excerpt)

```text
**1. Structure an evidence folder in your repo**
```

## Decisions and verification

Checked ignored environment files and reviewed local output. No separate reviewer or independent security audit. AGENTS.md was introduced during evidence preparation and did not guide earlier runs.

[Source](../../AGENTS.md) · [Local verification](../verification/local.txt) · [Metadata and recovery](../SUMMARY.md)

## Phase 12 submission

Main at 66c1f40 · M1 · [Exact request and capability record](../exports/phase12.md). Reviewed synthetic samples at each role transition. Kept raw event logs, private configuration and the local preview archive outside Git. See [media notes](../verification/phase12/media.md).

## Pre-submission review

At 40ef3e6, npm.cmd test passed 3 database tests including centre isolation and permissions, uv run python -m pytest -q passed 6 backend tests and npm.cmd run build generated the frontend PWA. Reviewed the rubric, submission brief, Phase 12 test and media records and synthetic training logic. Browser and public checks are historical. Hosted sessions, concurrent bookings and field outcomes remain unverified.

Codex desktop listed gpt-6.3-astra with low reasoning effort for this review and the earlier project thread at review time. These thread settings cannot establish past turn settings or a deliberate model switch. Historical M1 entries remain unchanged.

## Phase 13

Reviewed baseline 40ef3e6 and tested [e106af7](https://github.com/rachnabansal/KisanQ/commit/e106af7). [Request, observed settings and rubric audit](../exports/phase13.md)

A separate Codex agent reviewed the demo and tests without editing files. The implementing session verified its findings against the code and ran Chrome. This was a second code review, not a third-party audit.

| Finding | Change and observed result |
| --- | --- |
| On KQ-0021, choose Unfit, type a reason, switch to A and approve. | Before the fix, the new assertion failed because the approved receipt showed “Draft rejection”. The form and demo now discard that reason on approval, matching migration 004. The retest showed ₹11,122.63 for 440.50 kg at ₹25.25 and no discarded reason. |
| After dispatch the visible counter assignment and assistive text disagreed. | Chrome verified that the live region reads “KQ-0027 called to counter 1”. Actual screen reader playback remains untested. |
| The live directory test could end before its response deadline and accepted a generic page element. | Allowed 90 seconds for the test and required a centre name from the response. The first check timed out waiting 65 seconds for Render. Direct Pages and centres requests returned HTTP 200. The Chrome retry passed in 5.3 seconds, including the demo link. The cause of the first timeout is unknown. |

Local results were 3 database, 6 backend, 8 browser fixture and 3 SQL demo tests passed, plus a successful production build. A leftover preview server occupied port 4192 during a repeat run. After stopping the test servers the full UI suite passed.

[GitHub Actions run 52721189449](https://github.com/rachnabansal/KisanQ/actions/runs/52721189449) passed on Linux. Two PostgreSQL connections competed for one place. The second waited on the first, received “Slot full” and saw no other farmer's booking. Exactly one booking and one token persisted. Local negative cases also covered anonymous access, privilege changes and cross-centre reads.

GitHub publication is separate from a Cloudflare upload. The public demo still predates these fixes. Hosted Auth, simultaneous hosted sessions, Realtime delivery, SMS, field performance and farmer feedback remain unverified. No schema change or hosted data write was required.
