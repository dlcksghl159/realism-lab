"""Saffron, a low-poly display bird drawn in centimetres. Face positions are metres."""

from math import cos, radians, sin

from paint import uv
from texel import Face

BOX = ((0, 0), (1, 0), (1, 1), (0, 1))
OUTLINE = ((0, 0), (8, 0), (8, 12), (7.7, 18), (7, 21),
           (6.2, 24), (3.1, 22), (0.6, 18), (0, 15))
FAN = (
    # Root, sweep in plan, lift
    ((31, 8, 2.2), -5, 7),
    ((26, 3, 1.8), -10, 5),
    ((20, -1, 1.4), -17, 4),
    ((13, -6, 1.0), -22, 1),
)
MODES = ("coarse", "equal", "matched")
MATERIAL = "newmtl Saffron\nKd 1 1 1\nillum 1\nmap_Kd paint.png\n"


def panel(points, tile, st=None, group="trim", reverse=False):
    """Triangulate a convex patch. For a palette chip, reuse one solid texel."""
    xyz = [tuple(x/100 for x in p) for p in points]
    if st is None:
        st = BOX
    for j in range(1, len(xyz)-1):
        ids = (0, j+1, j) if reverse else (0, j, j+1)
        coords = BOX[:3] if len(tile) == 1 else [st[k] for k in ids]
        corners = tuple(uv(tile, s, t) for s, t in coords)
        yield Face(group, tuple(xyz[k] for k in ids), corners)


def feather(tile, side=1, index=0, factor=1.0):
    (x, y, z), sweep, lift = FAN[index]
    a, b = radians(sweep), radians(lift)
    pts = []
    for u, v in OUTLINE:
        across, along = (u-4)*factor, v*factor
        dx = cos(a)*cos(b)*along - sin(a)*across
        dy = sin(a)*cos(b)*along + cos(a)*across
        pts.append((side*(x+dx), y+dy, z+sin(b)*along))
    st = [(u/8, v/24) for u, v in OUTLINE]
    yield from panel(pts, tile, st, "flight", reverse=side > 0)


def wings(side):
    rows = [
        ((4, -10, 1.8), (4, 0, 4.5), (5, 9, 4.0)),
        ((10, -12, 2.2), (11, 1, 5.1), (12, 14, 5.3)),
        ((15, -14, 2.3), (17, 2, 5.2), (20, 17, 5.0)),
        ((19, -13.5, 2.2), (24, 4, 4.7), (27, 16, 4.2)),
        ((23, -11, 2.5), (29, 2, 3.8), (36, 12, 3.9)),
    ]

    def signed(p):
        return side*p[0], p[1], p[2]

    for i in range(4):
        for j in range(2):
            ij = [(i, j), (i+1, j), (i+1, j+1), (i, j+1)]
            pts = [signed(rows[k][l]) for k, l in ij]
            tex = [(k/4, l/2) for k, l in ij]
            yield from panel(pts, "cover", tex, reverse=side < 0)
    # Leading edge, then small layered coverts over the roots.
    for a, b in zip(rows, rows[1:]):
        p, q = a[-1], b[-1]
        s, t = [(x, y+.7, z-1.4) for x, y, z in (p, q)]
        yield from panel([signed(k) for k in (p, q, t, s)], "s", reverse=side < 0)
    for i in range(4):
        x = 8 + 4*i
        y = 3 + 1.4*i
        pts = [(x-2.5, y, 6.2), (x+0.8, y-5, 5.9),
               (x+3, y-2, 5.8), (x+1, y+1, 6.2)]
        yield from panel([signed(p) for p in pts], "rooy"[i], reverse=side < 0)
        yield from panel([signed(pts[1]), signed(pts[2]),
                          signed((x, y-1.4, 6.55))], "yypp"[i], reverse=side < 0)


def tail(side):
    for outer in (0, 1):
        pts = []
        for u, v in OUTLINE:
            width = (u-4)*0.69
            x = 1 + outer*3.3 + (0.05 + outer*0.070)*v
            pts.append((side*(x+width), -15-v*(1-outer*0.175), -1.2-outer*.8-v*.06))
        yield from panel(pts, "tail", [(u/8, v/24) for u, v in OUTLINE], reverse=side > 0)


def ring(y, crown, high, width, top, low, throat, bottom, inset=0):
    right = [(crown, high), (width-inset, top), (width, low), (throat, bottom)]
    section = [(-crown, high), *right, *((-x, z) for x, z in right[:0:-1])]
    return [(x, y, z) for x, z in section]


def hull(rings, head):
    yield from panel(rings[0], "d", reverse=True)
    yield from panel(rings[-1], "d" if head else "o")
    if not head:
        yield from panel((rings[1][0], rings[1][1], rings[3][1], rings[3][0]),
                         "body", group="back")
    for n, (p, q) in enumerate(zip(rings, rings[1:])):
        for j in range(8):
            k = (j + 1) % 8
            quad = (p[j], p[k], q[k], q[j])
            tile = "rump" if j == 0 else "gbrroorb"[j]
            coords = ((0, 1), (0, 0), (1, 0), (1, 1)) if j < 4 else (
                (0, 0), (0, 1), (1, 1), (1, 0))
            if head and n in (1, 2):
                if j == 0:
                    yield from panel(quad, "crown", [(u, (v+n-1)/2) for u, v in BOX])
                    continue
                tile = ("crown", "brow", "eye", "w", "p", "w", "eye", "brow")[j]
                coords = [((u+n-1)/2, v) for u, v in coords]
            elif head and n == 0:
                tile = "ktywwpyt"[j]
            elif head:
                tile = "gBdpwwdb"[j]
            elif n in (1, 2):
                if j == 0:
                    continue
                tile = "side" if j in (1, 7) else "breast"
                coords = [((u+n-1)/2, v if tile == "side" else (v + int(j in (2, 6)))/2)
                          for u, v in coords]
            elif n == 3:
                tile = "tdwpypwd"[j]
            yield from panel(quad, tile, coords)


def beak():
    base = [(0, 26, 9.1), (3.5, 26, 5), (0, 26, 2.1), (-3.5, 26, 5)]
    tip = (0, 43, 3.1)
    for j, color in enumerate("xRrb"):
        yield from panel([base[j], base[(j+1) % 4], tip], color)
    yield from panel([(0, 26.5, 9.1), (1.1, 26.5, 7.9), (0, 38, 5.1)], "B")


def crest():
    for i in range(-2, 3):
        x = i*1.8
        back = (x*1.5, 4 + 2.0*abs(i), 15.2-abs(i)*0.9)
        left, right = (x-1.4, 18, 14.9), (x+1.4, 18, 14.9)
        ridge = (x, 13, 16.0)
        yield from panel([left, back, ridge], "gkTsT"[i+2])
        yield from panel([ridge, back, right], "dgktg"[i+2])


def bird(mode="matched"):
    if mode not in MODES:
        raise ValueError(mode)
    for side in (1, -1):
        for j in range(4):
            yield from feather(mode, side, j)
        yield from wings(side)
        yield from tail(side)
    yield from hull([
        ring(-20, 2.0, 1.9, 4, 1, -1.5, 2, -3),
        ring(-12, 4, 8, 7.4, 3.7, -2, 4, -6.7),
        ring(0, 4, 8, 10.3, 4.2, -3.3, 5.5, -8.9),
        ring(12, 4, 8, 8.3, 4.2, -3, 4.8, -7.9),
        ring(17, 3.3, 6, 6, 3, -1, 3, -5),
    ], False)
    yield from hull([
        ring(7, 2.5, 9.5, 5, 7, 1, 2, -2),
        ring(12, 3.4, 14.5, 8.5, 11, 1.5, 4.4, -4.6, 2.7),
        ring(18, 3.8, 15.3, 9.8, 12.5, 1.2, 5, -4.9, 2.4),
        ring(23, 3.1, 13.6, 8.5, 11.6, 1.5, 4.4, -4.6, 2.6),
        ring(27, 2.2, 9.7, 4.5, 8, 2, 2.5, -0.6),
    ], True)
    yield from beak()
    yield from crest()


def obj(mode="matched"):
    """One display mesh. Coordinates in metres, bottom-left UV and flat shading."""
    positions, coords = {}, {}
    groups = {}
    for face in bird(mode):
        tokens = []
        for point, corner in zip(face.xyz, face.uv):
            vi = positions.setdefault(point, len(positions)+1)
            ti = coords.setdefault(corner, len(coords)+1)
            tokens.append(f"{vi}/{ti}")
        groups.setdefault(face.group, []).append("f " + " ".join(tokens))
    lines = ["# Saffron in metres", "mtllib saffron.mtl", "o Saffron"]
    for tag, table in (("v", positions), ("vt", coords)):
        lines.extend(tag + " " + " ".join(f"{n:.13g}" for n in v) for v in table)
    lines.extend(("usemtl Saffron", "s off"))
    for name, fs in groups.items():
        lines.extend(("g " + name, *fs))
    return "\n".join(lines) + "\n"
