"""Read both imported vertex buffers and data textures. No screenshots or GPU needed."""

import argparse
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import numpy as np
from scipy.spatial import cKDTree
from verify import audit

HERE = Path(__file__).parent.resolve()
ROOT = HERE.parents[2]
TOL = np.asarray([0.000003] * 3 + [1.0] * 6)
CHANNELS = ("positionMM", "colourByte", "visibilityByte", "roughnessByte", "metalByte")


def read_native(raw, group, maps):
    def take(key, columns, dtype="<f4", items=group):
        start, size = items[key]
        return np.frombuffer(raw[start : start + size], dtype).reshape(-1, columns)

    xyz = take("points", 3)
    colour = take("color", 4)
    uv = take("uv", 2)
    index = take("index", 3, "<u4")
    tex = group["texture"]
    width, height = tex["w"], tex["h"]
    assert uv.min() >= 0 and uv.max() <= 1
    pixels = take("pixels", 3, "u1", tex)[: width * height].reshape(height, width, 3)
    assert len(maps) == 1 and np.array_equal(maps[0], pixels)
    x, y = np.clip(uv * [width, height] - 0.5, 0, [width - 1, height - 1]).T
    ix, iy = x.astype(int), y.astype(int)
    jx, jy = np.minimum(ix + 1, width - 1), np.minimum(iy + 1, height - 1)
    u, v = (x - ix)[:, None], (y - iy)[:, None]
    values = (1 - v) * ((1 - u) * pixels[iy, ix] + u * pixels[iy, jx]) + v * (
        (1 - u) * pixels[jy, ix] + u * pixels[jy, jx]
    )
    if not group["mapped"]:
        values[:, 1:] = 255
    values[:, 1:] *= [group["rough"], group["metal"]]
    material = np.rint(values[:, 1:])
    assert np.all(material[index] == material[index[:, :1]])
    return np.column_stack([xyz, colour[:, :3] * 255, values])[np.unique(index)], len(index)


def check_pair(a, b):
    # Position in metres, followed by six byte-scale values. Search within the
    # same part, including both sides of hard seams. A set check ignores duplicates.
    distance, match = cKDTree(a / TOL).query(b / TOL, p=np.inf)
    diff = np.abs(a[match] - b)
    delta = np.column_stack([diff[:, :3].max(axis=1) * 1000, diff[:, 3:6].max(axis=1), diff[:, 6:]])
    bad = np.any(np.rint(a[match, -2:]) != np.rint(b[:, -2:]), axis=1)
    return delta.max(axis=0), int(bad.sum()), int((distance > 1 + 1e-7).sum())


def analyse(project):
    report = json.loads((project / "readback.json").read_bytes())
    raw = memoryview((project / "paint.bin").read_bytes())
    result = {}
    assert len(report["models"]) == 23
    for name, pieces in report["models"].items():
        original = {}
        audit(project / "models" / name, original)
        assert pieces.keys() == original.keys(), (name, pieces.keys(), original.keys())
        peak = np.zeros(5)
        spatial = 0.0
        missed = changed = faces = zeros = points = ref = 0
        for part, groups in pieces.items():
            expected = []
            count = 0
            for values, index, maps in original[part]:
                vals = values[np.unique(index)]
                expected.append(
                    np.column_stack([vals[:, :3], vals[:, 6:9].astype(float) / 257, vals[:, 10:13]])
                )
                count += len(index)
            rows = []
            for group in groups:
                samples, n = read_native(raw, group, maps)
                count -= n
                faces += n
                rows.append(samples)
                zeros += int(group["texture"]["levels"] == 0)
            assert count == 0
            a, b = np.concatenate(expected), np.concatenate(rows)
            points += len(b)
            ref += len(a)
            for left, right in [(a, b), (b, a)]:
                spatial = max(spatial, cKDTree(left[:, :3]).query(right[:, :3])[0].max() * 1000)
                change, mismatch, outside = check_pair(left, right)
                peak = np.maximum(peak, change)
                missed += outside
                changed += mismatch
        result[name] = dict(
            nearestMM=round(float(spatial), 10),
            faces=faces,
            reference=ref,
            native=points,
            noMipSurfaces=zeros,
            outside=missed,
            differentPairs=changed,
            peak=dict(zip(CHANNELS, peak.round(10))),
        )
    return {"build": report["build"], "models": result}


def trial(exe, plain):
    with TemporaryDirectory() as tmp, ZipFile(ROOT / "dist/rolling-stock.zip") as archive:
        archive.extractall(tmp)
        project = Path(tmp) / "rolling-stock"
        if plain is not None:
            for path in (project / "models").glob("*.glb.import"):
                data = path.read_bytes()
                option = b"meshes/force_disable_compression=true\n"
                data = data.replace(option, b"")
                path.write_bytes(data + option if plain else data)
        shutil.copyfile(HERE / "paint.gd", project / "paint.gd")
        for args in [["--import"], ["--script", "paint.gd", "--quit-after", "8"]]:
            done = subprocess.run(
                [exe, "--path", str(project), "--headless", *args],
                text=True,
                encoding="utf8",
                errors="replace",
                capture_output=True,
                timeout=180,
            )
            if done.returncode or "ERROR:" in done.stdout + done.stderr:
                raise RuntimeError((done.stdout + done.stderr)[-1800:])
        return analyse(project)


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("godot")
    cli.add_argument("--write", action="store_true")
    args = cli.parse_args()
    result = {}
    for name, plain in [("initial", False), ("noCompression", True), ("kit", None)]:
        report = trial(args.godot, plain)
        result[name] = report
        rows = list(report["models"].values())
        totals = {
            key: sum(r[key] for r in rows)
            for key in ("faces", "reference", "native", "noMipSurfaces", "outside", "differentPairs")
        }
        peak = {key: max(r["peak"][key] for r in rows) for key in CHANNELS}
        print(name, report["build"], totals, peak, flush=True)
        if name != "initial":
            assert totals["differentPairs"] == 0 and totals["outside"] == 0
    path = HERE / "paint.json"
    data = (json.dumps(result, indent=2, sort_keys=True) + "\n").encode()
    if args.write:
        path.write_bytes(data)
    else:
        assert path.read_bytes() == data


if __name__ == "__main__":
    main()
