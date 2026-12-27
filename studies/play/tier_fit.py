"""Turn measured option costs into two fixed asset choices without using transfer cameras."""

from hashlib import sha256
import json
from collections import Counter
from pathlib import Path
import sys

sys.path.insert(
    0, str(Path(__file__).resolve().parents[2] / "skills" / "realism-lab" / "scripts")
)
from allocate import choose
from ray_scores import WORK, read

LIMIT = 365261
METHODS = ("count", "mixed")


def problem(meta, table, method, limit=LIMIT):
    groups = []
    mode = METHODS.index(method)
    for g, item in enumerate(meta):
        options = []
        for index, cost in enumerate(table["costs"]):
            key = f"tier-{index}"
            if item["part"] == "lens" and index != len(table["costs"]) - 1:
                continue
            rows = table["tiers"][key]
            options.append(
                dict(key=key, loss=cost[g][mode], triangles=rows["counts"][g])
            )
        groups.append(dict(name=str(g), tiers=options))
    return dict(groups=groups, budget=limit)


def choices(meta, table, method, limit=LIMIT, *, exact=False):
    return choose(problem(meta, table, method, limit), exact=exact)


def assemble(*, exact=False):
    root = WORK.parent
    table = read(WORK / "options.json.gz")
    meta = json.loads((root / "source.json").read_bytes())
    prefix = "exact-" if exact else ""
    solved = {
        prefix + method: choices(meta, table, method, exact=exact) for method in METHODS
    }
    result = {}
    for name, selection in solved.items():
        sums = Counter()
        output = [None] * len(meta)
        for key, row in table["tiers"].items():
            raw = (root / (key + ".bin")).read_bytes()
            assert sha256(raw).hexdigest() == row["sha"]
            pos = 0
            for i, count in enumerate(row["counts"]):
                if selection["choices"][i]["key"] == key:
                    output[i] = raw[pos : pos + 12 * count]
                    sums[meta[i]["rate"]] += count
                pos += 12 * count
            assert pos == len(raw)
        buf = b"".join(output)
        assert (
            len(buf) == 12 * selection["spent"]
            and abs(selection["spent"] / LIMIT - 1) < 0.01
        )
        (root / (name + ".bin")).write_bytes(buf)
        info = {k: v for k, v in selection.items() if k != "choices"}
        info.update(
            total=selection["spent"],
            counts=[len(k) // 12 for k in output],
            sums=sums,
            sha=sha256(buf).hexdigest(),
        )
        result[name] = info
        print(
            name,
            info["total"],
            info["unused"],
            info["loss"],
            info["additive_gap"],
            sums,
        )
    (root / (prefix + "chosen.json")).write_bytes(
        (json.dumps(result, indent=1, allow_nan=False) + "\n").encode("utf8")
    )


if __name__ == "__main__":
    assemble()
