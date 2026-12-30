"""Read-only replay plus geometric controls, including when run with python -O."""

import sys
from fractions import Fraction
from math import atan, atan2, cos, dist, hypot, pi, sin, sqrt, tan
from pathlib import Path
from struct import pack, unpack_from
from xml.etree import ElementTree
from zlib import crc32, decompressobj

sys.dont_write_bytecode = True

from figure import chart
from measure import measurements, path_length, tsv
from plate import artwork
from swap import ROUTES, SELECTED, Route, hidden_time

HERE = Path(__file__).resolve().parent


def require(ok, message):
    if not ok:
        raise ValueError(message)


def close(got, want, case, tol=1e-8):
    if isinstance(want, (list, tuple)):
        require(len(got) == len(want), f"{case} size changed")
        for i, (x, y) in enumerate(zip(got, want)):
            close(x, y, f"{case}[{i}]", tol)
    elif isinstance(want, str):
        require(got == want, f"{case} got {got!r}, expected {want!r}")
    else:
        require(abs(got-want) <= tol, f"{case} got {got}, expected {want}")


def check_geometry(rows, records):
    # Compare ray position using a convex combination of the eye and stud.
    start, end = 6/17, 18/31
    for name, rule in records:
        case = f"{name} {rule}"
        frames = records[name, rule]
        require(len(frames) == 61, case)
        side = -1 if name == "left" else 1
        lift = 0.32 if name in ("lift", "tall") else 0
        for i, frame in enumerate(frames):
            t = i/60
            eye = side*0.6*t, 4*lift*t*(1-t), -1.2*t
            angle = pi*t/2 if name == "turn" else 0
            goal = 0.24*(cos(angle)-1), 0.24*sin(angle), 2.4
            close(frame.t, t, case)
            close(frame.view.eye, eye, case)
            close(frame.view.vfov, pi*(4-t)/12, case)
            close(frame.angle, angle, case)
            close(SELECTED.position(frame.angle), goal, case)
            # With a static dial x enters at 6/17 and exits at 18/31.
            blocked = name in ("straight", "tall") and start <= t <= end
            require(frame.covered == blocked, f"{case} sight at {i}")
            if rule == "pin":
                require(frame.stored == SELECTED, f"{case} selection changed at {i}")
                close(frame.error, 0, case, 1e-9)
                close(frame.hit.part(), "bar" if blocked else "stud", case)
            if rule == "replace" and name in ("straight", "tall") and i >= 22:
                first = 22/60
                ratio = 1.6/(2.4+1.2*first)
                contact = 0.6*first*ratio, 4*lift*first*(1-first)*ratio
                close(frame.stored.local, contact, f"{case} captured point at {i}")
                close(frame.hit.part(), "bar", case)
            if rule == "world":
                close(frame.hit.name, "dial", case)
                close(frame.hit.local, (0.24*cos(angle), -0.24*sin(angle)), case)

            # Invert pitch and yaw as separate rotations, away from View.project().
            yaw, pitch = frame.view.yaw, frame.view.pitch
            x, y, z = (p-e for p, e in zip(goal, eye))
            side_x, depth = x*cos(yaw)-z*sin(yaw), z*cos(yaw)+x*sin(yaw)
            up, depth = y*cos(pitch)-depth*sin(pitch), depth*cos(pitch)+y*sin(pitch)
            require(depth > 0.08, f"{case} clipped at {i}")
            scale = 270/tan(pi*(4-t)/24)/depth
            close(frame.error, hypot(scale*side_x-120, scale*up-67.5), case)

    # These checks preserve headline counts and distinguish the four rules.
    tests = {
        ("open", "angles"): (0, 0, 18, 9.433294, 0, "stud", "dial"),
        ("open", "pin"): (0, 0, 61, 0, 0, "stud", "dial"),
        ("open", "replace"): (0, 0, 61, 0, 0, "stud", "dial"),
        ("straight", "angles"): (13, 12, 18, 9.433294, 0, "stud", "dial"),
        ("straight", "pin"): (13, 13, 48, 0, 0, "stud", "dial"),
        ("straight", "replace"): (13, 39, 22, 47.080418, 47.080418, "bar", "bar"),
        ("lift", "pin"): (0, 0, 61, 0, 0, "stud", "dial"),
        ("lift", "replace"): (0, 0, 61, 0, 0, "stud", "dial"),
        ("left", "pin"): (0, 0, 61, 0, 0, "stud", "dial"),
        ("tall", "pin"): (13, 13, 48, 0, 0, "stud", "dial"),
        ("tall", "replace"): (13, 39, 22, 71.433691, 71.433691, "bar", "bar"),
        ("turn", "pin"): (0, 0, 61, 0, 0, "stud", "dial"),
        ("turn", "world"): (0, 0, 4, 60.669097, 60.669097, "dial", "dial"),
    }
    require(set(tests) == records.keys(), "missing or extra route")
    for row in rows:
        close(row[3:10], tests[row[:2]], str(row[:2]), 5.1e-7)
        if row[1] == "world":
            close(row[10], 240*sqrt(2), "world-space final local error")
    end_view = records["straight", "replace"][-1].view
    close(end_view.project((0, 0, 2.4)), (647.080418, 202.5), "right of cursor", 5.1e-7)


def check_crossing(rows):
    a, b = 6/17, 18/31

    def y(t, lift):
        return 4*lift*t*(1-t)*(1 - (0.8+1.2*t)/(2.4+1.2*t))

    for name, *values in rows:
        t0, t1 = (0.405, 0.412) if name == "thin" else (a, b)
        factor = min(y(t, 1) for t in (t0, t1))
        min_y = factor*320 if name in ("lift", "tall") else 0
        top = 220 if name == "tall" else 140
        hidden = 0 if name == "lift" else (t1-t0)*1000
        close(values, (t0*1000, t1*1000, min_y, top, min_y-top, top/factor, hidden), name)
    # Extra partial-visibility controls. A 270 mm lift clips both ends of
    # the crossing, while 275 mm clips the descent only. Bisect each half.
    peak = sqrt(6)-2
    for lift in (0.27, 0.275):
        duration = 0
        for edge in (a, b):
            if y(edge, lift) >= 0.14:
                continue
            blocked, clear = edge, peak
            require(y(clear, lift) > 0.14, "partial lift bracket")
            for _ in range(50):
                mid = (blocked+clear)/2
                if y(mid, lift) > 0.14:
                    clear = mid
                else:
                    blocked = mid
            duration += abs(edge-blocked)
        close(hidden_time(Route(lift=lift)), duration, "partial lift")
    # Independent chord sum for the lifted path length.
    n = 8192
    points = [ROUTES["lift"].eye(i/n) for i in range(n+1)]
    close(path_length(0.32), sum(dist(p, q) for p, q in zip(points, points[1:])), "path length")


def check_thin(rows):
    caught = set()
    for hz, phase, rule, n, covered, bars, studs, end, error in rows:
        ticks = [Fraction(j, 4*hz) for j in range(phase, 4*hz, 4) if j]
        times = [0, *ticks, 1]
        blocked = [i for i, t in enumerate(times) if 405 <= 1000*t <= 412]
        case = f"thin {hz} phase {phase} {rule}"
        replace = bool(blocked) and rule == "replace"
        count = len(times)-blocked[0] if replace else len(blocked)
        close((n, covered, bars, studs, end),
              (len(times), len(blocked), count, len(times)-count, "bar" if replace else "dial"), case)
        require((error > 43) if replace else abs(error) < 1e-9, f"{case} final error")
        if replace:
            caught.add((hz, phase))
    require(caught == {(30, 1), (60, 2), (120, 0), (120, 1), (120, 3)}, "thin timing")


def check_grid(rows):
    # The eye and nominal target both have y = 0. Collapse to azimuth only.
    # A horizontal sample offset adds a known angle on the horizontal plane.
    for hz, sample, rule, *values in rows:
        anchor, studs, miss = 0, 0, "-"
        for j in range(1, hz+1):
            t = j/hz
            ex, dz = 0.6*t, 2.4+1.2*t
            radial = hypot(270/tan(pi*(4-t)/24), 67.5)
            aim_x = sample if rule == "matched" else 600
            yaw = atan2(anchor-ex, dz) - atan((aim_x-480)/radial)
            draw = abs(radial*tan(atan2(-ex, dz)-yaw)-120)
            hit = ex + dz*tan(yaw + atan((sample-480)/radial))
            if abs(hit + 0.24) > 0.46:
                miss = 1000*t
                read = "-"
                break
            read = abs(hit)*1000
            studs += int(read <= 25)
            if rule != "pin":
                anchor = hit
        close(values, (j, studs, miss, draw, read, abs(anchor)*1000), f"grid {hz} {sample} {rule}")


def check_art(records):
    source = (HERE/"sight.svg").read_text(encoding="utf-8")
    ElementTree.fromstring(source)
    require(source == chart(records), "sight.svg differs from the measured chart")
    data = (HERE/"dial.png").read_bytes()
    require(data[:8] == b"\x89PNG\r\n\x1a\n", "PNG signature")
    at = 8
    chunks = {}
    for name in (b"IHDR", b"sRGB", b"IDAT", b"IEND"):
        size, tag = unpack_from(">I4s", data, at)
        require(tag == name, f"expected PNG chunk {name}")
        raw = data[at+8:at+8+size]
        require(crc32(tag+raw) == unpack_from(">I", data, at+8+size)[0], f"{tag} CRC")
        chunks[tag] = raw
        at += 12+size
    require(at == len(data) and chunks[b"IEND"] == b"", "PNG tail")
    require(chunks[b"IHDR"] == pack(">IIBBBBB", 880, 224, 8, 2, 0, 0, 0), "PNG format")
    require(chunks[b"sRGB"] == b"\0", "PNG sRGB intent")
    decoder = decompressobj()
    stride = 880*3+1
    raw = decoder.decompress(chunks[b"IDAT"], stride*224+1)
    require(len(raw) == stride*224 and decoder.eof and not decoder.unused_data, "PNG payload")
    require(not any(raw[::stride]), "expected unfiltered PNG")
    pixels = b"".join(raw[k+1:k+stride] for k in range(0, len(raw), stride))
    w, h, rgb = artwork(records)
    require((w, h, rgb) == (880, 224, pixels), "dial.png differs from the camera crops")
    for panel, x, expected in ((0, 600, (105, 54, 40)), (1, 600, (151, 88, 48)),
                               (1, 647, (255, 206, 39)), (2, 600, (255, 206, 39))):
        index = 3*(880*112 + 296*panel + x-444)
        close(pixels[index:index+3], expected, f"panel {panel}, x={x}")


def main():
    rows, records = measurements()
    counts = {"routes": 13, "crossing": 4, "thin": 24, "trace": 61, "grid": 18}
    require({k: len(v) for k, v in rows.items()} == counts, "trace dimensions")
    for name, values in rows.items():
        saved = (HERE/(name+".tsv")).read_text(encoding="utf-8")
        require(saved == tsv(name, values), f"{name}.tsv differs from replay")
    check_geometry(rows["routes"], records)
    check_crossing(rows["crossing"])
    check_thin(rows["thin"])
    check_grid(rows["grid"])
    check_art(records)
    print("view-swap OK | 120 rows | 13 routes | 5/12 thin captures | 18 subpixel cases | 2 figures")


if __name__ == "__main__":
    main()
