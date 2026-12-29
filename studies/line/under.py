"""Do moving contacts survive a change of light? Isolate geometry before shading."""

import argparse
import json

import numpy as np
from parts import WORK, HERE
from vehicle import read, straight
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

WIDTH, HEIGHT = 256, 160
SCALE = 0.5
BIAS = 0.036
DEPTH = 4.5
REACH = 20
CENTRES = [-30, -18.43, -7.92, 0.212, 11.71, 24.36, 33.11]
REFERENCE = 1536
FIELD = 256


class Scene:
    def __init__(self, *parts):
        self.scene = EmbreeScene()
        self.models = [
            TriangleMesh(self.scene, np.ascontiguousarray(p, "f"), np.ascontiguousarray(t, "i"))
            for p, t in parts
        ]

    def in_view(self, points, center, width, az, el):
        # A 3:2 photograph with vertical field of view of 20 degrees.
        forward = np.array([-np.sin(az) * np.cos(el), -np.sin(el), -np.cos(az) * np.cos(el)])
        right = np.array([np.cos(az), 0, -np.sin(az)])
        up = np.cross(right, forward)
        tangent = np.tan(np.pi / 18)
        camera = np.asarray(center) - forward * width / (3 * tangent)
        ray = camera - points
        distance = np.linalg.norm(ray, axis=1)
        t = -ray @ forward
        inside = (abs(ray @ right) < 1.5 * t * tangent) & (abs(ray @ up) < t * tangent)
        found = self.scene.run(
            np.ascontiguousarray(points, "f"),
            np.ascontiguousarray(ray / distance[:, None], "f"),
            query="DISTANCE",
        )
        return inside & (found >= distance)

    def up(self, points, seed, samples):
        # Upward cosine hemisphere, Cranley-Patterson rotation per origin.
        ratios = np.empty(len(points), float)
        size = max(1, 524288 // samples)
        rng = np.random.default_rng(seed)
        origin = np.ascontiguousarray(points, "f")
        angle = rng.uniform(-np.pi, np.pi, len(origin)).astype("f")[:, None]
        j = np.arange(samples, dtype="f")
        r = np.sqrt((j + 0.5) / samples)
        height = np.sqrt(1.0 - r * r)
        angle0 = j * (np.pi * (3 - np.sqrt(5)))
        for i in range(0, len(origin), size):
            o = origin[i : i + size]
            a = angle[i : i + size] + angle0
            probes = np.empty((*a.shape, 3), "f")
            probes[..., 0] = np.sin(a) * r
            probes[..., 2] = np.cos(a) * r
            probes[..., 1] = height
            d = self.scene.run(
                np.repeat(o, samples, axis=0), probes.reshape(-1, 3), query="DISTANCE"
            )
            d = d.reshape(-1, samples)
            ratios[i : i + size] = 1.0 - np.mean(
                (1.0 + np.minimum(d, 1e6) / REACH) ** -2, axis=1, dtype=float
            )
        return ratios


def receivers():
    # Stay inside horizontal faces, away from the rail clips. Include the vacated lead.
    def group(a, b, y, tag):
        return [(x, y + BIAS, z, tag) for x in a for z in b]

    rail = group(np.arange(-83, 83.1, 0.5), [-8.94, -8.7, -8.46, 8.46, 8.7, 8.94], 0, 0)
    sleeper = []
    gravel = []
    for x in range(-82, 86, 7):
        sleeper += group(
            [x - 1.13, x, x + 1.13],
            [-14.54, -13, -11.48, -5.9, -4.1, -2, 0, 2, 4.1, 5.9, 11.48, 13, 14.54],
            -2.185,
            1,
        )
        gravel += group(
            [x + 2.4, x + 3.5, x + 4.6],
            [-16, -13, -10.7, -7.12, -5, -3, 0, 3, 5, 7.12, 10.7, 13, 16],
            -4.22,
            2,
        )
    rows = np.asarray(rail + sleeper + gravel)
    return rows[:, :3], rows[:, 3].astype(int)


def make_field(mesh, kind, samples):
    x = (np.arange(WIDTH) + 0.5 - WIDTH / 2) * SCALE
    z = (np.arange(HEIGHT) + 0.5 - HEIGHT / 2) * SCALE
    u, v = np.meshgrid(x, z)
    if kind == "engine":
        pose = straight(0, 0.29)
    else:
        pose = dict(x=0, z=0, station=0, half=19, angle=0)
    matrix = mesh.pass_through_rig([pose], kind)[0]
    obj = Scene((mesh.pose(matrix), mesh.t))
    out = np.empty((HEIGHT, WIDTH, 2), "u1")
    for j, y in enumerate([BIAS, BIAS - DEPTH]):
        points = np.column_stack((u.ravel(), np.full(u.size, y), v.ravel()))
        scalar = obj.up(points, 1115 + j, samples).reshape(u.shape)
        # Ease a small tail into empty space before the lookup rectangle ends.
        margin = np.clip(np.minimum(64 - abs(u), 40 - abs(v)) / 5, 0, 1)
        mask = margin * margin * (3 - 2 * margin)
        out[:, :, j] = np.rint((1.0 - (1.0 - scalar) * mask) * 255)
    return out


def atlas(engine, wagon=None, samples=FIELD, save=False):
    a = make_field(engine, "engine", samples)
    b = make_field(wagon, "wagon", samples) if wagon else np.full_like(a, 255)
    packed = np.concatenate((a, b), axis=2)
    if save:
        (WORK / "site/gear").mkdir(parents=True, exist_ok=True)
        (WORK / "site/gear/contact.bin").write_bytes(packed.tobytes())
    return packed


def field(sample, local):
    # Bilinear interpolation at texel centres, then linear interpolation in height.
    u = np.clip(local[:, 0] / SCALE + WIDTH * 0.5 - 0.5, 0, WIDTH - 1.0001)
    v = np.clip(local[:, 2] / SCALE + HEIGHT * 0.5 - 0.5, 0, HEIGHT - 1.0001)
    i = u.astype(int)
    j = v.astype(int)
    tx = (u - i)[:, None]
    ty = (v - j)[:, None]
    a = (1.0 - tx) * sample[j, i] + tx * sample[j, i + 1]
    b = (1.0 - tx) * sample[j + 1, i] + tx * sample[j + 1, i + 1]
    h = ((1.0 - ty) * a + ty * b) / 255.0
    y = np.clip((BIAS - local[:, 1]) / DEPTH, 0, 1)
    return h[:, 0], h[:, 0] * (1 - y) + h[:, 1] * y


def stats(delta):
    return dict(
        n=delta.size,
        mae=round(float(np.mean(abs(delta))), 6),
        bias=round(float(np.mean(delta)), 6),
        p95=round(float(np.percentile(abs(delta), 95)), 6),
    )


def measure(engine, ground, sample, quick):
    points, tags = receivers()
    count = 128 if quick else REFERENCE
    poses = [straight(x, (x + 30) / (-10.5)) for x in CENTRES]
    matrices = engine.pass_through_rig(poses)
    bed = (ground.p, ground.t)
    static = Scene(bed).up(points, 247, count)
    residuals = []
    convergence = []
    for k, mat in enumerate(matrices):
        print("Pose", k, CENTRES[k], flush=True)
        p = points.copy()
        p[:, 0] -= CENTRES[k]
        x, z = p[:, 0], p[:, 2]
        car = (engine.pose(mat), engine.t)
        vehicle = Scene(car).up(points, 247, count)
        combined = Scene(car, bed)
        expected = combined.up(points, 247, count)
        if k in (1, 3, 6):
            check = combined.up(points[::7], 54085, count * 3)
            convergence.extend(check - expected[::7])
        if not k:
            frozen = expected
            continue
        assert np.all(expected <= np.minimum(static, vehicle) + 0.00001)
        d_tyre = np.hypot(abs(x) - 20.5, abs(z) - 8.7)
        regions = dict(
            all=np.ones(len(x), bool),
            rail=tags == 0,
            tie=tags == 1,
            stone=tags == 2,
            wheel=(tags == 0) & (d_tyre <= 2.5),
            vacated=(abs(points[:, 0] - CENTRES[0]) < 32) & (abs(x) > 48) & (abs(z) < 12),
        )
        side = combined.in_view(points, [CENTRES[k], 21, 0], 147, -0.56, 0.29)
        high = combined.in_view(points, [CENTRES[k], 7, 0], 160, 0.65, 0.85)
        regions.update(
            side=side,
            high=high,
            sideWheel=side & (tags == 0) & (d_tyre < 4.5),
            highStone=high & (tags == 2),
        )
        plane, layered = field(sample, p)
        if k == 3:
            # Applying the same plane after a lift is a deliberate domain violation.
            blank = Scene((car[0] + [0, 13, 0], engine.t), bed).up(points, 247, count)
            lift = dict(unchanged=stats(static * layered - blank), empty=stats(static - blank))
        blob = 1.0 - 0.48 * np.exp(-0.5 * ((x / 26) ** 2 + (z / 10.75) ** 2))
        values = dict(
            empty=static,
            fixed=frozen,
            blob=static * blob,
            plane=static * plane,
            product=static * layered,
            minimum=np.minimum(static, layered),
            exactProduct=static * vehicle,
            exactMinimum=np.minimum(static, vehicle),
        )
        residuals.append(
            {k: {a: (b - expected)[mask] for a, b in values.items()} for k, mask in regions.items()}
        )
    metrics = {
        k: {a: stats(np.concatenate([r[k][a] for r in residuals])) for a in scores}
        for k, scores in residuals[0].items()
    }
    return dict(
        dimensions=[WIDTH, HEIGHT],
        spacing=SCALE,
        reach=REACH,
        fieldRays=32 if quick else FIELD,
        referenceRays=count,
        origins=len(points),
        measured=len(residuals),
        convergence=stats(np.asarray(convergence)),
        lift=lift,
        regions=metrics,
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--atlas", action="store_true")
    p.add_argument("--quick", action="store_true")
    p.add_argument("--wagon", action="store_true")
    p.add_argument("--write", action="store_true")
    args = p.parse_args()
    if args.quick and args.write:
        p.error("Do not overwrite measurements with a quick test")
    e = read("engine")
    packed = atlas(e, read("wagon") if args.wagon else None, 32 if args.quick else FIELD, args.atlas)
    if args.atlas:
        return
    result = measure(e, read("stand"), packed[:, :, :2], args.quick)
    for key, v in result["regions"].items():
        print(key, [(k, round(r["mae"], 5)) for k, r in v.items()])
    print("Convergence", result["convergence"])
    if args.write:
        (HERE / "occlusion.json").write_bytes((json.dumps(result, indent=2) + "\n").encode())


if __name__ == "__main__":
    main()
