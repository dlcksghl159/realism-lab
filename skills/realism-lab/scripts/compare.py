#!/usr/bin/env python3
"""Write a self-contained local A/B wipe. Requires Pillow. No network, no scoring."""

from __future__ import annotations

import argparse
import base64
from html import escape
from io import BytesIO
from pathlib import Path
import secrets
import re

from controls import IMAGE_KEYS, verify

TEMPLATE = """<!doctype html><html lang="{lang}"><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>{title}</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:3vw;background:#121411;color:#f4f3ee;font:16px system-ui;max-width:1700px}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:1em;flex-wrap:wrap}h1{font-size:clamp(20px,3vw,40px);max-width:80%;overflow-wrap:anywhere}
small{font:14px monospace;color:#cff772}main{position:relative;isolation:isolate;overflow:hidden;--p:50%;background:#444}
img{display:block;width:100%;pointer-events:none;transform:scale(var(--zoom,1));transform-origin:var(--x,50%) var(--y,50%)}#left{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--p)) 0 0)}
b,button{padding:.6rem .8rem;background:#111d;color:white;font:600 14px system-ui}
b{position:absolute;top:8px;left:8px;max-width:45%;overflow-wrap:anywhere}b:last-of-type{right:8px;left:auto}
button{border:1px solid #999;cursor:pointer}button:hover{background:#393939}
i{position:absolute;inset:0 auto 0 var(--p);width:2px;background:white}
i:after{content:"↔";display:grid;place-items:center;position:absolute;left:1px;top:50%;transform:translate(-50%,-50%);width:38px;height:38px;border-radius:100%;background:white;color:#151515;font:22px system-ui}
input{position:absolute;inset:0;width:100%;height:100%;cursor:ew-resize;opacity:0;margin:0}
main:focus-within{outline:3px solid #cff772}footer{margin:1rem 0}p{line-height:1.5;color:#ccc}
</style>
<header><h1>{question}</h1><small>{size}</small></header>
<main><img alt="{rhs}" src="data:image/png;base64,{right}"><div id="left"><img alt="{lhs}" src="data:image/png;base64,{left}"></div>
<b data-label="{a}">{la}</b><b data-label="{b}">{lb}</b><i></i>
<input aria-label="{wipe}" type="range" value="50" min="0" max="100"></main>
<footer><span>{status}</span><div><button id="zoom" aria-pressed="false">{zoom}</button> <button id="reset">{reset}</button> <button id="names">{action}</button></div></footer>
<p>{help}</p>
<script>
const q=s=>document.querySelector(s), slide=q('input');
function change(){q('main').style.setProperty('--p',slide.value+'%')}
slide.oninput=change;const stage=q('main'),zoom=q('#zoom');
function magnify(on,x=50,y=50){
 stage.style.setProperty('--zoom',on?'2':'1');
 stage.style.setProperty('--x',x+'%');stage.style.setProperty('--y',y+'%');
 zoom.setAttribute('aria-pressed',String(on));zoom.textContent=on?'{fit}':'{zoom}';
}
zoom.onclick=()=>magnify(zoom.getAttribute('aria-pressed')!=='true');
stage.ondblclick=e=>{const r=stage.getBoundingClientRect();magnify(zoom.getAttribute('aria-pressed')!=='true',100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)};
q('#reset').onclick=()=>{slide.value=50;change();magnify(false)};
let shown={shown};
q('#names').onclick=()=>{shown=!shown;document.querySelectorAll('b').forEach((el,i)=>el.textContent=shown?el.dataset.label:['A','B'][i]);q('#names').textContent=shown?'{hide}':'{reveal}'};
</script></html>
"""


def encode(path):
    try:
        from PIL import Image, ImageOps
    except ImportError as err:
        raise ValueError("compare.py requires Pillow in the active Python environment") from err
    with Image.open(path) as source:
        if source.width * source.height > 16777216 or getattr(source, "n_frames", 1) != 1:
            raise ValueError("use a single capture under 16 MP")
        if source.mode not in ("RGB", "RGBA") or source.format not in ("PNG", "JPEG", "WEBP"):
            raise ValueError("use a display-referred 8-bit RGB PNG, JPEG or WebP capture")
        icc = source.info.get("icc_profile")
        if icc:
            raise ValueError("convert both inputs to untagged sRGB captures before comparing")
        oriented = ImageOps.exif_transpose(source)
        if "A" in oriented.getbands() and oriented.getchannel("A").getextrema() != (255, 255):
            raise ValueError("composite both captures on the same background first")
        image = oriented.convert("RGB")
        image.info.clear()
        data = BytesIO()
        image.save(data, format="PNG", compress_level=3)
        return image.size, base64.b64encode(data.getvalue()).decode("ascii")


def make(args):
    if args.out.suffix.lower() != ".html" or args.out.exists():
        raise ValueError("choose a new .html output file")
    (size, a), (other, b) = map(encode, (args.before, args.after))
    if size != other:
        raise ValueError("image dimensions differ. Recapture at matching resolution.")
    matched = verify(args.meta, IMAGE_KEYS, args.vary, size)
    ko = getattr(args, "lang", "en") == "ko"
    labels = list(args.labels or (["변경 전", "변경 후"] if ko else ["Before", "After"]))
    if args.blind and secrets.randbelow(2):
        a, b = b, a
        labels.reverse()
    status = "Recorded controls match" if matched else "Unverified controls · visual review only"
    if ko:
        status = "기록된 비교 조건 일치" if matched else "조건 미확인 · 화면 관찰용"
    if args.vary:
        status += (" · 변경한 항목 " if ko else " except ") + ", ".join(args.vary)
    words = (
        dict(
            lang="ko",
            title="전후 비교",
            reset="초기화",
            zoom="2배 확대",
            fit="화면에 맞춤",
            lhs="왼쪽 화면",
            rhs="오른쪽 화면",
            wipe="분할선 위치",
            hide="이름 숨기기",
            reveal="이름 확인",
            help="분할선을 끌거나 방향키로 움직여 보세요. 두 번 클릭하면 해당 위치를 확대합니다. 조건 검사는 기록된 값만 대조하며 모드와 이름은 제외합니다.",
        )
        if ko
        else dict(
            lang="en",
            title="Capture review",
            reset="Reset",
            zoom="Zoom 2×",
            fit="Fit",
            lhs="Left capture",
            rhs="Right capture",
            wipe="Wipe position",
            hide="Hide labels",
            reveal="Reveal labels",
            help="Drag the divider or use the arrow keys. Double-click to magnify a point. Only recorded controls are compared. Mode and label names are excluded.",
        )
    )
    question = args.question or ("어디가 달라졌나요?" if ko else "What actually changes?")
    fields = dict(
        left=a,
        right=b,
        question=escape(question),
        size=f"{size[0]} × {size[1]}",
        a=escape(labels[0]),
        b=escape(labels[1]),
        status=escape(status),
        la="A" if args.blind else escape(labels[0]),
        lb="B" if args.blind else escape(labels[1]),
        shown="false" if args.blind else "true",
        action=words["reveal" if args.blind else "hide"],
        **words,
    )
    html = re.sub(r"\{([a-z]+)\}", lambda m: fields.get(m[1], m[0]), TEMPLATE)
    with args.out.open("x", encoding="utf8", newline="\n") as f:
        f.write(html)
    return status


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("before", type=Path)
    p.add_argument("after", type=Path)
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--meta", nargs=2, type=Path, metavar=("LEFT", "RIGHT"))
    p.add_argument("--vary", action="append", default=[], metavar="LEAF.KEY")
    p.add_argument("--labels", nargs=2)
    p.add_argument("--lang", choices=("en", "ko"), default="en")
    p.add_argument("--question")
    p.add_argument(
        "--blind",
        action="store_true",
        help="Randomize sides once, hide labels. This is not a secure blind.",
    )
    args = p.parse_args()
    try:
        print(make(args))
    except (OSError, ValueError, RecursionError) as exc:
        p.exit(2, f"compare: {exc}\n")


if __name__ == "__main__":
    main()
