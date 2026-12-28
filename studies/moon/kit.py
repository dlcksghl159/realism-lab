"""Production files for the rig, with a dense control for each."""

import json
from bench import WORK
from hero import make
from interchange import export, meshes
from bake import samples
from strip import sparse


def main():
    p = WORK / "animation.json"
    samples(make(1), "kit.mjs", [str(p)])
    items = json.loads(p.read_bytes())
    clips = [x["clip"] for x in items.values()]
    reduced = [sparse(x["clip"], x["grid"]) if x["grid"] else x["clip"] for x in items.values()]
    for level, k in enumerate(["Field", "Table", "Macro"]):
        s = make(level)
        data = meshes(s)
        for suffix, index in [("Dense", clips), ("", reduced)]:
            export(
                s,
                WORK / f"{k}{suffix}.glb",
                data,
                animation=index,
                parents=items["Across"]["parents"],
            )


if __name__ == "__main__":
    main()
