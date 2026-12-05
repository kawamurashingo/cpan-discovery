#!/usr/bin/env python3
"""Build a self-contained HTML export for manual or supported Sites import."""
from pathlib import Path
import argparse

root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", nargs="?", default="dist/index.html")
args = parser.parse_args()
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "style.css").read_text(encoding="utf-8")
js = (root / "app.js").read_text(encoding="utf-8")
style_tag = '<link rel="stylesheet" href="style.css">'
script_tag = '<script src="app.js" defer></script>'
if html.count(style_tag) != 1 or html.count(script_tag) != 1:
    raise SystemExit("Expected exactly one local stylesheet and script reference")
if "</style" in css.lower() or "</script" in js.lower():
    raise SystemExit("Unsafe inline closing tag")
html = html.replace(style_tag, "<style>" + css + "</style>")
html = html.replace(script_tag, "")
if html.count("</body>") != 1:
    raise SystemExit("Missing or duplicated closing body tag")
html = html.replace("</body>", "<script>" + js + "</script></body>")
output = Path(args.output)
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(html, encoding="utf-8")
print(output)
