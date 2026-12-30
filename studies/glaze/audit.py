"""Numerical checks on the section model. No files are created. MIT."""

from functools import lru_cache
from math import atan2, ceil, degrees, exp, hypot, pi, sqrt

import measure

# Independent geometry. Reflect the incoming ray (0, -1) around a unit
# normal estimated from a small baseline on the actual height function.
def ray(x, depth, curved=True):
    def z(u):
        foot = max(0, 1 - u*u / 1.44)
        sphere = -u*u / (56 + sqrt(3136-u*u)) if curved else 0
        return sphere - depth*foot*foot

    h = .00001
    nx, nz = z(x-h)-z(x+h), 2*h
    length = hypot(nx,nz)
    nx, nz = nx / length, nz / length
    return degrees(atan2(2*nx*nz, 2*nz*nz-1))


# Gauss-Legendre on separate subintervals. Split at both shoulders.
def nodes(a,b,span):
    legendre = (
        (.1834346424956498, .3626837833783620),
        (.5255324099163290, .3137066458778873),
        (.7966664774136267, .2223810344533745),
        (.9602898564975363, .1012285362903763),
    )
    pieces = ceil((b-a)/span)
    half = (b-a)/(2*pieces)
    for i in range(pieces):
        c = a + (2*i+1)*half
        for x,w in legendre:
            yield c-x*half, w*half
            yield c+x*half, w*half


def beam(angle, reflection, width, blur):
    """Integrate two angular functions directly, including normalization."""
    area = sum(w * exp(-.5*((x-angle)/width)**2) * exp(-.5*((x-reflection)/blur)**2)
               for x,w in nodes(reflection-10*blur, reflection+10*blur, 1.4))
    return .77*area/(sqrt(2*pi)*blur)


@lru_cache(None)
def lights(x0, pixel_width, depth, width, satin, curved):
    a,b = x0-pixel_width/2, x0+pixel_width/2
    breaks = [a]+[x for x in (-1.2,1.2) if a < x < b]+[b]
    samples = []
    for start,end in zip(breaks,breaks[1:]):
        for x,weight in nodes(start,end,.06):
            blur = 1.2
            if satin:
                blur += 3*(1-max(0,1-x*x/1.44)**2)
            net = hypot(blur,width)
            samples.append((ray(x,depth,curved),net,weight*.77*width/(net*pixel_width)))
    return samples


def checks(full=False):
    max_direction = max_beam = max_96 = max_192 = max_amb = 0.
    angles = range(64) if full else (0,13,17,26,28,31,32,35,37,46,50,63)
    for depth in (-.135,0,.03,.135,.18,.285):
        for i in range(-160,161):
            x = (i+.15)*.01
            actual = ray(x,depth)
            max_direction = max(max_direction,abs(actual-measure.heading(x,depth)))
        for x in (-1.2, -.9, -.6, 0, .18, .695, 1.1):
            for source in (1.4,8.0):
                for satin in (False,True):
                    parameters=measure.lamp(x,depth,source,satin)
                    blur=1.2+3*(1-max(0,1-x*x/1.44)**2) if satin else 1.2
                    # Exactly at a shoulder, use the shared tangent.
                    reflect=ray(x,0 if x == -1.2 else depth)
                    for angle in (-18.5,-3.5,5.5,22.5):
                        expected=beam(angle,reflect,source,blur)
                        max_beam=max(max_beam,abs(expected-measure.sample(parameters,angle)))
    cases = set()
    for section,n,phase,light in measure.trials():
        if not full and (n,phase) not in ((1,0),(1,1),(3,2),(9,3)):
            continue
        for x in measure.centers(n,phase):
            cases.add((x,2.4/n,measure.SECTIONS[section][1],measure.LIGHTS[light],section=="satin",True))
    aux = {(x,w,a,source,False,curve) for curve in (False,True)
           for x,w in ((0,2.4),(.6,2.4),(.6,.3),(-.6,.3))
           for a in (-.135,.135) for source in (1.4,8.)}
    for case in cases | aux:
        x,w,d,source,satin,curve=case
        values=lights(*case)
        low,high=[measure.pixel(x,w,d,source,count,satin,curve) for count in (96,192)]
        for i in angles:
            angle=i-31.5
            truth=sum(scale*exp(-.5*((angle-mu)/q)**2) for mu,q,scale in values)
            if case in cases:
                max_96=max(max_96,abs(low[i]-truth))
                max_192=max(max_192,abs(high[i]-truth))
            if case in aux:
                max_amb=max(max_amb,abs(high[i]-truth))
    print("angle, angular convolution, 96, 192, 192 relief tests")
    print(" ".join(f"{v:.10g}" for v in (max_direction,max_beam,max_96,max_192,max_amb)))
    print(len(cases),"distinct section pixels,",len(aux),"relief pixels,",len(angles),"angles")
    if max_direction>1e-7 or max_beam>1e-7 or max_96>.0005 or max_192>.0002 or max_amb>.0002:
        raise ValueError("Quadrature or ray checks outside tolerance")


if __name__=="__main__":
    checks(True)
