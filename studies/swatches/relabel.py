"""Extra diagnostic after observing the repacked rows. Python 3.10+. MIT."""

import csv
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent


def rows(file):
    return list(csv.DictReader((ROOT / file).read_text(encoding="utf-8").splitlines(), delimiter="\t"))


def distance2(a, b):
    return sum((x - y) ** 2 for x, y in zip(bytes.fromhex(a), bytes.fromhex(b)))


def diagnostic():
    # Recover the nearest unlit color chip per part from each correctly
    # rendered flat patch. Break exact distance ties in initial menu order.
    catalog, rendered = rows("catalog.tsv"), rows("paint.tsv")
    yield "lamp part code patch nearest_chip squared_gap same_code".split()
    for lamp in ("neutral", "night"):
        for row in catalog:
            part, code = row["part"], row["code"]
            region = "face_px" if part == "skin" else "curl_px"
            samples = {r[region] for r in rendered
                       if r["book"] == "keyed" and r[part] == code and r["lamp"] == lamp}
            if len(samples) != 1:
                raise ValueError((lamp, part, code, samples))
            observed = samples.pop()
            options = [r for r in catalog if r["part"] == part]
            best = min(options, key=lambda entry: distance2(entry["srgb"], observed))
            yield lamp, part, code, observed, best["code"], distance2(observed, best["srgb"]), int(code == best["code"])


def output():
    return "".join("\t".join(str(value) for value in row) + "\n" for row in diagnostic())


if __name__ == "__main__":
    if sys.argv[1:] not in ([], ["--save"]):
        raise SystemExit("Use --save to regenerate relabel.tsv")
    text = output()
    if "--save" in sys.argv:
        (ROOT / "relabel.tsv").write_text(text, encoding="utf-8", newline="\n")
    print(text, end="")
