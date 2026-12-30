"""Read-only checks for the synthetic routes and their publication. SPDX-License-Identifier: MIT"""

import sys
from fractions import Fraction
from pathlib import Path
from xml.etree import ElementTree

sys.dont_write_bytecode = True
from routes import (
    AROUND, CHECK, CLOSED, EARLY, HEIGHT, ITEM, LATE, OPEN, PRICE, SCREEN, START, WIDTH,
    Trial, first, point, projected, quote_still_current, trace, view,
)


HERE = Path(__file__).resolve().parent
GRID = [point(x, y) for y in range(HEIGHT) for x in range(WIDTH)]


def require(ok, why):
    if not ok:
        raise ValueError(why)


def table(header, rows):
    def line(values):
        return "| " + " | ".join(map(str, values)) + " |"
    return "\n".join(map(line, [header, ["---"] * len(header), *rows]))


def steps(path):
    return len(path) - 1 if path else None


def show(value):
    return "none" if value is None else str(value)


def optics():
    # Independently intersect the field constraints in whole cells.
    for hot in (0, 1):
        full, clear, checkable = set(), set(), set()
        for x in range(24, 32):
            for y in range(7, 14):
                p = point(x, y)
                full.add(p)
                if 8 <= y <= 11 and x <= 30 + hot:
                    continue
                clear.add(p)
                if 25 <= x <= 30 and 12 <= y <= 13:
                    checkable.add(p)
        require((len(full), len(clear), len(checkable)) == (56, 28 - 4*hot, 12), hot)
        for shelf in (CLOSED, OPEN):
            t = Trial(shelf, hotspot=hot)
            require({p for p in GRID if view(p).contains(PRICE)} == full, "crop")
            require({p for p in GRID if t.visible(p)} == clear, ("cursor", hot))
            require({p for p in GRID if t.can_check(p)} == checkable, ("pad", hot))
    require(all(SCREEN.contains(view(p)) for p in GRID), "view outside board")


def modes():
    blocked = (None, None)
    direct = (20, 21)
    detour = (31, 37)
    rows = []
    tests = (
        ("Both", "Hover item or card", "both", "hover", blocked, blocked),
        ("Both", "Keep across blanks", "both", "blank", blocked, detour),
        ("Both", "Pin A", "both", "pin", direct, direct),
        ("Game only", "Pin A", "game", "pin", blocked, blocked),
        ("System only", "Game stays on A", "system", "blank", (20, None), (20, None)),
    )
    for label, keep_label, move, keep, shut, gap in tests:
        row = [label, keep_label]
        for shelf, wanted in ((CLOSED, shut), (OPEN, gap)):
            t = Trial(shelf, move, keep)
            paths = t.walk()
            got = tuple(steps(first(paths, goal)) for goal in (t.visible, t.can_check))
            require(got == wanted, (label, keep, shelf[0], got))
            row.append(" / ".join(map(show, got)))
        rows.append(row)
    # Removing competitors makes a direct, unpinned route possible.
    t = Trial(others=())
    paths = t.walk()
    require(tuple(steps(first(paths, g)) for g in (t.visible, t.can_check)) == direct, "empty")
    # A click location can be inside the pad on one cursor and outside on the other.
    pad = point(25, 12)
    game = Trial(move="game", keep="pin")
    pan = Trial(move="system")
    require(CHECK.has(game.pointers(pad)[1]) and not game.visible(pad), "game-only")
    require(pan.visible(pad) and not pan.can_check(pad), "system-only")
    require(ITEM.has(pan.pointers(pad)[1]), "parked selection")
    require(not Trial().retains(point(13, 10)), "passing an item replaces A")
    return table(["Moves", "Card rule", "Closed shelf", "With a gap"], rows)


def continuity():
    rows = []
    early, late, around = trace(*EARLY), trace(*LATE), trace(*AROUND)
    shortcut = trace((24, 7), (24, 12), (25, 12))
    require(early[0] == late[0] == START, "start")
    require(early[-1] == around[0] == point(24, 7), "early stop")
    require(steps(early) == 31 and steps(late) == 37 and steps(around) == 13, "walk lengths")
    require(early[-1] == shortcut[0] and late[-1] == shortcut[-1], "shortcut joins")
    require(steps(early) + steps(shortcut) == steps(late), "matching arrival")
    for label, hot, opaque, extra in (
        ("No coverage", 0, False, 6),
        ("Left hotspot", 0, True, 13),
        ("Middle hotspot", 1, True, None),
    ):
        t = Trial(hotspot=hot, opaque=opaque)
        paths = t.walk()
        require(all(t.retains(p) for p in early + late + around + shortcut), "card changed")
        require([i for i, p in enumerate(early) if t.visible(p)] == [31], "early sight")
        require([i for i, p in enumerate(late) if t.visible(p)] == [36, 37], "later sight")
        require(t.can_check(late[-1]) and t.can_check(around[-1]), "pad visible")
        # Every route crosses x=13 at y<=2. The resulting lower bound on steps
        # is tight only at a single first sight, independent of BFS tie breaks.
        bounds = {p: (p[0]//4 - 6) + (10 - 2) + (p[1]//4 - 2)
                  for p in GRID if t.visible(p)}
        require({p for p, n in bounds.items() if n <= 31} == {early[-1]}, "unique earliest")
        require(steps(first(paths, t.visible)) == 31, "shortest price path")
        require(steps(first(paths, t.can_check)) == 37, "shortest pad path")
        suffix = first(t.walk(early[-1], continuous=True), t.can_check)
        require(all(t.visible(p) for p in around) == (hot == 0), "outside route")
        hidden = [i for i, p in enumerate(shortcut, 31) if not t.visible(p)]
        require(hidden == ([32, 33, 34, 35] if opaque else []), "shortcut covers the price")
        require(steps(suffix) == extra, "keeping the first sight")
        require(steps(first(t.walk(continuous=True), t.can_check)) == 37, "continuous route")
        via_first = steps(early) + steps(suffix) if suffix else None
        rows.append([label, len(bounds), show(via_first), steps(late)])
    return table(["Cursor", "Clear stops", "Via first sight at 31", "Via later sight at 36"],
                 rows)


def depths():
    require(projected(10) == OPEN, "2D match")
    rows = []
    for z in (10, Fraction(15, 2), 6):
        wall = projected(z)
        top = wall[0]
        # Test the world square by a ray through every quarter-cell location.
        # At depth z the distance from the center in world units is
        # (screen offset in quarter cells) * z / (4 * focal length).
        limit = Fraction(60, 1) / z
        for x in range(4*(WIDTH-1) + 1):
            for y in range(4*(HEIGHT-1) + 1):
                hit = max(abs(x - 4*17), abs(y - 4*1)) <= limit
                require(top.has((x, y)) == hit, ("ray mismatch", z, x, y))
        row = [f"{float(z):g}", f"{top.left/4:g}"]
        for pitch in (4, 2, 1):
            t = Trial(wall, pitch=pitch)
            paths = t.walk()
            # Is there a legal column strictly between the lower and upper tiles?
            passage = any(4*14.5 < x < top.left for x in range(0, 4*WIDTH, pitch))
            for goal in (t.visible, t.can_check):
                require(bool(first(paths, goal)) == passage, ("passage", z, pitch))
            row.append("yes" if passage else "no")
        rows.append(row)
    return table(["Depth", "Left edge", "1 cell", "1/2 cell", "1/4 cell"], rows)


def main():
    optics()
    tables = modes(), continuity(), depths()
    for current in (("A", 17), ("B", 17), ("A", 18), None):
        require(quote_still_current(("A", 17), current) == (current == ("A", 17)),
                ("quote", current))
    if sys.argv[1:] == ["--tables"]:
        print("\n\n".join(tables))
        return
    require(not sys.argv[1:], "Usage: python -B -S studies/inspect/check.py [--tables]")
    from drawing import svg
    article = (HERE / "README.md").read_text(encoding="utf-8")
    for block in tables:
        require(article.count(block) == 1, f"Expected one copy of this table:\n{block}")
    diagram = (HERE / "routes.svg").read_text(encoding="utf-8")
    require(diagram == svg(), "Redraw routes.svg")
    root = ElementTree.fromstring(diagram)
    for tag in ("title", "desc"):
        require(bool(root.findtext("{http://www.w3.org/2000/svg}" + tag)), tag)
    print("Verified both shelves, two hotspots, five pointer rules, three depths, "
          "three step sizes, quote changes, all tables and the SVG.")


if __name__ == "__main__":
    main()
