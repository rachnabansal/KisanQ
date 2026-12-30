# KisanQ submission

**Project title**

KisanQ — Farmer procurement scheduling and queue management

**One-line description**

Farmers can plan a crop delivery, follow their place in line and check the result of inspection and payment in one multilingual app.

## Links for the judging portal

| Field | Link |
| --- | --- |
| Live reviewer experience | [https://kisanq.pages.dev/demo/](https://kisanq.pages.dev/demo/) |
| Connected application | [https://kisanq.pages.dev/](https://kisanq.pages.dev/) |
| Public repository | [KisanQ on GitHub](https://github.com/rachnabansal/KisanQ) |
| Codex evidence | [Rubric and lifecycle index](https://github.com/rachnabansal/KisanQ/blob/main/codex-evidence/SUMMARY.md) |
| Walkthrough | [Download the captioned WebM](https://raw.githubusercontent.com/rachnabansal/KisanQ/main/docs/KisanQ.webm) · [Read the transcript](walkthrough.md) |
| Design | [Architecture, database and pilot measures](architecture.md) |

## Project description

When a farmer sets out with a crop, knowing the opening hours alone does little to prevent a long wait. KisanQ shows available appointments and forecasts likely attendance. At the centre, a digital token tracks the farmer’s position and counter. After inspection, the same visit connects accepted weight, rate, receipt and payment status.

Operators can adjust staffing and dispatch in arrival order. Administrators can compare booked capacity with expected arrivals across centres. English, Hindi and Kannada guidance works locally. The browser uses compact models trained on synthetic history. Capacity and dispatch rules remain in PostgreSQL, so an estimate cannot reserve a full slot or let someone skip the queue.

## Two-minute review

1. Open the demo without signing in. Compare the three Paddy windows and book 14:00.
2. Select Operator and move the active counter slider from one to two. With six ahead, the illustrative estimate changes from 43 to 21 minutes. Serve six people, call KQ-0027 and return to Farmer.
3. Ask “Where is my payment?” The assistant directs you to the ledger. For an inspection example, use the separate completed token KQ-0021 as Operator. Enter 448 measured kilograms, 440.50 accepted and ₹25.25 per kilogram. Confirm the sample total of ₹11,122.63.
4. Open Admin and filter to Mandya. Compare booking share against expected arrival percentages. Reset the demo to discard all changes.

## How Codex contributed

Codex translated the brief into a role-based workflow, implemented the app, wrote migration and access tests, generated reproducible training data, debugged registration and layout issues, exercised the production release and recorded the demonstration. The project owner chose the name and scope, supplied configuration, approved hosted operations and authorized publication. [Evidence by stage](../codex-evidence/SUMMARY.md) records the available model metadata and limitations.

## Results and limits

The [synthetic benchmark](../codex-evidence/verification/phase9/metrics.json) holds out the last 36 of 180 simulated days. Mean absolute wait error was 5.75 minutes versus 11.41 for the five-minute rule. Arrival-share error was 6.89 versus 11.89 percentage points. The recommendation selected a least-loaded option or tie in 88.21% of 212 eligible pairs versus 85.38% for current fill. These comparisons describe the simulator. They do not establish real waiting-time savings.

The standalone demo uses fictional, resettable data and no login. The connected application depends on authentication and assigned staff roles. External SMS, unrestricted email delivery, multi-session hosted queue behaviour and field performance remain unverified. Payments are recorded externally. No reviewer credentials or real farmer data are required.
