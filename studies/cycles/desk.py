"""A small tabletop. SI units. The camera body is approximately 147 mm wide."""

from core import matte, box, area, camera, model, plane, rad, scalar, shaders, sky, surface


def build(mode):
    sky("artist_workshop", 0.62, rad(207))
    plane(
        "Desk",
        (0, 0, 0),
        1.65,
        surface("wood_table_worn", 0.66, scale=3.0, shift=(0.13, 0.1)),
        rad(-11),
    )
    subject = model("Camera_01", (0, 0, -0.00023), rotation=(0, 0, rad(-18)))
    for bs in shaders(subject):
        if not bs.inputs["Base Color"].is_linked:
            continue
        if mode == "srgb-data":
            # Intentionally mis-decode the packed data, a common import error.
            for node in bs.id_data.nodes:
                if node.type == "TEX_IMAGE" and "_arm_" in node.image.filepath.lower():
                    node.image.colorspace_settings.name = "sRGB"
        if mode in ("flat", "no-metal"):
            scalar(bs, "Metallic", 0.0)
        if mode in ("flat", "no-rough"):
            scalar(bs, "Roughness", 0.5)
        if mode in ("flat", "no-normal"):
            scalar(bs, "Normal", None)
    model("vintage_pocket_watch", (0.101, -0.056, 0.0069), rotation=(rad(-90), 0, rad(-32)))
    model("round_spectacles", (0.092, 0.076, 0.0232), rotation=(0, 0, rad(-24)))
    model("book_encyclopedia_set_01", (-0.37, 0.343, 0), rotation=(0, 0, rad(-9)))
    camera((0.115, -0.328, 0.162), (0, -0.029, 0.038), 52, 8, (-0.009, -0.050, 0.045))
    area("Window", (-0.24, -0.065, 0.31), (0, 0, 0.03), 0.095, 4.0, (1.0, 0.83, 0.63), 0.21)
    area("Skylight", (0.24, 0.09, 0.21), (0, 0, 0.03), 0.23, 3.9, (0.43, 0.66, 1.0), 0.12)
    area("Rim", (-0.08, 0.24, 0.12), (0, 0, 0.05), 0.06, 2.1, (1.0, 0.57, 0.21), 0.25)
    area("Edge", (0.27, -0.24, 0.095), (0, 0, 0.04), 0.047, 1.35, (0.63, 0.83, 1.0), 0.19)
    area("Bounce", (-0.275, -0.28, 0.17), (0, -0.05, 0.04), 0.079, 0.9, (0.42, 0.64, 1.0), 0.123)
    flag = matte("Flag", (0.012,) * 3)
    for x in [-0.26, -0.17, -0.08, 0.01, 0.10]:
        box("Shutter", (x, 0.056, 0.189), (0.029, 0.7, 0.001), flag, rotation=(0, 0, rad(31)))
