"""A click, a short return and the same input after losing an event."""
from pathlib import Path


def draw():
    rows = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 670" role="img" '
        'aria-labelledby="name detail">',
        '<title id="name">A trip that ends at two pixels</title>',
        '<desc id="detail">One press goes to two. Another goes to nine and returns to two. '
        'Keeping only the endpoints erases the distinction.</desc>',
        '<rect width="1120" height="670" fill="#FCF2DF"/>',
        '<rect width="1120" height="148" fill="#133C3C"/>',
    ]

    def label(x, y, msg, size=23, color="#153939", weight="normal", center="start"):
        rows.append(f'<text x="{x}" y="{y}" fill="{color}" text-anchor="{center}" '
                    f'font-size="{size}" font-weight="{weight}" font-family="Arial,sans-serif">'
                    f'{msg}</text>')

    label(48, 46, "SPOOL   /   PICKUP", 19, "#FDCE82", "bold")
    label(1070, 46, "ONE FINGER", 19, "#FDCE82", "bold", "end")
    label(48, 108, "How far did it go before you let go?", 49, "#FCF2DF", "bold")
    green, red = "#006B63", "#B54226"

    def px(x):
        return 316 + x * 65

    for x in range(11):
        x1 = px(x)
        label(x1, 194, str(x), 23, center="middle")
        rows.append(f'<path d="M{x1} 210 V535" stroke="#C4BCA7" stroke-dasharray="4 6"/>')
    label(48, 194, "CSS pixels", 22)
    for index, (tag, note, path) in enumerate([
        ("First tap", "Select", [0, 2]),
        ("Turn back", "Cancel", [0, 9, 2]),
        ("Lose the turn", "Select again", [0, 2]),
    ]):
        y = 254 + index * 114
        color = red if index == 1 else green
        label(48, y, tag, 27, weight="bold")
        label(48, y+32, note, 22, color)
        start = px(0)
        half = px(max(path))
        end = px(path[-1])
        rows.append(f'<circle cx="{start}" cy="{y}" r="9" fill="{color}"/>')
        pts = f'M{start} {y} H{half}'
        high = max(path)
        if len(path) > 2:
            pts += f' c28 0 28 36 0 36 H{end}'
            y += 36
        rows.append(f'<path d="{pts}" stroke="{color}" stroke-linecap="round" '
                    'stroke-width="7" fill="none"/>')
        rows.append(f'<circle cx="{end}" cy="{y}" r="10" stroke="{color}" '
                    'fill="#FCF2DF" stroke-width="6"/>')
        label(1070, y+8, f'{high} px', 25, color, "bold", "end")
    rows.append(f'<path d="M{px(6)} 210 V535" stroke="#133C3C" stroke-width="3" '
                'stroke-dasharray="9 5"/>')
    label(1070, 194, "Peak", 21, weight="bold", center="end")
    rows.append('<rect x="0" y="557" width="1120" height="113" fill="#E9DABF"/>')
    label(48, 605, "At 6 px of allowed movement, the release alone gives the wrong answer.", 26,
          weight="bold")
    label(48, 644, "The next tap can place an object you thought you had put back.", 23)
    return "\n".join(rows+["</svg>", ""])


if __name__ == "__main__":
    Path(__file__).with_name("distance.svg").write_bytes(draw().encode("utf8"))
