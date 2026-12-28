"""Collect ten seconds of following, keeping full captures in a local cache."""

from gzip import compress, decompress
from hashlib import sha256
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from acquire_moving import HERE, ROOT, LIB, RATES, hashes, invoke
import ready

ROUTE = LIB.with_name("route_queue.gd")
CACHE = ROOT / ".local/watch/follow"
FILES = [
    *ready.FILES,
    ROUTE,
    HERE / "follow.gd",
    HERE / "follow-plan.md",
    HERE / "acquire_follow.py",
]


def collect(godot):
    CACHE.mkdir(parents=True, exist_ok=True)
    (ROOT / ".local/landing").mkdir(exist_ok=True, parents=True)
    record = {"inputs": hashes(FILES), "raw": {}}
    with TemporaryDirectory() as project:
        path = Path(project) / "moving.gd"
        path.write_bytes(ready.patched(False).encode())
        for rate in RATES:
            raw = invoke(
                godot,
                HERE / "follow.gd",
                [LIB, ROUTE, path],
                "jolt",
                rate,
                10 * rate + 196,
            )
            assert raw.count(b"\n") == rate * 3840 + 2
            digest = sha256(raw).hexdigest()
            record["raw"][str(rate)] = digest
            (CACHE / f"{rate}.gz").write_bytes(compress(raw, compresslevel=5, mtime=0))
            print(rate, len(raw), digest[:14], flush=True)
    (CACHE / "manifest.json").write_bytes(
        (json.dumps(record, indent=2, sort_keys=True) + "\n").encode()
    )


def paths(rate, raw, manifest):
    assert manifest["inputs"] == hashes(FILES)
    data = decompress(raw)
    assert sha256(data).hexdigest() == manifest["raw"][str(rate)]
    rows = iter(data.splitlines())
    layout = json.loads(next(rows))
    assert len(layout) == 384
    runs = [[] for _ in layout]
    for t in range(rate * 10):
        for i, run in enumerate(runs):
            row = json.loads(next(rows))
            assert len(row) == 13 and row[0] == i and row[1] == t
            run.append(row)
    meta = json.loads(next(rows))
    assert meta["rate"] == rate and meta["state"] == "JoltPhysicsDirectBodyState3D"
    assert next(rows, None) is None
    return dict(zip(map(tuple, layout), runs))


if __name__ == "__main__":
    import sys

    collect(sys.argv[1])
