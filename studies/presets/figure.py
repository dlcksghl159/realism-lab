"""Draw the joint outcomes and the rows selected by one minimum suite."""
import argparse
import csv
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
INK, SOFT, PAPER, RED = "#123c46", "#45616c", "#fff9ed", "#bc402c"
TIDE = "#08746b"


def table(name):
    with (HERE / (name + ".tsv")).open(encoding="utf8") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def chart():
    shots = {(r["scene"],r["condition"],r["word"],r["edit"]): int(r["hit"]) for r in table("shots")}
    plan = next(r for r in table("suites") if r["suite"] == "pair06" and r["condition"] == "early")
    selected = plan["words"].split(",")
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="636" viewBox="0 0 1160 636" role="img" aria-labelledby="title desc">',
        '<title id="title">The same five settings miss every rescue at the earlier shutter.</title>',
        '<desc id="desc">Six rows show two shutter times and three kite flights across sixteen combinations. Reserve gains on thirteen shots at 350 milliseconds and eight at 200. Suite six captures three gains at 350 and none at 200.</desc>',
        f'<rect width="1160" height="636" rx="18" fill="{PAPER}"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]

    def text(x, y, line, size=18, fill=INK, weight=400, anchor="start"):
        out.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{fill}">{escape(line)}</text>')

    def mark(x, y, a, b):
        assert a <= b
        if a:
            out.append(f'<circle cx="{x}" cy="{y}" r="7" fill="{TIDE}"/>')
        elif b:
            out.append(f'<path d="M{x} {y-14}l11 14-11 14-11-14Z" fill="{RED}"/>')
        else:
            out.append(f'<path d="M{x-7} {y-7}l14 14m0 -14l-14 14" fill="none" stroke="{SOFT}" stroke-width="3"/>')

    text(36,42,"KITE FESTIVAL     /     CAMERA TEST",16,RED,700)
    text(36,86,"The same five settings can hide every gain",33,INK,700)
    for i, (a, b, label) in enumerate([(1,1,"Both center the kite"),(0,1,"Only Reserve"),(0,0,"Both miss")]):
        x = (48, 293, 491)[i]
        mark(x,126,a,b)
        text(x+21,132,label)
    out.append('<rect x="700" y="111" width="28" height="28" rx="6" fill="#f7d991"/>')
    text(741,132,"Suite 06 tests the shaded columns")
    text(36,189,"Settings",18,SOFT,700)
    for i, condition in enumerate(["primary","early"]):
        y = 229 + 174*i
        text(36,y,"350 ms" if i == 0 else "200 ms",20,INK,700)
        for j, (site, name) in enumerate(zip(["crane","vine","tide"],["Cranes","Wisteria","Tide"])):
            text(36,y+43+j*40,name)
    for j in range(16):
        x=207+59*j
        word=format(j,"04b")
        if word in selected:
            out.append(f'<rect x="{x-26}" y="160" width="52" height="370" rx="9" fill="#f7d991"/>')
        text(x,189,word,17,INK,700,"middle")
        for i, c in enumerate(["primary","early"]):
            for k, name in enumerate(["crane","vine","tide"]):
                a,b=(shots[name,c,word,e] for e in ("blend","reserve"))
                mark(x,266+i*174+k*40,a,b)

    out.append(f'<path d="M36 548H1120" stroke="{INK}" stroke-opacity=".35"/>')
    text(36,583,"Read the digits from left to right. A 1 means follow the group, include off-screen kites,",20,INK,700)
    text(36,610,"ride the high cable or release after marking. A 0 picks the other option.",20,INK)
    out.append("</g></svg>")
    return "\n".join(out)+"\n"


def check():
    assert (HERE / "chart.svg").read_text(encoding="utf8") == chart()


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    if parser.parse_args().write:
        (HERE / "chart.svg").write_bytes(chart().encode())
    check()
