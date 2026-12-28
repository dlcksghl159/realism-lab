"""Sample evaluated surface intersections in Blender background mode. See references/clearance.md."""

import argparse
from itertools import product, combinations
import json
import math
from pathlib import Path
import sys


def arguments(argv):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--asset", type=Path, help="Import a trusted local GLB into an empty background scene"
    )
    p.add_argument("--fps", type=int, default=60, help="Timeline rate for --asset")
    choice = p.add_mutually_exclusive_group(required=True)
    choice.add_argument("--list", action="store_true")
    choice.add_argument("--a", nargs="+")
    choice.add_argument("--pairs", type=Path, help="JSON array of named pairs")
    p.add_argument("--b", nargs="+")
    p.add_argument("--frames", type=float, nargs=2, metavar=("START", "END"))
    p.add_argument(
        "--samples", type=int, default=61, help="Equally spaced, including both ends"
    )
    p.add_argument(
        "--rigid", action="store_true", help="Reuse unchanged transforms only on rigid meshes"
    )
    p.add_argument("--out", type=Path)
    p.add_argument("--replace", action="store_true")
    args = p.parse_args(argv)
    if bool(args.a) != bool(args.b):
        p.error("Supply both --a and --b or use --pairs")
    if not 1 <= args.fps <= 1000 or not 2 <= args.samples <= 100000:
        p.error("Expected fps in 1..1000 and samples in 2..100000")
    if args.out and (
        args.out.suffix.lower() != ".json" or (args.out.exists() and not args.replace)
    ):
        p.error("Use a new .json report name or explicitly pass --replace")
    if args.pairs and args.out and args.pairs.resolve() == args.out.resolve():
        p.error("Keep the report separate from the pair specification")
    return args


def sample_times(start, end, n):
    if type(n) is not int or not 2 <= n <= 100000:
        raise ValueError("Sample count must be an integer from 2 to 100000")
    if (
        not math.isfinite(start + end)
        or start >= end
        or min(start, end) < -1048574
        or max(start, end) > 1048574
    ):
        raise ValueError("Pass an increasing finite range")
    return [start + (end - start) * i / (n - 1) for i in range(n)]


def checked_pairs(pairs, names):
    if not isinstance(pairs, list) or not pairs:
        raise ValueError("Supply a nonempty list of pairs")
    seen = set()
    for item in pairs:
        if not isinstance(item, dict) or set(item) != {"label", "a", "b"}:
            raise ValueError("Each pair needs label, a and b")
        label, a, b = item["label"], item["a"], item["b"]
        if not isinstance(label, str) or not label.strip() or label in seen:
            raise ValueError("Use unique, nonempty pair labels")
        seen.add(label)
        for group in (a, b):
            if (
                not isinstance(group, list)
                or not group
                or any(not isinstance(k, str) or k not in names for k in group)
                or len(set(group)) != len(group)
            ):
                raise ValueError(f"{label} needs unique mesh names in each list. Check --list")
        if set(a) & set(b):
            raise ValueError(f"{label} compares a mesh with itself")
    return pairs


def coverage(pairs, names):
    """All direct pair tests. List nearby omissions without enumerating an entire scene."""
    named = {k for p in pairs for k in p["a"] + p["b"]}
    if len(named) > 256:
        raise ValueError("Inspect up to 256 named objects at a time")
    tested = {tuple(sorted((a, b))) for p in pairs for a, b in product(p["a"], p["b"])}
    others = [p for p in combinations(sorted(named), 2) if p not in tested]
    return dict(
        tested=sorted(tested),
        unpaired_within_selection=others,
        outside_selection=sorted(set(names) - named),
    )


def mesh_tree(obj):
    """Build in shared world coordinates. obj is already evaluated."""
    import bmesh
    from mathutils.bvhtree import BVHTree

    bm = bmesh.new()
    try:
        bm.from_mesh(obj.data)
        if not bm.faces:
            raise ValueError(f"Empty surface on {obj.name}")
        bm.transform(obj.matrix_world)
        bm.faces.index_update()
        return BVHTree.FromBMesh(bm, epsilon=0.0)
    finally:
        bm.free()


def run(scene, pairs, frames, rigid=False, observe=None):
    import bpy

    names = sorted({k for p in pairs for k in p["a"] + p["b"]})
    meshes = {k: scene.objects[k] for k in names}
    if rigid:
        for k, obj in meshes.items():
            if obj.modifiers or obj.data.shape_keys or obj.data.animation_data:
                raise ValueError(f"Remove --rigid for deforming geometry on {k}")
    samples = []
    cache = {}
    for i, t in enumerate(frames):
        whole = math.floor(t)
        scene.frame_set(whole, subframe=t - whole)
        actual = scene.frame_current + scene.frame_subframe
        if abs(actual - t) > 1e-4:
            raise ValueError("Frame outside the timeline range")
        graph = bpy.context.evaluated_depsgraph_get()
        trees = {}
        for k, source in meshes.items():
            obj = source.evaluated_get(graph)
            key = (obj.data.as_pointer(), tuple(v for row in obj.matrix_world for v in row))
            if not all(math.isfinite(x) for x in key[1]):
                raise ValueError(f"Nonfinite transform for {k}")
            if not rigid or k not in cache or cache[k][0] != key:
                cache[k] = key, mesh_tree(obj)
            trees[k] = cache[k][1]
        result = {}
        for pair in pairs:
            hits = []
            for a, b in product(pair["a"], pair["b"]):
                faces = trees[a].overlap(trees[b])
                if faces:
                    example = min(faces)
                    hits.append([a, b, len(faces), *example])
            if hits:
                result[pair["label"]] = hits
        samples.append({"frame": t, "hits": result})
        if observe:
            observe(i, graph, meshes)
    return samples


def load_scene(args):
    import bpy

    if not bpy.app.background:
        raise ValueError("Use a separate Blender background process")
    if args.asset:
        if args.asset.suffix.lower() != ".glb" or not args.asset.is_file():
            raise ValueError("Expected an existing GLB")
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        scene.render.fps = args.fps
        scene.render.fps_base = 1
        status = bpy.ops.import_scene.gltf(
            filepath=str(args.asset.resolve()), merge_vertices=False
        )
        if "FINISHED" not in status:
            raise ValueError("GLB import did not finish")
    return bpy.context.scene


def main(argv):
    import bpy

    args = arguments(argv)
    scene = load_scene(args)
    names = sorted(o.name for o in bpy.context.view_layer.objects if o.type == "MESH")
    span = args.frames or [scene.frame_start, scene.frame_end]
    output = dict(
        blender=bpy.app.version_string,
        fps=scene.render.fps / scene.render.fps_base,
        frames=span,
        meshes=names,
    )
    if not args.list:
        pairs = checked_pairs(
            json.loads(args.pairs.read_text("utf8"))
            if args.pairs
            else [dict(label="test", a=args.a, b=args.b)],
            names,
        )
        output["coverage"] = coverage(pairs, names)
        series = run(scene, pairs, sample_times(*span, args.samples), args.rigid)
        counts = {g["label"]: sum(g["label"] in row["hits"] for row in series) for g in pairs}
        output.update(pairs=pairs, samples=series, overlap_samples=counts)
        print(f"Samples with surface overlap out of {args.samples}", counts, flush=True)
    report = json.dumps(output, allow_nan=False, separators=(",", ":"))
    if args.out:
        with args.out.open("w" if args.replace else "x", encoding="utf8", newline="\n") as out:
            out.write(report + "\n")
    else:
        print(report)


if __name__ == "__main__":
    main(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else [])
