"""Project three resting garnishes for a local approximation of occluded tea."""

import numpy as np
import cv2
from PIL import Image
from light import SITE, read


def project():
    meta, parts = read()
    maps = []
    for name in ("yuja", "bloom", "mint"):
        top = np.zeros((768, 768), "u1")
        for kind, material, v, t in parts:
            if kind != name or material == "droplet":
                continue
            xyz = v[:, :3]
            cells = xyz[t]
            # Orthographic silhouette, including the few partially submerged edges.
            pixels = (cells[:, :, [0, 2]] / 96.0 + 0.5) * 768.0
            for polygon in np.rint(pixels).astype("i"):
                cv2.fillConvexPoly(top, polygon, 255)
        maps.append(cv2.resize(top, (384, 384), interpolation=cv2.INTER_AREA))
    Image.fromarray(np.stack(maps, axis=2)[::-1]).save(
        SITE / "herbs.png", optimize=True
    )


if __name__ == "__main__":
    project()
