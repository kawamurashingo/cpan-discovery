#!/usr/bin/env python3
"""Bounded pilot: PAUSE archive queue and exact-release JSON .meta capture.

Use sync to import a hash-checked index-cpan.py snapshot, then capture
explicit archive paths (max 10 per invocation). No install or code execution.
A missing/unsupported/mismatched sidecar is unknown, not zero dependencies.
"""
import argparse
import hashlib
import http.client
import json
import pathlib
import re
import sqlite3
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

ROOT = "https://www.cpan.org/authors/id/"
LIMIT = 1024 * 1024
SUFFIXES = (".tar.gz", ".tar.bz2", ".tgz", ".zip")
PHASES = ("configure", "build", "test", "runtime", "develop")
RELATIONS = ("requires", "recommends", "suggests", "conflicts")


def unique_object(pairs):
    result = {}
    for k, v in pairs:
        if k in result:
            raise ValueError("duplicate JSON key")
        result[k] = v
    return result


def reject_constant(value):
    raise ValueError("invalid JSON constant: " + value)


def decode(raw):
    return json.loads(raw, object_pairs_hook=unique_object, parse_float=str, parse_constant=reject_constant)


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def archive_parts(path):
    parts = path.split("/")
    if len(parts) < 4 or any(p in ("", ".", "..") for p in parts):
        raise ValueError("invalid archive path")
    author = parts[2]
    if (not re.fullmatch(r"[A-Z0-9][A-Z0-9-]*", author) or
            parts[:2] != [author[:1], author[:2]] or
            any(c in path for c in "\\?#%") or any(ord(c) < 33 or ord(c) == 127 for c in path)):
        raise ValueError("invalid archive path")
    return parts


def source_url(path):
    parts = archive_parts(path)
    suffix = next((s for s in SUFFIXES if parts[-1].endswith(s)), None)
    if suffix is None:
        raise ValueError("unsupported archive suffix")
    stem = parts[-1][:-len(suffix)]
    if not stem:
        raise ValueError("empty archive stem")
    return ROOT + "/".join(urllib.parse.quote(p, safe="") for p in parts[:-1] + [stem + ".meta"]), stem


def connect(path):
    db = sqlite3.connect(path, timeout=30)
    db.row_factory = sqlite3.Row
    db.executescript("""
        CREATE TABLE IF NOT EXISTS snapshot (
            id INTEGER PRIMARY KEY CHECK(id=1), summary TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS archive (
            path TEXT PRIMARY KEY, active INTEGER NOT NULL CHECK(active IN (0,1))
        );
        CREATE TABLE IF NOT EXISTS attempt (
            id INTEGER PRIMARY KEY, path TEXT NOT NULL REFERENCES archive(path),
            retrieved_at TEXT NOT NULL, source TEXT NOT NULL, http_status INTEGER,
            status TEXT NOT NULL, reason TEXT, raw_sha256 TEXT, raw BLOB, facts TEXT
        );
        CREATE INDEX IF NOT EXISTS attempt_path ON attempt(path,id);
    """)
    db.execute("PRAGMA foreign_keys=ON")
    return db


def sync(db, directory):
    summary = decode((directory / "summary.json").read_bytes())
    raw = (directory / "archives.jsonl").read_bytes()
    if summary.get("schemaVersion") != 1 or digest(raw) != summary.get("archivesSha256"):
        raise ValueError("archive queue hash/identity mismatch")
    paths = set()
    rows = 0
    for line in raw.splitlines():
        row = decode(line)
        path = row["archivePath"]
        archive_parts(path)
        count = row["indexedPackageCount"]
        if path in paths or row["metadataStatus"] != "pending" or type(count) is not int or count <= 0:
            raise ValueError("invalid or duplicate archive queue row")
        paths.add(path)
        rows += count
    if len(paths) != summary["distinctArchivePaths"] or rows != summary["indexedPackages"]:
        raise ValueError("snapshot count mismatch")
    with db:
        db.execute("UPDATE archive SET active=0")
        db.executemany("INSERT INTO archive(path,active) VALUES (?,1) ON CONFLICT(path) DO UPDATE SET active=1",
                       ((path,) for path in sorted(paths)))
        db.execute("INSERT INTO snapshot VALUES (1,?) ON CONFLICT(id) DO UPDATE SET summary=excluded.summary",
                   (json.dumps(summary, sort_keys=True),))


def parse_meta(path, raw):
    _, stem = source_url(path)
    try:
        m = decode(raw)
    except (UnicodeDecodeError, ValueError):
        return "unsupported", "not a supported JSON sidecar", None
    if not isinstance(m, dict):
        return "invalid", "metadata is not an object", None
    name, version = m.get("name"), m.get("version")
    if not isinstance(name, str) or not isinstance(version, (str, int)) or type(version) is bool:
        return "invalid", "missing release identity", None
    # Conservative: irregular archive names remain unconfirmed rather than guessed.
    if name + "-" + str(version) != stem:
        return "invalid", "archive stem and declared release identity differ", None
    spec = m.get("meta-spec")
    if not isinstance(spec, dict) or str(spec.get("version")) != "2":
        return "unsupported", "META spec other than JSON v2", None
    facts = {"distribution": name, "version": str(version), "metaSpec": "2",
             "dynamicConfig": m.get("dynamic_config") if type(m.get("dynamic_config")) in (bool, int) and m.get("dynamic_config") in (0, 1) else None,
             "prereqsStatus": "unknown", "prereqs": None}
    prereqs = m.get("prereqs")
    if isinstance(prereqs, dict):
        declared = {}
        for phase, relations in prereqs.items():
            if (phase not in PHASES and not phase.startswith("x_")) or not isinstance(relations, dict):
                return "invalid", "unsupported prerequisite phase", None
            declared[phase] = {}
            for rel, modules in relations.items():
                if (rel not in RELATIONS and not rel.startswith("x_")) or not isinstance(modules, dict):
                    return "invalid", "unsupported prerequisite relationship", None
                if any(not isinstance(req, (str, int)) or type(req) is bool or not module
                       for module, req in modules.items()):
                    return "invalid", "invalid prerequisite requirement", None
                declared[phase][rel] = {module: str(req) for module, req in sorted(modules.items())}
        facts["prereqsStatus"], facts["prereqs"] = "declared", declared
    return "observed", None, facts


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch(url):
    opener = urllib.request.build_opener(NoRedirect)
    request = urllib.request.Request(url, headers={"User-Agent": "CPAN-Discovery/0.8 (+https://github.com/kawamurashingo/cpan-discovery)"})
    try:
        with opener.open(request, timeout=20) as response:
            raw = response.read(LIMIT + 1)
            if len(raw) > LIMIT:
                return response.status, None, "response exceeds byte limit"
            return response.status, raw, None
    except urllib.error.HTTPError as error:
        error.close()
        return error.code, None, "HTTP error"
    except (OSError, urllib.error.URLError, http.client.HTTPException):
        return None, None, "transport failure"


def capture(db, paths, retry=False, get=fetch, delay=time.sleep):
    if not 1 <= len(paths) <= 10 or len(set(paths)) != len(paths):
        raise ValueError("choose 1–10 distinct archive paths")
    # Validate all requested members before any GET.
    for path in paths:
        source_url(path)
        if not db.execute("SELECT 1 FROM archive WHERE path=? AND active=1", (path,)).fetchone():
            raise ValueError("archive not in active snapshot")
    results = []
    requests = 0
    for path in paths:
        url, _ = source_url(path)
        # Single-writer transaction prevents another capture or sync from
        # changing selection before this bounded GET and its durable commit.
        with db:
            db.execute("BEGIN IMMEDIATE")
            if not db.execute("SELECT 1 FROM archive WHERE path=? AND active=1", (path,)).fetchone():
                raise ValueError("archive no longer active")
            last = db.execute("SELECT status FROM attempt WHERE path=? ORDER BY id DESC LIMIT 1", (path,)).fetchone()
            if last and (last["status"] == "observed" or not retry):
                results.append({"archivePath": path, "result": "cached", "status": last["status"]})
                continue
            if requests:
                delay(1)
            code, raw, reason = get(url)
            requests += 1
            stamp = datetime.now(timezone.utc).isoformat()
            status, facts = "unavailable", None
            if code == 200 and raw is not None:
                status, reason, facts = parse_meta(path, raw)
            db.execute("""INSERT INTO attempt(path,retrieved_at,source,http_status,status,reason,raw_sha256,raw,facts)
                    VALUES (?,?,?,?,?,?,?,?,?)""", (path, stamp, url, code, status, reason,
                    digest(raw) if raw is not None else None, raw,
                    json.dumps(facts, sort_keys=True) if facts is not None else None))
            results.append({"archivePath": path, "result": "captured", "status": status})
        # Respect service pressure; leave subsequent paths pending.
        if code in (429, 503):
            break
    return results


def report(db):
    snapshot = db.execute("SELECT summary FROM snapshot WHERE id=1").fetchone()
    if not snapshot:
        raise ValueError("sync an index snapshot first")
    cols = db.execute("""SELECT COALESCE(a.status,'pending') AS status, COUNT(*) AS count
        FROM archive p LEFT JOIN attempt a ON a.id=(SELECT MAX(id) FROM attempt WHERE path=p.path)
        WHERE p.active=1 GROUP BY COALESCE(a.status,'pending')""")
    counts = {r["status"]: r["count"] for r in cols}
    evidence = []
    for row in db.execute("""SELECT a.path,a.retrieved_at,a.source,a.http_status,a.status,a.reason,a.raw_sha256,a.facts
        FROM attempt a JOIN archive p ON p.path=a.path WHERE p.active=1
        AND a.id=(SELECT MAX(id) FROM attempt WHERE path=a.path) ORDER BY a.path"""):
        item = dict(row)
        item["facts"] = json.loads(item["facts"]) if item["facts"] is not None else None
        evidence.append(item)
    return {"snapshot": json.loads(snapshot["summary"]), "counts": counts,
            "prereqsDeclaredCount": sum((row["facts"] or {}).get("prereqsStatus") == "declared" for row in evidence),
            "attempted": evidence}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("database", type=pathlib.Path)
    sub = parser.add_subparsers(dest="command", required=True)
    sync_parser = sub.add_parser("sync")
    sync_parser.add_argument("directory", type=pathlib.Path)
    cap = sub.add_parser("capture")
    cap.add_argument("archives", nargs="+")
    cap.add_argument("--retry", action="store_true", help="retry only previously unsuccessful paths")
    sub.add_parser("report")
    args = parser.parse_args()
    db = connect(args.database)
    try:
        if args.command == "sync":
            sync(db, args.directory)
            result = report(db)
        elif args.command == "capture":
            result = capture(db, args.archives, args.retry)
        else:
            result = report(db)
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except (OSError, ValueError, KeyError, sqlite3.Error) as error:
        parser.exit(1, f"capture rejected: {error}\n")
    finally:
        db.close()


if __name__ == "__main__":
    main()
