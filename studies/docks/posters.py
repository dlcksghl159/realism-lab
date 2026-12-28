"""Turn the in-engine stills into responsive covers. Run after cinema.mjs."""

from pathlib import Path
import subprocess
import json

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / ".local/docks"
MEDIA = ROOT / "docs/media/harbor"


def export(path, name, wide, *, q=87):
    if not path.is_file():
        raise FileNotFoundError(path.name)
    codec = (
        ["-c:v", "libwebp", "-compression_level", "6", "-quality", str(q)]
        if name.endswith(".webp")
        else ["-q:v", "2"]
    )
    subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            str(path),
            "-frames:v",
            "1",
            "-vf",
            f"scale={wide}:-2:flags=lanczos",
            *codec,
            str(MEDIA / name),
        ],
        check=True,
    )
    print(name, (MEDIA / name).stat().st_size)


def main():
    MEDIA.mkdir(parents=True, exist_ok=True)
    posters = RAW / "cinema/covers"
    export(posters / "shot-009.png", "cover.webp", 2240)
    export(RAW / "cinema/portrait/shot-001.png", "cover-tall.webp", 1080)
    export(posters / "shot-025.png", "farwater.jpg", 1600)
    export(posters / "shot-025.png", "trailer.webp", 1600)
    export(RAW / "reel/frames/shot-069.png", "crossing.webp", 1600)
    plates = RAW / "plates/high"
    report = json.loads((plates / "report.json").read_bytes())
    for label, k in [
        ("sun", 2),
        ("reflection", 6),
        ("shore", 8),
        ("trees", 9),
        ("boots", 11),
        ("marker", 13),
        ("portrait", 1),
    ]:
        assert report[k]["repeat"] and report[k]["pair"]
        for j, s in enumerate(("a", "b")):
            export(
                plates / f"shot-{2 * k + j:03d}.png",
                label + "-" + s + ".webp",
                2240 if label == "portrait" else 1600,
                q=90,
            )
    export(RAW / "cinema/frames/shot-014.png", "basin.webp", 1600)
    export(RAW / "cinema/frames/shot-502.png", "transfer.webp", 1248)


if __name__ == "__main__":
    main()
