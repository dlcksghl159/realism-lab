"""Check the angular grid, model symmetries, glTF mapping and browser assets."""

import csv
import json
import math
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
sys.path.insert(0, str(ROOT / "studies" / "direction"))
sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
import paths
import lobe
import gltf_audit as gltf
from offaxis import dispatch
from replay import ring_moment


class Direction(unittest.TestCase):
    def near(self, x, y):
        for a, b in zip(x, y, strict=True):
            self.assertTrue(math.isclose(a, b, rel_tol=1.0e-8, abs_tol=2.0e-11), (a, b))

    def test_layout(self):
        self.assertEqual((len(paths.TRAIN), len(paths.TEST)), (48, 876))
        merged = set()
        for v, w in paths.RAYS:
            for vec in (v, w):
                self.assertAlmostEqual(math.hypot(*vec), 1.0)
                self.assertGreater(vec[2], 0)
            merged.add(tuple(round(x, 10) for x in v + w))
        self.assertEqual(len(merged), 924)
        self.assertEqual(len(lobe.FREE), 14209)
        self.assertEqual(len(set(lobe.FREE)), len(lobe.FREE))
        self.assertEqual(lobe.FREE[: len(lobe.ALIGNED)], lobe.ALIGNED)
        self.assertEqual(lobe.ALIGNED[: len(lobe.ISO)], lobe.ISO)

    def test_overlap(self):
        series = paths.rows(paths.HERE / "snapshot/samples.csv")
        ref = {}
        for name, keys in [
            ("samples", ("view", "axis", "offset")),
            ("offaxis", ("view", "axis", "polar", "relative")),
        ]:
            with (paths.REFERENCE / "snapshot" / (name + ".csv")).open(
                encoding="utf8", newline=""
            ) as file:
                for row in csv.DictReader(file):
                    ref[row["material"], tuple(float(row[k]) for k in keys)] = tuple(
                        float(row[k]) for k in ("red", "green", "blue")
                    )
        for material, colors in series.items():
            for i, key in enumerate(paths.WIDE):
                self.assertEqual(colors[i], ref[material, key])

    def test_equal_axes_and_rotation(self):
        for angle, ray in zip(paths.WIDE, paths.TRAIN[:24], strict=True):
            for r in (0.04, 0.09, 0.14, 0.48, 1):
                self.near(lobe.basis(ray, (r, r, 33)), dispatch(angle, r))
        for ray in paths.TEST[::5]:
            self.near(lobe.basis(ray, (0.08, 0.74, 15)), lobe.basis(ray, (0.74, 0.08, 105)))
            self.near(lobe.basis(ray, (0.14, 0.68, 33)), lobe.basis(ray, (0.14, 0.68, 213)))

    def test_harmonic(self):
        self.near(ring_moment([1.0] * 12), (0.0, 0.0))
        self.near(ring_moment([0.0] * 12), (0.0, 0.0))
        x = [1.0, 2.0, 4.0, 3.0, 2.0, 0.0] * 2
        signature = ring_moment(x)
        self.assertGreater(math.hypot(*signature), 0.1)
        self.near(ring_moment(x[3:] + x[:3]), [-v for v in signature])
        self.near(ring_moment([v * 40.0 for v in x]), signature)
        with self.assertRaises(ValueError):
            ring_moment([])

    def test_gltf_widths(self):
        for x, y, a in [
            (0.5, 0.5, -20),
            (0.1, 0.36, 90),
            (0.36, 0.10, 0),
            (0.12, 0.57, 28),
            (0.78, 0.35, -647),
            (1.0, 1.0, 0),
            (1.0, 0.2, 0),
        ]:
            d = gltf.gltf_widths(x, y, a)
            p = d["extensions"][gltf.EXTENSION]
            r = d["pbrMetallicRoughness"]["roughnessFactor"]
            alpha = r * r + (1 - r * r) * p["anisotropyStrength"] ** 2
            angle = math.degrees(p["anisotropyRotation"])
            self.near((r, alpha), (min(x, y), max(x, y) ** 2))
            for ray in paths.TEST[::40]:
                self.near(lobe.basis(ray, (x, y, a)), lobe.basis(ray, (math.sqrt(alpha), r, angle)))
        for bad in ((0, 1, 0), (0.5, 1.4, 0), (0.4, 0.3, math.inf), (math.nan, 0.4, 0)):
            with self.assertRaises(ValueError):
                gltf.gltf_widths(*bad)

    def test_data_slots_and_frames(self):
        ext = {"anisotropyTexture": {"index": 0}}
        material = {
            "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}},
            "extensions": {gltf.EXTENSION: ext},
        }
        attrs = {"NORMAL": 0, "TEXCOORD_0": 0, "POSITION": 0}
        doc = {
            "materials": [material],
            "accessors": [{"count": 3, "type": "VEC3"}],
            "images": [{"uri": "map.png"}],
            "textures": [{"source": 0}],
            "meshes": [{"primitives": [{"attributes": attrs, "material": 0}]}],
        }

        def codes():
            return {x["code"] for x in gltf.inspect(doc)["signals"]}

        self.assertEqual(codes(), {"ANISOTROPY_FRAME", "ANISOTROPY_ZERO", "COLOR_AND_DATA"})
        ext["anisotropyStrength"] = 0.8
        material["normalTexture"] = {
            "index": 0,
            "extensions": {"KHR_texture_transform": {"texCoord": 1}},
        }
        self.assertEqual(
            codes(), {"GENERATE_TANGENTS", "ANISOTROPY_UV", "MISSING_UV", "COLOR_AND_DATA"}
        )
        attrs["TANGENT"] = 0
        self.assertIn("TANGENT_SIGN", codes())
        doc["accessors"].append({"count": 3, "type": "VEC4"})
        attrs["TANGENT"] = 1
        material.pop("normalTexture")
        material.pop("pbrMetallicRoughness")
        self.assertEqual(codes(), set())
        for key, value in [
            ("anisotropyStrength", -1),
            ("anisotropyStrength", True),
            ("anisotropyRotation", "90"),
        ]:
            with self.subTest(key=key, value=value), self.assertRaises(ValueError):
                material["extensions"][gltf.EXTENSION] = {key: value}
                gltf.inspect(doc)

    def test_browser_matches_scores(self):
        out = json.loads((DOCS / "direction.json").read_bytes())
        fits = json.loads((paths.HERE / "snapshot/fits.json").read_bytes())
        scores = json.loads((paths.HERE / "snapshot/scores.json").read_bytes())
        self.assertEqual(len(out), 8)
        files = set()
        for name, cases in out.items():
            self.assertEqual(paths.ITEMS[name]["family"], "anisotropic")
            for n in ("24", "48"):
                block = cases[n]
                self.assertEqual(block["fit"], fits[name][n]["free"]["shape"])
                for key in ["scaled", "shape", "linear"]:
                    self.assertEqual(
                        block[key],
                        [scores[name][n][k][key] for k in ("iso", "free", "rotated", "aligned")],
                    )
                filename = f"{name}-{n}.webp"
                files.add(filename)
                self.assertEqual((DOCS / "media/direction" / filename).read_bytes()[8:12], b"WEBP")
        self.assertEqual(files, {x.name for x in (DOCS / "media/direction").glob("*.webp")})
