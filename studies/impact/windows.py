"""Integer-time overlaps for the first legal hit. Only uses the Python standard library."""

import argparse
import gzip
import json
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent
SEED = 315021
N = 6144
FAMILIES = ("random", "opening", "end", "parts", "later", "parry", "wall", "reentry")
KINDS = ("wall", "parry", "body")
SCHEDULES = ((256, 0), (50, 0), (50, 13), (20, 7), (10, 0), (10, 5), (8, 2), (5, 3))


def make(seed=SEED, n=N):
    rng = random.Random(seed)
    rand = rng.randint
    for idx in range(n):
        family = FAMILIES[idx % len(FAMILIES)]
        t = rand(48, 195)
        opening = t - rand(4, 41)
        closing = t + rand(20, 55)
        cancel = closing
        shapes = []

        def add(kind, actor, part, spans, live=(0, 256)):
            shapes.append([kind, actor, part, list(live), [list(v) for v in spans]])

        if family == "random":
            opening, closing = 0, rand(16, 256)
            if rng.random() < 0.6:
                cancel = rand(0, closing)
            else:
                cancel = closing
        elif family == "opening":
            opening = t
            add("body", 1, 0, [(t - rand(1, 34), t + rand(1, 13))])
        elif family == "end":
            if rng.randrange(2):
                closing = cancel = t
            else:
                cancel = t
            add("body", 1, 0, [(t, t + 4)])
            add("body", 2, 0, [(t - 1, t + 6)])
        elif family == "parts":
            add("body", 1, 1, [(t, t + 9)])
            add("body", 1, 0, [(t + rand(0, 3), t + 11)])
            add("parry", 1, 2, [(t + 6, t + 8)])
        elif family == "later":
            add("body", 1, 0, [(t, t + 2)])
            add("parry", 2, 1, [(t + rand(1, 13), t + 18)])
        elif family in ("parry", "wall"):
            add("body", 1, 0, [(t, t + 10)])
            add("parry", 1, 2, [(t, t + 7)])
            if family == "wall":
                add("wall", 0, 0, [(t, t + 5)])
        elif family == "reentry":
            add("body", 1, 0, [(t - 13, t - 2), (t + 2, t + 14)], (t, t + 11))
            add("body", 2, 1, [(t - 7, t + 2)], (t, t + 1))

        actors = range(3, 3 + rand(1, 6))
        for actor in actors:
            for part in range(rand(1, 3)):
                a = rand(1, 233)
                b = rand(a + 1, min(256, a + 85))
                spans = [(a, b)]
                if b < 245 and rng.randrange(3) == 0:
                    c = rand(b + 1, 254)
                    spans.append((c, rand(c + 1, 256)))
                live = (0, 256)
                if rng.randrange(2):
                    start = rand(0, 230)
                    live = (start, rand(start + 1, 256))
                add("body", actor, part, spans, live)
            if rng.randrange(4) == 0:
                start = rand(0, 229)
                a = rand(0, 229)
                add("parry", actor, 3, [(a, a + 23)], (start, rand(start + 1, 256)))
        if rng.randrange(4) == 0:
            a = rand(0, 252)
            add("wall", 0, 1, [(a, rand(a + 1, 256))])
        rng.shuffle(shapes)
        yield [opening, closing, cancel, shapes]


def overlaps(shapes, t, seen):
    for kind, actor, part, (begin, end), intervals in shapes:
        if begin <= t < end and (kind == "wall" or actor not in seen):
            if any(a <= t < b for a, b in intervals):
                yield KINDS.index(kind), actor, part


def truth(row):
    """Inspect every eligible instant without using a first-entry query."""
    start, end, cancel, shapes = row
    log = []
    seen = set()
    for t in range(start, min(end, cancel)):
        for rank, actor, part in sorted(overlaps(shapes, t, seen)):
            if rank == 2 and actor in seen:
                continue
            log.append([t, rank, actor, part])
            if rank < 2:
                return log
            seen.add(actor)
    return log


def save(path, obj, write):
    raw = json.dumps(obj, separators=(",", ":")).encode()
    if write:
        path.write_bytes(gzip.compress(raw, mtime=0))
    elif gzip.decompress(path.read_bytes()) != raw:
        raise ValueError(path.name + " changed")


if __name__ == "__main__":
    command = argparse.ArgumentParser()
    command.add_argument("--write", action="store_true")
    args = command.parse_args()
    cases = list(make())
    oracle = [truth(row) for row in cases]
    save(HERE / "window-cases.json.gz", cases, args.write)
    save(HERE / "window-truth.json.gz", oracle, args.write)
    print(len(cases), "activations,", sum(map(len, oracle)), "events")
