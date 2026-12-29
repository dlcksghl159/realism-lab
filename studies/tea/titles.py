"""Report film text, poster text and a white-plate stress separately."""

import json
from pathlib import Path
import sys

BASE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(BASE / "skills/realism-lab/scripts"))
import hud  # noqa: E402


def score(side):
    folder = BASE / ".local/tea" / ("film-ink-" + side)
    source = json.loads((folder / "labels.json").read_bytes())
    by_kind = {}
    seen = set()
    for row in source["frames"]:
        if row["issues"]:
            raise ValueError(row["issues"])
        tag = row["tag"]
        kind = tag if isinstance(tag, str) else "video"
        batch = by_kind.setdefault(
            kind,
            {"readings": 0, "misses": 0, "minimum": 99, "worst": None, "failed": []},
        )
        for title, v in hud.evaluate(folder, row, 0.25).items():
            key = (tuple(row["view"]), tag, title)
            if key in seen:
                raise ValueError(key)
            seen.add(key)
            batch["readings"] += 1
            value = round(v["minimum"], 5)
            point = [row["view"], tag, title, value, *v["point"]]
            if value < batch["minimum"]:
                batch.update(minimum=value, worst=point)
            if v["below"]:
                batch["misses"] += 1
                batch["failed"].append(point)
    return by_kind, seen


if __name__ == "__main__":
    before, a = score("a")
    after, b = score("b")
    if a != b or len(a) != 553:
        raise ValueError("Expected the same 553 labels at matched views and times")
    data = {"before": before, "after": after}
    for phase, results in data.items():
        for kind, row in results.items():
            print(
                phase, kind, row["misses"], "/", row["readings"], "worst", row["worst"]
            )
    if "--save" in sys.argv:
        Path(__file__).with_suffix(".json").write_bytes(
            (json.dumps(data, indent=2) + "\n").encode()
        )
