"""Which surface did we meet first? Trace a dozen fixed points through the whole workroom."""
import argparse
import csv
from math import sin, cos, radians
from pathlib import Path
import sys
from time import perf_counter

import bpy

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "studio")]
import model
import room
import cloth
from contact import HAND, ARM, surfaces
from rig import perform, tuck
from felt import configure, V, unit, JOINTS
from timing import BRANCH, RETURN, DROP, TAKES


def lenses():
    for a in [0, 20, 35, 53, 70, 90]:
        for b in [0, 9, 20, 35, 52, 70]:
            arc, tilt = radians(a), radians(b)
            normal = V((sin(arc)*cos(tilt), -cos(arc)*cos(tilt), sin(tilt)))
            yield a, b, (V(room.TARGET) + normal*303) * unit


def points():
    for side in [-1, 1]:
        obj = cloth.D["thread", 0, side]
        for i in [3, 8, 13, 17, 22, 27]:
            center = V()
            for j in range(10):
                center += obj.data.vertices[10*i+j].co
            yield obj.matrix_world @ (center/10)


def labels():
    groups = {v: 'T' for v in JOINTS['Hips'].children_recursive}
    groups.update({v: 'F' for v in JOINTS['Head'].children_recursive})
    for k, v in cloth.D.items():
        if k[0] in ("thread", "twist"):
            groups[v] = "Y" if k[1] == 0 else "y"
        elif k[0] == "knot":
            groups[v] = "K"
        else:
            groups[v] = "C"
            for child in v.children_recursive:
                groups[child] = "C"
    for group, code in [(HAND, "H"), (ARM, "A")]:
        for k in ("Near", "Far"):
            groups.update({o: code for o in surfaces("Shoulder "+k, group)})
    return groups


def run(out, keys):
    scene = configure(13, 1, "CPU")
    model.make("full")
    tuck()
    room.palette()
    room.cabinet()
    cloth.pad(drop=DROP)
    with out.open("x", encoding="utf-8", newline="") as stream:
        table = csv.writer(stream, delimiter="\t", lineterminator="\n")
        table.writerow(["take", "tick", "yaw", "pitch", "first"])
        for index, key in enumerate(keys):
            k, tick = key[0], int(key[1:])
            before = perf_counter()
            p = perform(tick, k)
            cloth.update_cloth(tick, p)
            bpy.context.view_layer.update()
            graph = bpy.context.evaluated_depsgraph_get()
            classes, targets = labels(), list(points())
            for a, b, origin in lenses():
                hits = []
                for point in targets:
                    ray = point-origin
                    hit, _, _, _, obj, _ = scene.ray_cast(
                        graph, origin, ray.normalized(), distance=ray.length+unit*.01)
                    if not hit:
                        raise ValueError((k, tick, a, b, len(hits)))
                    hits.append(classes.get(obj.original, "R"))
                table.writerow([k, tick, a, b, "".join(hits)])
            if index % 10 == 0:
                stream.flush()
                print(k, tick, round(perf_counter()-before, 4), "seconds", flush=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--out", type=Path, required=True)
    cli.add_argument("--frames", nargs="+")
    args = cli.parse_args(sys.argv[sys.argv.index("--")+1:])
    run(args.out, args.frames or [k+str(t) for k in TAKES for t in range(BRANCH, RETURN)])
