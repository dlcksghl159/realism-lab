"""Repack the credited bar inputs for the mobile and desktop model. No network access."""

import json
import numpy as np
from PIL import Image
from geometry import CACHE, ROOT, read

ASSETS = ROOT / ".local" / "assets"
MAPS = CACHE / "maps"
BOARDS = {
    "kitchen_wood": (1536, 0.635, [0.76, 0.561, 0.384], 0.416, 0.46),
    "american_walnut_veneer": (768, 0.362, [0.64, 0.418, 0.232], 0.314, 0.434),
    "grey_plaster_02": (512, 1.21, [0.73, 0.703, 0.63], 0.794, 0.74),
}
SCANS = {
    "croissant": 1024,
    "metal_jug": 512,
    "lemon": 512,
    "vintage_electric_kettle": 512,
    "wooden_bowl_02": 384,
    "potted_plant_01": 320,
    "potted_plant_02": 512,
    "potted_plant_04": 512,
}


def pixels(path, size, mode="RGB"):
    with Image.open(path) as im:
        im.draft(mode, (size * 2, size * 2))
        return (
            np.asarray(
                im.convert(mode).resize((size, size), Image.Resampling.LANCZOS)
            ).astype("f")
            / 255
        )


def image(values):
    return Image.fromarray(np.uint8(np.clip(np.rint(np.asarray(values) * 255), 0, 255)))


def save(name, data, quality=90):
    f = MAPS / name
    if f.suffix == ".jpg":
        image(data).save(f, quality=quality, subsampling=0, optimize=True)
    else:
        image(data).save(f, optimize=True)
    return f.name


def boards():
    allmaps = {}
    for key, (size, length, tint, r, k) in BOARDS.items():
        d = ASSETS / key
        rgb = pixels(d / "base.jpg", size)
        rough = 0.74 * r + 0.26 * pixels(d / "rough.jpg", size, "L")
        height = pixels(d / "height.jpg", size, "L")

        def grad(axis):
            return (np.roll(height, -1, axis) - np.roll(height, 1, axis)) * (
                0.00037 * k * size / length * 0.5
            )

        normal = np.stack((-grad(1), grad(0), np.ones_like(height)), axis=-1)
        normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
        rough = np.stack([rough] * 3, axis=-1)
        allmaps[key] = dict(
            base=save(key + ".jpg", rgb, 89),
            rough=save(key + "-rough.jpg", rough, 82),
            normal=save(key + "-normal.jpg", normal * 0.5 + 0.5, 87),
            tint=tint,
            metal=0,
            roughness=1,
        )
    return allmaps


def scans():
    allmaps = {}
    for key, size in SCANS.items():
        folder = ASSETS / key
        gltf = json.loads((folder / "model.gltf").read_bytes())

        def path(r):
            src = gltf["textures"][r["index"]]["source"]
            p = (folder / gltf["images"][src]["uri"]).resolve()
            assert p.is_relative_to(folder.resolve())
            return p

        for mat in gltf["materials"]:
            title = mat["name"]
            p = mat["pbrMetallicRoughness"]
            rgb = pixels(path(p["baseColorTexture"]), size)
            if mat.get("alphaMode") == "MASK":
                alpha = pixels(folder / "alpha.png", size, "L")
                # Keep fractional coverage in alpha, with color under the silhouette.
                assert 0.01 < (alpha >= 0.5).mean() < 0.99
                base = save(title + ".png", np.dstack([rgb, alpha]))
            else:
                base = save(title + ".jpg", rgb, 90)
            maps = dict(
                base=base,
                tint=p.get("baseColorFactor", [1, 1, 1])[:3],
                metal=p.get("metallicFactor", 1),
                roughness=p.get("roughnessFactor", 1),
            )
            if key in (
                "croissant",
                "lemon",
                "metal_jug",
                "wooden_bowl_02",
                "vintage_electric_kettle",
            ):
                n = 768 if key == "croissant" else min(size, 384)
                maps["rough"] = save(
                    title + "-rough.jpg",
                    pixels(path(p["metallicRoughnessTexture"]), n),
                    85,
                )
                normals = pixels(path(mat["normalTexture"]), n) * 2 - 1
                normals /= np.maximum(
                    np.linalg.norm(normals, axis=2, keepdims=True), 0.0001
                )
                maps["normal"] = save(title + "-normal.jpg", normals * 0.5 + 0.5, 88)
            else:
                rough = pixels(path(p["metallicRoughnessTexture"]), 128)[:, :, 1]
                maps["roughness"] = float(np.clip(np.median(rough), 0.36, 0.76))
            allmaps[title] = maps
    allmaps["lemon.001"] = allmaps["lemon"]
    return allmaps


def coffee():
    materials = read("materials.json")
    allmaps = {}
    for k, d in (
        ("Flat white", CACHE / "milk.npy"),
        ("Crema", ROOT / ".local" / "illumination" / "foam" / "dye-0240.npy"),
    ):
        assert d.is_file(), d
        field = np.load(d, allow_pickle=False)[::-1].astype(float)
        if k == "Crema":
            field /= 65535.0
        assert field.min() >= 0 and field.max() <= 1.0
        ramp = np.array(materials[k]["ramps"][0])
        linear = np.stack(
            [np.interp(field, ramp[:, 0], col) for col in ramp[:, 1:].T], axis=-1
        )
        rgb = np.where(
            linear > 0.0031308, 1.055 * linear ** (1 / 2.4) - 0.055, linear * 12.92
        )
        allmaps[k] = dict(
            base=save(("flat" if k == "Flat white" else "crema") + ".jpg", rgb, 93),
            tint=[1.0, 1.0, 1.0],
            metal=0,
            roughness=0.287,
        )
    return allmaps


def main():
    MAPS.mkdir(exist_ok=True, parents=True)
    maps = {**boards(), **scans(), **coffee()}
    data = read("materials.json")
    assert set(maps) <= set(data)
    (CACHE / "textures.json").write_bytes(
        (json.dumps(maps, indent=1, allow_nan=False) + "\n").encode("utf8")
    )
    files = {v[k] for v in maps.values() for k in ("normal", "rough", "base") if k in v}
    print(len(maps), len(files), sum((MAPS / f).stat().st_size for f in files))


if __name__ == "__main__":
    main()
