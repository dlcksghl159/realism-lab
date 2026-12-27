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


if __name__ == "__main__":
    (ROOT / "docs" / "probes.json").write_bytes(export().encode("utf8"))
