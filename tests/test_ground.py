"""Regression and adversarial geometry fixtures for the portable support tool."""

import base64
import copy
import json
import math
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
sys.path.insert(0, str(ROOT / "studies/ground"))
import mesh_read
import ground
from grid import Grid, SHAPES, box_min, normals, projection
from roll import Track


# One unused very low vertex. Interleaved positions, leading bytes and an index subset.
def payload():
    raw = bytearray(4)
    for xyz in [(0.0, 0.0, 0.0), (1.0, 0.0, 0.0), (0.0, 1.0, 0.0), (-1.0, -90.0, 0.5)]:
        raw.extend(struct.pack("<4f", 1.0, *xyz))
    raw.extend(struct.pack("<3H", 0, 1, 2))
    doc = dict(
        asset={"version": "2.0"},
        scene=0,
        scenes=[dict(nodes=[0, 2])],
        nodes=[
            dict(translation=[2, 3, 4], children=[1]),
            dict(
                mesh=0,
                name="pad",
                rotation=[0, 0, math.sqrt(0.5), math.sqrt(0.5)],
                scale=[-2, 4, 1],
            ),
            dict(mesh=0, name="cord", translation=[0, -0.005, 0]),
            dict(mesh=0, translation=[0, -100, 0]),
        ],
        buffers=[dict(uri="fixture.bin", byteLength=len(raw))],
        bufferViews=[
            dict(buffer=0, byteOffset=4, byteLength=64, byteStride=16),
            dict(buffer=0, byteOffset=68, byteLength=6),
        ],
        accessors=[
            dict(bufferView=0, byteOffset=4, count=4, componentType=5126, type="VEC3"),
            dict(bufferView=1, count=3, componentType=5123, type="SCALAR"),
        ],
        meshes=[dict(primitives=[dict(attributes={"POSITION": 0}, indices=1)])],
    )
    return doc, raw


def glb(doc, raw):
    model = copy.deepcopy(doc)
    model["buffers"][0].pop("uri")
    b = json.dumps(model).encode()
    b += b" " * (-len(b) % 4)
    data = bytes(raw) + b"\0" * (-len(raw) % 4)
    return (
        struct.pack("<4sIII4s", b"glTF", 2, 28 + len(b) + len(data), len(b), b"JSON")
        + b
        + struct.pack("<I4s", len(data), b"BIN\0")
        + data
    )


class Trace(unittest.TestCase):
    def test_roll_no_slip_and_box(self):
        wheel = Track(
            [(math.cos(k * math.tau / 32), math.sin(k * math.tau / 32)) for k in range(32)]
        )
        self.assertAlmostEqual(wheel.travel(math.tau), 64 * math.sin(math.pi / 32))
        self.assertAlmostEqual(wheel.travel(-math.tau), -64 * math.sin(math.pi / 32))
        self.assertAlmostEqual(wheel.contact(math.pi / 4, True)[1], math.sqrt(2))
        self.assertAlmostEqual(wheel.contact(math.pi / 4)[1], 1.0)
        for a in (-0.231, 0.153, 0.447, 1.7):
            u, v = wheel.contact(a)
            h = 1.0e-6
            self.assertAlmostEqual(
                (wheel.travel(a + h) - wheel.travel(a - h)) / (2 * h), v, places=7
            )
            self.assertAlmostEqual(
                (wheel.contact(a + h)[1] - wheel.contact(a - h)[1]) / (2 * h), u, places=7
            )
        with self.assertRaises(ValueError):
            Track([(0, 0), (1, 0), (2, 0)])

    def test_registered_directions(self):
        self.assertEqual(len(list(normals())), 37)
        extra = list(normals(True))
        self.assertEqual(len(extra), 61)
        self.assertEqual(extra[:37], list(normals()))
        self.assertTrue(all(math.isclose(math.hypot(*n), 1.0) for _, _, n in extra))

    def test_support_in_javascript(self):
        binary = shutil.which("node")
        if not binary:
            self.skipTest("Node not installed")
        subprocess.run([binary, str(ROOT / "tests/support.mjs")], check=True, cwd=ROOT)


class Model(unittest.TestCase):
    def setUp(self):
        try:
            import numpy as np
        except ImportError:
            self.skipTest("NumPy needed to read vertex buffers")
        self.np = np
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.directory = Path(tmp.name)
        self.src = self.directory / "input.gltf"
        self.bin = self.directory / "fixture.bin"
        self.doc, self.raw = payload()
        self.bin.write_bytes(self.raw)
        self.save()

    def save(self, doc=None):
        self.src.write_text(json.dumps(doc or self.doc), encoding="utf8")

    def test_active_scene_and_support(self):
        doc, parts = mesh_read.load(self.src)
        self.assertEqual(len(parts), 2)
        self.np.testing.assert_allclose(
            parts[0].points, [[2, 3, 4], [2, 1, 4], [-2, 3, 4]], atol=1e-14
        )
        report = ground.report(doc, parts)
        self.assertAlmostEqual(report["support_gap_m"], -0.005)
        self.assertEqual(report["lowest_node"], 2)
        report = ground.report(doc, parts, support=[0])
        self.assertAlmostEqual(report["support_gap_m"], 1.0)
        self.assertEqual(report["lowest_node"], 1)
        self.assertEqual(report["other_nodes_below_after_placement"], [2])
        self.assertAlmostEqual(report["min_placed_gap_m"], -1.005)
        self.assertEqual(ground.report(doc, parts, support=[1]), {**report, "support_nodes": [1]})
        with self.assertRaises(ValueError):
            ground.report(doc, parts, support=[3])

    def test_tilted_placement_and_roundtrip(self):
        before = self.src.read_bytes()
        normal = [0.3, 1, -0.4]
        doc, parts = mesh_read.load(self.src)
        obs = ground.report(doc, parts, normal, 0.21)
        self.assertAlmostEqual(math.hypot(*obs["translation_m"]), abs(obs["support_gap_m"]))
        target = self.directory / "placed.gltf"
        ground.place(self.src, target, doc, obs)
        updated, prim = mesh_read.load(target)
        measured = ground.report(updated, prim, normal, 0.21)
        self.assertAlmostEqual(measured["support_gap_m"], 0.0, places=14)
        self.assertEqual(updated["nodes"][:4], self.doc["nodes"])
        self.assertEqual(self.src.read_bytes(), before)
        self.assertEqual(self.bin.read_bytes(), self.raw)
        with self.assertRaises(ValueError):
            ground.place(self.src, target, doc, obs)
        with self.assertRaises(ValueError):
            ground.place(self.src, self.src, doc, obs)
        with self.assertRaises(ValueError):
            ground.place(self.src, self.directory / "sub" / "p.gltf", doc, obs)

    def test_binary_and_embedded(self):
        src = self.directory / "src.glb"
        dst = self.directory / "placed.glb"
        src.write_bytes(glb(self.doc, self.raw))
        d, parts = mesh_read.load(src)
        report = ground.report(d, parts)
        ground.place(src, dst, d, report)
        self.assertEqual(mesh_read.binary_chunk(src), mesh_read.binary_chunk(dst))
        self.assertAlmostEqual(ground.report(*mesh_read.load(dst))["support_gap_m"], 0.0)
        self.doc["buffers"][0]["uri"] = (
            "data:application/octet-stream;base64," + base64.b64encode(self.raw).decode()
        )
        self.save()
        self.bin.unlink()
        self.assertEqual(ground.report(*mesh_read.load(self.src)), report)
        dst.write_bytes(dst.read_bytes()[:-1])
        with self.assertRaises(ValueError):
            mesh_read.load(dst)

    def test_unsupported(self):
        for key, value in [
            ("skins", [{}]),
            ("animations", [{}]),
            ("extensionsRequired", ["KHR_draco_mesh_compression"]),
        ]:
            self.save({**self.doc, key: value})
            with self.subTest(key=key), self.assertRaises(ValueError):
                mesh_read.load(self.src)
        for key, value in [
            ("weights", [0]),
            ("skin", 0),
            ("children", [0]),
            ("matrix", [0] * 16),
            ("extensions", {"EXT_mesh_gpu_instancing": {}}),
            ("rotation", [0, 0, 0, 0.5]),
        ]:
            doc = copy.deepcopy(self.doc)
            doc["nodes"][1][key] = value
            self.save(doc)
            with self.subTest(key=key), self.assertRaises(ValueError):
                mesh_read.load(self.src)
        self.doc["accessors"][0]["sparse"] = {}
        self.save()
        with self.assertRaises(ValueError):
            mesh_read.load(self.src)

    def test_bad_buffers(self):
        for uri in (
            "/fixture.bin",
            "../fixture.bin",
            "%2e%2e/fixture.bin",
            "file:///fixture.bin",
            "https://invalid.test/fixture.bin",
            "fixture.bin?q=1",
            "a\\\\fixture.bin",
            "fixture.txt",
        ):
            self.doc["buffers"][0]["uri"] = uri
            self.save()
            with self.subTest(uri=uri), self.assertRaises(ValueError):
                mesh_read.load(self.src)
        self.doc, self.raw = payload()
        for key, value in [
            ("byteLength", 51),
            ("byteStride", 4),
            ("byteOffset", 5),
            ("buffer", -1),
        ]:
            doc = copy.deepcopy(self.doc)
            doc["bufferViews"][0][key] = value
            self.save(doc)
            with self.subTest(key=key), self.assertRaises(ValueError):
                mesh_read.load(self.src)
        self.save()
        self.bin.write_bytes(self.raw[:-2] + struct.pack("<H", 65535))
        with self.assertRaises(ValueError):
            mesh_read.load(self.src)
        self.bin.write_bytes(self.raw[:8] + struct.pack("<f", math.inf) + self.raw[12:])
        with self.assertRaises(ValueError):
            mesh_read.load(self.src)

    def test_reduction_and_fallback(self):
        _, parts = mesh_read.load(self.src)
        pts, method = ground.support_positions(parts, [0])
        self.assertEqual(method, "unique")
        self.assertEqual(len(pts), 3)
        with self.assertRaises(ValueError):
            ground.support_positions(parts, [42])
        try:
            import scipy.spatial  # noqa: F401
        except ImportError:
            self.skipTest("SciPy needed to test convex reduction")
        pts, method = ground.support_positions(parts, [0], True)
        self.assertEqual(method, "unique_fallback")
        doc, fan = mesh_read.load(ROOT / "docs/media/motion/air-04.glb", rest=True)
        info = ground.export_support(self.directory / "hull.json", doc, fan, [0], True)
        self.assertEqual(info["method"], "hull")
        raw = json.loads((self.directory / "hull.json").read_bytes())
        sample = self.np.array(raw["xyz"]).reshape(-1, 3)
        for n in [(0, 1, 0), (0.2, 1, 0.15), (-1, 0, 0)]:
            direct = ground.report(doc, fan, n, support=[0])
            self.assertAlmostEqual(
                direct["support_gap_m"], float(projection(sample, direct["normal"]).min())
            )

    def test_direction_interval(self):
        np = self.np
        points = np.random.default_rng(9).normal(size=(192, 3)) + np.array([1.0, -2.0, 3.0])
        low, high = points.min(axis=0), points.max(axis=0)
        for label in SHAPES:
            g = Grid(points, label)
            for _, _, n in list(normals(True)) + [
                (0, 0, (0, 1, 0)),
                (0, 0, (g.radius, 1, -g.radius)),
            ]:
                span = g.bounds(n)
                if span is None:
                    continue
                exact = float(projection(points, n).min())
                self.assertTrue(span[0] <= exact + 1e-12 and span[1] >= exact - 1e-12)
                self.assertLessEqual(box_min(low, high, n), exact + 1e-12)
            self.assertIsNone(g.bounds((0, -1, 0)))

    def test_matrix_and_nonindexed(self):
        self.doc["nodes"][1] = dict(mesh=0, matrix=[1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1])
        self.doc["accessors"][0]["count"] = 3
        self.doc["meshes"][0]["primitives"][0].pop("indices")
        self.save()
        doc, parts = mesh_read.load(self.src)
        self.assertEqual(ground.report(doc, parts, support=[0])["support_gap_m"], 4.0)
        for normal in [(0, 0, 0), (0, 1), (0, math.nan, 0)]:
            with self.assertRaises(ValueError):
                ground.report(doc, parts, normal)
