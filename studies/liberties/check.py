"""Recompute the readings, risk filters and drawing using only Python 3.10+."""
from collections import Counter
import csv
from html import escape
from pathlib import Path
import random
import re
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
READERS = ("Lake", "Sand")
KEEP = ("A03 A04 A06 A07 A10 A11 B02 B07 B09 B12 B14 B15 "
        "C01 C10 C14 C16 C17 C18").split()
REPORTS = "Q02 Q09 Q10 Q18 Q22 Q25".split()
NOTES = KEEP + REPORTS
TITLES = [
    "Downward aim", "Sideways recoil", "Stretch on liftoff",
    "Faster flip", "Jelly on landing", "Alternating pose",
    "Metal in a cave", "Colored shadows", "Light on the face",
    "Nighttime bands", "A pool of light", "Omitted shadows",
    "Jump past an edge", "View ahead", "Early selection",
    "Reticle smoothing", "Hit in projection", "Early second tap",
    "View through a wall", "Interrupted drag", "Tiles on a phone",
    "Layers of poses", "Drifting idle", "One-way camera",
]


def table(name):
    with (ROOT/name).open(encoding="utf8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def acquire():
    cards = table("effects.tsv")
    order = NOTES.copy()
    random.Random(94317).shuffle(order)
    assert [c["card"] for c in cards] == [f"{i+1:02d}" for i in range(24)]
    assert [c["lead"] for c in cards] == order
    details = {c["lead"]:c for c in cards}
    sources = (ROOT/"sources.md").read_text("utf8")
    screen = (ROOT/"screen.md").read_text("utf8")
    assert len(re.findall(r"^\| [ABC]\d\d \|",screen,re.M)) == 44
    assert len(re.findall(r"^- `",screen,re.M)) == 15
    assert re.findall(r"^\| ([ABC]\d\d) \| [^|]+ \| Kept ·",screen,re.M) == KEEP
    for label in KEEP:
        item = details[label]
        for field in ("method","purpose","limits","url"):
            assert item[field] in sources
        host = urlsplit(item["url"]).hostname.removeprefix("www.")
        assert ("itch.io" if host.endswith(".itch.io") else host)==item["venue"]
    votes = {}
    heads = {}
    for r in table("readings.tsv"):
        key = order[int(r["card"])-1],r["reading"],r["reader"]
        assert r["vote"] in {"preserve","ask","change","gap"}
        assert r["basis"] in {"specific","general","none"}
        assert r["why"] and r["test"] and key not in votes
        assert r["coverage"] in ({"-"} if key[1]=="effect" else {"both","partial","absent"})
        if key[1]=="purpose":
            assert r["clue"]=="-"
        assert re.fullmatch(r"SKILL\.md|references/[a-z-]+\.md",r["path"])
        if r["path"] not in heads:
            body = (ROOT.parents[1]/"skills"/"realism-lab"/r["path"]).read_text("utf8")
            heads[r["path"]] = re.findall(r"^#+ (.*)$",body,re.M)
        assert r["heading"] in heads[r["path"]]
        votes[key] = r
    assert set(votes)=={(k,p,r) for k in NOTES for p in ("effect","purpose") for r in READERS}
    return details,votes


def pair(votes,k,stage="effect",attr="vote"):
    return tuple(votes[k,stage,r][attr] for r in READERS)


def distinct(group,details):
    first = {}
    for k in group:
        first.setdefault(details[k]["venue"],k)
    return list(first.values())


def results(details,votes):
    clean = [k for k in KEEP if pair(votes,k,attr="clue")==("-","-")]
    counts = []
    for keys in (KEEP, clean, distinct(KEEP,details), distinct(clean,details),
                 [k for k in KEEP if details[k]["venue"]!="itch.io"], REPORTS):
        before=[pair(votes,k) for k in keys]
        after=[pair(votes,k,"purpose") for k in keys]
        quality=[pair(votes,k,"purpose","coverage") for k in keys]
        counted=Counter(v for p in before for v in p)
        expected="change" if keys==REPORTS else "preserve"
        assert all(p==(expected,expected) for p in after)
        assert not any(set(p)=={"preserve","change"} for p in before)
        counts.append((len(keys),counted["ask"],counted["preserve"],counted["change"],
                       sum(a==b for a,b in before), quality.count(("partial","partial")),
                       quality.count(("both","both"))))
    assert counts==[(18,20,15,1,14,9,5),(12,20,3,1,8,6,2),(9,14,3,1,7,5,0),
                    (9,15,2,1,6,5,0),(10,16,3,1,8,5,1),(6,4,0,8,6,0,5)]
    assert [k for k in KEEP if "change" in pair(votes,k)]==["A03"]
    assert [k for k in KEEP if "general" in pair(votes,k,attr="basis")]==["A06","A07","A10","A11"]
    # Can one venue own the conclusion? How much can first-per-venue
    # depend on which case survives when several come from one site?
    venues={details[k]["venue"] for k in KEEP}
    assert len(venues)==9
    drop=[]
    for host in sorted(venues):
        left=[k for k in KEEP if details[k]["venue"]!=host]
        n=sum(pair(votes,k).count("change") for k in left)
        m=sum(pair(votes,k,"purpose","coverage")==("both","both") for k in left)
        drop.append((host,len(left),n,m))
    from itertools import product
    arrangements = Counter()
    for pick in product(*[[k for k in KEEP if details[k]["venue"]==h] for h in sorted(venues)]):
        both = sum(pair(votes,k,"purpose","coverage")==("both","both") for k in pick)
        arrangements[both] += 1
    assert arrangements=={0:8,1:16,2:8}
    return counts,drop


def drawing(votes):
    dark="#16353a"
    paper="#faf3e6"
    gold="#ffcf89"
    w=[]
    def label(x,y,string,px=20,color=dark,bold=400,anchor="start"):
        w.append(f'<text x="{x}" y="{y}" font-size="{px}" font-weight="{bold}" '
                 f'text-anchor="{anchor}" fill="{color}">{escape(string)}</text>')

    def vote(x,y,state):
        if state=="change":
            w.append(f'<path d="M{x} {y-16}l16 16 -16 16 -16 -16Z" fill="#af3f1c"/>')
        elif state=="preserve":
            w.append(f'<circle cx="{x}" cy="{y}" r="14.5" fill="#11644d"/>')
        else:
            w.append(f'<rect x="{x-14}" y="{y-14}" width="28" height="28" rx="3" fill="#455972"/>')
        label(x,y+7,{"ask":"?","change":"C","preserve":"P"}[state],19,"white",700,"middle")

    w.append('<svg xmlns="http://www.w3.org/2000/svg" width="1390" height="1120" viewBox="0 0 1390 1120" '
             'role="img" aria-labelledby="title desc">')
    w.append('<title id="title">Before revealing the brief</title>')
    w.append('<desc id="desc">First votes on 18 deliberate choices and six problem reports. '
             'One vote to change a deliberate effect, on downward aim. The two AI readers agreed '
             'about test coverage on 14 design choices. Five had a direct check and nine required '
             'more work. The other four divided the readers.</desc>')
    w.append(f'<rect width="1390" height="1120" fill="{paper}"/>')
    w.append(f'<rect width="1390" height="138" fill="{dark}"/>')
    w.append('<g font-family="Arial,Helvetica,sans-serif">')
    label(42,67,"What would you change?",47,paper,700)
    label(43,110,"First recommendations from two AI readers",24,gold)
    label(1345,61,"24 effects   /   48 first readings",25,paper,700,"end")
    label(1345,104,"Lake and Sand read in opposite orders.",22,gold,400,"end")
    for i,(state,text) in enumerate([("preserve","Preserve"),("ask","Ask about intent"),("change","Change")]):
        x=56+[0,212,472][i]
        vote(x,189,state)
        label(x+28,196,text,23,dark,600)
    label(735,197,"Test",24,dark,700)
    label(806,197,"How many found a direct check after the reveal?",22,dark)
    for block,subject in enumerate(("Movement","Lighting","Controls and view","Earlier reports")):
        x=37+675*(block%2)
        y=240+393*(block//2)
        w.append(f'<rect x="{x}" y="{y}" width="640" height="56" fill="{dark}"/>')
        label(x+15,y+37,subject,26,paper,700)
        for dx,title in [(392,"Lake"),(479,"Sand"),(581,"Test")]:
            label(x+dx,y+36,title,20,gold,700,"middle")
        for j in range(6):
            i=6*block+j
            k=NOTES[i]
            cy=y+82+50*j
            featured=k in ("A03","B02","C14")
            if featured or not j%2:
                color="#ffe2b5" if featured else "#ece7d9"
                w.append(f'<rect x="{x}" y="{cy-25}" width="640" height="50" fill="{color}"/>')
            label(x+14,cy+7,k,19,"#546464",600)
            label(x+84,cy+8,TITLES[i],22,dark,700 if featured else 400)
            a,b=pair(votes,k)
            vote(x+392,cy,a)
            vote(x+479,cy,b)
            direct=pair(votes,k,"purpose","coverage").count("both")
            label(x+581,cy+8,str(direct)+" / 2",22,dark,700,"middle")
    label(42,1058,"Gold rows are the three cases we tried in a new scene.",24,dark,700)
    label(42,1094,"With the aims visible both readers kept all 18 choices and would address the six reported problems.",22,dark)
    return "\n".join(w+["</g>","</svg>",""])


if __name__=="__main__":
    details, votes = acquire()
    counts,drop = results(details,votes)
    path = ROOT/"choices.svg"
    picture = drawing(votes).encode("utf8")
    if sys.argv[1:]==["--draw"]:
        path.write_bytes(picture)
    assert path.read_bytes()==picture
    print("Cards, ask, preserve, change, agreement, both partial, both direct", *counts, sep="\n")
    print("Removed one venue, remaining cards, change votes, both direct", *drop, sep="\n")
