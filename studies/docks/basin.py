"""Build a distant basin, sky-light transfer and a layered slope material."""

from argparse import ArgumentParser
from math import cos, radians, sin, tan
import subprocess

from numba import njit
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
import cv2

from kit import ART, ROOT, Studio, style, scurve
from glb import export
from ridge import FAR, NEAR, SHRINK, rings, terrain, xyz

AZIMUTH = radians(-82.0)
ALTITUDE = radians(19.16)
SUN = np.array(
    [sin(AZIMUTH) * cos(ALTITUDE), sin(ALTITUDE), -cos(AZIMUTH) * cos(ALTITUDE)]
)
ASSETS = ROOT / ".local/assets"
STEP_X = 6.81 * SHRINK
STEP_Z = 10.30 * SHRINK


def webp(path, texture, quality=90):
    height, width, channels = texture.shape
    assert channels == 3 and np.isfinite(texture).all()
    src = np.rint(np.clip(texture, 0, 1) * 255).astype(np.uint8)
    path.parent.mkdir(parents=True, exist_ok=True)
    args = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s:v",
        f"{width}x{height}",
        "-i",
        "pipe:0",
        "-frames:v",
        "1",
        "-codec:v",
        "libwebp",
        "-lossless",
        "0",
        "-quality",
        str(quality),
        "-compression_level",
        "5",
        "-y",
        str(path),
    ]
    subprocess.run(args, input=src.tobytes(), check=True)
    print(path.name, width, height, path.stat().st_size, flush=True)


def photo(name, role="base"):
    im = cv2.imread(str(ASSETS / (name + "_harbor") / (role + ".jpg")), 1)
    if im is None:
        raise FileNotFoundError(name)
    return im[:, :, ::-1].astype("f") / 255.0


def light_probe():
    # Log-compress the radiance and retain direction. The sky shader restores
    # highlights near the solar core separately from the diffuse sky.
    sky = cv2.imread(
        str(ASSETS / "qwantani_late_afternoon_puresky_harbor/sky.hdr"), -1
    )[:, :, ::-1]
    sy, sx = np.unravel_index(sky.sum(2).argmax(), sky.shape[:2])
    assert (sx, sy) == (2458, 806)
    filtered = cv2.resize(
        np.minimum(sky[:1136], 18.0), (3072, 852), interpolation=cv2.INTER_AREA
    )
    encoded = np.log2(1.0 + 8.0 * filtered) / np.log2(145.0)
    webp(ART / "late.webp", encoded, 97)


@njit
def trace_sun(heights, fall, shift):
    # Sweep west to east. Each neighbour carries the highest obstructing
    # elevation projected along the sun ray. A soft edge hides single-cell steps.
    height, width = heights.shape
    blocked = heights.copy()
    for i in range(1, width):
        for j in range(1, height):
            b = blocked[j, i - 1] * (1.0 - shift) + blocked[j - 1, i - 1] * shift
            blocked[j, i] = max(heights[j, i], b - fall)
    return blocked - heights


def shade(field, width=4096, height=768):
    h = (field - 367.059) * 0.45 - 1.10
    drop = STEP_X * tan(ALTITUDE) / abs(sin(AZIMUTH))
    drift = STEP_X * abs(SUN[2] / SUN[0]) / STEP_Z
    occlusion = trace_sun(h, drop, drift)
    field = h
    near = gaussian_filter(field, 3) - field
    mass = gaussian_filter(field, 17) - field
    cliffs = photo("cliff_side").mean(2)
    out = np.zeros((height, width, 3), "f")
    noise = np.random.default_rng(614).random((512, 512), dtype="f")
    for i in range(0, height, 96):
        cut = out[i : i + 96]
        u = (np.arange(width, dtype="f") + 0.5) / width
        a = u * np.pi * 2
        v = (np.arange(i, i + len(cut), dtype="f")[:, None] + 0.5) / height
        r = NEAR * SHRINK * (FAR / NEAR) ** v
        x, z = np.sin(a) * r, -np.cos(a) * r
        rows, cols = z / STEP_Z + 1575, x / STEP_X + 1881

        def sample(table, dx=0, dz=0):
            return map_coordinates(table, [rows + dz, cols + dx], order=1)

        y = sample(h)

        def random(freq, seed=0.0):
            return (
                map_coordinates(
                    noise,
                    [(z + y * 0.48) * freq + seed, x * freq + 13 * seed],
                    order=1,
                    mode="grid-wrap",
                )
                - 0.5
            )

        fine = random(0.65)
        small = random(0.17)
        medium = random(0.045)
        large = random(0.009)
        broken = fine + 0.65 * small + 0.55 * medium
        gx = (sample(h, 1) - sample(h, -1)) / (2 * STEP_X)
        gz = (sample(h, 0, 1) - sample(h, 0, -1)) / (2 * STEP_Z)
        ny = 1.0 / np.sqrt(1.0 + gx * gx + gz * gz)
        nz = -gz * ny
        nx = -gx * ny
        diffuse = np.maximum(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2] + 0.18 * broken)
        vis = 1.0 - scurve(sample(occlusion) / 6.0)
        cavity = sample(near) * 0.19 + sample(mass) * 0.036
        ao = np.clip(0.84 - 0.21 * cavity + 0.17 * broken, 0.26, 1)
        strata = map_coordinates(
            cliffs,
            [(y + z * 0.06 + x * 0.1) * 18, (x - z * 0.67) * 16],
            order=1,
            mode="grid-wrap",
        )
        forest = scurve((388 - y + medium * 98 + large * 82) / 109) * scurve(
            (ny - 0.43 + small * 0.15) / 0.27
        )
        ice = scurve(
            (y - 402 + 40 * large + 85 * medium + 29 * fine - nz * 36 + 29 * cavity)
            / 119
        )
        ice *= scurve((ny - 0.47 + 0.27 * broken) / 0.26)
        # Use freshly sampled rock values to vary warmth and relief at long range.
        granite = (0.058 + 0.33 * strata + 0.019 * broken)[..., None] * np.array(
            [1.0, 0.948, 0.86], "f"
        )
        green = (0.057 + 0.046 * broken + 0.026 * large)[..., None] * np.array(
            [0.53, 1.0, 0.84], "f"
        )
        shore = 1.0 - scurve((y + 1.0) / 15.0)
        forest *= 1.0 - 0.82 * shore
        albedo = granite + (green - granite) * forest[..., None]
        albedo += (np.array([0.925, 0.951, 1.0], "f") - albedo) * ice[..., None]
        sky = (ao * (0.44 + 0.52 * ny))[..., None] * np.array([0.32, 0.496, 0.74], "f")
        sun = (diffuse * vis * ao)[..., None] * np.array([2.18, 1.62, 1.04], "f")
        lit = albedo * (sun + sky)
        # The high slopes see a thinner layer of mist. This is baked into the
        # far colour only. The low floating docks use their own near-distance fog.
        altitude = np.maximum(0, y)
        haze = 1.0 - np.exp(-0.00125 * r / (1.0 + altitude * 0.0019))
        forward = np.maximum(0.0, np.cos(a - AZIMUTH))[None, :] ** 8
        mist = np.array([0.315, 0.472, 0.625], "f") + forward[..., None] * np.array(
            [0.47, 0.357, 0.189], "f"
        )
        linear = lit * (1.0 - haze[..., None]) + mist * haze[..., None]
        cut[:] = np.maximum(0, linear) ** (1 / 2.2)
    webp(ART / "crags.webp", out, 94)


def basin(field, method="crest", dest=ART):
    d, h, t = rings(field, method)
    p = xyz((d, h, t))
    u, v = np.broadcast_arrays(
        t / (2 * np.pi), np.log(d / (NEAR * SHRINK)) / np.log(FAR / NEAR)
    )
    uv = np.stack([u, v], axis=2)
    p = np.concatenate((p, p[:, :1]), axis=1)
    uv = np.concatenate((uv, uv[:, :1] + np.array([1, 0])), axis=1)
    g = Studio("Basin")
    g.grid(p, style("7c8888"), wrap=True, uv=uv)
    return export(g, 0, dest)


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--only", choices=["sky", "hills", "light"])
    args = p.parse_args()
    if args.only in (None, "sky"):
        light_probe()
    if args.only in (None, "hills"):
        basin(terrain())
    if args.only in (None, "light"):
        shade(terrain())
