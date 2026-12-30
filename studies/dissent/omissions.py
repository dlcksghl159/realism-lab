"""Check the installed loop tool against direct deletion and shared time."""

from itertools import product
from math import lcm
from pathlib import Path
import sys

sys.dont_write_bytecode = True
sys.path.insert(
    0, str(Path(__file__).resolve().parents[2] / "skills" / "realism-lab" / "scripts")
)
import cue_window  # noqa: E402
from runs import require  # noqa: E402
import view  # noqa: E402


def direct(a, b, frames):
    def differences(i, j):
        result = []
        for t in frames:
            left, right = a[(t + i) % len(a)], b[(t + j) % len(b)]
            if left != right and "?" not in (left, right):
                result.append(t)
        return result

    pairs = set()
    smallest = len(frames) + 1
    for i in range(len(a)):
        for j in range(len(b)):
            differences_at = differences(i, j)
            smallest = min(smallest, len(differences_at))
            if not differences_at:
                pairs.add((i, j))
    left = len({i for i, j in pairs})
    right = len({j for i, j in pairs})
    shared = sum(not differences(t, t) for t in range(lcm(len(a), len(b))))
    return len(pairs), left, right, shared, smallest


def verify():
    loops = ["".join(p) for n in (1, 2, 3) for p in product("01?", repeat=n)]
    windows = [((1, 4), (6, 7)), ((0, 2), (2, 4)), ((3, 4),)]
    count = 0
    for a, b, mask in product(loops, loops, windows):
        slots = [t for start, end in mask for t in range(start, end)]
        baseline = direct(a, b, slots)
        result = cue_window.compare(a, b, mask)
        require(
            tuple(
                result[k]
                for k in ("pairs", "unresolved_a", "unresolved_b", "synced", "minimum")
            )
            == baseline,
            "Lost baseline",
        )
        changed = {row["frame"]: row for row in result["losses"]}
        for omitted in slots:
            fresh = direct(a, b, [t for t in slots if t != omitted])
            delta = tuple(y - x for x, y in zip(baseline[:4], fresh[:4], strict=True))
            if not any(delta):
                require(omitted not in changed, "Invented effect")
            else:
                row = changed[omitted]
                require(
                    delta
                    == tuple(
                        row[k]
                        for k in ("added_pairs", "added_a", "added_b", "added_synced")
                    ),
                    "Wrong lost starts",
                )
        count += 1
    for depth in (None, 4, 8, 16):
        for layout in view.VIEWS.values():
            mask = view.expose(layout, depth)
            r = cue_window.compare(view.A, view.B, mask, view.HOLD)
            v = view.measure(
                view.repeat(view.A, view.HOLD), view.repeat(view.B, view.HOLD), mask
            )
            require(
                (r["unresolved_a"], r["unresolved_b"], r["synced"])
                == (v.left, v.right, v.locked),
                "Camera mask",
            )
    losses = cue_window.compare(view.A, view.B, ((0, 36), (43, 79)), view.HOLD)[
        "losses"
    ]
    require(
        [(d["frame"], d["added_pairs"]) for d in losses]
        == [(0, 2), (24, 1), (54, 1), (78, 2)],
        "Four vulnerable frames",
    )
    require(losses[-1]["added_synced"] == 1, "One missing shared clock")
    for a, b, c, h in (
        ("", "0", [(0, 1)], 1),
        ("0", "x", [(0, 1)], 1),
        ("1", "0", [], 1),
        ("1", "0", [(2, 6), (5, 7)], 2),
        ("1", "0", [(0, 1)], 0),
        ("1", "0", [(-1, 0)], 1),
    ):
        try:
            cue_window.compare(a, b, c, h)
        except ValueError:
            continue
        raise RuntimeError("Invalid cue sequence accepted")
    return count


if __name__ == "__main__":
    print(verify(), "short loop and mask cases, 16 camera layouts, four fragile frames")
