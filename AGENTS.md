# KisanQ contributor instructions

- Read README.md and docs/supabase.md. Keep live credentials and farmer records out of Git, browser bundles and evidence.
- Preserve row-level security and centre boundaries. Add migrations for changes to applied schemas. Test negative access cases.
- Run npm.cmd test in database, uv run python -m pytest -q in backend, and npm.cmd run build in frontend.
- Update codex-evidence/SUMMARY.md and the relevant stage log with the tested revision, reviewed evidence and any unverified claims. Record only observed model settings.
- Keep hosted writes and release actions separate from local checks.
