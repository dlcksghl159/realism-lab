"""Pack the court's material maps. The seal and dampness fields are original."""

from swatches import maps, DEPOT
import numpy as np
import cv2
from loom import angles, tau, curve


def ground():
    k = "large_grey_tiles_court"
    base = maps.read("court", k, "base.jpg").astype("f") / 255
    n = maps.read("court", k, "normal.jpg").astype("f") / 255
    occ, rough, _ = maps.read("court", k, "surface.jpg").astype("f").transpose(2, 0, 1) / 255
    height = maps.read("court", k, "height.jpg")[:, :, 0].astype("f") / 255
    # Lower only cavity contributions. Leave the direct source direction free.
    weight = 0.5 + 0.5 * np.minimum(1.0, occ / 0.84)
    maps.save(
        "granite", np.dstack([base * weight[:, :, None], np.round(height * 95) / 95]), quality=88
    )
    # OpenGL Y points against an increasing source row.
    slope = (n[:, :, :2] - np.array([0.501, 0.502], np.float32)) * [2.34, -2.34]
    gloss = 0.53 + 1.35 * (rough - 0.81)
    maps.save("chisel", np.dstack([0.5 + slope, gloss]), quality=92)


def fibres():
    for key, src, group, size in [
        ("bark", "pine_bark_court", "court", 1024),
        ("cliff", "cliff_side_harbor", "harbor", 1280),
    ]:
        base = maps.resize(maps.read(group, src, "base.jpg"), size)
        ao = maps.resize(maps.read(group, src, "surface.jpg"), size)[:, :, 0]
        n = maps.resize(maps.read(group, src, "normal.jpg"), size)[:, :, :2]
        # Luminance plus normal slopes. The material tint is per tree or rock.
        b = base[:, :, :3].mean(-1) * np.minimum(1.0, 0.55 + 0.58 * ao)
        print(key, b.mean(), b.std(), n.std())
        maps.save(key, np.dstack([0.5 + (n - 0.5) * [1.48, -1.48], b]), quality=89)


def dampness():
    r = np.random.default_rng(81232)
    n = 1024

    def noise(x, y=None):
        y = y or x
        a = r.standard_normal((y, x), dtype="f")
        t = np.arange(n, dtype="f") / n
        return cv2.remap(a, *np.meshgrid(t * x, t * y), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)

    pooled = (
        noise(7) * 0.57
        + noise(19) * 0.31
        + noise(37) * 0.23
        + noise(83) * 0.146
        + noise(244) * 0.081
        + noise(475) * 0.04
    )
    patina = (
        noise(9) * 0.279
        + noise(38) * 0.561
        + noise(93) * 0.41
        + noise(155) * 0.308
        + noise(421) * 0.245
        + noise(1024) * 0.25
    )
    trace = (
        noise(34, 12) * 0.26
        + noise(79, 47) * 0.4
        + noise(169, 113) * 0.274
        + noise(436, 269) * 0.36
        + noise(1024) * 0.374
    )
    maps.save("patina", 0.5 + 0.258 * np.stack([patina, pooled, trace], -1), quality=88)


def vault():
    image = maps.read("harbor", "qwantani_late_afternoon_puresky_harbor", "sky.hdr")
    # Equal latitude sampling from zenith to 11.25 degrees below the horizon.
    a = cv2.resize(np.minimum(image[:1152], 32.0), (2048, 576), interpolation=cv2.INTER_AREA)
    maps.save("heaven", np.log2(1.0 + a * 4.0) / 8.0, quality=95)


def seal():
    # Local units, 2.68 m diameter in the finished floor.
    n = 1536
    mask = np.zeros((n, n), "B")
    scale = n / 2048

    def turn(p, a):
        c, s = np.cos(a), np.sin(a)
        return np.asarray(p) @ np.array([[c, s], [-s, c]])

    def coords(p):
        return np.rint((np.asarray(p) + 1024) * scale).astype("i")

    def line(p, w=8, val=255, loop=False):
        cv2.polylines(mask, [coords(p)], loop, val, int(round(w * scale)), cv2.LINE_AA)

    def draw(p, val=255):
        cv2.fillPoly(mask, [coords(p)], val, cv2.LINE_AA)

    def bead(x, y, r, val=255):
        cv2.circle(mask, tuple(coords([x, y])), int(r * scale), val, -1, cv2.LINE_AA)

    def bow(r, w, start=0.0, end=tau, val=255):
        a = angles(256, start, end)
        line(np.stack((np.cos(a), np.sin(a)), 1) * r, w, val)

    for a in angles(16)[:-1]:
        for sign in [-1, 1]:

            def part(p, s=sign):
                return turn(np.array(p) * [1, s], a)

            band = curve([[212, 0], [314, 39], [454, 72], [553, 68], [627, 39], [704, 0]], 12)
            narrow = band.copy()
            narrow[:, 1] *= 0.51
            draw(part(np.vstack((band, narrow[::-1]))))
            line(part(curve([[357, 0], [410, 11], [510, 19], [568, 6], [593, 0]], 8)), 6)
            fan = curve(
                [
                    [694, 66],
                    [754, 62],
                    [800, 97],
                    [766, 134],
                    [714, 126],
                    [699, 97],
                    [726, 85],
                    [739, 103],
                    [723, 105],
                ],
                8,
            )
            line(part(fan), 9)
            line(part(curve([[620, 59], [752, 33], [810, 0]], 10)), 6)
            line(part([[823, 0], [823, 46], [854, 87], [854, 164]]), 11)
            bead(*part([754, 19]), 8)
        bead(*turn([890, 0], a), 15)
        bead(*turn([890, 0], a), 6, 0)
        for j in range(1, 8):
            bead(*turn([890, 0], a + j * tau / 128), 6)
        for rr, ww, inset in [(943, 18, 0.024), (977, 5, 0.017)]:
            bow(rr, ww, a + inset, a + tau / 16 - inset)
        t = turn([[888, 0], [949, -35], [1007, 0], [949, 35]], a)
        draw(t)
        draw(turn([[920, 0], [948, -17], [981, 0], [948, 17]], a), 0)
    for radius, w in [(870, 5), (910, 7), (840, 4), (164, 15), (194, 5), (70, 8), (46, 13)]:
        bow(radius, w)
    for a in angles(8)[:-1]:
        line(
            turn(
                curve([[90, 0], [106, 18], [131, 21], [153, 0], [131, -21], [106, -18], [90, 0]], 9),
                a,
            ),
            9,
        )
        bead(*turn([121, 0], a), 6)
    bead(0, 0, 16)
    field = mask.astype("f") / 255
    y, x = np.gradient(cv2.GaussianBlur(field, (0, 0), 1.49))
    maps.save("seal", np.dstack([0.5 - 1.47 * x, 0.5 - 1.47 * y, field]), quality=97)


if __name__ == "__main__":
    DEPOT.mkdir(exist_ok=True, parents=True)
    ground()
    dampness()
    seal()
    vault()
    fibres()
