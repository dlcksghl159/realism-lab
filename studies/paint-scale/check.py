"""Read-only replay, analytic controls and independent pixel checks. Python 3.10+."""

from math import cos, dist, hypot, radians, sin, sqrt
from pathlib import Path
from struct import unpack
import sys
from xml.etree import ElementTree
from zlib import crc32, decompressobj

sys.dont_write_bytecode = True

from bird import MATERIAL, MODES, OUTLINE, bird
from chart import diagram, rolled
from measure import PROBE, VIEWS, addresses, area_2d, area_3d, cases, measurements, tsv
from paint import SIZE, TILES, atlas
from render import VIEW, portrait, poster, raster
from texel import interval, measure, projected, read_obj, report

HERE = Path(__file__).resolve().parent
COUNTS = {"surface": 7, "screen": 18, "tilt": 6, "roll": 32}
TILES_EXPECTED = {"coarse": (4, 12), "matched": (8, 24), "equal": (16, 12)}


def require(ok, why):
    if not ok:
        raise ValueError(why)


def near(a, b, why, tol=1e-8):
    require(abs(a-b) <= tol, f"{why} got {a}, expected {b}")


def rejects(fn, *args):
    try:
        fn(*args)
    except ValueError:
        return
    raise ValueError(f"{fn.__name__} accepted an invalid case")


def text(name):
    return (HERE / name).read_text(encoding="utf-8")


def probe_controls():
    # Build the forward map with known principal lengths, including an off-axis one.
    tex = ((4, 7), (18, 5), (6, 23))
    uv = [(x/128, y/64) for x, y in tex]
    for degrees in (0, 22.5, 45, 90, 135):
        c, s = cos(radians(degrees)), sin(radians(degrees))
        xyz = []
        for u, v in tex:
            a = 0.019*(c*u + s*v)
            b = 0.003*(c*v - s*u)
            xyz.append((0.8*a+1, b-2, -0.6*a))
        mark = measure(xyz, uv, SIZE)
        near(mark.short, 0.003, "short direction")
        near(mark.long, 0.019, "long direction")
        near(min(mark.axis, 180-mark.axis) if not degrees else mark.axis, degrees, "axis")
        near(mark.density, 1/sqrt(0.019*0.003), "geometric mean")
        near(mark.u, hypot(0.019*c, 0.003*s), "texture U")
        near(mark.v, hypot(0.003*c, 0.019*s), "texture V")
        reverse = measure(xyz[::-1], uv[::-1], SIZE)
        require(mark.sign == 1 and reverse.sign == -1, "signed order")
        near(mark.long, reverse.long, "reversed scale")
    rejects(measure, xyz, [uv[0]]*3, SIZE)
    rejects(measure, [xyz[0]]*3, uv, SIZE)
    rejects(measure, xyz, uv, (0, 64))
    rejects(measure, xyz, [(0, 0), (1, 1), (2, 2+1e-14)], SIZE)
    rejects(measure, xyz, [(0, 0), (1, 0), (0, float("nan"))], SIZE)
    rejects(projected, [(1, 2, 1), (3, 4, -1), (8, 1, 0)], uv, SIZE)
    rejects(interval, [mark], 100, 1)
    tri = ["v 0 0 0", "v 1 0 0", "v 0 2 0", "vt 0 0", "vt 1 0", "vt 0 1"]
    f = read_obj(tri + ["g witness", "f -3/-3 -2/-2 -1/-1"], 0.01)[0]
    require(f.group == "witness" and f.xyz[-1] == (0, 0.02, 0), "OBJ units or indices")
    for bad in ("f 1/1 2/2 3/3 1/1", "f 1/1 2/2 3/0", "f 1//1 2/2 3/3"):
        rejects(read_obj, tri + [bad])
    rejects(list, report([f], SIZE, "other"))


def projection_controls():
    """A second, off-axis rational camera. Test a point away from the centroid."""
    def project(u, v):
        w = 1 + 0.3*u - 0.15*v
        return (112+20*u+8*v)/w, (39-6*u+18*v)/w, w

    corners = ((0, 0), (1, 0), (0, 1))
    xyz = [project(*p) for p in corners]
    uv = [(u/128, v/64) for u, v in corners]
    sample = projected(xyz, uv, SIZE, (0.25, 0.45, 0.30))
    lengths = []
    step = 1e-5
    for angle in (0, 90, sample.axis, sample.axis+90):
        dx, dy = step*cos(radians(angle)), step*sin(radians(angle))
        p = project(0.45-dx, 0.30-dy)
        q = project(0.45+dx, 0.30+dy)
        lengths.append(dist(p[:2], q[:2])/(2*step))
    near(dist(lengths, sample[:2]+(sample.long, sample.short)), 0, "perspective derivatives")


def stack_tests(rows):
    require(SIZE == (128, 64), "atlas shape")
    for name, dims in TILES_EXPECTED.items():
        tile = TILES[name][2]
        require((len(tile[0]), len(tile)) == dims, "tile " + name)
    # Independent area of the clipped outline in square centimetres.
    area = sum(a*d-b*c for (a, b), (c, d) in zip(OUTLINE, OUTLINE[1:]+OUTLINE[:1]))/2
    near(area, 167.35, "clipped feather area")
    fixtures = dict(cases())
    require(len(rows) == len(fixtures), "case count")
    for name, n, pos, neg, unique, density, mixed, u, v, low, high, a, b in rows:
        faces = fixtures[name]
        require(n == len(faces) == pos+neg, "case length " + name)
        if name == "back":
            require((pos, neg, unique) == (2, 0, 2), "back")
        elif name == "single":
            require((pos, neg, unique) == (0, 7, 7), "master feather")
        else:
            require((pos, neg, unique) == (28, 28, 7), "eight maps " + name)
            stack = [set(tuple(sorted(f.uv)) for f in faces[i:i+7]) for i in range(0, 56, 7)]
            require(all(group == stack[0] for group in stack), "protected stack " + name)
            for first, mirror in zip(faces[:28], faces[28:]):
                reflected = {t: (-x, y, z) for t, (x, y, z) in zip(first.uv, first.xyz)}
                require(reflected == dict(zip(mirror.uv, mirror.xyz)), "mirror " + name)
            expected_m2 = area * (6+2*1.25**2 if name == "larger_pair" else 8) / 10000
            near(sum(area_3d(f.xyz) for f in faces), expected_m2, "surface " + name)
            near(sum(area_2d(f.uv) for f in faces), area*(2 if name == "coarse" else 8),
                 "mapped area " + name)
        target = 100
        if name == "coarse":
            target = 50
        if name == "larger_pair":
            target = 100*sqrt(8/(6+2*1.25**2))
        near(density, target, name + " density")
        near(mixed, target*sqrt(unique/n), name + " deduplication")
        short, long = 10, 10
        if name == "coarse":
            short, long = 20, 20
        if name in ("equal", "turned"):
            short, long = 5, 20
        if name == "larger_pair":
            long = 12.5
        near(low, short, "minimum")
        near(high, long, "maximum")
        near(a, long/11, "multiplier lower bound")
        near(b, short/9, "multiplier upper bound")
        if name == "turned":
            near(u, v, "axis lengths")
            near(u, sqrt((20**2+5**2)/2), "rotated length")
            for face in faces:
                near(measure(face.xyz, face.uv, SIZE).axis, 135, "tilted chart")
    # Each control changes only the painted choice for the named flight group.
    base = list(bird())
    for mode in MODES:
        test = list(bird(mode))
        require(len(test) == len(base), "triangle count")
        for p, q in zip(base, test):
            require(p.group == q.group and p.xyz == q.xyz, "geometry changed")
            require(p.group == "flight" or p.uv == q.uv, "unrelated UV edit")


def screen_tests(rows, tilt):
    require(len({row[:3] for row in rows}) == 18, "view keys")
    for view_name, mode, side, _, w, h, count, short, long in rows:
        a, b = TILES_EXPECTED[mode]
        fx, fy = 64/a, 192/b * dict(VIEWS)[view_name]
        require((w, h, count) == (fx, fy, fx*fy), "covered cell " + str((view_name, mode, side)))
        near(short, min(fx, fy), "projected minor axis")
        near(long, max(fx, fy), "projected major axis")
    for label, scale in VIEWS:
        for mode in MODES:
            ids = [addresses(mode, side, scale) for side in (1, -1)]
            width = PROBE[0]
            for i in range(0, len(ids[0]), width):
                require(ids[0][i:i+width] == ids[1][i:i+width][::-1], "mirror pixels " + label)
    for mode, side, n, miss, wrong, ux, vx, uy, vy, flat_x, flat_y in tilt:
        require(n == 3246 and miss == 0, "perspective texels")
        require(wrong == {"matched": 3064, "coarse": 2458, "equal": 3022}[mode],
                f"affine control for {mode} {side}")
        a, b = TILES_EXPECTED[mode]
        for y, u, v, naive in ((-0.08, ux, vx, flat_x), (0.04, uy, vy, flat_y)):
            z = 0.4 + y*sqrt(3)/2
            near(u, 320*0.08/(a*z), "camera horizontal")
            near(v, 320*0.2*0.24/(b*z*z), "camera longitudinal")
            require(abs(v-naive) > 0.3, "affine control failed to differ")


def roll_tests(rows):
    require(len({r[:3] for r in rows}) == 32, "roll phase keys")
    for mode, i, j, w, h, n, low, high in rows:
        # Inverse roll of pixel centers directly into the known source rectangle.
        right, bottom = (-4, 16) if mode == "equal" else (0, 24)
        pixels = []
        for y in range(110, 143):
            for x in range(74, 107):
                dx, dy = x+0.5-112-i/4, y+0.5-112-j/4
                u, v = (dx+dy)/sqrt(2), (dy-dx)/sqrt(2)
                if -8 <= u < right and bottom < v <= 32:
                    pixels.append((x, y))
        box = tuple(max(axis)-min(axis)+1 for axis in zip(*pixels))
        require(box == (w, h) and n == len(pixels), f"rolled cell {mode} {i} {j}")
        near(low, right+8, "rolled short direction")
        near(high, 32-bottom, "rolled long direction")
    require(sum(row[3] == row[4] for row in rows if row[0] == "equal") == 14,
            "stretched cell in a square box")


def check_png(name, width, height, pixels):
    """Decode the writer's simple RGB rows, independent of the compressor version."""
    data = (HERE / name).read_bytes()
    require(data[:8] == b"\x89PNG\r\n\x1a\n", name + " signature")
    begin = 8
    stride = 3*width + 1
    for tag in (b"IHDR", b"sRGB", b"IDAT", b"IEND"):
        length = unpack(">I", data[begin:begin+4])[0]
        end = begin+8+length
        block = data[begin+4:end]
        crc = unpack(">I", data[end:end+4])[0]
        require(block[:4] == tag and crc32(block) == crc, f"{name} {tag}")
        if tag == b"IHDR":
            require(unpack(">IIBBBBB", block[4:]) == (width, height, 8, 2, 0, 0, 0), "RGB size")
        elif tag == b"IDAT":
            decoder = decompressobj()
            raw = decoder.decompress(block[4:], stride*height+1)
            require(decoder.eof and not decoder.unused_data, name + " stream")
        else:
            require(block[4:] == (b"\0" if tag == b"sRGB" else b""), "PNG metadata")
        begin = end+4
    require(begin == len(data) and len(raw) == stride*height and not any(raw[::stride]),
            name + " extent or filter")
    require(pixels == b"".join(raw[i+1:i+stride] for i in range(0, len(raw), stride)),
            name + " pixels")


def artwork(screen):
    source = text("saffron.obj")
    require(text("saffron.mtl") == MATERIAL and "mtllib saffron.mtl\n" in source, "material")
    loaded = read_obj(source.splitlines())
    original = list(bird())
    require(len(original) == len(loaded) == 321, "OBJ size")
    for group in ("flight", "back", "trim"):
        a = [face for face in loaded if face.group == group]
        b = [face for face in original if face.group == group]
        require(len(a) == len(b), group + " export")
        for p, q in zip(a, b):
            for s, t in zip(p.xyz+p.uv, q.xyz+q.uv):
                near(dist(s, t), 0, "OBJ coordinates", 2e-12)
    summary = list(report(loaded, SIZE, "flight", target=100))
    require(summary[1].split("\t")[1:9] == ["56", "28", "28", "7", "100", "100", "10", "10"],
            "CLI summary")
    require(len(list(report(loaded, SIZE, detail=True))) == 322, "CLI detail")
    ids = raster(loaded, portrait(), VIEW)[0]
    require(sum(p >= 0 for p in ids) == 125097, "portrait coverage")
    preview = raster(original, portrait(), VIEW)
    require(ids == preview[0], "OBJ texture addresses")
    check_png("paint.png", *SIZE, b"".join(atlas()))
    check_png("saffron.png", *poster(original, *preview))
    for file, svg in (("cells.svg", diagram(screen)), ("roll.svg", rolled())):
        ElementTree.fromstring(svg)
        require(text(file) == svg, file + " replay")


def main():
    probe_controls()
    projection_controls()
    data = measurements()
    require({k: len(rows) for k, rows in data.items()} == COUNTS, "table sizes")
    for name, rows in data.items():
        require(text(name + ".tsv") == tsv(name, rows), name + " table mismatch")
    stack_tests(data["surface"])
    screen_tests(data["screen"], data["tilt"])
    roll_tests(data["roll"])
    artwork(data["screen"])
    print("Paint scale OK. 321 faces, 8 shared feathers, 63 rows, 19,476 perspective samples.")


if __name__ == "__main__":
    main()
