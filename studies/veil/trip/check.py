"""Offline checks and exact reductions for two short journeys. Python 3.10+."""

import argparse
import csv
from fractions import Fraction
import hashlib
import itertools
import json
from pathlib import Path
import subprocess

from chart import chart

HERE = Path(__file__).resolve().parent
ART = HERE.parents[2] / "web" / "veil"
SOURCES = {"forward": "harbor/road.mjs", "side": "shore/side.mjs"}
KEYS = ["scene", "near", "start", "offset", "mode"]
STARTS = {"A": "2.5", "B": "8.5"}
OFFSETS = (0, 24, 48, 72)
N = 960 * 540
SAMPLES = {"on": 15, "off": 15, "post": 16, "post_rgb": 48, "residual": 15,
           "opposed": 15, "r": 16, "g": 16, "b": 16}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def read(raw):
    first, *lines = raw.splitlines()
    require(first.startswith("# "), "Missing engine record")
    info = json.loads(first[2:])
    for scene, path in SOURCES.items():
        source = (ART / path).read_text(encoding="utf-8")
        digest = hashlib.sha256(source.encode("utf-8")).hexdigest()
        require(info[scene] == digest, f"Renderer changed in {path}")
    reader = csv.DictReader(lines, delimiter="\t")
    require(reader.fieldnames == [*KEYS, *SAMPLES], "Columns changed")
    data = {}
    for item in reader:
        key = (item["scene"], int(item["near"]), item["start"],
               int(item["offset"]), item["mode"])
        require(key not in data and None not in item, "Duplicate or malformed row")
        d = {name: int(item[name]) for name in SAMPLES}
        for name, count in SAMPLES.items():
            limit = 2 if name == "residual" else 1
            require(0 <= d[name] <= limit * count * N * 10**6, name)
        require(d["post_rgb"] == d["r"] + d["g"] + d["b"], "RGB sum")
        require(d["on"] == d["off"] + d["residual"] - 2*d["opposed"], "Cancellation")
        require(d["opposed"] <= min(d["off"], d["residual"]), "Signed overlap")
        require(d["residual"] <= 2*d["post"], "Residual exceeds endpoint bound")
        magnitude = 2126*d["r"] + 7152*d["g"] + 722*d["b"]
        # Round each luminance and each absolute channel difference separately.
        require(10000*d["post"] <= magnitude + 15000*16*N, "Channel bound")
        data[key] = d
    expected = itertools.product(SOURCES, (0, 1), STARTS.values(), OFFSETS, ("uniform", "depth"))
    require(set(data) == set(expected), "Incomplete run")
    for offset, mode in itertools.product(OFFSETS, ("depth", "uniform")):
        deck = [data["forward", 0, start, offset, mode]["off"] for start in STARTS.values()]
        require(deck[0] == deck[1], "Quiet deck changed at the repeated phase")
    return info, data


def average(data, scene, near, letter, mode, offsets=OFFSETS):
    rows = [data[scene, near, STARTS[letter], i, mode] for i in offsets]
    # Stay in millionths throughout. Each row covers the same number of frames.
    means = {k: Fraction(sum(row[k] for row in rows), N * size * len(rows))
             for k, size in SAMPLES.items()}
    means["weighted"] = (2126*means["r"] + 7152*means["g"] + 722*means["b"]) / 10000
    means["loss"] = means["weighted"] - means["post"]
    means["net"] = means["on"] - means["off"]
    return means


def contrasts(data, offsets=OFFSETS):
    result = {}
    for key in itertools.product(SOURCES, (1, 0), STARTS):
        a = average(data, *key, "depth", offsets)
        b = average(data, *key, "uniform", offsets)
        result[key] = {k: a[k] - b[k] for k in a}
    return result


def direction(value):
    return 1 if value > 2 else -1 if value < -2 else 0


def findings(data):
    result = contrasts(data)
    # Values printed in the chart and article. No rounding before subtraction.
    expected = {
        ("forward", 1, "A"): (882, -127, -122),
        ("forward", 1, "B"): (2473, -970, 1543),
        ("side", 1, "A"): (-1157, 169, 407),
        ("side", 1, "B"): (-997, 210, 435),
        ("forward", 0, "A"): (-23, -125, -119),
        ("forward", 0, "B"): (1548, -1041, 1554),
        ("side", 0, "A"): (-1688, 169, 407),
        ("side", 0, "B"): (-1725, 180, 418),
    }
    metrics = ("on", "post", "post_rgb")
    for key, values in result.items():
        require(tuple(round(values[x]) for x in metrics) == expected[key], str(key))
    for offset in OFFSETS:
        subset = contrasts(data, (offset,))
        for key in expected:
            for field in metrics:
                require(direction(subset[key][field]) == direction(result[key][field]),
                        f"Offset {offset} changed the sign of {key} {field}")
    close = result["forward", 1, "B"]
    require(tuple(round(close[x]) for x in ("r", "g", "b", "weighted", "loss"))
            == (5507, -1487, 610, 151, 1122), "Channel comparison")
    far = result["forward", 1, "A"]
    require(round(far["off"]) == 898 and round(far["net"]) == -16, "Deck comparison")
    side = average(data, "side", 1, "A", "uniform")
    require((round(side["residual"]), round(side["net"])) == (878, 609), "Motion example")
    return result


def run_browser(data):
    def capture(*flags):
        proc = subprocess.run(["node", str(HERE / "ride.mjs"), *flags],
                              check=True, stdout=subprocess.PIPE)
        return read(proc.stdout.decode("utf-8"))

    engine, new = capture()
    _, reverse = capture("--reverse")
    require(new == reverse, "Changing draw order changed the replay")
    print("Fresh Chrome", engine["chrome"], "repeated exactly in reverse.")
    if new != data:
        a, b = contrasts(data), contrasts(new)
        changes = sum(direction(a[key][k]) != direction(b[key][k])
                      for key in a for k in ("on", "post", "post_rgb"))
        raise SystemExit(f"Fresh totals differ from the recording. {changes} of 24 signs changed.")
    print("All fresh integer totals match the recording.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser", action="store_true", help="Also replay twice in local Chrome")
    parser.add_argument("--write", action="store_true", help="Rebuild just the chart")
    args = parser.parse_args()
    info, data = read((HERE / "ride.tsv").read_text(encoding="utf-8"))
    result = findings(data)
    svg = chart(result)
    dest = HERE / "pair.svg"
    if args.write:
        dest.write_text(svg, encoding="utf-8", newline="\n")
    require(dest.read_text(encoding="utf-8") == svg, "Chart changed")
    print("Checked 64 recorded rows, renderer hashes, paired signs and chart.")
    print("Recorded Chrome", info["chrome"], "and Node", info["node"])
    if args.browser:
        run_browser(data)


if __name__ == "__main__":
    main()
