"""Create an isolated, headless Godot project for a new icon rasterization."""

import argparse
import gzip
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent


def capture(exe):
    program = str(exe.resolve(strict=True))
    version = subprocess.check_output([program, "--version"], encoding="utf8").strip()
    with TemporaryDirectory() as d:
        work = Path(d)
        shutil.copyfile(HERE / "raster.gd", work / "raster.gd")
        (work / "project.godot").write_bytes(
            b'config_version=5\n[application]\nconfig/name="Icon coverage"\n'
        )
        run = subprocess.run(
            [program, "--headless", "--path", d, "--script", "raster.gd"],
            capture_output=True,
            timeout=45,
        )
        if run.returncode != 0 or not (work / "samples.json").exists():
            raise RuntimeError(run.stderr.decode("utf8", errors="replace")[:1600])
        data = json.loads((work / "samples.json").read_bytes())
        assert len(data) == 18
        for key, image in data.items():
            assert len(bytes.fromhex(image)) == 4 * (16 * int(key.split("-")[1])) ** 2
        return version, data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dest", type=Path)
    parser.add_argument("engines", type=Path, nargs="+")
    args = parser.parse_args()
    dest = args.dest
    dest.mkdir(parents=True, exist_ok=True)
    records = {}
    for exe in args.engines:
        key, images = capture(exe)
        raw = json.dumps(images, sort_keys=True, separators=(",", ":")).encode()
        digest = hashlib.sha256(raw).hexdigest()
        print(key, digest, flush=True)
        name = digest[:16] + ".json.gz"
        records[key] = digest
        with (
            (dest / name).open("wb") as out,
            gzip.GzipFile(filename="", mode="wb", fileobj=out, mtime=0) as z,
        ):
            z.write(raw)
    (dest / "engines.json").write_bytes(
        (json.dumps(records, sort_keys=True, indent=2) + "\n").encode()
    )


if __name__ == "__main__":
    main()
