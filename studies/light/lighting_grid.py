"""Shared grid specification for the moving key experiment, with no Blender dependency."""

SIZES = {"sharp": 1.0, "broad": 32.0}
TRAIN = range(16)
CENTER = range(16, 25)
FRESH = range(25, 43)
QUERY = range(16, 43)
REGIONS = {
    "key": {"training": TRAIN, "current": QUERY},
    "other": {"low": QUERY, "full": QUERY},
    "targets": {"scene": FRESH, "repeat": FRESH},
}
# Tuple order is samples, maximum bounces, Cycles seed.
SETTINGS = {
    "training": (96, 0, 13907),
    "current": (16, 0, 17891),
    "low": (4, 0, 21493),
    "full": (16, 7, 17891),
    "scene": (96, 7, 11537),
    "repeat": (96, 7, 18427),
}


def point(i):
    if i in TRAIN:
        return -45 + 24 * (i % 4), 20 + 12 * (i // 4)
    if i in CENTER:
        cell, dx, dy = i - 16, 12, 6
    else:
        assert i in FRESH
        cell, k = divmod(i - 25, 2)
        dx, dy = ((6, 8), (18, 4))[k]
    return -45 + 24 * (cell % 3) + dx, 20 + 12 * (cell // 3) + dy


def weights(i):
    assert i in QUERY
    a, e = point(i)
    ix, x = divmod(a + 45, 24)
    iy, y = divmod(e - 20, 12)
    f, g = x / 24, y / 12
    j = 4 * iy + ix
    return [(j, (1 - f) * (1 - g)), (j + 1, f * (1 - g)), (j + 4, (1 - f) * g), (j + 5, f * g)]


def record(kind, i, name):
    a, e = point(i)
    samples, bounces, seed = SETTINGS[name]
    return dict(
        kind=kind,
        id=i,
        azimuth=a,
        elevation=e,
        diameter=SIZES[kind],
        mode=name,
        samples=samples,
        bounces=bounces,
        seed=seed,
        clamp=0.0,
        denoise=True,
    )
