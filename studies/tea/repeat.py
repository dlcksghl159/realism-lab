"""Measure spatial agreement of the same signed intervention under four seeds."""

import json
import sys
from hashlib import sha256
import optics

sys.path.insert(0, str(optics.ROOT / "skills/realism-lab/scripts"))
from repeat_delta import image, paired_delta, repeat_score


def score():
    data = json.loads(optics.TARGET.read_bytes())
    a, b = [optics.BASE, optics.BASE.parent / "repeat"]
    pilot, fresh = [json.loads((d / "metadata.json").read_bytes()) for d in (a, b)]
    assert fresh["seeds"] == [4039, 6101] and pilot["seeds"] == [113, 991]
    assert {**pilot, "seeds": fresh["seeds"]} == fresh
    assert data["settings"] == {k: v for k, v in pilot.items() if k != "views"}
    seeds = pilot["seeds"] + fresh["seeds"]
    files = {}

    def read(view, key, i):
        name = f"{view}-{key}-{seeds[i]}.png"
        path = (a if i < 2 else b) / name
        digest = sha256(path.read_bytes()).hexdigest()
        if i < 2:
            assert data["files"][name] == digest
        else:
            files[name] = digest
        return image(path)

    tables = {}
    for view, screen in fresh["views"].items():
        masks = optics.regions(screen)
        assert {k: int(mask.sum()) for k, mask in masks.items()} == data["tables"][
            view
        ]["counts"]
        base = [read(view, "none", i) for i in range(4)]

        def compare(x, y):
            return {key: repeat_score(x, y, mask) for key, mask in masks.items()}

        control = compare(paired_delta(*base[:2]), paired_delta(*base[2:]))
        pairs = {"control": control}
        for key in fresh["variants"][1:]:
            diff = [paired_delta(read(view, key, i), base[i]) for i in range(4)]
            pairs[key] = [compare(*diff[:2]), compare(*diff[2:])]
        tables[view] = pairs
    return dict(seeds=seeds, tables=tables, files=files)


def table(data):
    for view, tests in data["tables"].items():
        for key, rows in tests.items():
            region = "band" if key in ["lip", "foam", "control"] else "water"
            text = []
            for row in rows if isinstance(rows, list) else [rows]:
                r = row[region]
                text.append(
                    "%d/%d %.1f %.3f"
                    % (r["repeat"], r["pixels"], r["mean_product"], r["agreement"])
                )
            print(view, key, region, "  ".join(text))


if __name__ == "__main__":
    path = optics.HERE / "repeat.json"
    data = json.loads(path.read_bytes()) if "--read" in sys.argv else score()
    table(data)
    if "--check" in sys.argv:
        assert data == json.loads(path.read_bytes())
    if "--save" in sys.argv:
        path.write_bytes((json.dumps(data, indent=2) + "\n").encode())
