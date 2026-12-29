"""Measure visible area and local edge differences on aligned renders. CLI needs Pillow."""

import argparse
import json
import math
import statistics


def linear(x):
    x /= 255.0
    return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4


TABLE = tuple(map(linear, range(256)))


def luminance(rgb, index):
    i = index * 3
    return 0.2126 * TABLE[rgb[i]] + 0.7152 * TABLE[rgb[i + 1]] + 0.0722 * TABLE[rgb[i + 2]]


def ratio(a, b):
    return a / b if b else None


def spans(width, visible, solo, axis, bins):
    x0, y0, x1, y1 = axis
    dx, dy = x1 - x0, y1 - y0
    d2 = dx * dx + dy * dy
    if not all(math.isfinite(v) for v in (*axis, d2)) or d2 < 1e-10:
        raise ValueError("Provide two distinct, finite points in the image coordinate system")
    full, shown = [0] * bins, [0] * bins
    for i, coverage in enumerate(solo):
        if not coverage:
            continue
        y, x = divmod(i, width)
        t = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / d2
        if 0 <= t <= 1:
            k = min(int(t * bins), bins - 1)
            full[k] += coverage
            shown[k] += min(visible[i], coverage)
    state = []
    worst = run = 0
    for a, b in zip(shown, full):
        if b < 255:
            tag = "?"
        elif 4 * a < b:
            tag = "x"
        else:
            tag = "."
        run = run + 1 if tag == "x" else 0
        worst = max(worst, run)
        state.append(tag)
    return {
        "pixels": math.sqrt(d2),
        "spans": "".join(state),
        "unsupported": state.count("?"),
        "blocked": state.count("x"),
        "longest_blocked": worst,
    }


def compare(
    width, height, rgb, visible, solo=None, *, axis=None, bins=24, radius=2, cuts=(0.04, 0.08, 0.16)
):
    """Row-major RGB bytes and linear coverage bytes. Pixel centers are (x+.5, y+.5)."""
    if any(type(n) is not int or n < 1 for n in [width, height, radius, bins]) or bins > 4096:
        raise ValueError("Use positive integer dimensions, radius and at most 4096 spans")
    count = width * height
    buffers = [(rgb, 3 * count), (visible, count)]
    if solo is not None:
        buffers.append((solo, count))
    for data, size in buffers:
        if not isinstance(data, (bytes, bytearray)) or len(data) != size:
            raise ValueError("Supply aligned RGB and coverage bytes, with no padding")
    if axis is not None and solo is None:
        raise ValueError("Measuring obstruction along an axis needs a solo pass")
    if not cuts or not all(math.isfinite(c) and 0 < c <= 1 for c in cuts):
        raise ValueError("Difference thresholds must be in (0, 1]")
    shown = sum(visible)
    out = {"width": width, "height": height, "visible_pixels": shown / 255}
    if solo is not None:
        if any(a > b + 1 for a, b in zip(visible, solo)):
            raise ValueError("Visible coverage exceeds the solo pass. Check alignment and sampling")
        total = sum(solo)
        out.update(solo_pixels=total / 255, retained=ratio(min(shown, total), total))
        if axis is not None:
            out["axis"] = spans(width, visible, solo, axis, bins)

    diffs = []
    varied = outside = skipped = 0
    for i, coverage in enumerate(visible):
        if coverage < 128:
            continue
        y, x = divmod(i, width)
        for step, border in ((1, width - 1 - x), (-1, x), (width, height - 1 - y), (-width, y)):
            if border < 1 or visible[i + step] >= 128:
                continue
            j = i + step * radius
            if (
                border < radius
                or visible[j] > 25
                or any(visible[i + step * k] >= 128 for k in range(2, radius))
            ):
                skipped += 1
                continue
            neighbor = luminance(rgb, j)
            delta = abs(luminance(rgb, i) - neighbor)
            diffs.append(delta)
            if border >= 2 * radius and all(
                visible[j + step * k] <= 25 for k in range(1, radius + 1)
            ):
                varied += int(abs(neighbor - luminance(rgb, j + radius * step)) >= delta)
                outside += 1
    n = len(diffs)
    out.update(
        radius=radius,
        pairs=n,
        skipped_rays=skipped,
        median=statistics.median(diffs) if n else None,
        below={str(c): ratio(sum(y < c for y in diffs), n) for c in cuts},
        exterior_pairs=outside,
        exterior_at_least_edge=ratio(varied, outside),
    )
    return out


def png(path, mask=False):
    try:
        from PIL import Image
    except ImportError as exc:
        raise ValueError("The PNG command needs Pillow") from exc
    with Image.open(path) as image:
        if image.format != "PNG" or getattr(image, "is_animated", False):
            raise ValueError(f"{path} must be a still PNG")
        if "transparency" in image.info:
            raise ValueError(f"{path} must not have a transparent color key")
        if mask:
            if image.mode != "L":
                raise ValueError(f"{path} needs 8-bit grayscale linear coverage")
        elif image.mode not in ("RGB", "RGBA") or (
            image.mode == "RGBA" and image.getchannel("A").getextrema() != (255, 255)
        ):
            raise ValueError(f"{path} needs a fully composited sRGB frame")
        return image.size, image.tobytes() if mask else image.convert("RGB").tobytes()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("frame", help="Opaque sRGB PNG after display effects")
    parser.add_argument("visible", help="Linear 8-bit grayscale coverage with blockers")
    parser.add_argument("--solo", help="Same mask with no blockers")
    parser.add_argument("--axis", type=float, nargs=4, metavar=("X0", "Y0", "X1", "Y1"))
    parser.add_argument("--bins", type=int, default=24)
    parser.add_argument("--radius", type=int, default=2)
    parser.add_argument("--cuts", nargs="+", type=float, default=[0.04, 0.08, 0.16])
    args = parser.parse_args()
    try:
        size, rgb = png(args.frame)
        other, visible = png(args.visible, True)
        last, solo = png(args.solo, True) if args.solo else (size, None)
        if size != other or size != last:
            raise ValueError("Use the same raster dimensions for every pass")
        result = compare(
            *size,
            rgb,
            visible,
            solo,
            axis=args.axis,
            bins=args.bins,
            radius=args.radius,
            cuts=args.cuts,
        )
    except (OSError, ValueError, OverflowError) as exc:
        parser.error(str(exc))
    print(json.dumps(result, indent=2, allow_nan=False))


if __name__ == "__main__":
    main()
