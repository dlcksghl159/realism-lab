"""Independent FK for the exact marker-only GLB layout generated in rig.py."""

from bisect import bisect_right
import json
from math import acos, dist, hypot, sin
from struct import iter_unpack, unpack_from


def plus(a, b):
    return tuple(x + y for x, y in zip(a, b))


def normalize(v):
    norm = hypot(*v)
    return tuple(x / norm for x in v)


def rotate(q, p):
    """Apply one local rotation directly to the child point."""
    x, y, z, w = q
    a, b, c = p
    u, v, r = 2 * (y * c - z * b), 2 * (z * a - x * c), 2 * (x * b - y * a)
    return a + w * u + y * r - z * v, b + w * v + z * u - x * r, c + w * r + x * v - y * u


def interpolate(track, t):
    keys, points = track
    i = max(0, min(len(keys) - 2, bisect_right(keys, t) - 1))
    f = (t - keys[i]) / (keys[i + 1] - keys[i])
    a, b = points[i], points[i + 1]
    if len(a) == 3:
        return tuple(x + f * (y - x) for x, y in zip(a, b))
    a, b = normalize(a), normalize(b)
    dot = sum(x * y for x, y in zip(a, b))
    if dot < 0:
        b = tuple(-x for x in b)
    angle = acos(min(1, abs(dot)))
    # The common denominator in spherical interpolation cancels on normalization.
    u, v = (sin((1 - f) * angle), sin(f * angle)) if angle > 1e-8 else (1 - f, f)
    q = tuple(u * x + v * y for x, y in zip(a, b))
    return normalize(q)


def probe(blob):
    size = unpack_from("<I", blob, 12)[0]
    doc = json.loads(blob[20 : 20 + size])
    binary = memoryview(blob)[28 + size :]
    names = [node["name"] for node in doc["nodes"]]
    parent = {
        names[child]: node["name"] for node in doc["nodes"] for child in node.get("children", [])
    }
    shifts = {node["name"]: node["translation"] for node in doc["nodes"]}
    arrays = []
    for accessor in doc["accessors"]:
        view = doc["bufferViews"][accessor["bufferView"]]
        offset = view["byteOffset"]
        fmt = {"SCALAR": "<f", "VEC3": "<3f", "VEC4": "<4f"}[accessor["type"]]
        arrays.append(list(iter_unpack(fmt, binary[offset : offset + view["byteLength"]])))

    for clip in doc["animations"]:
        name, rate = clip["name"].split("_")
        lamp = name + "_lamp"
        for h in (0, 1):
            prefix = f"{name}_{h}_"
            for marker in ("palm", "edge"):
                child = prefix + marker
                for p in (prefix + "wrist", prefix + "elbow", prefix + "arm", name):
                    if parent[child] != p:
                        raise ValueError(f"Unexpected parent for {child}")
                    child = p
            if parent[prefix + "seat"] != lamp or parent[lamp] != name:
                raise ValueError(f"Unexpected parent on {lamp}")
        tracks = {}
        saved = set()
        for channel in clip["channels"]:
            node = channel["target"]["node"]
            sampler = clip["samplers"][channel["sampler"]]
            if sampler["interpolation"] != "LINEAR":
                raise ValueError("Probe expects LINEAR channels")
            keys = [x[0] for x in arrays[sampler["input"]]]
            saved.update(keys)
            tracks[names[node], channel["target"]["path"]] = keys, arrays[sampler["output"]]

        key_peak = play_peak = 0.0
        gaps, receiver = [], []
        grid = {i / 768 for i in range(769)}
        for t in sorted(grid | saved):
            center = interpolate(tracks[lamp, "translation"], t)
            orientation = interpolate(tracks[lamp, "rotation"], t)
            axis = rotate(orientation, (1, 0, 0))
            edges = []
            for h in (0, 1):
                if (h == 0 and t > 5 / 8) or (h == 1 and t < 3 / 8):
                    continue
                prefix = f"{name}_{h}_"
                palm, edge = shifts[prefix + "palm"], shifts[prefix + "edge"]
                for joint in ("wrist", "elbow", "arm"):
                    key = prefix + joint
                    q = interpolate(tracks[key, "rotation"], t)
                    palm = plus(shifts[key], rotate(q, palm))
                    edge = plus(shifts[key], rotate(q, edge))
                goal = plus(center, rotate(orientation, shifts[prefix + "seat"]))
                error = 1000 * dist(palm, goal)
                if t in saved:
                    key_peak = max(key_peak, error)
                if t in grid:
                    play_peak = max(play_peak, error)
                    edges.append(sum(x * u for x, u in zip(edge, axis)))
                    if h == 1:
                        receiver.append(sum((x - c) * u for x, c, u in zip(palm, center, axis)))
            if len(edges) == 2:
                gaps.append(edges[1] - edges[0])
        yield (
            name,
            int(rate),
            key_peak,
            play_peak,
            1000 * min(gaps),
            1000 * min(receiver),
            1000 * max(receiver),
        )
