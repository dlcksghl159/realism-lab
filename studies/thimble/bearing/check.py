"""Independently replay the study with Python 3.10+, offline. No generated files."""

import csv
import json
from collections import Counter
from hashlib import sha256
from itertools import product
from math import cos, dist, floor, hypot, radians, sin
from zipfile import ZipFile

from toy import HERE, PLATES, POSES, area, common, cross, read

TICKS = range(24)
SIGNS = (-1, 1)
EPS = 0.0001
HEADERS = {
    "cuts": "i foot j left delay samePhase sprite toe segment yaw yawToe handoff pinGap pinReach otherReach step noStep stepFirst",
    "passes": "policy base move mirror travel first matched planted slid maxCenter maxTip lost sameBoot sameCenter sameToe",
    "views": "deg lens px face match wrong ambiguous minWant maxWant minTip maxTip oppositeMatches oppositeAmbiguous",
    "rays": "deg face i axis tip marker cell hitTri feltTri noseTri hitAhead feltAhead noseAhead nosePixels cellTri cellRange",
}


def records(name):
    with (HERE / (name + ".tsv")).open(encoding="utf8") as file:
        lines = csv.reader(file, delimiter="\t")
        header = next(lines)
        assert header == HEADERS[name].split()
        data = [row for row in lines if row]
        assert all(len(row) == len(header) for row in data)
        return data


def equal(row, *target):
    assert len(row) == len(target)
    for actual, expected in zip(row, target):
        if isinstance(expected, float):
            assert abs(float(actual) - expected) < 0.000051, (row, target)
        else:
            assert actual == str(expected), (row, target)


def keys(raw):
    ref = [p for p in json.loads(POSES.read_bytes()) if p["action"] == "run"]
    saved = json.loads((HERE / "keys.json").read_bytes())
    assert len(ref) == len(saved) == len(raw) == 24
    source = engine = ankle = 0
    support = []
    for i, r in enumerate(raw):
        assert ref[i]["step"] == i and saved[i].keys() == r.keys()
        fields = ref[i].keys() - {"action", "step"}
        assert len(fields) == 9 and fields <= r.keys()
        source = max(source, *(dist(r[k], ref[i][k]) for k in fields))
        engine = max(engine, *(dist(r[k], saved[i][k]) for k in r))
        feet = []
        for foot in ("near", "far"):
            ankle = max(ankle, dist(r[foot + "Socket"], r[foot + "Shin"]))
            heights = [r[foot + s][2] for s in ("", "Back", "Toward")]
            assert min(heights) > -EPS
            if max(heights) < EPS:
                feet.append(foot)
        assert len(feet) <= 1
        support.append(feet[0] if feet else "air")
    assert support == ["near"] * 9 + ["air"] * 3 + ["far"] * 9 + ["air"] * 3
    assert max(source, engine, ankle) < EPS
    print(f"Peak errors in mm    studio {source:.7f}    Three {engine:.7f}    socket {ankle:.7f}")
    return support


def cuts(raw, feet):
    data = records("cuts")
    assert len(data) == 24
    span_ok, other_ok = set(), set()
    for i, line in enumerate(data):
        f = feet[i]
        j = (8 - i) % 24
        assert feet[j] == f
        if f == "air":
            equal(line, i, f, j, ".", 0, *(["."] * 13))
            continue
        age = i % 12
        x = 9 - 2.25 * age
        assert abs(raw[i][f][0] - x) < EPS
        old = raw[i]
        other = "far" if f == "near" else "near"

        # Independently search all new ticks, including the ones without contact.
        def yaw(k, key):
            u, v, h = raw[k % 24][key]
            return (-u, -v, h)

        gaps = [dist(old[f], yaw(k, f)) for k in TICKS]
        assert abs(min(gaps) - 12.56) < EPS and gaps.index(min(gaps)) == j
        match = [k for k in TICKS if dist(old[f], yaw(k, other)) < EPS]
        assert match == [(j + 12) % 24]
        for tip, opposite in [("Toward", "Back"), ("Back", "Toward")]:
            assert dist(old[f + tip], yaw(j + 12, other + opposite)) < EPS
            assert abs(dist(old[f + tip], yaw(j, f + tip)) - hypot(12.56, 16.38)) < EPS
        # Compare from the previous visible drawing if the boot was already down.
        if age:
            for label in ("", "Back", "Toward"):
                assert abs(raw[i - 1][f + label][0] - old[f + label][0] - 2.25) < EPS
        # Freeze the whole old shoe. Length alone ignores joint axes and collisions.
        pin = old[f + "Socket"]
        reach = dist(pin, yaw(j, f + "Hip"))
        switched = dist(pin, yaw(j + 12, other + "Hip"))
        if 0.49 < reach < 22.17:
            span_ok.add(age)
        if 0.49 < switched < 22.17:
            other_ok.add(age)
        assert abs(dist(pin, yaw(j, f + "Shin")) - hypot(12.56, 6.24)) < EPS
        equal(
            line,
            i,
            f,
            j,
            age,
            age + 1,
            abs(2 * x),
            0.0,
            16.38,
            0.0,
            12.56,
            hypot(12.56, 16.38),
            0.0,
            hypot(12.56, 6.24),
            reach,
            switched,
            0.0 if age else ".",
            2.25,
            4.5 if age < 8 else ".",
        )
    assert span_ok == {1, 2, 3, 4} and other_ok == set(range(8))
    print("24 cuts   18 planted   16 continuing into the cut   6 in air   0 same-boot yaw matches")


def run(policy, start, move, feet):
    # Search decoded contacts for the two ways of reaching flight.
    delay = 0
    phase = 8 - start
    if policy in ("forward", "stale"):
        phase = start
    elif policy in ("backward", "rewind"):
        delay = 25
    elif policy == "late":
        delay = 1
    elif policy == "air":
        delay = next(t for t in TICKS if feet[(start - t) % 24] == "air")
    elif policy == "swap":
        phase += 12
    elif policy == "skip" and feet[start] != "air":
        phase = next(start + t for t in TICKS if feet[(start + t) % 24] == "air")
    for t in range(25):
        if t < delay:
            yield (start - t) % 24, -move
        else:
            yield (phase + t) % 24, -move if policy == "stale" else move


def strides(raw, feet):
    data = records("passes")
    policies = "forward stale rewind backward turn late air swap skip".split()
    cases = list(product(policies, ("A", "B"), SIGNS, SIGNS))
    assert len(data) == len(cases)
    for row, (policy, base, move, mirror) in zip(data, cases):
        travel = move * mirror if base == "A" else mirror
        want = -move if policy == "backward" else move
        first = matched = slides = lost = same = centers = toes = intervals = 0
        center = toe = 0.0

        def boot(i, sign, t):
            if feet[i] == "air":
                return None

            def at(key):
                x, y, z = raw[i][feet[i] + key]
                return sign * x + move * t * 2.25, sign * y, z

            return feet[i], at(""), at("Toward")

        for start in TICKS:
            old = boot(start, -move, 0)
            for t, (i, face) in enumerate(run(policy, start, move, feet)):
                if t < 24 and want * face * (raw[i]["tip"][0] - raw[i]["head"][0]) > 0:
                    matched += 1
                    first += t == 0
                foot = boot(i, face, t)
                if t == 0 and old and not foot:
                    lost += 1
                if old and foot:
                    dc = dist(old[1], foot[1])
                    dt = dist(old[2], foot[2])
                    if not t:
                        same += old[0] == foot[0]
                        centers += dc < EPS
                        toes += dt < EPS
                    elif old[0] == foot[0]:
                        intervals += 1
                        center = max(center, dc)
                        toe = max(toe, dt)
                        slides += dc > EPS
                old = foot
        assert intervals == 24 * 16
        equal(
            row,
            policy,
            base,
            move,
            mirror,
            travel,
            first,
            matched,
            intervals,
            slides,
            center,
            toe,
            lost,
            same,
            centers,
            toes,
        )
        if policy == "late":
            assert first == 0 and matched == 552 and slides == 16
        if policy == "air":
            assert (first, matched, slides, toes) == (6, 486, 0, 18)
        if policy == "skip":
            assert (first, matched, slides, lost) == (24, 576, 0, 18)
    print(
        "72 stride sweeps   24 starts each   late turn passes 552/576 but misses every first drawing"
    )


def views(raw):
    # A separate pinhole and parallel projection, from the source keys.
    rows = records("views")
    cases = list(product(range(181), ("flat", "persp"), (24, 48), SIGNS))
    assert len(rows) == len(cases)
    for row, (angle, lens, size, sign) in zip(rows, cases):
        c, s = cos(radians(angle)), sin(radians(angle))

        def u(x, y, _):
            depth = 380 - sign * (s * x - c * y) if lens == "persp" else 380
            return size / 128 * sign * (c * x + s * y) * 380 / depth

        body, turn = [], []
        match = wrong = false_match = uncertain = 0
        for pose in raw:
            x, y, z = pose["head"]
            axis = u(x + 25.04, y, z) - u(x, y, z)
            nose = u(*pose["tip"]) - u(x, y, z)
            body.append(axis)
            turn.append(nose)
            if min(abs(axis), abs(nose)) >= 1:
                if axis * nose > 0:
                    match += 1
                else:
                    wrong += 1
            tx, ty, tz = pose["tip"]
            opposite_axis = u(25.04 - x, -y, z) - u(-x, -y, z)
            opposite_nose = u(-tx, -ty, tz) - u(-x, -y, z)
            if min(abs(opposite_axis), abs(opposite_nose)) < 1:
                uncertain += 1
            elif opposite_axis * opposite_nose > 0:
                false_match += 1
        equal(
            row,
            angle,
            lens,
            size,
            sign,
            match,
            wrong,
            24 - match - wrong,
            min(body),
            max(body),
            min(turn),
            max(turn),
            false_match,
            uncertain,
        )
        if angle == 90:
            assert match == wrong == 0
        if angle == 84 and lens == "persp" and size == 48:
            assert (match, wrong) == (0, 24 if sign == 1 else 0)
            assert false_match == (14 if sign == 1 else 0)
            assert max(map(abs, body)) < 1.25
    print(
        "1,448 camera sweeps   90 degree view ambiguous   84 degree perspective counterexample verified"
    )


def ray_hits(raw, triangle):
    # In the original, unturned frame, turn the camera instead. Re-intersect
    # three reported faces on each marker ray. The Node sweep tests all meshes.
    def sub(a, b):
        return tuple(x - y for x, y in zip(a, b))

    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))

    def hit(poly, origin, direction):
        a, b, c = poly
        normal = cross(sub(b, a), sub(c, a))
        den = dot(normal, direction)
        assert den > 0
        t = dot(normal, sub(a, origin)) / den
        q = [x + y * t for x, y in zip(origin, direction)]
        weights = []
        for start, end in ((b, c), (c, a), (a, b)):
            edge = cross(sub(end, start), sub(q, start))
            weights.append(dot(normal, edge) / dot(normal, normal))
        assert min(weights) > -EPS
        return t, weights

    observed = Counter()
    rgb = (HERE / "rays.rgb").read_bytes()
    probes = records("rays")
    assert len(probes) == 72
    assert Counter((r[5] == "Head/Cherry", r[6] == "Head/Cherry") for r in probes[:24]) == {
        (True, True): 1,
        (True, False): 3,
        (False, True): 11,
        (False, False): 9,
    }
    for idx, (deg, face) in enumerate([(0, 1), (84, 1), (84, -1)]):
        c, s = cos(radians(deg)), sin(radians(deg))
        eye = (380 * s * face, -380 * c * face, 47)

        def horizontal(x, y, z):
            return 48 / 128 * 380 * face * (c * x + s * y) / (380 - face * (s * x - c * y))

        for i, row in enumerate(probes[24 * idx : 24 * (idx + 1)]):
            tip = raw[i]["tip"]
            x, y, z = raw[i]["head"]
            origin = horizontal(x, y, z)
            axis = horizontal(x + 25.04 * face, y, z) - origin
            dx = horizontal(*tip) - origin
            equal(row[:5], deg, face, i, axis, dx)
            d = tuple(v / dist(tip, eye) for v in sub(eye, tip))
            ahead = [
                hit(triangle(4 * i, key, int(k)), tip, d)[0]
                for key, k in zip((row[5], "Head/Felt", "Head/Cherry"), row[7:10])
            ]
            assert all(abs(a - float(b)) < EPS for a, b in zip(ahead, row[10:13]))
            assert ahead[0] + EPS >= max(ahead)
            if deg == 84 and face > 0:
                assert row[5] == row[6] == "Head/Cherry"
            if face < 0:
                # All nose vertices lie within 4 mm of the tip marker.
                assert ahead[1] > 40 and row[6] != "Head/Cherry"
                observed[row[5]] += 1
            assert row[13] == (str((1, 4, 0)[idx]) if i == 3 else ".")
            # The pixel-center ray can land on another part of the model.
            focal = 380 * 48 / 128
            depth = 380 - face * (s * tip[0] - c * tip[1])
            u = floor(24 + horizontal(*tip))
            v = floor(24 - focal * (tip[2] - 47) / depth)
            side = (u + 0.5 - 24) / focal
            back = (face * (s - c * side), -face * (c + s * side), (v + 0.5 - 24) / focal)
            poly, colors = triangle(4 * i, row[6], int(row[14]), colors=True)
            t, weights = hit(poly, eye, tuple(y / hypot(*back) for y in back))
            assert abs(-t - float(row[15])) < EPS
            if i == 3:
                for channel in range(3):
                    value = dot(weights, [c[channel] for c in colors]) / 65535
                    encoded = (
                        12.92 * value if value <= 0.0031308 else 1.055 * value ** (1 / 2.4) - 0.055
                    )
                    offset = 3 * ((48 * idx + v) * 48 + u) + channel
                    assert abs(round(255 * encoded) - rgb[offset]) <= 1
    assert observed == {"Head/Felt": 19, "Spindle/Spin": 4, "Needle/Spin": 1}
    assert (
        len(rgb) == 3 * 3 * 48 * 48
        and sha256(rgb).hexdigest()
        == "91928f2939fa609e8b83a8d126f6e52d44a0e902000a30e84951fb5edb7a6d98"
    )
    print(
        "72 marker rays and pixel rays   288 triangle intersections   24/24 rear rays blocked before the nose"
    )


def outlines(samples, sole):
    old = samples[12]["near"]

    def ratio(phase, foot):
        x, y, z = samples[round(phase * 4)][foot]
        assert abs(z) < EPS
        turned = [(-a - x - old[0], -b - y - old[1]) for a, b in sole]
        shared = area(common(sole, turned))
        assert abs(shared - area(common(turned, sole))) < EPS
        return shared / (area(sole) + area(turned) - shared)

    assert abs(area(sole) - 125.51202) < EPS and abs(area(common(sole, sole)) - area(sole)) < EPS
    overlap = [ratio(5, "near"), ratio(17, "far"), ratio(17.25, "far")]
    assert [round(x * 100, 2) for x in overlap] == [0, 88.67, 91.47]
    for k in range(33):
        for i, f in [(k, "near"), (k + 48, "far")]:
            step = samples[i]
            assert abs(step[f][0] - 9 + 2.25 * k / 4) < EPS and abs(step[f][2]) < EPS
            assert dist(step[f + "Shin"], step[f + "Socket"]) < EPS
    later = samples[69]
    for end, expected in [("", 0.5625), ("Toward", 15.8175), ("Back", 16.9425)]:
        a, b = samples[12]["near" + end], later["far" + end]
        assert abs(dist(a, (-b[0], -b[1], b[2])) - expected) < EPS
    print(
        "Sole outline area %.5f mm^2   overlap at 5, 17, 17.25" % area(sole),
        *(f"{v:.2%}" for v in overlap),
    )


def sprite_runs(arrows, feet):
    # Read the actual oriented pixel columns in order, including the first frame.
    for row in records("passes"):
        policy, base = row[:2]
        if base == "B":  # Translating the whole drawing cannot change these signs.
            continue
        travel, view = map(int, row[2:4])
        wanted = -travel if policy == "backward" else travel
        for atlas in SIGNS:
            first = matched = 0
            for start in TICKS:
                for t, (k, face) in enumerate(run(policy, start, travel, feet)):
                    if t < 24 and arrows[k, atlas, face, view] == wanted * view:
                        first += t == 0
                        matched += 1
            equal(row[5:7], first, matched)


def sprites(raw, feet):
    assert (
        sha256(PLATES.read_bytes()).hexdigest()
        == "ebd2ae4e6df7d1e795c63482d47c8325bd8416eb12e85e92130b3cfee27737e2"
    )
    expected = {
        # size, baked quarter, cursor -> sums of changed cells for same, remap and stale pivot
        (24, 0, 0): (72, 24, 96),
        (24, 0, 0.25): (64, 12, 96),
        (24, 1, 0): (68, 36, 108),
        (24, 1, 0.25): (56, 0, 108),
        (48, 0, 0): (120, 32, 184),
        (48, 0, 0.25): (124, 4, 184),
        (48, 1, 0): (132, 12, 204),
        (48, 1, 0.25): (132, 12, 204),
    }
    cases = 0
    with ZipFile(PLATES) as z:
        for w, q, seed in product((24, 48), (0, 1), (13, 307)):
            P = 426 * w / 768 + q / 4
            y = floor(666 * w / 768)
            art = [z.read(f"{w}-{q}-{seed}-{i:02d}.rgba") for i in TICKS]
            arrows = {}
            for i, (image, pose) in enumerate(zip(art, raw)):
                assert len(image) == 4 * w * w
                cols = [
                    b"".join(image[p : p + 4] for p in range(4 * x, len(image), 4 * w))
                    for x in range(w)
                ]

                def dot(key):
                    x, _, up = pose[key]
                    cell = floor(P + x * w / 128)
                    row = floor((666 - 6 * up) * w / 768)
                    assert cols[cell][row * 4 + 3] > 0
                    return cell

                base, tip = dot("head"), dot("tip")
                assert tip > base and cols != cols[::-1]
                assert cols.count(cols[base]) == cols.count(cols[tip]) == 1
                for atlas, face, camera in product(SIGNS, repeat=3):
                    baked = cols[::atlas]
                    displayed = baked[:: face * atlas][::camera]
                    assert displayed == cols[:: face * camera]
                    assert (baked[::face][::camera] == displayed) == (atlas == 1)
                    arrow = displayed.index(cols[tip]) - displayed.index(cols[base])
                    assert arrow * face * camera > 0
                    arrows[i, atlas, face, camera] = 1 if arrow > 0 else -1
                    cases += 1
            sprite_runs(arrows, feet)

            def line(i, flip=False, cut=128):
                return {
                    x if not flip else w - 1 - x
                    for x in range(w)
                    if art[i][4 * (w * y + x) + 3] >= cut
                }

            for cursor in (0, 0.25):

                def cells(i, flip=False, wrong=False, cut=128):
                    shift = floor(cursor + 0.5 - (w - P if flip and not wrong else P))
                    return {x + shift for x in line(i, flip, cut)}

                totals = [0] * 3
                for i, f in enumerate(feet):
                    if f == "air":
                        continue
                    before = cells(i)
                    after = [
                        cells(i, True),
                        cells((8 - i) % 24, True),
                        cells((8 - i) % 24, True, True),
                    ]
                    assert before and all(after)
                    changes = [len(before ^ current) for current in after]
                    if w == 48 and q == 0 and i == 3:
                        assert changes[:2] == ([0, 2] if cursor == 0 else [2, 0])
                        if cursor == 0:
                            assert before == set(range(-3, 3)) and after[1] == set(range(-2, 4))
                            assert cells(3, cut=64) != cells(3, True, cut=64)
                    totals = [a + b for a, b in zip(totals, changes)]
                assert tuple(totals) == expected[w, q, cursor]
            if w == 48 and q == 0:
                assert not any(line(i, cut=192) for i, f in enumerate(feet) if f != "air")
    print(
        f"{cases} atlas, facing and view combinations   48 px cut at 3 reverses with 1/4 px placement"
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Keep assertions enabled")
    samples, outline, triangle = read(quarters=True)
    raw = samples[::4]
    feet = keys(raw)
    cuts(raw, feet)
    strides(raw, feet)
    views(raw)
    ray_hits(raw, triangle)
    outlines(samples, outline)
    sprites(raw, feet)
