"""Prepare original mesh groups for a small game-specific browser loader."""

from argparse import ArgumentParser
import json
import numpy as np
from bench import WORK, ROOT, spin, Y, Z
from hero import make
from interchange import meshes, update
from occlusion import bake

BAKE = WORK / "bake"
BOARD = json.loads((ROOT / "web/moon/bench.json").read_text(encoding="utf8"))


def flatten(model):
    fields, triangles, ranges = [], [], {}
    cursor = 0
    for name, (v, t) in model.items():
        t = t.astype("i")
        fields.append(v)
        triangles.append(t + cursor)
        ranges[name] = slice(cursor, cursor + len(v))
        cursor += len(v)
    return np.concatenate(fields), np.concatenate(triangles), ranges


def character(detail, samples):
    hero = make(detail)
    data = meshes(hero)
    values, faces, ranges = flatten(data)
    factor = bake(values, faces, samples, reach=0.32, bias=0.0024)
    pose = values.copy()
    for side, key in [(-1, "WingL"), (1, "WingR"), (0, "Lift")]:
        part = pose[ranges[key]]
        p = np.array(hero.pivots[key])
        m = spin(Y, np.deg2rad(48 * side)) @ spin(Z, np.deg2rad(32 * side))
        part[:, :3] = (part[:, :3] - p) @ m.T + p + Y * 0.72
        part[:, 3:6] = part[:, 3:6] @ m.T
    free = bake(pose, faces, samples, reach=0.32, bias=0.0024)
    attrs = np.column_stack([factor, free, np.ones((len(pose), 2), "f")])
    return hero, data, {name: attrs[r] for name, r in ranges.items()}


def archive(label, stage, geometry, shade):
    """Use fixed-point positions relative to each pivot. Store all scales explicitly."""
    buf = bytearray()
    info = dict(version=1, name=label, stride=24, groups=[], sockets=stage.sockets)
    for key, (v, t) in geometry.items():
        n, tri = len(v), len(t)
        p = np.array(stage.pivots[key])
        assert shade[key].shape == (n, 4)
        pos = v[:, :3] - p
        unit = np.clip(
            np.floor(32759 / np.maximum(0.0001, np.max(np.abs(pos), axis=0))), 1, 32759
        ).astype("i")
        xyz = np.rint(pos * unit)
        uvunit = np.clip(
            np.floor(32759 / np.maximum(0.0001, np.max(np.abs(v[:, 9:11]), axis=0))), 1, 32759
        ).astype("i")
        uv = np.rint(v[:, 9:11] * uvunit)
        kind = np.floor(v[:, 11])
        rough = (v[:, 11] - kind) / 0.875
        assert np.max(np.abs(xyz)) <= 32767 and np.max(np.abs(uv)) <= 32767
        assert (rough >= 0).all() and (rough <= 1.0001).all()
        assert np.isfinite(v).all() and np.isfinite(shade[key]).all()
        assert np.max(kind) < 256
        out = np.zeros((n, 24), "B")
        out[:, :6] = xyz.astype("<i2").view("B").reshape(n, 6)
        out[:, 6:10] = uv.astype("<i2").view("B").reshape(n, 4)
        # Octahedral directions, 16 bits each. Preserve glints across large shallow curves.
        dirs = v[:, 3:6].astype("d")
        dirs /= np.abs(dirs).sum(axis=1, keepdims=True)
        octa = np.where(
            dirs[:, 2:] >= 0,
            dirs[:, :2],
            np.where(dirs[:, :2] >= 0, 1, -1) * (1 - np.abs(dirs[:, 1::-1])),
        )
        out[:, 10:14] = np.rint(octa * 32767).astype("<i2").view("B").reshape(n, 4)
        out[:, 14] = kind
        out[:, 15] = np.rint(np.clip(rough, 0, 1) * 255)
        out[:, 16:19] = np.rint(np.clip(v[:, 6:9], 0, 1) * 255)
        out[:, 19] = np.rint(np.clip(v[:, 12], 0, 1) * 255)
        out[:, 20:] = np.rint(np.clip(shade[key], 0, 1) * 255)
        buf.extend(out.tobytes())
        buf.extend(t.astype("<u4").tobytes())
        info["groups"].append(
            dict(key=key, origin=p.tolist(), count=n, tri=tri, pos=unit.tolist(), uv=uvunit.tolist())
        )
    print(
        label,
        len(geometry),
        "batches",
        sum(m["tri"] for m in info["groups"]),
        "triangles",
        len(buf),
        "source bytes",
    )
    header = json.dumps(info, separators=(",", ":")).encode()
    update(WORK / (label + ".raw"), len(header).to_bytes(4, "little") + header + buf)
    BAKE.mkdir(exist_ok=True, parents=True)


if __name__ == "__main__":
    args = ArgumentParser()
    args.add_argument("--level", type=int, default=1, choices=(0, 1, 2))
    args.add_argument("--samples", type=int, default=64)
    cfg = args.parse_args()
    archive("wings", *character(cfg.level, cfg.samples))
