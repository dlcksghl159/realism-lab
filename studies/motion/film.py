"""Build the silent Korean and English breakdowns. Uses the lossless atlas before encoding."""

import argparse
from functools import lru_cache
from io import BytesIO
import json
import subprocess

from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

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
    ("Watch the blades leave a trail.", "날개 뒤에 남는 잔상"),
    ("Even a still frame can shimmer.", "멈춰 있어도 흔들리는 철망"),
    ("Less color error. More flicker?", "색은 가까워졌는데 더 깜빡일까?"),
)
AREAS = (
    (
        "CAMERA + ROTOR    /    TRANSITION PIXELS",
        "카메라 이동과 날개 회전    /    날개가 드나든 픽셀",
    ),
    ("AT REST    /    GUARD PIXELS", "모두 정지    /    철망 픽셀"),
    ("ROTOR ONLY    /    GUARD PIXELS", "날개만 회전    /    철망 픽셀"),
)
LABELS = {
    "camera": ("Camera motion only", "카메라 이동만 반영"),
    "object_both": ("Full motion + two checks", "전체 움직임과 깊이·색 검사"),
    "joint": ("Speed-dependent blend", "속도에 따른 누적"),
}
SCORES = json.loads((SNAPSHOT / "summary.json").read_bytes())["results"]


@lru_cache(maxsize=8)
def sfnt(family, weight):
    font = TTFont(ROOT / "docs" / "fonts" / f"{family}.woff2")
    if "fvar" in font:
        instantiateVariableFont(font, {"wght": weight}, inplace=True)
    font.flavor = None
    buf = BytesIO()
    font.save(buf)
    return buf.getvalue()


@lru_cache(maxsize=32)
def font(family, size, weight):
    return ImageFont.truetype(BytesIO(sfnt(family, weight)), size)


def type_at(d, pos, s, size, fill=WHITE, weight=600, anchor="lm", family=None, maxwidth=None):
    family = family or ("pretendard" if any(ord(k) > 0x2FFF for k in s) else "instrument")
    face = font(family, size, weight)
    x0, y0, x1, y1 = d.textbbox(pos, s, font=face, anchor=anchor)
    if x0 < 0 or x1 > SIZE[0] or y0 < 0 or y1 > SIZE[1] or (maxwidth and x1 - x0 > maxwidth):
        raise ValueError(f"Text outside layout: {s!r} {x0, y0, x1, y1}")
    d.text(pos, s, font=face, fill=fill, anchor=anchor)


def lens(name, i, lang):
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
        type_at(draw, (66, 745), ("Through the wires.", "철망 뒤의 잔상")[lang], 87, WHITE, 700)
        type_at(
            draw,
            (71, 832),
            ("Cycles render    /    Lens shot", "Cycles 렌더    /    연출 장면")[lang],
            27,
            MUTED,
        )
    else:
        for y in range(607, 900):
            draw.line((0, y, 1600, y), fill=(8, 9, 8, int(213 * ((y - 607) / 292) ** 1.1)))
        draw.rectangle((70, 740, 91, 761), fill=HOT)
        type_at(draw, (107, 750), "REALISM LAB", 37, WHITE, family="barlow")
        type_at(draw, (69, 812), "github.com/dlcksghl159/realism-lab", 38, WHITE, 650)
        type_at(
            draw,
            (1530, 814),
            ("Cycles render    /    Lens shot", "Cycles 렌더    /    연출 장면")[lang],
            26,
            WHITE,
            600,
            "rm",
        )
    return frame


@lru_cache(maxsize=6)
def design(step, lang):
    out = Image.new("RGB", SIZE, INK)
    draw = ImageDraw.Draw(out)
    case, region, methods, rect = STEPS[step]
    draw.rectangle((64, 46, 81, 63), fill=HOT)
    type_at(
        draw, (96, 54), f"REALISM LAB     /     0{step + 1}    OF    03", 29, WHITE, family="barlow"
    )
    type_at(draw, (1536, 54), AREAS[step][lang], 26, MUTED, 600, "rm", None if lang else "barlow")
    type_at(draw, (61, 126), TITLES[step][lang], 63, WHITE, 650, maxwidth=1190)
    type_at(draw, (1536, 128), ("0.5×  PLAYBACK", "0.5배속 재생")[lang], 27, HOT, 600, "rm")
    for j, m in enumerate(methods):
        x = 64 + 752 * j
        type_at(draw, (x, 201), ("A", "B")[j], 32, HOT, 600, "lm", "barlow")
        type_at(draw, (x + 36, 200), LABELS[m][lang], 31, WHITE, 600, maxwidth=645)
        data = SCORES[case][region][m]["pooled"]
        for col, (key, en, ko) in enumerate(
            [("mae", "Color error", "색 오차"), ("change_mae", "Change error", "변화 오차")]
        ):
            a = x + col * 369
            type_at(draw, (a, 777), (en, ko)[lang], 28, MUTED, 500)
            type_at(draw, (a + 318, 774), f"{data[key]:.2f}", 41, WHITE, 600, "rm", "barlow")
    draw.line((64, 818, 1536, 818), fill=FAINT, width=2)
    type_at(
        draw,
        (64, 853),
        (
            "Regional means before encoding    /    Lower is closer to the 3×3 reference.",
            "압축 전 해당 영역 평균    /    두 오차 모두 낮을수록 3×3 기준에 가깝습니다.",
        )[lang],
        24,
        MUTED,
        500,
        maxwidth=1080,
    )
    return out


def panel(step, i, lang):
    case, _, methods, (x0, y0, x1, y1) = STEPS[step]
    out = design(step, lang).copy()
    scale = 720 // (x1 - x0)
    if scale * (y1 - y0) != 504:
        raise ValueError("Unequal pixel scales")
    with Image.open(CACHE / "atlas" / case / "tiles" / f"{i:03d}.png") as img:
        if img.size != (3 * W, 3 * H):
            raise ValueError("Incomplete atlas")
        for j, m in enumerate(methods):
            y, x = divmod(PANELS.index(m), 3)
            tile = img.crop((x * W + x0, y * H + y0, x * W + x1, y * H + y1))
            out.paste(tile.resize((720, 504), Image.Resampling.NEAREST), (64 + 752 * j, 232))
    draw = ImageDraw.Draw(out)
    type_at(
        draw,
        (1536, 853),
        (f"{scale}×  CROP     /     FRAME  {i:03d}", f"{scale}배 확대    /    {i:03d} 프레임")[
            lang
        ],
        24,
        MUTED,
        600,
        "rm",
        "barlow" if not lang else None,
    )
    return out


def stream(lang):
    for i in range(60):
        yield lens("macro", i, lang)
    for step in range(3):
        for i in range(WARM, 72):
            frame = panel(step, i, lang)
            yield frame
            yield frame
    for i in range(90):
        frame = lens("wide", i, lang)
        yield frame
    for _ in range(12):
        yield frame


def build(lang):
    dest = MEDIA / ("through-the-wires.ko.mp4" if lang else "through-the-wires.mp4")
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
        for n, frame in enumerate(stream(lang), 1):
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
    for lang in (0, 1):
        if opts.preview:
            folder = CACHE / "story"
            folder.mkdir(exist_ok=True, parents=True)
            for step in range(3):
                panel(step, 22, lang).resize((960, 540), Image.Resampling.LANCZOS).save(
                    folder / f"{lang}-{step}.png"
                )
            for name in ("macro", "wide"):
                if (CACHE / "lens" / name / "009.png").is_file():
                    lens(name, 9, lang).resize((960, 540), Image.Resampling.LANCZOS).save(
                        folder / f"{lang}-{name}.png"
                    )
        else:
            build(lang)
    if not opts.preview:
        with Image.open(CACHE / "lens" / "wide" / "024.png") as f:
            f.convert("RGB").resize((1200, 675), Image.Resampling.LANCZOS).save(
                MEDIA / "motion" / "cover.webp", quality=90
            )
