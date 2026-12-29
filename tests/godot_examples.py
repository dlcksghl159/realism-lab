"""Run trusted GDScript samples from an installed skill folder. Needs a Godot binary."""

import argparse
import json
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
from tempfile import TemporaryDirectory
from textwrap import indent

HERE = Path(__file__).resolve().parent
SKILL = HERE.parent / "skills/realism-lab"


def triangle():
    positions = [-1, 0, 0, 0, 1, 0, 1, 0, 0]
    body = struct.pack("<17f", *positions, 0, 1, 0, 0, 0, 1, 0, 0)
    obj = dict(
        asset={"version": "2.0"},
        scene=0,
        scenes=[dict(nodes=[0])],
        nodes=[dict(mesh=0, name="Probe")],
        meshes=[dict(primitives=[dict(attributes=dict(POSITION=0))])],
        buffers=[dict(byteLength=len(body))],
        bufferViews=[
            dict(buffer=0, byteOffset=k, byteLength=n)
            for k, n in [(0, 36), (36, 8), (44, 24)]
        ],
        accessors=[
            dict(
                bufferView=0,
                componentType=5126,
                count=3,
                type="VEC3",
                min=[-1, 0, 0],
                max=[1, 1, 0],
            ),
            dict(
                bufferView=1,
                componentType=5126,
                count=2,
                type="SCALAR",
                min=[0],
                max=[1],
            ),
            dict(bufferView=2, componentType=5126, count=2, type="VEC3"),
        ],
        animations=[
            dict(
                name="Drift",
                samplers=[dict(input=1, output=2)],
                channels=[dict(sampler=0, target=dict(node=0, path="translation"))],
            )
        ],
    )
    meta = json.dumps(obj).encode()
    meta += b" " * (-len(meta) % 4)
    return (
        struct.pack(
            "<4s4I", b"glTF", 2, 28 + len(meta) + len(body), len(meta), 0x4E4F534A
        )
        + meta
        + struct.pack("<2I", len(body), 0x004E4942)
        + body
    )


def morph_triangle():
    body = bytearray()
    views = []
    accessors = []

    def add(kind, values):
        raw = struct.pack(f"<{len(values)}f", *values)
        width = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[kind]
        axes = [values[a::width] for a in range(width)]
        i = len(views)
        views.append(dict(buffer=0, byteOffset=len(body), byteLength=len(raw)))
        accessors.append(
            dict(
                bufferView=i,
                componentType=5126,
                count=len(values) // width,
                type=kind,
                min=list(map(min, axes)),
                max=list(map(max, axes)),
            )
        )
        body.extend(raw)
        return i

    xyz = add("VEC3", [0, 0, 0, 1, 0, 0, 0, 1, 0])
    up = add("VEC3", [0, 0, 1] * 3)
    prim = dict(
        attributes=dict(POSITION=xyz, NORMAL=up),
        targets=[
            dict(
                POSITION=add("VEC3", [0.5, 0, 0] * 3),
                NORMAL=add("VEC3", [0.7, 0, -0.1] * 3),
            ),
            dict(
                POSITION=add("VEC3", [0, -0.25, 0] * 3),
                NORMAL=add("VEC3", [-0.5, 0.6, -0.6] * 3),
            ),
        ],
    )
    times = add("SCALAR", [0, 1])
    data = dict(
        asset={"version": "2.0"},
        scene=0,
        scenes=[dict(nodes=[0])],
        nodes=[dict(name="Panel", mesh=0)],
        meshes=[
            dict(
                primitives=[prim],
                weights=[0.2, 0.4],
                extras=dict(targetNames=["Bend", "Push"]),
            )
        ],
        bufferViews=views,
        accessors=accessors,
        animations=[
            dict(
                name="Turn",
                samplers=[
                    dict(
                        input=add("SCALAR", [0.25, 0.75, 1.25]),
                        output=add("SCALAR", [0.2, 0.4, 0.8, 0.2, 0.4, 0.8]),
                    ),
                    dict(input=times, output=add("VEC3", [0, 0, 0, 1, 0, 0])),
                    dict(input=times, output=add("VEC4", [0, 0, 0, 1, 0, 0, 1, 0])),
                    dict(
                        input=add("SCALAR", [0, 10, 10.125]),
                        output=add("VEC3", [1, 1, 1, 0.25, 0.25, 0.25, 1, 1, 1]),
                        interpolation="STEP",
                    ),
                ],
                channels=[
                    dict(sampler=i, target=dict(node=0, path=field))
                    for i, field in enumerate(
                        ("weights", "translation", "rotation", "scale")
                    )
                ],
            )
        ],
        buffers=[dict(byteLength=len(body))],
    )
    meta = json.dumps(data).encode()
    meta += b" " * (-len(meta) % 4)
    return (
        struct.pack(
            "<4s4I", b"glTF", 2, 28 + len(meta) + len(body), len(meta), 0x4E4F534A
        )
        + meta
        + struct.pack("<2I", len(body), 0x004E4942)
        + body
    )


def test(engine, skill):
    snippets = {}
    for p in (skill / "references").glob("*.md"):
        for block in re.findall(
            r"^```gdscript\n([\s\S]+?)^```$", p.read_text(encoding="utf8"), re.M
        ):
            if p.stem in snippets:
                raise ValueError("Add a separate sample test")
            snippets[p.stem] = block
    if set(snippets) != {
        "impact",
        "hud",
        "keys",
        "platforms",
        "skin",
        "strike",
        "visible",
        "linear",
        "carrier",
    }:
        raise ValueError("GDScript coverage")
    snippets["impact"] = "extends RefCounted\nfunc check_hit() -> void:\n" + indent(
        snippets["impact"], "    "
    )
    with TemporaryDirectory() as folder:
        project = Path(folder)
        (project / "project.godot").write_text(
            'config_version=5\n[application]\nconfig/name="Skill examples"\n',
            encoding="utf8",
        )
        (project / "sample.glb").write_bytes(triangle())
        (project / "morph.glb").write_bytes(morph_triangle())
        (project / "scripts").mkdir()
        for p in (skill / "scripts").glob("*.gd"):
            shutil.copyfile(p, project / "scripts" / p.name)
        for k, source in snippets.items():
            (project / (k + ".gd")).write_text(source, encoding="utf8")
        shutil.copyfile(HERE / "recipes.gd", project / "recipes.gd")
        result = subprocess.run(
            [
                engine,
                "--headless",
                "--path",
                project,
                "--fixed-fps",
                "60",
                "--quit-after",
                "180",
                "--script",
                "res://recipes.gd",
            ],
            capture_output=True,
            text=True,
            timeout=20,
        )
        print(result.stdout, result.stderr, sep="")
        if (
            result.returncode
            or "ERROR:" in result.stderr
            or "Passed HUD" not in result.stdout
        ):
            raise SystemExit("One or more samples failed")


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--skill", default=SKILL, type=Path)
    cli.add_argument("--godot", default=os.environ.get("GODOT", "godot"))
    options = cli.parse_args()
    test(options.godot, options.skill)
