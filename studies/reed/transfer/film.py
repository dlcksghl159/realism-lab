"""Encode the original Godot captures. Requires FFmpeg with x264 and ImageMagick."""

from argparse import ArgumentParser
from pathlib import Path
from subprocess import run

SCALE = (
    "scale=1920:768:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p"
)


def pack(frames, out):
    """Four exposures per contact print for players without frame callbacks."""
    from hashlib import sha256

    out = out / "frames"
    out.mkdir(parents=True, exist_ok=True)
    for take, count in (("clock", 144), ("light", 120)):
        photos = [frames / f"{take}-{i:03d}.png" for i in range(count)]
        if take == "light":
            # The lamp swings back through the same angles. Store -90° to +90°.
            digests = [sha256(f.read_bytes()).digest() for f in photos]
            for i, value in enumerate(digests):
                if value != digests[(60 - i) % 120]:
                    raise ValueError(f"Lighting pass is no longer symmetric at {i}.")
            photos = photos[90:] + photos[:31]
        for i in range(0, len(photos), 4):
            run(
                [
                    "magick",
                    *photos[i : i + 4],
                    "-resize",
                    "1920x768",
                    "-append",
                    "-strip",
                    "-quality",
                    "85",
                    out / f"{take}-{i // 4}.webp",
                ],
                check=True,
            )


def publish(frames, out):
    (out / "stills").mkdir(parents=True, exist_ok=True)
    for take, count, index, quality in (
        ("clock", 144, 80, 18),
        ("light", 120, 0, 17),
        ("tuck", 1, 0, None),
    ):
        names = [frames / f"{take}-{k:03d}.png" for k in range(count)]
        if sorted(frames.glob(f"{take}-*.png")) != names:
            raise ValueError(f"Check the {count} input frames for {take}.")
        run(
            [
                "magick",
                names[index],
                "-resize",
                "1920x768",
                "-strip",
                "-quality",
                "92",
                out / "stills" / f"flight-{take}.webp",
            ],
            check=True,
        )
        if not quality:
            continue
        movie = out / f"flight-{take}.mp4"
        run(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                "-n",
                "-framerate",
                "24",
                "-start_number",
                "0",
                "-i",
                frames / f"{take}-%03d.png",
                "-vf",
                SCALE,
                "-pix_fmt",
                "yuv420p",
                "-color_primaries",
                "bt709",
                "-colorspace",
                "bt709",
                "-color_trc",
                "bt709",
                "-an",
                "-c:v",
                "libx264",
                "-profile:v",
                "high",
                "-preset",
                "slow",
                "-crf",
                str(quality),
                "-tune",
                "film",
                "-g",
                "24",
                "-bf",
                "2",
                "-movflags",
                "+faststart",
                "-threads",
                "6",
                movie,
            ],
            check=True,
        )
        run(
            [
                "ffmpeg",
                "-hide_banner",
                "-nostdin",
                "-framerate",
                "24",
                "-i",
                frames / f"{take}-%03d.png",
                "-i",
                movie,
                "-filter_complex",
                f"[0:v]{SCALE}[reference];[1:v][reference]ssim",
                "-an",
                "-f",
                "null",
                "-",
            ],
            check=True,
        )


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("frames", type=Path)
    cli.add_argument("out", type=Path)
    cli.add_argument(
        "--prints", action="store_true", help="Only write the random-access stills"
    )
    args = cli.parse_args()
    if args.prints:
        pack(args.frames, args.out)
    else:
        publish(args.frames, args.out)
