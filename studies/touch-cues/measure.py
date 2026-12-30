"""Print one table or a trace without connecting to a controller or writing files."""

import sys

import boundary
import followup
import mixture
import timing
from timing import require

HEADERS = {**timing.HEADERS, **mixture.HEADERS, **boundary.HEADERS, **followup.HEADERS}


def collect(only=None, audit=None, maps=None):
    """Keep the individual exports small. The reader can also query any time grid."""
    require(only is None or only in HEADERS, "unknown table")
    tables = {}
    if only is None or only in ("timing", "choice", "onset"):
        tables.update(timing.timing_rows(audit))
    if only is None or only == "mix":
        tables["mix"] = mixture.survey("one", maps) + mixture.survey("two", maps)
    if only is None or only == "roles":
        tables["roles"] = list(followup.comparisons(maps))
    for name, factory in (
        ("requests", timing.witnesses),
        ("round", timing.rounding),
        ("pairs", mixture.examples),
        ("order", boundary.mapping_rows),
        ("adapter", boundary.adapter_rows),
        ("handoff", boundary.handoff_rows),
        ("clock", followup.phase_rows),
        ("gain", followup.gain_rows),
    ):
        if only in (None, name):
            tables[name] = list(factory())
    return tables


def report(name, rows):
    header = HEADERS[name].split()
    lines = ["\t".join(header)]
    for row in rows:
        require(len(row) == len(header), f"column count for {name}")
        lines.append("\t".join("-" if v is None else str(v) for v in row))
    return "\n".join(lines) + "\n"


def trace(args):
    if len(args) != 7:
        raise ValueError("Try python -B -S measure.py trace rolling 18 release dense 8 0 short")
    texture, width, stall, pump, period, phase, mode = args
    width, period, phase = map(int, (width, period, phase))
    require(texture in timing.TEXTURES and mode in timing.MODES, "unknown texture or mode")
    require(
        width in timing.WIDTHS and period in timing.PERIODS, "choose a published width and period"
    )
    app, service = timing.clocks(width, period, phase, stall, pump)
    voices = timing.scene(timing.TEXTURES[texture], width)
    samples, state = timing.play(voices, mode, app, service, True)
    control, _ = timing.play(voices[:1], mode, app, service)
    print(report("requests", [(texture, mode, *event) for event in state.trace]))
    print(
        "from_ms\tto_ms\tlow\thigh\tcontrol_low\tcontrol_high\tdelta_low\tdelta_high\tapi_low16\tapi_high16"
    )
    start = 0
    for t in range(1, timing.LIMIT + 1):
        if (
            t in (timing.ON, timing.ON + width, timing.END, timing.LIMIT)
            or samples[t] != samples[start]
            or control[t] != control[start]
        ):
            p, q = samples[start], control[start]
            print(start, t, *p, *q, *mixture.subtract(p, q), *timing.u16(p), sep="\t")
            start = t


def main(args):
    if args and args[0] == "trace":
        trace(args[1:])
    elif len(args) == 1 and args[0] in HEADERS:
        name = args[0]
        print(report(name, collect(name)[name]), end="")
    else:
        raise ValueError("Pass trace or one table name from " + ", ".join(HEADERS))


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except ValueError as error:
        raise SystemExit(str(error)) from None
