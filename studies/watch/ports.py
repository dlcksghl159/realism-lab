"""Cross-check four trusted stream readers. See ports-plan.md for the common domain."""

from collections import Counter
from hashlib import sha256
from itertools import product
from pathlib import Path
from tempfile import TemporaryDirectory
import argparse
import json
import shutil
import subprocess
from memory import capture, HERE, ROOT

LIB = ROOT / "skills/realism-lab/scripts"
RATES = 24, 30, 60, 90, 120, 144
SEEDS = 19, 131, 4487, 9051


def shutter():
    for trace in capture():
        yield (
            60,
            36,
            [
                (
                    r["tick"],
                    r["cues"]["round"],
                    [
                        (
                            p["round"],
                            p["at"],
                            p["id"],
                            int(p["kind"] == "sight"),
                            *p["point"],
                        )
                        for p in r["cues"]["packets"]
                    ],
                )
                for r in trace[1:]
            ],
        )


def schedule(hz, seed):
    state = seed

    def draw(n):
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state * n >> 32

    steps = []
    for t in range(4 * hz):
        current = t // (hz * 2)
        packets = []

        def add(at, seen):
            packets.append(
                (
                    at // (2 * hz),
                    at,
                    10 * t + len(packets),
                    seen,
                    draw(100001) - 50000,
                    draw(100001) - 50000,
                )
            )

        if t in (0, 2 * hz + 1):
            add(t, 1)
            add(t, 0)
        elif t == 1:
            add(1, 0)
        elif t == 2 * hz:
            add(t - 1, 1)
        elif t < hz // 2:
            if t == 3:
                add(0, 1)
        else:
            for i in range(draw(5)):
                when = t if draw(4) == 0 else t - draw(min(t + 1, 2 * hz))
                add(when, draw(2))
                if i == 0 and draw(6) == 0:
                    add(when, 1 - packets[-1][3])
            if packets and draw(5) == 0:
                packets.append(packets[0])
        steps.append((t, current, packets))
    return steps


def oracle(steps, sight, noise, stats):
    """Recompute the best from full history. A winner's expiry cannot uncover older evidence."""
    history = []
    results = []
    for t, r, packets in steps:
        signals = set()
        for p in packets:
            source, at, uid, seen, x, z = p
            if source != r:
                stats["other_round_packets"] += 1
            elif t - at >= (sight if seen else noise):
                stats["already_expired_packets"] += 1
            else:
                if (at, 1 - seen) in signals:
                    stats["ties"] += 1
                signals.add((at, seen))
                history.append(p)
        within = [p for p in history if p[0] == r]
        best = max(within, key=lambda p: (p[1], p[3], p[2]), default=None)
        if best and t - best[1] < (sight if best[3] else noise):
            results.append(
                (1 if best[3] and t == best[1] else 2 if best[3] else 3, *best)
            )
        else:
            if best and any(t - p[1] < (sight if p[3] else noise) for p in within):
                stats["older_still_fresh_on_idle_tick"] += 1
            results.append((0, 0, 0, 0, 0, 0, 0))
    return results


def generate():
    rows, expect = [], []
    counts = Counter()

    def add(sight, noise, steps, part, variants=1):
        ref = oracle(steps, sight, noise, counts)
        for v in range(variants):
            counts[part + "_paths"] += 1
            counts[part + "_decisions"] += len(steps)
            for t, r, event in steps:
                data = event if not v else event[::-1] if v == 1 else event * 2
                line = [sight if not t else 0, noise if not t else 0, t, r, len(data)]
                for p in data:
                    line.extend(p)
                rows.append(" ".join(map(str, line)))
            expect.extend(" ".join(map(str, decision)) for decision in ref)

    for s, n, path in shutter():
        add(s, n, path, "shutter")
    for hz, seed in product(RATES, SEEDS):
        steps = schedule(hz, seed)
        for s, n in ((1, 1), (hz, hz // 2), (hz // 4, 2 * hz), (2 * hz, hz // 4)):
            add(s, n, steps, "schedule", 3)
    data = ("\n".join(rows) + "\n").encode()
    choices = ("\n".join(expect) + "\n").encode()
    return (
        data,
        choices,
        dict(
            coverage=counts,
            inputs=sha256(data).hexdigest(),
            outputs=sha256(choices).hexdigest(),
        ),
    )


def run(args):
    data, choices, report = generate()
    with TemporaryDirectory() as tmp:
        dest = Path(tmp)
        src = dest / "in.txt"
        src.write_bytes(data)
        output = dest / "out.txt"

        def check(name, cmd):
            output.unlink(missing_ok=True)
            subprocess.run(cmd, check=True, timeout=90)
            if not output.exists():
                raise ValueError(f"{name} did not finish")
            raw = output.read_text(encoding="utf-8-sig").encode()
            if raw != choices:
                lines = raw.splitlines()
                expected = choices.splitlines()
                bad = [i for i, (a, b) in enumerate(zip(lines, expected)) if a != b]
                if bad:
                    i = bad[0]
                    print("first", i, lines[i], expected[i], data.splitlines()[i])
                raise ValueError((name, len(bad), len(lines), len(expected)))
            print(name, "matches", len(raw.splitlines()), sha256(raw).hexdigest())

        check("JavaScript", ["node", HERE / "port.mjs", src, output])
        if args.cpp:
            check("C++", [args.cpp, src, output])
        if args.cs:
            check("C#", [args.cs, src, output])
        if args.godot:
            (dest / "project.godot").write_text(
                'config_version=5\n[application]\nconfig/name="Track"\n',
                encoding="utf8",
            )
            for p in (HERE / "port.gd", LIB / "track_xz.gd"):
                shutil.copy(p, dest / p.name)
            check(
                "GDScript",
                [args.godot, "--headless", "--path", dest, "--script", "res://port.gd"],
            )
    print(json.dumps(report, indent=2))
    dst = HERE / "ports.json"
    if args.write:
        if not all([args.cpp, args.cs, args.godot]):
            raise ValueError("Run every port before writing")
        dst.write_bytes((json.dumps(report, sort_keys=True, indent=2) + "\n").encode())
    if json.loads(dst.read_bytes()) != report:
        raise ValueError("Corpus or expected decisions changed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for option in ("cpp", "cs", "godot"):
        parser.add_argument("--" + option, type=Path)
    parser.add_argument("--write", action="store_true")
    run(parser.parse_args())
