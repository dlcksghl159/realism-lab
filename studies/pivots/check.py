"""Read-only offline replay. Use --trace to print every paired eye measurement."""

from math import atan, cos, degrees, hypot, isfinite, radians, sin, sqrt
from pathlib import Path
import sys

import cab
import roof
import rover
from geometry import Pose, add, angular_gap, roll, scale, sub, unit, yaw

HERE = Path(__file__).resolve().parent
EPS = 1e-6


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def close(measured, expected):
    require(abs(measured - expected) < EPS, (measured, expected))


def summaries(pairs):
    for profile in cab.PROFILES:
        for rule in cab.RULES:
            group = [p for p in pairs if p["rule"] == rule and p["profile"] == profile]
            errors = ("delta_err", "on_err", "off_err", "rot_err_deg")
            yield {
                "profile": profile,
                "rule": rule,
                "pairs": len(group),
                "unbound": sum(not p["bound"] for p in group),
                "bad_length": sum(
                    abs(hypot(p["dx"], p["dy"], p["dz"]) - abs(p["lift"])) >= EPS for p in group
                ),
                "bad_delta": sum(p["delta_err"] >= EPS for p in group),
                "bad_full": sum(max(p[k] for k in errors) >= EPS for p in group),
                "peak_cross_mm": max(hypot(p["dx"], p["dz"]) for p in group),
                **{"max_" + k: max(p[k] for p in group) for k in errors},
            }


def readings(pairs):
    for pair in pairs:
        u, v = pair["bolt"] or ("outside", "outside")
        yield {**{k: v for k, v in pair.items() if k != "bolt"}, "bolt_u": u, "bolt_v": v}


def check_rover(steps, holds):
    require(len(steps) == 112, len(steps))
    for a, d in zip(steps[::2], steps[1::2], strict=True):
        close(a["dx"] + d["dx"], 0)
        close(a["dy"] + d["dy"], 0)
    for row in steps:
        if row["rule"] == "actor":
            close(row["step_error"], 0)
            close(row["left"], 6 * rover.KEYS[row["key"]])
            close(row["toward"], 0)
            close(row["length"], 6)
            close(row["face_error_deg"], 0)
        if row["rule"] == "mirror":
            close(row["self_left"], 6 * rover.KEYS[row["key"]])
    for mark, left in (("N", (-6, 0)), ("E", (0, -6)), ("S", (6, 0)), ("W", (0, 6))):
        target = scale(rover.COMPASS[mark], 160)
        request, after, _ = rover.step(target, 1, fraction=0.5)
        require(request == left and after == scale(left, 0.5), (request, after))
    require(rover.step((0, 0), 1, last=(1, 0))[0] == (0, -6), "center fallback")
    require(rover.step((7, -4), 0)[1] == (0, 0), "opposite inputs")
    # The original heading of up makes stale heading and screen X identical.
    for name, expected in (("actor", (6, 0)), ("screen", (-6, 0)), ("previous", (0, -6))):
        require(rover.step((0, 160), 1, rule=name, last=(1, 0))[0] == expected, name)
    # Polar and component forms must agree well away from the eight test marks.
    for q in ((0.007, -1.2), (83, -57), (-8700, 9200)):
        d = rover.step(q, 1)[0]
        close(hypot(*sub(d, rover.angle_offset(q, 1, 6))), 0)

    for p in holds:
        r, count = p["radius"], p["ticks"]
        sizes = [2] * 105 + [30] if p["rate"] == "hitch" else [240 / count] * count
        close(sum(sizes), 240)
        close(p["sum_step_sq"], sum(s * s for s in sizes))
        if p["rule"] == "actor":
            close(p["range"], sqrt(r * r + p["sum_step_sq"]))
            close(p["first_toward"], 0)
        else:
            close(p["range"], r)
            require(p["first_toward"] > EPS, p)
            if p["rule"] == "project":
                close(p["angle_deg"], degrees(sum(atan(s / r) for s in sizes)))
            else:
                close(p["short_deg"], 0)


def check_camera(pairs):
    require(len(pairs) == 1404, len(pairs))
    for row in pairs:
        i, profile = row["frame"], row["profile"]
        if row["rule"] == "seat":
            for key in ("delta_err", "on_err", "off_err", "rot_err_deg"):
                close(row[key], 0)
            close(row["yaw"], cab.head_input(profile, i)[1])
        elif row["rule"] == "head":
            tilt = cab.head_input(profile, i)[2]
            close(row["delta_err"], 2 * abs(row["lift"]) * sin(radians(tilt / 2)))
        elif row["rule"] == "old" and profile != "untracked":
            close(row["dy"], 0)
        elif row["rule"] == "slot":
            require(bool(row["bound"]) == (row["cab"] == "A"), row)
        elif row["rule"] == "stale":
            close(row["delta_err"], 0)
            first_cut = (row["visit"], i) in ((1, 4), (2, 8))
            require((row["off_err"] > EPS) == first_cut, row)

    # A screen-space check that shares an erroneous parent cancels the fault.
    clean, wrong = (cab.eye("A", 4, "tilt", True, mode)[0] for mode in ("seat", "old"))
    mark = Pose(cab.reference("A", 4, "tilt", True)[2])
    moved_mark = wrong @ clean.inverse() @ mark
    correct = cab.sight(clean, mark.p)
    close(hypot(*sub(correct, cab.sight(wrong, moved_mark.p))), 0)
    require(hypot(*sub(correct, cab.sight(wrong, mark.p))) > 50, "external bolt")
    # A rigid basis and the whole-world placement can change together.
    g = Pose((700, -101, 59), yaw(71))
    close(hypot(*sub(correct, cab.sight(g @ clean, (g @ mark).p))), 0)
    # A rotating seat around a hinge 700 mm below a still eye.
    hinge = Pose((0, -700, 0))
    swung = hinge @ Pose(r=roll(6)) @ hinge.inverse()
    close(swung.p[0], -700 * sin(radians(6)))
    close(swung.p[1], 700 * (cos(radians(6)) - 1))
    close(hypot(*swung.p), 1400 * sin(radians(3)))
    close(angular_gap(swung.r, Pose().r), 6)


def check_roof(rows):
    for row in rows:
        if row["rule"] in ("roof", "flipped"):
            close(row["out"], 0)
            close(row["travel"], row["defined"])
            close(row["left"], row["defined"] * (-1 if row["rule"] == "flipped" else 1))
    # Equal and opposite tiny perturbations about the singular view.
    for dx in (-1e-5, 1e-5):
        require(roof.left(roof.UP, unit(add(roof.UP, (dx, 0, 0))), "roof") == (0, 0, 0), dx)


def tsv(rows):
    def fmt(value):
        if isinstance(value, float):
            require(isfinite(value), value)
            return "0" if abs(value) < 0.5e-6 else f"{value:.6f}".rstrip("0").rstrip(".")
        return str(value)

    lines = ["\t".join(rows[0])]
    for row in rows:
        lines.append("\t".join(fmt(v) for v in row.values()))
    return "\n".join(lines) + "\n"


def tables():
    steps, holds, pairs = list(rover.single_steps()), list(rover.holds()), list(cab.samples())
    check_rover(steps, holds)
    check_camera(pairs)
    roof_rows = list(roof.cases())
    check_roof(roof_rows)
    crest = [p for p in readings(pairs) if p["frame"] == 4 and p["profile"] == "tilt"]
    return {
        "steps": steps,
        "holds": holds,
        "cabs": list(summaries(pairs)),
        "crest": crest,
        "roof": roof_rows,
    }


if __name__ == "__main__":
    if sys.argv[1:] == ["--trace"]:
        print(tsv(list(readings(cab.samples()))), end="")
    else:
        for name, table in tables().items():
            stored = (HERE / (name + ".tsv")).read_text(encoding="utf-8")
            require(stored == tsv(table), f"{name}.tsv changed")
            print(f"{name}  {len(table)} rows matched")
        print("Verified 1,404 paired cab poses and all controls.")
