"""The Quiet Pearl, finite point source and a square pixel. MIT.

A separate post-section test. Run --save to regenerate near.tsv and near-traces.tsv.
"""

import csv
from functools import lru_cache
from math import cos, sin, pi, radians, sqrt
import sys

from audit import nodes
from measure import ANGLES, ROOT


RADII = (500,56,20)
CASES = (("far","parallel"),) + tuple((r,k) for r in RADII for k in ("distance","direction","both"))
ALPHA, F0 = .05,.04
SQUARE_AREA = 2.4**2
HEADER = "radius_mm varying solver peak_abs mean_abs cut_minus_bead_at_plus_half max_delta_error".split()
TRACE = "radius_mm varying angle_deg cut bead cut_minus_bead".split()


def lobe(n_dot_l,nz,lz):
    """D V F NoL divided by its head-on planar value. V points up."""
    a2=ALPHA*ALPHA
    lh2=.5*(1+lz)
    nh2=(n_dot_l+nz)**2/(4*lh2)
    distribution=a2/(1-(1-a2)*nh2)
    fresnel=1+((1-F0)/F0)*(1-sqrt(lh2))**5
    return n_dot_l*distribution*distribution*fresnel/lh2


@lru_cache(None)
def square_grid(n):
    """Midpoints over a square aperture. The light is always in the xz plane."""
    points=[]
    for i in range(n):
        for j in range(n//2):
            x=(i+.5-.5*n)*2.4/n
            y=(j+.5)*2.4/n
            t=max(0.,1-(x*x+y*y)/1.44)
            for k,depth in enumerate((.135,-.135)):
                z=-depth*t*t
                s=-4*depth*t/1.44
                nz=1/sqrt(1+s*s*(x*x+y*y))
                points.append((k,x,y,z,nz*s*x,nz*s*y,nz))
    return points


@lru_cache(None)
def square(n,angle):
    if n%2 or n<2:
        raise ValueError("Use an even grid")
    sx,cz=sin(radians(angle)),cos(radians(angle))
    totals=[[0.,0.] for _ in CASES]
    for k,x,y,z,nx,ny,nz in square_grid(n):
        sun=lobe(nx*sx+nz*cz,nz,cz)
        totals[0][k]+=sun
        for i,radius in enumerate(RADII):
            lx,ly,lz=radius*sx-x,-y,radius*cz-z
            dd=lx*lx+ly*ly+lz*lz
            scale=radius*radius/dd
            length=sqrt(dd)
            point=lobe((nx*lx+ny*ly+nz*lz)/length,nz,lz/length)
            base=3*i+1
            totals[base][k]+=sun*scale
            totals[base+1][k]+=point
            totals[base+2][k]+=point*scale
    return tuple((a*2/n**2,b*2/n**2) for a,b in totals)


@lru_cache(None)
def disk_grid():
    """Polar integration over the dot. Outside the dot both surfaces coincide."""
    grid=[]
    for r,w in nodes(0,1.2,.2):
        u=r/1.2
        for j in range(64):
            phi=pi*(j+.5)/64
            c,s=cos(phi),sin(phi)
            for depth in (.135,-.135):
                dr=(4*depth/1.2)*u*(1-u*u)
                length=sqrt(1+dr*dr)
                normal=(-dr*c/length,-dr*s/length,1/length)
                p=(r*c,r*s,-depth*(1-u*u)**2)
                weight=w*r*(2*pi/128)*2/SQUARE_AREA
                grid.append((p,normal,weight if depth>0 else -weight))
    return grid


def direct(n,l):
    """A second evaluation using explicit unit vectors and BRDF factors."""
    hx,hy,hz=l[0],l[1],l[2]+1
    inv=1/sqrt(hx*hx+hy*hy+hz*hz)
    hx*=inv
    hy*=inv
    hz*=inv
    no_h=hx*n[0]+hy*n[1]+hz*n[2]
    lo_h=hx*l[0]+hy*l[1]+hz*l[2]
    no_l=l[0]*n[0]+l[1]*n[1]+l[2]*n[2]
    d=.05**2/(pi*(1-no_h*no_h+(.05*no_h)**2)**2)
    f=.04+.96*(1-lo_h)**5
    v=1/(4*lo_h*lo_h)
    return d*f*v*max(0,no_l)/(.04/(4*pi*.05**2))


@lru_cache(None)
def disk(angle):
    """Return only the contrasts, which are identically zero outside the circle."""
    axis=sin(angle*pi/180),0.,cos(angle*pi/180)
    totals=[0.]*len(CASES)
    for pos,normal,w in disk_grid():
        lamp=direct(normal,axis)*w
        totals[0]+=lamp
        for i,radius in enumerate(RADII):
            x,y,z=axis[0]-pos[0]/radius,-pos[1]/radius,axis[2]-pos[2]/radius
            inv=1/sqrt(x*x+y*y+z*z)
            alt=direct(normal,(x*inv,y*inv,z*inv))*w
            j=3*i+1
            totals[j]+=lamp*inv*inv
            totals[j+1]+=alt
            totals[j+2]+=alt*inv*inv
    return tuple(totals)


def summarize(values,reference):
    return (max(map(abs,values)),sum(map(abs,values))/len(values),values[ANGLES.index(.5)],
            max(abs(a-b) for a,b in zip(values,reference)))


def results():
    traces=[TRACE]
    data=[HEADER]
    for index,case in enumerate(CASES):
        # The polar contrasts are even in angle by reflection across x=0.
        # The Cartesian implementation still evaluates all 64 individually.
        ref=[disk(abs(a))[index] for a in ANGLES]
        data.append((*case,"polar",*summarize(ref,ref)))
        for n in (48,96):
            values=[]
            for a in ANGLES:
                cut,bead=square(n,a)[index]
                values.append(cut-bead)
                if n==96:
                    traces.append((*case,a,cut,bead,cut-bead))
            data.append((*case,f"grid{n}",*summarize(values,ref)))
    return {"near":data,"near-traces":traces}


def encode(rows):
    def field(x):
        return f"{0 if abs(x)<5e-13 else x:.12f}" if isinstance(x,float) else str(x)
    return "".join("\t".join(map(field,row))+"\n" for row in rows)


def validate(full=False):
    def read(name,header,count):
        with (ROOT/(name+".tsv")).open(encoding="utf-8",newline="") as f:
            rows=list(csv.reader(f,delimiter="\t"))
        if rows[0]!=header or len(rows)!=count+1:
            raise ValueError(name)
        return rows[1:]

    summary=read("near",HEADER,30)
    traces=read("near-traces",TRACE,640)
    tolerance=2e-12
    for i,case in enumerate(CASES):
        delta=[]
        for j,a in enumerate(ANGLES):
            r,kind,deg,cut,bead,diff=traces[64*i+j]
            if (r,kind)!=(str(case[0]),case[1]) or float(deg)!=a:
                raise ValueError(case)
            u,v,d=map(float,(cut,bead,diff))
            if min(u,v)<0 or abs(u-v-d)>tolerance:
                raise ValueError((u,v,d))
            delta.append(d)
            if full or a==.5:
                x,y=square(96,a)[i]
                if max(abs(x-u),abs(y-v))>tolerance:
                    raise ValueError((case,a))
        if max(abs(a-b) for a,b in zip(delta,reversed(delta)))>tolerance:
            raise ValueError("A symmetric patch and arc should give even profiles")
        for k,mode in enumerate(("polar","grid48","grid96")):
            r,kind,solver,peak,avg,half,maximum=summary[3*i+k]
            if (r,kind,solver)!=(str(case[0]),case[1],mode):
                raise ValueError((r,kind,solver))
            if full or mode=="polar":
                if abs(disk(.5)[i]-float(half))>float(maximum)+tolerance:
                    raise ValueError("Different center contrast")
            if mode=="grid96":
                expected=summarize(delta,delta)
                if max(abs(float(a)-b) for a,b in zip((peak,avg,half),expected))>tolerance:
                    raise ValueError("Summary differs from traces")
    if full:
        for key,rows in results().items():
            saved=summary if key=="near" else traces
            for current,written in zip(rows[1:],saved):
                for a,b in zip(current,written):
                    ok=abs(a-float(b))<tolerance if isinstance(a,float) else str(a)==b
                    if not ok:
                        raise ValueError((key,current,written))
    print(len(summary),"square-aperture summaries,",len(traces),"angle rows")


if __name__=="__main__":
    if sys.argv[1:] not in ([],["--save"]):
        raise SystemExit("Use --save to replace the two near-light tables.")
    for key,rows in results().items():
        if "--save" in sys.argv:
            (ROOT/(key+".tsv")).write_text(encode(rows),encoding="utf-8",newline="\n")
        if key=="near":
            print(encode(rows))
    validate(True)
