"""Offline checks for the submission pack. Run from any directory with Python 3.13."""
from pathlib import Path
import json
import re
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
pack = ROOT / "codex-evidence"
docs = [ROOT / "README.md", *ROOT.glob("docs/*.md"), *pack.rglob("*.md")]
errors = []
count = 0
for doc in docs:
    content = doc.read_text(encoding="utf-8-sig")
    for href in re.findall(r"\]\(([^)]+)\)", content):
        url = urlparse(href)
        if url.scheme or not url.path:
            continue
        target = (doc.parent / unquote(url.path)).resolve()
        count += 1
        if not target.is_relative_to(ROOT) or not target.exists():
            errors.append(f"Missing target in {doc.name}: {href}")
for number in range(1, 9):
    if len(list((pack / "stages").glob(f"{number:02}-*.md"))) != 1:
        errors.append(f"Expected one log for stage {number}")
metrics = json.loads((pack / "verification/phase9/metrics.json").read_text())
if not metrics["synthetic"] or metrics["train"][1] >= metrics["test"][0]:
    errors.append("Unexpected data provenance or overlapping split")
if (ROOT / "docs/KisanQ.webm").read_bytes()[:4] != bytes.fromhex("1a45dfa3"):
    errors.append("Missing WebM signature")
for item in ("AGENTS.md", "docs/submission.md", "docs/architecture.md", "docs/walkthrough.md"):
    if not (ROOT / item).is_file():
        errors.append(f"Missing {item}")
if errors:
    raise SystemExit("\n".join(errors))
print(f"PASS: {len(docs)} Markdown files, {count} local link paths, eight stage logs")
print("PASS: submission documents, video signature, synthetic chronological split")
print("This check excludes URL reachability, anchors and video playback.")
