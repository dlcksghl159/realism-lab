"""Recompute group results from the frame table. Check two raw raster examples."""

from base64 import b64decode
import csv
import json
from pathlib import Path
import sys
from edges import FINISHES, DATA, read, report, compare

HERE = Path(__file__).resolve().parent
PATH = HERE / "steel"
EXAMPLES = {
    "rail": ("sample", 154, 1280, -1),
    "slip": ("stone-b", 489, 360, -1),
}


def export():
    from PIL import Image

    PATH.mkdir(exist_ok=True)
    for suffix in ["csv", "json"]:
        file = "stone." + suffix
        (PATH / file).write_bytes((DATA / file).read_bytes())
    axes = {}
    for name, (source, t, w, s) in EXAMPLES.items():
        row = next(r for r in read(source) if (r["t"], r["w"], r["shoulder"]) == (t, w, s))
        size = (row["width"], row["height"])
        axes[name] = {
            k: row[k] for k in ["t", "w", "h", "shoulder", "x", "y", "width", "height", "axis"]
        }
        for k in (*FINISHES, "visible", "solo"):
            mode = "RGB" if k in FINISHES else "L"
            Image.frombytes(mode, size, b64decode(row[k])).save(
                PATH / (name + "-" + k + ".png"), optimize=True
            )
    (PATH / "crops.json").write_bytes((json.dumps(axes, indent=2) + "\n").encode("utf-8"))


def parse(row):
    strings = {"spans", "event"}
    return {
        k: v if k in strings else None if v == "" else float(v) if "." in v or "e" in v else int(v)
        for k, v in row.items()
    }


def audit(label="stone"):
    expected = json.loads((PATH / (label + ".json")).read_text(encoding="utf-8"))
    with (PATH / (label + ".csv")).open(encoding="utf-8", newline="") as fp:
        rows = [parse(row) for row in csv.DictReader(fp)]
    ticks = [*range(112, 181, 4), *range(377, 494, 4), *range(694, 763, 4)]
    frames = {
        (w, h, sign, t)
        for w, h in [(1280, 720), (640, 360), (360, 780)]
        for sign in (-1, 1)
        for t in ticks
    }
    assert len(rows) == len(frames) == 396
    for r in rows:
        frames.remove((r["w"], r["h"], r["shoulder"], r["t"]))
        assert r["event"] == ("first" if r["t"] < 200 else "high" if r["t"] < 600 else "last")
        assert r["visible_pixels"] <= r["solo_pixels"] + 0.01
        assert r["blocked"] == r["spans"].count("x")
        assert r["unsupported"] == r["spans"].count("?")
        assert len(r["spans"]) == 24
        for option in FINISHES:
            if r["pairs"]:
                assert 0 <= r[option + "0.04"] <= r[option + "0.08"] <= r[option + "0.16"] <= 1
            else:
                assert r[option + "-median"] is None
    actual = report(rows)
    assert actual == {k: v for k, v in expected.items() if k not in ("device", "version")}
    print(
        label,
        len(rows),
        "views",
        actual["all"]["no_pair"],
        "missing",
        actual["outside"],
        "unexplained changes",
    )
    return rows


def pixels(rows):
    from silhouette import png

    data = json.loads((PATH / "crops.json").read_text(encoding="utf-8"))
    for key, q in data.items():
        w, h = q["width"], q["height"]

        def get(k):
            dims, buf = png(PATH / (key + "-" + k + ".png"), k not in FINISHES)
            assert dims == (w, h)
            return buf

        for k, expected in zip(FINISHES, [80, 169, 58, 4]):
            r = compare(w, h, get(k), get("visible"), get("solo"), axis=q["axis"])
            if key == "rail":
                assert r["pairs"] == 419 and r["below"]["0.08"] == expected / 419
            elif key == "slip":
                row = next(s for s in rows if all(s[v] == q[v] for v in ["w", "h", "t", "shoulder"]))
                assert row["pairs"] == r["pairs"] and row[k + "-median"] == r["median"]
                assert row["spans"] == r["axis"]["spans"] and row["blocked"] == 14
            else:
                raise ValueError(key)
    print("Eight raw color crops and four coverage masks agree")


if __name__ == "__main__":
    if "--export" in sys.argv:
        export()
    rows = audit()
    if "--pixels" in sys.argv:
        pixels(rows)
