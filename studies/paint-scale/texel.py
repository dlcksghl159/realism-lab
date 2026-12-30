"""Measure UV scale without moving an island. Triangles, one image, no file writes."""

import argparse
from collections import defaultdict
from math import atan2, degrees, hypot, isfinite, sqrt
from typing import NamedTuple


class Scale(NamedTuple):
    u: float             # length of the two texture basis vectors in output units
    v: float
    short: float         # extremal lengths over every unit direction in texel space
    long: float
    density: float       # area-equivalent texels per output unit
    axis: float | None   # long direction in the texture, degrees from U modulo 180
    sign: int            # signed UV order of the supplied triangle


class Face(NamedTuple):
    group: str
    xyz: tuple
    uv: tuple
    line: int = 0


def triples(values, dimensions):
    if (len(values) != 3 or any(len(p) != dimensions for p in values)
            or any(not isfinite(v) for p in values for v in p)):
        raise ValueError(f"expected three finite points of dimension {dimensions}")


def columns(xyz, uv, size):
    """Derivatives of any three output coordinates per texel."""
    triples(xyz, 3)
    triples(uv, 2)
    w, h = size
    if not all(isinstance(k, int) and k > 0 for k in (w, h)):
        raise ValueError("image width and height must be positive integers")
    (u, v), (s, t), (r, q) = uv
    a, b = (s-u)*w, (r-u)*w
    c, d = (t-v)*h, (q-v)*h
    det = a*d - b*c
    if not isfinite(det) or abs(det) <= 1e-10 * hypot(a, c) * hypot(b, d):
        raise ValueError("collapsed or nearly collinear UV triangle")
    e = [v1 - v0 for v0, v1 in zip(xyz[0], xyz[1])]
    f = [v2 - v0 for v0, v2 in zip(xyz[0], xyz[2])]
    du = tuple((d*x - c*y)/det for x, y in zip(e, f))
    dv = tuple((a*y - b*x)/det for x, y in zip(e, f))
    return du, dv, 1 if det > 0 else -1


def lengths(u, v, sign):
    a = sum(x*x for x in u)
    b = sum(x*y for x, y in zip(u, v))
    c = sum(y*y for y in v)
    area = hypot(u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])
    gap = hypot(a-c, 2*b)
    high = sqrt((a + c + gap)/2)
    if not isfinite(area + high) or area <= 1e-10 * high * high:
        raise ValueError("collapsed or ill-conditioned output triangle")
    angle = None if gap <= (a+c)*1e-9 else degrees(atan2(2*b, a-c))/2 % 180
    return Scale(sqrt(a), sqrt(c), area/high, high, 1/sqrt(area), angle, sign)


def measure(xyz, uv, size):
    """Three positions in metres and normalized UVs, image size (width, height)."""
    return lengths(*columns(xyz, uv, size))


def projected(xyw, uv, size, weights=(1/3, 1/3, 1/3)):
    """Pixel x, pixel y, clip w per corner. Use barycentric weights on the surface."""
    triples(xyw, 3)
    if (len(weights) != 3 or not all(isfinite(x) and x >= 0 for x in weights)
            or abs(sum(weights)-1) > 1e-9 or any(p[2] <= 0 for p in xyw)):
        raise ValueError("expected a point on a triangle with positive clip w")
    clip = [(x*w, y*w, w) for x, y, w in xyw]
    x, y, w = (sum(r*t for r, t in zip(row, weights)) for row in zip(*clip))
    a, b, sign = columns(clip, uv, size)

    def quotient(g):
        return ((g[0] - x/w*g[2])/w, (g[1] - y/w*g[2])/w, 0.0)

    return lengths(quotient(a), quotient(b), sign)


def interval(scales, target, tolerance):
    """UV multipliers at fixed geometry and image size. Empty if lower > upper."""
    if not isfinite(target) or target <= 0 or not 0 <= tolerance < 1:
        raise ValueError("positive texels per metre and tolerance in [0,1) required")
    scales = list(scales)
    return (max(s.long for s in scales)*target/(1+tolerance),
            min(s.short for s in scales)*target/(1-tolerance))


def read_obj(lines, meters_per_unit=1.0):
    """Triangulated OBJ. The most recent o or g line supplies the grouping label."""
    if not isfinite(meters_per_unit) or meters_per_unit <= 0:
        raise ValueError("metres per OBJ unit must be positive")
    xyz, uv, result = [], [], []
    name = "default"

    def entry(items, token):
        k = int(token)
        if k == 0 or k > len(items) or k < -len(items):
            raise ValueError("invalid or forward OBJ index")
        return items[k-1 if k > 0 else k]

    for line, raw in enumerate(lines, 1):
        fields = raw.partition("#")[0].split()
        if not fields:
            continue
        kind, *data = fields
        try:
            if kind in ("o", "g"):
                name = " ".join(data) or "default"
            elif kind == "v":
                if len(data) != 3:
                    raise ValueError("expected xyz positions with transforms applied")
                xyz.append(tuple(float(s)*meters_per_unit for s in data))
            elif kind == "vt":
                if len(data) != 2:
                    raise ValueError("expected two texture coordinates")
                uv.append(tuple(float(s) for s in data))
            elif kind == "f":
                parts = [token.split("/") for token in data]
                if len(parts) != 3 or any(len(k) not in (2, 3) or not k[1] for k in parts):
                    raise ValueError("triangulate the mesh and supply one UV per corner")
                points = tuple(entry(xyz, k[0]) for k in parts)
                corners = tuple(entry(uv, k[1]) for k in parts)
                result.append(Face(name, points, corners, line))
        except ValueError as err:
            raise ValueError(f"OBJ line {line} — {err}") from err
    if not result:
        raise ValueError("no triangles")
    return result


def report(faces, size, group=None, detail=False, target=None, tolerance=0.10):
    grouped = defaultdict(list)
    for f in faces:
        if group is not None and f.group != group:
            continue
        try:
            sample = measure(f.xyz, f.uv, size)
        except ValueError as err:
            raise ValueError(f"{f.group} face at line {f.line} — {err}") from err
        grouped[f.group].append((f, sample))
    if not grouped:
        raise ValueError(f"no faces in group {group!r}")
    if detail:
        yield "group\tline\tuv_sign\ttexels/m\tu_mm\tv_mm\tshort_mm\tlong_mm\taxis_deg"
        for name, rows in grouped.items():
            for f, s in rows:
                angle = "-" if s.axis is None else f"{s.axis:.2f}"
                yield (f"{name}\t{f.line}\t{s.sign:+d}\t{s.density:.4g}\t{s.u*1000:.4g}"
                       f"\t{s.v*1000:.4g}\t{s.short*1000:.4g}\t{s.long*1000:.4g}\t{angle}")
        return
    header = "group\tfaces\tuv+\tuv-\ttriples\tmin_tex/m\tmax_tex/m\tshort_mm\tlong_mm"
    yield header + ("\tcommon_multiplier" if target is not None else "")
    for name, rows in grouped.items():
        scales = [s for _, s in rows]
        unique = len({tuple(sorted(f.uv)) for f, _ in rows})
        pos = sum(s.sign > 0 for s in scales)
        low = min(s.short for s in scales)
        high = max(s.long for s in scales)
        density = [s.density for s in scales]
        text = (f"{name}\t{len(rows)}\t{pos}\t{len(rows)-pos}\t{unique}"
                f"\t{min(density):.4g}\t{max(density):.4g}\t{low*1000:.4g}\t{high*1000:.4g}")
        if target is not None:
            a, b = interval(scales, target, tolerance)
            text += "\t" + (f"{a:.6g}..{b:.6g}" if a <= b else "empty")
        yield text


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("obj", help="triangulated OBJ with positions and texture coordinates")
    parser.add_argument("width", type=int, help="actual paint texture width")
    parser.add_argument("height", type=int, help="actual paint texture height")
    parser.add_argument("--meters-per-unit", type=float, default=1.0)
    parser.add_argument("--group", help="exact name after the latest g or o")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--faces", action="store_true", help="one line per triangle")
    mode.add_argument("--target", type=float, help="target density in texels per metre")
    parser.add_argument("--tolerance", type=float, default=0.10, help="step length tolerance fraction")
    args = parser.parse_args()
    try:
        with open(args.obj, encoding="utf-8-sig") as f:
            faces = read_obj(f, args.meters_per_unit)
        output = report(faces, (args.width, args.height), args.group, args.faces,
                        args.target, args.tolerance)
        print("\n".join(output))
    except (OSError, ValueError) as err:
        parser.error(str(err))


if __name__ == "__main__":
    main()
