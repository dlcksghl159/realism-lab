"""Draw the planned intensity comparison directly from the DEMOS summary table."""
import csv
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent


def draw():
    with (HERE / "scores.tsv").open(encoding="utf-8", newline="") as stream:
        rows = {r["group"]: r for r in csv.DictReader(stream, delimiter="\t")
                if r["method"] == "intensity"}
    ink, soft, green, red = "#152e35", "#486268", "#006b65", "#ac341f"
    out = ['<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc"',
           ' width="1080" height="660" viewBox="0 0 1080 660">',
           '<title id="title">Choosing the most intense view instead of fixed 45 degrees</title>',
           '<desc id="desc">Recognition rose by 2.19 percentage points across five expressions '
           'and fell by 4.05 on neutral. Counts compare the same take at both angles.</desc>',
           '<rect width="1080" height="660" fill="#f6f3e9"/>',
           '<g font-family="Arial,Helvetica,sans-serif">']

    def label(x, y, value, size=19, color=ink, weight=400, align="start"):
        out.append(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" '
                   f'fill="{color}" text-anchor="{align}">{escape(str(value))}</text>')

    def box(x, y, width, height, color):
        out.append(f'<rect x="{x}" y="{y}" width="{width}" height="{height}" fill="{color}"/>')

    label(32, 49, "Which view helped people read the gesture?", 34, ink, 700)
    label(33, 85, "Most intense view of each take compared with a fixed 45° view", 22, soft)
    box(33, 110, 1014, 1, "#acbcb6")
    label(33, 146, "Expression", 19, ink, 700)
    label(221, 146, "Takes", 18, ink, 700, "end")
    mid, unit = 487, 39
    label(mid, 146, "Recognition change in percentage points", 19, ink, 700, "middle")
    label(896, 146, "Takes by recognition score", 19, ink, 700, "middle")
    for x, text in [(791, "Higher"), (896, "Same"), (1001, "Lower")]:
        label(x, 177, text, 17, soft, 400, "middle")
    box(19, 450, 1042, 58, "#e0ede5")
    box(19, 517, 1042, 58, "#f6e3d9")
    for v in (-4, -2, 0, 2, 4):
        x = mid + v * unit
        box(x, 192, 1 if v else 2, 383, "#cad3c9" if v else "#79908b")
        label(x, 177, f"{v:+d}".replace("-", "−") if v else "0", 17, soft, 400, "middle")
    for n, (key, name) in enumerate([("Happiness", "Happy"), ("Sadness", "Sad"),
                                     ("Anger", "Angry"), ("Fear", "Fearful"),
                                     ("Disgust", "Disgusted"), ("five", "Five together"),
                                     ("Neutral", "Neutral")]):
        y = 219 + 51 * n if n < 5 else (479 if n == 5 else 546)
        row = rows[key]
        value = float(row["vs45_pp"])
        weight = 700 if n >= 5 else 400
        accent = green if value > 0 else red
        label(33, y + 7, name, 20, ink, weight)
        label(221, y + 7, row["takes"], 19, soft, weight, "end")
        width = round(abs(value * unit), 2)
        start = mid if value > 0 else round(mid - width, 2)
        box(start, y - 9, width, 18, accent)
        label(round(mid + (width + 9) * (1 if value > 0 else -1), 2), y + 7,
              f"{value:+.2f}".replace("-", "−"), 19, accent, 700, "start" if value > 0 else "end")
        for x, col in [(791, "win45"), (896, "tied45"), (1001, "loss45")]:
            label(x, y + 7, row[col], 20, ink, weight, "middle")
    label(33, 607, "The five expressions have equal weight in the mean. Counts include every take once.", 18, soft)
    label(33, 636, "Same includes takes where both choices used 45°. Data from Zhang et al., DEMOS, CC BY 4.0.", 17, soft)
    out.append("</g></svg>")
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    (HERE / "views.svg").write_text(draw(), encoding="utf-8", newline="\n")
