"""Ground survey and independent orthographic projection for the almanac. MIT."""

from functools import lru_cache
from math import cos, exp, floor, pi, sin, sqrt
from pathlib import Path
import sys

ROOT=Path(__file__).resolve().parent
STEP=10
SIDE=1200
RES=SIDE//STEP
AZIMUTHS=(45,135,225,315)


def seed(i,j):
    n=(i*2713+j*5087+6463)%65521
    return ((n*n*253+97*n+8879)%65521)/65521


def noise(x,y):
    i,j=floor(x),floor(y)
    a,b=x-i,y-j
    a,b=a*a*(3-2*a),b*b*(3-2*b)
    return ((1-a)*seed(i,j)+a*seed(i+1,j))*(1-b)+((1-a)*seed(i,j+1)+a*seed(i+1,j+1))*b


def hill(x,y,cx,cy,rx,ry,amount):
    return amount*exp(-((x-cx)/rx)**2-((y-cy)/ry)**2)


@lru_cache(None)
def elevation(i,j):
    """Ground height in decimeters at a vertex. The sea surface is at zero."""
    x,y=i*STEP,j*STEP
    a=x+58*(noise(x/143+1,y/143)-.5)+20*(noise(x/47,y/47+5)-.5)
    b=y+56*(noise(x/143,y/143+16)-.5)+17*(noise(x/47+37,y/47)-.5)
    def raised(cx,cy,rx,ry,m):
        return hill(a,b,cx,cy,rx,ry,m)
    raw=-50+raised(550,635,406,368,130)
    raw+=raised(240,480,157,130,69)+raised(740,748,360,246,64)
    raw+=raised(422,782,138,156,141)+raised(569,880,138,115,92)
    raw+=raised(310,665,135,126,62)+raised(466,318,130,209,71)
    raw-=raised(635,501,151,159,67)+raised(804,370,130,207,61)
    raw-=raised(190,854,228,68,41)+raised(998,618,157,63,47)
    raw+=raised(938,285,173,127,126)+raised(1031,196,73,99,47)
    raw+=raised(170,208,92,79,102)+raised(1028,982,114,103,99)
    raw+=raised(772,634,69,49,16)
    raw-=raised(825,569,104,63,93)+raised(876,930,56,155,74)
    raw-=raised(281,242,45,88,63)+raised(210,428,86,37,31)
    raw+=raised(153,935,55,49,78)+raised(742,168,28,36,74)
    raw+=raised(88,787,29,21,61)+raised(1009,581,55,41,75)
    rough=(noise(x/61,y/61)-.5)*7+(noise(x/19,y/19)-.5)*4
    raw+=rough*max(1,min(3,(raw-35)/48))
    return floor(raw*10+.5)


def ground(e,n):
    """Height of the rendered triangle. Vertex heights stop at the waterline."""
    u,v=float(e)/STEP,float(n)/STEP
    i,j=min(floor(u),RES-1),min(floor(v),RES-1)
    a,b=u-i,v-j
    if a+b<=1:
        triangle=((i,j,1-a-b),(i+1,j,a),(i,j+1,b))
    else:
        triangle=((i+1,j+1,a+b-1),(i+1,j,1-b),(i,j+1,1-a))
    return sum(max(0,elevation(x,y))*w for x,y,w in triangle)/10


def project(e,n,angle):
    """A separate camera basis. Return fractions of the 4:3 relief canvas."""
    z=ground(e,n)
    yaw,pitch=angle*pi/180,31*pi/180
    right=(cos(yaw),-sin(yaw),0)
    up=(sin(yaw)*sin(pitch),cos(yaw)*sin(pitch),cos(pitch))
    delta=(float(e)-600,float(n)-600,z)
    dot=lambda axis:sum(p*q for p,q in zip(delta,axis))
    scale=.9/(1200*sqrt(2))
    return z,.5+dot(right)*scale,.505-dot(up)*scale*4/3


def anchors():
    yield "east_m north_m azimuth_deg height_m relief_x relief_y".split()
    for point in ((0,0),(1200,0),(0,1200),(1200,1200),(600,600),(433,808),
                  (597,562),(732,377),(669,749),(389.5,866.5),(945,257),(159,207)):
        for angle in AZIMUTHS:
            yield (*point,angle,*project(*point,angle))


def encoded():
    return "".join("\t".join(f"{v:.10f}" if isinstance(v,float) else str(v) for v in row)+"\n" for row in anchors())


if __name__=="__main__":
    if sys.argv[1:] not in ([],["--save"]):
        raise SystemExit("Use --save to replace anchors.tsv")
    if "--save" in sys.argv:
        (ROOT/"anchors.tsv").write_text(encoded(),encoding="utf-8",newline="\n")
    print("48 projection anchors")
