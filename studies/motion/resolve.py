"""Controlled screen-space histories over decimated Cycles frames."""

from dataclasses import dataclass

import cv2
import numpy as np

from inputs import project
from layout import W, H, BETA, variants, methods

Y, X = np.indices((H, W), dtype=np.float32)


def reduce_source(frame):
    ref = frame.rgb.reshape(H, 3, W, 3, 3).mean(axis=(1, 3), dtype=np.float32)
    counts = (frame.labels == 2).reshape(H, 3, W, 3).sum(axis=(1, 3), dtype=np.int8)
    guard = (frame.labels == 3).reshape(H, 3, W, 3).any(axis=(1, 3))
    return ref, counts, guard


@dataclass
class History:
    colors: dict
    view: np.ndarray
    rotor: np.ndarray
    proj: np.ndarray
    depth: np.ndarray
    offset: tuple


def coords(now, old, phase):
    # Project the *same* world points into each camera. The rotating subset
    # additionally has to move back to its previous rigid pose.
    y, x = phase
    xyz = tuple(np.ascontiguousarray(a[y::3, x::3]) for a in now.xyz)
    rotating = now.labels[y::3, x::3] == 2
    u, v, _ = project(xyz, now.view, now.proj)

    def lookup(points):
        a, b, z = points
        # Subtract the current hit's position. The resolved history lives
        # at nominal pixel centers, independent of the sampled phase.
        rx = np.asarray(X + (a - u), np.float32)
        ry = np.asarray(Y + (b - v), np.float32)
        valid = (rx >= 0) & (rx <= W - 1) & (ry >= 0) & (ry <= H - 1)
        # Depth, in contrast, is a single sample on the old offset grid.
        y0, x0 = old.offset
        sx = np.floor(a - (x0 - 1) / 3 + 0.5).astype(np.int32)
        sy = np.floor(b - (y0 - 1) / 3 + 0.5).astype(np.int32)
        inside = (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H)
        reference = old.depth[sy.clip(0, H - 1), sx.clip(0, W - 1)]
        difference = np.where(inside, abs(reference - z) / z, np.inf)
        return rx, ry, valid, difference

    fixed = project(xyz, old.view, old.proj)
    camera = lookup(fixed)
    if np.array_equal(now.rotor, old.rotor):
        return {"camera": camera, "object": camera}
    back = old.view @ old.rotor @ np.linalg.inv(now.rotor)
    moved = project(xyz, back, old.proj)
    both = lookup(tuple(np.where(rotating, m, f) for m, f in zip(moved, fixed, strict=True)))
    return {"camera": camera, "object": both}


def blend(current, old, warp, low, high, limit, clamp):
    x, y, valid, relative = warp
    # OpenCV INTER_LINEAR uses a 1/32-pixel interpolation table.
    prev = cv2.remap(old, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    if clamp:
        np.clip(prev, low, high, out=prev)
    keep = valid if limit is None else (valid & (relative <= limit))
    filtered = cv2.addWeighted(current, 1.0 - BETA, prev, BETA, 0)
    np.copyto(filtered, current, where=(~keep)[:, :, None])
    return filtered


def update(case, frame, phase, old):
    y, x = phase
    rgb = frame.rgb[y::3, x::3].astype(np.float32)
    depth = frame.depth[y::3, x::3].copy()
    if old is None:
        colors = dict.fromkeys(methods(case), rgb)
    else:
        colors = {
            "current": rgb,
            "fixed": cv2.addWeighted(rgb, 1.0 - BETA, old.colors["fixed"], BETA, 0),
        }
        low = cv2.erode(rgb, None, borderType=cv2.BORDER_REPLICATE)
        high = cv2.dilate(rgb, None, borderType=cv2.BORDER_REPLICATE)
        for key, warp in coords(frame, old, phase).items():
            for suffix, limit, clamp in variants(case):
                label = key + suffix
                colors[label] = blend(rgb, old.colors[label], warp, low, high, limit, clamp)
        if case in ("still", "pan"):
            for suffix, _, _ in variants(case):
                if not np.array_equal(colors["camera" + suffix], colors["object" + suffix]):
                    raise ValueError("A stationary object acquired extra velocity")
        if case == "still" and not np.array_equal(colors["fixed"], colors["camera"]):
            raise ValueError("Static reprojection changed the unvalidated result")
    return History(colors, frame.view, frame.rotor, frame.proj, depth, phase)
