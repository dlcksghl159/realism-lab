"""Build the silent English breakdown. Uses the lossless atlas before encoding."""

import argparse
from functools import lru_cache
import json
import subprocess
from PIL import Image, ImageDraw
from titles import type_at
from layout import CACHE, ROOT, W, H, PANELS, WARM, SNAPSHOT, RATE

MEDIA = ROOT / "docs" / "media"
SIZE = (1600, 900)
WHITE = "#f4f2ec"
HOT = "#ff7951"
MUTED = "#b7b9b1"
INK = "#141513"
FAINT = "#474942"
STEPS = [
    ("both", "transition", ("camera", "object_both"), (120, 37, 480, 289)),
    ("still", "guard", ("object_both", "joint"), (149, 63, 329, 189)),
    ("spin", "guard", ("object_both", "joint"), (149, 63, 329, 189)),
]
TITLES = (
    "Watch the blades leave a trail.",
    "Even a still frame can shimmer.",
    "Less color error. More flicker?",
)
AREAS = (
    "CAMERA + ROTOR    /    TRANSITION PIXELS",
    "AT REST    /    GUARD PIXELS",
    "ROTOR ONLY    /    GUARD PIXELS",
)
LABELS = {
    "camera": "Camera motion only",
    "object_both": "Full motion + two checks",
    "joint": "Speed-dependent blend",
}
SCORES = json.loads((SNAPSHOT / "summary.json").read_bytes())["results"]


def lens(name, i):
    with Image.open(CACHE / "lens" / name / f"{i:03d}.png") as photo:
        if photo.size != SIZE:
            raise ValueError("Unexpected lens shot dimensions")
        frame = photo.convert("RGB")
    draw = ImageDraw.Draw(frame, "RGBA")
    if name == "macro":
        for y in range(477, 900):
            draw.line((0, y, 1600, y), fill=(9, 10, 9, int(217 * ((y - 477) / 422) ** 1.1)))
        draw.rectangle((70, 656, 89, 675), fill=HOT)
        type_at(
            draw,
            (103, 664),
            "REALISM LAB     /     MOTION STUDY      01",
            29,
            WHITE,
            family="barlow",
        )
        type_at(draw, (66, 745), "Through the wires.", 87, WHITE, 700)
        type_at(draw, (71, 832), "Cycles render    /    Lens shot", 27, MUTED)
    else:
        for y in range(607, 900):
            draw.line((0, y, 1600, y), fill=(8, 9, 8, int(213 * ((y - 607) / 292) ** 1.1)))
        draw.rectangle((70, 740, 91, 761), fill=HOT)
        type_at(draw, (107, 750), "REALISM LAB", 37, WHITE, family="barlow")
        type_at(draw, (69, 812), "github.com/dlcksghl159/realism-lab", 38, WHITE, 650)
        type_at(draw, (1530, 814), "Cycles render    /    Lens shot", 26, WHITE, 600, "rm")
    return frame


@lru_cache(maxsize=6)
def design(step):
    out = Image.new("RGB", SIZE, INK)
    draw = ImageDraw.Draw(out)
    (case, region, methods, rect) = STEPS[step]
    draw.rectangle((64, 46, 81, 63), fill=HOT)
    type_at(
        draw, (96, 54), f"REALISM LAB     /     0{step + 1}    OF    03", 29, WHITE, family="barlow"
    )
    type_at(draw, (1536, 54), AREAS[step], 26, MUTED, 600, "rm", "barlow")
    type_at(draw, (61, 126), TITLES[step], 63, WHITE, 650, maxwidth=1190)
    type_at(draw, (1536, 128), "0.5×  PLAYBACK", 27, HOT, 600, "rm")
    for j, m in enumerate(methods):
        x = 64 + 752 * j
        type_at(draw, (x, 201), ("A", "B")[j], 32, HOT, 600, "lm", "barlow")
        type_at(draw, (x + 36, 200), LABELS[m], 31, WHITE, 600, maxwidth=645)
        data = SCORES[case][region][m]["pooled"]
        for col, (key, en) in enumerate([("mae", "Color error"), ("change_mae", "Change error")]):
            a = x + col * 369
            type_at(draw, (a, 777), en, 28, MUTED, 500)
            type_at(draw, (a + 318, 774), f"{data[key]:.2f}", 41, WHITE, 600, "rm", "barlow")
    draw.line((64, 818, 1536, 818), fill=FAINT, width=2)
    type_at(
        draw,
        (64, 853),
        "Regional means before encoding    /    Lower is closer to the 3×3 reference.",
        24,
        MUTED,
        500,
        maxwidth=1080,
    )
    return out


def panel(step, i):
    (case, _, methods, (x0, y0, x1, y1)) = STEPS[step]
    out = design(step).copy()
    scale = 720 // (x1 - x0)
    if scale * (y1 - y0) != 504:
        raise ValueError("Unequal pixel scales")
    with Image.open(CACHE / "atlas" / case / "tiles" / f"{i:03d}.png") as img:
        if img.size != (3 * W, 3 * H):
            raise ValueError("Incomplete atlas")
        for j, m in enumerate(methods):
            (y, x) = divmod(PANELS.index(m), 3)
            tile = img.crop((x * W + x0, y * H + y0, x * W + x1, y * H + y1))
            out.paste(tile.resize((720, 504), Image.Resampling.NEAREST), (64 + 752 * j, 232))
    draw = ImageDraw.Draw(out)
    type_at(
        draw,
        (1536, 853),
        f"{scale}×  CROP     /     FRAME  {i:03d}",
        24,
        MUTED,
        600,
        "rm",
        "barlow",
    )
    return out


def stream():
    for i in range(60):
        yield lens("macro", i)
    for step in range(3):
        for i in range(WARM, 72):
            frame = panel(step, i)
            yield frame
            yield frame
    for i in range(90):
        frame = lens("wide", i)
        yield frame
    for _ in range(12):
        yield frame


def build():
    dest = MEDIA / "through-the-wires.mp4"
    cmd = [
        "ffmpeg",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pixel_format",
        "rgb24",
        "-video_size",
        "1600x900",
        "-framerate",
        str(RATE),
        "-i",
        "pipe:0",
        "-an",
        "-vf",
        "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-c:v",
        "libx264",
        "-threads",
        "5",
        "-crf",
        "16",
        "-preset",
        "slow",
        "-g",
        "30",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-movflags",
        "+faststart",
        "-map_metadata",
        "-1",
        str(dest),
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as enc:
        for n, frame in enumerate(stream(), 1):
            enc.stdin.write(frame.tobytes())
        enc.stdin.close()
        if enc.wait() or n != 540:
            raise RuntimeError("Missing film frames")
    streams = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(dest)]
        )
    )["streams"]
    if (
        len(streams) != 1
        or streams[0]["nb_frames"] != "540"
        or streams[0]["avg_frame_rate"] != "30/1"
    ):
        raise ValueError("Unexpected film timing")
    print(dest.name, dest.stat().st_size, flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--preview", action="store_true")
    opts = p.parse_args()
    if opts.preview:
        folder = CACHE / "story"
        folder.mkdir(exist_ok=True, parents=True)
        for step in range(3):
            panel(step, 22).resize((960, 540), Image.Resampling.LANCZOS).save(
                folder / f"{step}.png"
            )
        for name in ("macro", "wide"):
            if (CACHE / "lens" / name / "009.png").is_file():
                lens(name, 9).resize((960, 540), Image.Resampling.LANCZOS).save(
                    folder / f"{name}.png"
                )
    else:
        build()
    if not opts.preview:
        with Image.open(CACHE / "lens" / "wide" / "024.png") as f:
            f.convert("RGB").resize((1200, 675), Image.Resampling.LANCZOS).save(
                MEDIA / "motion" / "cover.webp", quality=90
            )
