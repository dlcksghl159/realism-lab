"""Build a separate local Web fixture. Requires Godot 4.8 Web templates."""

from argparse import ArgumentParser
from pathlib import Path
import shutil
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FONTS = ROOT / "docs/fonts"
CACHE = ROOT / ".local/docks/type"

PROJECT = """config_version=5

[application]
config/name="Font specimen"
run/main_scene="res://main.tscn"
config/features=PackedStringArray("4.8", "GL Compatibility")
boot_splash/show_image=false
boot_splash/bg_color=Color(0.04, 0.08, 0.1, 1)

[display]
window/size/viewport_width=1280
window/size/viewport_height=720
window/stretch/mode="canvas_items"
window/stretch/aspect="expand"
window/size/resizable=true

[input_devices]
pointing/emulate_mouse_from_touch=false

[physics]
common/max_physics_steps_per_frame=8
3d/physics_engine="Jolt Physics"
common/physics_ticks_per_second=60
common/physics_interpolation=true

[rendering]
renderer/rendering_method="gl_compatibility"
renderer/rendering_method.mobile="gl_compatibility"
textures/vram_compression/import_etc2_astc=true
anti_aliasing/quality/msaa_3d=1
lights_and_shadows/directional_shadow/size=2048
"""

PRESET = """[preset.0]
name="Web"
platform="Web"
runnable=true
advanced_options=true
dedicated_server=false
custom_features=""
export_filter="all_resources"
include_filter=""
exclude_filter=""
export_path=""
script_export_mode=2

[preset.0.options]
custom_template/debug=""
custom_template/release=""
variant/extensions_support=false
variant/thread_support=false
vram_texture_compression/for_desktop=false
vram_texture_compression/for_mobile=false
html/export_icon=false
html/custom_html_shell=""
html/canvas_resize_policy=2
html/focus_canvas_on_start=true
progressive_web_app/enabled=false
"""

STAGE = """[gd_scene load_steps=2 format=3]

[ext_resource type="Script" path="res://type_panel.gd" id="1"]

[node name="Specimen" type="Control"]
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0
grow_horizontal = 2
grow_vertical = 2
script = ExtResource("1")
"""


def build(exe):
    bin_path = str(Path(shutil.which(exe) or exe).resolve(strict=True))
    project, web = CACHE / "fixture", CACHE / "web"
    web.mkdir(parents=True, exist_ok=True)
    (project / "art").mkdir(parents=True, exist_ok=True)
    for file in ["barlow.woff2", "instrument.woff2"]:
        shutil.copyfile(FONTS / file, project / "art" / file)
    (project / "project.godot").write_bytes(PROJECT.encode())
    (project / "export_presets.cfg").write_bytes(PRESET.encode())
    (project / "main.tscn").write_bytes(STAGE.encode())
    shutil.copyfile(HERE / "type_panel.gd", project / "type_panel.gd")
    for args in [
        ["--import", "--quit"],
        ["--export-release", "Web", str(web / "specimen.html")],
    ]:
        proc = subprocess.run(
            [bin_path, "--headless", "--path", str(project), *args],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=180,
        )
        if proc.returncode or b"ERROR" in proc.stderr or b"ERROR" in proc.stdout:
            raise RuntimeError(proc.stderr.decode("utf8", "replace")[:1000])
    print("Prepared .local/docks/type/web")


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--godot", default="godot")
    build(p.parse_args().godot)
