"""Check a paired Cycles render and its geometry. Requires NumPy, OpenEXR and Pillow."""

from dataclasses import dataclass
import hashlib
import json
import math
from pathlib import Path

import numpy as np
import OpenEXR
from PIL import Image

from layout import H, W, FRAMES, RATE


@dataclass
class Source:
    rgb: np.ndarray
    xyz: np.ndarray
    labels: np.ndarray
    depth: np.ndarray
    view: np.ndarray
    rotor: np.ndarray
    proj: np.ndarray
    audit: dict


def transform(xyz, matrix):
    # XYZ is the current hit in world coordinates. A matrix maps it into a view.
    return tuple(xyz[0] * r[0] + xyz[1] * r[1] + xyz[2] * r[2] + r[3] for r in matrix[:3])


def project(xyz, matrix, proj):
    x, y, z = transform(xyz, matrix)
    d = -z
    u = (1 + x * (proj[0, 0] / d)) * (W / 2) - 0.5
    v = (1 - y * (proj[1, 1] / d)) * (H / 2) - 0.5
    return u, v, d


def matrix(meta, key):
    m = np.array(meta[key], dtype=np.float64)
    if m.shape != (4, 4) or not np.isfinite(m).all():
        raise ValueError("Invalid capture matrix")
    return m


def load_frame(folder, case, i):
    k = 0 if case == "still" else i
    base = Path(folder) / case / f"{k:03}"
    meta = json.loads(base.with_suffix(".json").read_bytes())
    expected = dict(
        case=case,
        frame=k,
        width=3 * W,
        height=3 * H,
        rate=RATE,
        seed=113,
        preview=False,
        transform="AgX",
        look="AgX - Medium High Contrast",
    )
    if (
        any(meta[key] != value for key, value in expected.items())
        or abs(meta["exposure"] + 0.42) > 1.0e-6
        or not math.isclose(meta["angle"], math.tau * k / FRAMES if case in ("both", "spin") else 0)
    ):
        raise ValueError(f"Unexpected capture metadata at {base.name}")
    rgb_file = base.with_suffix(".png")
    data_file = base.with_suffix(".exr")
    for p, key in ((rgb_file, "sha256"), (data_file, "exr_sha256")):
        if hashlib.sha256(p.read_bytes()).hexdigest() != meta[key]:
            raise ValueError(f"Capture hash mismatch {case}/{p.name}")
    with Image.open(rgb_file) as im:
        if im.mode != "RGB" or im.size != (3 * W, 3 * H):
            raise ValueError("Unexpected displayed image format")
        rgb = np.array(im)
    with OpenEXR.File(str(data_file), separate_channels=True) as infile:
        channels = infile.channels()

        def plane(name):
            a = channels["Fan." + name].pixels
            if a.dtype != np.float32 or a.shape != (3 * H, 3 * W) or not np.isfinite(a).all():
                raise ValueError("Unexpected EXR data")
            return a.copy()

        xyz = tuple(plane("Position." + k) for k in "XYZ")
        ids = plane("IndexOB.X")
        depth = plane("Depth.Z")
    labels = ids.astype(np.uint8)
    if not np.array_equal(ids, labels) or set(np.unique(labels)) != {1, 2, 3, 4}:
        raise ValueError("Unexpected part classes")
    cam = matrix(meta, "camera")
    rotor = matrix(meta, "rotor")
    proj = matrix(meta, "projection")
    if not np.allclose(proj[:2, :], np.diag([57 / 18, 57 / 18 * W / H, 0, 0])[:2, :], rtol=1.0e-6):
        raise ValueError("Unexpected projection")
    angle = meta["angle"]
    c, s = math.cos(angle), math.sin(angle)
    target = np.asarray([[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0.263], [0, 0, 0, 1]])
    if not np.allclose(target, rotor, atol=1.0e-6):
        raise ValueError("Unexpected rotor pose")
    view = np.linalg.inv(cam)
    u, v, d = project(xyz, view, proj)
    dx = float(np.max(abs((u + 0.5) * 3 - (np.arange(3 * W) + 0.5))))
    dy = float(np.max(abs((v + 0.5) * 3 - (np.arange(3 * H)[:, None] + 0.5))))
    dz = float(np.max(abs(depth - d)))
    if max(dx, dy) > 0.01 or dz > 1.0e-5 or depth.min() < 0.5 or depth.max() > 4:
        raise ValueError(f"Projection mismatch at {case}/{k}: {dx}, {dy}, {dz}")
    audit = dict(
        case=case,
        frame=k,
        samples=meta["samples"],
        png=meta["sha256"],
        geometry=meta["exr_sha256"],
        decoded=hashlib.sha256(rgb.tobytes()).hexdigest(),
        guard_hits=int((labels == 3).sum()),
        rotor_hits=int((labels == 2).sum()),
        max_x=round(dx, 8),
        max_y=round(dy, 8),
        max_z=round(dz, 10),
    )
    return Source(rgb, xyz, labels, depth, view, rotor, proj, audit)
