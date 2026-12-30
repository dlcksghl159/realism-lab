"""Generate a small marker-only GLB in memory. No meshes or external resources."""

import json
from math import cos, dist, hypot, sin, sqrt
import struct

from handle import BEATS, CATCH, HANDS, LINKS, RELEASE, WRIST, Take, closest, tolerant, windows

RATES = (8, 24, 48)


def clips():
    """Fixed pairs for the four planned imports and both follow-up comparisons."""
    angled = Take("short", "switch", (6.5, 1.5), 78)
    for key, take in (
        ("transfer", Take("transfer")),
        ("split", Take(edit="split")),
        ("switch", Take(task="switch", edit="giver")),
        ("turn", Take(edit="split", yaw=78)),
        ("near", angled),
        ("room", angled),
        ("flatroom", Take(task="switch", edit="giver")),
    ):
        _, guaranteed = windows(take)
        if key in ("room", "flatroom"):
            _, seats = tolerant(take, guaranteed)
        else:
            seats = closest(take, guaranteed)
        if seats is None:
            raise ValueError(f"{key} has no fixed pair")
        yield key, take, seats


def unit(v):
    n = hypot(*v)
    return tuple(x / n for x in v)


def relative(parent, child):
    """Unit quaternion inverse(parent) times child in xyzw order."""
    x, y, z, w = parent
    a, b, c, d = child
    return unit(
        (
            w * a - x * d - y * c + z * b,
            w * b - y * d - z * a + x * c,
            w * c - z * d - x * b + y * a,
            w * d + x * a + y * b + z * c,
        )
    )


def from_x(direction):
    # None of these arm directions points along negative X.
    x, y, z = unit(direction)
    return unit((0, -z, y, 1 + x))


def spin(angle):
    return 0, sin(angle / 2), 0, cos(angle / 2)


def rotations(take, hand, seat, t):
    """Solve a two-link chain, then rotate the hand to match the lamp."""
    shoulder = take.shoulder(hand)
    wrist = take.wrist(t, seat)
    a, b = LINKS[take.rig]
    length = dist(shoulder, wrist)
    forward = tuple((w - s) / length for w, s in zip(wrist, shoulder))
    pole = ((-1, 0, 0), (1, 0, 0))[hand]
    along = sum(u * v for u, v in zip(pole, forward))
    across = unit(tuple(p - along * f for p, f in zip(pole, forward)))
    u = (a * a - b * b + length * length) / (2 * length)
    v = sqrt(a * a - u * u)
    upper = from_x(tuple(u * f + v * p for f, p in zip(forward, across)))
    fore = from_x(tuple((length - u) * f - v * p for f, p in zip(forward, across)))
    return upper, relative(upper, fore), relative(fore, spin(take.pose(t)[1]))


def metres(v):
    return [x / 1000 for x in v]


def build():
    scene = {"nodes": []}
    nodes, animations, views, accessors = [], [], [], []
    data = bytearray()
    times = {}

    def node(name, pos=(0, 0, 0), parent=None):
        index = len(nodes)
        nodes.append({"name": name, "translation": metres(pos)})
        if parent is None:
            scene["nodes"].append(index)
        else:
            nodes[parent].setdefault("children", []).append(index)
        return index

    def numbers(values, kind):
        start = len(data)
        flat = values if kind == "SCALAR" else [x for v in values for x in v]
        data.extend(struct.pack(f"<{len(flat)}f", *flat))
        index = len(views)
        views.append({"buffer": 0, "byteOffset": start, "byteLength": len(data) - start})
        entry = {"bufferView": index, "componentType": 5126, "count": len(values), "type": kind}
        if kind == "SCALAR":
            entry.update(min=[values[0]], max=[values[-1]])
        accessors.append(entry)
        return index

    def track(clip, target, path, keys, values):
        if keys not in times:
            times[keys] = numbers(keys, "SCALAR")
        index = len(clip["samplers"])
        output = numbers(values, "VEC4" if path == "rotation" else "VEC3")
        clip["samplers"].append({"input": times[keys], "output": output, "interpolation": "LINEAR"})
        clip["channels"].append({"sampler": index, "target": {"node": target, "path": path}})

    for name, take, seats in clips():
        root = node(name)
        lamp = node(name + "_lamp", parent=root)
        arms = []
        a, b = LINKS[take.rig]
        for h in HANDS:
            prefix = f"{name}_{h}_"
            node(prefix + "seat", (seats[h], 0, 0), lamp)
            arm = node(prefix + "arm", take.shoulder(h), root)
            elbow = node(prefix + "elbow", (a, 0, 0), arm)
            wrist = node(prefix + "wrist", (b, 0, 0), elbow)
            node(prefix + "palm", (0, -WRIST, 0), wrist)
            node(prefix + "edge", (take.cuff if h == 0 else -42, -WRIST, 0), wrist)
            arms.append((arm, elbow, wrist))
        for rate in RATES:
            anim = {"name": f"{name}_{rate}", "channels": [], "samplers": []}
            animations.append(anim)
            centers, angles = zip(*(take.pose(t) for t in BEATS))
            track(anim, lamp, "translation", BEATS, [metres((x, 0, 0)) for x in centers])
            track(anim, lamp, "rotation", BEATS, [spin(x) for x in angles])
            for h in HANDS:
                start, end = (0, RELEASE) if h == 0 else (CATCH, 1)
                keys = tuple(i / rate for i in range(int(start * rate), int(end * rate) + 1))
                poses = [rotations(take, h, seats[h], t) for t in keys]
                for target, rotations_at_joint in zip(arms[h], zip(*poses), strict=True):
                    track(anim, target, "rotation", keys, rotations_at_joint)

    gltf = {
        "asset": {"version": "2.0"},
        "scene": 0,
        "scenes": [scene],
        "nodes": nodes,
        "animations": animations,
        "buffers": [{"byteLength": len(data)}],
        "bufferViews": views,
        "accessors": accessors,
    }
    text = json.dumps(gltf, separators=(",", ":"), allow_nan=False).encode()
    text += b" " * (-len(text) % 4)
    header = struct.pack("<4sII", b"glTF", 2, 28 + len(text) + len(data))
    return (
        header
        + struct.pack("<I4s", len(text), b"JSON")
        + text
        + struct.pack("<I4s", len(data), b"BIN\0")
        + data
    )
