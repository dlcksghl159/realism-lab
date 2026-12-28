#!/usr/bin/env python3
"""Compare decisions while a hidden change cannot be distinguished by the allowed cues."""

import argparse
from decimal import Decimal
from itertools import zip_longest
import json
import math
from pathlib import Path
import sys


def distinct(items):
    result = {}
    for key, value in items:
        if key in result:
            raise ValueError(f"duplicate key {key!r}")
        result[key] = value
    return result


def invalid(value):
    raise ValueError(f"invalid number {value}")


def stream(lines):
    """Decode UTF-8 JSON Lines without rounding away small input changes."""
    for i, text in enumerate(lines, 1):
        try:
            yield json.loads(
                text,
                object_pairs_hook=distinct,
                parse_float=Decimal,
                parse_constant=invalid,
            )
        except (ValueError, ArithmeticError) as exc:
            raise ValueError(f"invalid JSON at line {i}: {exc}") from exc


def number(value):
    return type(value) in (int, float, Decimal)


def valid(value):
    if isinstance(value, dict):
        return all(isinstance(k, str) and valid(v) for k, v in value.items())
    if isinstance(value, list):
        return all(valid(v) for v in value)
    if type(value) is float:
        return math.isfinite(value)
    if type(value) is Decimal:
        return value.is_finite()
    return value is None or type(value) in (str, int, bool)


def difference(a, b, path=()):
    """Return the first unequal key or index path. A flag is distinct from a number."""
    if type(a) is not type(b) and not (number(a) and number(b)):
        return path
    if isinstance(a, dict):
        for key in sorted(a.keys() | b.keys()):
            if key not in a or key not in b:
                return path + (key,)
            mismatch = difference(a[key], b[key], path + (key,))
            if mismatch is not None:
                return mismatch
    elif isinstance(a, list):
        for i, (left, right) in enumerate(zip(a, b)):
            mismatch = difference(left, right, path + (i,))
            if mismatch is not None:
                return mismatch
        if len(a) != len(b):
            return path + (min(len(a), len(b)),)
    elif a != b:
        return path
    return None


def header(values):
    h = next(values, None)
    if not (
        isinstance(h, dict)
        and set(h) == {"first", "last", "hz", "seed", "setup"}
        and valid(h)
        and type(h["first"]) is int
        and type(h["last"]) is int
        and 0 <= h["first"] < h["last"]
        and number(h["hz"])
        and h["hz"] > 0
        and (type(h["seed"]) is int or isinstance(h["seed"], str) and h["seed"].strip())
        and isinstance(h["setup"], dict)
        and h["setup"]
    ):
        raise ValueError("need first, last, hz, seed and setup in both headers")
    return h


def check_row(row, tick, fields):
    if not (
        isinstance(row, dict)
        and set(row) == {"tick", "truth", "cues", "out"}
        and valid(row)
        and type(row["tick"]) is int
        and row["tick"] == tick
        and isinstance(row["truth"], dict)
        and row["truth"]
        and isinstance(row["cues"], dict)
        and isinstance(row["out"], dict)
        and row["out"]
    ):
        raise ValueError(f"missing or invalid record at tick {tick}")
    # Use null for an absent output or hidden coordinate, rather than skipping a field.
    shape = (row["truth"].keys(), row["out"].keys())
    if fields is not None and fields != shape:
        raise ValueError(f"truth or output fields changed at tick {tick}")
    return shape


def compare(left, right):
    """Compare complete header + row iterables, requiring a common start and hidden fork."""
    left, right = iter(left), iter(right)
    a, b = header(left), header(right)
    key = difference(a, b)
    if key is not None:
        raise ValueError(f"mismatched controls at {key}")
    start, end = a["first"], a["last"]
    fork = split = fault = fields = None
    count = exposure = unequal = 0
    for tick, (x, y) in enumerate(zip_longest(left, right), start):
        if tick > end:
            raise ValueError("trace exceeds declared end")
        fields = check_row(x, tick, fields)
        check_row(y, tick, fields)
        count += 1
        if split is not None:
            continue
        if difference(x["cues"], y["cues"]) is not None:
            split = tick
            continue
        if difference(x["truth"], y["truth"]) is not None:
            if tick == start:
                raise ValueError(
                    "need an identical starting frame before the hidden change"
                )
            if fork is None:
                fork = tick
            exposure += 1
        key = difference(x["out"], y["out"])
        if key is not None:
            if fork is None:
                raise ValueError(
                    f"replay already differs before the hidden change at tick {tick}"
                )
            if fault is None:
                fault = {"tick": tick, "field": list(key)}
            unequal += 1
    if count != end - start + 1:
        raise ValueError("truncated trace")
    if fork is None:
        raise ValueError("no hidden change before the first different cue")
    stop = split if split is not None else end + 1
    return {
        "aligned_ticks": count,
        "first_hidden_change": fork,
        "first_different_cue": split,
        "tested_after_fork": stop - fork,
        "different_truth_ticks": exposure,
        "unequal_output_ticks": unequal,
        "first_difference": fault,
        "result": "different" if fault else "matched",
    }


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("left", type=Path)
    cli.add_argument("right", type=Path)
    args = cli.parse_args()
    try:
        with (
            args.left.open(encoding="utf-8-sig") as a,
            args.right.open(encoding="utf-8-sig") as b,
        ):
            result = compare(stream(a), stream(b))
    except (ValueError, OSError, ArithmeticError, RecursionError) as exc:
        cli.error(str(exc))
    print(json.dumps(result, indent=2))
    return int(result["result"] != "matched")


if __name__ == "__main__":
    sys.exit(main())
