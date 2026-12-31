"""Compare three GOP choices in new browser instances without replacing a movie."""
import argparse
from contextlib import contextmanager
import os
from pathlib import Path
import subprocess
import sys
import threading
from urllib.parse import urlsplit

from check import ROOT, HERE, FILMS, encode, source, probe, require

sys.path.append(str(ROOT / "tools"))
from serve import LocalServer, Preview


MOVIES = tuple(zip(FILMS[1:4], (22, 22, 18), strict=True))
# Alternate the run order so each option occurs in each slot once.
ORDERS = (("standard", "b1", "b0"), ("b0", "standard", "b1"), ("b1", "b0", "standard"))


def name(film, crf, variant):
    if variant == "original":
        return Path(film.path).name
    if variant == "standard":
        return film.output(crf)
    return Path(film.path).stem + "-" + variant + ".mp4"


def build(root):
    root.mkdir(parents=True, exist_ok=False)
    for film, crf in MOVIES:
        raw = source(film)
        for variant in ORDERS[0]:
            target = root / name(film, crf, variant)
            frames = None if variant == "standard" else int(variant[1:])
            encode(film, raw, crf, target, bframes=frames)
            require(probe(film, raw) == probe(film, target.read_bytes()), target)


@contextmanager
def movies(root, variant, reserve):
    selected = MOVIES[-1:] if reserve else MOVIES
    items = {f.path[4:]: name(f, crf, variant) for f, crf in selected}
    for n in items.values():
        require((root / n).is_file(), n)

    class Trial(Preview):
        def __init__(self, *args):
            super().__init__(*args, directory=root)

        def do_GET(self):
            p = urlsplit(self.path).path
            if p not in items:
                self.send_error(404)
                return
            self.path = "/" + items[p]
            super().do_GET()

        def do_HEAD(self):
            self.send_error(405)

        def log_message(self, *args):
            pass

    with LocalServer(("127.0.0.1", 0), Trial) as server:
        task = threading.Thread(target=server.serve_forever, daemon=True)
        task.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            task.join()


def run(folder, passes, target, reserve):
    orderings = list(ORDERS[:passes])
    if reserve:
        film, crf = MOVIES[-1]
        copy = folder / name(film, crf, "original")
        if not copy.exists():
            with copy.open("xb") as stream:
                stream.write(source(film))
        require(copy.read_bytes() == source(film), "Wrong control")
        orderings.append(("original",))
    with target.open("x", encoding="utf-8", newline="") as out:
        print("pass", "group", "engine", "file", "tick", "seek", "present", "offset",
              "seen", "expected", "max_error", sep="\t", file=out)
        for index, order in enumerate(orderings, start=1):
            for variant in order:
                with movies(folder, variant, reserve) as url:
                    env = dict(os.environ, LAB_URL=url, LAB_VERBOSE="1")
                    lines = subprocess.check_output(
                        ["node", HERE / "watch.mjs", "--reserve" if reserve else "--pointers"],
                        env=env, cwd=ROOT, encoding="utf8", timeout=300
                    ).splitlines()
                values = [s for s in lines if s.count("\t") == 8]
                require(len(values) == (24 if reserve else 36), lines[-1])
                for line in values:
                    print(index, variant, line, sep="\t", file=out)
                out.flush()
                print(index, variant, lines[-1], flush=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path)
    cli.add_argument("--build", action="store_true")
    cli.add_argument("--passes", choices=[1, 2, 3], type=int, default=3)
    cli.add_argument("--out", required=True, type=Path)
    cli.add_argument("--reserve", action="store_true")
    args = cli.parse_args()
    root = args.folder.resolve()
    if args.build:
        build(root)
    run(root, args.passes, args.out, args.reserve)
