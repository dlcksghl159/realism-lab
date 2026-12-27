"""Portable sequence comparison and temporal reconstruction regression checks."""

import json
from pathlib import Path
import sys
import subprocess
import struct
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
sys.path.insert(0, str(ROOT / "studies/motion"))
import temporal
import layout


class Grid(unittest.TestCase):
    def test_sampling_cycle(self):
        for start in layout.STARTS:
            points = [layout.phases(i, start) for i in range(9)]
            self.assertEqual(set(points), {(y, x) for y in range(3) for x in range(3)})
            self.assertEqual(points, [layout.phases(i + 9, start) for i in range(9)])
        self.assertEqual((layout.FRAMES - layout.WARM) % 9, 0)
        self.assertEqual(len(set(layout.TILES)), 9)
        for case in layout.CASES:
            self.assertTrue(set(layout.TILES) - {"reference"} <= set(layout.methods(case)))
            self.assertEqual(len(set(layout.methods(case))), 18 if case == "both" else 10)

    def test_weighting(self):
        stats = temporal.report([(0, 1, 3, 3), (1, 2, 0, 6), (2, 0, 0, 0)])
        self.assertEqual(stats, {"pixels": 3, "mae": 1 / 3, "change_mae": 1.0})
        with self.assertRaises(ValueError):
            temporal.report([(0, 0, 0, 0)])

    def test_published_atlas_and_scores(self):
        subprocess.run(
            [sys.executable, "-S", str(ROOT / "web" / "motion.py"), "--check"], check=True
        )
        self.assertEqual(len(set(layout.PANELS)), 9)
        for case in layout.CASES:
            media = ROOT / "docs" / "media" / "motion"
            self.assertEqual((media / (case + ".mp4")).read_bytes()[4:8], b"ftyp")
            self.assertEqual((media / (case + ".webp")).read_bytes()[8:12], b"WEBP")
            self.assertTrue(
                set(layout.PANELS) - {"reference"} <= set(layout.methods(case) + layout.FOLLOWUP)
            )

    def test_followup_including_regression(self):
        scores = json.loads((layout.SNAPSHOT / "summary.json").read_bytes())
        self.assertEqual((scores["captures"], scores["records"]), (217, 36288))
        for case in ("spin", "pan"):
            s = scores["results"][case]["frame"]
            for start in ("pooled", "0", "3", "6"):
                for key in ("mae", "change_mae"):
                    self.assertLess(s["joint"][start][key], s["object_both"][start][key])
        for case in ("spin", "both"):
            s = scores["results"][case]["guard"]
            self.assertGreater(
                s["joint"]["pooled"]["change_mae"], s["object_both"]["pooled"]["change_mae"]
            )
        for shot in ("through-the-wires", "through-the-wires.ko"):
            self.assertEqual((ROOT / "docs" / "media" / (shot + ".mp4")).read_bytes()[4:8], b"ftyp")

    def test_model_assembly(self):
        data = (ROOT / "docs/media/motion/air-04.glb").read_bytes()
        magic, version, size, n, kind = struct.unpack_from("<4sIII4s", data)
        self.assertEqual((magic, version, size, kind), (b"glTF", 2, len(data), b"JSON"))
        doc = json.loads(data[20 : 20 + n])
        self.assertEqual(doc["buffers"], [{"byteLength": size - 28 - n}])
        self.assertNotIn("uri", json.dumps(doc))
        self.assertEqual(
            [m["name"] for m in doc["nodes"]], ["Base and motor", "Wire guard", "Rotor"]
        )
        self.assertEqual(doc["nodes"][2]["translation"], [0, 0.263, 0])
        self.assertEqual(len(doc["materials"]), 10)
        self.assertEqual(len(doc["animations"]), 1)
        access = doc["accessors"]
        parts = [p for m in doc["meshes"] for p in m["primitives"]]
        self.assertEqual(len(parts), 18)
        self.assertEqual(sum(access[p["indices"]]["count"] for p in parts), 3 * 147316)
        self.assertEqual(sum(access[p["attributes"]["POSITION"]]["count"] for p in parts), 95742)
        bottom = min(
            access[p["attributes"]["POSITION"]]["min"][1] + node.get("translation", [0, 0, 0])[1]
            for node in doc["nodes"]
            for p in doc["meshes"][node["mesh"]]["primitives"]
        )
        self.assertEqual(bottom, 0)
        animation = doc["animations"][0]
        self.assertEqual(animation["channels"][0]["target"], {"node": 2, "path": "rotation"})
        sampler = animation["samplers"][0]
        self.assertEqual(sampler["interpolation"], "LINEAR")
        self.assertAlmostEqual(access[sampler["input"]]["max"][0], 2.4, places=5)
        quat = access[sampler["output"]]
        self.assertEqual((quat["count"], quat["type"]), (5, "VEC4"))
        offset = 28 + n + doc["bufferViews"][quat["bufferView"]]["byteOffset"]
        turns = [struct.unpack_from("<4f", data, offset + i * 16) for i in range(5)]
        for a, b in zip(turns, turns[1:]):
            self.assertAlmostEqual(sum(x * y for x, y in zip(a, b)), 0.5**0.5, places=6)
        self.assertEqual((turns[0][-1], turns[-1][-1]), (1, -1))

    def test_numbered(self):
        with tempfile.TemporaryDirectory() as root:
            folder = Path(root)
            (folder / "a009.png").touch()
            (folder / "a011.png").touch()
            with self.assertRaises(ValueError):
                temporal.numbered(folder)
            (folder / "a010.png").touch()
            self.assertEqual(sorted(temporal.numbered(folder)), [9, 10, 11])
            (folder / "a10.PNG").touch()
            with self.assertRaises(ValueError):
                temporal.numbered(folder)


class Sequence(unittest.TestCase):
    def setUp(self):
        try:
            from PIL import Image
            import numpy as np
        except ImportError:
            self.skipTest("NumPy and Pillow needed for image sequence tests")
        self.np = np
        self.Image = Image
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.a, self.b, self.m = [self.root / x for x in ["a", "b", "m"]]
        for folder in (self.a, self.b, self.m):
            folder.mkdir()
        for i, v in enumerate((10, 20, 40)):
            Image.new("RGB", (2, 1), (v,) * 3).save(self.a / f"a{i}.png")
            out = Image.new("RGB", (2, 1), (v + 5,) * 3)
            out.putpixel((0, 0), (v + (-1) ** i * 10,) * 3)
            out.save(self.b / f"b{i}.png")
            mask = Image.new("L", (2, 1), 127)
            mask.putpixel((0, 0), 128)
            mask.save(self.m / f"m{i}.png")

    def test_sample_sequence(self):
        import example

        dest = self.root / "extracted"
        example.extract(dest)
        stats = example.compare(dest)
        for name, m, d in [
            ("camera", 22.54904886, 29.74203655),
            ("object_both", 12.86791827, 18.63253347),
            ("joint", 11.32898172, 17.63831075),
        ]:
            self.assertEqual(stats[name]["pixels"], 40215)
            self.assertEqual(stats[name]["first_scored"], 10)
            self.assertEqual(stats[name]["last_scored"], 26)
            self.assertAlmostEqual(stats[name]["mae"], m)
            self.assertAlmostEqual(stats[name]["change_mae"], d)
        self.assertEqual(
            temporal.compare(dest / "reference", dest / "reference", dest / "mask")["mae"], 0
        )

    def test_signed_change_and_mask(self):
        result = temporal.compare(self.a, self.b)
        self.assertEqual((result["mae"], result["change_mae"]), (7.5, 10))
        self.assertEqual(result["controls"], "unverified")
        for mask in (self.m, self.m / "m0.png"):
            result = temporal.compare(self.a, self.b, mask=mask, warmup=2, per_frame=True)
            self.assertEqual((result["mae"], result["change_mae"]), (10, 20))
            self.assertEqual(result["pixels"], 1)
            self.assertEqual(result["by_frame"][0]["frame"], 2)
        self.assertEqual(temporal.compare(self.a, self.a)["mae"], 0)

    def test_ids_and_empty_region(self):
        self.Image.new("L", (2, 1), 0).save(self.m / "m1.png")
        result = temporal.compare(self.a, self.b, self.m, per_frame=True)
        self.assertEqual(result["empty_frames"], 1)
        self.assertIsNone(result["by_frame"][0]["mae"])
        with self.assertRaises(ValueError):
            temporal.compare(self.a, self.b, self.m / "m1.png")
        with self.assertRaises(ValueError):
            temporal.compare(self.a, self.b, warmup=0)
        self.Image.new("L", (2, 1), 0).save(self.m / "m3.png")
        with self.assertRaises(ValueError):
            temporal.compare(self.a, self.b, self.m)

    def test_bad_images(self):
        for mode in ["RGBA", "I;16", "P", "L"]:
            with self.subTest(mode=mode), self.assertRaises(ValueError):
                self.Image.new(mode, (2, 1)).save(self.a / "a1.png")
                temporal.compare(self.a, self.b)
        self.Image.new("RGB", (5, 3)).save(self.a / "a1.png")
        with self.assertRaises(ValueError):
            temporal.compare(self.a, self.b)

    def test_aligned_sidecars(self):
        x = self.root / "ref.json"
        y = self.root / "estimate.json"
        data = dict(
            scene="rig",
            camera="orbit",
            lights=[],
            width=2,
            height=1,
            engine="test",
            exposure=0,
            seed=13,
            view="sRGB",
            rate=30,
        )
        x.write_text(json.dumps(data))
        y.write_text(json.dumps(dict(data, exposure=1)))
        with self.assertRaises(ValueError):
            temporal.compare(self.a, self.b, meta=[x, y])
        y.write_text(json.dumps(dict(data, mode="estimate")))
        self.assertIn("match", temporal.compare(self.a, self.b, meta=[x, y])["controls"])

        y.write_text(json.dumps(dict(data, rate=60)))
        with self.assertRaises(ValueError):
            temporal.compare(self.a, self.b, meta=[x, y], vary=["rate"])
        for rate in [0, -30, True, "30", float("inf")]:
            for path in (x, y):
                path.write_text(json.dumps(dict(data, rate=rate)))
            with self.subTest(rate=rate), self.assertRaises(ValueError):
                temporal.compare(self.a, self.b, meta=[x, y])

    def test_unsigned_extremes_and_shapes(self):
        z = self.np.zeros((1, 1, 3), dtype="uint8")
        w = self.np.full_like(z, 255)
        e, _, _ = temporal.fields(w, z, None)
        _, s, t = temporal.fields(z, w, e)
        self.assertEqual(temporal.sums(s, t), (1, 765.0, 1530.0))
        with self.assertRaises(ValueError):
            temporal.fields(z, w[0], e)
        with self.assertRaises(ValueError):
            temporal.sums(s, t, self.np.ones((1, 1), dtype="uint8"))
