"""Check the doorway sketch with Python 3.10+ and no installed packages."""

from math import acos, asin, atan2, cos, hypot, inf, pi, sin, sqrt
from pathlib import Path
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
A, B, C = 0.60, 0.20, 0.62  # Parcel half-width, half-depth, opening half-width.
SPEED, RATE, END = 1.0, pi / 3, pi / 3
R = hypot(A, B)
ALPHA, DELTA = atan2(B, A), acos(C / R)
Q = sqrt(R * R - C * C)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def lead_for(d):
    """Lead in seconds for a corner reaching the gate at t = -d / SPEED."""
    return d / SPEED + asin(d / R) / RATE


def worst(lead):
    """Signed lateral margin at the wall, and one time that attains it."""
    lo, hi = 0.0, R * sin(END - ALPHA)
    require(0 <= lead <= 1 <= lead_for(hi), "outside the proven interval")
    for _ in range(60):
        mid = (lo + hi) / 2
        if lead_for(mid) < lead:
            lo = mid
        else:
            hi = mid
    return C - sqrt(R * R - lo * lo), -lo / SPEED


def limits():
    """Last blocked lead in [0, 1] for each of the three tests."""
    theta = ALPHA + DELTA
    depth = A * sin(theta) + B * cos(theta)
    return (asin(B / C) - ALPHA) / RATE, lead_for(Q), DELTA / RATE + depth / SPEED


# Independent pose checks use the four edges directly.
def parcel(t, lead):
    yaw = min(END, max(0.0, ALPHA + RATE * (t + lead)))
    k, s = cos(yaw), sin(yaw)
    return [
        (u * k + v * s, SPEED * t - u * s + v * k)
        for u, v in [(-A, -B), (A, -B), (A, B), (-A, B)]
    ]


def cut(points):
    """Physical x interval occupied by the parcel along z = 0."""
    xs = []
    for (x, z), (p, q) in zip(points, points[1:] + points[:1]):
        if z == 0:
            xs.append(x)
        elif z * q < 0:
            xs.append(x - z * (p - x) / (q - z))
    return (min(xs), max(xs)) if xs else (inf, -inf)


def gap(points):
    left, right = cut(points)
    return min(C + left, C - right)


def box_hit(points):
    xs, zs = zip(*points)
    return min(zs) <= 0 <= max(zs) and (min(xs) <= -C or max(xs) >= C)


LEADS = {"A": 0.0, "B": lead_for(0.10), "C": 0.35, "D": 1.0}


def sampled(lead, phase=0.0):
    return [i for i in range(-150, 121) if i + phase <= 120
            and gap(parcel((i + phase) / 60, lead)) <= 0]


def cases():
    yield "case\tlead_s\tturn_start_s\tturn_end_s\tworst_s\tgap\tcenter\tsweep\tbox"
    for name, lead in LEADS.items():
        start = -lead - ALPHA / RATE
        end = start + END / RATE
        margin, t = worst(lead)
        flags = (gap(parcel(0, lead)) <= 0, margin <= 0, box_hit(parcel(-lead, lead)))
        # In these four cases only, the widest pose is a sufficient witness
        # for every positive box result. The general test uses limits().
        require(flags == tuple(lead <= last for last in limits()), name)
        data = [lead, start, end, t, margin]
        numbers = [f"{x:.10f}" if x else "0.0000000000" for x in data]
        yield "\t".join([name, *numbers, *("hit" if v else "clear" for v in flags)])


def controls():
    center, sweep, box = limits()
    require(0 < ALPHA - DELTA < ALPHA + DELTA < END, "angle range")
    require(0 < center < sweep < box < 1, "lead range")
    for lead in [i / 20 for i in range(21)] + list(LEADS.values()) + [sweep]:
        g, t = worst(lead)
        require(abs(gap(parcel(t, lead)) - g) < 1e-12, "corner missed its section")
        # Search for a counterexample to the bound. Sampling cannot prove it.
        for i in range(-650, 651):
            require(gap(parcel(i / 1000, lead)) >= g - 1e-12, "smaller gap")
    for eps in (-1e-5, 1e-5):
        hit = eps < 0
        require((gap(parcel(0, center + eps)) <= 0) == hit, "center threshold")
        require((worst(sweep + eps)[0] <= 0) == hit, "sweep threshold")
        # Stay just inside the width limit and check depth on both sides.
        t = DELTA / RATE - (box + eps) - 1e-7
        require(box_hit(parcel(t, box + eps)) == hit, "box threshold")
    for sign in (-1, 1):
        edge = parcel(-sign * Q / SPEED, sign * sweep)
        require(abs(gap(edge)) < 1e-12, "touch at signed limit")
    require(sampled(LEADS["B"]) == [-6] and not sampled(LEADS["B"], 0.5), "sample phase")
    # A command starts the turn, not the widest pose. Keep these times distinct.
    for ticks in range(35, 39):
        lead = ticks / 60 - ALPHA / RATE
        require((worst(lead)[0] <= 0) == (ticks < 38), "button sweep")
        require(sampled(lead) == ([-7] if ticks == 36 else []), "button samples")


def diagram():
    root = ElementTree.parse(HERE / "turn.svg")

    def read(name, *attrs):
        el = root.find(f".//*[@id='{name}']")
        return tuple(float(el.attrib[a]) for a in attrs)

    for key, t in [("B", -0.10), ("C", -0.35)]:
        points = parcel(t, LEADS[key])
        node = root.find(f".//*[@id='pose-{key}']")
        values = [float(n) for n in node.attrib["points"].replace(",", " ").split()]
        require(len(values) == 8, "corner count")
        for ref, actual in zip([n for point in points for n in point], values):
            require(abs(ref - actual) < 1e-7, "figure corners")
        for ref, actual in zip(cut(points), read("cut-" + key, "x1", "x2")):
            require(abs(ref - actual) < 1e-7, "figure section")
    for name, limit in zip(("center", "sweep", "box"), limits()):
        width, = read("bar-" + name, "width")
        require(abs(width - 560 * limit) < 0.001, "figure threshold")


def main():
    controls()
    diagram()
    lines = list(cases())
    require(lines == (HERE / "cases.tsv").read_text(encoding="utf-8").splitlines(),
            "reference rows differ")
    print(*lines, sep="\n")
    print("Last blocked leads (s)", *(f"{s:.9f}" for s in limits()))
    print("Earliest blocked turn onset (s)", f"{-limits()[1] - ALPHA / RATE:.9f}")
    print("Verified exact witnesses, direct slices, sample phases and diagram")


if __name__ == "__main__":
    main()
