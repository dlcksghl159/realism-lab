"""Reduce the cited workbook to summaries without saving a participant's ratings."""

from collections import Counter
from decimal import Decimal as D, getcontext
from hashlib import sha256
from io import BytesIO
from itertools import combinations
from pathlib import Path
from statistics import median
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET
from zipfile import ZipFile

getcontext().prec = 60
HERE = Path(__file__).resolve().parent
BOOK = "076e6b1e7c424312d0029b51e749a07c7b26008df55eac3388c37cf8dd4f4e67"
URL = "https://ndownloader.figshare.com/files/61057954"
SPEEDS = tuple(map(D, "0.50 0.59 0.70 0.84 1.00 1.19 1.42 1.69 2.01".split()))
GROUPS = (("figure", 130), ("scrambled", 126))
TAG = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def load_book(source):
    if source == "online":
        request = Request(URL, headers={"User-Agent": "Realism-Lab reproduction"})
        with urlopen(request, timeout=45) as response:
            data = response.read(229920)
    else:
        data = Path(source).read_bytes()
    if sha256(data).hexdigest() != BOOK:
        raise ValueError("Expected rsos251351_si_003.xlsx, Figshare 31078738 v1")
    with ZipFile(BytesIO(data)) as workbook:
        def read(name):
            return ET.fromstring(workbook.read("xl/" + name + ".xml"))

        def values(row):
            for index, cell in enumerate(row.iter(TAG+"c"), 1):
                col = cell.get("r").rstrip("0123456789")
                ref = 0
                for k in col:
                    ref = 26*ref + ord(k)-64
                assert index == ref and cell.find(TAG+"f") is None
                s = cell.findtext(TAG+"v")
                yield strings[int(s)] if cell.get("t") == "s" else D(s)

        strings = ["".join(t.text or "" for t in el.iter(TAG+"t"))
                   for el in read("sharedStrings").iter(TAG+"si")]
        sheets = [s.get("name") for s in read("workbook").iter(TAG+"sheet")]
        assert sheets == ["Original motion", "Scrambled motion"]
        offset = 1
        for i, (group, count) in enumerate(GROUPS, 1):
            rows = read(f"worksheets/sheet{i}").iter(TAG+"row")
            header = list(values(next(rows)))
            assert header == ["Tascent", "Tdescent"] + [f"p{n}" for n in range(offset, offset+count)]
            offset += count
            ratings = {}
            for row in rows:
                a, d, *v = values(row)
                # Only the condition label 2.01 has a serialization tail.
                assert all(t in SPEEDS or t == D("2.0099999999999998") for t in (a, d))
                a, d = (t.quantize(D("0.01")) for t in (a, d))
                assert a in SPEEDS and d in SPEEDS and (a, d) not in ratings
                assert len(v) == count and all(0 <= x <= 1 for x in v)
                ratings[a, d] = tuple(x*100 for x in v)
            assert len(ratings) == 81
            yield group, ratings


def tab(rows):
    def cell(x):
        return format(x, ".8f") if isinstance(x, D) else str(x)
    return "".join("\t".join(map(cell, row)) + "\n" for row in rows)


def summary(diff):
    total = sum(diff)
    n = len(diff)
    missing = (150-n)*100
    low = (total - max(diff))/(n-1)
    high = (total - min(diff))/(n-1)
    return (n, total/n, median(diff), sum(x>0 for x in diff), diff.count(0),
            sum(x<0 for x in diff), low, high, (total-missing)/150, (total+missing)/150)


def rank(values):
    # Preserve all strict and tied orders. Equal scores use U, D, N order.
    return ">".join("=".join(k for k, x in zip("UDN", values) if x == v)
                    for v in sorted(set(values), reverse=True))


def tables(source):
    cells = [["group", "up", "down", "n", "mean"]]
    comparisons = [["group", "low", "base", "high", "pair", "n", "mean", "median", "wins", "ties",
                    "losses", "omit_low", "omit_high", "all_low", "all_high"]]
    orders = [["group", "low", "base", "high", "order", "n"]]
    fuzz = [["group", "low", "base", "high", "pair", "step", "wins", "ties", "losses"]]
    for group, data in load_book(source):
        for (u, d), v in sorted(data.items()):
            cells.append([group, str(u), str(d), len(v), sum(v)/len(v)])
        for i, j in combinations(range(len(SPEEDS)), 2):
            low, high = SPEEDS[i], SPEEDS[j]
            up = data[high, low]
            down = data[low, high]
            middle = SPEEDS[i+1] if j-i == 2 else None
            cond = [group, str(low), str(middle or "-"), str(high)]
            pairs = [("UD", up, down)]
            if middle:
                same = data[middle, middle]
                pairs += [("UN", up, same), ("DN", down, same)]
                tally = Counter(rank(t) for t in zip(up, down, same))
                for key in sorted(tally):
                    orders.append([*cond, key, tally[key]])
            for key, first, second in pairs:
                diff = [x-y for x,y in zip(first, second)]
                comparisons.append([*cond, key, *summary(diff)])
                if middle == 1:
                    # Post-plan sensitivity to close ratings. An equality includes both endpoints.
                    for eps in (D("0.000001"), D(1), D(5)):
                        fuzz.append([*cond, key, str(eps), sum(x > eps for x in diff),
                                     sum(abs(x) <= eps for x in diff), sum(x < -eps for x in diff)])
    return {"cells.tsv": tab(cells), "pairs.tsv": tab(comparisons),
            "ranks.tsv": tab(orders), "close.tsv": tab(fuzz)}
