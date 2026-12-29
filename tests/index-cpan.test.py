"""Offline tests for the PAUSE index inventory helper (Python 3.11+)."""
import gzip
import importlib.util
import json
import pathlib
import tempfile
import unittest
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
SPEC = importlib.util.spec_from_file_location("index_cpan", ROOT / "tools/index-cpan.py")
INDEX = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(INDEX)
RETRIEVED = datetime(2026, 12, 29, tzinfo=timezone.utc)


def fixture(rows, count=None):
    header = ("File: 02packages.details.txt\nLine-Count: "
              f"{len(rows) if count is None else count}\n"
              "Last-Updated: Mon, 28 Dec 2026 23:17:02 GMT\n\n")
    return gzip.compress((header + "\n".join(rows) + "\n").encode(), mtime=0)


class IndexTest(unittest.TestCase):
    def run_fixture(self, data, callback):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            source, out = root / "index.gz", root / "out"
            source.write_bytes(data)
            callback(source, out)

    def test_aliases_versions_legacy_path_and_determinism(self):
        rows = ["X::A 0.01 N/NI/NI-S/old/Audio-1.029.tar.gz",
                "X::B undef N/NI/NI-S/old/Audio-1.029.tar.gz",
                "X::C v1.0.0 A/AB/ABC/Audio-1.029.tar.gz"]
        def verify(source, out):
            summary = INDEX.snapshot(source, out, RETRIEVED)
            self.assertEqual(summary["indexedPackages"], 3)
            self.assertEqual(summary["distinctArchivePaths"], 2)
            self.assertEqual(summary["undefinedPackageVersions"], 1)
            self.assertIsNone(summary["detailedReviewedCount"])
            queue = [json.loads(line) for line in (out / "archives.jsonl").read_text().splitlines()]
            self.assertEqual([x["indexedPackageCount"] for x in queue], [1, 2])
            self.assertTrue(all(x["metadataStatus"] == "pending" for x in queue))
            package_rows = [json.loads(line) for line in (out / "packages.jsonl").read_text().splitlines()]
            self.assertIsNone(package_rows[1]["packageVersion"])
            self.assertEqual(package_rows[2]["packageVersion"], "v1.0.0")
            other = out.parent / "second"
            self.assertEqual(summary, INDEX.snapshot(source, other, RETRIEVED))
            for name in ("summary.json", "archives.jsonl", "packages.jsonl"):
                self.assertEqual((out / name).read_bytes(), (other / name).read_bytes())
            with self.assertRaises(ValueError):
                INDEX.snapshot(source, out, RETRIEVED)
        self.run_fixture(fixture(rows), verify)

    def test_reject_incomplete_duplicate_unsafe_and_corrupt(self):
        good = "X 1.0 A/AB/ABC/X-1.0.tar.gz"
        invalid = [fixture([good], count=2), fixture([good, good]),
                   fixture(["X 1.0 A/AB/ABC/../X.tar.gz"]),
                   fixture(["X 1.0 A/AB/ABC/a%2F../X.tar.gz"]),
                   fixture(["X 1.0 A/AB/ABC/X.tar.gz extra"]),
                   fixture([good])[:-5]]
        for data in invalid:
            with self.subTest(data=data):
                def check(source, out):
                    with self.assertRaises((ValueError, EOFError, OSError)):
                        INDEX.snapshot(source, out, RETRIEVED)
                    self.assertFalse(out.exists())
                self.run_fixture(data, check)

    def test_future_index_date(self):
        def verify(source, out):
            with self.assertRaises(ValueError):
                INDEX.snapshot(source, out, datetime(2026, 12, 1, tzinfo=timezone.utc))
            self.assertFalse(out.exists())
        self.run_fixture(fixture(["X 1 A/AB/ABC/X-1.tar.gz"]), verify)

    def test_scale_1000_and_10000(self):
        for count in (1000, 10000):
            rows = [f"X::P{i:05} 1.0 A/AB/ABC/X-{i // 2:05}.tar.gz" for i in range(count)]
            def verify(source, out):
                summary = INDEX.snapshot(source, out, RETRIEVED)
                self.assertEqual(summary["indexedPackages"], count)
                self.assertEqual(summary["distinctArchivePaths"], count // 2)
            self.run_fixture(fixture(rows), verify)


if __name__ == "__main__":
    unittest.main()
