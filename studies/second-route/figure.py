"""Draw one column per need, preserving the primary and stricter decisions."""

from html import escape
from analysis import CASES, HERE, METHODS, read, score
from scrutiny import review


def chart():
    _, primary, *_ = score()
    _, _, joint = review()
    paper = "#fcfaf2"
    ink = "#153a3e"
    light = "#4d6361"
    deep = "#00685f"
    ochre = "#b14923"
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1480" height="546" viewBox="0 0 1480 546" role="img" aria-labelledby="name note">',
        '<title id="name">Where did the first three choices include a usable check?</title>',
        '<desc id="note">Each column is one of 27 questions. A filled dot marks a check that all three readers accepted. A ring marks a match by the two original readers alone. The direct reader has twenty filled dots. The four automated lists each have between two and four. No list has a filled dot for 04, 05, 12, 14, 20 or 21. Exact item IDs are in reach.tsv.</desc>',
        f'<rect width="1480" height="546" fill="{paper}" rx="17"/>',
        '<g font-family="system-ui,Segoe UI,sans-serif">',
    ]

    def text(x, y, s, size=19, weight=450, fill=ink, anchor="start", space=0):
        out.append(
            f'<text x="{x}" y="{y}" font-weight="{weight}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" letter-spacing="{space}">{escape(s)}</text>'
        )

    def dot(x, y, kind):
        if kind == 2:
            out.append(f'<circle cx="{x}" cy="{y}" r="12" fill="{deep}"/>')
        elif kind == 1:
            out.append(
                f'<circle cx="{x}" cy="{y}" r="10" fill="{paper}" stroke="{ochre}" stroke-width="3.4"/>'
            )
        else:
            out.append(f'<path d="M{x - 5} {y}h10" stroke="#869e97" stroke-width="2.6"/>')

    def col(i):
        return 355 + 34 * i + (i // 3) * 10

    text(32, 55, "Which requests led to a test?", 35, 710)
    dot(728, 43, 2)
    text(754, 50, "Three readers", 20, 600)
    dot(967, 43, 1)
    text(992, 50, "Original two only", 20, 600)
    dot(1231, 43, 0)
    text(1252, 50, "No shared test", 20, 600)
    text(32, 146, "First three results", 21, 600)
    text(1400, 118, "All three", 17, 600, light, "middle")
    text(1400, 144, "of 27", 17, 600, light, "middle")
    text(311, 144, "N", 16, 600, light, "middle")
    for i, r in enumerate(read("requests")):
        x = col(i)
        if i % 3 == 0:
            text(x + 34, 104, r["edition"], 17, 690, light, "middle")
        text(x, 144, r["id"][1:], 16, 600, light, "middle")
        if not any(r["id"] in joint[m] for m in METHODS):
            out.append(
                f'<rect x="{x - 15}" y="156" width="30" height="284" rx="7" fill="#f2e2cc"/>'
            )
    for j, (name, m) in enumerate(
        zip(
            [
                "Local catalog",
                "English catalog",
                "English passages",
                "Plus search terms",
                "Direct reading",
            ],
            METHODS,
        )
    ):
        y = 185 + j * 56
        out.append(f'<path d="M32 {y - 28}H1448" stroke="#abbcaf" stroke-width="1"/>')
        text(32, y + 8, m, 21, 740, deep)
        text(73, y + 8, name, 21, 590)
        text(1400, y + 8, str(len(joint[m])), 24, 720, deep, "middle")
        for i, c in enumerate(CASES):
            dot(col(i), y, 2 if c in joint[m] else 1 if c in primary[m] else 0)
    out.append('<rect x="32" y="485" width="22" height="22" fill="#f2e2cc" rx="3"/>')
    text(67, 503, "No three-reader match on any list", 20, 600)
    text(
        1448,
        503,
        "AI judgments of excerpts   /   Each language has three different questions",
        19,
        480,
        light,
        "end",
    )
    return "\n".join(out + ["</g>", "</svg>"]) + "\n"


if __name__ == "__main__":
    import sys

    path = HERE / "map.svg"
    if sys.argv[1:] == ["--write"]:
        path.write_bytes(chart().encode())
    elif path.read_text(encoding="utf8") != chart():
        raise SystemExit("Rebuild map.svg")
