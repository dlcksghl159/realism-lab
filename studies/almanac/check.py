"""Read-only almanac validation. Python 3.10+ standard library. MIT."""

import csv
from fractions import Fraction as F
from functools import lru_cache
import json
from math import hypot, isclose
import re

import measure
import terrain


def require(ok,why):
    if not ok:
        raise ValueError(why)


def read(name):
    return (measure.ROOT/name).read_text(encoding="utf-8")


def tables():
    output=measure.results()
    for label,source in output.items():
        require(measure.encode(source)==read(label+".tsv"),label)
    require(read("anchors.tsv")==terrain.encoded(),"Terrain anchors")
    return {name:list(csv.DictReader(read(name+".tsv").splitlines(),delimiter="\t")) for name in output}


def axis_label(sheet,x):
    # Re-express the chart in terms of meters per displayed tenth.
    offset,unit=(200,F(2)) if sheet=="I" else (0,F(6,5))
    return offset+(x/unit+F(1,2))//1


def authored(sheet,value):
    return (value-200)*2 if sheet=="I" else value*F(6,5)


@lru_cache(None)
def contact(width,sheet,value):
    """Enumerate the horizontal lattice independently of the virtual ruler."""
    aim=authored(sheet,value)
    pixel=min(range(width+1),key=lambda i:(abs(i*1200-aim*width),-i))
    pos=F(pixel*1200,width)
    # Every one-meter tick inherits the original fractional contact.
    # Seek the nearest tick in the half-open interval for the requested digit.
    candidates=(n for n in range(-8,9) if axis_label(sheet,pos+n)==value)
    return pixel,pos,min(candidates,key=abs)


def controls(data):
    count=0
    for r in data["pins"]:
        count+=1
        survey,mode=r["survey"],r["aid"]
        w=int(r["width_px"])
        a,b=(int(F(r["clue_"+k])*10) for k in "en")
        observed=mode in ("ruler","stamped")
        chosen=survey if mode=="stamped" else "I" if mode=="ruler" else "H"
        seq=[]
        if observed:
            seq.append("open")
            if chosen=="H":
                seq.append("switch")
            seq.append("probe")
        seq.append("place")
        final=[]
        for q,key,arrows in [(a,"east","WE"),(b,"north","SN")]:
            px,raw,nudge=contact(w,chosen,q)
            require(px==int(r[key+"_px"]),r)
            if observed and r["pass"]=="fine":
                raw+=nudge
                seq+=[arrows[nudge>0]]*abs(nudge)
            final.append(raw)
            require(abs(raw-F(r[key+"_m"]))<F(1,10**6),r)
        seq.append("pin")
        require(r["sequence"]==" ".join(seq) and int(r["scheduled_ms"])==250*len(seq),r)
        if observed:
            labels=[axis_label(chosen,x) for x in final]
            require(labels==[int(F(r["shown_"+k])*10) for k in "en"],r)
        truth=authored(survey,a),authored(survey,b)
        error=hypot(final[0]-truth[0],final[1]-truth[1])
        require(isclose(error,float(r["miss_m"]),abs_tol=1e-6),r)
        require(int(r["within_2m"])==(error<=2.),r)
    require(count==432,"Incomplete placements")
    totals={(r["survey"],r["aid"],r["pass"]):r for r in data["totals"]}
    for name in ("plain","player"):
        require(totals["I",name,"pointer"]["within_2m"]=="3",name)
        require(totals["H",name,"pointer"]["within_2m"]=="22",name)
    for s in "IH":
        require(totals[s,"stamped","pointer"]["within_2m"]=="22",s)
        require(totals[s,"stamped","fine"]["within_2m"]=="27",s)
    require(totals["H","ruler","fine"]["exact"]=="27","Matching pairs")
    require(totals["H","ruler","fine"]["false_match"]=="24","False agreement")
    require(sum(int(r["needs_reference"]) for r in data["ambiguity"])==8,"Reference gap")
    for r in data["ambiguity"]:
        a,b=float(r["clue_e"]),float(r["clue_n"])
        gap=8*hypot(a-50,b-50)
        require(abs(gap-float(r["separation_m"]))<1e-6,r)
    for r in data["lattice"]:
        w=int(r["width_px"])
        options={axis_label(r["survey"],F(1200*j,w)) for j in range(w+1)}
        require(len(options)==int(r["distinct_axis"]),r)
        require(sum(a in options and b in options for a,b in measure.MARKS)==int(r["exact_clues"]),r)
    print("432 placements and 6 contact grids. The unstamped harbor ruler has 24 false matches.")


def page():
    html=read("index.html")
    match=re.search(r'<script id="words" type="application/json">(.*?)</script>',html,re.S)
    require(match,"Missing word catalog")
    catalog=json.loads(match[1])
    languages=set("en ko ja zh-Hans zh-Hant fr de pt-BR es".split())
    require(set(catalog)==languages,"Language choices")
    fields=set(re.findall(r'data-(?:label|t)="([^"]+)"',html))
    require(fields<=set(catalog["en"]),"Missing static message")
    for name,words in catalog.items():
        require(set(words)==set(catalog["en"]) and f'lang="{name}"' in html,name)
        for key,value in words.items():
            parts=lambda s:sorted(re.findall(r"\{\w+\}",s))
            require(value.strip() and parts(value)==parts(catalog["en"][key]),(name,key))
    deck=json.loads(re.search(r"const noteDeck=(.*?);",html)[1])
    require(tuple(map(tuple,deck))==measure.MARKS,"Clue schedule")
    require(html.count("noteDeck[")==1,"Keep the coordinates confined to the note")
    for forbidden in ["<iframe"," src=","fetch(","@import","requestAnimationFrame(","setInterval(","localStorage"]:
        require(forbidden not in html,forbidden)
    print(len(languages),"languages and",len(catalog["en"]),"messages per language")


def figures():
    for name,expected in [("scene",(1576,672)),("first",(1200,488)),("match",(1164,672))]:
        raw=(measure.ROOT/(name+".webp")).read_bytes()
        value=lambda pos,n:int.from_bytes(raw[pos:pos+n],"little")
        require(raw[:4]==b"RIFF" and raw[8:12]==b"WEBP" and value(4,4)==len(raw)-8,name)
        if raw[12:16]==b"VP8X":
            actual=value(24,3)+1,value(27,3)+1
        elif raw[12:16]==b"VP8 ":
            actual=value(26,2)&16383,value(28,2)&16383
        else:
            raise ValueError(name)
        require(actual==expected,(name,actual))
    for x,y,angle,h,u,v in list(terrain.anchors())[1:]:
        require(0<u<1 and 0<v<1 and h>=0,(x,y,angle))
        # A half-turn reverses horizontal displacement and preserves height.
        h2,u2,v2=terrain.project(x,y,(angle+180)%360)
        require(abs(u+u2-1)<1e-12 and h==h2,(x,y,angle))
    print("3 original WebP figures and 48 projection anchors")


if __name__=="__main__":
    controls(tables())
    page()
    figures()
