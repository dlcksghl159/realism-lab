"""Read integer ink totals and box sums with Python 3.10+ only."""

from argparse import ArgumentParser
from array import array
from collections import Counter
from itertools import pairwise
import csv
import gzip
from hashlib import sha256
import json
from pathlib import Path
from statistics import median
import sys

HERE = Path(__file__).resolve().parent
TREATMENTS = ("default", "fixed", "matched")
LABELS = ("heading", "detail", "badge")


def records(base=HERE):
    metadata = json.loads((base / "type.json").read_text(encoding="utf8"))
    data = memoryview(gzip.decompress((base / "type.bin.gz").read_bytes()))
    assert sha256(data).hexdigest() == metadata["sha256"]
    pos = 0
    for sample in metadata["samples"]:
        w, h = sample["crops"][0][2:]
        dim = w * h
        crops = [data[pos + i * dim : pos + (i + 1) * dim] for i in range(3)]
        pos += 3 * dim
        for k in (3, 4):
            high = array("H")
            high.frombytes(data[pos : pos + dim * 2])
            pos += dim * 2
            if sys.byteorder == "big":
                high.byteswap()
            assert len(high) == dim and max(high) == 255 * k * k
            for label, (a, b) in zip(LABELS, pairwise(sample["cuts"]), strict=True):
                region = slice(w * a, w * b)
                yield sample, label, w, k, [v[region] for v in crops], high[region]
    assert pos == metadata["bytes"] == len(data)


def partial(data, scale):
    return sum(x for x in data if scale <= 10 * x <= 9 * scale) / sum(data)


def score(base=HERE):
    for meta, label, w, k, images, ref in records(base):
        width, height = meta["width"], meta["height"]
        expected = sum(ref)
        soft = partial(ref, 255 * k * k)
        pilot = min(width, height) == 390
        phone = width < height and width in (360, 412)
        for setting, im in zip(TREATMENTS, images, strict=True):
            loss = sum(abs(i * k * k - j) for i, j in zip(im, ref, strict=True))
            yield dict(
                sample=meta["name"],
                text=label,
                reference=k,
                setting=setting,
                pilot=pilot,
                phone=phone,
                error=loss / expected,
                ink=sum(im) * k * k / expected,
                partial=partial(im, 255),
                ref_partial=soft,
            )


def summary(data):
    result = {}
    for tag, predicate in [
        ("phone", lambda r: r["phone"]),
        ("all", lambda r: not r["pilot"]),
        ("pilot", lambda r: r["pilot"]),
    ]:
        rows = [r for r in data if predicate(r)]
        baseline = [r for r in rows if r["setting"] == "default"]
        assert len(baseline) == {"phone": 12, "all": 48, "pilot": 6}[tag]
        group = {}
        for method in TREATMENTS:
            matches = [r for r in rows if r["setting"] == method]
            rates = Counter()
            for old, new in zip(baseline, matches, strict=True):
                value = new["error"] - old["error"]
                rates["tie" if value == 0 else "win" if value < 0 else "loss"] += 1
            losses = [r["error"] for r in matches]
            group[method] = {
                "median": median(losses),
                "maximum": max(losses),
                "ink": median(r["ink"] for r in matches),
                "partial": median(r["partial"] for r in matches),
                "reference_partial": median(r["ref_partial"] for r in matches),
                **{s: rates[s] for s in ["win", "tie", "loss"]},
            }
        result[tag] = group
    eligible = [
        s
        for s in TREATMENTS[1:]
        if result["phone"][s]["median"] <= 0.85 * result["phone"]["default"]["median"]
        and result["all"][s]["median"] <= 1.15 * result["all"]["default"]["median"]
    ]
    result["choice"] = min(
        eligible, key=lambda s: result["all"][s]["median"], default="default"
    )
    return result


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--base", type=Path, default=HERE)
    parser.add_argument("--csv", type=Path)
    options = parser.parse_args()
    rows = list(score(options.base))
    for k in (4, 3):
        book = summary([r for r in rows if r["reference"] == k])
        print(k, book["choice"])
        for group in ("phone", "all", "pilot"):
            for method, row in book[group].items():
                print(group, method, *[round(v, 5) for v in row.values()])
    if options.csv:
        with options.csv.open("w", encoding="utf8", newline="") as out:
            writer = csv.DictWriter(out, list(rows[0]), lineterminator="\n")
            writer.writeheader()
            for row in rows:
                writer.writerow(
                    {k: round(v, 7) if type(v) == float else v for k, v in row.items()}
                )
