# Phase 13 · Judging readiness

## Owner request

> Let's proceed with Phase 13 – Judging readiness and engineering validation as recommended. Update the Codex evidence pack as per the judging rubric and publish the changes to GitHub. I think readme.md is not properly conveying the problem that is solved.

## Rubric audit

| Criterion | Weight | What a judge can verify |
| --- | ---: | --- |
| Lifecycle coverage and depth | 30 | The [README](../../README.md) starts with travel, waiting and payment uncertainty. [Design decisions](../../docs/architecture.md#design-decisions) compare trade-offs. Follow the [review](../stages/06-review.md#phase-13) from failure to fix, then inspect the [published change](https://github.com/rachnabansal/KisanQ/commit/e106af7) and [repeatable workflow](../../.github/workflows/validate.yml). |
| Codex capability use and fit | 25 | A separate read-only Codex reviewer compared the demo, SQL and browser tests. The implementing session reproduced the receipt failure in Chrome, patched the form and fixture, and added assertions. Two PostgreSQL sessions test locking that the single-connection fixture cannot exercise. |
| Model and reasoning-effort discipline | 20 | See the observed setting and task choices below. There is no claim of a historical effort switch. |
| Working result and engineering craft | 15 | [Browser assertions](../../frontend/e2e/reviewer.spec.ts), [centre isolation](../../database/schema.test.mjs), [last-place contention](../../database/concurrent_booking.py) and [Linux validation](https://github.com/rachnabansal/KisanQ/actions/runs/52721189449). |
| Problem worth solving and originality | 10 | A delivery window manages demand while arrival order determines service. The staffing example connects a centre decision to a farmer's wait. [Pilot measures](../../docs/architecture.md#what-a-centre-pilot-should-measure) separate simulator results from field outcomes. |

## Model and tool choices

Codex desktop showed `gpt-6.3-astra` with `low` reasoning effort for the Phase 13 parent thread. This is a thread observation. No change of model or effort was observed. The reviewer was given a separate read-only task without a model override. Its runtime settings were not independently verified.

The README revision drew on the supplied problem and existing workflows. For the riskier receipt and booking decisions, acceptance depended on observable behaviour. The browser had to show the correct money amount with no discarded reason. PostgreSQL had to show an actual blocked session before the first booking committed. Neither outcome was inferred from code review alone.

## How to repeat the checks

After installing the locked dependencies described in the README, run these commands from their respective directories.

| Directory | Command | Scope |
| --- | --- | --- |
| database | `npm.cmd test` | Three disposable SQL suites, including negative access cases |
| backend | `uv run python -m pytest -q` | Six backend tests |
| frontend | `npm.cmd run build` | TypeScript, Vite and PWA |
| frontend | `npm.cmd run test:ui` | Eight Chrome tests with isolated fixtures |
| frontend | `npm.cmd run test:demo` | Three Chrome tests against the local database demo |

For concurrent bookings, use the disposable Linux cluster step in the workflow. It creates a private Unix socket and disables TCP. Auth identities are synthetic. Never point the setup script at a shared database.
