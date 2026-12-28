"""Check both hidden paths against the written schedule and plant one defect at a time."""

from collections import Counter
from itertools import product
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
import witness

SCRIPTS = ("quiet", "common", "step", "reopen", "glimpse", "both", "reset", "late")
FRESH = {"step": 48, "reopen": 72, "glimpse": 96, "both": 60}
SIGHT = {"reopen": range(72, 240), "glimpse": (96,), "both": (60,)}
FAULTS = ("live", "aim", "marker", "request", "delayed", "silent", "forever")


def x_at(reach, side, t):
    if t <= 24 or t >= 144:
        return 0
    return side * reach * (t - 24 if t <= 84 else 144 - t) // 60


def expected(script, side, reach, t):
    """Direct time intervals from the script, independent of packet handling."""
    mode, goal, stamp = "idle", None, None
    if t < 24 or t in SIGHT.get(script, ()):
        mode, goal, stamp = "track", [x_at(reach, side, t), 6000], ("sight", t)
    elif script in ("step", "common") and 48 <= t < 84:
        goal = [0, 3500] if script == "common" else [x_at(reach, side, 48), 6000]
        mode, stamp = "investigate", ("noise", 48)
    elif script == "glimpse" and 96 < t < 156:
        mode, goal, stamp = "search", [x_at(reach, side, 96), 6000], ("sight", 96)
    elif script == "both" and 60 < t < 120:
        mode, goal, stamp = "search", [x_at(reach, side, 60), 6000], ("sight", 60)
    elif t < (42 if script == "reset" else 83):
        mode, goal, stamp = "search", [0, 6000], ("sight", 23)
    return outputs(mode, goal, stamp)


def outputs(mode, goal, stamp):
    source = None
    if stamp:
        kind, at = stamp
        source = dict(kind=kind, at=at, round=0, id=at * 2 + int(kind == "noise"))
    return dict(
        mode=mode,
        goal=goal,
        source=source,
        aim=goal,
        marker=goal[0] if goal else None,
        request=goal,
    )


def inject(trace, kind):
    changed = [trace[0]]
    saved = old = None
    for row in trace[1:]:
        t = row["tick"]
        out = row["out"].copy()
        pos = row["truth"]["point"]
        if kind == "silent":
            out = outputs("idle", None, None)
        elif kind == "forever":
            if out["goal"] is not None:
                old = out
            elif old:
                out = old
        elif kind == "delayed":
            if t == 40:
                saved = pos
            if t == 150:
                out["request"] = saved
        elif out["mode"] == "search":
            if kind == "live":
                out.update(goal=pos, aim=pos, marker=pos[0], request=pos)
            elif kind == "marker":
                out[kind] = pos[0]
            elif kind in ("aim", "request"):
                out[kind] = pos
        changed.append({**row, "out": out})
    return changed


def fixture(trace, script, eye, reach, side):
    setup = dict(script=script, eye=eye, reach=reach, build="shutter-1")
    assert trace[0] == dict(setup=setup, hz=60, first=0, last=239, seed=0)
    assert len(trace) == 241
    oracle = []
    for t, r in enumerate(trace[1:]):
        x = x_at(reach, side, t)
        assert r["tick"] == t and r["truth"] == {"point": [x, 6000]}
        assert (eye + x) ** 2 < 3600**2
        open_now = t < 24 or t in SIGHT.get(script, ())
        reports = r["cues"]["packets"]
        assert r["cues"]["open"] is open_now
        assert r["cues"]["round"] == int(script == "reset" and t >= 42)
        sights = [p for p in reports if p["kind"] == "sight"]
        assert len(sights) == int(open_now)
        if open_now:
            assert sights[0] == dict(
                kind="sight", id=2 * t, round=0, at=t, point=[x, 6000]
            )
        noises = {
            ("step", 48): (48, [x, 6000]),
            ("common", 48): (48, [0, 3500]),
            ("both", 60): (60, [2000, 5000]),
            ("reset", 48): (39, [1200, 4200]),
            ("late", 47): (18, [1500, 4500]),
            ("late", 119): (70, [1500, 4500]),
        }.get((script, t))
        assert len(reports) == len(sights) + int(noises is not None)
        if noises:
            at, point = noises
            assert (
                dict(id=2 * at + 1, kind="noise", round=0, at=at, point=point)
                in reports
            )
        oracle.append(expected(script, side, reach, t))
    return oracle


def measure(traces):
    totals = {}
    runs, scripts, affected = {}, {}, {}
    for script, eye, reach in product(SCRIPTS, (-900, 0, 900), (1200, 2400)):
        key = f"{script}/{eye}/{reach}"
        pair = [next(traces), next(traces)]
        targets = [
            fixture(tr, script, eye, reach, side) for tr, side in zip(pair, (-1, 1))
        ]
        for kind in ("track", *FAULTS):
            a, b = (inject(tr, kind) for tr in pair) if kind != "track" else pair
            result = witness.compare(a, b)
            assert result["first_different_cue"] == FRESH.get(script)
            assert result["first_hidden_change"] == 25
            wrong = []
            for tr, oracle in zip((a, b), targets):
                wrong.append(
                    [t for t, out in enumerate(oracle) if tr[t + 1]["out"] != out]
                )
            missing = sum(bool(errors) for errors in wrong)
            entry = totals.setdefault(kind, Counter())
            entry.update(
                pairs=1,
                decision_ticks=480,
                violations=int(result["result"] == "different"),
                response_failures=missing,
                wrong_ticks=sum(map(len, wrong)),
                tested=result["tested_after_fork"],
                exposure=result["different_truth_ticks"],
                unequal=result["unequal_output_ticks"],
            )
            first = result["first_difference"]
            runs[f"{key}/{kind}"] = [
                first,
                sum(map(len, wrong)),
                result["unequal_output_ticks"],
            ]
            if first:
                affected.setdefault(kind, Counter())[first["tick"]] += 1
            if kind == "track":
                g = scripts.setdefault(script, Counter())
                g.update(
                    pairs=1,
                    wrong_ticks=sum(map(len, wrong)),
                    tested=result["tested_after_fork"],
                    exposure=result["different_truth_ticks"],
                    unequal=result["unequal_output_ticks"],
                )
                if script in FRESH:
                    n = FRESH[script]
                    g.update(
                        reacted=sum(n not in errors for errors in wrong),
                        distinct=int(
                            a[n + 1]["out"]["goal"] != b[n + 1]["out"]["goal"]
                        ),
                    )
    assert next(traces, None) is None
    return dict(
        scores=totals,
        by_script=scripts,
        first_tick=affected,
        fingerprint=hashlib.sha256(
            json.dumps(runs, sort_keys=True).encode()
        ).hexdigest(),
    )


def capture():
    output = subprocess.check_output(["node", str(HERE / "memory.mjs")])
    return (json.loads(s) for s in output.splitlines())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if not __debug__:
        raise ValueError("Enable assertions")
    json_text = json.dumps(measure(capture()), sort_keys=True, indent=2) + "\n"
    path = HERE / "memory.json"
    if args.write:
        path.write_bytes(json_text.encode())
    if path.read_bytes() != json_text.encode():
        raise ValueError("Replay changed")
    print(json_text)


if __name__ == "__main__":
    main()
