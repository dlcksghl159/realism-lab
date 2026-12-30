"""Offline checks for the release-camera study. Reads local text only. MIT."""

from collections import Counter
from fractions import Fraction
from pathlib import Path
from xml.etree import ElementTree

from rim import SHOTS, TIMES, compare, picture, timings, trial

HERE = Path(__file__).resolve().parent


def require(condition, *details):
    if not condition:
        raise AssertionError(details)


def measure():
    # Independently multiply the projected radius test by 5 * token distance.
    # rim.py projects the actual endpoints and intersects intervals instead.
    checked = 0
    for d in (-1, 0, 40, 80, 81):
        for side, x in SHOTS:
            for t in TIMES:
                view = trial(side, x, t, d)
                den = 5 * (400 - d)
                center = 2000 * x - d * side * (160 + 4*t)
                lo = abs(center) + 16000 - 40*den
                hi = 70*den + 16000 - abs(center)
                expected = 0 <= d <= 80 and min(lo, hi) >= 0
                require(view.scores == expected and view.center * den == center and
                        view.inner * den == lo and view.outer * den == hi and
                        view.radius * den == 16000, side, x, t, d, view)
                require(abs(view.center) + view.radius <= 160, "cropped", side, x, d, t)
                if d == 80:
                    require(not trial(side, x, t, d, True).scores, "lock failed", side, x, t)
                checked += 1
    require(checked == 9650, checked)
    return checked


def compare_rules():
    data = timings()
    require(data == {
        -80: (160, 52, 52, 104), -40: (164, 24, 28, 52), 0: (160, 0, 0, 0),
        40: (160, 24, 24, 48), 80: (160, 52, 52, 104)}, data)
    alternative = {
        "Center on band": compare(lambda s, x: 40 <= abs(trial(s, x).center) <= 70),
        "Filled target": compare(lambda s, x: abs(trial(s, x).center) <= 80),
        "Physical contact only": compare(lambda s, x: False),  # 80 mm of air
    }
    require(list(alternative.values()) == [(96, 64, 0, 64), (256, 0, 96, 96),
                                            (0, 160, 0, 160)], alternative)
    by_position = Counter(sum(trial(side, x).scores for side in (-1, 1))
                          for x in range(-96, 97))
    require(by_position == {0: 87, 1: 52, 2: 54}, by_position)
    require(by_position[1] == data[-40][3], "fixed camera lower bound")
    require(all(trial(s, x, -80).scores == trial(-s, x).scores for s, x in SHOTS),
            "reversing the path must exchange the first two camera positions")
    return {**data, **alternative}


def controls():
    require(timings(40)[-80] == (172, 28, 28, 56), "half depth")
    require(set(timings(0).values()) == {(188, 0, 0, 0)}, "flush")
    require(set(timings(0, True).values()) == {(0, 0, 0, 0)}, "locked flush")
    for d, possible in ((-1, 184), (81, 160)):
        frames = [trial(*k, depth=d) for k in SHOTS]
        require(sum(min(frame.inner, frame.outer) >= 0 for frame in frames) == possible
                and not any(frame.scores for frame in frames), "depth exclusion", d)
    for s, x in SHOTS:
        fixed = [picture(x, 32*s).scores for _ in TIMES]
        require(len(set(fixed)) == 1 and fixed[0] == trial(s, x).scores, "parked", s, x)
    for ms in (-41, -40, -39):
        a = trial(-1, 24, ms)
        b = trial(-1, 64, ms)
        require(a.inner == -b.outer == Fraction(ms+40, 5), "edge", ms, a, b)
        require((a.scores, b.scores) == (ms >= -40, ms <= -40), "tie", ms)


def drawings():
    plate = (HERE / "arcade.svg").read_text(encoding="utf-8")
    html = (HERE / "index.html").read_text(encoding="utf-8")
    require((HERE.parents[1] / "docs/arcade/index.html").read_text(encoding="utf-8") == html,
            "different page in docs and study")
    require(plate[plate.index("<defs>"):plate.index("</defs>")+7] in html,
            "different artwork in the two views")
    root = ElementTree.fromstring(plate)
    ids = {e.get("id"): e for e in root.iter() if e.get("id")}
    require(len(ids) == sum("id" in e.attrib for e in root.iter()), "duplicate id")
    for node in root.iter():
        if node.get("href"):
            require(node.get("href").startswith("#") and node.get("href")[1:] in ids,
                    "nonlocal or missing symbol", node.attrib)
    require(ids["token"][0].get("r") == "10", "projected radius")
    require(ids["rim"][0].get("d").split() ==
            "M-70 0A70 70 0 1 0 70 0A70 70 0 1 0 -70 0Z M-40 0A40 40 0 1 1 40 0A40 40 0 1 1 -40 0Z".split()
            and ids["rim"][0].get("fill-rule") == "evenodd", "scoring edges")
    for name, x in (("a", 24), ("b", 64)):
        for col, time in (("early", -80), ("now", 0)):
            card = ids[name + "-" + col]
            scene = card[1]
            view = trial(-1, x, time)
            require(scene[0].get("href") == "#board" and scene[1].get("href") == "#token"
                    and scene[1].get("x") == str(view.center) and
                    scene[1].get("y", "0") == "0", "position", name, col)
            require(card[2].text.split() == [name.upper(), "·", str(x), "mm"],
                    "shot caption", name, col)
            span = min(view.inner, view.outer)
            label = "Point" if view.scores else "Miss"
            kind = "overlap" if span >= 0 else "gap"
            require(card[3].text.split() == [label, "·", str(abs(span)), "px", kind],
                    "measurement", name, col, span)


if __name__ == "__main__":
    size = measure()
    results = compare_rules()
    controls()
    drawings()
    doc = (HERE / "README.md").read_text(encoding="utf-8").splitlines()
    print("Camera or test           Points     Lost    Added  Changed")
    for key, row in results.items():
        label = str(key).replace("-", "−") + " ms" if isinstance(key, int) else key
        require("| " + " | ".join([label] + list(map(str, row))) + " |" in doc,
                "README table", label)
        print(label.replace("−", "-").ljust(22), *(f"{n:7}" for n in row))
    print(f"{size:,} projections. Depth, lock, edge, timing, table and drawing checks passed.")
