#!/usr/bin/env python3
"""Concatenate the fragments in parts/ into the single-file prototype index.html."""
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent
parts = root / "parts"
order = [
    "10-shell.part",
    "20-lineup.part",
    "30-quiz.part",
    "40-compare.part",
    "45-content.part",
    "70-footer.part",
    "90-overlay.part",
]

head = (parts / "00-head.html").read_text(encoding="utf-8")
styles, body, missing = [], [], []
for name in order:
    path = parts / name
    if not path.exists():
        missing.append(name)
        continue
    text = path.read_text(encoding="utf-8")
    styles += ["<style>" + css + "</style>" for css in re.findall(r"<style>(.*?)</style>", text, flags=re.S)]
    body.append(re.sub(r"<style>.*?</style>", "", text, flags=re.S).strip())

out = head.replace("<!--@@STYLES@@-->", "\n".join(styles)) + "\n" + "\n\n".join(body) + "\n</body>\n</html>\n"
target = root.parent / "index.html"
target.write_text(out, encoding="utf-8")
print("built", target, len(out), "bytes", "| parts:", len(order) - len(missing), "of", len(order))
if missing:
    print("missing (page built without them):", ", ".join(missing), file=sys.stderr)
