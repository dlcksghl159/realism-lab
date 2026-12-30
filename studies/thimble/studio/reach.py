"""Reach for the retired sketch and the rendered gait. No Blender required."""
from math import cos, hypot, pi, radians, sin, tau


def request(phase, old):
    duty = .375 if old else 1/3
    u = max(0.,(phase-duty)/(1-duty))
    sweep = u**3*(10-15*u+6*u**2)
    x = 54*(duty/2-phase+sweep)
    arc = sin(pi*u)**2
    up = 11.29*arc if old else 7.9*arc*(1+.22*cos(pi*u))
    angle = radians((37 if old else 33)*arc*sin(tau*u+.22))
    height = (24.72+1.44*cos(2*tau*phase+pi*.25) if old
              else 24.57+1.18*cos(2*tau*phase+pi/3))
    return hypot(x + 6.86*sin(angle),height - up - 6.86*cos(angle))


if __name__ == "__main__":
    for old in [True,False]:
        for n in [24,24000]:
            values=[request(i/n, old) for i in range(n)]
            print("first" if old else "final", n,min(values),max(values),
                  "outside",sum(v>=22.17 or v<=.49 for v in values))
            if not old:
                assert all(.49<v<22.17 for v in values)
            if n==24 and old:
                assert [i for i,v in enumerate(values) if v>=22.17] == [10,23]
                print([(i,round(values[i],6)) for i in (10,23)])
