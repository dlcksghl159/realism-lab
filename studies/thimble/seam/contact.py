"""Repeat the reach and visibility observations in Blender. Supply a new report path."""
import argparse
import csv
from math import degrees
from pathlib import Path
import runpy
import sys

import bpy

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "studio")]
import model
import cloth
import room
from shoot import schedule
from rig import perform, LOW, WIDE, HIGH, STAGE, tuck
from felt import configure, V, unit, JOINTS
from timing import DROP, COUNT, TAKES

TOOLS = HERE.parents[2] / "skills/realism-lab/scripts"
mesh_tree = runpy.run_path(str(TOOLS / "clearance.py"))["mesh_tree"]
# Pose settings, bench drop, shoulder forward and down, cuff catch height and scarf tuck.
# A temporary finger height at just one drawing changes the surrounding curve.
TRIALS = {
    "low": (LOW, 0, 0, 0, 40.47, 0),
    "wide": (WIDE, 0, 0, 0, 40.47, 0),
    "high": (HIGH, 0, 0, 0, 40.47, 0),
    "collar": (STAGE, DROP, 2, 3.24, 40.47, 0),
    "snag": (STAGE, DROP, 2, 3.24, 39.50, 3),
    "shot": (STAGE, DROP, 2, 3.24, 40.47, 3),
}
HAND = {"Paw", "Finger", "Thumb"}
ARM = {"Cuff", "Cap sleeve", "Sleeve", "Slip stitch"}


def surfaces(parent, kinds):
    return [o for o in JOINTS[parent].children_recursive
            if o.type == "MESH" and o.name.split(".")[0] in kinds]


def observations(scene, camera, last, p, final):
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    trees = {}

    def tree(o):
        if o not in trees:
            trees[o] = mesh_tree(o.evaluated_get(graph))
        return trees[o]

    def touches(first, second):
        return int(any(tree(a).overlap(tree(b)) for a in first for b in second))

    arms = [surfaces("Shoulder "+k, ARM) for k in ("Near", "Far")]
    hands = [surfaces("Shoulder "+k, HAND) for k in ("Near", "Far")]
    sleeves = arms[0]+arms[1]
    gloves = hands[0]+hands[1]
    head = surfaces("Head", {"Hazelnut", "Muzzle Near", "Muzzle Far", "Velvet nose"})
    scarf = surfaces("Chest", {"Twist", "Purl", "Knot"})
    fabric = [cloth.D["felt", side] for side in (-1, 1)]
    laces = [v for k, v in cloth.D.items() if k[0] == "thread"]
    tips = [cloth.D["knot", side] for side in (-1, 1)]
    protection = sleeves+gloves
    result = {}
    for side in ("left", "right"):
        result[side+"_span"] = round(p[side+"_span"], 6)
        result[side+"_error"] = round(p[side+"_error"], 8)
    for name, parts in (("last", [last]), ("cloth", fabric), ("face", head), ("scarf", scarf)):
        result["sleeve_"+name] = touches(sleeves, parts)
        result["hand_"+name] = touches(gloves, parts)
    result["sleeve_lace"] = touches(sleeves, laces+tips)
    for side, group, tip in zip(("near", "far"), hands, tips, strict=True):
        result[side+"_end"] = touches(group, [tip])
        result[side+"_cross"] = touches(group, laces)
    result["other_arm"] = touches(arms[0]+hands[0], arms[1]+hands[1])
    if final:
        origin = camera.matrix_world.translation
        # Cross-section centers of both upper ties. Six samples along each one.
        hidden = 0
        for s in [-1, 1]:
            thread = cloth.D["thread", 0, s]
            for i in [3, 8, 13, 17, 22, 27]:
                center = V((0, 0, 0))
                for j in range(10):
                    center += thread.data.vertices[10*i+j].co
                ray = (thread.matrix_world @ (center/10)) - origin
                blocked = any(tree(obj).ray_cast(origin, ray.normalized(), ray.length)[0]
                              is not None for obj in protection)
                hidden += int(blocked)
        result["covered"] = hidden
        face = V(p["nose"])-V(p["head"])
        result["door_deg"] = round(degrees(face.angle(V(room.DOOR)-V(p["head"]))), 5)
        result["down_deg"] = round(degrees(face.angle(V((0, 0, 1))))-90, 5)
    else:
        result.update(covered="", door_deg="", down_deg="")
    return result


def run(keys, spacing, output, selected):
    with output.open("x", encoding="utf-8", newline="") as stream:
        table = None
        for test in selected:
            motion, drop, x, z, catch, height = TRIALS[test]
            scene = configure(13, 1, "CPU")
            cloth.D.clear()
            model.make("full")
            room.palette()
            tuck(height)
            pad = cloth.pad(drop=drop)
            camera = room.lens(scene, 1600)
            count = 0
            for k, tick in schedule(keys):
                for i in range(spacing):
                    if i and tick == COUNT-1:
                        continue
                    t = tick + i/spacing
                    p = perform(t, k, motion, drop, x, z, catch)
                    cloth.update_cloth(t, p)
                    result = dict(trial=test, take=k, tick=f"{t:g}")
                    result.update(observations(scene, camera, pad, p, test == "shot"))
                    if table is None:
                        table = csv.DictWriter(stream, fieldnames=list(result), delimiter="\t", lineterminator="\n")
                        table.writeheader()
                    table.writerow(result)
                    count += 1
            stream.flush()
            print(test, count, "drawings", flush=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--out", type=Path, required=True)
    cli.add_argument("--trials", nargs="+", default=list(TRIALS), choices=list(TRIALS))
    cli.add_argument("--frames", nargs="+", help="e.g. A57 B102")
    cli.add_argument("--half", action="store_true", help="Also test half ticks for every take")
    args = cli.parse_args(sys.argv[sys.argv.index("--")+1:])
    frames = args.frames
    if args.half and not frames:
        frames = [k+str(t) for k in TAKES for t in range(COUNT)]
    run(frames, 2 if args.half else 1, args.out, args.trials)
