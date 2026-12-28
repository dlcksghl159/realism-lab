"""Preprocess tileable material channels with a periodic border for the browser."""

import cv2
import numpy as np

from kit import ART
from basin import photo, webp

TILES = [
    "concrete_moss",
    "cliff_side",
    "metal_plate",
    "rusty_metal_03",
    "weathered_brown_planks",
    "concrete",
    "rusty_painted_metal",
    "metal_plate_02",
    "metal_grate_rusty",
]
SIDE = 640
GUTTER = 16


def shrink(a):
    return cv2.resize(a, (SIDE, SIDE), interpolation=cv2.INTER_AREA)


def maps():
    tile = SIDE + 2 * GUTTER
    colors = np.zeros((tile * 3, tile * 3, 3), "f")
    relief = np.zeros_like(colors)
    for i, name in enumerate(TILES):
        linear = shrink(photo(name) ** 2.2)
        gradient = shrink(photo(name, "normal") * 2 - 1)
        channels = shrink(photo(name, "surface"))
        # Incoherent normals imply extra roughness at lower resolution.
        loss = np.maximum(0, 1 - np.linalg.norm(gradient, axis=2))
        rough = np.sqrt(np.clip(channels[:, :, 1] ** 2 + loss, 0.014, 0.94))
        pigment = (linear * (0.53 + 0.47 * channels[:, :, :1])) ** (1 / 2.2)
        packed = np.dstack([gradient[:, :, :2] * 0.5 + 0.5, rough])
        top = i // 3 * tile
        left = i % 3 * tile
        for sheet, block in [(colors, pigment), (relief, packed)]:
            sheet[top : top + tile, left : left + tile] = np.pad(
                block, ((GUTTER, GUTTER), (GUTTER, GUTTER), (0, 0)), mode="wrap"
            )
    webp(ART / "pigment.webp", colors, 92)
    # Keep the normal channels independent of lossy image chroma transforms.
    bgr = np.rint(np.clip(relief[:, :, ::-1], 0, 1) * 255).astype(np.uint8)
    assert cv2.imwrite(str(ART / "slopes.png"), bgr, [cv2.IMWRITE_PNG_COMPRESSION, 9])


if __name__ == "__main__":
    maps()
