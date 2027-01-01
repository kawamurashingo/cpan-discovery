#!/usr/bin/env python3
"""Propose ledger additions for the exact input registry and bilingual HTML.

Offline, no publishing. Existing records never change. An output file must
not already exist. Source evidence must be reviewed before site promotion.
"""
import argparse
import hashlib
import html
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
EVIDENCE = ROOT / "evidence/card-ledger-reconciliation-2026-12-31.json"

def read_cards(raw, lang):
    marker = f'<section data-lang="{lang}"'
    if raw.count(marker) != 1:
        raise ValueError("Missing or duplicate language section")
    section = raw.split(marker)[1].split("</section>")[0]
    rows = re.findall(r'<article data-module="([^"]+)"[^>]*>.*?<pre><code>(.*?)</code></pre>', section, re.S)
    result = {key: html.unescape(code) for key, code in rows}
    if len(result) != len(rows):
        raise ValueError("Duplicate module card")
    return result

def digest(code):
    return hashlib.sha256(code.encode("utf-8")).hexdigest()

def key(row):
    return (row["module"], row["moduleVersion"], row["codeSha256"])

def stage(registry, raw, ledger, candidates):
    en, ja = read_cards(raw, "en"), read_cards(raw, "ja")
    modules = registry["catalogue"]["modules"]
    versions = {m["id"]: m["version"] for m in modules}
    if en != ja or set(versions) != set(en) or len(versions) != len(modules):
        raise ValueError("Registry and bilingual cards do not match")
    def exact(row):
        module = row["module"]
        return (module in versions and row["moduleVersion"] == versions[module]
                and digest(row["code"]) == row["codeSha256"] == digest(en[module]))
    runs = list(ledger["runs"])
    known = {key(row) for row in runs if exact(row)}
    before = len({k[0] for k in known})
    for row in candidates:
        if digest(row["code"]) != row["codeSha256"]:
            raise ValueError("Evidence code hash mismatch")
        if not exact(row) or key(row) in known:
            continue
        if not row.get("checkedAt") or not row.get("perl") or not row.get("os"):
            raise ValueError("Incomplete execution provenance")
        runs.append(row)
        known.add(key(row))
    result = dict(ledger, runs=runs)
    return result, before, len({k[0] for k in known})

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("registry", "html", "ledger", "output"):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    load = lambda path: json.loads(path.read_text(encoding="utf-8"))
    result, before, after = stage(load(args.registry), args.html.read_text(encoding="utf-8"),
                                 load(args.ledger), load(EVIDENCE)["candidateRuns"])
    with args.output.open("x", encoding="utf-8") as stream:
        json.dump(result, stream, ensure_ascii=False, indent=2)
        stream.write("\n")
    print(f"Exact version + exact bilingual code: {before} -> {after}; staged only")

if __name__ == "__main__":
    main()
