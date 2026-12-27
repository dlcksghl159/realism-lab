"""Render an RGB calibration volume and a fresh validation strip through Blender's display path."""

from pathlib import Path
import sys
import numpy as np
import bpy

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / ".local" / "bar-play"
sys.path.insert(0, str(ROOT / "studies" / "cycles"))
from core import reset


def render(scene, rgb, name):
    height, width = rgb.shape[:2]
    im = bpy.data.images.new("Swatches", width, height, alpha=False, float_buffer=True)
    values = np.ones((height, width, 4), dtype="f")
    values[:, :, :3] = rgb
    im.pixels.foreach_set(values[::-1].copy().reshape(-1))
    im.update()
    im.save_render(str(CACHE / f"{name}.png"), scene=scene)
    bpy.data.images.remove(im)


def main():
    s = reset(64, 1, "CPU")
    s.view_settings.exposure = 0.0
    s.render.dither_intensity = 0.0
    s.render.image_settings.color_depth = "16"
    dim = 48
    step = (2 ** np.linspace(0, 16, dim) - 1) / 128
    b, g, r = np.meshgrid(step, step, step, indexing="ij")
    render(s, np.stack((r, g, b), axis=-1).reshape(-1, dim, 3), "color-volume")
    rng = np.random.default_rng(83714)
    rgb = (2 ** rng.uniform(0.0, 16.0, size=(64, 1024, 3)) - 1) / 128
    matte = (
        (2 ** rng.uniform(0.0, 12.0, size=(64, 1024, 1)) - 1)
        / 128
        * rng.uniform(0.18, 1.6, size=(64, 1024, 3))
    )
    strip = np.vstack((rgb, matte))
    np.save(CACHE / "color-test.npy", strip)
    render(s, strip, "color-test")
    print(
        "DISPLAY",
        s.view_settings.view_transform,
        s.view_settings.look,
        s.display_settings.display_device,
    )


if __name__ == "__main__":
    main()
