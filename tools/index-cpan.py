#!/usr/bin/env python3
"""Create an offline, version-bound inventory from PAUSE 02packages.details.txt.gz.

Package names and distinct archive paths are different populations.
Every archive starts pending; indexing is not detailed review or analysis.
No network requests, archive extraction, or distribution name guessing.
"""
import argparse
import gzip
import hashlib
import io
import json
import pathlib
import re
import tempfile
from collections import Counter
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

SOURCE = "https://www.cpan.org/modules/02packages.details.txt.gz"


def emit(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def archive_path_ok(path):
    parts = path.split("/")
    if len(parts) < 4 or any(p in ("", ".", "..") for p in parts):
        return False
    author = parts[2]
    return (bool(re.fullmatch(r"[A-Z0-9][A-Z0-9-]*", author))
            and parts[0] == author[:1] and parts[1] == author[:2]
            and not any(c in path for c in "\\?#%")
            and not any(ord(c) < 33 or ord(c) == 127 for c in path))


def read_index(raw):
    header = {}
    packages = {}
    archives = Counter()
    # The source is UTF-8; malformed rows fail instead of silently vanishing.
    with gzip.open(io.BytesIO(raw), "rt", encoding="utf-8", newline="") as handle:
        for line in handle:
            line = line.rstrip("\r\n")
            if not line:
                break
            key, sep, value = line.partition(":")
            if not sep or key in header:
                raise ValueError("malformed or duplicate header field")
            header[key] = value.strip()
        if header.get("File") != "02packages.details.txt":
            raise ValueError("unexpected index identity")
        count = int(header["Line-Count"])
        updated = parsedate_to_datetime(header["Last-Updated"])
        if updated.tzinfo is None:
            raise ValueError("unqualified index date")
        for number, line in enumerate(handle, 1):
            fields = line.split()
            if len(fields) != 3:
                raise ValueError(f"malformed index row {number}")
            name, version, archive = fields
            if name in packages:
                raise ValueError(f"duplicate package on row {number}: {name}")
            if not archive_path_ok(archive):
                raise ValueError(f"invalid archive path on row {number}")
            packages[name] = (None if version == "undef" else version, archive)
            archives[archive] += 1
        if len(packages) != count:
            raise ValueError(f"header count {count} != parsed count {len(packages)}")
    return packages, archives, updated.astimezone(timezone.utc).isoformat()


def file_hash(path):
    with path.open("rb") as handle:
        return hashlib.file_digest(handle, "sha256").hexdigest()


def snapshot(input_path, output, retrieved_at):
    raw = input_path.read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    packages, archives, updated = read_index(raw)
    if datetime.fromisoformat(updated) > retrieved_at:
        raise ValueError("index date is after retrieval")
    summary = {
        "schemaVersion": 1, "source": SOURCE, "indexUpdatedAt": updated,
        "retrievedAt": retrieved_at.isoformat(), "compressedSha256": sha,
        "compressedBytes": len(raw), "indexedPackages": len(packages),
        "undefinedPackageVersions": sum(v is None for v, _ in packages.values()),
        "distinctArchivePaths": len(archives), "analysisPendingArchives": len(archives),
        "detailedReviewedCount": None,
        "scope": "Current PAUSE package-to-archive mappings, not all historic CPAN releases, unique distribution names, security checks or detailed reviews."
    }
    # All output files are staged; invalid or truncated input never promotes a partial snapshot.
    if output.exists():
        raise ValueError("choose a new output directory")
    with tempfile.TemporaryDirectory(dir=output.parent, prefix=".cpan-index-") as temp:
        stage = pathlib.Path(temp) / "snapshot"
        stage.mkdir()
        with (stage / "packages.jsonl").open("w", encoding="utf-8", newline="\n") as handle:
            for name, (version, archive) in sorted(packages.items()):
                handle.write(emit({"package": name, "packageVersion": version, "archivePath": archive}) + "\n")
        with (stage / "archives.jsonl").open("w", encoding="utf-8", newline="\n") as handle:
            for archive, count in sorted(archives.items()):
                handle.write(emit({"archivePath": archive, "indexedPackageCount": count,
                                   "metadataStatus": "pending"}) + "\n")
        summary["packagesSha256"] = file_hash(stage / "packages.jsonl")
        summary["archivesSha256"] = file_hash(stage / "archives.jsonl")
        (stage / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
        stage.rename(output)
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("index", type=pathlib.Path)
    parser.add_argument("output", type=pathlib.Path)
    parser.add_argument("--retrieved-at", required=True, help="actual ISO 8601 UTC retrieval time")
    args = parser.parse_args()
    retrieved = datetime.fromisoformat(args.retrieved_at.replace("Z", "+00:00"))
    if retrieved.tzinfo is None:
        parser.error("retrieval date must have timezone")
    try:
        summary = snapshot(args.index, args.output, retrieved.astimezone(timezone.utc))
    except (OSError, EOFError, ValueError, KeyError) as error:
        parser.exit(1, f"index rejected: {error}\n")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
