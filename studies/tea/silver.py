"""A forged tea spoon with a wrapped neck and a lacquered plum medallion."""

from math import sin, cos, tau, pi
from random import Random
import kiln as k
from toolshed import path, surface, contour, hose


def spoon():
    saved = k.GROUP
    k.GROUP = k.group("Spoon", (132, 29, 0), -1.294)
    # The underside is tangent to the table. A wider shoulder leads into the handle.
    bowl = [
        (0, 0),
        (2, 0),
        (4, 0.13),
        (6, 0.42),
        (8, 1.03),
        (10, 1.93),
        (12, 3.43),
        (13, 4.54),
        (14, 6.33),
        (14.52, 7.64),
        (14.45, 8.14),
        (14.23, 8.29),
        (13.86, 8.24),
        (13.57, 7.91),
        (13.3, 7),
        (12.63, 5.61),
        (11.78, 4.42),
        (10.08, 2.96),
        (8, 1.97),
        (6.01, 1.34),
        (4, 1.04),
        (2, 0.92),
        (0, 0.89),
    ]

    def shape(a, r, z, i):
        return r * (1.0 - 0.146 * cos(a) * r / 14.0), z + 0.068 * sin(2 * a) * max(
            0.0, r - 4
        )

    form = k.ring(
        "Spoon bowl",
        bowl,
        ["pewter", "gold"],
        sides=148,
        segments=68,
        deform=shape,
        assign=lambda i: 1 if 9 <= i <= 11 else 0,
    )
    form.scale.x = 1.624
    rings = []
    count = 12 if k.LIVE else 32
    spans = path(
        [
            (18.2, 7.06, 3.81, 0.96),
            (21, 8.54, 4.27, 1.18),
            (26, 9.6, 2.61, 1.4),
            (31, 9.91, 2.36, 1.41),
            (34, 10.16, 2.72, 1.77),
            (39, 10.06, 2.18, 1.31),
            (51, 8.73, 2.12, 1.17),
            (83, 4.36, 3.24, 1.53),
            (96, 3.0, 4.89, 1.92),
            (105, 2.68, 6.19, 2.17),
            (111, 2.63, 7.21, 2.23),
            (118, 2.51, 6.23, 2.32),
            (122, 2.43, 4.0, 2.38),
            (124.75, 2.51, 0.34, 0.76),
        ],
        3 if k.LIVE else 6,
    )
    for x, z, w, h in spans:
        rings.append(
            [
                (x, w * cos(tau * j / count), z + h * sin(tau * j / count))
                for j in range(count)
            ]
        )
    handle = surface(
        "Forged handle",
        rings,
        ["pewter", "gold", "patina"],
        caps=True,
        index=lambda i, j: (
            1
            if 23 < spans[i].x < 25 or 35 < spans[i].x < 37
            else 2
            if 29 < spans[i].x < 32
            else 0
        ),
    )
    bottom = min(p.co.z for p in handle.data.vertices) * 1000
    # Small longitudinal bend brings the loaded end to the same level.
    for p in handle.data.vertices:
        f = max(0, min(1, (p.co.x * 1000 - 48.0) / 63))
        p.co.z -= bottom * f * 0.001
    for x, z, w, h in [
        (28, 9.76, 2.41, 1.53),
        (29.6, 9.85, 2.42, 1.53),
        (31.1, 9.99, 2.51, 1.57),
        (37.1, 10.19, 2.51, 1.64),
    ]:
        p = contour("Cuff", (x, 0, z), w, 0, 0.363, "gold", 56, 7)
        p.scale.x = h / w
        p.rotation_euler.y = 0.5 * pi
    center = 111
    z = 4.61 - bottom
    k.ring(
        "Lacquer seal",
        [
            (0, -1.441),
            (4.89, -1.39),
            (5.84, -0.92),
            (6.01, -0.08),
            (5.97, 0.18),
            (5.68, 0.43),
            (5.26, 0.539),
            (5.02, 0.289),
            (4.87, 0.254),
            (0, 0.29),
        ],
        ["midnight", "gold", "vermilion"],
        (center, 0, z),
        assign=lambda i: 0 if i < 3 else 1 if i <= 6 else 2,
        segments=34,
        sides=78,
    )
    for i in range(5):
        a = tau * i / 5
        k.sphere(
            "Blossom",
            (center + cos(a) * 2.47, sin(a) * 2.47, z + 0.29),
            (1.726, 1.106, 0.098),
            "pearl",
            a,
            18,
        )
    k.sphere("Pin", (center, 0, z + 0.29), (0.889, 0.889, 0.178), "gold", precision=18)
    k.GROUP = saved
    leaves(form)


def leaves(form):
    saved = k.GROUP
    k.GROUP = k.group("Loose tea", (134, 28, 0), -0.388)
    rng = Random(8234)
    pile = []
    for i in range(105):
        x, y = rng.gauss(0, 6.3), rng.gauss(0.6, 4.4)
        if (x / 14.0) ** 2 + (y / 9.2) ** 2 > 1:
            continue
        angle = rng.random() * tau
        roll = rng.uniform(-0.37, 0.41)
        n = 6 if k.LIVE else 12
        z = 2.03 + rng.random() * 4.98 + 0.068 * y + 0.06 * x + abs(y) * 0.094
        turn = rng.uniform(-0.66, 0.83)
        size = rng.uniform(2.28, 5.56)
        curve = []
        widths = []
        variations = [rng.uniform(0.69, 1.36) for _ in range(13)]
        for j in range(n + 1):
            t = j / n - 0.5
            dy = size * 0.38 * sin(4 * t + turn)
            dx = t * size
            h = sin(t * 9 + roll * 2) * 0.48
            curve.append(
                (
                    x + dx * cos(angle) - dy * sin(angle),
                    y + dy * cos(angle) + dx * sin(angle),
                    z + h,
                )
            )
            widths.append((0.151 + 0.296 * cos(t * 3)) * variations[j * 12 // n])
        pile.append(
            hose(
                "Rolled tea",
                curve,
                widths,
                rng.choice(("tint", "powder", "powder")),
                reference=(0, 0, 1),
                sides=4 if k.LIVE else 7,
                width=0.664,
            )
        )
    from fit import settle

    settle(form, pile, quiet=True)
    k.GROUP = saved
