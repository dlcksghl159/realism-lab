"""Sample the tyres in three poses on both actual terrain grids."""

import argparse
import json
from pathlib import Path
from harvest import track


def worst(run):
    return max(map(abs, run["minima"]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    result = {}
    for quality in ("close", "small"):
        wheels, _, rows = track(quality == "close")
        assert worst(rows["flat"]) > worst(rows["rigid"]) > worst(rows["pivot"])
        assert worst(rows["pivot"]) < 0.01
        result[quality] = {"samples": [len(p) for _, _, _, p in wheels], **rows}
        print(quality, {k: worst(v) for k, v in rows.items()})
    path = Path(__file__).with_suffix(".json")
    if args.write:
        path.write_bytes((json.dumps(result, indent=2) + "\n").encode())
    else:
        old = json.loads(path.read_bytes())
        for quality, current in result.items():
            for name, entry in current.items():
                if name == "samples":
                    assert old[quality][name] == entry
                    continue
                for key, values in entry.items():
                    stored = old[quality][name][key]
                    assert (
                        len(stored) == len(values)
                        and max(abs(a - b) for a, b in zip(stored, values)) < 1.0e-5
                    )


if __name__ == "__main__":
    main()
