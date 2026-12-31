"""Apply the 28 Godot joint transforms to the wool model. Blender 4.5 LTS."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / "studio"))

# Map Godot metres X, Y, Z into the studio's X, -Z, Y, still in metres.
C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
CASES = (
    ("run", "plain", "run"),
    ("plain", "plain", "entry"),
    ("restart", "restart", "entry"),
    ("full", "full", "entry"),
)


def converted(flat):
    rotation = Matrix([flat[i : i + 3] for i in (3, 6, 9)]).transposed()
    matrix = (C @ rotation @ C.transposed()).to_4x4()
    matrix.translation = C @ Vector(flat[:3])
    return matrix


def rows(m):
    return [list(row) for row in m]


def place(capture, joints):
    assert set(capture) == set(joints)
    for key, node in joints.items():
        parent, local, _ = capture[key]
        assert (node.parent.name if node.parent else "") == parent
        node.rotation_mode = "QUATERNION"
        node.matrix_basis = converted(local)
    bpy.context.view_layer.update()
    result = {}
    for key, node in joints.items():
        world = node.matrix_world
        expected = converted(capture[key][2])
        assert (world.translation - expected.translation).length < 1e-7
        assert (
            max(abs(v) for row in world.to_3x3() - expected.to_3x3() for v in row)
            < 2e-6
        )
        result[key] = rows(world)
    return result


def main():
    import felt
    import fluff
    import model
    import show

    parser = argparse.ArgumentParser()
    parser.add_argument("--input", type=Path, default=HERE / "poses.json")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--device", default="CPU")
    parser.add_argument("--angle", type=float, default=8)
    parser.add_argument("--samples", type=int, default=64)
    parser.add_argument("--size", type=int, default=1120)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    args.width = 112.0
    args.camera = "side"
    args.out.mkdir(exist_ok=False, parents=True)
    poses = json.loads(args.input.read_bytes())
    scene = felt.configure(13, args.samples, args.device)
    model.make("full")
    fibers = fluff.dress()
    show.light_rig()
    view = show.aim(scene, args)
    scene.render.film_transparent = True
    summary = dict(
        blender=bpy.app.version_string,
        device=args.device,
        seed=13,
        samples=args.samples,
        fibers=fibers,
        view=view,
        size=args.size,
        frames={},
    )
    for name, source, state in CASES:
        joints = place(poses[source][state], felt.JOINTS)
        summary["camera"] = rows(scene.camera.matrix_world)
        path = args.out / (name + ".png")
        scene.render.filepath = str(path.resolve())
        bpy.ops.render.render(write_still=True)
        summary["frames"][name] = dict(
            joints=joints, png=sha256(path.read_bytes()).hexdigest()
        )
        print(name, "rendered with", fibers, "strands", flush=True)
    (args.out / "worlds.json").write_text(
        json.dumps(summary, separators=(",", ":")) + "\n", encoding="utf8"
    )


if __name__ == "__main__":
    main()
