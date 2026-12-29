"""Recheck the capture archive or build it from local research frames."""

from pathlib import Path
import json
import argparse
import hashlib
import zipfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
BUILD = ROOT / ".local/tea"
DEST = ROOT / "dist/tea-frames.zip"


def inputs():
    for group, record in [("controls", "optics.json"), ("repeat", "repeat.json")]:
        data = json.loads((HERE / record).read_bytes())
        base = BUILD / group
        assert len(data["files"]) == 30
        for key, expected in sorted(data["files"].items()):
            assert key.endswith(".png") and key == Path(key).name
            raw = (base / key).read_bytes()
            if hashlib.sha256(raw).hexdigest() != expected:
                raise ValueError(f"Original capture needed for {key}")
            yield f"{group}/{key}", raw
        yield f"{group}/metadata.json", (base / "metadata.json").read_bytes()


def verify():
    first = json.loads((HERE / "optics.json").read_bytes())
    second = json.loads((HERE / "repeat.json").read_bytes())
    assert second["seeds"][:2] == first["settings"]["seeds"]
    assert len(set(second["seeds"])) == 4
    for data in [first, second]:
        assert len(data["files"]) == 30
        assert set(data["tables"]) == {"macro", "glaze", "service"}
    for view, page in first["tables"].items():
        table = second["tables"][view]
        assert set(table) == {"control", "uv", "shadow", "lip", "foam"}
        for name, report in table.items():
            for pair in report if isinstance(report, list) else [report]:
                for channel, score in pair.items():
                    n = score["pixels"]
                    assert n == page["counts"][channel]
                    assert 0 <= score["repeat"] <= n
                    assert 0 <= score["reversal"] <= n
                    assert score["threshold"] == 8
                    xx, yy = score["square_sum"]
                    xy = score["product_sum"]
                    assert xy * xy <= xx * yy
                    assert score["mean_product"] == xy / (3 * n)
                    assert score["agreement"] == (
                        2 * xy / (xx + yy) if xx + yy else None
                    )
            if name == "control":
                continue
            for region, score in report[0].items():
                assert score["abs_sum"] == [p[region][0] for p in page["pairs"][name]]
                assert score["repeat"] <= min(p[region][1] for p in page["pairs"][name])
    assert second["tables"]["service"]["foam"][1]["band"]["repeat"] == 203
    print("Checked two seed pairs, three views, four masks and four isolated changes")


def pack():
    DEST.parent.mkdir(parents=True, exist_ok=True)
    payload = list(inputs())
    assert len(payload) == 62
    with zipfile.ZipFile(DEST, "w", compression=zipfile.ZIP_STORED) as z:
        for path, raw in payload:
            info = zipfile.ZipInfo(path, (2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, raw)
    with zipfile.ZipFile(DEST) as z:
        assert z.testzip() is None
        assert all(z.read(k) == v for k, v in inputs())
    digest = hashlib.sha256(DEST.read_bytes()).hexdigest()
    DEST.with_suffix(".zip.sha256").write_bytes(
        (digest + "  " + DEST.name + "\n").encode()
    )
    print(DEST.name, DEST.stat().st_size, digest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pack", action="store_true")
    args = parser.parse_args()
    verify()
    if args.pack:
        pack()
