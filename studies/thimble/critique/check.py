"""Render the four selections and check the links back to the original cards."""
import argparse
import csv
from pathlib import Path
import re
import string

HERE = Path(__file__).resolve().parent
LETTERS = string.ascii_uppercase[:12]
SOURCES = {"Game art": "KFAJ", "Experiments with human judgments": "BIGC",
           "Physical performance and the stage": "DHLE"}
INK, PAPER, MUTED = "#1b363a", "#fbf4e1", "#586863"
RUST, GREEN = "#9b331f", "#146259"


def selections():
    with (HERE / "choices.tsv").open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f, delimiter="\t"))
    assert [(r["priority"], r["order"]) for r in rows] == [
        ("art", "A-L"), ("check", "L-A"), ("art", "L-A"), ("check", "A-L")]
    for row in rows:
        assert len(row["choices"]) == len(set(row["choices"])) == 3
        assert len(row["pass"]) == 1 and row["pass"] not in row["choices"]
        assert set(row["choices"] + row["pass"]) <= set(LETTERS)
    coverage = [sum(bool(set(row["choices"]) & set(group)) for group in SOURCES.values()) for row in rows]
    assert coverage == [3, 3, 3, 2]
    assert [r["choices"] for r in rows] == ["BLJ", "LAI", "BLJ", "LKF"]
    assert [r["pass"] for r in rows] == list("CCCH")
    assert all(set(a["choices"]) & set(b["choices"]) == {"L"}
               for a, b in zip(rows[::2], rows[1::2]))
    return rows


def chart(rows):
    t = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 594" width="1200" height="594" '
         'role="img" aria-labelledby="title desc">',
         '<title id="title">Same twelve questions, four shortlists</title>',
         '<desc id="desc">Both art readers chose B, L and J. The readers looking for a repeatable '
         'check chose L, A and I or L, K and F. Only L appears in all four.</desc>',
         '<rect width="1200" height="594" fill="#fbf4e1"/>',
         '<path d="M18 18H1182V576H18Z" stroke="#bd976d" stroke-width="2" '
         'stroke-dasharray="7 6" fill="none"/>']
    add = t.append

    def word(x, y, value, size=23, fill=INK, anchor="start", weight=600, face="Arial,sans-serif"):
        add(f'<text x="{x}" y="{y}" text-anchor="{anchor}" fill="{fill}" font-family="{face}" '
            f'font-weight="{weight}" font-size="{size}">{value}</text>')

    word(55, 73, "What would you make first?", 41, face="Georgia,serif")
    word(1145, 66, "12 CARDS   /   3 PLACES", 18, MUTED, "end")
    word(56, 115, "Numbers give the order of the picks. A cross marks one question the reader set aside.",
         21, MUTED, weight=400)
    word(56, 175, "PRIORITY", 16, MUTED)
    word(259, 175, "ORDER", 16, MUTED, "middle")
    for col, card in enumerate(LETTERS):
        x = 353 + 69*col
        if card == "L":
            add(f'<rect x="{x-32}" y="140" width="64" height="333" rx="25" fill="#f8deac"/>')
        word(x, 177, card, 23, INK, "middle")
    for i, row in enumerate(rows):
        y = 222 + 66*i + 20*(i//2)
        color = RUST if row["priority"] == "art" else GREEN
        word(56, y+8, "Art direction" if color == RUST else "Repeatable test", 20, color)
        word(259, y+7, row["order"].replace("-", " → "), 19, INK, "middle", 400)
        for col, card in enumerate(LETTERS):
            x = 353 + 69*col
            if card in row["choices"]:
                rank = row["choices"].index(card)+1
                fill, text = (color, PAPER) if rank == 1 else (PAPER, color)
                add(f'<circle cx="{x}" cy="{y}" r="23" stroke="{color}" stroke-width="2" fill="{fill}"/>')
                word(x, y+8, rank, 24, text, "middle")
            elif row["pass"] == card:
                add(f'<path d="M{x-9} {y-9}l18 18m0 -18l-18 18" stroke="{color}" '
                    'stroke-width="4" stroke-linecap="round"/>')
            else:
                add(f'<circle cx="{x}" cy="{y}" r="3" fill="#bcae94"/>')
    add('<path d="M53 331H1145 M53 490H1145" stroke="#bd976d" stroke-width="1"/>')
    word(56, 539, "B   A stitch slips", 24, RUST)
    word(362, 539, "L   Where does the effort of a pull show?", 24)
    word(1145, 538, "FOUR AI READERS", 17, MUTED, "end")
    add("</svg>")
    return "\n".join(t) + "\n"


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--write", action="store_true")
    rows = selections()
    cards = (HERE / "cards.md").read_text(encoding="utf8")
    refs = (HERE / "sources.md").read_text(encoding="utf8")
    assert re.findall(r"^\*\*([A-L])\*\* ·", cards, re.M) == list(LETTERS)
    for title, seq in SOURCES.items():
        part = refs.split("\n## " + title + "\n")[1].split("\n## ")[0]
        assert re.findall(r"^### [1-4] · ([A-L]) ·", part, re.M) == list(seq)
    picture = chart(rows)
    path = HERE / "choices.svg"
    if cli.parse_args().write:
        path.write_bytes(picture.encode())
    else:
        assert picture == path.read_text(encoding="utf8")
    print("12 questions. Four selections. Two pairs with opposite orders. Shared firsts B and L.")


if __name__ == "__main__":
    main()
