"""Replay the waypoint and UI bounds, or reacquire them in Chromium."""

import argparse
from collections import Counter
from contextlib import contextmanager
from functools import partial
import gzip
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import itertools
import json
import os
from pathlib import Path
import subprocess
from threading import Thread

from marker_scores import CACHE, HERE, LOCK, ROOT, evaluate, score, sheet


@contextmanager
def serve(original):
    class Handler(SimpleHTTPRequestHandler):
        def translate_path(self, path):
            dest = super().translate_path(path)
            if original and Path(dest) == ROOT / "docs/route/route.css":
                return str(ROOT / "web/route/route.css")
            return dest

        def log_message(self, *args):
            pass

    class Server(ThreadingHTTPServer):
        request_queue_size = 128

    handler = partial(Handler, directory=str(ROOT / "docs"))
    with Server(("127.0.0.1", 0), handler) as httpd:
        thread = Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{httpd.server_port}/"
        finally:
            httpd.shutdown()
            thread.join()


def acquire():
    def run(key, *flags):
        subprocess.run(
            ["node", str(HERE / key), *flags],
            cwd=ROOT,
            env=dict(os.environ, LAB_URL=site),
            check=True,
        )

    for original in (False, True):
        with serve(original) as site:
            if original:
                run("signs.mjs")
            run("signs.mjs", "--test")
            if not original:
                (CACHE / "markers.json.gz").replace(CACHE / "markers-release.json.gz")
            flag = ["--original"] if original else []
            run("arrange.mjs", *flag)
            run("arrange.mjs", "--edge", *flag)
    layouts = {}
    for part in ("", "edge-"):
        for style in ("original", "release"):
            key = part + style
            layouts[key] = json.loads((CACHE / f"layout-{key}.json").read_bytes())
    raw = json.dumps(layouts, separators=(",", ":")).encode()
    (CACHE / "layout.json.gz").write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))


def inspect_layouts(data):
    order = list(
        itertools.product(
            ("keyboard", "gamepad", "touch"),
            "goal pickup sorting fork belt bridge return deliver reset arrive".split(),
            (False, True),
        )
    )
    seen = set()
    for part, n in [("", 45), ("edge-", 248)]:
        sample = None
        for style in ("original", "release"):
            key = part + style
            assert data[key]["browser"]
            rows = data[key]["sizes"]
            sizes = {(x["width"], x["height"]) for x in rows}
            assert len(sizes) == len(rows) == n and not (seen & sizes)
            if sample is not None:
                assert sizes == sample
            sample = sizes
            for group in rows:
                assert [
                    (x["device"], x["name"], x["notify"]) for x in group["rows"]
                ] == order
            errors = [x["errors"] for r in rows for x in r["rows"] if x["errors"]]
            counts = Counter((a, b) for row in errors for a, b, *_ in row)
            print(key, n, n * len(order), len(errors), dict(counts))
            if style == "release":
                assert not errors
        seen |= sample


def replay(folder):
    def read(name):
        return json.loads(gzip.decompress((folder / (name + ".json.gz")).read_bytes()))

    inspect_layouts(read("layout"))
    for name in ("markers-pilot", "markers", "markers-release"):
        doc = read(name)
        result = score(doc, name.endswith("pilot"))
        print(name, doc["browser"], result["shots"], result["overall"])
        assert result["passed"]
        assert not result["overall"]["new"]["player"]
        for look in sorted({s["look"] for s in doc["shots"]}):
            view = evaluate([s for s in doc["shots"] if s["look"] == look])
            print(look, view["eligible"], view["new"])


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--acquire",
        action="store_true",
        help="Use local Playwright Chromium and esbuild",
    )
    p.add_argument(
        "--local", action="store_true", help="Read your measurements from .local/route"
    )
    args = p.parse_args()
    if sheet() != json.loads(LOCK.read_bytes()):
        raise ValueError("The study code or its original inputs changed")
    if args.acquire:
        acquire()
    replay(CACHE if args.local or args.acquire else HERE)
