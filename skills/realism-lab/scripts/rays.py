"""Measure three marked points in a capture. Assume one eye opposite the panel center."""

from argparse import ArgumentParser
from math import atan2, degrees, hypot, isfinite


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def cross(a, b):
    x, y, z = a
    u, v, w = b
    return y * w - z * v, z * u - x * w, x * v - y * u


def angle(a, b):
    return atan2(hypot(*cross(a, b)), dot(a, b))


def measure(panel, distance, target, neighbor, look):
    """Return center separation, eccentricity and acute angle from the radial axis in radians."""
    width, height, mm = panel
    if not all(isfinite(v) and v > 0 for v in (*panel, distance)):
        raise ValueError(
            "Image dimensions, panel width and viewing distance must be positive and finite"
        )

    def ray(point):
        x, y = point
        if not (0 <= x <= width and 0 <= y <= height):
            raise ValueError("Keep all three points inside the displayed image")
        vector = ((x / width - 0.5) * mm, ((height / 2 - y) / width) * mm, distance)
        length = hypot(*vector)
        if not isfinite(length):
            raise ValueError("Check the panel dimensions")
        return tuple(v / length for v in vector)

    t, n, g = map(ray, (target, neighbor, look))
    # The normals of the two ray planes are both perpendicular to t.
    # Their acute separation equals that of the projected directions at t.
    a, b = cross(t, n), cross(t, g)
    axis = None
    if hypot(*a) > 1e-14 and hypot(*b) > 1e-14:
        axis = atan2(hypot(*cross(a, b)), abs(dot(a, b)))
    return angle(t, n), angle(t, g), axis


def main():
    cli = ArgumentParser(description=__doc__)
    cli.add_argument(
        "--panel",
        required=True,
        type=float,
        nargs=3,
        metavar=("WIDTH_PX", "HEIGHT_PX", "WIDTH_MM"),
        help="Full displayed image with square pixels",
    )
    cli.add_argument(
        "--distance",
        required=True,
        type=float,
        metavar="MM",
        help="Assumed perpendicular viewing distance",
    )
    for name, help_text in (
        ("target", "Beacon center"),
        ("neighbor", "One neighbor center"),
        ("look", "Possible look point"),
    ):
        cli.add_argument(
            "--" + name,
            required=True,
            type=float,
            nargs=2,
            metavar=("X", "Y"),
            help=help_text + ", in pixels right and down from the top left",
        )
    try:
        gap, ecc, axis = measure(**vars(cli.parse_args()))
    except ValueError as error:
        cli.error(str(error))
    print(f"Center spacing     {degrees(gap):.3f} degrees")
    print(f"Target from assumed look point     {degrees(ecc):.3f} degrees")
    if axis is None:
        print("No axis angle for coincident directions")
    else:
        print(f"Angle from the radial axis     {degrees(axis):.3f} degrees")
        print("0 is radial and 90 is tangential. These are geometry only.")


if __name__ == "__main__":
    main()
