"""An independent float64 z-buffer check. Decodes the streams without the ray-tracing library."""

from pathlib import Path
import math, gzip, json
import numpy as np
from numba import njit

BASE = Path(__file__).resolve().parents[2] / ".local" / "bar-play"
W, H = 768, 432
NEAR = 0.000001


def load(method):
    info = json.loads((BASE / "source.json").read_bytes())
    src = (BASE / "source.bin").read_bytes()
    if method != "source":
        meta = json.loads(
            (
                BASE
                / ("chosen.json" if method in ("count", "mixed") else "budgets.json")
            ).read_bytes()
        )
        ids = (BASE / (method + ".bin")).read_bytes()
        counts = meta[method]["counts"]
        assert sum(counts) * 12 == len(ids)
    p = 0
    off = 0
    points = []
    faces = []
    for j, r in enumerate(info):
        q = p + r["vertices"] * 32
        v = np.frombuffer(
            src,
            dtype=[("xyz", "<3f4"), ("rest", "<5f4")],
            count=r["vertices"],
            offset=p,
        )
        if method == "source":
            t = np.frombuffer(src, "<u4", count=3 * r["triangles"], offset=q)
        else:
            t = np.frombuffer(ids, "<u4", count=3 * counts[j], offset=off)
            off += 12 * counts[j]
        p = q + 12 * r["triangles"]
        if r["part"] == "lens":
            continue
        assert t.max() < len(v)
        a = np.empty((len(t) // 3, 4), np.int32)
        a[:, :3] = t.reshape(-1, 3) + sum(map(len, points))
        a[:, 3] = j
        faces.append(a)
        points.append(v["xyz"])
    assert p == len(src)
    return np.vstack(points).astype(np.float64), np.vstack(faces)


@njit
def draw(a, b, c, idx, depth, owner):
    a0, b0, c0 = 1.0 / a[2], 1.0 / b[2], 1.0 / c[2]
    ax, ay = a[0] * a0, a[1] * a0
    bx, by = b[0] * b0, b[1] * b0
    cx, cy = c[0] * c0, c[1] * c0
    l = max(0, math.ceil(min(ax, bx, cx)))
    r = min(W - 1, math.floor(max(ax, bx, cx)))
    t = max(0, math.ceil(min(ay, by, cy)))
    u = min(H - 1, math.floor(max(ay, by, cy)))
    if l > r or t > u:
        return
    det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
    if abs(det) < 1.0e-17:
        return
    for y in range(t, u + 1):
        for x in range(l, r + 1):
            f = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / det
            g = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / det
            h = 1 - f - g
            if min(f, g, h) < -1.0e-13:
                continue
            inv = f * a0 + g * b0 + h * c0
            if inv > depth[y, x]:
                depth[y, x] = inv
                owner[y, x] = idx


@njit
def raster(projected, tris):
    z = np.zeros((H, W), np.float64)
    who = np.full((H, W), -1, np.int32)
    polygon = np.empty((4, 3), np.float64)
    for row in tris:
        a, b, c, idx = row
        if min(projected[a, 2], projected[b, 2], projected[c, 2]) >= NEAR:
            draw(projected[a], projected[b], projected[c], idx, z, who)
        elif max(projected[a, 2], projected[b, 2], projected[c, 2]) >= NEAR:
            n = 0
            for j in range(3):
                prev = projected[row[(j + 2) % 3]]
                v = projected[row[j]]
                if (v[2] >= NEAR) != (prev[2] >= NEAR):
                    alpha = (NEAR - prev[2]) / (v[2] - prev[2])
                    polygon[n] = prev + alpha * (v - prev)
                    n += 1
                if v[2] >= NEAR:
                    polygon[n] = v
                    n += 1
            draw(polygon[0], polygon[1], polygon[2], idx, z, who)
            if n == 4:
                draw(polygon[0], polygon[2], polygon[3], idx, z, who)
    return z, who


def screen(v, f, cam):
    eye, target, mm = cam
    yaw = math.atan2(target[0] - eye[0], target[2] - eye[2])
    pitch = math.asin((target[1] - eye[1]) / math.dist(target, eye))
    sy, cy = math.sin(yaw), math.cos(yaw)
    sp, cp = math.sin(pitch), math.cos(pitch)
    focal = mm * W / 36
    right = np.array([-cy, 0, sy])
    down = np.array([sp * sy, -cp, sp * cy])
    fwd = np.array([cp * sy, sp, cp * cy])
    proj = np.stack(
        [right * focal + fwd * (W - 1) / 2, down * focal + fwd * (H - 1) / 2, fwd],
        axis=1,
    )
    p = np.ascontiguousarray((v - eye) @ proj)
    inv, ids = raster(p, f)
    y, x = np.ogrid[:H, :W]
    radial = np.sqrt(
        1 + ((x - (W - 1) / 2) ** 2 + (y - (H - 1) / 2) ** 2) / (focal * focal)
    )
    return ids, radial / np.where(inv > 0, inv, 1)


def main():
    report = json.loads(
        gzip.decompress((BASE / "rays" / "transfer.json.gz").read_bytes())
    )
    models = {k: load(k) for k in ("source", "uniform", "guarded", "count", "mixed")}
    results = {}
    for key, cam in {
        **report["views"],
        **report["outside"],
        **report["development"],
    }.items():
        source, z = screen(*models["source"], cam)
        rows = {}
        for k in ("uniform", "guarded", "count", "mixed"):
            image, d = screen(*models[k], cam)
            switched = int((image != source).sum())
            deep = int(
                ((image == source) & (source >= 0) & (np.abs(d - z) > 0.0005)).sum()
            )
            rows[k] = dict(switched=switched, depth_only=deep, wrong=switched + deep)
        results[key] = rows
        print(
            key,
            *[
                rows[k]["wrong"] - report["scores"][key][k]["all"]["wrong"]
                for k in rows
            ],
            flush=True,
        )
    (BASE / "rays" / "z-buffer.json").write_bytes(
        (json.dumps(results, indent=1) + "\n").encode("utf8")
    )


if __name__ == "__main__":
    main()
