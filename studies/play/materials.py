"""Core glTF PBR equivalents and optional procedural control points for the live shader."""

from maps import MAPS


def finish(name, record, textures, texture):
    d = record["defaults"]
    tint = d["Base Color"]
    metallic = d["Metallic"]
    rough = d["Roughness"]
    op = 1
    extra = dict(finish=name)
    if name in textures:
        pair = textures[name]
        tint = pair["tint"]
        metallic = pair["metal"]
        rough = pair["roughness"]
    elif record["ramps"]:
        lo, hi = record["ramps"][0]
        tint = [0.445 * a + 0.555 * b for a, b in zip(lo[1:], hi[1:])]
        extra.update(lo=lo[1:], hi=hi[1:], roughness=rough)
    if name == "Clear glass":
        op = 0.135
        rough = 0.085
    if name == "Umber":
        tint = [0.089, 0.023, 0.004]
        op = 0.885
    if name == "Old bottle":
        tint = [0.043, 0.092, 0.022]
        op = 0.749
    if name.endswith("_glass"):
        op = 0.32
    basic = dict(
        baseColorFactor=[*tint, op], metallicFactor=metallic, roughnessFactor=rough
    )
    result = dict(name=name, extras=extra, pbrMetallicRoughness=basic)
    extensions = {}
    if d["Coat Weight"] > 0.10:
        extensions["KHR_materials_clearcoat"] = dict(
            clearcoatFactor=d["Coat Weight"],
            clearcoatRoughnessFactor=d["Coat Roughness"],
        )
    if name == "Clear glass":
        extensions["KHR_materials_ior"] = dict(ior=1.47)
    if name in textures:
        for key in ("base", "normal", "rough"):
            if key not in pair:
                continue
            data = dict(index=texture(MAPS / pair[key]))
            if key == "base":
                basic["baseColorTexture"] = data
            if key == "normal":
                result["normalTexture"] = data
            if key == "rough":
                basic["metallicRoughnessTexture"] = data
    if d["Emission Strength"] > 0:
        strength = max(d["Emission Strength"], 1.0)
        result["emissiveFactor"] = [
            x * d["Emission Strength"] / strength for x in d["Emission Color"]
        ]
        if strength > 1:
            extensions["KHR_materials_emissive_strength"] = dict(
                emissiveStrength=strength
            )
    if op < 1:
        result["alphaMode"] = "BLEND"
    elif "_leaves" in name:
        result.update(alphaMode="MASK", alphaCutoff=0.48, doubleSided=True)
    else:
        result["doubleSided"] = True
    if extensions:
        result["extensions"] = extensions
    return result
