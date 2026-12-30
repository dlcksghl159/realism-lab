"""Nearest-texel CPU rasterization with a small independent RGB PNG writer."""

from math import ceil, cos, floor, hypot, isqrt, radians, sin
from struct import pack
from zlib import compress, crc32

from bird import bird
from paint import SIZE, atlas

VIEW = (660, 636)


def raster(faces, camera, size, affine=False):
    """Return IDs from the original image and the winning face at pixel centers.

    Camera corners supply pixel x and y, positive eye depth, and clip w.
    Callers supply unclipped test triangles inside one image.
    """
    width, height = size
    tw, th = SIZE
    ids = [-1] * (width*height)
    owner = [-1] * len(ids)
    depth = [float("inf")] * len(ids)
    for face_id, face in enumerate(faces):
        pts = [camera(p) for p in face.xyz]
        xs, ys, zs, ws = zip(*pts)
        if min(zs) <= 0 or min(ws) <= 0:
            raise ValueError("test camera requires positive depths and clip w")
        ax, bx, cx = xs
        ay, by, cy = ys
        area = (bx-ax)*(cy-ay) - (cx-ax)*(by-ay)
        if abs(area) < 1e-10:
            continue
        xmin = max(0, ceil(min(xs)-0.5))
        xmax = min(width-1, floor(max(xs)-0.5))
        ymin = max(0, ceil(min(ys)-0.5))
        ymax = min(height-1, floor(max(ys)-0.5))
        z0, z1, z2 = zs
        w0, w1, w2 = (1/w for w in ws)
        flat = w0 == w1 == w2
        (a, b), (c, d), (e, f) = face.uv
        for j in range(ymin, ymax+1):
            dy = (j + 0.5 - ay)/area
            for i in range(xmin, xmax+1):
                dx = (i + 0.5 - ax)/area
                r = dx*(cy-ay) - dy*(cx-ax)
                s = dy*(bx-ax) - dx*(by-ay)
                t = 1 - r - s
                if t < -1e-10 or r < -1e-10 or s < -1e-10:
                    continue
                if flat:
                    t1, r1, s1 = t, r, s
                else:
                    tot = t*w0 + r*w1 + s*w2
                    t1, r1, s1 = t*w0/tot, r*w1/tot, s*w2/tot
                pos = j*width+i
                z = t1*z0 + r1*z1 + s1*z2
                if z >= depth[pos] - 1e-10:
                    continue
                depth[pos] = z
                if not affine:
                    t, r, s = t1, r1, s1
                u = (a*t + c*r + e*s)*tw
                v = (b*t + d*r + f*s)*th
                x, y = floor(u + 1e-9), floor(v + 1e-9)
                if not (0 <= x < tw and 0 <= y < th):
                    x = min(tw-1, max(0, x))
                    y = min(th-1, max(0, y))
                ids[pos] = (th-y-1)*tw + x
                owner[pos] = face_id
    return ids, owner


def portrait():
    a, b, h = radians(37), radians(38), radians(9)
    c, s, co, si = cos(a), sin(a), cos(b), sin(b)

    def camera(point):
        x, y, z = point
        dx, dz = c*x - s*z, s*x + c*z
        dy = y*cos(h) - dz*sin(h)
        depth = 2.4 - (dz*cos(h) + y*sin(h))
        f = 690*2.4/depth
        return (round(326 + f*(co*dx+si*dy), 9),
                round(316 - f*(co*dy-si*dx), 9), depth, depth)
    return camera


def light(face):
    a, b, c = face.xyz
    x, y, z = (q-p for p, q in zip(a, b))
    u, v, w = (q-p for p, q in zip(a, c))
    nx, ny, nz = y*w-z*v, z*u-x*w, x*v-y*u
    n = hypot(nx, ny, nz)
    return 0.83 + 0.21 * (0.23*nx + 0.39*ny + 0.89*nz)/n


def background():
    # A flat cut-paper sky behind the rendered mesh.
    width, height = VIEW[0]//2, VIEW[1]//2
    cream = bytes.fromhex("f8efda")
    sea = bytes.fromhex("71c6b6")
    sky = [[cream]*width for _ in range(height)]

    def stroke(y, a, b, color):
        a, b = max(0, a), min(width, b)
        if 0 <= y < height and a < b:
            sky[y][a:b] = [color]*(b-a)

    for y in range(40, 274):
        dx = isqrt(117**2 - (y-157)**2)
        t = (y-40)/142
        pigment = bytes((255, round(224-70*t), round(144-38*t)))
        if y > 182:
            pigment = bytes.fromhex("9adcc6") if y < 228 else sea
        stroke(y, 165-dx, 165+dx, pigment)
    for x, y in [(218, 96), (197, 150), (58, 114), (43, 166)]:
        for dy, a, b in ((0,-14,55), (1,-10,44), (-1,-3,42), (-2,6,35), (-3,15,35),
                         (-4,17,30), (-5,20,28), (3,30,53), (3,22,27)):
            stroke(y+dy, x+a, x+b, cream)
    for j in range(23):
        x = 69+(j*139)%181
        y = 183+(j*17)%52
        color = cream if j % 3 else sea
        stroke(y,x,x+6+j%12,color)
        stroke(y+2,x+4,x+15,color)
    for x, y, radius in [(207,44,5), (289,118,6), (299,132,2), (65,195,4),
                          (38,200,2), (53,71,4), (162,253,3), (289,270,3)]:
        pigment = bytes.fromhex("ff934b") if sky[y][x] == cream else cream
        for dy in range(-radius,radius+1):
            dx = round(radius*(1-abs(dy)/radius)**3)
            stroke(y+dy,x-dx,x+dx+1,pigment)
    return bytearray(b"".join(b"".join(c*2 for c in row)*2 for row in sky))


def poster(poses, ids, faces):
    ink = atlas()
    grade = [round(light(f), 8) for f in poses]
    image = background()
    cache = {}
    for pos, i in enumerate(ids):
        if i < 0:
            # A one-pixel ink line on the display plate, outside the mesh.
            w = VIEW[0]
            if w+1 < pos < len(ids)-w-1 and max(ids[pos-1], ids[pos+1],
                    ids[pos-w], ids[pos+w]) >= 0:
                image[pos*3:pos*3+3] = b"\x19\x38\x50"
            continue
        key = faces[pos], ink[i]
        if key not in cache:
            cache[key] = bytes(min(255, round(c * grade[key[0]])) for c in ink[i])
        image[pos*3:pos*3+3] = cache[key]
    return (*VIEW, image)


def picture(mode="matched"):
    poses = list(bird(mode))
    return poster(poses, *raster(poses, portrait(), VIEW))


def chunk(label, value):
    return pack(">I", len(value)) + label + value + pack(">I", crc32(label + value))


def png(width, height, rgb):
    stride = width * 3
    header = pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    rows = b"".join(b"\0" + rgb[j:j+stride] for j in range(0, len(rgb), stride))
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"sRGB", b"\0")
            + chunk(b"IDAT", compress(rows, 9)) + chunk(b"IEND", b""))
