"""Retest the first plate on a denser path."""

import json
from itertools import product
from yoke import HERE, make, parts, poses


def main():
    result = []
    for d, taper in product(range(3), (False, True)):
        s = make(d, taper=taper)
        p = list(poses(s, parts(s), 0, 120))
        result.append(dict(level=d, taper=taper, spread=0, poses=p))
        print(d, taper, {k: sum(any(h[k]) for h in p) for k in p[0]}, flush=True)
    (HERE / "taper-runs.json").write_bytes(
        (json.dumps(result, separators=(",", ":")) + "\n").encode()
    )


if __name__ == "__main__":
    main()
