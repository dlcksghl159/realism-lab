"""Independently subtract a union of closed boxes from each decoded triangle bound."""

from pathlib import Path
import json
import argparse
from numba import njit
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / ".local" / "route"


@njit(cache=True)
def direct(tris, boxes):
    remaining = []
    for i in range(len(tris)):
        a = tris[i]
        found = False
        for b in boxes:
            if (
                b[0] <= a[0]
                and b[3] >= a[3]
                and b[1] <= a[1]
                and b[4] >= a[4]
                and b[2] <= a[2]
                and b[5] >= a[5]
            ):
                found = True
                break
        if not found:
            remaining.append(i)
    return remaining


def subtract(a, b):
    """Closed residual slabs. Keep shared edges. Discard only pieces contained in b."""
    if any(a[j] > b[3 + j] or a[j + 3] < b[j] for j in range(3)):
        yield a
        return
    middle = list(a)
    for j in range(3):
        if middle[j] < b[j]:
            rest = middle.copy()
            rest[j + 3] = b[j]
            yield rest
            middle[j] = b[j]
        if middle[j + 3] > b[j + 3]:
            rest = middle.copy()
            rest[j] = b[j + 3]
            yield rest
            middle[j + 3] = b[j + 3]


def covered(bounds, boxes):
    rem = direct(bounds, boxes)
    gaps = []
    for i in rem:
        a = bounds[i]
        selected = boxes[
            (boxes[:, 0] <= a[3])
            & (boxes[:, 1] <= a[4])
            & (boxes[:, 2] <= a[5])
            & (boxes[:, 3] >= a[0])
            & (boxes[:, 4] >= a[1])
            & (boxes[:, 5] >= a[2])
        ]
        pieces = [a.tolist()]
        for b in selected.tolist():
            pieces = [u for p in pieces for u in subtract(p, b)]
            if not pieces:
                break
        if pieces:
            gaps.append((i, pieces[0]))
    return len(rem), gaps


def triangles(name):
    u = np.fromfile(WORK / (name + ".f32"), "<f4").reshape(-1, 3, 3)
    assert np.isfinite(u).all()
    return np.column_stack([u.min(axis=1), u.max(axis=1)]).astype("d")


def audit(cell):
    author = json.loads((WORK / "boxes.json").read_bytes())
    raw = np.array([q["min"] + q["max"] for q in author], "d")
    assert raw.shape == (115, 6)
    if cell:
        supplement = json.loads((WORK / f"extra-{cell}.json").read_bytes())[
            "coordinates"
        ]
    else:
        source = (
            (ROOT / "web/route/envelope.js").read_text(encoding="utf8").splitlines()
        )
        supplement = [
            json.loads(line.strip().removesuffix(",")) for line in source[2:-1]
        ]
    extra = np.array(supplement, "d") / 10000
    boxes = np.vstack([raw, extra])
    assert np.isfinite(boxes).all() and (boxes[:, :3] <= boxes[:, 3:]).all()
    room = triangles("static")
    assert len(room) == 467280
    count = len(direct(room, raw))
    left, gaps = covered(room, boxes)
    shutter = triangles("door")
    assert len(shutter) == 848
    # Rounded out from the decoded shutter in local coordinates. The same
    # translation applies to the bounds and the mesh for every opening state.
    panel = np.array([[-1.0501, -0.0001, -0.0721, 1.0501, 2.3801, 0.0721]])
    missed = direct(shutter, panel)
    result = dict(
        static=len(room),
        shutter=len(shutter),
        authored=len(raw),
        extra=len(extra),
        outside_single=count,
        require_union=left,
        static_gaps=len(gaps),
        moving_gaps=len(missed),
    )
    print(result)
    assert not gaps and not missed, (gaps[:3], missed[:3])
    if not cell:
        (WORK / "proof.json").write_text(json.dumps(result), encoding="utf8")
    return result


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--cell", type=int, default=0)
    audit(p.parse_args().cell)
