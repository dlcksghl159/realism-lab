"""Reimport the stage mesh with Godot, compare triangle positions and skyline."""

from argparse import ArgumentParser
from pathlib import Path
from shutil import which, copyfile
from struct import Struct
import subprocess
from tempfile import TemporaryDirectory

import horizon as h


def recover(executable):
    exe = Path(which(executable) or executable).resolve(strict=True)
    with TemporaryDirectory() as folder:
        path = Path(folder)
        (path / "art").mkdir()
        for name in ("Basin.glb", "Basin.glb.import"):
            copyfile(h.GLB.with_name(name), path / "art" / name)
        copyfile(h.HERE / "readback.gd", path / "readback.gd")
        (path / "project.godot").write_bytes(
            b'config_version=5\n[rendering]\nrenderer/rendering_method="gl_compatibility"\n'
        )
        for command in (
            ["--import", "--quit"],
            ["--script", "res://readback.gd", "--quit-after", "2"],
        ):
            run = subprocess.run(
                [str(exe), "--headless", "--path", str(path), *command],
                capture_output=True,
                timeout=90,
            )
            if run.returncode != 0 or b"ERROR" in run.stdout + run.stderr:
                raise RuntimeError(
                    (run.stdout[-600:] + run.stderr[:700]).decode("utf8", "replace")
                )
        return (path / "imported.bin").read_bytes()


def read(buf):
    n, f = Struct("<II").unpack_from(buf)
    assert f == 196608 and len(buf) == 8 + 12 * n + 4 * f
    points = list(Struct("<3f").iter_unpack(buf[8 : 8 + 12 * n]))
    faces = list(Struct("<3I").iter_unpack(buf[8 + 12 * n :]))
    return points, faces


def verify(executable):
    points, faces = read(recover(executable))
    source, _ = h.mesh()

    # The importer can permute vertices, split seams and reverse face winding.
    def signature(coords, conn):
        return sorted(
            tuple(sorted((coords[a], coords[b], coords[c]))) for a, b, c in conn
        )

    def indices():
        for j in range(64):
            for k in range(512):
                p = 513 * j + k
                yield p, p + 1, p + 513
                yield p + 513, p + 1, p + 514

    assert signature(points, faces) == signature(source, indices())
    edges = {tuple(sorted(e)) for a, b, c in faces for e in ((a, b), (b, c), (c, a))}
    data = h.load()
    errors = []
    for eye, ref in zip(data["views"], data["crest"], strict=True):
        errors.extend(h.compare(h.skyline(points, edges, eye), ref))
    assert max(map(abs, errors)) < 6e-5
    print(
        len(points),
        "vertices",
        len(faces),
        "matching triangles",
        len(errors),
        "directions",
        h.report(errors),
    )


if __name__ == "__main__":
    flags = ArgumentParser(description=__doc__)
    flags.add_argument("--godot", default="godot")
    verify(flags.parse_args().godot)
