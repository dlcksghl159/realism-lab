"""Read-only replay. Use --browser for the optional independent browser comparison."""
import json
from pathlib import Path
import sys

sys.dont_write_bytecode = True
from yard import CELLS, PITCH, RUNS, TICKS, cases, generate, newest, opacity, pickup, records

HERE = Path(__file__).resolve().parent


def extent(cells):
    edge = (max(cells, default=-1) + 1) * PITCH
    span = 0
    while span in cells:
        span += 1
    return edge, span * PITCH, edge // PITCH - len(cells)


def table(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def facts(phase):
    totals = [["shot", "lane", "cut_tick", "life_ticks", "loaded", "births", "cells", "repeats",
               "last_tick", "last_center_cm", "last_path_cm", "edge_cm", "unbroken_cm", "gaps",
               "alpha_positive", "half_or_more", "seen_from_cm", "seen_edge_cm", "seen_unbroken_cm",
               "lost_to_limit", "rewritten", "first_zero_tick", "first_out_tick", "peak_records",
               "paired_rows", "source_ok", "shot_ok"]]
    events = [["shot", "tick", "path_cm", "lane", "row", "lug", "left", "born", "out_tick", "cause"]]
    for shot in cases(phase):
        now = RUNS[shot.run][-1][0]
        hits = list(generate(shot))
        active, ends, peak = records(shot, hits, now)
        final = newest(shot, hits, now)
        assert final == {h.key(): opacity(shot, h, now) for h in active}
        assert all(0 <= h.row < CELLS and h.path % PITCH == PITCH // 2 for h in hits)
        assert not any(h.born for h in hits if shot.source == "dry")
        assert not any(16 <= h.time <= 56 for h in hits if shot.run == "wait")
        if shot.store in ("fifo", "cells"):
            assert peak <= 40
        if shot.mode == "lugs":
            for lane in range(2):
                for i, units in enumerate(pickup(shot)[lane]):
                    assert sum(h.born for h in hits if h.lane == lane and h.row % 10 == i) <= units
        for h in hits:
            events.append([shot.key(), h.time, h.path, h.lane, h.row, h.row % 10, h.left, int(h.born),
                           *ends.get(h, ("-", "empty"))])
        paired = sum(all(final.get((r, w), 0) * 2 >= TICKS for w in range(2)) for r in range(CELLS))
        for lane in (0, 1):
            born = [h for h in hits if h.lane == lane and h.born]
            made = {h.row for h in born}
            edge, unbroken, gaps = extent(made)
            live = {r for r, w in final if w == lane}
            seen = {r for r in live if final[r, lane] * 2 >= TICKS}
            seen_edge, seen_span, _ = extent(seen)
            target = set(range(10 * shot.dose))
            main = phase == "yard" and shot.source == "full" and shot.run != "reverse"
            if born:
                last = born[-1].time, born[-1].row * PITCH + PITCH // 2, born[-1].path
                first = born[0].time + shot.life(), ends[born[0]][0]
            else:
                last, first = ("-",) * 3, ("-",) * 2
            totals.append([shot.key(), lane, now, shot.life(), sum(bool(v) for v in pickup(shot)[lane]),
                           len(born), len(made), len(born)-len(made), *last, edge, unbroken, gaps,
                           len(live), len(seen), min(seen)*PITCH if seen else "-", seen_edge, seen_span,
                           sum(ends[h][1] == "limit" for h in born),
                           sum(ends[h][1] == "rewrite" for h in born), *first, peak, paired,
                           int(made == target) if main else "-", int(seen == target) if main else "-"])
    return table(totals), table(events)


def browser():
    """Emit independent contact events and every displayed opacity in twentieths."""
    result = {}
    for phase in ("yard", "space", "strip"):
        for shot in cases(phase):
            hits = list(generate(shot))
            frames = []
            for t in range(1 + RUNS[shot.run][-1][0]):
                canvas = newest(shot, hits, t)
                frames.append("".join(chr(65 + canvas.get((row, lane), 0))
                                      for lane in (0, 1) for row in range(CELLS)))
            result[shot.key()] = {"events": hits, "frames": frames}
    return result


def verify(name, data):
    if (HERE / name).read_text(encoding="utf-8") != data:
        raise SystemExit("Replay mismatch in " + name)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O.")
    if sys.argv[1:] == ["--browser"]:
        print(json.dumps(browser(), separators=(",", ":")))
    else:
        for stage in ("yard", "space", "strip"):
            scores, trace = facts(stage)
            verify(stage + ".tsv", scores)
            verify(stage + "-events.tsv", trace)
        print("Verified road entries, retained marks, repeat writes and the one-wheel pickup.")
