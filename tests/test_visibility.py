"""Portable depth comparison, assembled decisions and real example passes."""

import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[1]
# Keep the two studies' independent transfer.py modules out of each other's path.
before = sys.path.copy()
try:
    sys.path[:0] = [
        str(ROOT / "skills" / "realism-lab" / "scripts"),
        str(ROOT / "studies" / "play"),
    ]
    import allocate
    import visibility
    import exchange
    import integer
    import rebake
    import source_cache
    from ray_scores import STUDY
finally:
    sys.path[:] = before

try:
    import numpy as np
except ImportError:
    np = None


class GeometryTests(unittest.TestCase):
    def test_independent_and_assembled(self):
        report = integer.audit(STUDY)
        swaps = exchange.digest(STUDY)
        outcome = report["count"]
        self.assertEqual(len(swaps["parts"]), outcome["changed"])
        self.assertEqual(
            swaps["joint"], outcome["after_assembled"] - outcome["before_assembled"]
        )
        self.assertEqual(swaps["additive"], outcome["after"] - outcome["before"])
        self.assertEqual(swaps["interaction"], 0)
        self.assertEqual(swaps["parts"]["207"]["total"], -164.5)
        self.assertEqual(outcome["views"]["losses"], 53)

    def test_frozen_source(self):
        lock = json.loads(source_cache.MANIFEST.read_bytes())
        self.assertEqual(set(lock["files"]), {*source_cache.ENTRIES, "CREDITS.txt"})
        self.assertEqual(
            lock["files"]["CREDITS.txt"], source_cache.digest(source_cache.NOTICE)
        )
        self.assertEqual(lock["archive"]["bytes"], 22206960)
        self.assertEqual(
            lock["archive"]["sha256"],
            "c38d5e1040d4ccb6b875284132fdc6bb5bc0295c5a0ad50aa3e28867b27e5238",
        )
        for row in lock["files"].values():
            self.assertGreater(row["bytes"], 0)
            self.assertRegex(row["sha256"], "^[a-f0-9]{64}$")

    def test_bake_comparison(self):
        report = json.loads(rebake.TARGET.read_bytes())
        result = rebake.summarize(report)
        self.assertEqual(result["wins"], 10)
        self.assertEqual(len(result["changed"]), 6)
        self.assertLess(result["worstDrift"], 0.006)
        self.assertEqual(result["peak"], 4)
        for change in [
            dict(current=-1),
            dict(drift=0, changed=1),
            dict(method="wrong"),
        ]:
            bad = copy.deepcopy(report)
            bad["rows"][0].update(change)
            with self.assertRaises(AssertionError):
                rebake.summarize(bad)

    def test_archive(self):
        with zipfile.ZipFile(STUDY / "visibility-example.zip") as z:
            self.assertIsNone(z.testzip())
            expected = {
                f"example/{k}.{suffix}"
                for k in ["source", "tier-2", "tier-5", "tier-8"]
                for suffix in ["npz", "json"]
            }
            self.assertEqual(set(z.namelist()), expected)
            self.assertEqual(len(z.namelist()), len(expected))
            meta = json.loads(z.read("example/source.json"))
            self.assertEqual(len(meta["groups"]), 722)
            self.assertEqual(len(meta["camera"]), 3)


@unittest.skipIf(np is None, "requires NumPy")
class ViewTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.src = self.root / "original.npz"
        self.dst = self.root / "candidate.npz"
        self.meta = dict(
            scene="counter",
            engine="reference",
            width=6,
            height=1,
            camera=[{"shot": "front"}],
            depth="ray_m",
            groups=["a", "b"],
        )
        self.write(self.src, [0, 1, 1, 2, 2, 1], [np.inf, 1, 1, 1, 1, 1])
        self.write(self.dst, [1, 0, 2, 2, 2, 1], [1, 0, 1, 1.125, 1.25, 1])

    def write(self, path, ids, z, triangles=(7, 10), meta=None):
        np.savez(
            path,
            id=np.array([[ids]]),
            depth=np.array([[z]], dtype=float),
            triangles=np.array(triangles),
        )
        path.with_suffix(".json").write_text(
            json.dumps(self.meta if meta is None else meta), encoding="utf8"
        )

    def test_boundaries_and_switch_weight(self):
        report, table = visibility.measure([self.src, self.dst], mm=125, budget=20)
        row = report["variants"]["candidate"]
        self.assertEqual(
            row["views"], [dict(samples=6, switches=3, depth_only=1, wrong=4)]
        )
        self.assertEqual(row["loss"], 4)
        self.assertEqual([g["tiers"][1]["loss"] for g in table["groups"]], [2.5, 1.5])
        _, locked = visibility.measure([self.src, self.dst], locked=["a"])
        self.assertEqual(len(locked["groups"][0]["tiers"]), 1)
        with self.assertRaisesRegex(ValueError, "Unknown locked"):
            visibility.measure([self.src, self.dst], locked=["other"])
        with self.assertRaisesRegex(ValueError, "below minimum"):
            visibility.measure([self.src, self.dst], budget=0)

    def test_sidecar_mismatch(self):
        for bad in (
            dict(camera=["left"]),
            dict(groups=["b", "a"]),
            dict(depth="axial_m"),
            dict(width=4),
        ):
            self.dst.with_suffix(".json").write_text(json.dumps(self.meta | bad))
            with self.assertRaises(ValueError):
                visibility.measure([self.src, self.dst])

    def test_no_geometry(self):
        self.write(self.src, [0] * 6, [0] * 6)
        with self.assertRaisesRegex(ValueError, "no visible"):
            visibility.measure([self.src, self.dst])

    def test_bad_pass(self):
        for ids, z, counts in (
            ([0, 1, 2, 3, 0, 0], [1] * 6, [3, 8]),
            ([1] * 5, [1] * 5, [7, 9]),
            ([1] * 6, [np.nan] * 6, [3, 8]),
            ([1] * 6, [0] * 6, [3, 8]),
            ([1.0] * 6, [1] * 6, [3, 8]),
            ([1] * 6, [1] * 6, [3]),
            ([1] * 6, [1] * 6, [0, 4]),
            ([-1] * 6, [1] * 6, [3, 4]),
            ([True] * 6, [1] * 6, [3, 4]),
        ):
            self.write(self.dst, ids, z, counts)
            with self.assertRaises(ValueError):
                visibility.measure([self.src, self.dst])

    def test_example(self):
        with zipfile.ZipFile(STUDY / "visibility-example.zip") as z:
            z.extractall(self.root)
        files = [
            self.root / "example" / (s + ".npz")
            for s in ("source", "tier-2", "tier-5", "tier-8")
        ]
        report, table = visibility.measure(
            files, budget=365261, locked=["Crystal / Clear glass"]
        )
        self.assertEqual(report["source_triangles"], 1220217)
        self.assertEqual(report["variants"]["tier-8"]["loss"], 2574)
        fast = allocate.choose(table)
        self.assertEqual((fast["spent"], fast["loss"]), (365259, 81.5))
        self.assertLessEqual(allocate.choose(table, exact=True)["loss"], fast["loss"])
