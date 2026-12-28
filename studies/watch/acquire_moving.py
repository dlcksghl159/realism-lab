"""Collect the Godot 4.8 path trials or verify their exact capture in a private cache."""

import argparse
from gzip import compress, decompress
from hashlib import sha256
from itertools import product
from pathlib import Path
import json
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "studies/landing"))
from runtime import RATES, ENGINES, hashes, invoke

LIB = ROOT / "skills/realism-lab/scripts/track_xz.gd"
SOURCES = [
    HERE / "moving-plan.md",
    HERE / "moving.gd",
    HERE / "acquire_moving.py",
    LIB,
    ROOT / "studies/landing/runtime.py",
    ROOT / "studies/landing/acquire.py",
]


def capture(godot, save):
    dest = (HERE / "moving") if save else ROOT / ".local/watch/moving"
    dest.mkdir(parents=True, exist_ok=True)
    (ROOT / ".local/landing").mkdir(parents=True, exist_ok=True)
    record = {"inputs": hashes(SOURCES), "raw": {}}
    for key, rate in product(ENGINES, RATES):
        name = f"{key}-{rate}.jsonl.gz"
        raw = invoke(godot, HERE / "moving.gd", [LIB], key, rate, rate * 5 + 52)
        assert raw.count(b"\n") == rate * 5 * 192 + 2
        record["raw"][name] = sha256(raw).hexdigest()
        gz = compress(raw, compresslevel=7, mtime=0)
        (dest / name).write_bytes(gz)
        print(name, len(gz), sha256(raw).hexdigest()[:14], flush=True)
    (dest / "manifest.json").write_bytes(
        (json.dumps(record, indent=2, sort_keys=True) + "\n").encode()
    )
    if not save:
        original = json.loads((HERE / "moving/manifest.json").read_bytes())
        if original != record:
            raise ValueError(
                "Traces changed. Inspect .local/watch/moving before accepting."
            )


def records(folder):
    manifest = json.loads((folder / "manifest.json").read_bytes())
    assert manifest["inputs"] == hashes(SOURCES)
    assert len(manifest["raw"]) == len(RATES) * len(ENGINES)
    for key, rate in product(ENGINES, RATES):
        name = f"{key}-{rate}.jsonl.gz"
        raw = decompress((folder / name).read_bytes())
        assert sha256(raw).hexdigest() == manifest["raw"][name]
        rows = iter(raw.splitlines())
        layout = json.loads(next(rows))
        assert len(layout) == 192
        runs = [[] for row in layout]
        for tick in range(5 * rate):
            for index, path in enumerate(runs):
                data = json.loads(next(rows))
                assert data[:2] == [index, tick] and len(data) == 21
                path.append(data)
        meta = json.loads(next(rows))
        assert (
            meta["state"] == ENGINES[key][1]
            and meta["rate"] == rate
            and next(rows, None) is None
        )
        yield key, rate, dict(zip(map(tuple, layout), runs))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--godot", default="godot")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    capture(args.godot, args.write)
