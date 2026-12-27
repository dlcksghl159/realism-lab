"""Column-major raw observations. The packing step checks exact numerical round trips."""

from argparse import ArgumentParser
from gzip import compress, decompress
from hashlib import sha256
from itertools import product
import json
from math import isfinite
from struct import Struct

from acquire import CACHE, ENGINES, HERE, RATES, signature

ROUTES = ("rest", "ferry", "turntable", "reverse", "bend")
MARKS = [(0, 0), (0.55, 0), (-1.2, 0.9), (1.44, -1.92)]
RIDE = ("built-in", "translation", "rigid", "double")
JUMP = ("full", "upward", "none", "double")
SETTLE = 12
SCHEMA = {
    "precision": "little-endian binary32, gzip, one file per backend and rate",
    "layout": "consecutive trials in cases order, column first, 12 + 3 * rate rows per trial",
    "columns": [
        "tick",
        "physical(x,y,z,cos_yaw,sin_yaw)",
        "node(x,y,z,cos_yaw,sin_yaw)",
        "one block per actor(x,y,z,vx,vy,vz,on_floor)",
    ],
    "ride": "mark then method",
    "marks_xz_m": MARKS,
    "ride_methods": RIDE,
    "jump_methods": JUMP,
}


def experiments():
    for enabled, route in product([True, False], ROUTES):
        yield dict(kind="ride", route=route, sync=enabled)
    for x, y, launch in product([-2.25, 0, 2.25], [-1.75, 0, 1.5], [3.5, 5, 6.5]):
        yield dict(kind="jump", x=x, y=y, launch=launch, sync=True)


def width(spec):
    return 11 + 7 * (len(RIDE) * len(MARKS) if spec["kind"] == "ride" else len(JUMP))


def validate(row, tick):
    assert row[0] == tick and all(map(isfinite, row))
    assert all(v in (0, 1) for v in row[17::7])
    for k in [4, 9]:
        assert abs(row[k] * row[k] + row[k + 1] * row[k + 1] - 1) < 2e-4


def raw(key, rate):
    source = CACHE / "traces" / f"{key}-{rate}.jsonl.gz"
    content = decompress(source.read_bytes())
    lines = iter(content.splitlines())
    for spec in experiments():
        assert json.loads(next(lines)) == spec
        rows = []
        for tick in range(-SETTLE, 3 * rate):
            row = json.loads(next(lines))
            assert len(row) == width(spec)
            validate(row, tick)
            rows.append(row)
        yield spec, rows
    meta = json.loads(next(lines))
    assert meta["state"] == ENGINES[key][1] and meta["rate"] == rate
    assert next(lines, None) is None
    yield None, dict(meta=meta, source_sha256=sha256(content).hexdigest())


def pack(folder):
    dest = folder / "measurements"
    dest.mkdir(parents=True, exist_ok=True)
    files = {}
    for key, rate in product(ENGINES, RATES):
        buf = bytearray()
        enc = Struct(f"<{SETTLE + 3 * rate}f")
        for spec, rows in raw(key, rate):
            if spec is None:
                meta = rows
                break
            for column in zip(*rows, strict=True):
                b = enc.pack(*column)
                assert enc.unpack(b) == column
                buf.extend(b)
        name = f"{key}-{rate}.f32.gz"
        data = compress(buf, compresslevel=8, mtime=0)
        files[name] = dict(**meta, bytes=len(buf), sha256=sha256(buf).hexdigest())
        (dest / name).write_bytes(data)
        print(name, len(data), flush=True)
    doc = dict(
        schema=SCHEMA, inputs=signature(), cases=list(experiments()), files=files
    )
    (folder / "ride.json").write_bytes((json.dumps(doc, indent=2) + "\n").encode())


def read(folder=HERE):
    table = json.loads((folder / "ride.json").read_bytes())
    assert table["inputs"] == signature()
    assert table["schema"] == json.loads(json.dumps(SCHEMA))
    assert table["cases"] == list(experiments())
    assert len(table["files"]) == len(ENGINES) * len(RATES)
    for key, rate in product(ENGINES, RATES):
        name = f"{key}-{rate}.f32.gz"
        entry = table["files"][name]
        assert (
            entry["meta"]["state"] == ENGINES[key][1] and entry["meta"]["rate"] == rate
        )
        count = SETTLE + 3 * rate
        expected = sum(width(s) * count * 4 for s in table["cases"])
        buf = decompress((folder / "measurements" / name).read_bytes())
        assert len(buf) == expected == entry["bytes"]
        assert sha256(buf).hexdigest() == entry["sha256"]
        offset = 0
        for case in table["cases"]:
            cols = []
            for _ in range(width(case)):
                col = Struct(f"<{count}f")
                cols.append(col.unpack_from(buf, offset))
                offset += col.size
            rows = list(zip(*cols, strict=True))
            for i, row in enumerate(rows):
                validate(row, i - SETTLE)
            yield key, rate, case, rows
        assert offset == len(buf)


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument(
        "--pack", action="store_true", help="Prepare the local runs in .local/landing"
    )
    args = p.parse_args()
    if args.pack:
        pack(CACHE)
    print(sum(1 for _ in read(CACHE if args.pack else HERE)), "scenes verified")
