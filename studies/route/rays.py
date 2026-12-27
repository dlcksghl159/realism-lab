"""Extend the camera comparison with 7 by 5 ray readouts for a frame inspector."""

from decode import WORK, build
import json
import numpy as np


def scan(data, rows, rate):
    room, door = build("static"), build("door")

    def cast(origins, directions, offset):
        args = np.ascontiguousarray(directions)
        return np.minimum(
            room[0].run(np.ascontiguousarray(origins), args, query="DISTANCE"),
            door[0].run(np.ascontiguousarray(origins - offset), args, query="DISTANCE"),
        )

    views = {}
    for shot in data["shots"]:
        if (shot["mode"], shot["aspect"], shot["path"], shot["rate"]) != (
            "pan",
            1.61,
            "jump",
            rate,
        ):
            continue
        name = shot["method"]
        a = shot["first"]
        view = rows[a : a + shot["count"]]
        eye, back, up, right = [view[:, i : i + 3] for i in (0, 3, 6, 9)]
        w, h, near, length, travel = view[:, 12:].T
        shutter = np.zeros_like(eye)
        shutter[:, 0], shutter[:, 1], shutter[:, 2] = 0.15, travel, 3.55
        x, y = np.meshgrid(
            np.linspace(-1, 1, 7, dtype="f"), np.linspace(1, -1, 5, dtype="f")
        )
        dirs = (
            (right * w[:, None])[:, None] * x.reshape(1, -1, 1)
            + (up * h[:, None])[:, None] * y.reshape(1, -1, 1)
            - (back * near[:, None])[:, None]
        ).reshape(-1, 3)
        dist = np.linalg.norm(dirs, axis=1)
        hits = cast(
            np.repeat(eye, 35, axis=0),
            dirs / dist[:, None],
            np.repeat(shutter, 35, axis=0),
        )
        near_hits = (hits < dist - 0.0001).reshape(-1, 35)
        blocked = cast(eye, -back, shutter) < length - 0.0001
        assert (blocked.sum(), near_hits.any(1).sum(), near_hits.sum()) == (
            shot["line"],
            shot["near"],
            shot["samples"],
        )
        views[name] = [
            dict(
                eye=xyz.tolist(),
                length=float(d),
                line=bool(flag),
                mask="".join("1" if k else "0" for k in mask),
            )
            for xyz, d, flag, mask in zip(eye, length, blocked, near_hits)
        ]
        print(
            rate,
            name,
            [
                (i, row["line"], row["mask"].count("1"))
                for i, row in enumerate(views[name])
                if "1" in row["mask"] or row["line"]
            ],
        )
    assert set(views) == {"authored", "covered"}
    return views


if __name__ == "__main__":
    data = json.loads((WORK / "challenge-checked.json").read_bytes())
    poses = np.fromfile(WORK / "challenge.f32", "<f4").reshape(-1, 17)
    samples = {rate: scan(data, poses, rate) for rate in (25, 55)}
    (WORK / "rays.json").write_bytes(
        (json.dumps(samples, separators=(",", ":")) + "\n").encode()
    )
