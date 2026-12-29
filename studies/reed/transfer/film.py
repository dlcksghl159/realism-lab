"""Encode the original Godot captures. Requires FFmpeg with x264 and ImageMagick."""

from argparse import ArgumentParser
from pathlib import Path
from subprocess import run

SCALE = (
    "scale=1920:768:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p"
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
    args = cli.parse_args()
    publish(args.frames, args.out)
