"""Compare three events on two clocks. See README.md for scope and CSV format."""

import argparse
import csv
import math
import re
from fractions import Fraction
from pathlib import Path

META = "series step mode segment route event".split()
STAMPS = "contact receipt cue light sound link_game link_rec".split()
STEPS = ("before", "middle", "after")
Window = tuple[Fraction, Fraction] | None


def parse(cell: str) -> Window:
    if cell == "-":
        return None
    if not re.fullmatch(r"[+-]?[0-9]+(?:\.[0-9]+)?(?:~[0-9]+(?:\.[0-9]+)?)?", cell):
        raise ValueError(f"Expected milliseconds or milliseconds~radius, got {cell!r}")
    stamp, _, radius = cell.partition("~")
    t, d = Fraction(stamp), Fraction(radius or 0)
    return t - d, t + d


def read(stream):
    records = csv.reader(stream, strict=True)
    if next(records, None) != META + STAMPS:
        raise ValueError("Expected " + ",".join(META + STAMPS))
    groups = {}
    for fields in records:
        if len(fields) != len(META + STAMPS) or any(not f or f.strip() != f for f in fields):
            raise ValueError(f"Check row {records.line_num}. Use - for missing times")
        row = dict(zip(META + STAMPS, fields))
        series, step = row["series"], row["step"]
        group = groups.setdefault(series, {})
        if step not in STEPS or step in group:
            raise ValueError(f"{series} has a duplicate or unknown step")
        for key in STAMPS:
            row[key] = parse(row[key])
        if row["mode"] == "watch" and (row["contact"] or row["receipt"]):
            raise ValueError(f"{series} has a physical input in watch mode")
        if row["cue"] and row["receipt"] and row["cue"][1] < row["receipt"][0]:
            raise ValueError(f"{series} has a cue before its receipt")
        if bool(row["link_game"]) != bool(row["link_rec"]):
            raise ValueError(f"{series} needs both halves of each clock link")
        group[step] = row
    if not groups:
        raise ValueError("No events")
    for name, group in groups.items():
        if len(group) != 3:
            raise ValueError(f"{name} needs before, middle and after")
        rows = [group[key] for key in STEPS]
        if len({r["segment"] for r in rows}) != 1:
            raise ValueError(f"{name} crosses a clock boundary")
        if len({r["mode"] for r in rows}) != 1 or rows[0]["mode"] not in ("tap", "watch"):
            raise ValueError(f"{name} needs one mode, tap or watch")
        if rows[0]["route"] != rows[2]["route"] or len({r["event"] for r in rows}) != 3:
            raise ValueError(f"{name} needs a return route and three unique events")
        for key in STAMPS:
            stamps = [r[key] for r in rows if r[key] is not None]
            if any(u[1] >= v[0] for u, v in zip(stamps, stamps[1:])):
                raise ValueError(f"{name} needs ordered, disjoint events for {key}")
        yield name, rows


def difference(end: Window, start: Window) -> Window:
    if end is None or start is None:
        return None
    return end[0] - start[1], end[1] - start[0]


def change(x, y) -> Window:
    """Middle y minus the line through both endpoints, evaluated at the middle x."""
    if None in x or None in y:
        return None
    (a, b), (c, d), (e, f) = x
    if b >= c or d >= e:
        raise ValueError("Game clock anchors must be ordered and disjoint")
    # The weight grows with x1 and decreases with either endpoint.
    weights = ((c - b) / (f - b), (d - a) / (e - a))
    lo = min(y[1][0] - (1 - w) * y[0][1] - w * y[2][1] for w in weights)
    hi = max(y[1][1] - (1 - w) * y[0][0] - w * y[2][0] for w in weights)
    return lo, hi


def compare(rows):
    p, e, c, v, s, g, r = ([row[key] for row in rows] for key in STAMPS)

    def gap(end, start):
        return [difference(j, i) for j, i in zip(end, start)]

    recorded = {"sound minus light": change(c, gap(s, v))}
    stages = {"cue to light": change(c, v), "cue to sound": change(c, s)}
    if rows[0]["mode"] == "tap":
        recorded["contact to light"] = change(e, gap(v, p))
        recorded["contact to sound"] = change(e, gap(s, p))
        recorded["receipt to cue (game ms)"] = change(e, c)
        inbound = change(e, p)
        stages["contact to receipt"] = (-inbound[1], -inbound[0]) if inbound else None
    return recorded, change(g, r), stages


def show(interval: Window) -> str:
    if interval is None:
        return "missing"

    def signed(n):
        sign = "+" if n > 0 else "-" if n < 0 else ""
        return f"{sign}{abs(n) // 1000}.{abs(n) % 1000:03}"

    lo, hi = math.floor(interval[0] * 1000), math.ceil(interval[1] * 1000)
    return signed(lo) if lo == hi else f"[{signed(lo)}, {signed(hi)}]"


def report(stream, bend=Fraction(0)):
    if bend < 0:
        raise ValueError("Clock error bound must be nonnegative")
    for name, rows in read(stream):
        recorded, link, stages = compare(rows)
        routes = " / ".join(r["route"] for r in rows)
        label = rows[0]["mode"] + (" sham" if rows[0]["route"] == rows[1]["route"] else "")
        yield f"{name}   {label}   {routes}   changes in recorder ms unless marked"
        for key, value in recorded.items():
            yield f"  {key:26}{show(value)}"
        yield f"  {'clock link':26}{show(link)}"
        if link and (link[0] > bend or link[1] < -bend):
            yield "  Link contradiction. Withholding cross-clock stages."
            continue
        if link is None:
            yield "  No independent clock check. Use only recorded gaps if clock error is unknown."
        yield f"  Conditional stages. Assumed clock bend at most {bend} ms and steady reference paths."
        for key, value in stages.items():
            yield f"  {key:26}{show(difference(value, (-bend, bend)))}"


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("csv", type=Path, help="Three events per series, as in sample.csv")
    cli.add_argument(
        "--bend-ms", default="0", help="Bound on clock interpolation error in recorder ms"
    )
    args = cli.parse_args()
    try:
        bound = parse(args.bend_ms)
        if not bound or bound[0] != bound[1]:
            raise ValueError("Expected a single clock error bound")
        with args.csv.open(encoding="utf-8-sig", newline="") as file:
            print("\n".join(report(file, bound[0])))
    except (OSError, ValueError, csv.Error) as error:
        cli.error(str(error))
