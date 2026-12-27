"""Record world-to-object matrices after the independent geometry study."""

from pathlib import Path
import json, sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from source import assemble, AXES, CACHE, WOOD
from core import reset


def main():
    scene = reset(768, 1, "CPU")
    _, base, _ = assemble()
    world = base.matrix_world @ AXES.inverted()
    objects = {}
    for rec in json.loads((CACHE / "source.json").read_bytes()):
        obj = scene.objects[rec["object"]]
        mat = obj.matrix_world.inverted() @ world
        objects[obj.name] = [list(row) for row in mat]
    data = dict(boards=WOOD, objects=objects)
    (CACHE / "objects.json").write_bytes(json.dumps(data, sort_keys=True).encode())
    print("FRAMES", len(objects))


if __name__ == "__main__":
    main()
