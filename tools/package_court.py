"""Build a deterministic model and source kit from a checkout. No graphics SDK needed."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
EXAMPLE = ROOT / "examples/court"
STUDIO = ROOT / "docs/studio"
REPORT = ROOT / "studies/court/skin-imports.json"
NAME = "between-the-keys/"


def digest(data):
    return sha256(data).hexdigest()


def package(dest):
    report = json.loads(REPORT.read_bytes())
    schedule = json.loads((EXAMPLE / "exchange.json").read_bytes())
    assert schedule["sha256"] == report["clip"]["sha256"]
    assert schedule["snaps"] == [
        r["wall"] for r in schedule["events"] if r["key"] in {"score", "hit", "parry"}
    ]
    files = {}

    def copy(folder, name, key=None, check=None):
        source = folder / name
        assert not source.is_symlink() and source.resolve().is_relative_to(ROOT)
        data = source.read_bytes()
        assert data and (not check or digest(data) == check)
        files[key or name] = data

    for name in (
        "main.gd",
        "main.tscn",
        "project.godot",
        "import_pose.gd",
        "README.md",
        "exchange.json",
    ):
        copy(EXAMPLE, name)
    copy(ROOT / "skills/realism-lab/scripts", "skin_tracks.gd")
    copy(ROOT, "LICENSE")
    for k in ("heron", "ember", "exchange"):
        obj = report["files"][k] if k == "exchange" else report["solo"]["files"][k]
        copy(STUDIO, "models/" + k + ".glb", check=obj["sha256"])
    copy(
        STUDIO,
        "tips.bin",
        "models/tips.bin",
        check="c3d74ba67628548a35825a0047b16b6d1e818dc7397575f8a1321eb0ceed83e6",
    )
    files["models/.gdignore"] = b""
    files["SHA256SUMS"] = "".join(f"{digest(v)}  {k}\n" for k, v in sorted(files.items())).encode()
    dest.mkdir(exist_ok=True, parents=True)
    file = dest / "court-kit.zip"
    with ZipFile(file, "w") as archive:
        for name, data in sorted(files.items()):
            info = ZipInfo(NAME + name, date_time=(2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(file) as archive:
        assert archive.testzip() is None and len(archive.namelist()) == len(files)
        assert all(archive.read(NAME + k) == v for k, v in files.items())
    value = digest(file.read_bytes())
    (dest / (file.name + ".sha256")).write_bytes(f"{value}  {file.name}\n".encode())
    return value, file.stat().st_size, len(files)


def verify(dest, godot):
    with TemporaryDirectory() as tmp, ZipFile(dest / "court-kit.zip") as archive:
        archive.extractall(tmp)
        project = Path(tmp) / NAME
        result = subprocess.run(
            [godot, "--headless", "--path", str(project), "--quit-after", "180", "--", "--check"],
            timeout=90,
            text=True,
            capture_output=True,
        )
        print(result.stdout, result.stderr)
        if result.returncode or "ERROR:" in result.stderr or "Verified 28083" not in result.stdout:
            raise SystemExit("Court kit did not reproduce the tip checks")


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument(
        "--godot", type=str, help="Also run the extracted example using this executable"
    )
    args = cli.parse_args()
    dest = ROOT / "dist"
    print(*package(dest))
    if args.godot:
        verify(dest, args.godot)
