"""Two parallel scoring surfaces seen by one sliding pinhole camera. MIT."""

from dataclasses import dataclass
from fractions import Fraction
from itertools import product

# Physical lengths in mm. The focal length is 400 logical pixels.
PLANE, FOCAL = 400, 400
INNER, OUTER, TOKEN = 40, 70, 8
LIMIT = 80
TIMES = (-80, -40, 0, 40, 80)
SHOTS = tuple(product((-1, 1), range(-96, 97)))


def camera(direction, ms):
    """Camera x at a captured instant. The panel itself stays still."""
    return direction * (32 + Fraction(4 * ms, 5))


@dataclass(frozen=True)
class Picture:
    center: Fraction       # Horizontal, relative to ring center
    radius: Fraction
    inner: Fraction        # Signed reach beyond the hole
    outer: Fraction        # Signed reach inside the outer edge
    scores: bool


def picture(x, eye, depth=LIMIT, shield=False):
    """Project actual edge coordinates, then test the two strips across y=0."""
    z = PLANE - depth
    if z <= 0:
        raise ValueError("Token must be in front of the eye.")

    def project(world_x, world_z):
        return Fraction(FOCAL * (world_x - eye), world_z)

    def overlaps(left_edge, right_edge):
        return left <= project(right_edge, PLANE) and right >= project(left_edge, PLANE)

    left, right = project(x - TOKEN, z), project(x + TOKEN, z)
    center = (right + left) / 2 - project(0, PLANE)
    radius = (right - left) / 2
    inner = abs(center) + radius - Fraction(FOCAL * INNER, PLANE)
    outer = Fraction(FOCAL * OUTER, PLANE) - abs(center) + radius
    contact = overlaps(-OUTER, -INNER) or overlaps(INNER, OUTER)
    return Picture(center, radius, inner, outer, contact and not shield and 0 <= depth <= LIMIT)


def trial(direction, x, ms=0, depth=LIMIT, shield=False):
    return picture(x, camera(direction, ms), depth, shield)


def compare(sample, depth=LIMIT, shield=False):
    """Accepted by sample, correct accepts lost, new false accepts, identities changed."""
    accepted = {key for key in SHOTS if sample(*key)}
    wanted = {key for key in SHOTS if trial(*key, depth=depth, shield=shield).scores}
    return (len(accepted), len(wanted - accepted), len(accepted - wanted),
            len(wanted ^ accepted))


def timings(depth=LIMIT, shield=False):
    return {t: compare(lambda s, x: trial(s, x, t, depth, shield).scores, depth, shield)
            for t in TIMES}
