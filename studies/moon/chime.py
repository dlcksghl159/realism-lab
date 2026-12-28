"""A miniature push bell and a moving stem for the distraction action."""

import numpy as np
from foundry import Y, Forge, compass, LIGHT, GOLD, BRONZE, BRASS, BLUE, STEEL, INK, JADER, style
from vault import archive, bake, flatten, meshes


def make():
    s = Forge("Cup")
    cold = style("85efff", 4, 0.25)
    s.disc(Y * 0.056, 0.702, 0.112, INK, 44, b=0.036)
    s.loop(Y * 0.056, 0.695, 0.014, Y, BRASS, 44, 6)
    s.disc(Y * 0.121, 0.657, 0.057, BRONZE, 44, b=0.015)
    s.loop(Y * 0.137, 0.652, 0.013, Y, LIGHT, 44, 5)
    s.disc(Y * 0.177, 0.439, 0.095, JADER, 36, b=0.015)
    s.disc(Y * 0.255, 0.159, 0.192, BRASS, 20)
    for i, t in enumerate(compass(16)):
        p = np.array([np.cos(t), 0, np.sin(t)])
        if i % 4:
            s.rivet(p * 0.597 + Y * 0.148, 0.027, LIGHT, Y, n=8)
        else:
            s.screw(p * 0.607 + Y * 0.15, 0.042, Y, BLUE, t + 0.27, 12)
    # Slightly flared lip below a continuous dome. The cavity accepts the stem.
    s.lathe(
        Y * 0,
        [
            (0.242, 0.571),
            (0.242, 0.618),
            (0.255, 0.644),
            (0.272, 0.648),
            (0.296, 0.635),
            (0.311, 0.603),
            (0.362, 0.568),
            (0.402, 0.556),
            (0.453, 0.544),
            (0.517, 0.52),
            (0.568, 0.488),
            (0.611, 0.457),
            (0.649, 0.416),
            (0.691, 0.366),
            (0.726, 0.304),
            (0.751, 0.242),
            (0.768, 0.177),
            (0.78, 0.126),
            (0.78, 0.083),
            (0.728, 0.083),
            (0.728, 0.138),
            (0.696, 0.24),
            (0.639, 0.341),
            (0.584, 0.402),
            (0.501, 0.471),
            (0.43, 0.496),
            (0.371, 0.515),
            (0.322, 0.528),
            (0.242, 0.571),
        ],
        BRASS,
        48,
        joins=(2, 3, 4, *range(6, 17), *range(21, 28)),
    )
    s.loop(Y * 0.279, 0.644, 0.01, Y, GOLD, 48, 5)
    s.loop(Y * 0.34, 0.587, 0.009, Y, BRONZE, 48, 5)
    s.washer(Y * 0.395, 0.569, 0.535, 0.062, JADER, 44)
    for h, r in [(0.362, 0.574), (0.426, 0.565), (0.465, 0.543), (0.717, 0.326)]:
        s.loop(Y * h, r, 0.01, Y, LIGHT, 48, 5)
    for i, t in enumerate(compass(20)):
        p = np.array([np.cos(t), 0, np.sin(t)])
        s.rivet(p * 0.569 + Y * 0.394, 0.022 if i % 5 else 0.029, LIGHT if i % 5 else cold, p, n=7)
    s.washer(Y * 0.781, 0.164, 0.081, 0.056, BRONZE, 24, b=0.012)
    s.loop(Y * 0.805, 0.126, 0.014, Y, GOLD, 24, 6)
    with s.component("Stem", Y * 1.056):
        s.disc(-Y * 0.217, 0.065, 0.392, STEEL, 18)
        s.disc(-Y * 0.049, 0.099, 0.052, BRONZE, 18, b=0.01)
        s.disc(Y * 0, 0.199, 0.076, GOLD, 24, b=0.021)
        s.jewel(Y * 0.04, 0.144, cold, n=20)
    return s


def build(samples=48):
    model = make()
    data = meshes(model)
    v, t, ranges = flatten(data)
    shade = bake(v, t, samples, reach=0.2, bias=0.001)
    attrs = np.column_stack([shade, np.ones((len(v), 3), "f")])
    assert np.min(v[:, 1]) >= -1e-6 and np.max(np.linalg.norm(v[:, [0, 2]], axis=1)) < 0.72
    archive("chime", model, data, {k: attrs[s] for k, s in ranges.items()})


if __name__ == "__main__":
    build()
