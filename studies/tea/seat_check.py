"""Compare the axial placement kernel with an independent barycentric linear program."""

from pathlib import Path
import sys
import json

import numpy as np
from scipy.optimize import linprog

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "skills/realism-lab/scripts"))
from seat import seat


def reference(a, b):
    # Two convex combinations with identical horizontal coordinates.
    expr = np.vstack(
        [
            np.r_[np.ones(3), np.zeros(3)],
            np.r_[np.zeros(3), np.ones(3)],
            np.c_[a[:, :2].T, -b[:, :2].T],
        ]
    )
    target = np.r_[-a[:, 2], b[:, 2]]
    result = linprog(target, A_eq=expr, b_eq=[1, 1, 0, 0], method="highs")
    if result.status == 2:
        return None
    if not result.success:
        raise RuntimeError(result.message)
    return -result.fun


def run():
    rows = {}
    rng = np.random.default_rng(4142)
    for label in ["scattered", "near", "vertical", "nested", "pile"]:
        count, covered = 0, 0
        largest = 0
        for i in range(256):
            a, b = rng.uniform(-1, 1, size=(2, 3, 3))
            if label == "scattered":
                b[:, :2] += rng.uniform(-1, 1, 2)
            if label == "near":
                b[2, :2] = b[1, :2] + rng.uniform(-0.002, 0.002, 2)
            if label == "vertical":
                b[:, 0] = rng.uniform(-0.41, 0.41)
            if label == "nested":
                b[:, :2] = a[:, :2].mean(0) + 0.001 * b[:, :2]
            if label == "pile":
                a = np.stack([a, rng.uniform(-1, 1, (3, 3))])
                b = np.stack(
                    [b, rng.uniform(-1, 1, (3, 3)), rng.uniform(-1, 1, (3, 3))]
                )
            a, b = a.reshape(-1, 3, 3), b.reshape(-1, 3, 3)
            hits = [reference(p, q) for p in a for q in b]
            expect = max((h for h in hits if h is not None), default=None)
            actual = seat(a, b, (0, 0, 1))
            count += 1
            assert (expect is None) == (actual is None), (label, i, expect, actual)
            if actual is not None:
                error = abs(actual["distance"] - expect)
                largest = max(largest, error)
                assert error < 1e-7, (label, i, error)
                assert (
                    np.linalg.norm(
                        np.array(actual["surface"])
                        - actual["prop"]
                        - actual["translation"]
                    )
                    < 1e-7
                )
                covered += 1
        rows[label] = dict(scenes=count, contacts=covered, max_error=largest)
    print(json.dumps(rows, indent=2))


if __name__ == "__main__":
    run()
