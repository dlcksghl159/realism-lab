"""Build two 18-second silent explainers from the original matched 30 Hz Cycles images."""

import argparse
import json
import math
import sys

from PIL import Image, ImageDraw
from grid import ROOT, SNAPSHOT, CACHE
from media import MEDIA, RESAMPLE, encode, shot

sys.path.insert(0, str(ROOT / "studies" / "motion"))
from titles import SIZE, type_at

DATA = json.loads((SNAPSHOT / "wheel.json").read_bytes())
FRAMES = DATA["frames"]
PROFILE = DATA["outline"]
INK = "#121311"
TEXT = "#F8F6ED"
SECOND = "#BFC1B8"
DIM = "#44473E"
A = "#FF784C"
B = "#8CE1C0"


def gap(i, method="box"):
    f = FRAMES[i]
    return 1000 * (f[method] - f["exact"])


def band(d, x, y, s, n=None):
    d.rectangle((x, y - 9, x + 18, y + 9), fill=A)
    type_at(d, (x + 32, y - 2), "REALISM LAB      /      " + s, 28, TEXT, family="barlow")
    if n:
        type_at(d, (1534, y - 2), n, 28, SECOND, anchor="rm", family="barlow")


def gradient(d, first, last, peak):
    for j in range(last - first + 1):
        v = (j / (last - first)) ** 1.12
        d.line((0, j + first, 1599, j + first), fill=(9, 10, 9, round(peak * v)))


def full(end, i, lang):
    frame = shot("track", "mesh" if end else "box", i)
    d = ImageDraw.Draw(frame, "RGBA")
    if not end:
        gradient(d, 453, 899, 223)
        band(d, 66, 648, "FIRST CONTACT     01")
        type_at(d, (62, 734), ("Why does it float?", "바퀴는 왜 뜰까?")[lang], 86, TEXT, 700)
        type_at(
            d,
            (66, 824),
            ("One tire. A box turns with it.", "바퀴와 함께 도는 상자로 높이를 정했습니다.")[lang],
            34,
        )
        type_at(d, (1530, 823), ("Cycles render", "Cycles 렌더")[lang], 27, SECOND, anchor="rm")
    else:
        gradient(d, 600, 899, 214)
        band(d, 66, 731, "FIRST CONTACT     06")
        type_at(
            d,
            (65, 812),
            ("Recheck the low point.", "최저점을 다시 확인하세요.")[lang],
            48,
            TEXT,
            650,
            maxwidth=1026,
        )
        type_at(d, (1534, 812), "github.com/dlcksghl159/realism-lab", 25, TEXT, 600, "rm")
    return frame


def panel_header(d, num, title, lang):
    band(d, 66, 62, "FIRST CONTACT     " + num, "CYCLES     /     30 FPS")
    type_at(d, (63, 142), title[lang], 58, TEXT, 650, maxwidth=1472)


def graph(d, x, y, w, h, i):
    def xy(j):
        return x + round(w * j / 90), y - round(gap(j) / 125 * h)

    d.line((x, y, x + w, y), fill=DIM, width=2)
    d.line([xy(j) for j in range(91)], fill="#9F614C", width=3)
    if i:
        d.line([xy(j) for j in range(i + 1)], fill=A, width=4)
    u, v = xy(i)
    d.line((u, y + 4, u, y - h - 6), fill="#E69E83", width=2)
    d.ellipse((u - 6, v - 6, u + 6, v + 6), fill=A)


def explanation(i, lang):
    frame = Image.new("RGB", SIZE, INK)
    d = ImageDraw.Draw(frame)
    panel_header(
        d,
        "02",
        ("An empty corner hits the floor first.", "상자의 빈 모서리가 먼저 닿습니다."),
        lang,
    )
    frame.paste(shot("track", "box", i).resize((944, 531), RESAMPLE), (66, 219))
    f = FRAMES[i]
    a = f["roll"]
    s, c = math.sin(a), math.cos(a)
    x0, ground, scale = 1283, 693, 515
    y0 = ground - round(f["box"] * scale)

    def rotate(p):
        x, y = p
        return x0 + round(scale * (x * c + y * s)), y0 + round(scale * (x * s - y * c))

    box = [rotate(p) for p in [(-0.3, -0.3), (0.3, -0.3), (0.3, 0.3), (-0.3, 0.3), (-0.3, -0.3)]]
    d.line((1045, ground, 1521, ground), fill=SECOND, width=3)
    d.polygon([rotate(p) for p in PROFILE], fill="#25403A", outline=B, width=3)
    d.line(box, fill=A, width=4)
    d.line([rotate((0, 0)), rotate((0, 0.30))], fill=B, width=3)
    d.ellipse((x0 - 6, y0 - 6, x0 + 6, y0 + 6), fill=TEXT)
    px, py = max([rotate(p) for p in PROFILE], key=lambda xy: xy[1])
    d.line((px, py, px, ground), fill=A, width=4)
    d.ellipse((px - 6, py - 6, px + 6, py + 6), fill=A)
    label = ("Box gap", "상자 틈")[lang]
    type_at(d, (1049, 793), label, 29, SECOND)
    type_at(d, (1527, 789), f"{gap(i):.2f} mm", 53, A, 650, "rm")
    type_at(d, (66, 807), ("Tire profile in green", "초록색은 타이어 외곽선")[lang], 30, B)
    graph(d, 468, 837, 541, 51, i)
    return frame


def compare(close, i, lang):
    frame = Image.new("RGB", SIZE, INK)
    d = ImageDraw.Draw(frame)
    title = (
        ("Try a radius on a round tire.", "둥근 물체라면 반지름도 비교하세요.")
        if close
        else ("Same path. Two ways to set the height.", "같은 경로에서 높이만 바꿨습니다.")
    )
    panel_header(d, "04" if close else "03", title, lang)
    for j, mode in enumerate(("box", "mesh")):
        x = 66 + j * 747
        col = (A, B)[j]
        tag = (
            ("A    /    Box corner", "A    /    상자 모서리"),
            ("B    /    Tire mesh", "B    /    타이어 표면"),
        )[j]
        type_at(d, (x, 244), tag[lang], 32, col)
        type_at(d, (x + 720, 244), f"{gap(i) if not j else 0:.2f} mm", 38, TEXT, 650, "rm")
        frame.paste(
            shot("contact" if close else "track", mode, i).resize((720, 405), RESAMPLE), (x, 292)
        )
    if close:
        type_at(
            d,
            (66, 778),
            ("Max gap with a fitted radius", "고정 반지름으로 계산한 최대 틈")[lang],
            40,
            TEXT,
        )
        type_at(
            d,
            (66, 834),
            ("Numerical check on this rigid tire only", "이 타이어의 91개 자세에서 계산한 값")[
                lang
            ],
            26,
            SECOND,
        )
        type_at(
            d, (1534, 795), f"{max(gap(k, 'radius') for k in range(91)):.2f} mm", 76, B, 650, "rm"
        )
    else:
        graph(d, 66, 832, 720, 73, i)
        type_at(d, (813, 793), ("Largest gap", "가장 큰 틈")[lang], 33, TEXT)
        type_at(d, (1534, 790), f"{max(map(gap, range(91))):.2f} mm", 66, A, 650, "rm")
    return frame


def control(i, lang):
    frame = Image.new("RGB", SIZE, INK)
    d = ImageDraw.Draw(frame)
    panel_header(
        d,
        "05",
        ("Same contact. Change the shadow.", "닿는 점은 그대로 두고 그림자만 바꿉니다."),
        lang,
    )
    for j in (0, 1):
        x = 66 + j * 747
        status = (
            ("Caster excluded", "그림자 광선에서 제외"),
            ("Caster included", "그림자 광선에 포함"),
        )[j][lang]
        type_at(d, (x, 239), status, 32, (A, B)[j])
        type_at(d, (x + 720, 239), "0.00 mm", 36, TEXT, 650, "rm")
        frame.paste(shot("track", "mesh", 22, bool(j)).resize((720, 405), RESAMPLE), (x, 283))
    type_at(
        d,
        (66, 787),
        ("The wheel can also shadow itself.", "바퀴 자체에 드리운 그림자도 달라질 수 있습니다.")[
            lang
        ],
        35,
        TEXT,
    )
    type_at(d, (1534, 787), "FRAME 022", 28, SECOND, 600, "rm", family="barlow")
    return frame


def render(step, i, lang):
    if step == 0:
        return full(False, i, lang)
    if step == 1:
        return explanation(i, lang)
    if step == 2:
        return compare(False, i, lang)
    if step == 3:
        return compare(True, i, lang)
    if step == 4:
        return control(i, lang)
    return full(True, i, lang)


def stream(lang):
    for step in range(6):
        if step == 4:
            frame = control(22, lang)
            for _ in range(90):
                yield frame
            continue
        for i in range(90):
            yield render(step, i, lang)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--preview", action="store_true")
    parser.add_argument("--lang", choices=("en", "ko"))
    args = parser.parse_args()
    for lang in (0, 1):
        if args.lang and args.lang != ("en", "ko")[lang]:
            continue
        if args.preview:
            out = Image.new("RGB", (1280, 1080), INK)
            for step in range(6):
                if step == 4 and not (CACHE / "shadow" / "track" / "mesh" / "022.png").exists():
                    continue
                frame = render(step, 22, lang)
                out.paste(frame.resize((640, 360), RESAMPLE), ((step % 2) * 640, (step // 2) * 360))
            out.save(CACHE / f"cut-{lang}.jpg", quality=94)
        else:
            dest = MEDIA / ("first-contact" + (".ko" if lang else "") + ".mp4")
            encode(dest, SIZE, 540, stream(lang), 30, 16)
