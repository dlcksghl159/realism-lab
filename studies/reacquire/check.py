"""Read-only replay and independent controls. Standard library only, Python 3.10+."""

import sys
from itertools import permutations, product
from math import cos, dist, radians, sin
from pathlib import Path
from xml.etree import ElementTree

# Keep the documented -S command read-only while importing the local experiment.
sys.dont_write_bytecode = True

from figures import recovery as recovery_chart  # noqa: E402
from figures import registration  # noqa: E402
from geometry import (  # noqa: E402
    CENTER,
    EYES,
    FOCAL,
    GUIDE,
    OFFSETS,
    SHIFTS,
    TIP,
    YAWS,
    Pose,
    advance,
    alignment,
    minus,
    pose,
    returns,
)
from measure import DEMO, EPS, aggregate, ledger, levers, measure, recovery, signature, trace  # noqa: E402
from replay import (  # noqa: E402
    FIRST,
    SECOND,
    TARGETS,
    T,
    X,
    Case,
    Change,
    Channel,
    Packet,
    Sample,
    cases,
    context,
    draw,
    packets,
    run,
    select,
)

HERE = Path(__file__).resolve().parent


def need(condition, label):
    if not condition:
        raise RuntimeError(label)


def close(a, b, label="scalar mismatch"):
    need(abs(a - b) < 1e-8, (label, a, b))


def fixture(name, data):
    original = (HERE / name).read_text(encoding="utf-8")
    if data != original:
        a, b = data.splitlines(), original.splitlines()
        n = next((i for i, pair in enumerate(zip(a, b), 1) if pair[0] != pair[1]), None)
        raise ValueError(f"{name} differs at line {n or 'end'}")
    if name.endswith(".svg"):
        root = ElementTree.fromstring(original)
        need(root.find("{*}desc") is not None, "missing figure description")


def geometry_controls():
    # Independent scalar solution for this family of offset + yaw changes.
    changed = 0
    outside = 0
    for mm, angle, shift in product(OFFSETS, YAWS, SHIFTS):
        d = mm / 1000
        yaw = radians(angle)
        dx, dz = d * (1 - cos(yaw)), d * sin(yaw)
        for eye in EYES:
            a, b = alignment(mm, angle, shift, eye)
            close(dist(a.tip, GUIDE), 0)
            close(dist(a.tip_pixel, b.tip_pixel), 0)
            close(dist(a.tip_pixel, a.guide_pixel), 0)
            close(dist(b.tip, a.tip) * 1000, 2 * abs(mm * sin(yaw / 2)))
            close(b.tip[0] - a.tip[0], dx)
            close(b.tip[2] - a.tip[2], dz)
            close(b.guide_pixel[0], 480 + 520 * (0.18 - eye - dx) / (0.55 + dz))
            close(b.guide_pixel[1], 320 + 520 * 0.08 / (0.55 + dz))
            x, y = b.guide_pixel
            outside += not (0 <= x < 960 and 0 <= y < 640)
        changed += dist(a.tip, b.tip) * 1000 > EPS
    need(changed == 32, "commuting controls")
    need(outside == 2, "unclipped guide projections")
    need((CENTER, FOCAL) == ((480, 320), 520), "camera changed")

    # Two changes in sequence. The application recreates its offset in this extra test.
    p = (0.21, 0.32, -0.41)
    world = pose(0.03, -0.27, 0.44, yaw=21, roll=13)
    a, b, c = pose(-0.1, pitch=8), pose(0.3, yaw=-8), pose(-0.2, roll=14)
    joined = advance(advance(world @ a, a, FIRST, b), b, SECOND, c)
    expected = world.point(FIRST.point(SECOND.point(c.point(p))))
    close(dist(joined.point(p), expected), 0)
    need(dist(expected, (world @ SECOND @ FIRST @ c).point(p)) > 0.001, "order insensitive")
    close(dist(joined.inverse().point(expected), p), 0)

    result = {(r[0], r[1]): r[2:] for r in returns()}
    close(result[0, "raw pen"][0], 369.6559897864959)
    close(result[0, "transported pen"][0], 0)
    close(result[120, "transported pen"][0], 90)
    close(result[120, "transported pair"][0], 0)
    close(result[120, "transported pair"][1], 90)
    close(result[120, "transported pair"][3], 520 * 0.03 / 0.55)
    close(result[120, "direct"][3], 520 * 0.12 / 0.55)


def guards():
    for bad in (
        Channel(X, None).read,
        Change(1, 2, None).read,
        lambda: Channel(T, None),
        lambda: Channel(X, TIP),
    ):
        try:
            bad()
        except ValueError:
            continue
        raise RuntimeError("invalid value accepted")

    def part(letter, value):
        return Channel(letter, None if letter == X else value)

    def mark(required):
        return "-" if "-" in required else "E" if "E" in required else "T"

    # Includes masks outside the timed path. Only active/valid or inactive/invalid hands.
    for vp, vr, h, linked in product("TE-", "TE-", ("TT", "TE", "ET", "EE", "--"), (False, True)):
        view = Sample(part(vp, (0, 0, 0)), part(vr, Pose().axes))
        hand = Sample(part(h[0], minus(GUIDE, TIP)), part(h[1], Pose().axes))
        sample = Packet(0, 1, -4, view, h != "--", hand)
        readings = draw(sample, Pose() if linked else None)
        expected = mark(vp + vr + h) + mark(vr + h[1])
        expected += mark(h) + mark(vp + vr) if linked else "--"
        need(signature(readings) == expected, (vp, vr, h, linked))
        for value in readings:
            need((value.state == X) == (value.value is None), "missing value")


def ambiguity():
    c = Case("free", "offset", "broken", 0, 10, "none", "exact", "ordered")
    ctx = context(c)
    need(ctx.basis(80, 78, "paired") is not None, "premature loss")
    for t in (90, 140, 150, 170):
        need(ctx.basis(t, t - 2, "paired") is None, "unknown link bridged")
    need(ctx.basis(180, 178, "paired") is not None, "independent calibration")
    p = next(r for r in packets(c) if r.target == 120 and r.revision == 1)
    known = FIRST @ ctx.offset
    a, b = draw(p, known), draw(p, pose(0.25) @ known)
    need(a[:2] == b[:2] == draw(p, None)[:2], "local observation changed")
    close(dist(a[2].value, b[2].value), 0.25)
    need(dist(a[3].value, b[3].value) > 1, "external guide should distinguish the worlds")
    need(signature(draw(p, None)) == "TT--", "unavailable room outputs")

    frames = list(run(DEMO))
    need(signature(frames[13].expected) == "-T--", "bearing should survive")
    need(frames[16].key is None, "silent target")
    need(signature(frames[17].expected) == "TT--", "local recovered")
    need(signature(frames[18].expected) == "TTTT", "calibrated")
    need(frames[9].choices["arrival"][0] == (80, 1), "old packet")
    need(frames[9].key == (90, 1), "wrong target")


def revision_controls():
    # A coupled motion can hide both a wrong key and a wrong tracking label.
    c = Case("coupled", "offset", "known", 0, 10, "hand", "exact", "late")
    f = list(run(c))[7]
    key, current = f.choices["paired"]
    stale_key, stale = f.choices["arrival"]
    need((key, stale_key) == ((70, 1), (60, 1)), "interleaved targets")
    need((signature(current), signature(stale)) == ("ETET", "TTTT"), "state changed")
    close(dist(current[0].value, stale[0].value), 0)
    close(dist(current[2].value, stale[2].value) * 1000, 12.5092432609)
    close(dist(current[3].value, stale[3].value), 11.8268588843)

    # Extra cases outside the timed grid. All four records have reached the
    # consumer. A revision reports loss, then the producer reports a return.
    full = next(p for p in packets(c) if p.key == (60, 1))
    gone = Sample(Channel(X, None), Channel(X, None))
    lost = full._replace(target=70, revision=1, active=False, hand=gone)
    old = full._replace(target=70, revision=0)
    future = full._replace(target=80)
    for records in permutations((full, old, lost, future)):
        latest = select(records, 70, "paired")
        need(latest is lost, "new loss hidden by a stale hand")
        need(signature(draw(latest, Pose())) == "---T", "guide survives hand loss")
        recovered = old._replace(revision=2)
        need(select((recovered, *records), 70, "paired") is recovered, "return ignored")
        need(select(records, 90, "paired") is None, "invented target")


def clean(score):
    return score.bad_key == 0 and all(
        m.wrong_state == 0 and m.displaced == 0 for m in score.outputs
    )


def checked(c):
    scores = measure(c)
    need(clean(scores["paired"]), ("transport failed", c))
    need(scores["paired"].rows == len(TARGETS), c)
    expected = {"late": 5, "ordered": 0, "reversed": 4}
    need(scores["arrival"].bad_key == expected[c.delivery], ("key order", c))
    if c.offset == "identity":
        need(clean(scores["natural"]), ("identity offset", c))
    if c.link == "known":
        need(clean(scores["assume"]) and clean(scores["suppress"]), ("link", c))
    if c.phase == 5:
        need(clean(scores["deadline"]), ("between targets", c))
    elif c.lead == 10:
        need(clean(scores["receipt"]), ("receipt also works", c))
    if c.loss == "none":
        need(clean(scores["promote"]) and clean(scores["discard"]), ("full validity", c))
    for score in scores.values():
        for m in score.outputs:
            need(m.compared + m.missing == m.tracked + m.estimated, ("coverage", c))
            need(m.compared + m.extra <= score.rows, ("excess", c))
            need(m.displaced <= m.compared, ("count", c))
    return scores


def main():
    geometry_controls()
    guards()
    ambiguity()
    revision_controls()
    schedules = list(cases())
    need(len(schedules) == len(set(schedules)) == 768, "factor grid")
    totals = aggregate(map(checked, schedules))
    need(totals["arrival"].bad_key == 2304, "stale keys")
    need(totals["arrival"].bad_key_compared == 1280, "comparable stale keys")
    need(totals["arrival"].same_ring_bad_key == 496, "invisible stale keys")
    need(totals["arrival"].same_ring_bad_state == 80, "invisible state changes")
    need(totals["paired"].bearing_without_ring == 768, "orientation only")
    need(totals["paired"].exact_estimated_ring == 960, "estimated on path")
    need(totals["natural"].same_ring_bad_pen == 2216, "invisible displacement")
    need(totals["assume"].outputs[2].extra == 2656, "unsupported room claims")
    need(totals["suppress"].outputs[0].missing == 2128, "lost local ring")
    fixture("sweep.tsv", levers())
    fixture("recovery.tsv", recovery())
    fixture("trace.tsv", trace())
    fixture("totals.tsv", ledger(totals))
    fixture("room.svg", registration())
    fixture("recovery.svg", recovery_chart())
    print("OK 50 alignments x 3 cameras, 90 status controls, 768 schedules x 24 targets")
    print("11 policies, 4 outputs, 4 tables and 2 figures verified")


if __name__ == "__main__":
    main()
