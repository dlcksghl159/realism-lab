"""Bake the studio viewer's stationary support occlusion, in linear grayscale."""

from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from core import ROOT, matte, model, plane, reset, obj

device = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "CPU"
scene = reset(768, 32, device)
scene.cycles.use_denoising = False
scene.render.resolution_y = 768
scene.view_settings.look = "None"
scene.view_settings.view_transform = "Raw"
scene.render.image_settings.color_mode = "BW"
camera = bpy.data.cameras.new("Top")
camera.type = "ORTHO"
camera.ortho_scale = 0.42
scene.camera = obj("Top", camera)
scene.camera.location = (0, -0.06, 0.5)
for part in model("Camera_01_live"):
    part.visible_camera = False

m = matte("Irradiance fraction", (1, 1, 1))
tree = m.node_tree
ao = tree.nodes.new("ShaderNodeAmbientOcclusion")
ao.inputs["Distance"].default_value = 0.056
ao.samples = 16
emission = tree.nodes.new("ShaderNodeEmission")
tree.links.new(ao.outputs["AO"], emission.inputs["Color"])
tree.links.new(emission.outputs[0], tree.nodes["Material Output"].inputs["Surface"])
plane("Support", (0, 0, 0.00028), 1, m)
scene.render.filepath = str(ROOT / "docs" / "live" / "occlusion.png")
bpy.ops.render.render(write_still=True)
