"""Check native readers with the same overlap records and expected event stream."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

from windows import HERE, KINDS, N, SCHEDULES, truth
from window_score import METHODS, read

LIB = HERE.parents[1] / "skills/realism-lab/scripts"


def lines():
    header = [len(SCHEDULES), *[x for s in SCHEDULES for x in s]]
    corpus = [" ".join(map(str, header))]
    results = []
    hits = 0
    js = METHODS.index("strike")
    inputs = read("window-cases")
    cases = read("window-runs")
    if len(inputs) != N:
        raise ValueError("Missing input")
    for sample, row in zip(inputs, cases, strict=True):
        start, end, cancel, shapes = sample
        spans = []
        for kind, actor, part, (on, off), periods in shapes:
            for a, b in periods:
                spans.extend([KINDS.index(kind), actor, part, a, b, on, off])
        line = [start, end, cancel, len(spans) // 7, *spans]
        corpus.append(" ".join(map(str, line)))
        expected = truth(sample)
        stream = " ".join(map(str, [x for e in expected for x in e] + [-1]))
        for schedule, _ in zip(row, SCHEDULES, strict=True):
            if schedule[js] != [expected, expected]:
                raise ValueError("JavaScript row differs from tick scan")
            hits += 2 * len(expected)
            results.extend((stream, stream))
    src = ("\n".join(corpus) + "\n").encode()
    dst = ("\n".join(results) + "\n").encode()
    return src, dst, dict(replays=len(results), events=hits, inputs=sha256(src).hexdigest(),
                          outputs=sha256(dst).hexdigest())


def run(opts):
    source, result, summary = lines()
    print(summary, flush=True)
    stamp = HERE / "ledger.json"
    if opts.write:
        stamp.write_bytes((json.dumps(summary, indent=2) + "\n").encode())
    if json.loads(stamp.read_bytes()) != summary:
        raise ValueError("Expected streams changed")
    with TemporaryDirectory() as name:
        dest = Path(name)
        src = dest / "in.txt"
        src.write_bytes(source)
        dst = dest / "out.txt"

        def attempt(language, args):
            dst.unlink(missing_ok=True)
            subprocess.run(args, check=True, timeout=240)
            data = dst.read_text(encoding="utf-8-sig").encode()
            if data != result:
                for i, (a, b) in enumerate(zip(data.splitlines(), result.splitlines())):
                    if a != b:
                        raise ValueError((language, "Bad trace", i, a, b))
                raise ValueError((language, "Bad length", len(data)))
            print(language, len(data.splitlines()), sha256(data).hexdigest(), flush=True)

        if opts.cpp:
            attempt("C++", [opts.cpp.resolve(), src, dst])
        if opts.cs:
            attempt("C#", [opts.cs.resolve(), src, dst])
        if opts.godot:
            for script in (LIB / "strike_ledger.gd", HERE / "ledger.gd"):
                shutil.copy(script, dest / script.name)
            (dest / "project.godot").write_text(
                'config_version=5\n[application]\nconfig/name="Ledger test"\n', encoding="utf8"
            )
            attempt("GDScript", [opts.godot.resolve(), "--headless", "--path", dest, "--script",
                                 "res://ledger.gd"])


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    for name in ("cpp", "cs", "godot"):
        cli.add_argument("--" + name, type=Path)
    cli.add_argument("--write", action="store_true")
    run(cli.parse_args())
