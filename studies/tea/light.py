"""Bake soft visibility for the fixed service, a loose pot and its garnishes."""

from pathlib import Path
import json
import sys
import argparse
from time import perf_counter

import numpy as np
from PIL import Image
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PLAY = ROOT / ".local/tea/play"
SITE = ROOT / "docs/tea/art"
sys.path.insert(0, str(ROOT / "studies/docks"))
from occlusion import hemisphere

DRIFT = ("bloom", "mint", "yuja")
DYNAMIC = ("pot", "tea", "foam", "pearl", *DRIFT)


def read():
    meta = json.loads((PLAY / "service.json").read_text(encoding="utf8"))
    with np.load(PLAY / "service.npz") as stream:
        parts = [
            (part["kind"], part["material"], stream["v" + str(i)], stream["t" + str(i)])
            for i, part in enumerate(meta["parts"])
        ]
    return meta, parts


class Light:
    def __init__(self, parts, allow):
        self.scene = EmbreeScene()
        self.geometry = []
        for kind, material, v, t in parts:
            if not allow(kind) or material == "droplet":
                continue
            self.geometry.append(
                TriangleMesh(
                    self.scene, np.ascontiguousarray(v[:, :3], "f"), t.astype("i")
                )
            )

    def sample(self, lights, values, n, floor):
        # Fibonacci samples on a cosine hemisphere, and two rectangular emitter grids.
        out = []
        count = np.arange(n, dtype="f")
        st = np.stack(
            (
                (count + 0.5) / n - 0.5,
                np.remainder(0.752883 + count * 0.61803398875, 1.0) - 0.5,
            ),
            axis=1,
        )
        windows = [
            np.asarray(area["center"], "f")
            + st @ np.array([area["width"], area["height"]], "f")
            for area in lights
        ]
        stride = max(156, 327680 // n)
        for i in range(0, len(values), stride):
            v = values[i : i + stride]
            position = v[:, :3]
            normal = np.ascontiguousarray(v[:, 3:6], "f")
            start = position + normal * (0.023 if floor else 0.017)
            origins = np.repeat(start, n, axis=0)

            def trace(direction):
                return self.scene.run(
                    origins,
                    np.ascontiguousarray(direction, "f").reshape(-1, 3),
                    query="DISTANCE",
                ).reshape(-1, n)

            phase = np.remainder(
                np.round(start * 1.67) @ np.array([0.6531, 0.1857, 1.1782], "f"),
                2 * np.pi,
            )
            hit = trace(hemisphere(normal, phase, n))
            reach = 35.0 if floor else 20.5
            ao = (1.0 - (1.0 + np.minimum(hit, 900.0) / reach) ** -1.7).mean(1)
            result = [ao]
            # Record fractional visibility. Cosine, distance and lobe width stay live.
            for target in windows:
                d = target[None, :, :] - start[:, None, :]
                distance = np.sqrt((d * d).sum(2))
                shadow = trace(d / distance[:, :, None])
                result.append((shadow >= distance).mean(axis=1))
            out.append(np.stack(result, axis=1).astype("f"))
        return np.concatenate(out)


def run(args):
    start = perf_counter()
    meta, parts = read()
    lamps = meta["lights"]
    fixed = Light(parts, lambda kind: kind not in DYNAMIC)
    if not args.floor_only:
        inside = {
            kind: Light(
                parts, lambda k: k == kind or (k not in DYNAMIC and kind != "pot")
            )
            for kind in ("pot", *DRIFT)
        }
        output = {}
        for idx, (kind, tag, v, t) in enumerate(parts):
            samples = args.samples
            if kind in ("table", "tea"):
                result = np.ones((len(v), 3), "f")
            else:
                result = inside.get(kind, fixed).sample(lamps, v, samples, False)
            assert np.isfinite(result).all() and result.min() >= 0 and result.max() <= 1
            output["s" + str(idx)] = np.rint(result * 255).astype("u1")
        np.savez(PLAY / "lighting.npz", **output)
        print(
            "Illuminated",
            len(parts),
            "parts",
            round(perf_counter() - start, 2),
            flush=True,
        )
    if not args.props_only:
        n = args.size
        # Horizontal 760 mm square. Sample texel centers without the movable pot.
        coords = ((np.arange(n, dtype="f") + 0.5) / n - 0.5) * 760
        x, z = np.meshgrid(coords, coords)
        mask = (x > -305) & (x < 365) & (z > -348) & (z < 254)
        zero = np.zeros(mask.sum(), "f")
        positions = np.column_stack((x[mask], zero, z[mask], zero, zero + 1, zero))
        result = fixed.sample(lamps, positions, args.samples, True)
        field = np.ones((n, n, 3), "f")
        field[mask] = result
        # Blend to the unoccluded value at the guard band, far from the scene.
        weight = np.minimum.reduce([x + 305, 365 - x, z + 348, 254 - z])
        field = 1 + (field - 1) * np.clip(weight[:, :, None] * 0.021, 0, 1)
        pixels = np.rint(np.clip(field, 0.0, 1.0) * 255).astype("u1")
        SITE.mkdir(parents=True, exist_ok=True)
        Image.fromarray(pixels[::-1]).save(SITE / "light.png", optimize=True)
        print("Table", n, args.samples, round(perf_counter() - start, 2), flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--samples", type=int, default=128)
    p.add_argument("--size", type=int, default=768)
    p.add_argument("--floor-only", action="store_true")
    p.add_argument("--props-only", action="store_true")
    run(p.parse_args())
