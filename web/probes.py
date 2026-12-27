"""Export rounded, inspection-only material results for the browser."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "studies" / "reflect"


def export():
    fits = json.loads((SRC / "snapshot" / "offaxis_fits.json").read_bytes())
    rows = []
    for name in sorted(fits):
        score = {
            k: [float(f"{fits[name][method][k]:.8g}") for method in ("front", "spread0", "wide")]
            for k in ("plane", "side", "plane_mae", "side_mae", "roughness")
        }
        rows.append({"id": name, **score})
    return json.dumps(rows, separators=(",", ":")) + "\n"


def direction_export():
    base = ROOT / "studies" / "direction" / "snapshot"
    scores = json.loads((base / "scores.json").read_bytes())
    fits = json.loads((base / "fits.json").read_bytes())
    inputs = json.loads((SRC / "inputs.json").read_bytes())
    result = {}
    for name, item in inputs.items():
        if item["family"] != "anisotropic":
            continue
        cases = result[name] = {}
        for count in ("24", "48"):
            data = scores[name][count]
            record = cases[count] = {"fit": fits[name][count]["free"]["shape"]}
            for key in ("shape", "scaled", "linear"):
                record[key] = [data[k][key] for k in ("iso", "free", "rotated", "aligned")]
    return json.dumps(result, separators=(",", ":")) + "\n"


if __name__ == "__main__":
    (ROOT / "docs" / "direction.json").write_bytes(direction_export().encode("utf8"))
    (ROOT / "docs" / "probes.json").write_bytes(export().encode("utf8"))
