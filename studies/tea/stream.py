"""Pack our source material IDs and three visibility channels into 20 bytes per vertex."""

from collections import defaultdict
import json
import struct
import subprocess
import numpy as np
from light import PLAY, HERE, read


def octaves(n):
    p = n / abs(n).sum(axis=1, keepdims=True)
    x, y, z = p.T
    return np.column_stack(
        (
            np.where(z < 0, np.copysign(1 - abs(y), x), x),
            np.where(z < 0, np.copysign(1 - abs(x), y), y),
        )
    )


def convert():
    meta, parts = read()
    meta.pop("parts")
    used = {tag for _, tag, _, _ in parts}
    table = {k: v for k, v in meta["materials"].items() if k in used}
    meta["materials"] = table
    names = list(table)
    fmt = np.dtype(
        [
            ("position", "<i2", 3),
            ("material", "<u2"),
            ("normal", "<i2", 2),
            ("uv", "<i2", 2),
            ("light", "u1", 4),
        ]
    )
    assert fmt.itemsize == 20
    lighting = np.load(PLAY / "lighting.npz")
    groups = defaultdict(list)
    for i, (kind, tag, v, t) in enumerate(parts):
        if kind == "tea":
            continue
        key = (
            "service"
            if kind
            in ("wrap", "tray", "cup", "dish", "caddy", "spoon", "leaves", "stand")
            else kind
        )
        scale = 0.025 if key == "table" else 0.008
        data = np.zeros(len(v), dtype=fmt)
        position = np.rint(v[:, :3] / scale)
        uv = np.rint(v[:, 6:8] * 12288)
        assert abs(position).max() < 32768 and abs(uv).max() < 32768
        data["position"] = position
        data["material"] = names.index(tag)
        data["normal"] = np.rint(octaves(v[:, 3:6]) * 32767)
        data["uv"] = uv
        data["light"][:, :3] = lighting["s" + str(i)]
        data["light"][:, 3] = int(kind == "cup") * 255
        groups[key].append((data, t))
    pieces = []
    buffers = []
    for key, group in groups.items():
        v = np.concatenate([x for x, t in group])
        start = 0
        index = []
        for x, t in group:
            index.append(t + start)
            start += len(x)
        t = np.concatenate(index).astype("<u4")
        pieces.append(
            dict(
                key=key,
                count=len(v),
                tri=len(t),
                scale=0.025 if key == "table" else 0.008,
            )
        )
        buffers.extend([v.tobytes(), t.tobytes()])
    meta.update(version=1, groups=pieces, stride=fmt.itemsize)
    header = json.dumps(meta, separators=(",", ":")).encode()
    (PLAY / "play.bin").write_bytes(
        struct.pack("<I", len(header)) + header + b"".join(buffers)
    )
    subprocess.run(["node", str(HERE / "stream.mjs")], check=True)


if __name__ == "__main__":
    convert()
