"""Replay the doorway experiment offline, including the recorded disagreement."""

from argparse import ArgumentParser
from functools import lru_cache
from hashlib import sha256
import json
from math import acos, atan2, cos, hypot, sin, sqrt
from xml.etree import ElementTree

from acquire import HERE, fingerprint
from model import (
    A, ALPHA, B, C, CHALLENGE, MAIN, Q, R, W, root, search, separation, touches,
)

STATES = {
    "2d": "GodotPhysicsDirectSpaceState2D",
    "3d": "GodotPhysicsDirectSpaceState3D",
    "jolt": "JoltPhysicsDirectSpaceState3D",
}
HASHES = {
    "main": "348eb27096d1a1b822c0bd51fa9a00f6472eebf0cf237e9b088da2e9cdc58498",
    "challenge": "49b3edfb2c9e4b25a8d3d5e780bf8366393ef9f088c36cbe96c42a08dc8e3b13",
}


def require(ok, *details):
    if not ok:
        raise ValueError(details)


def controls(engine, rows):
    first = (2.5 - 0.002 - (A - C * cos(ALPHA)) / sin(ALPHA)) / 4.5
    for key in ("flat", "widest", "inside"):
        tag, name, overlap, direct, node, flag = next(rows)
        require((tag, name) == (engine, key) and direct == node, engine, key)
        require(overlap == (key == "inside") and flag == (key != "flat"), engine, key)
        if key == "widest":
            require(direct[0] < first < direct[1], direct, first)
        else:
            require(direct == [1, 1], direct)


@lru_cache(None)
def expected(path, profile):
    def grid(parts, dt):
        return [
            i for i in range(-16 * parts, 16 * parts + (parts == 1))
            if touches(path, path.time(i + (0.5 if parts > 1 else 0), parts), dt, profile)
        ]
    return grid(1, 0), grid(16, 0), grid(16, 1 / 1920), search(path, profile)


def capture(part, cases):
    raw = (HERE / f"{part}.jsonl").read_bytes().replace(b"\r\n", b"\n")
    require(sha256(raw).hexdigest() == HASHES[part], part, "different trace")
    rows = map(json.loads, raw.splitlines())
    require(next(rows) == fingerprint(), "input files changed")
    data = {}
    for engine, state in STATES.items():
        tag, version, revision, kind, hz, fraction = next(rows)
        require((tag, kind, hz) == (engine, state, 60), tag, kind, hz)
        require(version == "4.8-stable (official)" and abs(fraction - 0.08) < 1e-7, version)
        require(revision == "6b1d9928daae3867beddb1110a99468b4b09cf34", revision)
        profiles = ["zero"]
        if part == "main":
            controls(engine, rows)
            profiles += ["query"] if engine == "2d" else ["query", "parcel", "both"]
        for profile in profiles:
            for name, path in cases.items():
                key = engine, name, profile
                *labels, samples, casts, mids, guards, adaptive = next(rows)
                require(tuple(labels) == key, labels, key)
                model = "zero" if engine == "3d" and profile in ("parcel", "both") else profile
                s, m, g, a = expected(path, model)
                if key == ("jolt", "mirror-in", "zero"):
                    require(m == [-101] and mids == [], key, "recorded borderline pose")
                else:
                    require(mids == m, key, mids, m)
                require((samples, guards, adaptive) == (s, g, a), key, samples, guards, adaptive)
                require(set(mids) <= set(guards), key, "unguarded witness")
                for i, low, high in casts:
                    require(-16 <= i < 16 and 0 <= low <= high <= 1 and low < 1, key)
                data[key] = samples, casts, mids, guards, adaptive
    require(next(rows, None) is None, "extra trace data")
    return data


def sharp(name, path, data):
    gap, worst, first = path.sharp()
    hit = path.lead <= acos(C / R) / W + (Q + path.h) / path.speed
    require(hit == (first is not None) == touches(path, worst) == (gap < 0), name)
    if hit:
        require(not touches(path, first - 1e-8) and touches(path, first + 1e-8), name)
    for engine in STATES:
        verdict = data[engine, name, "zero"][-1][0]
        require(verdict == ("hit" if hit else "clear"), name, engine, verdict)
        if name in CHALLENGE:
            casts = data[engine, name, "zero"][1]
            require(len(casts) == 1 and casts[0][0] == -7, name, engine)
            fixed = path.angle(path.time(-7))
            end_z = path.speed * path.time(-6)
            require(separation(end_z, fixed, A, B, path.h) == 0, name, "fixed translation")
    return gap, first


def timing(data):
    for engine in STATES:
        require(not data[engine, "C-thick", "zero"][1], engine, "thick C")
        samples, casts = data[engine, "36", "zero"][:2]
        reported = [[-7, 0.359375, 0.36328125]] if engine == "3d" else []
        require(samples == [-7] and casts == reported, engine, "36")
        require(len(data[engine, "38", "query"][2]) == 2, engine, "query margin")
    path = MAIN["37"]
    fixed = path.angle(path.time(-8))
    entry = -path.h - (A - C * cos(fixed)) / sin(fixed)
    require(abs(entry + 0.1210895955) < 1e-9 and entry - path.sharp()[2] > 0.0036, entry)
    for index, width in ((-101, 0.000000113), (-3232, 0.0000681)):
        path = CHALLENGE["mirror-in"]
        t = path.time(index + 0.5, 16) if index == -101 else path.time(index, 512)
        yaw = abs(path.angle(t))
        overlap = A * cos(yaw) + B * sin(yaw) - C
        require(abs(overlap / width - 1) < 0.002, index, overlap)


def rounded(data):
    # A necessary condition for a rounded parcel to reach a sharp jamb.
    r = 0.016
    core = hypot(A - r, B - r)
    delta = acos((C - r) / core)
    angle = atan2(B - r, A - r)
    q = sqrt((core + r) ** 2 - C ** 2)
    limit = (angle + delta - ALPHA) / W + q
    for name, case in MAIN.items():
        require(case.lead > limit + case.h, name)
        for profile in ("parcel", "both"):
            require(data["jolt", name, profile][-1][0] == "clear", name, profile)

    path = MAIN["B"]
    start, end = path.time(-7), path.time(-6)
    fixed = path.angle(start)

    def distance(t, yaw):
        return separation(t, yaw, A, B, path.h, r, 0)

    entry = root(lambda t: -distance(t, fixed), start, end)
    tick, low, high = data["jolt", "B", "parcel"][1][0]
    require(tick == -7 and low < (entry - start) * 60 < high, entry)
    require(distance(end, fixed) < 0 < distance(end, path.angle(end)), "rounded B")
    shifted = path.angle(start + 1 / 120)
    require((A - r) * cos(shifted) + (B - r) * sin(shifted) + r < C, "B-half")
    require(not data["jolt", "B-half", "parcel"][1], "unexpected shifted cast")

    svg = ElementTree.parse(HERE / "cast.svg")
    for curve in ("turn", "fixed"):
        line = svg.find(f".//*[@id='{curve}']")
        points = line.attrib["points"].split()
        require(len(points) == 101, curve)
        for i, pair in enumerate(points):
            x, y = map(float, pair.split(","))
            t = start + i / 6000
            d = distance(t, path.angle(t) if curve == "turn" else fixed)
            require(abs(x - (100 + 6.7 * i)) < 0.006, curve, i)
            require(abs(y - (396 - 42000 * d)) < 0.006, curve, i)
    touch_x = float(svg.find(".//*[@id='entry']").attrib["cx"])
    require(abs(touch_x - (100 + 670 * (entry - start) * 60)) < 0.006, "drawn crossing")
    require((low, high) == (0.75, 0.84375), "drawn cast range")
    print(f"Rounded B   lead ceiling {limit + path.h:.9f} s   fixed touch {(entry - start)*1000:.4f} ms")


def timeline(data, cases):
    print("engine case profile | sampled  cast  midpoint  guard   (count@first_ms) | search")
    for (engine, name, profile), (samples, casts, mids, guards, adaptive) in data.items():
        def events(items, offset=0, parts=1):
            if not items:
                return "-"
            t = cases[name].time(items[0] + offset, parts)
            return f"{len(items)}@{1000 * t:.3f}"
        print(engine, name, profile, "|", events(samples), events([i for i, _, _ in casts]),
              events(mids, 0.5, 16), events(guards, 0, 16), "|", *adaptive[:2])


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--timeline", action="store_true")
    args = parser.parse_args()
    cases = MAIN | CHALLENGE
    data = capture("main", MAIN) | capture("challenge", CHALLENGE)
    print("Sharp case    lateral gap    first ms    stationary calls")
    for name, path in cases.items():
        gap, first = sharp(name, path, data)
        time = f"{first*1000:.3f}" if first is not None else "clear"
        calls = data["2d", name, "zero"][-1][1]
        print(f"{name:12}  {gap:+.8f}  {time:>10}    {calls}")
    timing(data)
    rounded(data)
    print("Replayed", len(data), "moving trials and 9 controls.")
    print("Stationary exception retained at Jolt mirror-in, midpoint index -101.")
    if args.timeline:
        timeline(data, cases)


if __name__ == "__main__":
    main()
