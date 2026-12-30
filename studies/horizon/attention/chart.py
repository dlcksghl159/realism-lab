"""Draw the first burst in the two-view example using the actual cache trace."""

from pathlib import Path
from replay import stage, run


def diagram():
    buf = [
        '<svg viewBox="0 0 1000 666" width="1000" height="666" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="name desc">',
        '<title id="name">Five signs share four updates per frame</title>',
        '<desc id="desc">In the first burst the distance rule loses signs 15 and 20. Protecting the start leaves them stuck. Protecting the release as well leaves a single stale sign on frame 8.</desc>',
        '<rect width="1000" height="666" fill="#fcfaf4"/>',
        '<g font-family="Arial, sans-serif" fill="#1e2824">',
    ]

    def text(x, y, value, size=16, color="#172421", weight=500, anchor="start"):
        buf.append(
            f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{color}">{value}</text>'
        )

    def mark(x, y, k):
        if k == "old":
            buf.append(f'<path d="M{x - 13} {y + 7}l13 -15 13 15Z" fill="#c04b0d"/>')
        elif k == "now":
            buf.append(
                f'<rect x="{x - 16}" y="{y - 7}" width="32" height="14" rx="3" fill="#08675d"/>'
            )
        elif k == "miss":
            buf.append(
                f'<path d="M{x - 7} {y - 6}l14 12m-14 0 14 -12" fill="none" stroke="#8a3963" stroke-width="3"/>'
            )
        else:
            buf.append(f'<circle cx="{x}" cy="{y}" r="2" fill="#abaeaa"/>')

    text(35, 38, "REALISM LAB    /    POSE UPDATES", 14, "#08675d", 700)
    text(35, 85, "Five signs. Four updates per frame.", 41, weight=700)
    text(
        35,
        117,
        "All five signals are active only on frames 6 and 7. Each row follows one actor.",
        20,
    )
    for x, k, name in [
        (354, "now", "Current"),
        (523, "miss", "Missing"),
        (703, "old", "Out of date"),
        (890, "off", "Off"),
    ]:
        mark(x, 158, k)
        text(x + 23, 164, name, 17)

    def across(t):
        return 288 + 42 * (t - 4)

    text(248, 202, "Frame", 15, "#45514b", 600, "end")
    trace = stage(24, 3, 2, 0, 6)
    actors = trace[6][1][:5]
    for t in range(4, 20):
        text(
            across(t),
            202,
            t,
            15,
            "#08675d" if t in (6, 7) else "#4e554e",
            700,
            "middle",
        )
    for k, (policy, label, sub) in enumerate(
        [
            ("near", "Near focus", "Select by distance"),
            ("onset", "Start", "Refresh at activation"),
            ("both", "Start + end", "Also clear old signs"),
        ]
    ):
        y0 = 218 + k * 139
        buf.append(f'<path d="M35 {y0}h930" stroke="#cdd2c8" stroke-width="1"/>')
        buf.append(
            f'<rect x="{across(6) - 21}" y="{y0 + 1}" width="84" height="137" fill="#e6eddf"/>'
        )
        text(35, y0 + 62, label, 24, weight=700)
        text(35, y0 + 88, sub, 16, "#4e554e")
        history = {}
        run(trace, 4, 5, 2, policy, history=history)
        for i, actor in enumerate(actors):
            y = y0 + 24 + i * 23
            text(247, y + 5, str(actor).zfill(2), 15, "#4e554e", 600, "end")
            for t in range(4, 20):
                actual, shown, _ = history[t, actor]
                kind = (
                    ("now" if actual == shown else "miss")
                    if actual
                    else ("old" if shown else "off")
                )
                mark(across(t), y, kind)
    buf.append("</g></svg>")
    return "\n".join(buf) + "\n"


if __name__ == "__main__":
    Path(__file__).with_name("signs.svg").write_bytes(diagram().encode())
