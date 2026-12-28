"""Verify allocations, per-engine image checks and the reported GPU timing summaries."""

import json
from pathlib import Path
from statistics import median

modes = {
    "original": (66450128, 13845204),
    "tight": (19808081, 12790500),
    "aligned": (22699652, 12790500),
}
timings = {name: [] for name in modes}
for engine in ("chromium", "firefox", "webkit"):
    data = json.loads(Path(__file__).with_name(f"streams-{engine}.json").read_bytes())
    assert len(data) == (9 if engine == "chromium" else 3)
    assert {r["mode"] for r in data} == set(modes)
    views = data[0]["views"]
    assert len(views) == len({r["hash"] for r in views}) == 6
    assert sum(v["shot"]["w"] * v["shot"]["h"] for v in views) == 3356898
    for run in data:
        name = run["mode"]
        assert run["views"] == views and run["buffers"] == 73
        assert run["duplicateBytes"] == (44253408 if name == "original" else 0)
        assert (run["vertex"], run["index"]) == modes[name]
        if engine == "chromium":
            assert len(run["costs"]) == 90 and min(run["costs"]) > 0
            timings[name] += run["costs"]
for name, expected in zip(modes, [(2178.5, 3250), (2101, 3087), (2111, 3108)]):
    values = sorted(timings[name])
    assert len(values) == 270
    assert (median(values), values[256]) == expected
    print(name, sum(modes[name]), "bytes", median(values), "us")
