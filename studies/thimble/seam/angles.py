"""Regenerate the paper plot from the recorded first surfaces."""
from pathlib import Path
import sys

from check import AZ, EL, cameras, contacts, data


HERE = Path(__file__).resolve().parent


def plot():
    hits = cameras(data("rays", None), contacts(data("poses", None)))
    doc = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1184 820" width="1184" height="820" role="img" aria-labelledby="title desc">',
           '<title id="title">Which take shows more of the top crossing?</title>',
           '<desc id="desc">Extra hits on the upper threads for A compared to B per 720 rays. A wins at 29 camera positions, B wins at all six elevated to 70 degrees, and one has no hits in either version.</desc>',
           '<rect width="1184" height="820" fill="#fff7e9"/>',
           '<g font-family="DejaVu Sans, Arial, sans-serif" fill="#102e31">']

    def words(x, y, s, size=22, align="middle", color="#153b3d", weight="400"):
        doc.append(f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{align}" '
                   f'fill="{color}" font-weight="{weight}">{s}</text>')

    words(44, 64, "When does the comparison reverse?", 40, "start", weight="700")
    words(45, 108, "Extra hits on the upper threads in A compared with B, per 720 sight lines", 23, "start")
    words(45, 179, "Elevation", 22, "start")
    words(184, 179, "Angle around the bench", 22, "start")
    for i, a in enumerate(AZ):
        x = 184+i*157
        words(x+74, 225, str(a)+"°", 24)
        for j, b in enumerate(reversed(EL)):
            y = 244+j*76
            if not i:
                words(96, y+43, str(b)+"°", 25)
            delta = hits["A"][a,b]["Y"] - hits["B"][a,b]["Y"]
            label = f"{delta:+}".replace("-", "−") if delta else "0"
            ink = "#145451" if delta > 0 else "#9e412c" if delta < 0 else "#e3dcca"
            highlight = ' stroke="#eaa93d" stroke-width="5"' if (a,b) in [(53,9),(53,70)] else ""
            doc.append(f'<rect x="{x}" y="{y}" width="148" height="67" rx="4" fill="{ink}"{highlight}/>')
            words(x+74, y+43, label, 28, color="#fffaf1" if delta else "#123033", weight="700")
    words(45, 754, "+   More in A", 23, "start", "#145451", "700")
    words(288, 754, "−   More in B", 23, "start", "#9e412c", "700")
    words(535, 754, "0   Neither", 23, "start")
    words(801, 754, "Gold marks both views", 23, "start")
    doc.append('</g></svg>')
    return "\n".join(doc)+"\n"


if __name__ == "__main__":
    out = HERE / "angles.svg"
    svg = plot()
    if sys.argv[1:] == ["--write"]:
        out.write_bytes(svg.encode("utf-8"))
    elif svg != out.read_text(encoding="utf-8"):
        raise SystemExit("Plot differs from the saved observations")
