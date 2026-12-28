"""Audit every tick decision in the archived press and pause trials."""

import argparse
import gzip
import itertools
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
FOLDER = HERE.parents[1] / ".local/docks/edges"
DATA = HERE / "edges.jsonl.gz"
LAND = [104, 219, 349]
JUMP = [51, 166, 296]
NEW = [-9, -4, 3, 6, 9]
PRESS = [-19, -13, -12, -11, -10, -7, -6, -3, -2, -1, 0, 1, 5]
POLICIES = ["current", "instant", "delay", "clear", "game"]


def keys():
    for station, (land, jump) in enumerate(zip(LAND, JUMP)):
        for d in range(-18, 13):
            yield station, "early", jump, land + d
        for j, d in itertools.product(NEW, PRESS):
            yield station, "new", jump + j, land + d
        for kind in ("use", "jump"):
            yield station, kind, jump, land - 3


def load(blob):
    records = {p: {} for p in POLICIES}
    for line in blob.splitlines():
        row = json.loads(line)
        assert len(row) == 13
        (
            name,
            n,
            kind,
            jump,
            use,
            first,
            take,
            far,
            jumps,
            again,
            stage,
            floor,
            falls,
        ) = row
        key = tuple(row[1:5])
        assert key not in records[name]
        assert all(
            type(v) is int
            for v in [
                n,
                jump,
                use,
                first,
                take,
                *far,
                *jumps,
                again,
                stage,
                floor,
                falls,
            ]
        )
        assert 0 <= stage <= 3 and -1 <= floor <= 3 and 0 <= falls
        assert jumps and jumps == sorted(set(jumps))
        records[name][key] = row[5:]
    all_keys = set(keys())
    pause = {k for k in all_keys if k[1] in ("use", "jump")}
    assert len(all_keys) == 294 and len(pause) == 6
    for name, t in records.items():
        expected = all_keys
        if name == "clear":
            expected = pause
        if name in ("instant", "delay"):
            expected = all_keys - pause
        assert set(t) == expected
    return records


def score(data):
    assert data["game"] == {**data["delay"], **data["clear"]}
    output = {}
    for group in ("early", "new"):
        grid = [k for k in keys() if k[1] == group]
        results = {}
        for name in ("instant", "current", "delay"):
            rows = data[name]
            hits, contradictions, lags, waits, absent = 0, 0, [], [], 0
            for key in grid:
                station, _, jump, press = key
                first, take, rejections, up, again, stage, floor, falls = rows[key]
                ref = data["current"][key]
                assert (first, up, falls) == (ref[0], ref[3], ref[-1])
                assert up == JUMP[:station] + [jump] and again == -1 and falls == 0
                accepted = take != -1
                assert stage == station + int(accepted)
                assert len(rejections) <= 1 and (rejections or accepted)
                absent += first == -1
                if accepted:
                    assert press <= take <= press + (0 if name == "instant" else 11)
                    assert first != -1 and take >= first
                    hits += 1
                    waits.append(take - press)
                if rejections:
                    lag = rejections[0] - press
                    assert lag == (12 if name == "delay" else 0)
                    contradictions += accepted
                    lags.append(lag)
                if name == "delay":
                    assert (take, stage, floor) == (ref[1], ref[5], ref[6])
                    assert bool(rejections) != accepted
            results[name] = dict(
                active=hits,
                rejections=len(lags),
                contradictions=contradictions,
                latest_rejection=max(lags),
                max_accepted_delay=max(waits),
            )
        output[group] = {
            "rows": len(grid),
            "never_eligible": absent,
            "policies": results,
        }
    for key, fixed in data["clear"].items():
        n, kind, jump, press = key
        first, take, rejected, up, again, stage, floor, falls = fixed
        before = data["current"][key]
        assert first == before[0] == LAND[n]
        assert (
            again == first + 6 == before[4]
            and not rejected
            and falls == before[-1] == 0
        )
        if kind == "use":
            assert before[1] == first and take == again
            assert len(up) == n + 1 and stage == n + 1
        else:
            assert before[3] == JUMP[: n + 1] + [first + 1]
            assert up == JUMP[: n + 1] + [again] and stage == n
    output["pause"] = {
        "cases": len(data["clear"]),
        "unrequested_before": 6,
        "unrequested_after": 0,
    }
    return output


def exhibit(data):
    """Use nominal offsets in the exhibit. All event columns are relative to that landing."""
    score(data)
    rows = []
    for key in keys():
        n, kind, jump, press = key
        if kind in ("use", "jump"):
            continue
        now = data["instant"][key]
        before = data["current"][key]
        after = data["delay"][key]

        def rel(value):
            return value - LAND[n] if value >= 0 else None

        rows.append(
            [
                n,
                jump - JUMP[n],
                rel(press),
                rel(after[0]),
                rel(now[1]),
                rel(after[1]),
                rel(before[2][0] if before[2] else -1),
                rel(after[2][0] if after[2] else -1),
            ]
        )
    return (
        json.dumps({"ticks": 60, "landings": LAND, "rows": rows}, separators=(",", ":"))
        + "\n"
    ).encode()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--archive", action="store_true")
    p.add_argument("--compare", action="store_true")
    p.add_argument("--exhibit", action="store_true")
    args = p.parse_args()
    if args.archive or args.compare:
        raw = b"".join((FOLDER / (name + ".jsonl")).read_bytes() for name in POLICIES)
        score(load(raw))
        if args.archive:
            DATA.write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
        else:
            assert gzip.decompress(DATA.read_bytes()) == raw
    data = load(gzip.decompress(DATA.read_bytes()))
    results = score(data)
    site = HERE.parents[1] / "docs/media/harbor/timing.json"
    if args.exhibit:
        site.write_bytes(exhibit(data))
    assert site.read_bytes() == exhibit(data)
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
