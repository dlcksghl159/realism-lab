"""Compare an elapsed query around the draws to the earlier whole-callback experiment."""

from argparse import ArgumentParser
import gzip
import json
from statistics import median

from budget_score import (
    CACHE,
    HERE,
    SIZES,
    compute,
    encode,
    load as initial,
    rank95,
    read_capture,
)


def load():
    return json.loads(gzip.decompress((HERE / "span.json.gz").read_bytes()))


def verify(later, earlier):
    results = compute(later)
    baseline = compute(earlier)
    stats = {key: [] for key in results}
    differences = []
    for a, b in zip(earlier, later):
        for field in (
            "browser",
            "info",
            "cross.pck",
            "cross.wasm",
            "session",
            "index",
            "rows",
        ):
            assert a[field] == b[field], field
        assert len(b["walls"]) == 2016
        for x, y, split in zip(a["samples"], b["samples"], b["walls"]):
            assert x[:2] == y[:2]
            assert len(split) == 3 and all(type(t) is int and t >= 0 for t in split)
            size = "x".join(map(str, SIZES[b["index"]][0]))
            stats[size].append(split + [sum(split)])
            differences.append(x[2] - y[2])
    for size, s in results.items():
        assert len(stats[size]) == 6048
        s["callback_wall_ms"] = {
            k: [median(times) / 1000, rank95(times) / 1000]
            for k, times in zip(("start", "draws", "tail", "all"), zip(*stats[size]))
        }
        s["original_mirror"] = baseline[size]["paired"]["mirror"]["median"]
    assert len(differences) == 24192
    return results


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--capture", action="store_true")
    capture = cli.parse_args().capture
    rows = (
        [json.loads((CACHE / f"span/{i}.json").read_bytes()) for i in range(12)]
        if capture
        else load()
    )
    book = verify(rows, read_capture() if capture else initial())
    if capture:
        raw = json.dumps(rows, separators=(",", ":"), allow_nan=False).encode()
        (CACHE / "span.json.gz").write_bytes(gzip.compress(raw, 9, mtime=0))
        (CACHE / "span-summary.json").write_bytes(encode(book))
    else:
        assert encode(book) == (HERE / "span-summary.json").read_bytes()
    for size, block in book.items():
        print(size, block["callback_wall_ms"])
        print(
            "Timings",
            [
                (round(a["median"], 3), round(a["p95"], 3))
                for a in block["arms"].values()
            ],
        )
        print(
            "Changes",
            [
                (k, round(a["median"], 3), a["negative"])
                for k, a in block["paired"].items()
            ],
        )
        print("Horizon clears spending rule", block["offer_horizon"])
