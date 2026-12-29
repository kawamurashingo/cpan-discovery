"""Offline tests; no CPAN requests."""
import importlib.util
import json
import pathlib
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
SPEC = importlib.util.spec_from_file_location("meta_queue", ROOT / "tools/collect-pause-meta.py")
Q = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(Q)
A = "A/AB/ABC/A-1.0.tar.gz"
B = "B/BC/BCD/B-2.0.tar.gz"
C = "C/CH/CHANG-LIU/nested/C-1.0.zip"


def fixture(path, prereqs=True):
    _, stem = Q.source_url(path)
    name, version = stem.rsplit("-", 1)
    raw = {"name": name, "version": version, "meta-spec": {"version": 2},
           "dynamic_config": 1}
    if prereqs:
        raw["prereqs"] = {"test": {"requires": {"Test::More": "0.98"}},
                          "runtime": {"requires": {"perl": "5.008008", "X": ">= 1, < 2"},
                                      "recommends": {"Y": 0}}}
    return json.dumps(raw).encode()


class QueueTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self.tmp.name)
        self.db = Q.connect(self.root / "queue.sqlite")

    def tearDown(self):
        self.db.close()
        self.tmp.cleanup()

    def snapshot(self, paths):
        raw = b"".join((json.dumps({"archivePath": p, "indexedPackageCount": 1,
                                    "metadataStatus": "pending"}) + "\n").encode() for p in paths)
        (self.root / "archives.jsonl").write_bytes(raw)
        (self.root / "summary.json").write_text(json.dumps({
            "schemaVersion": 1, "archivesSha256": Q.digest(raw),
            "distinctArchivePaths": len(paths), "indexedPackages": len(paths)}))
        return self.root

    def test_exact_observation_and_prereq_scope(self):
        Q.sync(self.db, self.snapshot([A, B]))
        calls = []
        def get(url):
            calls.append(url)
            return 200, fixture(A), None
        self.assertEqual(Q.capture(self.db, [A], get=get)[0]["status"], "observed")
        report = Q.report(self.db)
        self.assertEqual(report["counts"], {"observed": 1, "pending": 1})
        item = report["attempted"][0]
        self.assertEqual(item["source"], Q.ROOT + "A/AB/ABC/A-1.0.meta")
        self.assertEqual(item["raw_sha256"], Q.digest(fixture(A)))
        self.assertEqual(item["facts"]["prereqs"]["runtime"]["requires"]["X"], ">= 1, < 2")
        self.assertEqual(item["facts"]["prereqs"]["runtime"]["recommends"]["Y"], "0")
        self.assertIn("test", item["facts"]["prereqs"])
        self.assertEqual(item["facts"]["dynamicConfig"], 1)
        self.assertEqual(Q.capture(self.db, [A], retry=True, get=get)[0]["result"], "cached")
        self.assertEqual(len(calls), 1)

    def test_resume_delta_and_retry_history(self):
        Q.sync(self.db, self.snapshot([A, B]))
        Q.capture(self.db, [A], get=lambda _: (404, None, "HTTP error"))
        self.db.close()
        self.db = Q.connect(self.root / "queue.sqlite")
        self.assertEqual(Q.capture(self.db, [A], get=lambda _: self.fail("must not retry"))[0]["status"], "unavailable")
        Q.capture(self.db, [A], retry=True, get=lambda _: (200, fixture(A), None))
        Q.sync(self.db, self.snapshot([A, C]))
        self.assertEqual(Q.report(self.db)["counts"], {"observed": 1, "pending": 1})
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM attempt").fetchone()[0], 2)
        with self.assertRaises(ValueError):
            Q.capture(self.db, [B], get=lambda _: self.fail("inactive path"))
        Q.sync(self.db, self.snapshot([B, C]))
        self.assertEqual(Q.report(self.db)["counts"], {"pending": 2})
        Q.sync(self.db, self.snapshot([A, C]))
        self.assertEqual(Q.report(self.db)["counts"], {"observed": 1, "pending": 1})

    def test_rate_limit_stops_and_preflight(self):
        Q.sync(self.db, self.snapshot([A, B]))
        calls = []
        def get(url):
            calls.append(url)
            return 429, None, "HTTP error"
        Q.capture(self.db, [A, B], get=get)
        self.assertEqual(len(calls), 1)
        self.assertEqual(Q.report(self.db)["counts"], {"pending": 1, "unavailable": 1})
        with self.assertRaises(ValueError):
            Q.capture(self.db, [B, C], get=get)
        self.assertEqual(len(calls), 1)

    def test_fail_closed_and_unknown_prereqs(self):
        for raw in (fixture(B), b'{"name":"A","name":"B"}', b"---\nname: A", b"[]"):
            result, _, facts = Q.parse_meta(A, raw)
            self.assertNotEqual(result, "observed")
            self.assertIsNone(facts)
        extended = json.loads(fixture(A))
        extended["prereqs"]["x_Custom"] = {"requires": {"Tool": "1"}}
        result, _, facts = Q.parse_meta(A, json.dumps(extended).encode())
        self.assertEqual(result, "observed")
        self.assertEqual(facts["prereqs"]["x_Custom"]["requires"], {"Tool": "1"})
        result, _, facts = Q.parse_meta(A, fixture(A, False))
        self.assertEqual(result, "observed")
        self.assertEqual(facts["prereqsStatus"], "unknown")
        self.assertIsNone(facts["prereqs"])
        self.assertEqual(Q.source_url(C)[0], Q.ROOT + "C/CH/CHANG-LIU/nested/C-1.0.meta")
        for path in ("A/AB/ABC/../A-1.0.tar.gz", "A/AB/ABC/a%2F../A-1.0.tar.gz"):
            with self.assertRaises(ValueError):
                Q.source_url(path)

    def test_sync_refuses_tampered_or_duplicate_input_without_changing_active_queue(self):
        Q.sync(self.db, self.snapshot([A, B]))
        directory = self.snapshot([C])
        (directory / "archives.jsonl").write_bytes(b"bad")
        with self.assertRaises(ValueError):
            Q.sync(self.db, directory)
        self.assertEqual(Q.report(self.db)["counts"], {"pending": 2})
        with self.assertRaises(ValueError):
            Q.sync(self.db, self.snapshot([C, C]))
        self.assertEqual(Q.report(self.db)["counts"], {"pending": 2})


if __name__ == "__main__":
    unittest.main()
