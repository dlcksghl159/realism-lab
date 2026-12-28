"""Pack the editable Godot project without the engine, cache or signing files."""

from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "examples" / "harbor"
NAME = "farwater-godot"
PLAIN = """.gitignore CREDITS.md LICENSE README.md main.tscn project.godot export_presets.cfg
art/barlow-license.txt art/boulders.json art/instrument-license.txt"""
GROUPS = {
    ".gd": "deck_motor main",
    "src/.gd": """banks beacon bearing course crossing dashboard foot helm menu panel photo runner
        shore skipper sound trace tracker waypoint world""",
    "shaders/.gdshader": "bank beam crags halo lake needles oilskin sky wharf",
    "art/.glb": """Basin Battery Beacon Can Grove Islands Launch Lifeboat Rotor Skipper Station
        Stones Tender""",
    "art/.webp": "crags fissures late moss pigment shore",
    "art/.png": "fir slopes tide type wind",
    "art/.woff2": "barlow instrument",
    "audio/.wav": "basin clang clip coil diesel push signal splash steel0 steel1 stone0 stone1 thump",
}


def members():
    yield from PLAIN.split()
    for pattern, names in GROUPS.items():
        folder, dot, extension = pattern.partition(".")
        for stem in names.split():
            key = folder + stem + dot + extension
            yield key
            yield key + (".uid" if extension in ("gd", "gdshader") else ".import")


def read(name):
    source = SOURCE / name
    if source.is_symlink() or not source.resolve().is_relative_to(SOURCE.resolve()):
        raise ValueError(f"Unexpected source path {name}")
    blob = source.read_bytes()
    if not blob:
        raise ValueError(f"Empty source {name}")
    if name.endswith(".import"):
        asset = name.removesuffix(".import")
        if f'source_file="res://{asset}"'.encode() not in blob:
            raise ValueError(f"Import settings do not match {name}")
    return blob


def package(dest):
    files = {f"{NAME}/{key}": read(key) for key in sorted(members())}
    dest.mkdir(exist_ok=True, parents=True)
    target = dest / (NAME + ".zip")
    with ZipFile(target, "w") as z:
        for name, payload in files.items():
            info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, payload, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(target) as z:
        if z.namelist() != list(files) or any(z.read(k) != v for k, v in files.items()):
            raise ValueError("The packed project differs from source")
    value = sha256(target.read_bytes()).hexdigest()
    (dest / (target.name + ".sha256")).write_bytes(f"{value}  {target.name}\n".encode())
    return value


if __name__ == "__main__":
    print(package(ROOT / "dist"), " dist/farwater-godot.zip")
