"""Gather diffuse fill from the original counter. Run with Blender after choosing an allocation."""

from pathlib import Path
import argparse, sys, time
import bpy
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "studies" / "play"))
from source import assemble, AXES, CACHE
from core import reset
from sensors import receivers, bake


def prepare(method):
    import json

    raw = (CACHE / "source.bin").read_bytes()
    ids = (CACHE / (method + ".bin")).read_bytes()
    n = json.loads((CACHE / "chosen.json").read_bytes())[method]["counts"]
    groups = json.loads((CACHE / "source.json").read_bytes())
    vals = []
    at = 0
    for item, size in zip(groups, n):
        vert = np.frombuffer(
            raw, "<f4", 8 * item["vertices"], offset=item["start"]
        ).reshape(-1, 8)
        idx = np.frombuffer(ids, "<u4", size * 3, offset=at)
        vals.append(vert[np.unique(idx), :6].copy())
        at += idx.nbytes
    assert at == len(ids)
    return np.vstack(vals).astype("f8")


def gather(scene, samples, sequence, directory):
    # Keep predicted shadows from the moving switch and hand out of the static term.
    for name in ("Pressure hand", "Toggle lever", "Foam bubbles", "Foam bubbles.001"):
        scene.objects[name].hide_render = True
    light = scene.objects["Nine thirty"].data
    solar = light.energy
    for tag, pts in sequence:
        path = directory / (tag + ".npy")
        if path.is_file():
            values = np.load(path, allow_pickle=False)
            if values.shape != (len(pts), 2, 3):
                raise ValueError(path)
            print("Cached", tag, len(pts), flush=True)
            continue
        # Interpolate only the diffuse fill. The runtime will evaluate the sun.
        start = time.perf_counter()
        norms = pts[:, 3:]
        norms /= np.maximum(1.0e-9, np.linalg.norm(norms, axis=1, keepdims=True))
        pos = pts[:, :3] + norms * 0.000032
        sensor = receivers(pos, norms, 0.00004)
        light.energy = 0.0
        direct = bake(sensor, ("DIRECT",), samples[0])
        light.energy = solar
        indirect = bake(sensor, ("INDIRECT",), samples[1])
        fields = np.stack((direct, indirect), axis=2)
        # Average the three corners of each 0.04 mm footprint.
        values = fields.mean(axis=1)
        assert np.isfinite(values).all()
        print(
            "GATHER",
            tag,
            len(pts),
            round(time.perf_counter() - start, 2),
            np.round(values.mean(axis=0).ravel(), 4),
            np.round(np.quantile(values, [0.1, 0.5, 0.98, 0.999]), 4),
            flush=True,
        )
        tmp = path.with_suffix(".part.npy")
        np.save(tmp, values)
        tmp.replace(path)
        data = sensor.data
        bpy.data.objects.remove(sensor, do_unlink=True)
        bpy.data.meshes.remove(data)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--model", default="count", choices=["count", "mixed"])
    p.add_argument("--device", default="CPU")
    p.add_argument("--step", type=int, default=32768)
    p.add_argument("--samples", nargs=2, type=int, default=(32, 80))
    p.add_argument("--trial", action="store_true")
    group = p.add_mutually_exclusive_group()
    group.add_argument("--planes", action="store_true")
    group.add_argument("--contacts", action="store_true")
    a = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    scene = reset(768, 32, a.device)
    m, root, rows = assemble()
    matrix = np.array(root.matrix_world @ AXES.inverted())
    if a.planes or a.contacts:
        key = "planes" if a.planes else "contacts"
        inputs = np.load(CACHE / (key + ".npy"), allow_pickle=False).astype("f8")
    else:
        inputs = prepare(a.model)
        key = a.model
    if a.trial:
        inputs = inputs[np.linspace(0, len(inputs) - 1, 4096, dtype=np.int64)]
        key += "Trial"
    directory = CACHE / f"fill-{key}-{a.samples[0]}-{a.samples[1]}-{a.step}"
    directory.mkdir(exist_ok=True)
    from hashlib import sha256

    check = sha256(inputs.tobytes()).hexdigest().encode()
    identity = directory / "positions.sha256"
    if identity.is_file() and check != identity.read_bytes():
        raise RuntimeError("Stale sensor cache")
    identity.write_bytes(check)
    inputs[:, :3] = inputs[:, :3] @ matrix[:3, :3].T + matrix[:3, 3]
    inputs[:, 3:] = inputs[:, 3:] @ matrix[:3, :3].T

    def blocks():
        for lo in range(0, len(inputs), a.step):
            yield f"{lo:08d}", inputs[lo : lo + a.step]

    gather(scene, a.samples, blocks(), directory)
    print("DONE", len(inputs), flush=True)


if __name__ == "__main__":
    main()
