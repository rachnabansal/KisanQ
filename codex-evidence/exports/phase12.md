# Phase 12 · Curated desktop session

## Exact request

> Let's proceed with Phase 12 – Final challenge documentation, demonstration video and submission preparation as recommended. Update the Codex evidence pack as per the judging rubric and publish the changes to GitHub.

## Scope

Desktop Codex used the existing production release. The application source is af713a6, with reviewed test harness and documentation at 66c1f40. Phase 12 changes documentation, media and offline verification only. One request covered all eight stages. The following is an edited account of observed work, not an exported system transcript.

| Step | Action and decision | Record |
| --- | --- | --- |
| Understand | Match the three submission requirements to one public review path | [Submission](../../docs/submission.md) |
| Plan | Separate the hosted and simulated paths and identify where messages need a worker | [Diagrams](../../docs/architecture.md) |
| Build | Reuse the public app, Chromium capture and Cirro captions. Exclude notifications outside the demo window | [Video transcript](../../docs/walkthrough.md) |
| Debug | The optional plugin workflow reporter could not run under Windows script policy. Leave the policy in place. Verify capture, timing and output directly | [Video review](../verification/phase12/media.md) |
| Test | Run the repository checks in AGENTS.md and both browser suites, then test the live site | [Output](../verification/phase12/checks.txt) |
| Review | Inspect the sample records, captions and rendered transitions. Omit raw session files and private settings | [Review](../stages/06-review.md) |
| Ship | Publish the curated pack and video to the authorized public main branch. Keep portal submission separate | [Release](../stages/07-ship.md) |
| Automate | Check local evidence references and stage coverage with a repeatable script | [Checker](../../scripts/check_submission.py) |

## Model and tools

Observed Codex GPT-6 family. Exact model ID and configured reasoning effort were not exposed. No switch or escalation was observed. Repository work used PowerShell, Git, npm, uv and Playwright. The capture-demo-video, cirro-setup and create-demo-video skills guided recording and editing. No subagents or Codex cloud runs were used. The user supplied the brief, selected KisanQ, provided sign-ins and configuration, and explicitly authorized publication. No credentials, raw browser logs or dashboard screenshots are needed to reproduce the walkthrough.
