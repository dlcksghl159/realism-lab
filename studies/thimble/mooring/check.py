"""Read-only replay of the saved room poses and the sprite placements. Python 3.10+."""

from hashlib import sha256
from math import cos, dist, floor, hypot, pi, radians, sin
from zipfile import ZipFile

from observations import CORE, HERE, PATHS, TRIALS, keys, pictures, table, traces
from rig import check_keys

PITCH = 0.375
ZERO = (0, 0, 0)
EPS = 0.0001


def add(a, b):
    return tuple(x + y for x, y in zip(a, b, strict=True))


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b, strict=True))


def turn(p, degrees):
    c, s = cos(radians(degrees)), sin(radians(degrees))
    x, y, z = p
    return (c * x - s * y, s * x + c * y, z)


def offset(path, i, start, rest):
    # The saved samples are spaced one quarter of a drawing apart.
    k = (i + 4 * start) % 96
    if path == "pin":
        return sub(rest[start * 4]["joint"], rest[k]["joint"])
    if path == "depth":
        return 0, 0, i / 32
    if path in ("leak", "hidden", "copy"):
        x = i / 32
    elif path == "reset":
        x = k / 32
    elif path == "pulse" and k < 48:
        x = 3 * (1 - cos(2 * pi * k / 48))
    elif path == "needle" and k in (25, 26, 27):
        x = 6 if k == 26 else 3
    else:
        x = 0
    return x, -x / 5, 0


def check_world(paths, poses):
    # Independently compose the body, camera, wrapper and decoded local markers.
    error = 0
    for path, frames in paths.items():
        ramp = path in ("ramp", "flat")
        hide = path in ("hidden", "copy")
        tilt = 12 if ramp else 0
        for i, r in enumerate(frames):
            table = -i / 16 if ramp else -i / 32 if hide or path == "carrier" else 0
            planned = turn((table + (9 * i / 16 if ramp else 0), 0, 0), tilt)
            visual = add(planned, offset(path, i, 0, poses["Rest"]))
            if path == "flat":
                visual = (planned[0], 0, 0)
            actual = visual if path == "copy" else planned
            camera = (0, -i / 160) if hide else planned[:2]
            assert r["tilt"] == tilt and r["table"] == table
            assert dist((r["pan"], r["panY"]), camera) < 1e-7
            assert dist(r["body"], actual) < 1e-7 and dist(r["plan"], planned) < 1e-7
            key = poses["Run" if ramp else "Rest"][i % 96]
            for name in CORE:
                expected = add(visual, turn(key[name], tilt))
                error = max(error, dist(expected, r[name]))
    assert error < 3e-7 and len(paths) == len(PATHS) == 12
    print(f"5,772 room samples    largest reconstruction difference {error:.8f} mm")


def check_placement(paths):
    def gap(p, i):
        row = paths[p][i]
        return turn(sub(row["origin"], row["body"]), -row["tilt"])

    def span(name, anchor, axis):
        xs = [r[anchor][axis] for r in paths[name]]
        return max(xs) - min(xs)

    assert [gap("leak", i * 96) for i in range(6)] == [(3 * i, -3 * i / 5, 0) for i in range(6)]
    assert all(gap("carrier", i) == gap("copy", i) == gap("clean", i) == ZERO for i in range(481))
    assert all(gap("hidden", i) == gap("leak", i) for i in range(481))
    assert sub(paths["copy"][-1]["body"], paths["copy"][-1]["plan"]) == (15, -3, 0)
    assert gap("depth", 480) == (0, 0, 15)
    assert abs(span("clean", "joint", 0) - 0.9195846) < 1e-6
    assert abs(span("clean", "joint", 1) - 1.0791663) < 1e-6
    assert all(span("pin", "joint", i) < 1e-6 for i in range(3))
    for foot in ("near", "far"):
        assert all(span("clean", foot, i) == 0 for i in range(3))
        heights = [p[foot][1] for p in paths["pin"]]
        assert abs(max(heights) - 0.384327) < 1e-6 and abs(min(heights) + 0.6948393) < 1e-6

    # Follow a particular point on the moving board for each stance interval.
    misses = []
    for i, row in enumerate(paths["ramp"][:-1]):
        q = i % 96
        if q <= 32:
            name, at = "near", 9
        elif 48 <= q <= 80:
            name, at = "far", 36
        else:
            continue
        p = turn(row[name], -12)
        misses.append(hypot(p[0] - row["table"] - 54 * (i // 96) - at, p[1]))
    assert len(misses) == 330 and max(misses) < EPS
    bob = [turn(sub(r["joint"], r["body"]), -12)[1] for r in paths["ramp"]]
    assert abs(max(bob) - min(bob) - 2.36) < 0.00001
    rise = 240 * sin(radians(12))
    assert abs(paths["ramp"][-1]["origin"][1] - rise) < 1e-7
    assert abs(paths["flat"][-1]["origin"][1]) < 1e-7
    assert all(a["origin"][0] == b["origin"][0] for a, b in zip(paths["flat"], paths["ramp"]))
    assert abs(gap("flat", 480)[1] + rise * cos(radians(12))) < 1e-7
    print(f"330 stance samples    worst miss on the ramp {max(misses):.8f} mm")


def snap(pair, dx=0, dy=0):
    return floor(pair[0] * PITCH + dx + 0.5), floor(-pair[1] * PITCH + dy + 0.5)


def check_starts(rest):
    starts = {}
    for r in table("starts.tsv"):
        path, start = r["path"], int(r["start"])
        gaps = [offset(path, i, start, rest) for i in range(481)]
        d = [hypot(*p) for p in gaps]
        assert abs(float(r["initial"]) - d[0]) < 3e-7
        assert abs(float(r["net"]) - dist(gaps[0], gaps[-1])) < 3e-7
        assert abs(float(r["peak"]) - max(d)) < 3e-7
        for name, skip in [("jump", 1), ("repeat", 96)]:
            worst = max(map(dist, gaps, gaps[skip:]))
            assert abs(float(r[name]) - worst) < 3e-7
        assert int(r["off60"]) == sum(x > EPS for x in d[:-1])
        assert int(r["off15"]) == sum(x > EPS for x in d[:-1:4])
        for name, delta in [("snap", 0), ("nudge", 7 / 32)]:
            assert int(r[name]) == sum(snap(p, delta) != (0, 0) for p in gaps[:-1:4])
        assert (path, start) not in starts
        starts[path, start] = r
    assert set(starts) == {(p, i) for p in TRIALS + ("pin",) for i in range(24)}
    for name, total in zip(TRIALS, (0, 0, 23, 11, 0), strict=True):
        assert sum(float(starts[name, i]["initial"]) > EPS for i in range(24)) == total
    assert all(starts["pin", i]["snap"] == "0" for i in range(24))
    assert sum(starts["pin", i]["nudge"] != "0" for i in range(24)) == 7


def check_strips():
    digests = {
        "Rest": "1f76f10a561ebf8de0888f660568c3edc7f42668d6254508aa9399d52f5b39ca",
        "Run": "b9289c569fe6d2d1976aa4e2e8b289dcc1d008722b44f553cd80c764c845ff8d",
    }
    sheets = {action: list(pictures(action)) for action in digests}
    with ZipFile(HERE.parent / "cloth/small.zip") as archive:
        for action, frames in sheets.items():
            assert sha256(b"".join(frames)).hexdigest() == digests[action]
            assert len(set(frames)) == 24
            for i, pixels in enumerate(frames):
                if action == "Run" or not i:
                    previous = archive.read(f"{action.lower()}{i:02}-0-48.rgba")
                    assert previous[9216 + 3 : 2 * 9216 : 4] == pixels[3::4]
    return sheets["Rest"]


def placed(pixels, shift):
    # Infinite transparent canvas. An integer translation changes no source cell.
    x, y = shift
    return {
        (x + i % 48, y + i // 48): pixels[4 * i : 4 * i + 4]
        for i, a in enumerate(pixels[3::4])
        if a
    }


def check_sprites(paths, frames):
    def place(row, dx=0):
        return snap(sub(row["origin"], (row["pan"], row["panY"], 0)), dx)

    # Orthographic profile. Freeze each drawing for four samples.
    originals = [placed(img, (0, 0)) for img in frames]
    for p in originals:
        assert {x for (x, y), v in p.items() if y == 41 and v[3] >= 128} == set(range(23, 32))
    for name in ("clean", "carrier", "hidden", "copy", "depth", "pin"):
        assert all(place(r) == (0, 0) for r in paths[name])
    needle = paths["needle"][:-1]
    assert [sum(place(r) != (0, 0) for r in needle[k::4]) for k in range(4)] == [0, 5, 5, 5]
    assert set(place(r) for r in needle) == {(0, 0), (1, 0), (2, 0)}
    for delta in range(8):
        changes = []
        for i, row in enumerate(paths["pin"][:96:4]):
            moved = placed(frames[i], place(row, delta / 32))
            if moved != originals[i]:
                assert {x for (x, y), v in moved.items() if y == 41 and v[3] >= 128} == set(
                    range(24, 33)
                )
                changes.append(i)
        assert changes == ([14, 15, 16] if delta == 7 else [])
    # Sprite versus 3D marker projection, including pivot and uphill rotation.
    src = json_rows()
    peak = 0
    for case in ("clean", "leak", "hidden", "ramp"):
        for i, r in enumerate(paths[case][::4]):
            source = src["run" if case == "ramp" else "rest", i % 24]
            # Corner coordinates of the projected origin before pixel snapping.
            u = 26.625 + PITCH * (r["origin"][0] - r["pan"])
            v = 41.625 - PITCH * (r["origin"][1] - r["panY"])
            for k in ("joint", "near", "far"):
                x, _, z = source[k]
                a, b, _ = turn((x * PITCH, -z * PITCH, 0), -r["tilt"])
                marker = (
                    26.625 + PITCH * (r[k][0] - r["pan"]),
                    41.625 - PITCH * (r[k][1] - r["panY"]),
                )
                peak = max(peak, dist(marker, (u + a, v + b)))
    assert peak < 0.00001
    print(f"48 drawings    peak projected pivot/marker mismatch {peak:.8f} px")


def json_rows():
    import json

    return {
        (r["action"], r["step"]): r
        for r in json.loads((HERE.parent / "studio/poses.json").read_bytes())
    }


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Keep assertions enabled")
    poses = keys()
    paths = traces()
    check_keys(poses)
    check_world(paths, poses)
    check_placement(paths)
    check_starts(poses["Rest"])
    check_sprites(paths, check_strips())
    print("144 five-loop starts verified. The pin first separates at grid offset 7/32.")
