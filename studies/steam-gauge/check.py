"""Verify the published evidence without a browser, dependencies or writes."""

import csv
import hashlib
import json
import re
import struct
import zlib
from pathlib import Path
from typing import NamedTuple

HERE = Path(__file__).resolve().parent
RED, BLACK, IVORY = (bytes.fromhex(c) for c in ("ce3922", "12252a", "fff0c8"))
W, H = 165, 61


def png(name, width, height):
    """Read only the specific RGB, unfiltered, noninterlaced PNGs made by bake.cjs."""
    data = (HERE / name).read_bytes()
    assert data.startswith(b"\x89PNG\r\n\x1a\n")
    i = 8
    chunks = []
    while i < len(data):
        size, tag = struct.unpack_from(">I4s", data, i)
        body = data[i+8:i+8+size]
        crc, = struct.unpack_from(">I", data, i+8+size)
        assert zlib.crc32(tag+body) == crc
        chunks.append((tag, body))
        i += 12+size
    assert [tag for tag, _ in chunks] == [b"IHDR", b"IDAT", b"IEND"]
    assert struct.unpack(">2I5B", chunks[0][1]) == (width, height, 8, 2, 0, 0, 0)
    raw = zlib.decompress(chunks[1][1])
    stride = 3*width+1
    assert len(raw) == height*stride and not any(raw[::stride])
    return [raw[y+1:y+stride] for y in range(0, len(raw), stride)]


def crop(rows, x, y):
    return b"".join(row[x*3:(x+W)*3] for row in rows[y:y+H])


class Window(NamedTuple):
    red: frozenset
    black: frozenset

    @property
    def centers(self):
        return tuple(sum(x for x, _ in points)//len(points) for points in self)

    @property
    def gap(self):
        return self.centers[0]-self.centers[1]


def decode(rgb):
    """Two ink shapes against cream. Coordinates relative to window center."""
    marks = {RED: set(), BLACK: set()}
    assert len(rgb) == W*H*3
    for j in range(W*H):
        color = rgb[3*j:3*j+3]
        if color != IVORY:
            marks[color].add((j % W-W//2, j//W-H//2))
    out = Window(frozenset(marks[RED]), frozenset(marks[BLACK]))
    for mark, x in zip(out, out.centers):
        assert sum(u for u, _ in mark) == len(mark)*x
        assert max(u for u, _ in mark)-min(u for u, _ in mark) == 20
        assert max(abs(u) for u, _ in mark) < W//2
        assert {(2*x-u, v) for u, v in mark} == mark
    assert all(y < 0 for _, y in out.red) and all(y > 0 for _, y in out.black)
    assert {(x-out.gap, -y) for x, y in out.red} == out.black
    return out


def read_atlas():
    atlas = png("atlas.png", 1080, 1018)
    hero = png("comparison.png", 1248, 444)
    states, hashes = {}, {}
    for n in range(12):
        p, ink = divmod(n, 2)
        patches = [crop(atlas, x, 112+72*n) for x in (250, 447, 682, 879)]
        if p == 2 and ink == 1:
            assert patches == [crop(hero, x-82, 227) for x in (173, 451, 797, 1075)]
        windows = tuple(map(decode, patches))
        states[p, ink] = windows
        hashes[hashlib.sha256(b"".join(patches)).hexdigest()] = (p, ink)
        a, b, c, d = windows
        assert a.red == c.red and b.red == d.red
        assert a.gap == -b.gap and c.gap == -d.gap
        assert a.gap == 11*(2*p-5) and c.gap == a.gap + 22*ink
    assert len(hashes) == 12
    return states, hashes


def check_hold(states, ink):
    """Compare every nearest pair of ticks and every mark in the first two seconds."""
    results = []
    for start in (0, 2):
        last = None
        travel, changes = [], []
        for draw in ink[:120]:
            pair = states[2, draw][start:start+2]
            masks = [mark for window in pair for mark in window]
            centers = [x for window in pair for x in window.centers]
            assert sum(centers) == 0 and all(abs(w.gap) == 11 for w in pair)
            assert sum(y for mask in masks for _, y in mask) == 0
            assert all(len(m) == len(masks[0]) for m in masks)
            if last:
                travel.append(tuple(abs(a-b) for a, b in zip(last[0], centers)))
                changes.append(sum(len(a ^ b) for a, b in zip(last[1], masks)))
            last = (centers, masks)
        results.append((travel, changes))
    assert results[0] == results[1]
    travel, changes = results[0]
    assert sum(c > 0 for c in changes) == 8
    assert [sum(distances) for distances in zip(*travel)] == [88]*4
    print("Holding 2 / 3, each rig:", 4*len(masks[0]), "ink pixels, centroid (312, 257),",
          max(changes), "changed pixels per moving step,", sum(changes), "total,",
          "88 px per mark, 11 px unsigned gap.")


def sample_records(states, hashes):
    doc = (HERE / "index.html").read_text(encoding="utf-8")
    score = json.loads(re.search(r'<script type="application/json" id="score">(.*?)</script>',
                                 doc, re.S).group(1))
    assert (score["ticks"], score["hz"], score["stride"]) == (360, 60, 12)
    events = dict(score["steam"])
    pressure, ink, paths = [], [], [[] for _ in range(4)]
    with (HERE / "samples.csv").open(encoding="ascii", newline="") as f:
        samples = list(csv.DictReader(f))
    assert len(samples) == 360
    for t, row in enumerate(samples):
        pressure.append(events[t] if t in events else pressure[-1])
        ink.append(score["ink"][(t//12)%len(score["ink"])])
        assert (int(row["tick"]), int(row["left"]), int(row["ink"])) == (t, pressure[t], ink[t])
        for j, tag in enumerate(("live_rgb", "held_rgb")):
            key = hashes[row[tag]]
            assert key == (pressure[t-t%12 if j else t], ink[t])
            for k in (0, 1):
                left, right = states[key][2*k:2*k+2]
                assert left.gap*right.gap < 0
                paths[2*j+k].append(left.gap > 0)
    assert set(pressure[:120]) == {2}
    check_hold(states, ink)
    return [p >= 3 for p in pressure], paths


def flips(path):
    return {t for t in range(1, len(path)) if path[t] != path[t-1]}


def score_trace(actual, paths):
    truth = flips(actual)
    assert truth == {179, 245, 255, 261, 276, 324}
    totals = []
    for label, path in zip(("A live", "B live", "A held", "B held"), paths):
        changes = flips(path)
        right = {t for t in truth & changes if actual[t] == path[t]}
        wrong = sum(a != b for a, b in zip(actual, path))
        hold = sum(path[:120])
        totals.append((hold, wrong, len(changes), len(right)))
        print(label, "wrong on hold", hold, "wrong overall", wrong,
              "switches", sorted(changes), "on time", sorted(right))
    assert totals == [(0, 0, 6, 6), (60, 91, 16, 3), (0, 14, 4, 2), (60, 96, 14, 2)]
    assert len(flips(paths[1][:120])) == 8
    assert flips(paths[2]) == {180, 252, 276, 324}
    assert not any(paths[2][255:261]) and all(paths[1][252:264])
    assert paths[3][240:264] == [True]*24
    chart = png("pulse.png", 1248, 398)
    for i, row in enumerate([actual]+paths):
        for t in range(240, 276):
            x = 228+(t-240)*27+4
            expected = bytes.fromhex("a43320" if row[t] else "22645f")
            assert chart[105+48*i][3*x:3*x+3] == expected


def sweep(states):
    lag = []
    for phase in range(12):
        hits = []
        for t in range(phase, phase+6):
            prev = t-t%12
            p = 3 if phase <= prev < phase+6 else 2
            if states[p, prev//12][0].gap > 0:
                hits.append(t-phase)
        lag.append(min(hits) if hits else None)
    assert lag == [0, None, None, None, None, None, None, 5, 4, 3, 2, 1]
    print("First held high, in ticks by pulse phase", lag)


def repair(states):
    """Shift only the split notch. Sample its ink on each possible raster grid."""
    figure = png("repair.png", 1120, 704)
    patch = states[2, 1][2]
    for j, delta in enumerate((11, 12, 13, 14, 22)):
        for row in range(4):
            scale = 3 if row else 1
            a, b = (row-1, 1) if row else (0, 0)
            x0, y0 = 251+j*176, 67+row*152
            for v in range(114):
                y = (v//(2*scale))*scale-27+b
                expected = []
                for u in range(0, 114, 2*scale):
                    x = u//2-27+a
                    rgb = RED if (x, y) in patch.red else BLACK if (x-delta, y) in patch.black else IVORY
                    expected.append(rgb*(2*scale))
                assert figure[y0+v][3*x0:3*(x0+114)] == b"".join(expected)

    def center(mask, offset, scale, a, b):
        cols = [(x+offset-a)//scale for x, y in mask
                if (x+offset-a)%scale == 0 and (y-b)%scale == 0]
        return (min(cols)+max(cols))/2

    def margins(delta, scale):
        for a in range(scale):
            for b in range(scale):
                for j, window in enumerate(states[2, 1][2:]):
                    # Bring both failing notches toward the shared positions.
                    sign = 1 if j == 0 else -1
                    needle = center(window.red, 0, scale, a, b)
                    notch = center(window.black, sign*delta, scale, a, b)
                    yield sign*(notch-needle)

    for scale, first in [(1, 12), (3, 14)]:
        results = [list(margins(delta, scale)) for delta in range(23)]
        assert next(i for i, row in enumerate(results) if min(row) > 0) == first
        if scale == 3:
            assert [results[i].count(0) for i in (12, 13, 14)] == [12, 6, 0]
            assert min(results[22]) == 3
        print("1/"+str(scale), "first strict repair", first, "px. Ties per gauge at 12,13,14 px",
              [results[i].count(0)//2 for i in (12, 13, 14)])


def main():
    if not __debug__:
        raise RuntimeError("Run with assertions enabled.")
    assert (HERE / "index.html").read_bytes() == (HERE.parents[1] / "docs/steam/index.html").read_bytes()
    states, hashes = read_atlas()
    score_trace(*sample_records(states, hashes))
    sweep(states)
    repair(states)
    print("Verified all 720 paired readings and four published figures.")


if __name__ == "__main__":
    main()
