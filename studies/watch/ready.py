"""Check navigation readiness before each moving trial, without editing the first fixture."""

import argparse
from collections import Counter
from gzip import decompress
from hashlib import sha256
from itertools import product
from pathlib import Path
from tempfile import TemporaryDirectory
import json

from acquire_moving import ROOT, HERE, LIB, ENGINES, RATES, SOURCES, hashes, invoke

CONFIGS = list(product(ENGINES, RATES))
FILES = [*SOURCES, HERE / "ready.gd.inc", HERE / "ready.py", HERE / "ready-plan.md"]


def patched(probe):
    source = (HERE / "moving.gd").read_text(encoding="utf8")
    code = (HERE / "ready.gd.inc").read_text(encoding="utf8")
    marker = "func _physics_process"
    source = source.replace(
        marker,
        "const PROBE_ONLY := " + str(probe).lower() + "\n" + code + "\n\n" + marker,
    )
    marker = "\tif tick >= 0:\n"
    assert source.count(marker) == 1
    return source.replace(
        marker, "\tif tick == 0 and wait_for_paths():\n\t\treturn false\n" + marker
    )


def collect(godot, save):
    base = ROOT / ".local/watch"
    base.mkdir(exist_ok=True, parents=True)
    (ROOT / ".local/landing").mkdir(exist_ok=True, parents=True)
    report = {"sources": hashes(FILES), "probes": [], "repeats": []}
    with TemporaryDirectory(dir=base) as tmp:
        script = Path(tmp) / "probe.gd"
        script.write_bytes(patched(True).encode())
        for i in range(10):
            for key, hz in CONFIGS:
                raw = invoke(godot, script, [LIB], key, hz, 194)
                shots = json.loads(raw.splitlines()[-1])["observations"]
                report["probes"].append([i, key, hz, shots])
            print(
                "Probe",
                i,
                "needs extra steps",
                sum(len(r[3]) > 1 for r in report["probes"]),
                flush=True,
            )
        script.write_bytes(patched(False).encode())
        for i in range(2):
            for key, hz in CONFIGS:
                raw = invoke(godot, script, [LIB], key, hz, hz * 5 + 194)
                report["repeats"].append([i, key, hz, sha256(raw).hexdigest()])
            print("Full grid", i, flush=True)
    location = (HERE if save else base) / "ready.json"
    location.write_bytes(
        (json.dumps(report, separators=(",", ":"), sort_keys=True) + "\n").encode()
    )
    return report


def assess(report):
    assert report["sources"] == hashes(FILES)
    first, second = [
        json.loads((HERE / group / "manifest.json").read_bytes())
        for group in ("moving", "boot")
    ]
    assert first["inputs"] == second["inputs"] == hashes(SOURCES)
    assert set(first["raw"]) == set(second["raw"])
    different = [k for k, v in first["raw"].items() if second["raw"][k] != v]
    for name in different:
        data = decompress((HERE / "boot" / name).read_bytes())
        assert sha256(data).hexdigest() == second["raw"][name]
        bad = [
            i
            for i, row in enumerate(map(json.loads, data.splitlines()[1:-1]))
            if row[9] < 0
        ]
        assert bad == list(range(192))
    print("Original repeat, all 192 first paths empty", different)
    probes = report["probes"]
    assert [p[:3] for p in probes] == [[i, k, h] for i in range(10) for k, h in CONFIGS]
    assert all(
        1 <= len(p[3]) <= 121 and all(row[0] > 0 for row in p[3]) for p in probes
    )
    times = Counter(len(p[3]) - 1 for p in probes)
    failed = sum(p[3][-1][1] != 4 for p in probes)
    early = Counter(tuple(p[3][0]) for p in probes)
    print("First (iteration, routes)", early, "extra ticks", times, "timeouts", failed)
    repeats = report["repeats"]
    assert [p[:3] for p in repeats] == [[i, k, h] for i in range(2) for k, h in CONFIGS]
    changed = [
        (i, k, h)
        for i, k, h, digest in repeats
        if digest != first["raw"][f"{k}-{h}.jsonl.gz"]
    ]
    print("Changed", len(changed), "of", len(repeats), changed)
    if failed or changed:
        raise ValueError("Inspect differences")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--godot")
    p.add_argument("--write", action="store_true")
    args = p.parse_args()
    if not __debug__:
        raise ValueError("Enable assertions")
    assess(
        collect(args.godot, args.write)
        if args.godot
        else json.loads((HERE / "ready.json").read_bytes())
    )
