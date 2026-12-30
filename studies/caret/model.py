"""Project the two ends of a simulated game caret. No platform input APIs."""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
PHASES = ("start", "move", "inside", "scroll", "hold")
EDGES = ("below", "above", "absent", "cut")
VIEWS = {"flat": 0, "turn": 55}
TOLERANCE = 0.5
COLUMNS = ("cached", "end", "interpolate", "project", "backing")


def content(batch):
    return json.loads((HERE / (batch + ".json")).read_text(encoding="utf-8"))


def samples(batch):
    for density in (1, 2):
        for run in ("fixed", "move"):
            for phase in PHASES:
                yield run, density, phase
        if batch == "flat":
            for phase in EDGES:
                yield "edge", density, phase


def layout(run, phase):
    moved = run != "fixed" and phase != "start"
    left = 96 + 112 + 88 * moved
    top = 52 + (258 if run == "edge" else 140 - 36 * moved)
    scroll = 38 if phase in ("scroll", "hold") else 0
    slot = 4 if phase in ("start", "move") else 2
    return left, top, scroll, slot


def predictions(batch, run, density, phase):
    left, top, scroll, slot = layout(run, phase)
    theta = math.radians(VIEWS[batch])

    def pin(origin_x, origin_y, x):
        # The sign rotates around its left edge. Positive x travels away from us.
        scale = 500 / (500 + x * math.sin(theta))
        screen_x = origin_x + x * math.cos(theta) * scale
        return screen_x, origin_y + 32 * scale, screen_x, origin_y + 90 * scale

    def project(cell):
        return pin(left, top, 48 + 76 * cell - scroll)

    start, end, current = project(0), project(4), project(slot)
    # Give interpolation the true projected ends of both edges, even for a trapezoid.
    interpolated = tuple(a + (b - a) * slot / 4 for a, b in zip(start, end))
    x, y, _, _ = layout(run, "start")
    cached = current if run == "edge" else pin(x, y, 48 + 76 * 4)
    return dict(zip(COLUMNS, (cached, end, interpolated, current,
                              tuple(v * density for v in current))))


def residual(estimate, reference):
    if len(estimate) != 4 or len(reference) != 4:
        raise ValueError("Both caret endpoints are required")
    return max(abs(a - b) for a, b in zip(estimate, reference))


def rows(batch):
    raw = content(batch)["rows"]
    previous = {}
    for run, density, phase in samples(batch):
        key = f"{run}-{density}-{phase}"
        reference = raw[key]
        methods = predictions(batch, run, density, phase)
        changes = methods["project"] != previous.get((run, density))
        if run != "edge":
            previous[(run, density)] = methods["project"]
        errors = {name: residual(stroke, reference["caret"]) for name, stroke in methods.items()}
        yield key, reference, errors, changes


def ledger(batches):
    lines = ["\t".join(("view", "trial", "x_top", "y_top", "x_foot", "y_foot", *COLUMNS,
                        "refresh", "visible", "strip", "clipped_px"))]
    for batch in batches:
        for key, ref, errors, changes in rows(batch):
            fit = "fits" if ref.get("fits") else "clipped"
            absent = "absent" if key.startswith("edge-") else "untested"
            clipped = str(max(0, ref["strip"][3] - 432)) if "strip" in ref else "-"
            lines.append("\t".join((batch, key, *(f"{n:.6f}" for n in ref["caret"]),
                                    *(f"{v:.6f}" for v in errors.values()), str(int(changes)),
                                    str(int(ref["visible"])), fit if "strip" in ref else absent, clipped)))
    return "\n".join(lines) + "\n"


def edits():
    # A simulated choice and a cancel enter through the same tiny editor.
    result = []
    for display in ("above", "absent"):
        for action in ("choose", "cancel"):
            draft = "◇◇"
            preview = ""
            commits = 0
            for step in ("compose", "inside", action):
                if step == "compose":
                    preview = "shan"
                elif step in ("choose", "cancel"):
                    if step == "choose":
                        draft = draft[:1] + "山" + draft[1:]
                        commits += 1
                    preview = ""
                result.append((display, action, step, draft, preview, commits))
    return result


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("batch", choices=VIEWS)
    args = parser.parse_args()
    output = HERE / (args.batch + ".tsv")
    with output.open("x", encoding="utf-8", newline="") as target:
        target.write(ledger([args.batch]))
    print(output.name)
