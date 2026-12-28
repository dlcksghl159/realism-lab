"""Exercise the boundaries between the portable skill, project, game export and films."""

from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "docs/media/harbor"
sys.path.insert(0, str(ROOT / "tools"))
import package_farwater as game  # noqa: E402


def video_time(time):
    h, m, seconds = time.split(":")
    return float(seconds) + 60 * int(m) + 3600 * int(h)


class Farwater(unittest.TestCase):
    def test_clean_project_package(self):
        known = set(game.members())
        self.assertEqual(len(known), 148)
        self.assertEqual(len(list(game.members())), len(known))
        self.assertTrue(
            {"LICENSE", "README.md", "CREDITS.md", "project.godot", "main.tscn"}
            <= known
        )
        self.assertTrue(
            {"art/barlow-license.txt", "art/instrument-license.txt"} <= known
        )
        self.assertFalse(
            any(".godot/" in name or "credentials" in name for name in known)
        )
        with TemporaryDirectory() as folder:
            first = game.package(Path(folder) / "a")
            self.assertEqual(first, game.package(Path(folder) / "b"))
            with ZipFile(Path(folder) / "b" / "farwater-godot.zip") as z:
                self.assertEqual(
                    set(z.namelist()), {"farwater-godot/" + key for key in known}
                )
                self.assertIsNone(z.testzip())
                for name in known:
                    blob = z.read("farwater-godot/" + name)
                    self.assertEqual(blob, game.read(name))
                    if name.endswith((".tscn", ".gd", ".godot")):
                        for target in re.findall(r'"res://([^"%]+)"', blob.decode()):
                            self.assertIn(target, known, name)
                    if name.endswith((".glb", ".wav", ".png", ".webp", ".woff2")):
                        self.assertIn(name + ".import", known)
                    if name.endswith((".gd", ".gdshader")):
                        self.assertIn(name + ".uid", known)

    def test_no_unrecorded_art(self):
        for folder in ("art", "audio", "src", "shaders"):
            source = game.SOURCE / folder
            checked = {name for name in game.members() if name.startswith(folder + "/")}
            project = {
                path.relative_to(game.SOURCE).as_posix()
                for path in source.iterdir()
                if path.is_file() and not path.name.startswith(".")
            }
            self.assertEqual(project, checked)

    def test_frames_and_caption_intervals(self):
        for name, count in (("crossing", 326), ("farwater", 768)):
            buf = (MEDIA / (name + ".mp4")).read_bytes()
            self.assertLess(len(buf), 23000000)
            self.assertEqual(buf[4:8], b"ftyp")
            self.assertLess(buf.index(b"moov"), buf.index(b"mdat"))
            # The published H.264 stream has one video sample per frame.
            index = buf.index(b"stsz")
            self.assertEqual(int.from_bytes(buf[index + 12 : index + 16], "big"), count)
            self.assertIn(b"avc1", buf[:index])
            self.assertIn(b"mp4a", buf[: buf.index(b"mdat")])
            blocks = (
                (MEDIA / (name + ".vtt"))
                .read_text(encoding="utf8")
                .strip()
                .split("\n\n")
            )
            self.assertEqual(blocks[0], "WEBVTT")
            self.assertGreaterEqual(len(blocks), 9)
            last = 0
            for block in blocks[1:]:
                stamp, caption = block.split("\n", 1)
                start, end = map(video_time, stamp.split(" --> "))
                self.assertTrue(last <= start < end <= count / 30)
                self.assertTrue(caption.strip())
                last = end

    def test_home_preview_and_matching_stills(self):
        preview = (MEDIA / "crossing-preview.webp").read_bytes()
        self.assertEqual(preview[8:12], b"WEBP")
        self.assertLess(len(preview), 5_000_000)
        at = 12
        duration = count = 0
        while at < len(preview):
            length = int.from_bytes(preview[at + 4 : at + 8], "little")
            if preview[at : at + 4] == b"ANMF":
                duration += int.from_bytes(preview[at + 20 : at + 23], "little")
                count += 1
            at += 8 + length + (length & 1)
        self.assertEqual(at, len(preview))
        self.assertEqual(count, 112)
        self.assertLess(abs(duration - 1000 * count / 15), 2)
        for key in (
            "sun",
            "reflection",
            "shore",
            "trees",
            "boots",
            "marker",
            "portrait",
        ):
            sizes = []
            for suffix in ("-a.webp", "-b.webp"):
                image = (MEDIA / (key + suffix)).read_bytes()
                self.assertEqual(image[8:16], b"WEBPVP8 ")
                sizes.append(
                    tuple(
                        int.from_bytes(image[i : i + 2], "little") & 16383
                        for i in (26, 28)
                    )
                )
            self.assertEqual(sizes[0], sizes[1])
            self.assertEqual(
                sizes[0], (2240, 1260) if key == "portrait" else (1600, 900)
            )


if __name__ == "__main__":
    unittest.main()
