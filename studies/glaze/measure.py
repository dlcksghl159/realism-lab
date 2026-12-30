"""The Quiet Pearl. MIT. Run with --save to replace the tabulated section experiment."""

from functools import lru_cache
from math import atan, degrees, exp, log, radians, sqrt, tan
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
R, W = 56.0, 1.2
LIGHTS = {"slit": 1.4, "broad": 8.0}
# Original clay cut, outer depression, color coefficient in mm.
SECTIONS = {
    "pool": (.180, .030, .150),
    "lean": (.180, .135, .045),
    "deep": (.285, .135, .150),
    "inlay": (.180, 0.0, .150),
    "satin": (.180, .030, .150),
}
METHODS = ("smooth", "clay", "borrowed", "measured", "known")
WIDTHS = (1, 3, 9)
ANGLES = tuple(t + .5 for t in range(-32, 32))
PAINT = (.43, .665, .548)
COEFFICIENT = (3.7, 1.15, 1.55)
LUMA = (.2126, .7152, .0722)
DEADBAND = 1 / 255


def profile(x):
    return max(0, 1-(x/W)**2)**2


def painting(x, section):
    p = SECTIONS[section][2] * profile(x)
    return tuple(body * exp(-k*p) for body, k in zip(PAINT, COEFFICIENT))


def luminance(rgb):
    return sum(c * k for c, k in zip(rgb, LUMA))


def heading(x, depth, curved=True):
    slope = -x / sqrt(R*R - x*x) if curved else 0
    slope += 4*depth*x/(W*W) * max(0, 1-(x/W)**2)
    return -2*degrees(atan(slope))


def lamp(x, depth, source, satin=False, curved=True):
    gloss = 1.2 + (3*(1-profile(x)) if satin else 0)
    sigma = sqrt(source*source + gloss*gloss)
    return heading(x, depth, curved), .77*source/sigma, -.5/(sigma*sigma)


def sample(params, angle):
    center, peak, factor = params
    return peak * exp(factor*(angle-center)**2)


@lru_cache(None)
def fit(section):
    """One close reading per finish. At a tie keep the lower lamp angle."""
    clay, true, _ = SECTIONS[section]
    peaks, heights = [], []
    for sign in (-1, 1):
        x = sign*W*.5
        spec = lamp(x, true, LIGHTS["slit"], section == "satin")
        peak = max(range(-54,55,2), key=lambda angle: sample(spec, angle))
        peaks.append(peak)
        slope = -tan(radians(.5*peak))
        heights.append(sign*W/1.5 * (slope + x/sqrt(R*R - x*x)))
    return peaks[0], peaks[1], min(clay, max(0, sum(heights)/2))


def depth_for(section, method):
    if method == "borrowed":
        return fit("pool")[2]
    if method == "measured":
        return fit(section)[2]
    if method == "smooth":
        return 0.0
    return SECTIONS[section][0 if method == "clay" else 1]


def calibration():
    yield "section clay_mm surface_mm color_mm left_deg right_deg estimate_mm".split()
    for name, params in SECTIONS.items():
        yield (name, *params, *fit(name))


def colors():
    yield "section x_mm rule red green blue luminance log_g_over_r".split()
    for name in SECTIONS:
        for x in (0, .5*W, W, 2*W):
            layer = painting(x, name)
            shadow = tuple(c*luminance(layer)/luminance(PAINT) for c in PAINT)
            for rule, rgb in [("layer",layer), ("shadow",shadow), ("plain",PAINT)]:
                yield (name, x, rule, *rgb, luminance(rgb), log(rgb[1]/rgb[0]))


def centers(n, phase):
    """phase is in quarter pixels."""
    reach = (n+1)//2
    return tuple((j + phase/4) * (2*W/n) for j in range(-reach,reach+1))


@lru_cache(4096)
def pixel(center, width, depth, source, count, satin=False, curved=True):
    step = width/count
    sums = [0.]*len(ANGLES)
    for i in range(count):
        x = center + (i+.5-.5*count)*step
        mu, gain, factor = lamp(x, depth, source, satin, curved)
        for j, angle in enumerate(ANGLES):
            d = angle - mu
            sums[j] += gain*exp(factor*d*d)
    return tuple(v/count for v in sums)


def sweep(section, n, phase, light, method, count):
    depth = depth_for(section, method)
    satin = method == "reference" and section == "satin"
    return tuple(pixel(x,2*W/n,depth,LIGHTS[light],count,satin) for x in centers(n,phase))


def errors(ref, chart, n, phase):
    diff = [[a-b for a,b in zip(pred,ideal)] for pred,ideal in zip(chart,ref)]
    values = [abs(v) for px in diff for v in px]
    steps = [abs(a-b) for px in diff for a,b in zip(px,px[1:])]
    xs = centers(n,phase)
    # Compare exact quarter-pixel coordinates. Resolve ties toward negative x.
    indices = range(len(xs))
    a,b = [min(indices, key=lambda i: abs(4*(i-(n+1)//2)+phase-sign*n)) for sign in (-1,1)]
    active = reversed_sign = lost = 0
    if a != b:
        for i in range(len(ANGLES)):
            reference_contrast = ref[b][i]-ref[a][i]
            predicted_contrast = chart[b][i]-chart[a][i]
            if abs(reference_contrast)>DEADBAND:
                active += 1
                if abs(predicted_contrast)<=DEADBAND:
                    lost += 1
                elif reference_contrast * predicted_contrast < 0:
                    reversed_sign += 1
    return (sum(values)/len(values), sum(steps)/len(steps), max(steps), active, reversed_sign, lost)


def trials():
    for section in SECTIONS:
        for light in LIGHTS:
            for n in WIDTHS:
                for phase in range(4):
                    yield section,n,phase,light


def measurements():
    yield "section pixels phase_quarters light method taps mean_error mean_step worst_step active reversed lost".split()
    for case in trials():
        section,n,phase,light = case
        ref = sweep(*case,"reference",96)
        for method in METHODS:
            for count in (1,8):
                yield (*case, method, count, *errors(ref,sweep(*case,method,count),n,phase))
        if section == "satin":
            yield (*case, "variable", 8, *errors(ref,sweep(*case,"reference",8),n,phase))


def convergence():
    yield "section pixels phase_quarters light mean_error mean_step worst_step worst_sample".split()
    for case in trials():
        a,b = [sweep(*case,"reference",n) for n in (96,192)]
        stats = errors(b,a,case[1],case[2])
        peak = max(abs(x-y) for p,q in zip(a,b) for x,y in zip(p,q))
        yield (*case,*stats[:3],peak)


def ambiguity():
    yield "surface aperture center_mm width_mm light lamps max_difference mean_difference".split()
    for curved in (False,True):
        for part,x,width in (("center",0.,2*W), ("offset",.5*W,2*W),
                             ("left",-.5*W,W/4), ("right",.5*W,W/4)):
            for light,source in LIGHTS.items():
                cut,stud = [pixel(x,width,d,source,192,False,curved) for d in (.135,-.135)]
                for scale in (0,.5):
                    delta = [p-q for p,q in zip(cut,stud)]
                    changes = [abs(a+scale*b) for a,b in zip(delta,reversed(delta))]
                    yield ("sphere" if curved else "flat",part,x,width,light,
                           2 if scale else 1,max(changes),sum(changes)/len(changes))


TABLES={"calibration":calibration,"colors":colors,"sweep":measurements,
        "convergence":convergence,"ambiguity":ambiguity}


def encoded(row):
    return "\t".join(f"{v:.10f}" if isinstance(v,float) else str(v) for v in row)


def table(fn):
    return "".join(encoded(row)+"\n" for row in fn())


if __name__=="__main__":
    if sys.argv[1:] not in ([],["--save"]):
        raise SystemExit("Use --save to replace the five measurement tables.")
    for key,fn in TABLES.items():
        text=table(fn)
        if "--save" in sys.argv:
            (ROOT / (key+".tsv")).write_text(text,encoding="utf-8",newline="\n")
        print(key,text.count("\n")-1,"rows")
