"""The desktop workbench ships only source, the listed art, fonts and nine catalogs."""

import hashlib
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

from tools import package_flight as kit

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "docs/reed"
WORDS = ROOT / "web/reed/words"


def read_words(name):
    return json.loads((WORDS / (name + ".json")).read_text(encoding="utf8"))


class Flight(unittest.TestCase):
    def test_desktop_zip(self):
        with TemporaryDirectory() as folder:
            destination = Path(folder)
            digest = kit.package(destination)
            archive = destination / "reedlight-godot.zip"
            self.assertEqual(hashlib.sha256(archive.read_bytes()).hexdigest(), digest)
            self.assertEqual(archive.read_bytes(), kit.build())
            self.assertEqual(
                (destination / (archive.name + ".sha256")).read_bytes(),
                f"{digest}  {archive.name}\n".encode(),
            )
            source = {
                "project.godot",
                "start.tscn",
                "bench.gd",
                "pair.gd",
                "driver.gd",
                "light.gd",
                "morph_clip.gd",
                "README.md",
                "LICENSE",
            }
            local = {
                ".gdignore",
                "kingfisher.glb",
                "bank.webp",
                "crest.svg",
                "words.json",
                "lab-book.woff2",
                "instrument.woff2",
                "fraunces-license.txt",
                "instrument-license.txt",
                "reed-license.txt",
                *(f"reed-{code}-text.woff2" for code in ("jp", "kr", "sc", "tc")),
            }
            names = source | {f"data/{part}" for part in local}
            with ZipFile(archive) as z:
                self.assertEqual(
                    z.namelist(), ["Reedlight/" + n for n in sorted(names)]
                )
                bundle = {n: z.read("Reedlight/" + n) for n in names}
                self.assertEqual(bundle["data/.gdignore"], b"")
                self.assertEqual(
                    bundle["data/kingfisher.glb"], (ART / "kingfisher.glb").read_bytes()
                )
                self.assertEqual(
                    bundle["data/bank.webp"], (ART / "stills/bank.webp").read_bytes()
                )
                self.assertEqual(
                    bundle["morph_clip.gd"],
                    (ROOT / "skills/realism-lab/scripts/morph_clip.gd").read_bytes(),
                )
                self.assertIn(
                    b'run/main_scene="res://start.tscn"', bundle["project.godot"]
                )
                self.assertIn(b"CC BY 4.0", bundle["README.md"])
                for name in source:
                    text = bundle[name].decode()
                    self.assertNotIn("\r", text)
                    self.assertNotIn(".local/", text)
                    for file in re.findall(r'preload\("([^"]+)"\)', text):
                        self.assertIn(file, names)
                for file in local:
                    if file.endswith("-license.txt"):
                        self.assertIn(
                            b"SIL OPEN FONT LICENSE", bundle["data/" + file].upper()
                        )
                    if file.endswith(".woff2"):
                        self.assertEqual(bundle["data/" + file][:4], b"wOF2")

    def test_nine_languages(self):
        tags = list(read_words("view"))
        words = json.loads(kit.editions())
        self.assertEqual(list(words), tags)
        self.assertEqual(len(tags), 9)
        desk = read_words("desk")
        names = set()
        for tag, entries in words.items():
            names.add(entries["name"])
            self.assertEqual(entries["name"], read_words(tag)["name"])
            self.assertEqual(entries["tuck"], read_words("transfer")[tag]["tuck"])
            self.assertEqual(entries["run"], read_words("view")[tag]["run"])
            self.assertEqual(desk[tag].keys(), desk["en"].keys())
            self.assertNotIn("\ufffd", "".join(entries.values()))
            self.assertEqual(
                len(
                    {
                        entries[key]
                        for key in ("native", "directMode", "pairedMode", "keysMode")
                    }
                ),
                4,
            )
        self.assertEqual(len(names), 9)

    def test_print_address_space(self):
        files = set()
        for name, length in (("clock", 144), ("light", 61)):
            for first in range(0, length, 4):
                f = ART / "frames" / f"{name}-{first // 4}.webp"
                data = f.read_bytes()
                files.add(f)
                self.assertEqual(data[:4], b"RIFF")
                self.assertEqual(data[8:16], b"WEBPVP8 ")
                self.assertEqual(data[23:26], b"\x9d\x01\x2a")
                w = int.from_bytes(data[26:28], "little") & 0x3FFF
                h = int.from_bytes(data[28:30], "little") & 0x3FFF
                self.assertEqual((w, h), (1920, 768 * min(4, length - first)))
        actual = set((ART / "frames").glob("clock-*.webp")) | set(
            (ART / "frames").glob("light-*.webp")
        )
        self.assertEqual(files, actual)
        self.assertEqual(len(files), 52)


if __name__ == "__main__":
    unittest.main()
