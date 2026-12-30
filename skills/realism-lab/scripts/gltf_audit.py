#!/usr/bin/env python3
"""Local glTF 2.x triage. Reads only the named document, never its URI dependencies."""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import struct
import sys
from urllib.parse import urlsplit

LIMIT = 48 * 1024 * 1024


def read_document(path: Path) -> dict:
    """For a binary glTF, read the JSON chunk and leave the geometry in the file."""
    with path.open("rb") as stream:
        if stream.read(4) == b"glTF":
            version, size, length, kind = struct.unpack("<III4s", stream.read(16))
            if version != 2 or size != path.stat().st_size or kind != b"JSON":
                raise ValueError("expected a complete GLB v2 with a first JSON chunk")
            if length > LIMIT or length + 20 > size or length % 4:
                raise ValueError("oversized or inconsistent GLB JSON chunk")
            body = stream.read(length)
        else:
            stream.seek(0)
            if path.stat().st_size > LIMIT:
                raise ValueError("JSON exceeds the 48 MiB inspection limit")
            body = stream.read()
    document = json.loads(body)
    if not isinstance(document, dict) or not str(
        document.get("asset", {}).get("version", "")
    ).startswith("2."):
        raise ValueError("expected glTF 2.x")
    return document


def at(seq, i):
    if type(i) is not int or i < 0 or i >= len(seq):
        raise ValueError(f"index {i!r} is outside an array of length {len(seq)}")
    return seq[i]


def is_jpeg(img):
    """A descriptor signal, never a file-level or visual verdict."""
    mime = img.get("mimeType")
    if mime:
        return mime.lower() == "image/jpeg"
    uri = img.get("uri", "")
    if uri.lower().startswith("data:"):
        return uri.lower().startswith("data:image/jpeg")
    return urlsplit(uri).path.lower().endswith((".jpg", ".jpeg"))


EXTENSION = "KHR_materials_anisotropy"
IMAGE_EXTENSIONS = ("KHR_texture_basisu", "EXT_texture_webp", "MSFT_texture_dds")


def gltf_widths(rx, ry, angle):
    """Map two constant GGX roughnesses and the x-axis angle in degrees to glTF."""
    if not (0 < rx <= 1 and 0 < ry <= 1 and math.isfinite(angle)):
        raise ValueError("Use roughness in (0, 1] and a finite angle in degrees")
    base, larger = sorted((rx, ry))
    strength = math.sqrt((larger**2 - base**2) / (1 - base**2)) if rx != ry else 0.0
    # Elongation in glTF names the broader axis. The lobe repeats after 180°.
    turn = ((angle % 180) + (90 if ry > rx else 0)) % 180 if rx != ry else 0.0
    return {
        "pbrMetallicRoughness": {"roughnessFactor": base},
        "extensions": {
            EXTENSION: {"anisotropyStrength": strength, "anisotropyRotation": math.radians(turn)}
        },
    }


def slots(mat):
    pbr = mat.get("pbrMetallicRoughness", {})
    for src, key, intent in (
        (pbr, "baseColorTexture", "color"),
        (mat, "emissiveTexture", "color"),
        (pbr, "metallicRoughnessTexture", "data"),
        (mat, "normalTexture", "data"),
        (mat, "occlusionTexture", "data"),
        (mat.get("extensions", {}).get(EXTENSION, {}), "anisotropyTexture", "data"),
    ):
        if key in src:
            yield key, src[key], intent


def uv_index(slot):
    transform = slot.get("extensions", {}).get("KHR_texture_transform", {})
    return transform.get("texCoord", slot.get("texCoord", 0))


def image_choices(texture, images):
    """Yield candidate image indices by source field, without guessing importer support."""
    if "source" in texture:
        at(images, texture["source"])
        yield "texture", texture["source"]
    extensions = texture.get("extensions", {})
    for name in IMAGE_EXTENSIONS:
        if name not in extensions:
            continue
        option = extensions[name]
        source = option.get("source") if isinstance(option, dict) else None
        # Keep the original core checks usable even with an unresolved alternate.
        yield name, source if type(source) is int and 0 <= source < len(images) else None


def inspect(doc: dict) -> dict:
    """Count mesh definitions once. Do not infer frame cost from authored triangles."""
    meshes = doc.get("meshes", [])
    materials = doc.get("materials", [])
    images = doc.get("images", [])
    textures = doc.get("textures", [])
    accessors = doc.get("accessors", [])
    signals = []
    roles = {}
    unresolved = set()
    total = primitives = non_triangles = 0
    alpha_materials = sum(m.get("alphaMode", "OPAQUE") != "OPAQUE" for m in materials)

    def note(code, where, check):
        signals.append({"code": code, "where": where, "check": check})

    for mi, m in enumerate(materials):
        ext = m.get("extensions", {})
        if EXTENSION in ext:
            d = ext[EXTENSION]
            where = f"material {mi}"
            if not isinstance(d, dict):
                raise ValueError(f"expected {EXTENSION} object in {where}")
            strength = d.get("anisotropyStrength", 0)
            angle = d.get("anisotropyRotation", 0)
            if (
                type(strength) not in (int, float)
                or not 0 <= strength <= 1
                or type(angle) not in (int, float)
                or not math.isfinite(angle)
            ):
                raise ValueError(f"invalid anisotropy parameters in {where}")
            if "anisotropyTexture" in d:
                if not strength:
                    note(
                        "ANISOTROPY_ZERO",
                        where,
                        "The blue channel is multiplied by zero. Check defaults and animation.",
                    )
                if "normalTexture" in m and uv_index(d["anisotropyTexture"]) != uv_index(
                    m["normalTexture"]
                ):
                    note(
                        "ANISOTROPY_UV",
                        where,
                        "Direction and normal textures use different UV sets. Verify the tangent frame.",
                    )
        for _, binding, intent in slots(m):
            index = binding["index"]
            texture = at(textures, index)
            for field, image_id in image_choices(texture, images):
                if image_id is None:
                    unresolved.add((index, field))
                    continue
                # Keep one example per role. Pooling different fields could
                # combine mutually exclusive choices into a spurious conflict.
                pair = roles.setdefault((image_id, field), {})
                pair.setdefault(intent, index)
    for index, field in sorted(unresolved):
        note(
            "ALTERNATE_SOURCE_UNRESOLVED",
            f"texture {index} via {field}.source",
            "Check the alternate image index and the source chosen by the importer.",
        )
    for (image_id, field), pair in sorted(roles.items()):
        if len(pair) < 2:
            continue
        where = f"image {image_id}"
        check = "Check separate sRGB and linear sampling views. Reuse can be intentional."
        if field != "texture" or any(
            name in textures[i].get("extensions", {})
            for i in pair.values()
            for name in IMAGE_EXTENSIONS
        ):
            where += f" via {field}.source"
            color, data = pair["color"], pair["data"]
            if color == data:
                check = f"Check both uses of texture {color} if it selects this image."
            else:
                check = f"Confirm this choice for color texture {color} and data texture {data}."
            check += " Verify sRGB and linear sampling."
            if field == "KHR_texture_basisu":
                check += " Check KTX2 transfer metadata against both roles."
        note("COLOR_AND_DATA", where, check)

    for i, mesh in enumerate(meshes):
        for j, p in enumerate(mesh["primitives"]):
            primitives += 1
            place = f"mesh {i} primitive {j}"
            attrs = p["attributes"]
            mode = p.get("mode", 4)
            source = p["indices"] if "indices" in p else attrs.get("POSITION")
            count = at(accessors, source)["count"] if source is not None else 0
            if type(count) is not int or count < 0:
                raise ValueError(f"invalid element count in {place}")
            if "POSITION" not in attrs:
                note(
                    "POSITION_UNRESOLVED",
                    place,
                    "Check compression and extensions before using element counts.",
                )
            if mode in (4, 5, 6):
                total += count // 3 if mode == 4 else max(0, count - 2)
                if "NORMAL" not in attrs:
                    note(
                        "NO_NORMAL",
                        place,
                        "Confirm flat face normals are intended; inspect under a raking light.",
                    )
            else:
                non_triangles += 1
            if "material" not in p:
                continue
            mat = at(materials, p["material"])
            if EXTENSION in mat.get("extensions", {}):
                frame = "NORMAL" in attrs and "TANGENT" in attrs
                if not frame and "normalTexture" not in mat:
                    note(
                        "ANISOTROPY_FRAME",
                        place,
                        "Check the decoded normal and tangent. No base normal texture for derivation.",
                    )
                if "TANGENT" in attrs and at(accessors, attrs["TANGENT"]).get("type") != "VEC4":
                    note(
                        "TANGENT_SIGN",
                        place,
                        "Expected VEC4 with a handedness sign. Check mirrored UV islands.",
                    )
            if "normalTexture" in mat and "TANGENT" not in attrs:
                note(
                    "GENERATE_TANGENTS",
                    place,
                    "Verify tangent generation on the normal UV set, including mirrored seams.",
                )
            for key, binding, _ in slots(mat):
                uv = f"TEXCOORD_{uv_index(binding)}"
                if uv not in attrs:
                    note(
                        "MISSING_UV",
                        place,
                        f"{key} refers to {uv}. Compare the decoded mesh and importer.",
                    )
            alpha = mat.get("alphaMode", "OPAQUE")
            if alpha not in ("MASK", "BLEND"):
                continue
            pbr = mat.get("pbrMetallicRoughness", {})
            binding = pbr.get("baseColorTexture")
            if not binding:
                continue
            texture = at(textures, binding["index"])
            if "source" not in texture or not is_jpeg(at(images, texture["source"])):
                continue
            # Some runtimes select alternative texture sources, and vertex alpha
            # or a uniform alpha factor can legitimately supply transparency.
            color = attrs.get("COLOR_0")
            vertex_alpha = color is not None and at(accessors, color).get("type") == "VEC4"
            factor = pbr.get("baseColorFactor", [1.0] * 4)[3]
            alternate = any(
                "source" in e for e in texture.get("extensions", {}).values() if isinstance(e, dict)
            )
            if not (vertex_alpha or factor != 1 or alternate):
                note(
                    "JPEG_ALPHA_PATH",
                    place,
                    f"{alpha} uses JPEG base color without an evident core alpha source. "
                    "Inspect the silhouette, external opacity map, shader and selected variant.",
                )

    return {
        "mesh_definitions": len(meshes),
        "primitive_definitions": primitives,
        "triangles_in_definitions": total,
        "non_triangle_primitives": non_triangles,
        "images": len(images),
        "materials": len(materials),
        "alpha_materials": alpha_materials,
        "skins": len(doc.get("skins", [])),
        "animations": len(doc.get("animations", [])),
        "required_extensions": sorted(doc.get("extensionsRequired", [])),
        "used_extensions": sorted(doc.get("extensionsUsed", [])),
        "signals": signals,
    }


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("paths", type=Path, nargs="*", metavar="MODEL")
    cli.add_argument(
        "--lobe",
        type=float,
        nargs=3,
        metavar=("RX", "RY", "X_DEG"),
        help="constant GGX roughnesses and x-axis angle, for an untextured width check",
    )
    args = cli.parse_args()
    if not args.paths and args.lobe is None:
        cli.error("Give a model path or --lobe RX RY X_DEG")
    failed = False
    reports = []
    if args.lobe is not None:
        try:
            reports.append({"widths_only": gltf_widths(*args.lobe)})
        except ValueError as error:
            cli.error(str(error))
    for path in args.paths:
        try:
            result = inspect(read_document(path))
        except (
            KeyError,
            TypeError,
            ValueError,
            IndexError,
            AttributeError,
            OSError,
            struct.error,
            RecursionError,
            OverflowError,
        ) as error:
            result = {"error": str(error)}
            failed = True
        reports.append({"model": path.name, **result})
    print(json.dumps(reports, indent=2))
    return 2 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
