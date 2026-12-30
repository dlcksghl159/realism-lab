"""The bellmaker's almanac. A reader and a separately scored map. MIT.

One action consumes a quarter second in this scheduled replay only.
Run with --save to replace the generated tables.
"""

from dataclasses import dataclass
from fractions import Fraction as F
from math import hypot
from pathlib import Path
from statistics import mean
import sys


ROOT = Path(__file__).resolve().parent
MARKS = ((643,377),(292,681),(734,548),(456,233),
         (325,415),(551,726),(610,460),(388,599),(500,500))
WIDTHS = (240,360,600)
MODES = ("plain","player","ruler","stamped")
SHEETS = ("I","H")
CENTER = (F(600),F(600))
SLOT = 250
LIMIT = 2


def nearest(x):
    return (x+F(1,2))//1


def readings(sheet,point):
    """The presentation reports tenths. It never receives the clue."""
    return tuple(nearest(200+x/2 if sheet=="I" else 5*x/6) for x in point)


def pixel_to_field(pixels,width):
    return tuple(F(x*1200,width) for x in pixels)


def location(sheet,clue):
    """An author's intended ground point, evaluated only when scoring."""
    return tuple(F(2*(x-200)) if sheet=="I" else F(6*x,5) for x in clue)


def distance(a,b):
    return hypot(a[0]-b[0],a[1]-b[1])


@dataclass(frozen=True)
class Run:
    sheet: str
    pixels: tuple
    point: tuple
    visible: tuple
    actions: tuple


class Chart:
    def __init__(self,width,mode):
        self.width=width
        self.mode=mode
        self.sheet="I"
        self.open=False
        self.pixels=()
        self.point=CENTER
        self.actions=[]

    def read(self):
        if self.mode=="player":
            return readings(self.sheet,CENTER)
        if self.open:
            return readings(self.sheet,self.point)
        return ()

    def ruler(self):
        self.open=True
        self.actions.append("open")

    def switch(self):
        self.sheet="H"
        self.actions.append("switch")

    def touch(self,pixels,action):
        self.pixels=pixels
        self.point=pixel_to_field(pixels,self.width)
        self.actions.append(action)

    def nudge(self,axis,step):
        point=list(self.point)
        point[axis]+=step
        if not 0<=point[axis]<=1200:
            raise ValueError("Nudge outside map")
        self.point=tuple(point)
        self.actions.append((("W","E"),("S","N"))[axis][step>0])

    def finish(self):
        return Run(self.sheet,self.pixels,self.point,self.read(),tuple(self.actions)+("pin",))


def reader(width,mode,clue,stamp,nudges):
    """A reproducible policy using only the displayed numbers and title."""
    area=Chart(width,mode)
    if mode in ("plain","player"):
        uv=[F(q,1000) for q in clue]
    else:
        area.ruler()
        if mode=="stamped" and stamp!=area.sheet:
            area.switch()
        anchor=area.read()
        sample=(width//4,3*width//4)
        area.touch(sample,"probe")
        second=area.read()
        # Recover both signed scales from two public observations.
        uv=[F(1,2)+(F(t,width)-F(1,2))*F(q-a,b-a)
            for q,a,b,t in zip(clue,anchor,second,sample)]
    area.touch(tuple(nearest(u*width) for u in uv),"place")
    if nudges and area.open:
        for axis in (0,1):
            while area.read()[axis]!=clue[axis]:
                sign=1 if area.read()[axis]<clue[axis] else -1
                area.nudge(axis,sign)
                if len(area.actions)>60:
                    raise ValueError("Unreachable displayed value")
    return area.finish()


def pins():
    yield ("survey id clue_e clue_n width_px aid pass ruler_sheet east_px north_px"
           " east_m north_m shown_e shown_n exact miss_m within_2m false_match"
           " actions scheduled_ms sequence").split()
    for survey in SHEETS:
        for number,clue in enumerate(MARKS,1):
            intended=location(survey,clue)
            for width in WIDTHS:
                for mode in MODES:
                    stamp=survey if mode=="stamped" else None
                    for nudge in (False,True):
                        run=reader(width,mode,clue,stamp,nudge)
                        error=distance(intended,run.point)
                        same=run.visible==clue
                        display=tuple(number/10 for number in run.visible) if run.visible else ("-","-")
                        yield (survey,number,clue[0]/10,clue[1]/10,width,mode,
                               "fine" if nudge else "pointer",run.sheet if mode in MODES[2:] else "-",
                               *run.pixels,*map(float,run.point),*display,int(same) if run.visible else "-",
                               error,int(error<=LIMIT),int(same and error>LIMIT) if run.visible else "-",
                               len(run.actions),SLOT*len(run.actions)," ".join(run.actions))


def ambiguity():
    yield "id clue_e clue_n island_e_m island_n_m harbor_e_m harbor_n_m separation_m minimax_m needs_reference".split()
    for number,clue in enumerate(MARKS,1):
        point=location("I",clue)
        other=location("H",clue)
        gap=distance(point,other)
        yield (number,clue[0]/10,clue[1]/10,*map(float,point),*map(float,other),gap,gap/2,int(gap>LIMIT*2))


def lattice():
    yield "survey width_px distinct_axis possible_axis exact_clues within_2m_clues worst_best_m".split()
    for sheet in SHEETS:
        for w in WIDTHS:
            axis=[F(i*1200,w) for i in range(w+1)]
            labels={readings(sheet,(v,))[0] for v in axis}
            hits=sum(all(q in labels for q in clue) for clue in MARKS)
            errors=[]
            for clue in MARKS:
                p=location(sheet,clue)
                # Cartesian product. Minimize each squared component independently.
                closest=tuple(min(axis,key=lambda v:abs(v-x)) for x in p)
                errors.append(distance(p,closest))
            yield (sheet,w,len(labels),max(labels)-min(labels)+1,hits,
                   sum(x<=LIMIT for x in errors),max(errors))


def summarize(rows):
    yield "survey aid pass trials exact false_match within_2m mean_m worst_m mean_actions max_actions mean_ms".split()
    for survey in SHEETS:
        for mode in MODES:
            for finish in ("pointer","fine"):
                group=[r for r in rows if r[0]==survey and r[5]==mode and r[6]==finish]
                sums=tuple(sum(r[i] for r in group) if mode!="plain" or i==16 else "-" for i in (14,17,16))
                yield (survey,mode,finish,len(group),*sums,mean(r[15] for r in group),
                       max(r[15] for r in group),mean(r[18] for r in group),max(r[18] for r in group),
                       mean(r[19] for r in group))


def results():
    rows=list(pins())
    return {"pins":rows,"totals":list(summarize(rows[1:])),
            "ambiguity":list(ambiguity()),"lattice":list(lattice())}


def encode(rows):
    def string(v):
        return f"{v:.6f}".rstrip("0").rstrip(".") if isinstance(v,float) else str(v)
    return "".join("\t".join(map(string,row))+"\n" for row in rows)


if __name__=="__main__":
    if sys.argv[1:] not in ([],["--save"]):
        raise SystemExit("Use --save to replace the four tables.")
    for name,rows in results().items():
        data=encode(rows)
        if "--save" in sys.argv:
            (ROOT/(name+".tsv")).write_text(data,encoding="utf-8",newline="\n")
        if name!="pins":
            print(data)
