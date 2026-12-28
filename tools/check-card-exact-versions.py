#!/usr/bin/env python3
"""Replay a dated card observation from hash-pinned local archives.

Linux: unshare -Urn python3 tools/check-card-exact-versions.py ARCHIVES
No downloads or installation. Build in a temporary directory; standard
Perl/core dependencies and a C compiler/make must be available.
"""
import argparse
import hashlib
import io
import json
import pathlib
import re
import subprocess
import tarfile
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
RECORD = ROOT / "evidence/card-exact-versions-2026-12-29.json"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def check_inputs(rows, archives):
    for row in rows:
        filename = row["archive"]
        if pathlib.Path(filename).name != filename:
            raise ValueError("archive must be a filename")
        if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*(?:::[A-Za-z_][A-Za-z0-9_]*)*", row["module"]):
            raise ValueError("invalid module name")
        if digest(row["code"].encode("utf-8")) != row["codeSha256"]:
            raise ValueError("card code hash mismatch: " + row["module"])
        if digest((archives / filename).read_bytes()) != row["archiveSha256"]:
            raise ValueError("archive hash mismatch: " + filename)


def replay(row, archives):
    name = row["module"]
    with tempfile.TemporaryDirectory(prefix="discovery-card-") as tmp:
        work = pathlib.Path(tmp)
        raw = (archives / row["archive"]).read_bytes()
        if digest(raw) != row["archiveSha256"]:
            raise ValueError("archive changed after preflight")
        with tarfile.open(fileobj=io.BytesIO(raw)) as archive:
            archive.extractall(work, filter="data")
        dirs = list(work.iterdir())
        if len(dirs) != 1 or not dirs[0].is_dir() or dirs[0].is_symlink():
            raise ValueError("expected one source directory")
        src = dirs[0]
        env = {"PATH": "/usr/bin:/bin", "HOME": str(work), "LC_ALL": "C",
               "TZ": "UTC", "PERL_MM_USE_DEFAULT": "1"}

        def run(cmd, cwd=src):
            return subprocess.run(cmd, cwd=cwd, env=env, capture_output=True,
                                  timeout=240, check=True)

        run(["perl", "Makefile.PL"])
        run(["make", "-j2"])
        if row["fixture"] == "sample.tar with hello.txt":
            with tarfile.open(work / "sample.tar", "w") as archive:
                data = b"hello\n"
                info = tarfile.TarInfo("hello.txt")
                info.size = len(data)
                archive.addfile(info, io.BytesIO(data))
        elif row["fixture"] is not None:
            raise ValueError("unsupported fixture")
        card = work / "card.pl"
        card.write_bytes(row["code"].encode("utf-8"))
        module_file = name.replace("::", "/") + ".pm"
        trace = work / "CardTrace.pm"
        trace.write_text(
            "package CardTrace; END { "
            "print STDERR join(qq(\\t), $" + name + "::VERSION, "
            "$INC{q(" + module_file + ")}, @DynaLoader::dl_shared_objects), qq(\\n); "
            "} 1;", encoding="utf-8")
        result = run(["perl", "-I" + str(src / "blib/lib"),
                      "-I" + str(src / "blib/arch"), "-I" + str(work),
                      "-MCardTrace", str(card)], work)
        version, loaded, *shared = result.stderr.decode().rstrip("\n").split("\t")
        actual = pathlib.Path(loaded).resolve()
        expected = src / row["loadedRelativePath"]
        if version != row["version"] or actual != expected.resolve():
            raise ValueError("unexpected loaded module/version: " + name)
        if row["xsRequired"]:
            expected_xs = src / "blib/arch/auto" / name.replace("::", "/") / (name.split("::")[-1] + ".so")
            if expected_xs.resolve() not in map(lambda p: pathlib.Path(p).resolve(), shared):
                raise ValueError("expected built XS object was not loaded: " + name)
        if result.stdout != row["stdout"].encode("utf-8"):
            raise ValueError("stdout mismatch: " + name)
        print(f"PASS {name} {version} ({row['loadedRelativePath']})", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archives", type=pathlib.Path)
    args = parser.parse_args()
    # Fail if a non-loopback interface is visible. The caller must still
    # create the isolated namespace; this check is not a sandbox.
    interfaces = {line.split(":", 1)[0].strip() for line in pathlib.Path("/proc/net/dev").read_text().splitlines()[2:]}
    if interfaces - {"lo"}:
        parser.error("run in an isolated network namespace (unshare -Urn)")
    rows = json.loads(RECORD.read_text(encoding="utf-8"))["runs"]
    check_inputs(rows, args.archives.resolve())
    for row in rows:
        replay(row, args.archives.resolve())
    print(f"{len(rows)}/{len(rows)} exact-version card examples matched.")


if __name__ == "__main__":
    main()
