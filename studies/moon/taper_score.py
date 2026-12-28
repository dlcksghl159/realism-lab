"""Compare the 121-frame result and the shared time points in the earlier sweep."""

import json
import sys
from yoke_score import HERE, score


if __name__ == "__main__":
    rows = json.loads((HERE / "taper-runs.json").read_bytes())
    before = json.loads((HERE / "yoke-runs.json").read_bytes())
    for row in rows:
        if not row["taper"]:
            reference = next(
                r for r in before if r["level"] == row["level"] and r["cut"] and not r["spread"]
            )
            assert row["poses"][::2] == reference["poses"]
    result = score(rows, steps=120, spreads=(0,), factor="taper")
    blob = (json.dumps(result, indent=2) + "\n").encode()
    target = HERE / "taper.json"
    if "--write" in sys.argv:
        target.write_bytes(blob)
    assert target.read_bytes() == blob
    for r in result:
        print(*r.values())
