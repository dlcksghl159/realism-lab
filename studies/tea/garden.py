"""Veined leaves and layers of curled petals for the two botanical infusions."""

from math import sin, cos, tau, pi, exp, sqrt
from random import Random
from mathutils import Vector
from toolshed import hose
from botanical import soft, crisp
import kiln as k
from kiln import M, core, TEMP


def materials():
    soft("petal", (0.95, 0.813, 0.572), 0.315, 0.426, 0.247)
    soft("tip", (0.986, 0.94, 0.796), 0.318, 0.413, 0.23)
    soft("sun", (0.918, 0.458, 0.042), 0.352, 0.382, 0.306)
    soft("anther", (0.847, 0.302, 0.017), 0.427, 0.25, 0.18)
    soft("seed", (0.553, 0.169, 0.008), 0.536, 0.232, 0.16)
    soft("stem", (0.107, 0.237, 0.031), 0.381, 0.214, 0.35)
    soft("tender", (0.214, 0.401, 0.043), 0.368, 0.23, 0.36)
    soft("droplet", (0.93, 0.991, 0.95), 0.036, 0, 0.08)
    bs = core.principled(M["droplet"])
    bs.inputs["Transmission Weight"].default_value = 0.91
    bs.inputs["IOR"].default_value = 1.333
    for name in ["petal", "tip", "sun", "anther", "seed"]:
        crisp(name, 149, 0.061, 0.231)
    for kind, tint in [
        ("mint", (0.056, 0.183, 0.015)),
        ("garden", (0.117, 0.312, 0.044)),
    ]:
        mat = soft(kind, tint, 0.377, 0.216, 0.25)
        if k.SIMPLE:
            continue
        tree = mat.node_tree
        link = tree.links.new
        coord = tree.nodes.new("ShaderNodeTexCoord").outputs["UV"]
        bs = core.principled(mat)

        def src(suffix, color=False):
            return core.texture(
                mat, TEMP / "maps" / ("mint" + suffix + ".png"), coord, color
            )

        normal = tree.nodes.new("ShaderNodeNormalMap")
        normal.inputs["Strength"].default_value = 0.69
        link(src("_slope"), normal.inputs["Color"])
        link(normal.outputs[0], bs.inputs["Normal"])
        link(src("_shine"), bs.inputs["Roughness"])
        pigment = src("", True)
        if kind == "garden":
            tint = tree.nodes.new("ShaderNodeHueSaturation")
            tint.inputs["Value"].default_value = 1.35
            tint.inputs["Hue"].default_value = 0.469
            link(pigment, tint.inputs["Color"])
            pigment = tint.outputs["Color"]
        link(pigment, bs.inputs["Base Color"])
        thru = tree.nodes.new("ShaderNodeBsdfTranslucent")
        link(pigment, thru.inputs["Color"])
        mix = tree.nodes.new("ShaderNodeMixShader")
        mix.inputs[0].default_value = 0.116
        link(bs.outputs[0], mix.inputs[1])
        link(thru.outputs[0], mix.inputs[2])
        link(mix.outputs[0], tree.nodes.get("Material Output").inputs["Surface"])


class Patch:
    def __init__(self):
        self.points = []
        self.faces = []
        self.ids = []
        self.tex = []

    def add(self, point, n, m, id=0):
        start = len(self.points)
        for i in range(n + 1):
            for j in range(m + 1):
                self.points.append(point(i / n, j / m * 2 - 1))
                if i and j:
                    p = start + i * (m + 1) + j
                    self.faces.append((p - m - 2, p - 1, p, p - m - 1))
                    self.ids.append(id)
                    s, t = i / n, j / m
                    self.tex.extend(
                        [t - 1 / m, s - 1 / n, t - 1 / m, s, t, s, t, s - 1 / n]
                    )

    def make(self, name, materials, center, spin):
        return k.mesh(
            name, self.points, self.faces, materials, self.tex, self.ids, center, spin
        )


def flower(center, spin=0, size=1.0, seed=53):
    rng = Random(seed)
    patch = Patch()
    for level, (count, r1, r2, half, rise) in enumerate(
        [
            (25, 3.5, 19.3, 1.53, 0.56),
            (22, 3, 16.4, 1.97, 2.58),
            (17, 2.55, 13.74, 1.86, 4.01),
            (16, 1.95, 10.62, 1.4, 5.23),
            (15, 2.47, 7.82, 1.02, 5.76),
        ]
    ):
        a0 = rng.random() * 0.37
        for i in range(count):
            a = i * tau / count + a0 + rng.uniform(-0.04, 0.04)
            span = r2 * rng.uniform(0.918, 1.075)
            bow = rise + rng.uniform(-1, 1.21)
            twist = rng.uniform(-0.81, 0.56)
            yaw = rng.uniform(-0.108, 0.19)
            b = half * rng.uniform(0.83, 1.085)

            def point(t, u):
                w = b * (0.195 + 0.805 * (sin(pi * t**1.49) ** 0.54))
                amp = a + yaw * t**1.36
                y = w * u
                x = (
                    r1
                    + (span - r1) * t
                    - 0.49 * t**7 * u * u
                    + 0.26 * t**5 * cos(u * pi * 1.5)
                )
                z = -0.41 + level * 0.37 + bow * t - 0.99 * sin(pi * t * 1.74) * t
                z += (
                    twist * u * t
                    + 0.57 * u * u * sin(pi * t * 0.88)
                    + 0.097 * cos(u * pi * 3) * t
                )
                z -= 0.77 * t**4
                return (
                    size * (x * cos(amp) - y * sin(amp)),
                    size * (x * sin(amp) + y * cos(amp)),
                    size * z,
                )

            index = (
                (1 if rng.random() > 0.36 else 0)
                if level < 3
                else (0 if level == 3 else 2)
            )
            if k.LIVE and size < 0.6 and level in (1, 3):
                continue
            patch.add(point, 6 if k.LIVE else 13, 4 if k.LIVE else 8, index)
    parent = k.GROUP
    o = k.group("Chrysanthemum", center, spin)
    k.GROUP = o
    patch.make("Ray florets", ["petal", "tip", "sun"], (0, 0, 0), 0)
    k.sphere(
        "Disk",
        (0, 0, 2.45 * size),
        (5 * size, 5 * size, 2.72 * size),
        "anther",
        precision=28,
    )
    count = 37 if k.LIVE else 164
    stamens = Patch()
    for i in range(count):
        a = i * 2.399963
        q = sqrt((i + 0.33) / count)
        r = q * 4.96
        z = 3.91 + 2.18 * sqrt(1 - 0.95 * q * q) + rng.uniform(-0.21, 0.21)
        x, y = r * cos(a), r * sin(a)
        w = rng.uniform(0.35, 0.44) * (1.87 if k.LIVE else 1.0)

        def floret(t, u):
            d = w * (0.63 + 0.31 * sin(t * 2.64) + 0.075 * cos(pi * 6 * u))
            if t == 1:
                d = 0.03
            return (
                (x + d * cos(pi * u)) * size,
                (y - d * sin(pi * u)) * size,
                (z - 2.33 + t * 2.52) * size,
            )

        stamens.add(
            floret, 3 if k.LIVE else 5, 5 if k.LIVE else 8, rng.choice((0, 0, 1, 2))
        )
    stamens.make("Disk florets", ["sun", "anther", "seed"], (0, 0, 0), 0)
    k.GROUP = parent
    return o


def leaf(center, length, width, angle, bow, twist, seed, material="mint", dew=False):
    rng = Random(seed)
    bend = rng.uniform(-0.073, 0.098)
    side = rng.uniform(0.327, 1.18)
    curl = rng.uniform(0.031, 0.089)
    skew = rng.uniform(-0.068, 0.051)

    def blade(t, v):
        w = (0.021 + 0.979 * sin(pi * t**0.79) ** 0.82) * width * 0.5
        tooth = (t * 16 + 0.41 * int(v > 0)) % 1
        w *= 1.0 + skew * v
        w *= 1.0 - 0.054 * abs(v) ** 7 * tooth
        x = t * length + abs(v) ** 6 * tooth * 0.016 * length * sin(pi * t)
        y = v * w + bend * length * sin(pi * t**1.4)
        vein_phase = (
            (t - abs(v) * 0.256 * (1.03 - t) ** 0.61 - 0.023 * (1 if v > 0 else -1))
            * tau
            * 8
        )
        z = bow * t + length * curl * sin(t * pi)
        z += w * (0.174 * v * v - 0.104 * exp(-(v**2) * 24)) + v * t * twist
        z += (
            0.044 * length * (1 - cos(vein_phase)) * 0.26 * sin(pi * t) * abs(v) ** 0.51
        )
        z += w * abs(v) ** 3 * 0.092 * sin(side + t * 11 + v * 4)
        z += 0.132 * exp(-abs(v) * 48)
        return Vector((x, y, z))

    patch = Patch()
    patch.add(blade, 32 if k.LIVE else 96, 8 if k.LIVE else 20)
    o = patch.make("Leaf", material, center, angle)
    if dew and not k.SIMPLE:
        parent = k.GROUP
        k.GROUP = o
        for i in range(4 if not k.LIVE else 1):
            p = blade(rng.uniform(0.2, 0.75), rng.uniform(-0.76, 0.71))
            r = rng.uniform(0.45, 1.18)
            k.sphere(
                "Dew",
                p + Vector((0, 0, 0.26 * r)),
                (r, 0.968 * r, 0.817 * r),
                "droplet",
                precision=14,
            ).visible_shadow = False
        k.GROUP = parent
    return o


def mint(center, spin=0, seed=43, size=1.0, dew=True):
    parent = k.GROUP
    o = k.group("Peppermint", center, spin)
    k.GROUP = o
    hose(
        "Stem",
        [(-8, 0, 0.02), (-5, 0.25, 0.17), (0, 0, 0.35), (4, 0.7, 0.59)],
        [0.6, 0.521, 0.498, 0.346],
        "stem",
        reference=(0, 0, 1),
        sides=7 if k.LIVE else 13,
    )
    leaf((0, 0, 0.08), 32, 17, 0.45, 1.01, 0.53, seed, "mint", dew)
    leaf((0.3, 0.24, 0.4), 24, 13.4, 2.26, 2.78, -1.3, seed + 1, "garden", dew)
    leaf((1, 0.2, 0.45), 19, 12.1, 4.67, 1.17, -1.4, seed + 2, "mint", dew)
    leaf((0.4, 0.3, 1.27), 11.7, 6.98, 1.32, 6.52, 1, seed + 3, "garden")
    leaf((1, 0, 1.01), 8, 4.8, 5.84, 5.5, -0.42, seed + 4, "tender")
    o.scale = (size, size, size)
    k.GROUP = parent
    return o


def infusion(choice):
    if choice == "mint":
        mint((-4, 2, 43.44), -0.19)
    elif choice == "bloom":
        flower((-7, 1, 43.86), (0.066, 0.026, 0.18))
        flower((15, 20, 44.09), (-0.089, 0.067, -0.76), 0.46, 114)
        flower((19, -16, 44.11), (0.085, -0.034, 1.24), 0.58, 383)
