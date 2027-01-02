#!/usr/bin/env python3
"""Build a self-contained HTML export for manual or supported Sites import."""
from pathlib import Path
import argparse
import subprocess

root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", nargs="?", default="dist/index.html")
args = parser.parse_args()
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "style.css").read_text(encoding="utf-8")
scripts = [(name, (root / name).read_text(encoding="utf-8"))
           for name in ("catalog.js", "recipes.js", "execution-evidence-data.js", "execution-evidence.js", "runtime-prereqs-data.js", "app.js", "onramp.js")]
style_tag = '<link rel="stylesheet" href="style.css">'
if html.count(style_tag) != 1:
    raise SystemExit("Expected exactly one local stylesheet reference")
if "</style" in css.lower() or any("</script" in js.lower() for _, js in scripts):
    raise SystemExit("Unsafe inline closing tag")
html = html.replace(style_tag, "<style>" + css + "</style>")
for name, _ in scripts:
    script_tag = f'<script src="{name}" defer></script>'
    if html.count(script_tag) != 1:
        raise SystemExit(f"Expected exactly one reference to {name}")
    html = html.replace(script_tag, "")
if html.count("</body>") != 1:
    raise SystemExit("Missing or duplicated closing body tag")
html = html.replace("</body>", "".join("<script>" + js + "</script>" for _, js in scripts) + "</body>")
output = Path(args.output)
output.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(["node", str(root / "tools/export_registry.cjs"), str(output.resolve().parent)], check=True)
output.write_text(html, encoding="utf-8")
print(output)
subprocess.run(["node", str(root / "tools/discovery-pages.cjs"), str(output.resolve())], check=True)
