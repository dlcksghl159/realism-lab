"""Rebuild marker counts and separate a missing mark from a displaced one."""
from collections import Counter
import csv
from hashlib import sha256

from check import HERE, ROOT, require
from limits import check as verify_limits
from turns import ORDERS

PLAY = {
    "reed/return.mp4": (60, [539,156,307,1,305,364,353,155,306,157,492,2]),
    "reed/desk.mp4": (48, [442,250,279,419,454,366,350,309,384,410,279,301]),
    "reed/desk.ko.mp4": (48, [442,250,279,419,454,366,350,309,384,410,279,301]),
    "media/moon/hinge.mp4": (30, [203,23,53,170,48,89,150,117,36,191,54,112]),
}
EXTRA = [25,201,30,196,34,189,39,185,43,179,51,176,
         92,169,97,166,101,161,105,156,109,151,115,147]
GRIP = [849.5,1015,1353.5,849.5,849.5,614.5,481,1073.5,834,849.5,1353.5,1211.5]
ARM = [0]*23+list(range(1,32))+[32]*36+list(range(33,60))+[60]*29+list(range(59,0,-1))+[0]*11
HASHES = {
    "seeks.tsv": "2e5b5b3a6dfa489bd8131c8d3791a8e5e3a84f81c4c71a7dfece06b7f54a65ef",
    "play.tsv": "2dce39a5e6e3a94e46f502266ff59f6b4ce36de4a4ddc92ee769850fadf0a19f",
    "limits.tsv": "93062ce6fbb8088eff48842a6aaa6f686a35876ff9a06d06155e3d69709c978e",
    "changes.tsv": "606d655026670ebbc9b894cbea6208d30701c1bd32c9f0a37aa926b84bc93a57",
}
SHIPPED = {"return-crf19.mp4","desk-crf22.mp4","desk.ko-crf22.mp4","hinge-crf18.mp4"}


def rows(name):
    return csv.DictReader((HERE/name).read_text("utf8").splitlines(), delimiter="\t")


def results(row, engine, label, i, tick):
    rate = PLAY[label][0]
    require((row["engine"],row["file"],int(row["tick"])) == (engine,label,tick), row)
    target = [] if rate == 60 else [GRIP[i]] if rate == 48 else [
        x + round(ARM[tick]*864/60) for x in (48,1008)]
    def coords(field):
        return [] if row[field]=="-" else list(map(float,row[field].split(",")))
    require(coords("expected") == target, row)
    shown = coords("seen")
    require(len(shown) == len(target), row)
    require(all(x == -1 or 0 <= x < 1920 for x in shown), row)
    if engine == "webkit":
        require(row["present"] == row["offset"] == "-", row)
    else:
        expected = 0.5 if engine == "firefox" else 0.
        require(abs(float(row["present"])*rate-tick-expected)<.0001, row)
        require(float(row["offset"])==expected, row)
        require(abs(float(row["seek"])*rate-tick-.5)<.0001, row)
    if -1 in shown:
        require(row["max_error"] == "-", row)
        return None
    error = max([0.]+[abs(a-b) for a,b in zip(shown,target,strict=True)])
    require(float(row["max_error"])==error, row)
    return error


def inspect_play():
    records = iter(rows("play.tsv"))
    for copy, misses, peak in [("source",14,49),("web",17,19)]:
        for engine in ("chromium","firefox","webkit"):
            errs = []
            for movie, (_, ticks) in PLAY.items():
                for i,t in enumerate(ticks):
                    row = next(records)
                    require(row["copy"]==copy,row)
                    errs.append(results(row,engine,movie,i,t))
            pair = (sum(x>2 for x in errs),max(errs))
            require(pair == ((misses,peak) if engine=="webkit" else (0,.5)), pair)
    require(next(records,None) is None, "extra playback data")


def inspect_seeks():
    records = iter(rows("seeks.tsv"))
    motions = list(PLAY)[1:]
    require(not set(EXTRA).intersection(PLAY[motions[-1]][1]),"reused seeks")
    for batch in ("turn","extra"):
        misses, absent, steps = Counter(), Counter(), Counter()
        choices = ORDERS if batch=="turn" else (*ORDERS,("original",))
        for trial, order in enumerate(choices,start=1):
            for code in order:
                for movie in (motions if batch=="turn" else motions[-1:]):
                    ticks = PLAY[movie][1] if batch=="turn" else EXTRA
                    for i,t in enumerate(ticks):
                        row = next(records)
                        require((row["batch"],int(row["pass"]),row["group"])==(batch,trial,code),row)
                        e = results(row,"webkit",movie,i,t)
                        if e is None:
                            absent[code]+=1
                            require(t==454,row)
                        if e is None or e>2:
                            misses[code,movie,trial]+=1
                        if batch=="extra":
                            shifts=[]
                            for x, offset in zip(map(float,row["seen"].split(",")),(48,1008), strict=True):
                                level=round((x-offset)/14.4)
                                require(0<=level<=60 and abs(x-offset-round(level*14.4))<=1,row)
                                shifts.append((level-ARM[t])*(1 if t<117 else -1))
                            require(shifts[0]==shifts[1],row)
                            steps[code,shifts[0]]+=1
                            require((shifts[0]!=0)==(e>2),row)
        if batch=="turn":
            require(absent==Counter(standard=1,b1=3,b0=3),absent)
            for group, goal in [("standard",[9,11,19]),("b1",[19,21,2]),("b0",[27,24,30])]:
                counts=[sum(misses[group,m,p] for p in (1,2,3)) for m in motions]
                require(counts==goal,counts)
        else:
            require(not absent,absent)
            for group, errors, distances in [
                ("standard",[21,14,8],[35,29,8,0,0]),
                ("b1",[18,2,8],[0,44,22,6,0]),
                ("b0",[24,24,24],[0,0,48,19,5]),
                ("original",[24],[24,0,0,0,0]),
            ]:
                rounds=[4] if group=="original" else [1,2,3]
                require([misses[group,motions[-1],i] for i in rounds]==errors,misses)
                require([steps[group,i] for i in range(-1,4)]==distances,steps)
    require(next(records,None) is None,"extra marker data")


def audit():
    for key,sha in HASHES.items():
        require(sha256((HERE/key).read_bytes()).hexdigest()==sha,key)
    verify_limits()
    inspect_play()
    inspect_seeks()
    chosen = [s for s in rows("editions.tsv") if s["movie"] in SHIPPED]
    require(len(chosen)==4 and sum(int(s["saved"]) for s in chosen)==8935958, chosen)
    for s in chosen:
        movie = ROOT/s["source"]
        require(sha256(movie.read_bytes()).hexdigest()==s["sha256"], movie)
    print("Four public copies, 288 playback checks and 564 paused seeks OK")


if __name__ == "__main__":
    audit()
