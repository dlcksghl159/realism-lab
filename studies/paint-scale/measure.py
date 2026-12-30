"""Surface and camera comparisons on the bird itself. Print the tables to stdout."""

from functools import lru_cache
from math import cos, floor, hypot, radians, sin, sqrt

from bird import FAN, MODES, bird, feather
from paint import SIZE, TILES
from render import raster
from texel import Face, interval, measure, projected

PROBE = 80, 216
VIEWS = (("front", 1), ("half", 0.5), ("quarter", 0.25))
HEADERS = {
    "surface": ("case faces uv_pos uv_neg triples texels_per_m dedup_bug_per_m "
                "max_u_mm max_v_mm short_mm long_mm multiplier_min multiplier_max"),
    "screen": "view tile side texel_id width_px height_px area_px short_px long_px",
    "tilt": ("tile side tested correct_misses affine_misses "
             "near_u_px near_v_px far_u_px far_v_px near_affine_v_px far_affine_v_px"),
    "roll": "tile dx_quarters dy_quarters box_w box_h area_px short_px long_px",
}


def cases():
    yield "back", [f for f in bird() if f.group == "back"]
    yield "single", list(feather("matched"))
    for mode in MODES:
        yield mode, [f for f in bird(mode) if f.group == "flight"]
    # Rotate an equal-area map in actual image units. The island may leave its tile.
    x, y, _ = TILES["equal"]
    cx, cy = x + 8, SIZE[1] - y - 6

    def turn(corner):
        u, v = corner[0]*SIZE[0]-cx, corner[1]*SIZE[1]-cy
        return ((cx + (u-v)/sqrt(2))/SIZE[0], (cy + (u+v)/sqrt(2))/SIZE[1])

    turned = [Face("flight", f.xyz, tuple(map(turn, f.uv))) for f in bird("equal")
              if f.group == "flight"]
    yield "turned", turned
    mixed = []
    for side in (1, -1):
        for i in range(4):
            mixed.extend(feather("matched", side, i, 1.25 if i == 0 else 1))
    yield "larger_pair", mixed


def area_2d(uv):
    (x, y), (a, b), (c, d) = uv
    return abs((a-x)*(d-y) - (c-x)*(b-y))*SIZE[0]*SIZE[1]/2


def area_3d(p):
    a, b, c = (q-x for q, x in zip(p[1], p[0]))
    d, e, f = (q-x for q, x in zip(p[2], p[0]))
    return hypot(b*f-c*e, c*d-a*f, a*e-b*d)/2


def surfaces():
    for case, faces in cases():
        scales = [measure(f.xyz, f.uv, SIZE) for f in faces]
        unique = {tuple(sorted(f.uv)) for f in faces}
        texels = sum(area_2d(f.uv) for f in faces)
        metres2 = sum(area_3d(f.xyz) for f in faces)
        counted_once = sum(area_2d(k) for k in unique)
        pos = sum(s.sign > 0 for s in scales)
        u = max(s.u for s in scales) * 1000
        v = max(s.v for s in scales) * 1000
        low = min(s.short for s in scales) * 1000
        high = max(s.long for s in scales) * 1000
        yield (case, len(scales), pos, len(scales)-pos, len(unique),
               sqrt(texels/metres2), sqrt(counted_once/metres2),
               u, v, low, high, *interval(scales, 100, 0.10))


def view(side, compress, perspective=False):
    """Align the camera with feather 0. An axial rotation shortens the tip direction."""
    root, sweep, lift = FAN[0]
    a, b = radians(sweep), radians(lift)

    def camera(point):
        x, y, z = (side*point[0]-root[0]/100, point[1]-root[1]/100, point[2]-root[2]/100)
        u = -sin(a)*x + cos(a)*y
        v = (cos(a)*x + sin(a)*y)*cos(b) + sin(b)*z - 0.12
        depth = 0.40 + sqrt(1-compress**2)*v
        scale = 320/depth if perspective else 800
        return (40 + side*scale*u, 108 - compress*scale*v, depth, depth if perspective else 1)
    return camera


def texel_id(mode, u, v):
    """Independent tile address for a physical point on the isolated patch."""
    x, y, art = TILES[mode]
    a = floor(u*len(art[0])/0.08)
    b = floor(v*len(art)/0.24)
    return (y+len(art)-1-b)*SIZE[0] + x+a


def screen(face, camera, weights=None, affine=False):
    xyw = [(x, y, 1 if affine else w) for x, y, _, w in map(camera, face.xyz)]
    if weights is None:
        return projected(xyw, face.uv, SIZE)
    return projected(xyw, face.uv, SIZE, weights)


@lru_cache(maxsize=18)
def addresses(mode, side, compression):
    """Share an immutable copy of each ID pass with the diagrams and mirror test."""
    faces = list(feather(mode, side))
    return tuple(raster(faces, view(side, compression), PROBE)[0])


def screens():
    w, _ = PROBE
    for label, compression in VIEWS:
        for mode in MODES:
            for side in (1, -1):
                camera = view(side, compression)
                faces = list(feather(mode, side))
                ids = addresses(mode, side, compression)
                target = texel_id(mode, 0.0325, 0.0825)
                xs, ys = zip(*((i % w, i // w) for i, t in enumerate(ids) if t == target))
                s = screen(faces[0], camera)
                yield (label, mode, side, target, max(xs)-min(xs)+1, max(ys)-min(ys)+1,
                       len(xs), s.short, s.long)


def mark(mode, faces, v):
    """Find the triangle and its surface weights at a point on the centerline."""
    x, y, art = TILES[mode]
    u = (x + len(art[0])/2)/SIZE[0]
    t = 1 - (y + len(art)*(1-v/0.24))/SIZE[1]
    for face in faces:
        (a, b), (c, d), (e, f) = face.uv
        area = (c-a)*(f-b) - (d-b)*(e-a)
        m = ((u-a)*(f-b) - (t-b)*(e-a))/area
        n = ((t-b)*(c-a) - (u-a)*(d-b))/area
        if min(m, n, 1-m-n) >= 0:
            return face, (1-m-n, m, n)
    raise ValueError("mark is outside the feather")


def tilts():
    width, height = PROBE
    for mode in MODES:
        for side in (1, -1):
            faces = list(feather(mode, side))
            camera = view(side, 0.5, perspective=True)
            correct, _ = raster(faces, camera, PROBE)
            affine, _ = raster(faces, camera, PROBE, affine=True)
            n = miss = wrong = 0
            for j in range(height):
                dy = 108 - (j+0.5)
                y = 0.4*dy/(160 - sin(radians(60))*dy)
                v = y + 0.12
                for i in range(width):
                    x = side * (i+0.5 - 40)
                    u = 0.04 + x*(0.40 + sin(radians(60))*y)/320
                    if 0.01 < u < 0.07 and 0.03 < v < 0.17:
                        target = texel_id(mode, u, v)
                        n += 1
                        miss += correct[j*width+i] != target
                        wrong += affine[j*width+i] != target
            direct, linear = [], []
            for distance in (0.04, 0.16):
                face, weights = mark(mode, faces, distance)
                s = screen(face, camera, weights)
                direct.extend((s.u, s.v))
                linear.append(screen(face, camera, weights, affine=True).v)
            yield (mode, side, n, miss, wrong, *direct, *linear)


def roll_camera(i, j):
    front = view(1, 1)

    def camera(point):
        x, y, z, w = front(point)
        x, y = x - 40, y - 108
        return (112 + i/4 + (x-y)/sqrt(2), 112 + j/4 + (x+y)/sqrt(2), z, w)

    return camera


def rolls():
    for mode in ("equal", "matched"):
        faces = list(feather(mode))
        target = texel_id(mode, 0.0325, 0.0825)
        for i in range(4):
            for j in range(4):
                camera = roll_camera(i, j)
                ids, _ = raster(faces, camera, (224, 224))
                x, y = zip(*((k % 224, k // 224) for k, t in enumerate(ids) if t == target))
                s = screen(faces[0], camera)
                yield (mode, i, j, max(x)-min(x)+1, max(y)-min(y)+1, len(x), s.short, s.long)


def measurements():
    return {"surface": list(surfaces()), "screen": list(screens()), "tilt": list(tilts()),
            "roll": list(rolls())}


def tsv(name, data):
    lines = [HEADERS[name].replace(" ", "\t")]
    for row in data:
        lines.append("\t".join(f"{x:.6f}" if isinstance(x, float) else str(x) for x in row))
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    for key, rows in measurements().items():
        print(tsv(key, rows))
