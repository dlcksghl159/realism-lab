"""Verify the Thimble color, contour and region study offline.

Run with python -B -S. No Blender, numerical libraries, downloads or image codecs.
"""
import csv
import json
from pathlib import Path
from statistics import median
from zipfile import ZipFile

import parts

HERE = Path(__file__).resolve().parent
WIDTHS = (768, 384, 192, 96, 48)
POSES = ([f"run{i:02d}-0" for i in range(24)] + ["rest00-0"] +
         [f"run{i:02d}-52" for i in (1, 7, 10, 16)] +
         [f"rest{i:02d}-52" for i in (0, 7, 13, 18)] + ["rest00-30"])


def table(name):
    path = HERE/(name+".tsv")
    return list(csv.DictReader(path.read_text("utf8").splitlines(), delimiter="\t"))


def catalogue(name, keys):
    rows = table(name)
    idx = {tuple(int(r[k]) if k=="px" else r[k] for k in keys):
           {k: (int(v) if v else None) for k,v in r.items() if k not in keys} for r in rows}
    assert len(idx) == len(rows)
    return idx


def manifest():
    studio = HERE.parent/"studio"
    cam = json.loads((studio/"model.json").read_bytes())
    assert [cam[k] for k in ("samples","denoising","size","threads")] == [64,True,768,119745]
    assert cam["views"]["0"] == [0,0,[-7,0,47],128]
    poses = json.loads((studio/"poses.json").read_bytes())
    assert [(p["action"],p["step"]) for p in poses] == [(a,k) for a in ("run","rest") for k in range(24)]
    frames = table("renders")
    paths = {f"{p}-{m}{s}.png" for p in POSES for m in "sw" for s in (13,307)}
    assert len(frames)==159
    assert paths | {f"rest{i:02d}-0-w13.png" for i in range(1,24)} == {f["image"] for f in frames}
    assert len({r["sha256"] for r in frames})==159
    for r in frames:
        suffix = "w" if r["fibers"]=="1" else "s"
        assert r["image"] == f"{r['clip']}{int(r['index']):02d}-{r['azimuth']}-{suffix}{r['seed']}.png"
        assert len(bytes.fromhex(r["sha256"]))==32 and float(r["seconds"])>0
    times = [median(float(f["seconds"]) for f in frames if f["image"] in paths and f["fibers"]==s)
             for s in "01"]
    assert times == [2.7184,2.9173]
    assert sum(int(r["bytes"]) for r in frames)==79398871
    for pic in ("buttons", "felt"):
        header = (HERE/f"{pic}.webp").read_bytes()[:25]
        assert header[8:16]==b"WEBPVP8L"
        xy = int.from_bytes(header[21:25], "little")
        assert (xy&16383,(xy>>14)&16383)==(1599,1119)


def row():
    return dict.fromkeys("n change2 seed2 hit4 hit8 hit16 strict repeat8".split(),0)


def add(values, stats, unit):
    # Independent channel loop. Components for each seed are paired, and
    # the two signs must agree on at least one common channel.
    stats["n"] += 1
    qualifying = 0
    repeated = 0
    strict = False
    for a,b,c,d in zip(*values):
        left, right = b-a, d-c
        control = max(abs(c-a), abs(d-b))
        stats["change2"] += left*left + right*right
        stats["seed2"] += (c-a)**2 + (d-b)**2
        repeated = max(repeated, control)
        if left*right>0:
            strength = min(abs(left), abs(right))
            qualifying = max(qualifying, strength)
            if strength >= 8*unit and strength>control:
                strict = True
    stats["strict"] += strict
    stats["repeat8"] += repeated >= 8*unit
    stats["hit4"] += qualifying >= 4*unit
    stats["hit8"] += qualifying >= 8*unit
    stats["hit16"] += qualifying >= 16*unit


def pixels(raw, n):
    stride = n*n*4
    assert len(raw)==4*stride
    body, edge, detail = row(), row(), row()
    contour = dict.fromkeys("active wool added lost jitter boundary".split(),0)
    alpha = [raw[k*stride+3:(k+1)*stride:4] for k in range(4)]
    wool = bytes(a>=128 for a in alpha[1])
    dots = list(zip(*alpha))
    dense = bytes(min(pt)>=254 for pt in dots)
    for i, alphas in enumerate(dots):
        if max(alphas)==0:
            continue
        a,b,c,d = (v>=128 for v in alphas)
        outside = i%n in (0,n-1) or i<n or i>=n*(n-1)
        contour["wool"] += b
        contour["active"] += a or b or c or d
        contour["added"] += b and d and not (a or c)
        contour["lost"] += a and c and not (b or d)
        contour["jitter"] += a!=c or b!=d
        contour["boundary"] += b and outside
        core = not outside and all(dense[i+dx+dy] for dx in (-1,0,1) for dy in (-n,0,n))
        centers = range(4*i, len(raw), stride)
        add((raw[k:k+3] for k in centers), body if core else edge, 1)
        if core:
            lap = [[4*raw[k]-raw[k-4]-raw[k+4]-raw[k-4*n]-raw[k+4*n]
                    for k in range(t,t+3)] for t in centers]
            add(lap, detail, 4)
    return wool, contour, {"body":body, "detail":detail, "edge":edge}


def verify():
    manifest()
    image = catalogue("color",("pose","px","matte","area"))
    matched = catalogue("fixed",("pose","px","area"))
    edges = catalogue("outline",("pose","px"))
    assert len(image)==1020 and len(matched)==340 and len(edges)==170
    for frame in POSES:
        running = frame in POSES[:24]
        for px in WIDTHS:
            e = edges[frame,px]
            assert bool(e["boundary"]) == (frame=="rest00-30")
            assert (e["toNext"] is not None) == running
            assert 0 <= e["added"]+e["lost"]+e["jitter"] <= e["active"] <= px*px
            for matte in ("night","paper"):
                for part in ("body","detail","edge"):
                    v = image[frame,px,matte,part]
                    assert 0<=v["strict"]<=v["hit8"]<=v["hit4"]<=v["n"]<=px*px
                    assert 0<=v["hit16"]<=v["hit8"] and 0<=v["repeat8"]<=v["n"]
                    assert v["change2"]>=0 and v["seed2"]>=0
                    if part!="edge":
                        same = matched[frame,px,part]
                        assert same["n"]<=v["n"]
                        assert same["n"]==matched[frame,48,part]["n"]*(px//48)**2
                        for k in ("hit8","change2","seed2"):
                            assert 0<=same[k]<=v[k]
    with ZipFile(HERE/"small.zip") as z:
        assert len(z.infolist()) == 68
        for n in (48,96):
            trace = []
            for frame in POSES:
                name = f"{frame}-{n}.rgba"
                assert z.getinfo(name).file_size==n*n*16
                wool, contour, result = pixels(z.read(name), n)
                trace.append(wool)
                for part,value in result.items():
                    assert value==image[frame,n,"night",part], (frame,n,part,value)
                assert contour=={k:v for k,v in edges[frame,n].items() if k!="toNext"}
            for i in range(24):
                diff = sum(x!=y for x,y in zip(trace[i],trace[(i+1)%24]))
                assert diff == edges[POSES[i],n]["toNext"]

    held = catalogue("held",("pose","px"))
    assert len(held)==110
    for t in held.values():
        assert t["plain"]>t["tint"]>0
    assert parts.compute(HERE).encode("ascii")==(HERE/"regions.tsv").read_bytes()
    areas = catalogue("regions",("px","zone","minimum","area"))
    for n in (48,96):
        grade = areas[n,"all","any","core"]
        for a,b in [("plain","plain"), ("tint","grade"), ("worse","gradeWorse"), ("pixels","pixels")]:
            assert sum(held[f,n][a] for f in POSES[1:24:2])==grade[b]
    for key,fraction,total,grade,cloth in [("eye","half",47,37,3), ("button","any",57,40,7),
                                           ("cap","half",321,301,15), ("boots","half",457,454,8)]:
        r=areas[48,key,fraction,"sprite"]
        assert (r["pixels"], r["gradeWorse"], r["clothWorse"]) == (total,grade,cloth)
    assert areas[48,"button","any","core"]["pixels"] == 0
    for key in ("cap","boots"):
        r = areas[96,key,"half","sprite"]
        assert r["cloth"] > r["plain"]
    assert sum(matched[f,48,"detail"]["hit8"] for f in POSES[:24]) == 441
    assert sum(matched[f,48,"body"]["hit8"] for f in POSES[:24]) == 3553
    print("Thimble, 159 renders listed, 68 quartets replayed, contours, contrast and 100 regions verified")


if __name__ == "__main__":
    verify()
