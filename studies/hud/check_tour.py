"""Compare selected movie frames with the uncompressed boards on this machine."""
from pathlib import Path
import json
from tempfile import TemporaryDirectory
import subprocess
import argparse
from statistics import mean

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / ".local/hud-tour"
LANGS = json.loads((HERE / "titles.json").read_text(encoding="utf8"))


def audit(tag, published):
    stem = "hud" if tag == "en" else f"hud.{tag}"
    clip = OUT / f"{stem}.mp4"
    if published:
        live = HERE.parents[1] / f"docs/hud/{stem}.mp4"
        assert live.read_bytes() == clip.read_bytes(), live
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-count_frames", "-show_streams", "-of", "json", clip
    ])
    stream, = json.loads(probe)["streams"]
    assert stream["codec_name"] == "h264" and stream["pix_fmt"] == "yuv420p"
    assert (stream["width"], stream["height"]) == (1920, 1080)
    assert int(stream["nb_read_frames"]) == 600 and stream["avg_frame_rate"] == "30/1"
    assert float(stream["duration"]) == 20 and stream["color_space"] == "bt709"

    stills = {int(p.stem.rsplit("-", 1)[1]): p for p in OUT.glob(f"{stem}-[0-9]*.png")}
    assert len(stills) == 18
    ids = sorted(stills)
    board = b"".join(stills[i].read_bytes() for i in ids)
    choose = "+".join(f"eq(n,{n})" for n in ids)
    compare = (
        f"[0:v]select='{choose}',setpts=N/(30*TB)[cut];"
        "[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[ref];"
        "[cut][ref]ssim=stats_file=frames.txt:shortest=1"
    )
    with TemporaryDirectory() as folder:
        subprocess.run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-xerror", "-i", clip,
            "-f", "image2pipe", "-framerate", "30", "-vcodec", "png", "-i", "pipe:0",
            "-filter_complex", compare, "-f", "null", "-"
        ], input=board, cwd=folder, check=True)
        lines = (Path(folder) / "frames.txt").read_text().splitlines()
    scores = [float(line.split("All:")[1].split()[0]) for line in lines]
    assert len(scores) == len(ids)
    weakest = ids[scores.index(min(scores))]
    print(tag, clip.stat().st_size, "bytes", len(scores), "boards",
          f"mean SSIM {mean(scores):.5f}, minimum {min(scores):.5f} at {weakest}")
    assert min(scores)>0.95


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("languages", nargs="*")
    parser.add_argument("--published", action="store_true", help="Also compare with docs/hud")
    flags = parser.parse_args()
    for code in flags.languages or LANGS:
        if code not in LANGS:
            parser.error(f"No such edition: {code}")
        audit(code, flags.published)
