"""Read-only audit of Thimble's source plates, cues, pair balance and study tables. MIT."""
from base64 import b64decode
from collections import Counter
import csv
from decimal import Decimal
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
WIN = HERE.parent / "windows"
LANGS = "en ko ja zh-Hans zh-Hant es pt-BR de fr".split()
SLATE = bytes.fromhex("2c3a4000")
POSES = (0, 4, 8, 10, 12, 16, 20, 22)
T = range(24)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.data = None
        self.ids = set()
        self.languages = []
        self.links = set()
        self.inside = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        assert not any(k in a for k in ("src", "srcset", "action"))
        if tag == "a":
            self.links.add(a["href"])
        if "id" in a:
            assert a["id"] not in self.ids
            self.ids.add(a["id"])
        if tag == "option" and "lang" in a:
            assert a["value"] == a["lang"]
            self.languages.append(a["value"])
        if tag == "script" and a.get("id") == "plates":
            self.inside = True

    def handle_data(self, data):
        if self.inside:
            self.data = json.loads(data)

    def handle_endtag(self, tag):
        if tag == "script":
            self.inside = False


def read_page():
    page = Page()
    page.feed((HERE/"index.html").read_text(encoding="utf-8"))
    page.close()
    assert page.languages == LANGS
    assert page.links == {
        "https://dlcksghl159.github.io/realism-lab/",
        "https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/windows/",
    }
    data = page.data
    assert data["wide"] == [0, 8, 10, 12, 20, 22]
    assert data["close"] == [0, 4, 8, 12, 16, 20]
    assert len(data["art"]) == 32
    return data


def decode(value):
    encoded = iter(b64decode(value, validate=True))
    result = bytearray()
    for tag in encoded:
        count = tag % 128 + 1
        if tag < 128:
            result.extend(next(encoded) for _ in range(4*count))
        else:
            result.extend(SLATE*count)
    return bytes(result)


def read_art(data):
    source = json.loads((HERE.parent/"studio"/"poses.json").read_bytes(), parse_float=Decimal)
    poses = {p["step"]: p for p in source if p["action"] == "run"}
    result = {}
    with ZipFile(WIN/"plates.zip") as archive:
        digest = sha256()
        for name in sorted(archive.namelist()):
            digest.update(archive.read(name))
        assert digest.hexdigest() == "1cb6028e04195f23b51e09739326a40d637d231adb5d3323da60dfc200f69d66"
        for n in (24, 48):
            for q in (0, 1):
                for t in POSES:
                    embedded = data["art"][f"{n}.{q}.{t}"]
                    dots = [0]*(n*n)
                    for side in ("near", "far"):
                        x, _, z = poses[t][side]
                        col = int((426+6*x)*n/Decimal(768)+Decimal(q)/4)
                        row = int((666-6*z)*n/Decimal(768))
                        assert row >= 3*n//4
                        dots[row*n+col] += 1
                    expected = Counter(embedded["dots"])
                    assert len(embedded["dots"]) == 2
                    assert [expected[i] for i in range(n*n)] == dots
                    for seed in (13, 307):
                        raw = decode(embedded[str(seed)])
                        assert raw == archive.read(f"{n}-{q}-{seed}-{t:02d}.rgba")
                        assert len(raw) == 4*n*n
                        mask = bytes(v >= 128 for v in raw[3::4])
                        rgb = tuple(raw[i:i+3] for i in range(0, len(raw), 4))
                        result[n, q, seed, t] = dict(rgb=rgb, whole=mask,
                            lower=mask[3*n*n//4:], soles=bytes(dots))
    return result


def table(name):
    with (WIN/name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def strip(cut, holds):
    if cut == "close":
        return [0]*4+[4]*4+[8]*4+[12]*4+[16]*4+[20]*4
    assert cut == "wide"
    if holds == "equal":
        return [0]*4+[8]*4+[10]*4+[12]*4+[20]*4+[22]*4
    assert holds == "original"
    return [0]*8+[8]*2+[10]*2+[12]*8+[20]*2+[22]*2


def matches(windows):
    return sum((Counter(windows) & Counter(w[::-1] for w in windows)).values())


def verify_matches(art):
    rows = table("matches.tsv")
    assert len(rows) == 128
    for row in rows:
        n, q, m = (int(row[k]) for k in ("size", "rightQuarters", "ticks"))
        frames, cue = strip(row["cut"], row["holds"]), row["cue"]
        for seed in (13, 307):
            # A label here stands for a complete byte-exact image in a single cue.
            book = {}
            labels = []
            for t in frames:
                patch = art[n, q, seed, t][cue]
                labels.append(book.setdefault(patch, len(book)))
            windows = [tuple((labels*2)[i:i+m]) for i in T]
            assert matches(windows) == int(row[f"paired{seed}"])
            if cue == "rgb":
                assert len(book) == 6
                assert matches(windows) == sum(len(set(w)) == 1 for w in windows)
    for n, expected in [(24, (192, 12, 7, 0)), (48, (668, 86, 32, 4))]:
        a, b = (art[n, 0, 13, t] for t in (10, 12))
        changed = tuple(sum(x != y for x, y in zip(a[key], b[key])) for key in a)
        assert changed == expected
        print(f"{n} px, poses 10 to 12. Color, outline, lower band, soles", changed)


def verify_pairs(art):
    rows = [r for r in table("timing.tsv") if r["cut"] != "one_late"]
    assert len(rows) == 8
    for row in rows:
        frames = strip(row["cut"], row["holds"])
        m = int(row["ticks"])
        a, b = [], []
        rhythms = []
        for entry in T:
            clip = tuple((frames*2)[entry:entry+m])
            rhythms.append(tuple(clip.index(t) for t in clip))
            for face in (1, -1):
                for order in (clip, clip[::-1]):
                    a.append((face, order))
                    b.append((face, order[::-1]))
        assert len(a) == len(b) == 96 and Counter(a) == Counter(b)
        assert sum(x == y for x, y in zip(a, b)) == 4*int(row["still"])
        # Reverse before giving repeated exposures anonymous names.
        later = [tuple(w[::-1].index(k) for k in w[::-1]) for w in rhythms]
        assert sum((Counter(later) & Counter(rhythms)).values()) == int(row["paired"])
        assert sum(x == y for x, y in zip(later, rhythms)) == int(row["same_entry"])
    for n in (24, 48):
        # Leftward and rightward plates retain distinct pixels at every selected pose.
        for t in POSES:
            rgb = art[n, 0, 13, t]["rgb"]
            assert any(rgb[i:i+n] != rgb[i:i+n][::-1] for i in range(0, n*n, n))
        positions = [(2*k*54*n+24*128)//(48*128) for k in T]
        assert positions[-1] == (10 if n == 24 else 19)
        assert positions[:4] == ([0, 0, 1, 1] if n == 24 else [0, 1, 2, 3])
    for row in table("travel.tsv"):
        if row["cue"] == "rgb":
            m = int(row["ticks"])
            seq = strip(row["cut"], row["holds"])*2
            count = matches([tuple(seq[i:i+m]) for i in T])
            assert int(row["same"]) == count and int(row["crossed"]) == 2*count
            assert int(row["tied"]) == 0


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run with assertions enabled.")
    assert (HERE / 'index.html').read_bytes() == (HERE.parents[2] / 'docs/step/index.html').read_bytes()
    artwork = read_art(read_page())
    verify_matches(artwork)
    verify_pairs(artwork)
    print("Matched 64 embedded plates, 32 marker pairs and 256 overlap totals.")
    print("Verified balanced 96-pair decks, four travel paths, eight rhythms and nine language options.")
