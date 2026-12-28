"""Cross-check the opposite cover, plates, internal wheels, legs and the post."""

from itertools import product
import json
import numpy as np
from bench import AXIS, X, Y, HERE
from hinge import Shape, hinge
from hero import make

STATIC = (AXIS, np.zeros(3))


def check(a, ma, b, mb=STATIC):
    V, t = ma
    W, u = mb
    r = W.T @ V
    w = W.T @ (t - u)
    return [a.cast(b, r, w), b.cast(a, r.T, -r.T @ w)]


def parts(s):
    fixed = Shape(s, ["Body"])
    clock = Shape(s, ["Hour", "Minute", "Spring", "Idler", "Escape"])
    post = Shape(s, ["Lift"])
    wings = [Shape(s, ["Wing" + k]) for k in "LR"]
    legs = [
        Shape(s, [p + k + str(j) for p in ["Femur", "Shin", "Foot"] for j in (1, 2, 3)])
        for k in "LR"
    ]
    return fixed, clock, post, wings, legs


def poses(s, mech, spread, steps=60):
    fixed, clock, post, wings, legs = mech
    for j in range(steps + 1):
        f = j / steps
        moved = []
        hits = {}
        lift = (AXIS, Y * 0.72 * min(1.0, f / 0.36))
        for i, (sign, tag) in enumerate([(-1, "L"), (1, "R")]):
            r, t = hinge(sign, np.array(s.pivots["Wing" + tag]), f, 0.72)
            m = r, t + X * sign * spread * min(1.0, f / 0.36)
            moved.append(m)
            a = wings[i]
            hits["body" + tag] = check(a, m, fixed)
            hits["clock" + tag] = check(a, m, clock)
            hits["leg" + tag] = check(a, m, legs[i])
            hits["post" + tag] = check(a, m, post, lift)
        hits["lids"] = check(wings[0], moved[0], wings[1], moved[1])
        yield hits


def main():
    out = []
    for d, cut in product(range(3), (False, True)):
        s = make(d, cut, taper=False)
        mech = parts(s)
        for spread in (0, 0.055):
            runs = list(poses(s, mech, spread))
            out.append(dict(level=d, cut=cut, spread=spread, poses=runs))
            print(
                d, cut, spread, {k: sum(any(h[k]) for h in runs) for k in runs[0]}, flush=True
            )
    (HERE / "yoke-runs.json").write_bytes(
        (json.dumps(out, separators=(",", ":")) + "\n").encode()
    )


if __name__ == "__main__":
    main()
