"""Score sparse field samples from the actual production cup. No dependencies."""

import argparse
import hashlib
import json
import math
from statistics import fmean, median
import struct
import zipfile

from data import SNAPSHOT

TIMES = (0, 90, 180, 240, 270, 300, 420, 539)
LEVELS = (128, 256, 512)
NAMES = ("bilinear", "limited", "bfecc")
PAIR = (("limited", "bilinear"), ("bfecc", "bilinear"), ("bfecc", "limited"))


def positions(n, full):
    values = range(n) if full else [int((i + 0.5) * n / 128) for i in range(128)]
    for y in values:
        for x in values:
            r2 = ((2 * x + 1 - n) ** 2 + (2 * y + 1 - n) ** 2) / n**2
            if full or r2 <= 0.95**2:
                yield y * n + x, r2


def errors(n, buf, full=False):
    assert len(buf) <= n * n * 32

    def row(i):
        return struct.unpack_from("<dddd", buf, i * 32)

    inner = []
    outer = []
    data = [[], [], []]
    for count, (pixel, r2) in enumerate(positions(n, full), 1):
        (inner if r2 <= 0.28**2 else outer).append(count - 1)
        truth, *results = row(count - 1)
        for errors, v in zip(data, results):
            errors.append(v - truth)
    assert count * 32 == len(buf)

    def scores(d):
        return dict(
            mae=fmean(map(abs, d)),
            rms=math.sqrt(fmean(x * x for x in d)),
            bias=fmean(d),
            inner=fmean(abs(d[k]) for k in inner),
            outer=fmean(abs(d[k]) for k in outer),
        )

    return dict(count=count, inner=len(inner), scores={k: scores(d) for k, d in zip(NAMES, data)})


def compare(rows, m, b):
    def drop(i, k="mae"):
        s = rows[str(i)]["scores"]
        return s[b][k] - s[m][k]

    def gain(i, k="mae"):
        return drop(i, k) / rows[str(i)]["scores"][b][k]

    values = {k: median(gain(i, k) for i in TIMES) for k in ("mae", "inner", "outer", "rms")}
    losses = {str(i): gain(i) for i in TIMES if drop(i) < 0}
    wins = sum(drop(i) > 0 for i in TIMES)
    worst = min(TIMES, key=gain)
    worst_abs = min(TIMES, key=drop)
    return dict(
        gain=values,
        wins=wins,
        losses=losses,
        worst=worst,
        worst_gain=gain(worst),
        worst_abs=worst_abs,
        min_drop=drop(worst_abs),
        meets=wins >= 6
        and values["mae"] >= 0.10
        and min(values["inner"], values["outer"]) >= -0.05,
    )


def run():
    path = SNAPSHOT / "crema.zip"
    check = json.loads((SNAPSHOT / "crema-check.json").read_bytes())
    assert check["archive"] == hashlib.sha256(path.read_bytes()).hexdigest()
    assert check["512"]["bake"] == 540
    results = {}
    with zipfile.ZipFile(path) as z:
        assert len(z.namelist()) == 25 and all(t.file_size <= 32 * 512 * 512 for t in z.infolist())
        for n in LEVELS:
            meta = check[str(n)]
            assert meta["first_step"] < 3e-5 and meta["weights"] < 2e-12
            cases = {str(t): errors(n, z.read(f"{n}/{t}.f64")) for t in TIMES}
            assert all(v["count"] == meta["queries"] for v in cases.values())
            if n == 512:
                buf = z.read("512/all.f64")
                assert b"".join(
                    buf[i * 32 : i * 32 + 32] for i, _ in positions(512, False)
                ) == z.read("512/240.f64")
                results["all"] = errors(n, buf, True)
            results[str(n)] = dict(
                cases=cases, pairs={a + "-" + b: compare(cases, a, b) for a, b in PAIR}
            )

    def tidy(x):
        if isinstance(x, dict):
            return {k: tidy(v) for k, v in x.items()}
        return round(x, 11) if type(x) == float else x

    return tidy(results)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    a = p.parse_args()
    report = run()
    dest = SNAPSHOT / "crema.json"
    if a.write:
        dest.write_bytes((json.dumps(report, indent=2) + "\n").encode())
    assert report == json.loads(dest.read_bytes())
    for n in LEVELS:
        for k, v in report[str(n)]["pairs"].items():
            print(n, k, v["meets"], v["wins"], v["gain"], v["worst"], v["worst_gain"])
