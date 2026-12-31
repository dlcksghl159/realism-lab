"""Draw the two-archive comparison of views chosen by earlier recognition."""
import csv
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent


def draw():
    with (HERE / "transfer.tsv").open(encoding="utf-8", newline="") as stream:
        rows = {(r["archive"], r["omit"]): r for r in csv.DictReader(stream, delimiter="\t")
                if r["method"] == "recognition" and r["group"] == "shared"}
    ink, soft, paper = "#152e35", "#486268", "#f6f3e9"
    green, red, gold = "#006b65", "#ac341f", "#ffd476"
    out = ['<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc"',
           ' width="1080" height="708" viewBox="0 0 1080 708">',
           '<title id="title">Angles chosen from earlier recognition scores</title>',
           '<desc id="desc">Recognition improved against both fixed cameras on average in each '
           'archive. In S1, actor F alone lost 0.89 points to front. Actor M alone lost 3 points '
           'to the fixed 45 degree view. S1 uses the printed labels.</desc>',
           '<g font-family="Arial,Helvetica,sans-serif">']

    def label(x, y, value, size=20, color=ink, weight=400, align="start"):
        out.append(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" '
                   f'fill="{color}" text-anchor="{align}">{escape(str(value))}</text>')

    def box(x, y, w, h, color):
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>')

    box(0, 0, 1080, 708, paper)
    box(0, 0, 1080, 186, ink)
    label(32, 58, "Which angle will help the next actor?", 39, paper, 700)
    label(34, 104, "We chose the view with the best earlier recognition score.", 23, paper)
    label(34, 148, "In S1 we used front for happy and sad, 45° for angry.", 23, gold, 700)
    # Original overhead diagram. The two cameras face the same mark.
    out.extend([
        '<path d="M811 135 A97 97 0 0 0 908 38" stroke="#73928e" fill="none" '
        'stroke-width="2" stroke-dasharray="4 5"/>',
        f'<path d="M811 135 V38 L880 107" stroke="{gold}" stroke-width="2.5" fill="none"/>',
        '<ellipse cx="811" cy="38" rx="35" ry="12" fill="#89bbb0"/>',
        f'<circle cx="811" cy="38" r="17" fill="{paper}" stroke="{ink}" stroke-width="3"/>',
        f'<path d="M804 50 L811 59 L818 50" fill="{paper}"/>',
    ])
    for angle in (0, -45):
        out.append(f'<g transform="rotate({angle} 811 38)" fill="{gold}">'
                   f'<rect x="791" y="136" width="40" height="24" rx="4" stroke="{ink}" '
                   f'stroke-width="3"/><path d="M799 122 H823 L818 133 H804 Z"/></g>')
    label(781, 155, "Front", 20, paper, 700, "end")
    label(919, 122, "45°", 21, paper, 700)

    label(33, 225, "Change in recognition", 23, ink, 700)
    label(33, 253, "Percentage points", 19, soft)
    label(33, 302, "Performances", 19, ink, 700)
    label(236, 302, "Takes", 19, ink, 700, "end")
    box(21, 385, 1038, 217, "#e2ede6")
    box(255, 305, 1, 297, "#b6c8bf")
    box(656, 226, 1, 376, "#b6c8bf")
    unit = 21
    for mid, name in [(418, "Against fixed 45°"), (819, "Against fixed front")]:
        label(mid + 37, 245, name, 23, ink, 700, "middle")
        for tick in (-3, 0, 3, 6):
            x = mid + tick * unit
            box(x, 303, 2 if not tick else 1, 299, "#768e89" if not tick else "#c3d1c9")
            shown = f"{tick:+d}".replace("-", "−") if tick else "0"
            label(x, 289, shown, 18, soft, 400, "middle")
    groups = [(346, "DEMOS", "none", "DEMOS"), (423, "S1", "none", "S1 together"),
              (494, "S1", "M", "F alone"), (565, "S1", "F", "M alone")]
    out.append('<path d="M40 447 V565 H54 M40 494 H54" stroke="#78918b" fill="none" stroke-width="2"/>')
    for y, archive, omit, name in groups:
        row = rows[archive, omit]
        label(33 if omit == "none" else 66, y + 8, name, 23, ink, 700)
        label(236, y + 8, row["takes"], 22, soft, 400, "end")
        for mid, key in [(418, "vs45_pp"), (819, "vs0_pp")]:
            delta = float(row[key])
            color = green if delta > 0 else red
            width = round(abs(delta) * unit, 2)
            x = round(mid + (width if delta > 0 else -width), 2)
            box(min(x, mid), y - 12, width, 24, color)
            label(round(x + (10 if delta > 0 else -10), 2), y + 8,
                  f"{delta:+.2f}".replace("-", "−"), 22, color, 700,
                  "start" if delta > 0 else "end")
    label(33, 639, "Each expression carries equal weight. The rule loses to front for F and to 45° for M.", 22, ink, 700)
    label(33, 677, "Zhang et al., DEMOS  ·  Alaerts et al., Table S1, printed labels  ·  CC BY 4.0  ·  New comparisons", 18, soft)
    out.append("</g></svg>")
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    (HERE / "comparison.svg").write_text(draw(), encoding="utf-8", newline="\n")
