"""Read published assets from disk. No video player or render driver needed."""

from functools import partial
from http.client import HTTPConnection
import gzip
import json
import runpy
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from threading import Thread
import unittest

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "docs" / "media" / "moon"
sys.path.insert(0, str(ROOT / "tools"))
from serve import LocalServer, Preview, interval  # noqa: E402


def seconds(value):
    h, m, s = value.split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


class MoonPage(unittest.TestCase):
    def test_only_the_workshop_inputs(self):
        api = runpy.run_path(str(ROOT / "studies/fetch.py"))
        manifest = json.loads((ROOT / "studies/assets.lock.json").read_bytes())
        sources = api["workshop_sources"](manifest)
        self.assertEqual(len(sources), 4)
        self.assertEqual(sum(len(r["files"]) for r in sources.values()), 8)
        self.assertEqual({r["license"] for r in sources.values()}, {"CC0-1.0"})
        self.assertEqual(len(manifest["bar"]["american_walnut_veneer"]["files"]), 3)
        for source in sources.values():
            for f in source["files"]:
                self.assertEqual(api["check_url"](f["url"]), f["url"])

    def test_public_drops_reflect_the_replay(self):
        data = json.loads((MEDIA / "drops.json").read_bytes())
        archive = json.loads(gzip.decompress((ROOT / "studies/moon/timing-runs.json.gz").read_bytes()))
        self.assertEqual((data["budget"], data["hz"]), (36, 120))
        self.assertEqual(len(data["runs"]), 353)
        self.assertEqual(len(archive["sweep"]), len(data["runs"]))
        for src, shown in zip(archive["sweep"], data["runs"]):
            self.assertEqual(shown["heard"], [ring[1] for ring in src["rings"]])
            self.assertEqual(shown["end"], src["end"])
            self.assertEqual(shown["by"], src["caught"])
            self.assertEqual(shown["at"], [k / 100 for k in src["from"]])
        self.assertEqual(data["runs"][83]["by"], "East")
        self.assertIsNone(data["runs"][84]["by"])
        self.assertIsNone(data["off"]["by"])
        self.assertNotIn("heard", data["off"])

    def test_movie_frames_and_sound_captions(self):
        for name, frames, count in (("moonwinder", 1104, 17), ("run", 870, 15)):
            movie = (MEDIA / (name + ".mp4")).read_bytes()
            self.assertLess(len(movie), 25_000_000)
            self.assertEqual(movie[4:8], b"ftyp")
            front = movie[: movie.index(b"mdat")]
            self.assertIn(b"moov", front)
            self.assertIn(b"mp4a", front)
            self.assertIn(b"avc1", front)
            pos = front.index(b"stsz") + 12
            self.assertEqual(int.from_bytes(front[pos : pos + 4], "big"), frames)
            head, *cues = (MEDIA / (name + ".vtt")).read_text(encoding="utf8").strip().split("\n\n")
            self.assertEqual(head, "WEBVTT")
            self.assertEqual(len(cues), count)
            last = 0
            for cue in cues:
                times, text = cue.split("\n", 1)
                start, arrow, end = times.split()[:3]
                self.assertEqual(arrow, "-->")
                self.assertTrue(last <= seconds(start) < seconds(end) <= frames / 30)
                self.assertTrue(text.strip())
                last = seconds(end)
            self.assertLess(frames / 30 - last, 0.1)

    def test_readme_loop(self):
        preview = (MEDIA / "moonwinder-preview.webp").read_bytes()
        self.assertEqual(preview[8:16], b"WEBPVP8X")
        self.assertLess(len(preview), 5_000_000)
        self.assertEqual(
            [1 + int.from_bytes(preview[k : k + 3], "little") for k in (24, 27)], [960, 540]
        )
        at = 12
        duration = count = 0
        while at < len(preview):
            length = int.from_bytes(preview[at + 4 : at + 8], "little")
            if preview[at : at + 4] == b"ANMF":
                duration += int.from_bytes(preview[at + 20 : at + 23], "little")
                count += 1
            at += 8 + length + (length & 1)
        self.assertEqual(at, len(preview))
        self.assertEqual(count, 116)
        self.assertLess(abs(duration - 1000 * count / 15), 2)

    def test_cut_and_picture_sizes(self):
        for keys, expected in (
            (("cover", "cover-deep"), (2240, 1260)),
            (("focus", "focus-deep", "run", "film", "open"), (1600, 900)),
            (("mirror-coat", "mirror-dry"), (1536, 864)),
            (("clear", "caught"), (1480, 1010)),
            (("frame-blocked45", "frame-clear62"), (1440, 900)),
            (("desk",), (1440, 1020)),
            (("square",), (1120, 1120)),
        ):
            for name in keys:
                image = (MEDIA / (name + ".webp")).read_bytes()
                self.assertEqual(image[8:16], b"WEBPVP8 ")
                size = tuple(int.from_bytes(image[i : i + 2], "little") & 16383 for i in (26, 28))
                self.assertEqual(size, expected)


class LocalSeeking(unittest.TestCase):
    def test_http_ranges(self):
        for key, result in (
            ("bytes=1-2", (1, 3)),
            ("bytes=0-0", (0, 1)),
            ("bytes=-2", (8, 10)),
            ("bytes=-", None),
            ("bytes=9-", (9, 10)),
            ("bytes=9-11", (9, 10)),
            ("bytes=10-23", (10, 10)),
            ("bytes=4-2", None),
            ("range=3-7", None),
            ("bytes=0-5,7-8", None),
            ("bytes=-11", (0, 10)),
            ("bytes=-0", (10, 10)),
        ):
            self.assertEqual(interval(key, 10), result, key)

    def test_partial_read_from_the_preview(self):
        class Quiet(Preview):
            def log_message(self, *args):
                pass

        with TemporaryDirectory() as path:
            fixture = b"0123456789"
            for kind in ("mp4", "webm"):
                (Path(path) / f"tiny.{kind}").write_bytes(fixture)
            with LocalServer(("127.0.0.1", 0), partial(Quiet, directory=path)) as server:
                th = Thread(target=server.serve_forever, kwargs={"poll_interval": 0.01}, daemon=True)
                th.start()
                try:
                    for kind in ("mp4", "webm"):
                        for method, spec, code, body, limits in [
                            ("GET", "", 200, fixture, None),
                            ("GET", "bytes=0-4", 206, b"01234", "bytes 0-4/10"),
                            ("GET", "bytes=-5", 206, b"56789", "bytes 5-9/10"),
                            ("GET", "bytes=2-5", 206, b"2345", "bytes 2-5/10"),
                            ("HEAD", "bytes=-4", 206, b"", "bytes 6-9/10"),
                            ("GET", "bytes=9-", 206, b"9", "bytes 9-9/10"),
                            ("GET", "bytes=10-", 416, b"", "bytes */10"),
                        ]:
                            conn = HTTPConnection(*server.server_address, timeout=4)
                            try:
                                conn.request(
                                    method, f"/tiny.{kind}?v=1",
                                    headers={"Range": spec} if spec else {},
                                )
                                response = conn.getresponse()
                                self.assertEqual(response.status, code)
                                if code != 416:
                                    self.assertEqual(response.getheader("Content-Type"), "video/" + kind)
                                    self.assertEqual(response.getheader("Accept-Ranges"), "bytes")
                                self.assertEqual(response.read(), body)
                                self.assertEqual(response.getheader("Content-Range"), limits)
                                length = 4 if method == "HEAD" else len(body)
                                self.assertEqual(response.getheader("Content-Length"), str(length))
                            finally:
                                conn.close()
                finally:
                    server.shutdown()
                    th.join()


if __name__ == "__main__":
    unittest.main()
