"""Create one isolated Godot project. Retain the binary32 bone history in column order."""

from argparse import ArgumentParser
import gzip
from hashlib import sha256
from itertools import product
import json
from pathlib import Path
import shutil
from struct import Struct
import subprocess
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / ".local/docks"
EXAMPLE = ROOT / "examples/harbor"
RATES = (24, 30, 60, 120)
PATHS = ("careful", "walk", "run", "vary", "circle", "weave")
METHODS = ("fixed", "stride", "world", "deck")
WIDTH = 129
CONFIG = """config_version=5
[application]
config/name="Gait replay"
[rendering]
renderer/rendering_method="gl_compatibility"
"""
FILES = ("src/foot.gd", "src/skipper.gd", "art/Skipper.glb", "art/Skipper.glb.import")


def trials():
    return product(RATES, PATHS, (False, True))


def inputs(game):
    files = {name: game / name for name in FILES}
    files.update(
        {name: HERE / name for name in ["capture.py", "gait.gd", "gait-plan.md"]}
    )
    return {
        n: sha256(
            f.read_bytes()
            if n.endswith(".glb")
            else f.read_bytes().replace(b"\r\n", b"\n")
        ).hexdigest()
        for n, f in files.items()
    }


def run(bin_path, game):
    CACHE.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory(dir=CACHE) as tmp:
        project = Path(tmp)
        for f in FILES:
            out = project / f
            out.parent.mkdir(exist_ok=True, parents=True)
            shutil.copyfile(game / f, out)
        shutil.copyfile(HERE / "gait.gd", project / "gait.gd")
        (project / "project.godot").write_bytes(CONFIG.encode())
        for args in [
            ["--import", "--quit"],
            ["--script", "res://gait.gd", "--quit-after", "3"],
        ]:
            cmd = [bin_path, "--headless", "--path", str(project), *args]
            proc = subprocess.run(
                cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=180
            )
            if proc.returncode or b"ERROR" in proc.stderr or b"ERROR" in proc.stdout:
                raise RuntimeError(
                    (proc.stdout[:600] + proc.stderr[:1300]).decode("utf8", "replace")
                )
        version = (
            proc.stdout.decode("utf8", "replace")
            .split("gait ")[-1]
            .strip()
            .splitlines()[0]
        )
        assert len(version) == 40
        raw = (project / "gait.f32").read_bytes()
    return raw, version


def capture(exe, game, out):
    path = shutil.which(exe)
    if not path:
        raise FileNotFoundError(exe)
    raw, commit = run(str(Path(path).resolve()), game)
    body = bytearray()
    sample = Struct(f"<{WIDTH}f")
    start = 0
    for hz, route, moving in trials():
        col = Struct(f"<{8 * hz}f")
        end = start + sample.size * hz * 8
        rows = list(sample.iter_unpack(raw[start:end]))
        assert len(rows) == 8 * hz
        for column in zip(*rows, strict=True):
            data = col.pack(*column)
            assert col.unpack(data) == column
            body.extend(data)
        start = end
    assert len(body) == len(raw) == start
    out.mkdir(exist_ok=True, parents=True)
    (out / "gait.f32.gz").write_bytes(gzip.compress(body, compresslevel=8, mtime=0))
    metadata = dict(
        engine=commit,
        inputs=inputs(game),
        raw_row_sha256=sha256(raw).hexdigest(),
        sha256=sha256(body).hexdigest(),
        format="gzip, little-endian binary32, 8 * Hz rows per case stored column first",
        order="rate, path, stationary then moving",
        hz=RATES,
        paths=PATHS,
        methods=METHODS,
        columns=[
            "tick",
            "deck(x,z,cos_yaw,sin_yaw)",
            "root(local_x,local_z,speed,local_yaw)",
            "for each method: hip height, phase, then left and right",
            "per foot: flat,clamp,hip_xyz,knee_xyz,ankle_xyz,sole_xyz",
        ],
    )
    (out / "gait.json").write_bytes((json.dumps(metadata, indent=2) + "\n").encode())
    print(
        "Godot",
        commit,
        "samples",
        len(raw) // sample.size,
        "bytes",
        len(body),
        metadata["sha256"],
    )


def read(folder=HERE, game=EXAMPLE):
    manifest = json.loads((folder / "gait.json").read_bytes())
    assert manifest["inputs"] == inputs(game)
    buf = gzip.decompress((folder / "gait.f32.gz").read_bytes())
    assert sha256(buf).hexdigest() == manifest["sha256"]
    sample = Struct(f"<{WIDTH}f")
    digest = sha256()
    start = 0
    for hz, path, moving in trials():
        col = Struct(f"<{8 * hz}f")
        cols = []
        for _ in range(WIDTH):
            cols.append(col.unpack_from(buf, start))
            start += col.size
        rows = list(zip(*cols, strict=True))
        for row in rows:
            digest.update(sample.pack(*row))
        yield hz, path, moving, rows
    assert start == len(buf) and digest.hexdigest() == manifest["raw_row_sha256"]


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--godot", default="godot")
    p.add_argument(
        "--version",
        type=str,
        default="current",
        help="Current project or named historical snapshot",
    )
    args = p.parse_args()
    if not args.version.replace("-", "").isalnum():
        p.error("expected simple version name")
    game = EXAMPLE if args.version == "current" else HERE / "snapshot" / args.version
    out = CACHE / args.version
    capture(args.godot, game, out)
    print(sum(1 for _ in read(out, game)), "scenarios verified")
