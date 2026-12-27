"""Exploratory diagnostic for depth rejection on a stationary wire guard."""

from collections import defaultdict
import json
import sys

import cv2

from layout import W, H, WARM, FRAMES, STARTS, SOURCES, RUN, ROOT, phases
from resolve import reduce_source, update, coords
from inputs import load_frame

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from temporal import fields, sums, report


def diagnose():
    image = load_frame(SOURCES, "still", 0)
    ref, _, _ = reduce_source(image)
    coverage = (image.labels == 3).reshape(H, 3, W, 3).sum(axis=(1, 3))
    regions = {
        "no_guard": coverage == 0,
        "mixed_guard": (coverage > 0) & (coverage < 9),
        "only_guard": coverage == 9,
    }
    groups = defaultdict(list)
    counts = defaultdict(int)
    # The input never moves, so the same nine transitions repeat. Inspect
    # the acceptance decisions once per phase, then collect full color errors.
    old = None
    for i in range(10):
        phase = phases(i, 0)
        if i:
            rx, ry, valid, relative = coords(image, old, phase)["camera"]
            reject = (~valid) | (relative > 0.005)
            for name, mask in regions.items():
                counts[name] += int((mask & reject).sum())
        old = update("still", image, phase, old)
    for start in STARTS:
        old = None
        residual = {}
        for i in range(FRAMES):
            old = update("still", image, phases(i, start), old)
            if i < WARM - 1:
                continue
            for method in ("current", "camera", "camera_z", "camera_both"):
                e, x, y = fields(ref, old.colors[method], residual.get(method))
                residual[method] = e
                if i >= WARM:
                    for name, mask in regions.items():
                        groups[name, method].append((i, *sums(x, y, mask)))
    results = {}
    for name, mask in regions.items():
        n = int(mask.sum())
        entry = results[name] = dict(
            pixels=n, rejected_in_cycle=counts[name], fraction=round(counts[name] / (9 * n), 8)
        )
        for (key, method), data in groups.items():
            if key == name:
                entry[method] = {k: round(v, 8) for k, v in report(data).items() if k != "pixels"}
    return results


if __name__ == "__main__":
    cv2.setNumThreads(1)
    result = diagnose()
    RUN.mkdir(exist_ok=True, parents=True)
    (RUN / "static_check.json").write_bytes((json.dumps(result, indent=2) + "\n").encode())
    for name, data in result.items():
        print(name, data["pixels"], data["fraction"], data["camera"], data["camera_z"])
