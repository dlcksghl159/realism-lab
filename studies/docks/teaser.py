"""Cut the README preview from the two published MP4s at matching input ticks."""

from pathlib import Path
import subprocess

ART = Path(__file__).resolve().parents[2] / "docs/media/harbor"
TARGET = ART / "crossing-preview.webp"
# Player frame n maps to frame n + 368 on the film timeline.
CUTS = [(0, 25, 47), (1, 47, 94), (0, 94, 160), (1, 160, 219), (0, 219, 249)]


def encode():
    # Five cuts with no duplicated time or speed changes.
    assert all(a[2] == b[1] for a, b in zip(CUTS, CUTS[1:]))
    graph = []
    for index, (source, start, stop) in enumerate(CUTS):
        shift = source * 368
        graph.append(
            f"[{source}:v]trim=start_frame={start + shift}:end_frame={stop + shift},"
            f"setpts=PTS-STARTPTS[s{index}]"
        )
    graph.append(
        "".join(f"[s{i}]" for i in range(len(CUTS)))
        + f"concat=n={len(CUTS)}:v=1:a=0,fps=15,scale=832:468:flags=lanczos[out]"
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(ART / "crossing.mp4"),
            "-i",
            str(ART / "farwater.mp4"),
            "-filter_complex",
            ";".join(graph),
            "-map",
            "[out]",
            "-an",
            "-c:v",
            "libwebp_anim",
            "-loop",
            "0",
            "-quality",
            "65",
            "-compression_level",
            "5",
            str(TARGET),
        ],
        check=True,
    )
    data = TARGET.read_bytes()
    print(TARGET.name, len(data), "bytes")
    assert data.startswith(b"RIFF") and b"ANIM" in data[:64] and len(data) < 5000000


if __name__ == "__main__":
    encode()
