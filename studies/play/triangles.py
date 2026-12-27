"""Pack the measured triangles for a WebGL viewer and replay the public file checks."""

import argparse
import hashlib
import json
import math
import struct
import zlib
from ray_scores import read, STUDY

OUT = STUDY.parents[2] / "docs" / "media" / "mesh"
RECORD = STUDY / "triangles.json"
MODES = ("source", "uniform", "guarded", "count")
STRIDE = 2048


def save(name, body):
    if isinstance(body, dict):
        body = (
            json.dumps(body, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
            + "\n"
        ).encode()
    (OUT / name).write_bytes(body)


def meta(d):
    cameras = {}
    for region in ("development", "views", "outside"):
        for key, shot in d[region].items():
            counts = {}
            for mode in MODES[1:]:
                row = d["scores"][key][mode]["all"]
                counts[mode] = [row["switched"], row["depth_only"]]
            cameras[key] = dict(region=region, shot=shot, counts=counts)
    groups = []
    for i, r in enumerate(d["groups"]):
        counts = {"source": r["triangles"]}
        counts.update({k: d["budgets"][k]["counts"][i] for k in MODES[1:]})
        groups.append(
            dict(
                id=i + 1,
                name=r["object"],
                surface=r["material"],
                family=r["rate"],
                vertices=0 if r["part"] == "lens" else r["vertices"],
                counts=counts,
            )
        )
    total = {k: sum(g["counts"][k] for g in groups) for k in MODES}
    drawn = {k: sum(g["counts"][k] for g in groups if g["vertices"]) for k in MODES}
    return dict(groups=groups, total=total, drawn=drawn, cameras=cameras)


def encode(name, a):
    import numpy as np

    rows, cols = a.shape
    matrix = np.ascontiguousarray(a, dtype="<u4")
    delta = np.diff(matrix, axis=0, prepend=np.zeros((1, cols), dtype="<u4"))
    planes = delta.view("u1").T.copy()
    body = struct.pack("<4sII", b"TRI1", rows, cols) + zlib.compress(
        planes.tobytes(), 9
    )
    save(name + ".bin", body)
    unpack = np.frombuffer(zlib.decompress(body[12:]), dtype="u1").reshape(
        cols * 4, rows
    )
    recovered = unpack.T.copy().view("<u4").cumsum(axis=0, dtype="<u4")
    assert np.array_equal(recovered, matrix)
    print(name, rows, cols, len(body), flush=True)


def build(d):
    import numpy as np
    from geometry import Mesh

    OUT.mkdir(exist_ok=True, parents=True)
    doc = meta(d)
    save("table.json", doc)
    vertices = Mesh.load()
    tags = np.repeat(
        np.arange(1, len(doc["groups"]) + 1, dtype="<u4"),
        [g["vertices"] for g in doc["groups"]],
    )
    assert len(tags) == len(vertices.attrs) and tags.max() < 1024
    normals = vertices.attrs[:, 3:6].astype(float)
    normals /= np.maximum(np.abs(normals).sum(axis=1, keepdims=True), 1.0e-14)
    flat = normals[:, :2].copy()
    back = normals[:, 2] < 0
    flat[back] = (1 - np.abs(flat[back, ::-1])) * np.where(flat[back] < 0, -1.0, 1.0)
    code = np.rint((flat * 0.5 + 0.5) * 2047.0).astype("<u4")
    data = tags + (code[:, 0] << 10) + (code[:, 1] << 21)
    packed = np.column_stack((vertices.attrs[:, :3].copy().view("<u4"), data))
    assert np.array_equal(packed[:, :3].copy().view("<f4"), vertices.attrs[:, :3])
    encode("vertices", packed)
    for mode in MODES:
        mesh = vertices if mode == "source" else Mesh.load(mode)
        assert len(mesh.tri) == doc["drawn"][mode]
        assert np.array_equal(mesh.attrs, vertices.attrs)
        assert np.all(tags[mesh.tri] == mesh.group[:, None] + 1)
        encode(mode, mesh.tri.reshape(-1, 1))
    from PIL import Image

    for pose in ("counter", "pressure", "breakfast"):
        for mode in ("uniform", "count"):
            src = (
                STUDY.parents[2] / ".local" / "bar-play" / "rays" / f"{pose}-{mode}.png"
            )
            with Image.open(src) as f:
                f.save(OUT / f"{pose}-{mode}.webp", lossless=True, method=6)
    save_record()


def save_record():
    files = {}
    for f in sorted(OUT.iterdir()):
        files[f.name] = dict(
            bytes=f.stat().st_size, sha256=hashlib.sha256(f.read_bytes()).hexdigest()
        )
    RECORD.write_bytes((json.dumps(files, indent=1) + "\n").encode())


def inspect(d):
    doc = meta(d)
    assert doc == json.loads((OUT / "table.json").read_bytes())
    assert len(doc["cameras"]) == 84
    assert doc["total"] == dict(
        source=1220217,
        uniform=365264,
        guarded=d["budgets"]["guarded"]["total"],
        count=365257,
    )
    catalog = json.loads(RECORD.read_bytes())
    expected = {"vertices.bin", "table.json"} | {mode + ".bin" for mode in MODES}
    expected |= {
        f"{pose}-{mode}.webp"
        for pose in ("counter", "pressure", "breakfast")
        for mode in ("uniform", "count")
    }
    assert set(catalog) == {f.name for f in OUT.iterdir()} == expected
    for name, entry in catalog.items():
        b = (OUT / name).read_bytes()
        assert entry == dict(bytes=len(b), sha256=hashlib.sha256(b).hexdigest())
        if name.endswith(".bin"):
            magic, rows, cols = struct.unpack("<4sII", b[:12])
            assert magic == b"TRI1" and 0 < rows <= STRIDE**2
            assert len(zlib.decompress(b[12:])) == 4 * rows * cols
            k = name[:-4]
            if k == "vertices":
                assert cols == 4 and rows == sum(g["vertices"] for g in doc["groups"])
            else:
                assert cols == 1 and rows == doc["drawn"][k] * 3
        if name.endswith(".webp"):
            assert b[:4] == b"RIFF" and b[8:16] == b"WEBPVP8L"
    rows = json.loads((STUDY / "z-buffer.json").read_bytes())
    assert set(rows) == set(d["scores"])
    errors = []
    differences = {k: [] for k in ("uniform", "guarded", "count", "mixed")}
    for key, record in rows.items():
        assert set(record) == set(d["scores"][key])
        for mode, row in record.items():
            assert row["wrong"] == row["switched"] + row["depth_only"]
            errors.append(abs(row["wrong"] - d["scores"][key][mode]["all"]["wrong"]))
            differences[mode].append(errors[-1])
    assert {k: (len(v), max(v), sum(v)) for k, v in differences.items()} == {
        "uniform": (84, 5, 126),
        "guarded": (84, 10, 147),
        "count": (84, 3, 47),
        "mixed": (84, 3, 44),
    }
    fractions = [
        1 - rows[k]["count"]["wrong"] / rows[k]["uniform"]["wrong"] for k in d["views"]
    ]
    from statistics import median

    assert round(100 * median(fractions), 6) == 97.606816
    seating = json.loads((STUDY / "seating.json").read_bytes())
    for method in ("source", "uniform", "count"):
        for name in ("pastry", "plate", "saucer", "latte", "shot"):
            probe = seating[method][name]
            assert abs(probe["gap"] - probe["witness"]) < 0.0005
            assert probe["vertices"] + 1.0e-6 >= probe["gap"]
            assert len(probe["position_xz"]) == 2 and all(
                map(math.isfinite, probe["position_xz"])
            )
    print(
        "Verified",
        len(catalog),
        "mesh files,",
        len(errors),
        "z-buffer comparisons, peak difference",
        max(errors),
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--build", action="store_true")
    data = read(STUDY / "transfer.json.gz")
    if p.parse_args().build:
        build(data)
    inspect(data)
