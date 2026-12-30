"""Read-only offline verification, Python 3.10+. MIT · Realism Lab contributors."""

from bisect import bisect_right
from collections import Counter
import csv
from fractions import Fraction as F
from html.parser import HTMLParser
import json
import re

from measure import ROOT, TABLES, body


def require(condition, label):
    if not condition:
        raise ValueError(label)


def rows(file):
    with (ROOT / (file + ".tsv")).open(encoding="utf-8", newline="") as source:
        return list(csv.DictReader(source, delimiter="\t"))


def contacts():
    # Use intervals between geometry and event boundaries. At the middle of
    # each open interval, independently clip every prism in x, y and z.
    def overlap(a, b, c, d):
        return max(0, min(b, d) - max(a, c))

    sums = Counter()
    events = {}
    for row in rows("support"):
        tray, rule, cup = (row[k] for k in ["tray", "rule", "cup"])
        slot = ["sun", "flower", "moon"].index(cup)
        t, c = int(row["cue_ms"]), int(row["clear_ms"])
        start = [6, 11, 16][slot] if tray != "bar" else 11
        edges = [F(start), F(7, 2) if tray == "catch" and slot == 2 else F(start)]
        boundaries = [104 - 4*q for q in edges]
        require(min(boundaries) == int(row["first_ms"]) and max(boundaries) == c, "footprint")
        events[tray, rule, cup] = t, c
        blocks = hover = 0
        for sample in range(100):
            tick = F(2*sample+1, 2)
            y = F(49, 10000) * max(0, tick - t)**2
            height = overlap(y-14, y, 0, 5)
            area = 0
            for near, q in zip([15, 4], edges):
                tip = q + tick / 4
                for xa in (near, -near - 7):
                    for za, zb in ((-50, -tip), (tip, 50)):
                        area += overlap(-26, 26, xa, xa+7) * overlap(-26, 26, za, zb)
            blocks += area*height > 0
            hover += not area and y == 0
        require((blocks, hover) == (int(row["intersect_ms"]), int(row["float_ms"])), "3D overlap")
        sums[tray, rule, "blocks"] += blocks
        sums[tray, rule, "hover"] += hover
    require([sums["catch", r, "blocks"] for r in ["stage", "all", "first", "last"]] == [50, 50, 50, 0],
            "equal total counterexample")
    require(sums["parallel", "stage", "hover"] == sums["parallel", "stage", "blocks"] == 40,
            "direction of error")
    for row in rows("phases"):
        key = row["tray"], row["rule"], row["cup"]
        lo, hi = sorted(events[key])
        dt = F(1000, int(row["hz"]))
        hits = []
        for phase in range(8):
            time = dt * phase / 8
            n = 0
            while time < hi:
                n += time > lo
                time += dt
            hits.append(n)
        require(hits == list(map(int, row["counts_by_phase"].split(","))), "presentation phase")
        require(hits.count(0) == int(row["missed_phases"]), "phase misses")
    return events


def colors():
    # Rebuild the second cross-section with complex rotation in rational pairs.
    # Check every cut pair and the stationary controls on the broad faces.
    def pigment(x, y, z):
        ramp = x - 48*(x//48)
        phase = (4*y + (48-2*ramp if ramp < 24 else 2*ramp-48) + z + F(1, 3)) % 64
        return bisect_right([17, 20, 30, 40, 44], phase)

    def moving(x, y, z, sign, t):
        a = F(t, 80)
        # (1 + ia)/(1 - ia). The two equations have a common denominator.
        u, v = y - a*z, z + a*y
        yy, zz = (u-a*v)/(1+a*a), (v+a*u)/(1+a*a)
        xx = x + F(3*t, 20) + F(sign*max(0, t-80), 10)
        return pigment(xx, yy + F(49*t*t, 10000), zz)

    for row in rows("grain"):
        part = row["surface"]
        age = int(row["age_ms"])
        method = row["method"]
        if part in ("fixed", "skin"):
            if method != "room" or part == "fixed" or age == 0:
                require(not int(row["wrong"]) and not int(row["shifted"]), "stationary coordinate")
            continue
        wrong = split = agree = 0
        x = 72 if part == "cut2" else 0
        q = age if method == "room" else 80 if x and method == "birth" else 0
        for y in range(-15, 16, 2):
            for z in range(-7, 8, 2):
                ideal = pigment(x,y,z)
                left = moving(x,y,z,-1,q) if x else ideal
                right = moving(x,y,z,1 if x else -1,q)
                wrong += int(left != ideal) + int(right != ideal)
                split += left != right
                agree += left == right != ideal
        require([wrong, split, agree] == [int(row[k]) for k in ["wrong", "pair_disagree", "pair_agree_wrong"]],
                "material correspondence")
        if x and method == "birth":
            require((split, agree) == (0, 100), "matching wrong color")
    for row in rows("core"):
        mismatch = row["surface"] != "skin" and ((row["stock"] == "through") != (row["filling"] == "pattern"))
        require(int(row["wrong"]) == (256 if mismatch else 0), "core material")


def front_face(age, width):
    """Back-project pixel centers to the second cut and check the open gap analytically."""
    from math import cos, sin, radians

    # This face is in front of the entire tray. Only its own tip can hide it.
    a, b = radians(27), radians(21)
    sa, ca, sb, cb = sin(a), cos(a), sin(b), cos(b)
    scale = width / 444
    X = 72 + 12 + (age-80)/20
    Y = 12 + 49*age**2 / 10000
    px = width/2 + scale*(ca*X - sa*80)
    py = width*3/8 + scale*(cb*(Y-54) + sb*(sa*X+ca*80))
    u = age / 80
    c, s = (1-u*u)/(1+u*u), 2*u/(1+u*u)
    gap = (age - 80)/5
    dy, dz = -gap*sb/(sa*cb), gap*ca/sa
    count = room = birth = 0

    def color(x, y, z):
        q = (4*y + 2*abs(x % 48 - 24) + z + 1/3) % 64
        return bisect_right([17, 20, 30, 40, 44], q)

    # Each projected half-extent is bounded by the 16 by 8 half-diagonal.
    margin = int(18*scale) + 2
    for i in range(int(px)-margin, int(px)+margin+1):
        Z = (ca*X - (i+.5-width/2)/scale)/sa
        for j in range(int(py)-margin, int(py)+margin+1):
            W = 54 + ((j+.5-width*3/8)/scale - sb*(sa*X+ca*Z))/cb
            y = c*(W-Y) + s*(Z-80)
            z = c*(Z-80) - s*(W-Y)
            if abs(y) > 16 or abs(z) > 8:
                continue
            if abs(y+c*dy+s*dz) < 16 and abs(z+c*dz-s*dy) < 8:
                continue
            count += 1
            true = color(72, y, z)
            room += color(X, W-12, Z-80) != true
            birth += color(84, 31.36-z, y) != true
    return count, room, birth


def views(events):
    seen = {}
    exact = {}
    source = rows("views")
    for row in source:
        tray, rule, clock, view = (row[k] for k in ("tray", "rule", "clock", "view"))
        tick, width, cue, wall = (int(row[k]) for k in ("tick_ms", "width", "cue_ms", "wall_ms"))
        require(events[tray, rule, "moon"][0] == cue, "moon trigger")
        require(width in (960, 320) and view in ("front", "rear"), "camera")
        allowed = {"wall": (0, 80, 140), "age": range(0,121,20)}
        require(tick in allowed[clock] and tick+(cue if clock == "age" else 0)==wall, "relative time")
        key = tray, rule, clock, tick, view, width
        require(key not in seen, "duplicate")
        data = list(map(int, list(row.values())[8:]))
        require(len(data)==8 and min(data)>=0 and sum(data[:4])<=width*width*3//4, "raster extent")
        for actual, limit in zip(data[4:], [data[1], data[2], data[3], data[3]]):
            require(actual<=limit, "visible count")
        age = wall - cue
        if age <= 0:
            require(not any(data[2:]), "before release")
        if age <= 80:
            require(data[3] == 0, "closed second cut")
        elif view == "front":
            if (age,width) not in exact:
                exact[age,width] = front_face(age, width)
            require((data[3],data[6],data[7])==exact[age,width], ("projected face", key))
        seen[key] = data
    require(len(seen)==480, "coverage schedule")
    for width, count, late in [(960,427,264), (320,47,32)]:
        def wrong(rule,clock,tick):
            return seen["catch",rule,clock,tick,"front",width][-1]
        require(wrong("first","wall",140)==late and wrong("last","wall",140)==0, "premature win")
        require(wrong("first","age",120)==wrong("last","age",120)==count, "equal exposure")
    return len(exact)


class Parser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
        self.labels = set()

    def handle_starttag(self, name, attrs):
        a = dict(attrs)
        require("src" not in a and not (name=="link" and "href" in a), "external resource")
        if name == "option":
            require(a["value"]==a["lang"], "option language")
            self.tags.append(a["lang"])
        for field in ("data-text", "data-label"):
            if field in a:
                self.labels.add(a[field])


def page():
    src=(ROOT / "index.html").read_text(encoding="utf-8")
    parser=Parser()
    parser.feed(src)
    data=re.search(r'<script id="words" type="application/json">(.+?)</script>',src,re.S)
    require(data is not None, "catalogue")
    languages=["en","ko","ja","zh-Hant","zh-Hans","fr","de","pt-BR","es"]
    texts=json.loads(data[1])
    require(set(languages)==set(texts) and parser.tags==languages, "picker")
    require(parser.labels<=texts["en"].keys(), "static labels")
    for book in texts.values():
        require(book.keys()==texts["en"].keys() and all(v.strip() for v in book.values()), "catalogue keys")
        for key,value in book.items():
            fields=lambda s: sorted(re.findall(r"\{\w+\}",s))
            require(fields(value)==fields(texts["en"][key]), "placeholders")
    for name, dims in [("bad.webp",(1280,960)),("panels.webp",(1288,968))]:
        d=(ROOT/name).read_bytes()
        require(d[:4]==b"RIFF" and d[8:12]==b"WEBP" and len(d)==int.from_bytes(d[4:8],"little")+8,
                "image integrity")
        if d[12:16] == b"VP8X":
            actual = tuple(int.from_bytes(d[i:i+3], "little")+1 for i in (24,27))
        else:
            require(d[12:16] == b"VP8 ", "image encoding")
            actual = tuple(int.from_bytes(d[i:i+2],"little")&16383 for i in (26,28))
        require(actual == dims, "image size")


if __name__=="__main__":
    for name, function in TABLES.items():
        require((ROOT/name).read_text(encoding="utf-8")==body(function), name)
    events=contacts()
    colors()
    checked=views(events)
    page()
    print(f"The Last Tooth verified {len(events)} releases, 72 material rows, 480 view records, "
          f"{checked} independent cut projections and 9 languages.")
