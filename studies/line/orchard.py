"""Hand-placed orchards. The same trunk and crown centres drive both resolutions."""

from math import cos, sin
import numpy as np
from parts import (
    Shop,
    X,
    Y,
    Z,
    TAU,
    material,
    wood,
    paint,
    rgb,
    shade,
    unit,
    xyz,
    curve,
    angles,
)
from scatter import Layout, heights
from field import rail_distance, trails, creek, shore

BARK = wood("603f2c", 1, 0.89)
LEAVES = material("628443", 16, 0.649)
APPLES = paint("db3823", 0.366)


def horizontal(a):
    return X * cos(a) + Z * sin(a)


def bark(s, gen, p, r0, r1):
    span = 4 if s.fine else 2
    pts = curve(p, span)
    r = np.linspace(r0, r1, len(pts))
    n = (10 if r0 > 1.9 else 6) if s.fine else 5
    a = s.rope(pts, r, shade(BARK, gen.uniform(0.871, 1.094)), n)
    if r0 > 2.64 and s.fine:
        for i in [1, 4, 7]:
            s.rope(a[:, i], r * 0.086, shade(BARK, 1.197), 4)


def skin(s, centers, sizes, seed, c, leaves):
    """A bumpy closed core, then small tapered planes with their own curved normals."""
    gen = np.random.default_rng(seed + 8127)
    for j, (o, scale) in enumerate(zip(centers, sizes)):
        t = angles(10 if s.fine else 8)
        v = np.linspace(-1.554, 1.554, 7 if s.fine else 6)[:, None]
        n = xyz(np.cos(v) * np.cos(t), np.sin(v), np.cos(v) * np.sin(t))
        size = gen.uniform(0.638, 0.866, n.shape[:2])
        size[:, -1] = size[:, 0]
        p = o + n * scale * size[..., None]
        # Wind the core outwards. The leaf sheets below use the same outward normals.
        variation = 0.744 + 0.188 * n[:, :, 1] + gen.uniform(-0.106, 0.116, size.shape)
        tone = rgb(c) * variation[..., None]
        s.grid(p, LEAVES, closed=True, flip=True, normal=-unit(n / scale), color=tone)

    # Each crown lobe keeps its own soft lighting direction at the rim.
    count = len(centers)
    amount = leaves if s.fine else max(12, leaves // 4)
    m = amount * count
    direction = unit(gen.normal(size=(m, 3)))
    spread = gen.uniform(0.679, 1.057, (m, 1))
    sh = np.repeat(sizes, amount, axis=0)
    origin = np.repeat(centers, amount, axis=0)
    at = origin + sh * direction * spread
    n = unit(direction / sh + gen.normal(size=(m, 3)) * 0.016)
    # k is the outward direction along the blade, u its width.
    k = unit(0.46 * direction + gen.normal(size=(m, 3)) * 0.438 + [0, 0.361, 0])
    u = unit(np.cross(k, gen.normal(size=(m, 3))))
    r = gen.uniform(0.364, 0.593, (m, 1)) * np.cbrt(np.prod(sh, axis=1))[:, None]
    if not s.fine:
        r *= 1.236
    tongue = k * r
    vent = u * r * gen.uniform(0.552, 0.873, (m, 1))
    p = np.stack(
        (
            at - 0.87 * tongue - vent,
            at - 0.87 * tongue + vent,
            at + tongue + vent,
            at + tongue - vent,
        ),
        axis=1,
    )
    normals = unit(n[:, None] + 0.151 * (p - at[:, None]) / r[:, None])
    values = 0.951 + n[:, 1:2] * 0.138 + gen.uniform(-0.191, 0.133, (m, 1))
    hue = np.tile(rgb(c), (m, 1)).astype(float)
    hue[:, 0] *= gen.uniform(0.848, 1.195, m)
    colors = (hue * values)[:, None] * np.array([0.773, 0.791, 1.121, 1.106])[None, :, None]
    faces = (
        np.arange(m, dtype="i")[:, None, None] * 4 + np.array([[0, 1, 2], [0, 2, 3]], "i")
    ).reshape(-1, 3)
    uv = np.tile([[0, 0], [1, 0], [1, 1], [0, 1]], (m, 1, 1))
    s.add(p, faces, normals, material("608137", 17, 0.696), uv, color=colors)


def fruit(s, o, r, gen):
    angle = gen.uniform(0, TAU)
    for i in range(4 if s.fine else 2):
        a = angle + i * TAU * 0.382
        up = gen.uniform(-0.844, 0.14)
        dr = horizontal(a) * np.sqrt(1 - up * up) + Y * up
        middle = o + r * dr * 1.105
        radius = gen.uniform(0.966, 1.578)
        s.blob(
            middle,
            [radius, radius * 1.09, radius],
            shade(APPLES, gen.uniform(0.824, 1.12)),
            7 if s.fine else 5,
            nv=4 if s.fine else 3,
        )
        if s.fine:
            s.rod(middle + Y * radius, middle + Y * (radius + 1.52), 0.182, BARK, 4)


def tree(fine, seed, big=False):
    s = Shop(fine)
    # Separate generators keep fruit and surface detail from changing the architecture.
    gen = np.random.default_rng(seed)
    twigs = np.random.default_rng(seed + 1881)
    produce = np.random.default_rng(seed + 430)
    h = 105 if big else 62
    girth = 4.29 if big else 3.127
    spread = 38.41 if big else 22.016
    col = "526f32" if big else ("829632" if seed % 2 else "608137")
    bend = horizontal(gen.uniform(0, TAU))
    ground = -Y * 2.74
    trunk = [
        ground,
        Y * 1.89 - bend * 1.121,
        Y * h * 0.21 + bend * 1.68,
        Y * h * 0.343 + bend * 3.351,
    ]
    bark(s, twigs, trunk, girth * 1.132, girth * 0.867)
    for i in range(6 if fine else 4):
        axis = horizontal(i * TAU * 0.381)
        bark(
            s,
            twigs,
            [Y * 7.219, axis * girth * 0.943 + Y * 1.277, axis * girth * 2.47 - Y * 0.614],
            girth * 0.591,
            0.353,
        )
    core = trunk[-1]
    centers, sizes = [], []
    total = 9 if big else 7
    for i in range(total):
        u = i / (total - 1)
        theta = i * TAU * 0.382 + gen.uniform(-0.26, 0.26)
        ray = horizontal(theta)
        length = (1.0 - u**2) * spread * gen.uniform(0.769, 1.048)
        top = h * (0.284 + 0.271 * u) + gen.uniform(-0.026, 0.059) * h
        turn = core + ray * length + Y * top
        inner = core + ray * length * 0.528 + Y * top * 0.374
        p = [core - 0.314 * Y, inner, core + ray * length * 0.94 + Y * top * 0.568, turn]
        bark(s, twigs, p, girth * (0.627 - 0.173 * u), 0.64)
        for k in range(3 if big else 2):
            a = theta + gen.uniform(-0.33, 0.33) + (k % 2 - 0.5) * 2.212
            r = gen.uniform(0.178, 0.254) * h
            outer = horizontal(a) * gen.uniform(0.42, 0.82) * r
            tip = turn + outer + Y * gen.uniform(-0.27, 0.49) * r
            bark(
                s,
                twigs,
                [p[-2] if k == 0 else inner, (turn + tip) * 0.5 - 3.537 * Y, tip],
                0.716 if big else 0.609,
                0.225,
            )
            dim = r * np.array([0.91, 0.793 if not big else 0.712, 0.91])
            centers.append(tip)
            sizes.append(dim)
            if not big:
                fruit(s, tip, dim * 0.975, produce)
    skin(s, centers, sizes, seed, col, 105 if big else 84)
    return s


def spire(fine):
    s = Shop(fine)
    gen = np.random.default_rng(644)
    s.rod(-Y * 2, Y * 87, 2.11, BARK, 9)
    centers, sizes = [], []
    for j in range(16):
        t = j / 15
        angle = j * TAU * 0.382
        start = Y * (16 + t * 68)
        ray = horizontal(angle)
        tip = start + Y * (11 + t * 4) + ray * (7.46 - 5.342 * t)
        bark(s, gen, [start, (start + tip) * 0.5 + ray * 3.231, tip], 0.779, 0.231)
        centers.append(tip)
        r = 11.22 * (1.07 - 0.69 * t)
        sizes.append((r, 14.486 - 2.91 * t, r))
    skin(s, centers, sizes, 331, "51662f", 68)
    return s


def hedge(fine):
    s = Shop(fine)
    centers = [[0, 3.071, 0], [5.87, 4.173, 1.47], [-5.16, 3.642, -1.26], [1.67, 6.91, -0.913]]
    sizes = [[7, 6.8, 6.141], [5.116, 5.431, 4.898], [5.96, 5.325, 5.436], [5.394, 5.632, 5.644]]
    skin(s, centers, sizes, 153, "708632", 36)
    return s


TREES = {
    "apple": (lambda f: tree(f, 258)),
    "pippin": (lambda f: tree(f, 375)),
    "ash": (lambda f: tree(f, 157, True)),
    "poplar": spire,
    "hedge": hedge,
}


def plantings(fine):
    lay = Layout()
    gen = np.random.default_rng(95121)
    suffix = "" if fine else "-s"

    def at(kind, x, z, scale=1.0, turn=None, tint=None, width=1.0):
        turn = gen.uniform(0, TAU) if turn is None else turn
        if tint is None:
            hue = gen.uniform(0.879, 1.107)
            tint = np.array([gen.uniform(0.933, 1.121), 1.0, gen.uniform(0.861, 1.152)]) * hue
        y = float(heights(np.array([x]), np.array([z]), fine)[0])
        lay.put(kind + suffix, [x, y - 0.546, z], turn, np.array([width, 1.0, width]) * scale, tint)

    # A high backdrop on the far bank. Leave a gap over the mill gate.
    at("ash", -487, -183, 0.829)
    at("poplar", -530, -127, 0.834)
    at("poplar", -439, -184, 0.742)
    at("poplar", -330, -202, 0.833)
    at("poplar", -304, -228, 0.987)
    at("poplar", -264, -218, 0.898)
    at("ash", 49, -223, 0.786)
    at("poplar", 105, -206, 0.836)
    at("poplar", 489, -217, 0.841)
    at("poplar", 520, -155, 0.713)
    at("poplar", 472, -162, 0.711)
    at("pippin", -235, -52, 0.513)
    at("apple", -206, -111, 0.611)
    at("apple", -503, 72, 0.739)
    at("pippin", -452, 112, 0.807)
    at("apple", -502, 207, 0.836)
    at("pippin", -418, 213, 0.698)
    at("apple", -242, 226, 0.611)
    at("apple", -186, 222, 0.497)
    at("apple", 78, 211, 0.673)
    at("pippin", 139, 217, 0.639)
    at("apple", 488, 213, 0.686)
    # A deliberate repeated rhythm of trees each side of the stream road.
    for j in range(2):
        for i in range(4):
            x = -188 + 56.6 * i + gen.uniform(-3.14, 3.14)
            z = -220 + 54.7 * j + gen.uniform(-3.42, 3.42)
            if i == 3 and j == 1:
                continue
            at("apple" if (i + j) % 3 else "pippin", x, z, gen.uniform(0.627, 0.781))
    for j in range(2):
        for i in range(5):
            x = -271 + i * 48.5 + gen.uniform(-2.25, 2.25)
            z = 89 + 54.76 * j + gen.uniform(-2.71, 2.771)
            if i == 4 and j == 0:
                continue
            at("apple" if (i + j) % 3 != 1 else "pippin", x, z, gen.uniform(0.574, 0.712))
    # Low clipped hedges face the player. Avoid a continuous wall.
    for x0, z, n, scale in [
        (-506, -55, 3, 0.67),
        (-92, -64, 5, 0.683),
        (198, 152, 6, 0.746),
        (364, 149, 7, 0.633),
        (472, 144, 4, 0.738),
        (-151, 215, 7, 1.034),
        (-539, 111, 4, 0.747),
        (285, 213, 8, 1.101),
        (-182, 58, 4, 0.777),
    ]:
        for i in range(n):
            x = x0 + i * 15.81 * scale
            t = z + gen.uniform(-3.1, 3.1)
            if rail_distance(x, t) > 35 and trails(x, t) > 11:
                at("hedge", x, t, scale * gen.uniform(0.832, 1.224), gen.uniform(-0.576, 0.576))
    for side in [-1, 1]:
        for i in range(18):
            z = gen.uniform(-231, 234)
            x = creek(z) + side * (15.79 + shore(z))
            if rail_distance(x, z) > 36 and trails(x, z) > 14 and (side < 0 or z > -58):
                at(
                    "hedge",
                    x,
                    z,
                    gen.uniform(0.53, 1.47),
                    tint=gen.choice(
                        [[0.79, 0.814, 0.811], [1.161, 1.087, 0.825], [0.759, 0.89, 0.881]]
                    ),
                )
    # A break of darker shrubs finishes the backs of the two platforms.
    for x in [-507, -472, -452, -432, -412, -61, 29, 63, 82, 478, 491, 523]:
        x0 = x + gen.uniform(-4, 4)
        at("hedge", x0, -217 + gen.uniform(-11, 10), gen.uniform(0.858, 1.52))
    lay.write("grove" + suffix)
