"""Check rig proportions, the sole marker, schedule and paired pose scores."""

import json
from math import dist
from pathlib import Path
from struct import Struct
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/docks"))
import capture
import gait
import markers


def glb():
    buf = (capture.EXAMPLE / "art/Skipper.glb").read_bytes()
    magic, version, n, length, name = Struct("<4sIII4s").unpack_from(buf)
    assert (magic, version, n, name) == (b"glTF", 2, len(buf), b"JSON")
    info = json.loads(buf[20 : 20 + length])

    def values(index, fmt):
        acc = info["accessors"][index]
        view = info["bufferViews"][acc["bufferView"]]
        source = 28 + length + view["byteOffset"]
        return list(Struct(fmt).iter_unpack(buf[source : source + view["byteLength"]]))

    return info, values


class Boots(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.all = gait.score()
        cls.dynamic = gait.summarize(cls.all)
        cls.straight = gait.summarize(cls.all, gait.PATHS[:3])

    def test_the_marker_belongs_to_the_sole(self):
        doc, read = glb()
        primitive = doc["meshes"][0]["primitives"][0]
        attrs = primitive["attributes"]
        xyz = read(attrs["POSITION"], "<3f")
        weights = read(attrs["WEIGHTS_0"], "<4f")
        joints = read(attrs["JOINTS_0"], "<4B")
        faces = read(primitive["indices"], "<3H")
        self.assertEqual(len(faces), 56158)
        self.assertEqual(len(doc["skins"][0]["joints"]), 19)
        for name, x in (("LBoot", -0.108), ("RBoot", 0.108)):
            j = next(i for i, node in enumerate(doc["nodes"]) if node["name"] == name)
            # The two bottom triangles of the sixth-offset outer tread meet on
            # a diagonal passing through the centre. Find that actual edge.
            mark = (x + 0.027, 0, 0.031857143)
            found = False
            for a, b, c in faces:
                if any(abs(xyz[p][1]) > 1e-7 for p in (a, b, c)):
                    continue
                for i, k in ((a, b), (b, c), (c, a)):
                    centre = tuple(
                        0.5 * (u + v) for u, v in zip(xyz[i], xyz[k], strict=True)
                    )
                    if dist(centre, mark) > 1e-7:
                        continue
                    for p in (i, k):
                        self.assertEqual(joints[p][weights[p].index(1.0)], j)
                    found = True
            self.assertTrue(found)

    def test_primary_and_straight_controls(self):
        stride, deck = self.dynamic["stride"], self.dynamic["deck"]
        self.assertEqual((deck["contacts"], deck["isolated"]), (496, 2))
        self.assertAlmostEqual(stride["drift"][0], 18.44829, places=4)
        self.assertLess(deck["drift"][0], 0.25 * stride["drift"][0])
        self.assertLess(deck["drift"][1], 20)
        self.assertLess(deck["drift"][2], 0.005)
        self.assertEqual((deck["limits"], deck["worse"]), (0, 0))
        for rate in gait.RATES:
            self.assertLessEqual(deck["knee"][rate][0], 1.2 * stride["knee"][rate][0])
        self.assertLess(deck["knee"][60][1], 40)
        other = self.straight["deck"]
        self.assertEqual((other["contacts"], other["isolated"]), (484, 4))
        self.assertLess(self.straight["stride"]["drift"][-1], 0.01)
        self.assertEqual((other["worse"], other["over_mm"]), (124, 0))

    def test_negative_controls(self):
        self.assertGreater(self.dynamic["fixed"]["drift"][0], 45)
        self.assertGreater(self.dynamic["world"]["drift"][1], 420)
        self.assertEqual(self.dynamic["world"]["flat"], 1307)
        for group in (self.dynamic, self.straight):
            self.assertEqual(group["deck"]["flat"], 0)
            self.assertLess(group["deck"]["height"][-1], 0.001)

    def test_covariant_and_skill_reads(self):
        for path in gait.PATHS:
            for hz in gait.RATES:
                runs = [r for r in self.all if r["path"] == path and r["hz"] == hz]
                a, b = [r for r in runs if r["method"] == "deck"]
                steady = next(
                    r for r in runs if r["method"] == "world" and not r["moving"]
                )
                self.assertEqual(a["windows"], steady["windows"])
                for u, v in zip(a["windows"], b["windows"], strict=True):
                    self.assertLess(abs(u["drift"] - v["drift"]), 0.01)
        with TemporaryDirectory() as tmp:
            sample = next(r for r in capture.read() if r[:3] == (60, "weave", True))
            count, _, err = markers.compare(Path(tmp), sample[0], sample[3])
            self.assertGreater(count, 70)
            self.assertLess(err, 1e-7)
