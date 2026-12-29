"""Package the workshop from the pinned model list. Optionally verify a clean import."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
EXAMPLE = ROOT / "examples/line"
SOURCE = ROOT / "studies/line/transfer"
MODELS = ROOT / ".local/line/transfer/models"
NAME = "rolling-stock/"
INPUTS = (
    "README.md",
    "assembly.gd",
    "check.gd",
    "daylight.gd",
    "desk.gd",
    "project.godot",
    "wood.gdshader",
    "workshop.gd",
    "workshop.tscn",
    "traces.gd",
)


def digest(data):
    return sha256(data).hexdigest()


def read(source, checksum=None):
    if source.is_symlink() or not source.resolve().is_relative_to(ROOT):
        raise ValueError(source)
    data = source.read_bytes()
    if not data or (checksum and digest(data) != checksum):
        raise ValueError(f"Unexpected file content in {source}")
    return data


def checksum(path):
    value = digest(path.read_bytes())
    (path.parent / (path.name + ".sha256")).write_bytes(f"{value}  {path.name}\n".encode())
    print(path.name, path.stat().st_size, value)
    return value


def package(dest):
    if not (MODELS / "engine.glb").is_file():
        raise SystemExit("First run node studies/line/transfer/kit.mjs")
    files = {name: read(EXAMPLE / name) for name in INPUTS}
    files.update(
        {
            "LICENSE": read(ROOT / "LICENSE"),
            "models.json": read(SOURCE / "models.json"),
            "tests/corner.gd": read(SOURCE / "corner.gd"),
        }
    )
    files["marker_compare.py"] = read(ROOT / "skills/realism-lab/scripts/marker_compare.py")
    files["linear_track.gd"] = read(ROOT / "skills/realism-lab/scripts/linear_track.gd")
    files["contacts.gd"] = read(SOURCE / "contacts.gd")
    files = {name: data.replace(b"\r\n", b"\n") for name, data in files.items()}
    models = json.loads(files["models.json"])["models"]
    for row in models:
        name = row["name"]
        if (
            not name.endswith(".glb")
            or not name[:-4].replace("-", "").isalpha()
            or "models/" + name in files
        ):
            raise ValueError(name)
        for end, field in [("", "sha256"), (".import", "importSha256")]:
            files["models/" + name + end] = read(MODELS / (name + end), row[field])
    if len(models) != 23:
        raise ValueError("Unexpected model count")
    files["SHA256SUMS"] = "".join(f"{digest(v)}  {k}\n" for k, v in sorted(files.items())).encode()
    dest.mkdir(exist_ok=True, parents=True)
    file = dest / "rolling-stock.zip"
    with ZipFile(file, "w") as archive:
        for name, data in sorted(files.items()):
            info = ZipInfo(NAME + name, date_time=(2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(file) as archive:
        assert archive.testzip() is None and len(archive.namelist()) == len(files)
        assert all(archive.read(NAME + k) == v for k, v in files.items())
    engine = dest / "no27.glb"
    engine.write_bytes(files["models/engine.glb"])
    return checksum(file), checksum(engine)


def verify(dest, godot):
    with TemporaryDirectory() as tmp, ZipFile(dest / "rolling-stock.zip") as archive:
        archive.extractall(tmp)
        project = Path(tmp) / NAME
        for command, expected in [
            (["--import"], ""),
            (["--quit-after", "12", "--", "--check"], "Workshop passed both model sets"),
            (["--script", "tests/corner.gd"], "strict "),
            (["--script", "traces.gd", "--quit-after", "10"], "Marker traces written"),
        ]:
            result = subprocess.run(
                [godot, "--headless", "--path", str(project), *command],
                timeout=150,
                text=True,
                encoding="utf-8",
                errors="replace",
                capture_output=True,
            )
            report = result.stdout + result.stderr
            if result.returncode or "ERROR:" in report or expected not in result.stdout:
                print(report[-4200:])
                raise SystemExit(f"Kit failed in {command}")
            print(report.strip() if expected else "Clean import passed")
        for take, code in [("optimized", 1), ("pinned", 0)]:
            result = subprocess.run(
                [
                    sys.executable,
                    "-S",
                    "marker_compare.py",
                    "captures/all.csv",
                    f"captures/{take}.csv",
                    "--pair",
                    "Slide",
                    "Shaft",
                    "xy",
                    "--pair",
                    "Pin",
                    "Main",
                    "xy",
                    "--max-mm",
                    "0.017",
                ],
                cwd=project,
                capture_output=True,
                text=True,
                timeout=35,
            )
            if result.returncode != code:
                raise SystemExit(result.stdout + result.stderr)
            metrics = json.loads(result.stdout)
            assert metrics["markers"] == 5 and metrics["samples"] == 726 and metrics["repeats"] == 5
            assert metrics["trial_repeat"]["mm"] < 0.0001
            print(take, metrics["position"], metrics["pairs"][0]["trial_gap"])


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--godot", type=str, help="Check a new import using this Godot 4.8 executable")
    args = cli.parse_args()
    dest = ROOT / "dist"
    package(dest)
    if args.godot:
        verify(dest, args.godot)
