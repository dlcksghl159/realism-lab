#!/usr/bin/env python3
"""Local glTF 2.x triage. Reads only the named document, never its URI dependencies."""

from __future__ import annotations

import argparse
import json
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


def slots(mat):
    pbr = mat.get("pbrMetallicRoughness", {})
    for src, key, intent in (
        (pbr, "baseColorTexture", "color"),
        (mat, "emissiveTexture", "color"),
        (pbr, "metallicRoughnessTexture", "data"),
        (mat, "normalTexture", "data"),
        (mat, "occlusionTexture", "data"),
    ):
        if key in src:
            yield key, src[key], intent


def uv_index(slot):
    transform = slot.get("extensions", {}).get("KHR_texture_transform", {})
    return transform.get("texCoord", slot.get("texCoord", 0))


def inspect(doc: dict) -> dict:
    """Count mesh definitions once. Do not infer frame cost from authored triangles."""
    meshes = doc.get("meshes", [])
    materials = doc.get("materials", [])
    images = doc.get("images", [])
    textures = doc.get("textures", [])
    accessors = doc.get("accessors", [])
    signals = []
    roles = {}
    total = primitives = non_triangles = 0
    alpha_materials = sum(m.get("alphaMode", "OPAQUE") != "OPAQUE" for m in materials)

    def note(code, where, check):
        signals.append({"code": code, "where": where, "check": check})

    for mi, m in enumerate(materials):
        for key, binding, intent in slots(m):
            tex = at(textures, binding["index"])
            if "source" not in tex:
                continue
            image_id = tex["source"]
            at(images, image_id)
            roles.setdefault(image_id, set()).add(intent)
    for image_id, uses in sorted(roles.items()):
        if len(uses) > 1:
            note(
                "COLOR_AND_DATA",
                f"image {image_id}",
                "Check separate sRGB and linear sampling views. Reuse can be intentional.",
            )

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
    cli.add_argument("paths", type=Path, nargs="+", metavar="MODEL")
    args = cli.parse_args()
    failed = False
    reports = []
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
        ) as error:
            result = {"error": str(error)}
            failed = True
        reports.append({"model": path.name, **result})
    print(json.dumps(reports, indent=2))
    return 2 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
