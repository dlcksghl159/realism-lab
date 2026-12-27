"""Encode linear diffuse fill, local reflection maps and a measured display lookup for WebGL."""

import os

os.environ.setdefault("OPENCV_IO_ENABLE_OPENEXR", "1")

import json
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from geometry import CACHE, read

SITE = CACHE / "bake"
SITE.mkdir(exist_ok=True, parents=True)


def transfer():
    n = 48

    def chart(name):
        a = cv2.imread(str(CACHE / f"color-{name}.png"), cv2.IMREAD_UNCHANGED)
        assert a.ndim == 3 and a.dtype == np.uint16
        return a[:, :, 2::-1] / 65535

    volume = chart("volume").reshape(n, n, n, 3)
    saved = np.rint(255 * volume).astype("u1")
    (SITE / "display.rgb").write_bytes(saved.tobytes())
    test = np.load(CACHE / "color-test.npy")
    coords = np.moveaxis(np.log2(test[:, :, ::-1] * 128 + 1) * (n - 1) / 16, -1, 0)
    approx = np.stack(
        [
            map_coordinates(saved[..., k].astype("f8"), coords, order=1, mode="nearest")
            for k in range(3)
        ],
        axis=-1,
    )
    ref = chart("test") * 255
    summary = {}
    for k, sl in (("independent", slice(0, 64)), ("correlated", slice(64, 128))):
        err = np.abs(approx[sl] - ref[sl])
        summary[k] = dict(
            mean=float(err.mean()),
            p95=float(np.quantile(err, 0.95)),
            peak=float(err.max()),
        )
    print("Display", summary)
    (CACHE / "color-scores.json").write_bytes(
        (json.dumps(summary, indent=1) + "\n").encode()
    )


def collect(mode, nx, ny, step):
    folder = CACHE / f"fill-{mode}-{nx}-{ny}-{step}"
    blocks = sorted(folder.glob("[0-9]*.npy"))
    data = []
    for i, path in enumerate(blocks):
        assert int(path.stem) == step * i
        values = np.load(path, allow_pickle=False).astype("f8")
        assert values.shape[1:] == (2, 3) and np.isfinite(values).all()
        data.append(values)
    return np.vstack(data).sum(1)


def encode(x):
    return np.uint8(np.rint(np.clip(np.log2(1 + 4 * np.maximum(x, 0)) / 5, 0, 1) * 255))


def lights():
    allplanes = read("contacts.json")
    atlas = np.zeros((allplanes["height"], allplanes["width"], 4), dtype="u1")
    values = {
        "planes": collect("planes", 32, 96, 49152),
        "contacts": collect("contacts", 48, 160, 32768),
    }
    vis = {k: np.load(CACHE / (k + "-vis.npy"), allow_pickle=False) for k in values}
    assert all(len(values[k]) == len(vis[k]) for k in vis)
    n = sum(map(len, values.values()))
    assert n == sum(p["w"] * p["h"] for p in allplanes["rects"])
    for p in allplanes["rects"]:
        x, y, w, h, start = (p[k] for k in ("x", "y", "w", "h", "offset"))
        key = "contacts" if p.get("draped") else "planes"
        field = values[key][start : start + w * h].reshape(h, w, 3)
        ambient = vis[key][start : start + w * h].reshape(h, w)
        ao = np.clip(
            np.rint(gaussian_filter(ambient, 0.73, mode="nearest") * 255), 0, 255
        ).astype("u1")
        field = gaussian_filter(field, (0.84, 0.84, 0), mode="nearest")
        atlas[y - 4 : y + h + 4, x - 4 : x + w + 4] = np.pad(
            np.dstack((encode(field), ao)), ((4, 4), (4, 4), (0, 0)), mode="edge"
        )
    Image.fromarray(atlas).save(SITE / "fill.png", optimize=True)
    v = collect("count", 112, 320, 32768)
    assert len(v) == 437590
    np.save(CACHE / "vertex-fill.npy", v.astype("f"))
    print(
        "Fill",
        n,
        len(v),
        int((encode(v) == 255).sum()),
        (SITE / "fill.png").stat().st_size,
    )


def panorama(label, width, cards=True):
    folder = SITE if cards else CACHE / "without-cards"
    folder.mkdir(parents=True, exist_ok=True)
    h = width // 2
    yp, xp = np.mgrid[0:h, 0:width]
    lat = (0.5 - (yp + 0.5) / h) * np.pi
    lon = ((xp + 0.5) / width - 0.5) * (2 * np.pi)
    rays = np.stack(
        (np.cos(lon) * np.cos(lat), np.sin(lat), np.sin(lon) * np.cos(lat)), axis=-1
    )
    indices = np.argmax(np.concatenate((rays, -rays), axis=2), axis=2)
    eq = np.empty((h, width, 3), dtype="f")
    for k in range(6):
        path = CACHE / ("cards" if cards else "panorama") / label / f"{k}.exr"
        data = json.loads(path.with_suffix(".json").read_bytes())
        frame = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
        assert (
            frame.shape == (data["side"], data["side"], 3) and np.isfinite(frame).all()
        )
        mask = indices == k
        q = rays[mask] @ np.array(data["axes"])
        assert np.all(q[:, 2] < 0)
        loc = (q[:, :2] / (-q[:, 2:]) * np.array([0.5, -0.5]) + 0.5) * data[
            "side"
        ] - 0.5
        for j in range(3):
            eq[mask, j] = map_coordinates(
                frame[:, :, j], loc[:, ::-1].T, order=1, mode="nearest"
            )
    assert cv2.imwrite(str(folder / f"{label}.hdr"), np.maximum(0, eq))
    encoded = cv2.imread(str(folder / f"{label}.hdr"), cv2.IMREAD_UNCHANGED)
    print(
        label,
        eq.shape,
        float(eq.min()),
        float(eq.max()),
        float(np.mean(np.abs(eq - encoded))),
    )
    # Diagnostic display only. The game reads scene-linear RGBE data.
    preview = np.uint8(
        np.rint(
            np.clip(np.maximum(eq, 0) / (np.maximum(eq, 0) + 1), 0, 1) ** 0.4545 * 255
        )
    )
    cv2.imwrite(
        str(CACHE / f"{label}-probe.jpg" if cards else folder / f"{label}-probe.jpg"),
        cv2.resize(preview, (768, 384), interpolation=cv2.INTER_AREA),
    )


def main():
    import argparse

    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--only", nargs="+", default=["transfer", "lights", "room", "alcove", "board"]
    )
    p.add_argument("--no-cards", action="store_true")
    a = p.parse_args()
    if "transfer" in a.only:
        transfer()
    if "lights" in a.only:
        lights()
    for key in ("room", "basin", "alcove", "board"):
        if key in a.only:
            panorama(key, 1024, not a.no_cards)


if __name__ == "__main__":
    main()
