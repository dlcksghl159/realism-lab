"""Offline glTF image-role checks. All inputs are synthetic descriptors."""

from itertools import product
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts"))
import gltf_audit as gltf


BASIS = "KHR_texture_basisu"
WEBP = "EXT_texture_webp"
DDS = "MSFT_texture_dds"


def model(branch=BASIS):
    suffix = {BASIS: "ktx2", WEBP: "webp", DDS: "dds"}[branch]
    return {
        "asset": {"version": "2.0"},
        "extensionsUsed": [branch],
        "materials": [
            {
                "pbrMetallicRoughness": {
                    "baseColorTexture": {"index": 0},
                    "metallicRoughnessTexture": {"index": 1},
                }
            }
        ],
        "images": [{"uri": f"{k}.{fmt}"} for k, fmt in enumerate(("png", "png", suffix, suffix))],
        "textures": [{"source": i, "extensions": {branch: {"source": i + 2}}} for i in (0, 1)],
    }


def conflicts(doc):
    return {row["where"] for row in gltf.inspect(doc)["signals"] if row["code"] == "COLOR_AND_DATA"}


class TextureChoices(unittest.TestCase):
    def test_optional_alternate_and_core_are_independent(self):
        for branch, core, alternate in product((BASIS, WEBP, DDS), (0, 1), (2, 3)):
            with self.subTest(branch=branch, core=core, alternate=alternate):
                doc = model(branch)
                data = doc["textures"][1]
                data["source"] = core
                data["extensions"][branch]["source"] = alternate
                expected = set()
                if core == 0:
                    expected.add("image 0 via texture.source")
                if alternate == 2:
                    expected.add(f"image 2 via {branch}.source")
                self.assertEqual(conflicts(doc), expected)

    def test_extension_only_and_one_texture_in_two_slots(self):
        doc = model()
        doc["extensionsRequired"] = [BASIS]
        for texture in doc["textures"]:
            del texture["source"]
        self.assertEqual(gltf.inspect(doc)["signals"], [])
        doc["materials"][0]["pbrMetallicRoughness"]["metallicRoughnessTexture"]["index"] = 0
        (row,) = gltf.inspect(doc)["signals"]
        self.assertEqual(row["code"], "COLOR_AND_DATA")
        self.assertEqual(row["where"], f"image 2 via {BASIS}.source")
        self.assertIn("KTX2", row["check"])

    def test_crossed_fields_do_not_create_a_joint_use(self):
        # Deliberately inconsistent format assignments. Taking the union of
        # alternative image indices would claim two conflicts in each case.
        for other in ("texture", WEBP):
            doc = model()
            if other == WEBP:
                doc["extensionsUsed"].append(WEBP)
            for i, texture in enumerate(doc["textures"]):
                if other == WEBP:
                    texture["extensions"][WEBP] = {"source": 3 - i}
                else:
                    texture["source"] = 3 - i
            self.assertFalse(conflicts(doc))

    def test_bad_alternate_keeps_the_core_check(self):
        for value in (None, {}, {"source": -1}, {"source": 4}, {"source": False}, {"source": "0"}):
            with self.subTest(value=value):
                doc = model()
                doc["textures"][0]["extensions"][BASIS] = value
                doc["textures"][1]["source"] = 0
                doc["materials"][0]["emissiveTexture"] = {"index": 0}
                rows = gltf.inspect(doc)["signals"]
                self.assertCountEqual(
                    [r["code"] for r in rows], ["ALTERNATE_SOURCE_UNRESOLVED", "COLOR_AND_DATA"]
                )
                self.assertEqual(conflicts(doc), {"image 0 via texture.source"})
                doc["textures"][1]["source"] = False
                with self.assertRaises(ValueError):
                    gltf.inspect(doc)

    def test_known_slots_only_and_no_guessing_from_source_key(self):
        doc = model()
        for texture in doc["textures"]:
            texture["extensions"]["VENDOR_other"] = {"source": 2}
        doc["materials"][0]["extensions"] = {"VENDOR_effect": {"maskTexture": {"index": 0}}}
        self.assertEqual(gltf.inspect(doc)["signals"], [])
        doc["materials"].append({"occlusionTexture": {"index": 0}})
        self.assertEqual(
            conflicts(doc), {"image 0 via texture.source", f"image 2 via {BASIS}.source"}
        )


if __name__ == "__main__":
    unittest.main()
