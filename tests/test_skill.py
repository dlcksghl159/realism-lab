"""Run with python -m unittest discover -s tests. Offline and deterministic."""

from argparse import Namespace
import json
from pathlib import Path
import struct
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "skills" / "realism-lab" / "scripts"
sys.path.insert(0, str(SCRIPTS))
import alpha_mips
import compare
import contacts
import controls
import frames
import gltf_audit as gltf


def model():
    return {
        "asset": {"version": "2.0"},
        "images": [{"uri": "maps/fern.JPG?rev=3"}],
        "materials": [
            {"alphaMode": "MASK", "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}}}
        ],
        "textures": [{"source": 0}],
        "accessors": [{"count": 9}, {"count": 6, "type": "VEC4"}],
        "meshes": [
            {
                "primitives": [
                    {"attributes": {"POSITION": 0, "TEXCOORD_0": 0, "NORMAL": 0}, "material": 0}
                ]
            }
        ],
    }


def signals(d):
    return [r["code"] for r in gltf.inspect(d)["signals"]]


def record(**extra):
    return {
        "scene": "a",
        "camera": {"frame": 0},
        "exposure": 0,
        "lights": [{"size": 0.2}],
        "width": 24,
        "height": 16,
        "engine": "preview",
        "mode": "control",
        **extra,
    }


class Workspace(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name)

    def file(self, name, contents):
        p = self.path / name
        if isinstance(contents, dict):
            contents = json.dumps(contents)
        if isinstance(contents, str):
            contents = contents.encode()
        p.write_bytes(contents)
        return p


class ModelChecks(Workspace):
    def test_json_and_glb(self):
        raw = json.dumps(model()).encode()
        raw += b" " * ((-len(raw)) % 4)
        header = struct.pack("<4sIII4s", b"glTF", 2, len(raw) + 20, len(raw), b"JSON")
        for data in (raw, header + raw):
            d = gltf.read_document(self.file("a", data))
            self.assertEqual(signals(d), ["JPEG_ALPHA_PATH"])
            self.assertEqual(gltf.inspect(d)["triangles_in_definitions"], 3)
        for data in (header + raw[:-1], header[:-4] + b"BIN " + raw, b'{"x":4}'):
            with self.assertRaises(ValueError):
                gltf.read_document(self.file("a", data))

    def test_treat_as_hypothesis(self):
        for variation in ("vertex", "uniform", "alternate", "png", "opaque", "explicit"):
            d = model()
            if variation == "vertex":
                d["meshes"][0]["primitives"][0]["attributes"]["COLOR_0"] = 1
            if variation == "uniform":
                d["materials"][0]["pbrMetallicRoughness"]["baseColorFactor"] = [1, 1, 1, 0.9]
            if variation == "alternate":
                d["textures"][0]["extensions"] = {"EXT_texture_webp": {"source": 1}}
            if variation == "png":
                d["images"][0]["uri"] = "data:image/png;base64,AA"
            if variation == "opaque":
                d["materials"][0]["alphaMode"] = "OPAQUE"
            if variation == "explicit":
                d["images"][0]["mimeType"] = "image/png"
            self.assertNotIn("JPEG_ALPHA_PATH", signals(d), variation)

    def test_uv_extensions_and_roles(self):
        d = model()
        d["materials"][0]["normalTexture"] = {
            "index": 0,
            "extensions": {"KHR_texture_transform": {"texCoord": 2}},
        }
        self.assertCountEqual(
            signals(d), ["JPEG_ALPHA_PATH", "MISSING_UV", "GENERATE_TANGENTS", "COLOR_AND_DATA"]
        )
        d["meshes"][0]["primitives"][0]["attributes"].update(TANGENT=0, TEXCOORD_2=0)
        self.assertCountEqual(signals(d), ["JPEG_ALPHA_PATH", "COLOR_AND_DATA"])

    def test_indices_and_modes(self):
        d = model()
        primitive = d["meshes"][0]["primitives"][0]
        primitive.update(mode=5, indices=1)
        self.assertEqual(gltf.inspect(d)["triangles_in_definitions"], 4)
        primitive.update(mode=3)
        self.assertEqual(gltf.inspect(d)["non_triangle_primitives"], 1)
        for idx in (-1, 8, True, "1"):
            primitive.update(indices=idx)
            with self.assertRaises(ValueError):
                gltf.inspect(d)


class Metadata(Workspace):
    def check(self, a, b, vary=()):
        return controls.verify(
            [self.file("a", a), self.file("b", b)], controls.IMAGE_KEYS, vary, size=(24, 16)
        )

    def test_invariants(self):
        self.assertTrue(self.check(record(), record(mode="treatment")))
        self.assertFalse(controls.verify(None, controls.IMAGE_KEYS))
        for delta in (
            dict(width=20),
            dict(scene="other"),
            dict(camera={"frame": 1}),
            dict(exposure=0.1),
            dict(extra=True),
        ):
            with self.assertRaises(ValueError):
                self.check(record(), record(**delta))
        self.assertTrue(self.check(record(), record(lights=[{"size": 1.2}]), ["lights.0.size"]))
        with self.assertRaises(ValueError):
            self.check(record(), record(lights=[]), ["lights"])
        with self.assertRaises(ValueError):
            self.check(record(), record(), ["exposure"])

    def test_bad_record(self):
        for raw in ('{"mode":"a","mode":"b"}', '{"x":NaN}', "[]", '{"a.b":false}'):
            with self.assertRaises(ValueError):
                controls.strict_json(self.file("q", raw))

    def test_html(self):
        try:
            from PIL import Image
        except ImportError:
            self.skipTest("Pillow unavailable")
        a, b, out = [self.path / name for name in ("a.png", "b.png", "test.html")]
        Image.new("RGB", (24, 16), (250, 0, 0)).save(a)
        Image.new("RGB", (24, 16), (0, 0, 250)).save(b)
        args = Namespace(
            before=a,
            after=b,
            out=out,
            meta=None,
            vary=[],
            labels=["<svg>", '"&'],
            question="</title>",
            blind=True,
        )
        self.assertIn("Unverified", compare.make(args))
        page = out.read_text(encoding="utf8")
        self.assertNotIn("<svg>", page)
        self.assertEqual(page.count("data:image/png;base64,"), 2)
        self.assertNotIn("{shown}", page)
        with self.assertRaises(ValueError):
            compare.make(args)
        args.out = self.path / "c.html"
        Image.new("RGB", (25, 16)).save(b)
        with self.assertRaises(ValueError):
            compare.make(args)
        self.assertFalse(args.out.exists())


class TimeSeries(Workspace):
    def test_tails(self):
        p = self.file("timing.csv", "run,frame_ms\nx,100\nx,10\nx,20\ny,200\ny,10\ny,12\n")
        a = frames.read(p, 1, "frame_ms")
        r = frames.report(a, {"x": [9.0, 10.0], "y": [9.0, 10.0]}, 15.0, "frame_ms", True, 1)
        self.assertEqual(a["x"], [10, 20])
        self.assertAlmostEqual(r["runs"][0]["before"]["p95_ms"], 19.5)
        self.assertEqual(r["runs"][0]["delta"]["over_budget_pp"], -50)
        self.assertEqual(r["median_paired_delta"]["p50_ms"], -3.5)
        with self.assertRaises(ValueError):
            frames.report(a, {"x": [1.0]}, 15.0, "frame_ms", False, 1)

    def test_no_silent_outlier_removal(self):
        for invalid in ("NaN", "-1", "inf", "0", "", "16,8"):
            f = self.file("t", "run,frame_ms\nA," + invalid + "\nA,1\n")
            with self.assertRaises(ValueError):
                frames.read(f, 1, "frame_ms")

    def test_support(self):
        header = "time_s,marker,support,planted,x_m,y_m,z_m\n"
        poses = (
            "0,toe,lift,1,0,0,0\n.02,toe,lift,1,.003,0,.004\n"
            ".04,toe,lift,0,1,0,0\n.06,toe,road,1,2,0,0\n.08,toe,road,1,2,.002,0\n"
        )
        r = contacts.analyze(self.file("steps", header + poses))
        self.assertEqual(len(r["windows"]), 2)
        self.assertAlmostEqual(r["windows"][0]["max_drift_mm"], 5)
        self.assertAlmostEqual(r["windows"][1]["max_drift_mm"], 0)
        self.assertAlmostEqual(r["windows"][1]["vertical_delta_mm"], 2)
        with self.assertRaises(ValueError):
            contacts.analyze(self.file("bad", header + poses + poses))


class Masks(Workspace):
    def test_area_vs_mae(self):
        try:
            import numpy as np
            from PIL import Image
        except ImportError:
            self.skipTest("optional mask dependencies unavailable")
        rng = np.random.default_rng(4623)
        mask = (rng.random((32, 64)) > 0.70).astype("uint16") * 65535
        Image.fromarray(mask).save(self.path / "gray.png")
        loaded = alpha_mips.mask(self.path / "gray.png", "gray")
        self.assertTrue(np.allclose(loaded, mask / 65535.0))
        out = alpha_mips.measure(loaded)
        self.assertTrue(
            all(
                r["area_fit"]["area_error_pp"] <= r["default"]["area_error_pp"] + 1e-5
                for r in out["levels"]
            )
        )
        for val in (0.0, 1.0):
            row = alpha_mips.measure(np.full((32, 32), val))["levels"][0]
            self.assertEqual(row["area_fit"]["coverage"], val)
        with self.assertRaises(ValueError):
            alpha_mips.mask(self.path / "gray.png", "alpha")
