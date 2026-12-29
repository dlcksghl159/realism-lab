"""Check action prompts against matched tap and wait probes. See references/playtest.md."""

import argparse
import json
from pathlib import Path
import sys


def flag(x):
    return type(x) in (int, bool) and x in (0, 1)


def measure(data, delay=0):
    """One uninterrupted recording of one action. Each row describes a new branch."""
    if type(delay) is not int or delay < 0:
        raise ValueError("delay must be a nonnegative integer")
    if not isinstance(data, dict) or set(data) != {"id", "rows"}:
        raise ValueError("expected id and rows")
    if not isinstance(data["id"], str) or not data["id"].strip():
        raise ValueError("missing recording ID")
    rows = data["rows"]
    if not isinstance(rows, list) or not rows:
        raise ValueError("need at least one probe")
    for i, row in enumerate(rows):
        if not isinstance(row, (list, tuple)) or len(row) != 5:
            raise ValueError("expected [tick, prompt, fired, outcome, waited]")
        t, shown, fired, outcome, waited = row
        if type(t) is not int or (i and t != rows[i - 1][0] + 1):
            raise ValueError("ticks must be consecutive integers, split at gaps")
        if not all(flag(v) for v in (shown, fired, outcome)) or (
            waited is not None and not flag(waited)
        ):
            raise ValueError("use 0 or 1 for flags, null only for an untested wait")

    longest = run = prompts = worked = missed = no_command = failed = paired = 0
    helps = helps_hidden = unnecessary = worse = unknown = unpaired = 0
    for i, (_, shown, *_) in enumerate(rows):
        if i + delay >= len(rows):
            unknown += shown
            continue
        _, _, fired, outcome, waited = rows[i + delay]
        if fired and outcome:
            if shown:
                worked += 1
            else:
                missed += 1
        elif shown:
            if fired:
                failed += 1
            else:
                no_command += 1
        run = run + 1 if shown and fired and outcome else 0
        longest = max(longest, run)
        prompts += shown

        if waited is None:
            unpaired += shown
            continue
        paired += shown
        if fired and outcome and not waited:
            if shown:
                helps += 1
            else:
                helps_hidden += 1
        elif shown and waited:
            if outcome:
                unnecessary += 1
            else:
                worse += 1

    return dict(
        id=data["id"],
        delay=delay,
        probes=len(rows),
        shown=prompts + unknown,
        unobserved=unknown,
        worked=worked,
        no_command=no_command,
        failed=failed,
        successful_hidden=missed,
        longest_run=longest,
        paired=paired,
        unpaired=unpaired,
        helped=helps,
        helped_hidden=helps_hidden,
        both_succeeded=unnecessary,
        worse=worse,
    )


def read(lines, delay):
    seen = set()
    for n, line in enumerate(lines, 1):
        if not line.strip():
            continue
        try:
            result = measure(json.loads(line), delay)
            if result["id"] in seen:
                raise ValueError("duplicate recording ID")
            seen.add(result["id"])
        except ValueError as exc:
            raise ValueError(f"line {n}: {exc}") from exc
        yield result
    if not seen:
        raise ValueError("no recordings")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("recordings", type=Path, help="one JSON object per recording")
    parser.add_argument(
        "--delay", default=0, type=int, help="read tap results this many ticks later"
    )
    args = parser.parse_args()
    try:
        with args.recordings.open(encoding="utf-8-sig") as f:
            results = list(read(f, args.delay))
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf8")
    for result in results:
        print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
