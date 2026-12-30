"""Read-only checks for The Quiet Pearl. Python 3.10+ standard library. MIT."""

import csv
import json
import re
import sys
from collections import Counter, defaultdict
from math import isclose
from statistics import mean

import audit
import measure as m
import near


def require(test, message):
    if not test:
        raise ValueError(message)


def read(name):
    return (m.ROOT / name).read_text(encoding="utf-8")


def verify_page():
    html=read("index.html")
    found=re.search(r'<script id="words" type="application/json">(.*?)</script>',html,re.S)
    require(found,"Missing translation catalog")
    catalog=json.loads(found[1])
    require(set(catalog)==set("en ko ja zh-Hans zh-Hant fr de pt-BR es".split()),"Locale set")
    en=catalog["en"]
    keys=set(re.findall(r'data-(?:t|label)="([^"]+)"',html))
    for options in re.findall(r'data-list="([^"]+)"',html):
        keys.update(options.split())
    require(keys<=set(en),"Missing menu entries")
    for lang,entries in catalog.items():
        require(set(entries)==set(en) and f'lang="{lang}"' in html,lang)
        for key,phrase in entries.items():
            placeholders=lambda s: sorted(re.findall(r"\{\w+\}",s))
            require(phrase.strip() and placeholders(phrase)==placeholders(en[key]),(lang,key))
    for token in ["<iframe","<img "," src=","fetch(","@import","requestAnimationFrame(","setInterval("]:
        require(token not in html,token)
    for name,size in [("caddy",(1248,936)),("first",(872,324)),("transfer",(872,988))]:
        data=(m.ROOT/(name+".webp")).read_bytes()
        uint=lambda start,length:int.from_bytes(data[start:start+length],"little")
        require(data[:4]==b"RIFF" and uint(4,4)+8==len(data) and data[8:12]==b"WEBP",name)
        if data[12:16]==b"VP8X":
            actual=(1+uint(24,3),1+uint(27,3))
        elif data[12:16]==b"VP8 ":
            actual=(uint(26,2)&16383,uint(28,2)&16383)
        else:
            raise ValueError(name+" unsupported plate type")
        require(actual==size,(name,actual,size))
    print(len(en),"strings per locale,",len(catalog),"locales and 3 WebP plates")


def compare(actual,expected):
    require(len(actual)==len(expected),actual)
    for v,w in zip(actual,expected):
        ok=isclose(float(v),w,rel_tol=0,abs_tol=6e-11) if isinstance(w,float) else v==str(w)
        require(ok,(v,w,actual))


def table(name):
    rows=list(csv.reader(read(name+".tsv").splitlines(),delimiter="\t"))
    require(rows[0]==next(m.TABLES[name]()),name)
    return rows[1:]


def verify_sweep(full):
    for key in ("calibration","colors","ambiguity"):
        expected=list(m.TABLES[key]())[1:]
        actual=table(key)
        require(len(actual)==len(expected),key)
        for row,target in zip(actual,expected):
            compare(row,target)
    data=table("sweep")
    schedule=list(m.trials())
    convergence=table("convergence")
    require(len(convergence)==len(schedule)==120,"Sweep coverage")
    require(len(data)==1224,"Method coverage")
    groups=defaultdict(list)
    if full:
        for row,truth in zip(convergence,list(m.convergence())[1:]):
            compare(row,truth)
        for row,truth in zip(data,list(m.measurements())[1:]):
            compare(row,truth)
    count=0
    for i,case in enumerate(schedule):
        section,n,phase,source=case
        compare(convergence[i][:4],case)
        require(max(map(float,convergence[i][4:]))<.00026,case)
        # The quick pass recomputes every method for one phase per finish,
        # width and source. The full pass also checks all reference pixels.
        replay=not full and phase==(n+list(m.SECTIONS).index(section)+int(source=="broad"))%4
        methods=[(key,k) for key in m.METHODS for k in (1,8)]
        if section=="satin":
            methods.append(("variable",8))
        if replay:
            ref=m.sweep(*case,"reference",96)
        by_key={}
        for method,taps in methods:
            current=data[count]
            count+=1
            compare(current[:6],(*case,method,taps))
            values=tuple(map(float,current[6:9]))+tuple(map(int,current[9:]))
            if replay:
                chart=m.sweep(*case,"reference" if method=="variable" else method,taps)
                compare(current[6:],m.errors(ref,chart,n,phase))
            ea,es,peak,total,rev,lost=values
            require(0<=ea<=.77 and 0<=es<=peak<=1.54 and 0<=rev+lost<=total<=64,current)
            groups[(section,n,taps,method)].append(values)
            by_key[method,taps]=values
        require(len({v[3] for v in by_key.values()})==1,case)
        if section=="inlay":
            require(by_key["measured",8]==by_key["smooth",8]==by_key["known",8],case)
        if section=="pool":
            require(by_key["borrowed",8]==by_key["measured",8],case)
    for key,rows in groups.items():
        require(len(rows)==8,key)
    print(count,"sweep rows,",len(convergence),"convergence rows")
    return groups


def summarize(groups,verbose):
    def means(rows):
        return (mean(r[0] for r in rows),mean(r[1] for r in rows),max(r[2] for r in rows),
                *(sum(r[i] for r in rows) for i in (3,4,5)))

    if verbose:
        print("section pixels samples method mean step worst eligible reversed lost")
        for key,rows in sorted(groups.items()):
            a,b,c,*counts=means(rows)
            print(*key,f"{a:.7f} {b:.7f} {c:.7f}",*counts)

    def outcome(ref,test):
        if ref[:2]==test[:2]:
            return "tie"
        if all(x>y for x,y in zip(ref[:2],test[:2])):
            return "better"
        if all(x<y for x,y in zip(ref[:2],test[:2])):
            return "worse"
        return "mixed"

    def pair(section,n,taps,before,after):
        rows=[groups[(section,n,taps,which)] for which in (before,after)]
        return Counter(outcome(a,b) for a,b in zip(*rows))

    require(pair("pool",1,1,"smooth","measured")=={"tie":4,"worse":4},"One-sample loss")
    require(pair("pool",1,8,"smooth","measured")=={"better":7,"worse":1},"Phase loss")
    for n in (1,3,9):
        require(pair("deep",n,8,"borrowed","measured")=={"better":8},"Deep cut")
        require(pair("satin",n,8,"known","variable")=={"better":8},"Gloss")
    for name in ("pool","lean","deep","inlay","satin"):
        for n in (3,9):
            require(pair(name,n,8,"clay","measured")=={"better":8},"Two-flank estimate")
    require(means(groups["inlay",9,8,"borrowed"])[3:]==(267,267,0),"False relief")
    require(means(groups["deep",1,8,"known"])[3:]==(208,15,3),"Reference undersampling")
    require(means(groups["pool",3,8,"smooth"])[3:]==(285,264,20),"False smoothness")


def main():
    require(set(sys.argv[1:])<={"--full","--report"},"Use --full and/or --report")
    full="--full" in sys.argv
    verify_page()
    groups=verify_sweep(full)
    summarize(groups,"--report" in sys.argv)
    audit.checks(full)
    near.validate(full)
    print("The Quiet Pearl passes", "full replay" if full else "sampled replay")


if __name__=="__main__":
    main()
