"""Make two illustrated plates and two native RGB strips from the small archive."""

import argparse
from base64 import b64encode
from pathlib import Path
import struct
from zipfile import ZipFile
import zlib

HERE = Path(__file__).resolve().parent
SLATE = bytes.fromhex("2c3a40")


def png(width, rows):
    def chunk(tag, data):
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data))
        )

    raw = b"".join(b"\x00" + r for r in rows)
    assert len(raw) == (3 * width + 1) * len(rows)
    header = struct.pack(">IIBBBBB", width, len(rows), 8, 2, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", header)
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )


def open_svg(height, title, description):
    return [
        f"""<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="{height}" viewBox="0 0 1080 {height}" role="img" aria-labelledby="title desc">
<title id="title">{title}</title>
<desc id="desc">{description}</desc>
<style>
  text {{ font-family:'Segoe UI', Arial, sans-serif; fill:#193f42; font-size:21px }}
  .big {{ font-size:36px; font-weight:700 }}
  .head {{ font-size:24px; font-weight:700 }}
  .cap {{ font-size:17px; font-weight:700; letter-spacing:1.4px; fill:#576f68 }}
  .small {{ font-size:19px }}
  .reverse {{ fill:#fff6df }}
  .gold {{ fill:#ffd990 }}
  .cell {{ stroke:#2c3a40; stroke-width:1.3 }}
</style>
<rect width="1080" height="{height}" rx="20" fill="#f7efdb"/>
<text x="32" y="51" class="big">{title}</text>"""
    ]


def save_svg(directory, name, body):
    (directory / name).write_bytes(("\n".join(body + ["</svg>", ""])).encode("utf-8"))


def rows(frame, n, scale=1):
    line = n * 4
    return [
        b"".join(frame[k : k + 3] * scale for k in range(j, j + line, 4))
        for j in range(0, n * line, line)
        for _ in range(scale)
    ]


def draw_pair(directory):
    page = open_svg(
        670,
        "Can two frozen dots hide a step?",
        "Wide pose 10 and touchdown 12 at two sizes. The 24 pixel images differ in seven cells of their lower masks despite identical sole cells. At 48 pixels the masks differ in 32 cells.",
    )
    page.append("""<text x="33" y="85">Same two drawings. Each square shows a complete frame, enlarged without smoothing.</text>
<text x="147" y="126" class="cap">10 · WIDE</text>
<text x="377" y="126" class="cap">12 · TOUCHDOWN</text>
<text x="616" y="126" class="cap">LOWER QUARTER · MASK OVERLAY</text>""")
    keys = ["243239", "f7ab62", "58dac1", "f8efd8"]
    with ZipFile(directory / "plates.zip") as archive:
        for j, n in enumerate((24, 48)):
            poses = {
                k: archive.read(f"{n}-0-13-{k:02d}.rgba")
                for k in (0, 8, 10, 12, 20, 22)
            }
            # No interpolation or borders inside a square. The native strips preserve every byte.
            strip = [SLATE * (6 * n + 5 * 4)] * 3
            strip += [
                (SLATE * 4).join(line)
                for line in zip(*(rows(im, n) for im in poses.values()))
            ]
            strip += [SLATE * (6 * n + 5 * 4)] * 3
            (directory / f"wide{n}.png").write_bytes(png(6 * n + 20, strip))
            y = 144 + j * 234
            page.append(
                f'<rect x="18" y="{y}" width="1044" height="216" rx="15" fill="#2c3a40"/>'
            )
            page.append(f'<text x="42" y="{y + 98}" class="big gold">{n}</text>')
            page.append(f'<text x="45" y="{y + 128}" class="reverse">px</text>')
            for x, k in ((105, 10), (352, 12)):
                src = b64encode(png(192, rows(poses[k], n, 192 // n))).decode("ascii")
                page.append(
                    f'<image x="{x}" y="{y + 10}" width="192" height="192" xlink:href="data:image/png;base64,{src}"/>'
                )
            page.append(
                f'<path d="M330 {y + 24}v168M577 {y + 24}v168" stroke="#566568"/>'
            )
            change = 0
            step = 432 // n
            page.append(
                f'<rect x="610" y="{y + 20}" width="432" height="108" rx="5" fill="#{keys[0]}"/>'
            )
            for i in range(3 * n * n // 4, n * n):
                cell = (poses[10][i * 4 + 3] >= 128) + 2 * (poses[12][i * 4 + 3] >= 128)
                if cell:
                    change += cell != 3
                    x0 = 610 + i % n * step
                    y0 = y + 20 + (i // n - 3 * n // 4) * step
                    page.append(
                        f'<rect x="{x0}" y="{y0}" width="{step}" height="{step}" class="cell" fill="#{keys[cell]}"/>'
                    )
            sole = "Same two sole cells" if n == 24 else "Both sole cells move"
            page.append(
                f'<text x="616" y="{y + 162}" class="head reverse">{change} cells change</text>'
            )
            page.append(f'<text x="616" y="{y + 192}" class="small gold">{sole}</text>')
    for x, key, label in [(40, 1, "10 only"), (248, 2, "12 only"), (454, 3, "Both")]:
        page.append(
            f'<rect x="{x}" y="621" width="23" height="23" rx="5" stroke="#244346" fill="#{keys[key]}"/>'
        )
        page.append(f'<text x="{x + 35}" y="640">{label}</text>')
    page.append(
        '<text x="620" y="640" class="small">The tail also reaches this band.</text>'
    )
    save_svg(directory, "pair.svg", page)


def draw_timing(directory):
    page = open_svg(
        515,
        "Can the holds give it away?",
        "The original wide cut and its reverse have identical hold lengths after rotating the loop. Delaying the third drawing by a tick makes the complete patterns distinguishable.",
    )
    page.append(
        '<text x="33" y="87">Each block lasts one drawing. Hide the art and count the ticks until the next change.</text>'
    )
    for j, (title, durations, score) in enumerate(
        (
            ("Wide cut", [8, 2, 2, 8, 2, 2], "24 of 24"),
            ("Move the third start one tick later", [8, 3, 1, 8, 2, 2], "0 of 24"),
        )
    ):
        y = 138 + j * 163
        back = durations[:1] + durations[:0:-1]
        page.append(f'<text x="33" y="{y}" class="head">{title}</text>')
        for row, arr in enumerate((durations, back)):
            line = y + 17 + row * 43
            label = ("Forward", "Reverse")[row]
            page.append(f'<text x="34" y="{line + 26}" class="small">{label}</text>')
            x = 138
            for k, duration in enumerate(arr):
                width = 30 * duration
                color = "#276762" if duration == durations[k] == back[k] else "#a44a29"
                page.append(
                    f'<rect x="{x}" y="{line}" width="{width - 3}" height="37" rx="6" fill="{color}"/>'
                )
                page.append(
                    f'<text x="{x + width / 2 - 1}" y="{line + 26}" text-anchor="middle" class="reverse">{duration}</text>'
                )
                x += width
        page.append(f'<text x="892" y="{y + 51}" class="head">{score}</text>')
        page.append(f'<text x="892" y="{y + 82}" class="small">entries match</text>')
    page.append("""<path d="M34 263h1012" stroke="#c5b8a5"/>
<rect x="22" y="428" width="1036" height="65" rx="12" fill="#d6e8d7"/>
<text x="43" y="468">Across four ticks, both cuts still match a reverse at all 24 entries.</text>""")
    save_svg(directory, "holds.svg", page)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=HERE)
    directory = parser.parse_args().data
    draw_pair(directory)
    draw_timing(directory)
