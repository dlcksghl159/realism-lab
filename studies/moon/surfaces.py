"""Bake the evening workshop and four small, repeating response maps.

Only four locked CC0 sources. All tool marks and additional lights are procedural.
"""

import argparse
from hashlib import sha256
import json
import cv2
import numpy as np
from PIL import Image

from vault import ROOT, BAKE, WORK

LOCK = json.loads((ROOT / "studies/assets.lock.json").read_text(encoding="utf8"))
RNG = np.random.default_rng(3141592)
TAU = 2 * np.pi


def read(group, name, file):
    spec = LOCK[group][name]
    assert spec["license"] == "CC0-1.0"
    info = next(f for f in spec["files"] if f["path"] == file)
    path = ROOT / ".local/assets" / name / file
    assert info["sha256"] == sha256(path.read_bytes()).hexdigest()
    return np.ascontiguousarray(cv2.imread(str(path), -1 if file.endswith(".hdr") else 1)[:, :, ::-1])


def save(key, data, quality=95, lossless=False):
    a = np.uint8(np.rint(np.clip(data, 0, 1) * 255))
    pic = Image.fromarray(a)
    path = BAKE / (key + ".webp")
    pic.save(path, quality=quality, lossless=lossless, method=6 if lossless else 4)
    print(key, pic.size, path.stat().st_size, flush=True)


def resize(a, n):
    return cv2.resize(a, (n, n), interpolation=cv2.INTER_AREA).astype("f") / 255


def surfaces():
    # x,y tangent slopes and microsurface roughness. Intensity is in the shader.
    for key, group, name, n, rg in [
        ("grain", "desk", "wood_table_worn", 1024, 3.2),
        ("hide", "filter", "leather_white", 768, 5.4),
    ]:
        slopes = resize(read(group, name, "normal.jpg"), n)[:, :, :2]
        rough = resize(read(group, name, "rough.jpg"), n)[:, :, 0]
        slopes -= slopes.mean(axis=(0, 1))
        tex = np.dstack([0.5 + slopes * rg, (rough - rough.mean()) * (rg * 0.75) + 0.5])
        save(key, tex, quality=88)
    walnut = resize(read("bar", "american_walnut_veneer", "base.jpg"), 1536)
    veneer = resize(read("bar", "american_walnut_veneer", "rough.jpg"), 1536)[:, :, 0]
    worn = resize(read("desk", "wood_table_worn", "base.jpg"), 1536)
    # Keep directional fibres and the wider wear pattern independent on the GPU.
    save(
        "walnut",
        np.dstack(
            [
                (walnut[:, :, 1] - 0.43) * 3.8 + 0.5,
                (veneer - 0.56) * 2.1 + 0.5,
                (worn[:, :, 0] - 0.325) * 2.3 + 0.5,
            ]
        ),
        quality=89,
    )


def resample(field, n):
    x = np.arange(n, dtype="f") / n
    a, b = np.meshgrid(x * field.shape[1], x * field.shape[0])
    return cv2.remap(field, a, b, cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)


def patina():
    n = 1024

    def field(u, v=None):
        return resample(RNG.standard_normal((v or u, u), dtype="f"), n)

    # Round off scores by rasterizing short arcs with a soft halo and a sharp core.
    scars = np.zeros((n, n), "B")
    for i in range(1100):
        x, z = RNG.uniform(0, n, 2)
        span = RNG.uniform(5, 90) if i > 70 else RNG.uniform(60, 300)
        theta = RNG.uniform(0, TAU)
        a = np.linspace(-0.5, 0.5, 9)
        u = span * a
        v = RNG.normal() * 0.28 * span * a * a
        pts = np.rint(
            np.stack(
                [x + u * np.cos(theta) - v * np.sin(theta), z + u * np.sin(theta) + v * np.cos(theta)],
                -1,
            )
        ).astype("i")
        shade = int(RNG.uniform(40, 224))
        for dx in [-n, 0, n]:
            for dz in [-n, 0, n]:
                cv2.polylines(scars, [pts + np.array([dx, dz], "i")], False, shade, 1, cv2.LINE_AA)
    c = scars.astype("f") / 255
    broad = (
        field(6) * 0.52 + field(22) * 0.32 + field(91) * 0.22 + field(240) * 0.17 + field(680) * 0.12
    )
    cut = field(9, n) * 0.43 + field(33, n) * 0.29 + field(3, n) * 0.32 + field(460, n) * 0.16
    pits = np.clip(field(794) * 0.6 + field(48) * 0.55 - 1.35, 0, 1)
    save(
        "patina",
        np.dstack([0.49 + 0.216 * broad + 0.38 * c, 0.5 + 0.235 * cut, c + pits * 0.67]),
        quality=90,
    )


def spherical(w, h):
    phi = (np.arange(w, dtype="f") + 0.5) / w * TAU - np.pi
    elev = (0.5 - (np.arange(h, dtype="f") + 0.5) / h) * np.pi
    phi, elev = np.meshgrid(phi, elev)
    return np.stack([np.sin(phi) * np.cos(elev), np.sin(elev), -np.cos(phi) * np.cos(elev)], -1)


def studio():
    hdr = read("desk", "artist_workshop", "sky.hdr")
    h, w = hdr.shape[:2]
    R = spherical(w, h)
    # The two tall panes sit behind the bench and to the right. Lower the horizon
    # in the source panorama to lift them toward the face of the beetle.
    shift = np.stack([R[:, :, 0], R[:, :, 1] - 0.37, R[:, :, 2]], -1)
    shift /= np.linalg.norm(shift, axis=2, keepdims=True)
    daylight = sample(hdr, shift)
    sky = np.array([0.32, 0.64, 1.0], dtype="f")
    room = np.array([0.58, 0.38, 0.22], dtype="f")
    light = daylight * (0.235 * sky + 0.16 * room)
    light += np.maximum(daylight - 0.9, 0) * 0.37 * sky

    def strip(p, extent, intensity):
        forward = np.array(p, "f")
        forward /= np.linalg.norm(forward)
        right = np.cross(forward, [0.0, 1.0, 0.0]).astype("f")
        right /= np.linalg.norm(right)
        up = np.cross(right, forward)
        d = R @ forward
        a = np.abs(R @ right) / extent[0]
        b = np.abs(R @ up) / extent[1]
        amount = np.clip((d - np.maximum(a, b)) * 48, 0, 1)
        light[:] += amount[:, :, None] * np.array(intensity, "f")

    strip([-0.62, 1, 0.28], [0.52, 0.185], [8.6, 5.65, 3.4])
    strip([-0.74, 0.4, -0.37], [0.075, 0.51], [8.5, 4.94, 1.98])
    strip([0.18, 0.46, 0.92], [0.52, 0.038], [2.3, 3.2, 3.9])
    strip([0.48, 0.56, -0.85], [0.54, 0.034], [4.0, 8.0, 12.0])
    return np.ascontiguousarray(light, dtype="f")


def sample(hdr, dirs):
    h, w = hdr.shape[:2]
    u = np.arctan2(dirs[:, :, 0], -dirs[:, :, 2]) / TAU + 0.5
    v = np.arccos(np.clip(dirs[:, :, 1], -1, 1)) / np.pi
    return cv2.remap(
        hdr, u * w - 0.5, np.clip(v * h - 0.5, 0, h - 1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP
    )


def prefilter(light):
    # GGX half vectors with view=normal. Store seven GGX levels in one padded strip.
    # This approximation does not handle anisotropy or visibility.
    result = np.zeros((1064, 1032, 3), dtype="f")
    start = 4
    for i in range(7):
        w = 1024 >> i
        h = w // 2
        if not i:
            band = cv2.resize(light, (w, h), interpolation=cv2.INTER_AREA)
        else:
            n = spherical(w, h)
            phi = (np.arange(w, dtype="f") + 0.5) / w * TAU - np.pi
            u = np.stack([np.cos(phi), np.zeros_like(phi), np.sin(phi)], -1)
            v = np.cross(n, u)
            rough = i * 0.15
            band = np.zeros_like(n)
            weight = 0
            count = [0, 112, 192, 448, 640, 1024, 1536][i]
            small = cv2.resize(light, (w * 2, h * 2), interpolation=cv2.INTER_AREA)
            for j in range(count):
                a = j * np.pi * (3 - np.sqrt(5))
                q = (j + 0.5) / count
                cos2 = (1.0 - q) / (1.0 + (rough**4 - 1.0) * q)
                c = 2 * cos2 - 1
                if c <= 0:
                    break
                s = np.sqrt(max(0, 1 - c * c))
                ray = n * c + (u * np.cos(a) + v * np.sin(a)) * s
                band += c * sample(small, ray)
                weight += c
            band /= weight
        wrap = np.pad(
            np.pad(band, ((0, 0), (2, 2), (0, 0)), mode="wrap"), ((2, 2), (0, 0), (0, 0)), mode="edge"
        )
        result[start - 2 : start + h + 2, 2 : w + 6] = wrap
        start += h + 6
    save("light", np.log2(np.clip(result * 4 + 1, 1, 256)) / 8, quality=98)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--only", choices=["wood", "studio", "marks"])
    opt = a.parse_args()
    cv2.setNumThreads(1)
    BAKE.mkdir(exist_ok=True, parents=True)
    if opt.only in (None, "wood"):
        surfaces()
    if opt.only in (None, "marks"):
        patina()
    if opt.only in (None, "studio"):
        prefilter(studio())
