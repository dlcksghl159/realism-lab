"""Two pieces of blue cloth on a sloping last. The eyelets ride on the moving edge."""
from math import pi, sin, cos, exp, tau
from random import Random

from felt import V, unit, box, mesh, grid, object_at, yarn, lathe, ellipsoid, ring, bezier, sample
from timing import slide, value

D = {}
N, M = 44, 48
PIN = [20.83, 25.39, 29.95, 34.51]


def z0(x):
    return 38.33 - (x-18.4)*10.02/19.4


def point(side, x, distance, gap):
    # Distance to the selvage. Two hand-cut halves meet at y = 0.
    v = (x-18.4)/19.4
    t = distance/16.65
    opening = gap*(.025+.975*(1-slide(v, .18, .95)))
    y = side*(distance + (opening+.17)*(1-t)**1.6 + .172*sin(5*v+side))
    drape = .44*sin(13*t+side+v*3.2) + .16*sin(x*2.4+2*t) + .113*sin(x+9*t)
    z = z0(x) + .87 + drape*.33 + opening*.097*(1+cos(12*t+4*v)) - .105*t*t
    return V((x, y, z))


def pad(old=False, drop=0):
    # Wedge under the lacing. The tabletop reaches z 27.97.
    end = [(18.4, 27.96), (37.8, 27.96), (37.8, 28.31), (18.4, 38.33)]
    if old:
        end = [(16.33, 27.96), (36.34, 27.96), (36.34, 28.3), (16.33, 39.82)]
    geom = [(x, y, z-drop) for y in [-17.63, 17.63] for x, z in end]
    last = mesh(None, "Last", "Lacquer", geom,
         [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3),
          (3, 7, 4, 0)], bevel=.21)
    for side in [-1, 1]:
        y = 17.66*side
        ellipsoid(None, "Rivet", "Gold", (22.84, y, 32.47-drop), (1.05, .27, 1.05))
        ellipsoid(None, "Stamp", "Patina", (22.84, y, 32.47-drop), (.54, .29, .54))
    return last


def update(key, vertices, faces, name, mat, edge=0):
    if key not in D:
        obj = mesh(None, name, mat, vertices, faces)
        if edge:
            m = obj.modifiers.new("Thickness", "SOLIDIFY")
            m.thickness = unit*edge
            m = obj.modifiers.new("Round edges", "BEVEL")
            m.width = unit*edge*.28
            m.segments = 3
        D[key] = obj
    else:
        geo = D[key].data
        geo.vertices.foreach_set("co", [a*unit for p in vertices for a in p])
        geo.update()


def cord(key, path, mat, r, tails=False):
    xyz, a = [], None
    for i, p in enumerate(path):
        d = (path[min(i+1, len(path)-1)] - path[max(i-1, 0)]).normalized()
        if a is None:
            ref = V((0, 0, 1)) if abs(d.z) < .9 else V((1, 0, 0))
            a = d.cross(ref).normalized()
        else:
            a = (a-d*d.dot(a)).normalized()
        b = d.cross(a)
        size = r if not tails else r*(1-.61*(i/(len(path)-1))**10)
        for j in range(10):
            q = tau*j/10
            xyz.append(p + size*(cos(q)*a+sin(q)*b))
    update(key, xyz, grid(10, len(path)), "Thread", mat)


def update_cloth(t, state):
    gap = state["gap"]
    for side in [-1, 1]:
        # X along the sloping face. Outward distance along Y.
        def place(x, d):
            return point(side, x, d, gap)
        vs = [place(18.4+19.4*i/(N-1), 16.65*j/(M-1)) for j in range(M) for i in range(N)]
        update(("felt", side), vs, grid(N, M, cyclic=False, flip=side<0), "Cloth", "Blue", .54)
        for i, d in enumerate([.22, 15.97]):
            path = sample(lambda v:place(18.45+v*19.30, d) + V((.08, 0, .09)), 54)
            cord(("edge", side, i), path, "Lagoon", .28)
        for i in range(14):
            path = sample(lambda v:place(18.66+1.34*i+.91*v, 14.9) + V((0, 0, .07)), 5)
            cord(("trim", side, i), path, "Flax", .116)
        for i, x in enumerate(PIN):
            prop = ("eyelet", side, i)
            if prop not in D:
                hole = object_at(None, "Eye", angles=(0, 28, 0))
                ring(hole, "Binding", "Patina", (0, 0, 0), 1.07, .21, segments=30)
                ellipsoid(hole, "Dark", "Sole", (0, 0, .03), (1.02, 1.02, .17), segments=22)
                D[prop] = hole
            D[prop].location = (place(x, 2.62)+V((.11, 0, .12)))*unit

    def end(i, s):
        return D["eyelet", s, i].location/unit + V((.21, 0, .23))
    # The upper two crossings ease apart. Twist a fine highlight into each stitch.
    for i in range(len(PIN)-1):
        for s in [-1, 1]:
            a = end(i, s)
            b = end(i+1, -s)
            def line(v):
                lift = (.79 + .55*s + gap*(.29 if i < 2 else .03))*sin(pi*v)
                return a.lerp(b, v) + V((.36*lift, 0, .33+lift))
            path = sample(line, 30)
            cord(("thread", i, s), path, "Silk", .62)
            cord(("twist", i, s), [q+V((.42*sin(k*1.4), .22*s*sin(k*1.4), .49*cos(k*1.4)))
                                     for k, q in enumerate(path)], "Hem", .16)

    # A slipping end breaks contact with the near hand. It is caught again before the pull.
    p = state
    for side, hand in [(-1, "left"), (1, "right")]:
        dot = V(p[hand]) + V((0, 0, p["drop"]))
        start = end(0, side)
        open_at = V((20.1, -5.78, p["catch"]))
        touch = p["grip"] if side < 0 else 1.
        finish = open_at.lerp(dot, touch)
        # Park both ends after the repair. The next stitch begins on the pickup.
        parked = slide(t, 72, 79) - slide(t, 137, 148)
        if p["continued"]:
            parked *= 1-slide(t, 79, 89)+slide(t, 128, 140)
        finish = finish.lerp(V((22.01, 12.6*side, z0(22.01)+1.07)), parked)
        flutter = value(t, (19, 0), (24, 1), (32, -.19), (41, 0)) if side < 0 else 0
        bounce = V((2.73, 2, 4.6))*flutter
        mid = start.lerp(finish, .5) + V((.92, 0, 1.19)) + bounce
        path = bezier(start, mid + V((1.34, -1.46*side, 1.89)),
                      mid + V((1.14, 2.18*side, .59)), finish, 28)
        tail = V((3.14-.36*parked, 2.14*side, -.53-1.05*parked))
        path += bezier(finish, finish+V((.81, 1.16*side, .18)), finish+tail+bounce*.46,
                       finish+tail+V((1., 2.2*side, -.88))+bounce*.23, 13)[1:]
        # Let go along the slope of the last. The diagonal keeps the loose
        # cord out of the wrist's path during the two taps.
        for j, q in enumerate(path):
            u = j/(len(path)-1)
            x = start.x + 8.7*u + .45*sin(u*tau)
            y = start.y + side*(11.62*u - .54*sin(u*tau))
            z = z0(x) + 1.33 + .26*sin(u*5)*sin(pi*u)
            q[:] = q.lerp(V((x, y, z)), parked)
        cord(("knot", side), path, "Silk", .45, True)
    for key, obj in D.items():
        if key[0] == "eyelet":
            obj.location.z -= unit*state["drop"]
        else:
            obj.location.z = -unit*state["drop"]
