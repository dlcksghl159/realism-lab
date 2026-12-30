"""Fixed-width follow-up. Linear, cubic and linear with two quadratic ends."""

from itertools import product

from fixture import DEPTHS, EXTRA_DEPTHS, NORMALS, OFFSETS, Fixture, required_shift
from join import Join, Rule

CAP = 72
EASED = Rule("eased", CAP)
RAMPS = (Rule("linear", CAP), Rule("cubic", CAP), EASED)
TEST_SETTINGS = ((15, 2), (30, 3))


def normalized_rate(rule, u):
    """S' on the closed interval. Use the inside value at the edges."""
    if abs(u) > 1:
        return 0
    if rule.kind == "linear":
        return 1
    if rule.kind == "cubic":
        return 1.5 * (1 - u * u)
    if rule.kind == "eased":
        return min(6 / 5, (1 - abs(u)) * 18 / 5)
    raise ValueError("expected a camera ramp")


def edge_table():
    yield (
        "eye_cm",
        "pin_m",
        "D_px",
        "rule",
        "max_change",
        "min_slope",
        "edge_jump",
        "max_abs_second_per_px",
        "both_pass",
        "fold_25",
        "zero_25",
        "over_25",
    )
    for cm, anchor, rule in product(OFFSETS, DEPTHS, RAMPS):
        peak = float(required_shift(anchor, cm))
        j = Join(rule, (-peak, 0))
        jump = normalized_rate(rule, 1) * peak / CAP
        second = {"linear": 0, "cubic": 3, "eased": 18 / 5}[rule.kind]
        cases = [
            Fixture(z, anchor, cm).join(rule, normal)
            for z, normal in product(EXTRA_DEPTHS, NORMALS)
        ]
        yield (
            cm,
            anchor,
            peak,
            rule.name,
            j.deformation,
            j.min_slope,
            jump,
            second * peak / CAP**2,
            int(j.deformation <= 0.5 and jump == 0),
            sum(k.min_slope < 0 for k in cases),
            sum(k.min_slope == 0 for k in cases),
            sum(k.deformation > 0.5 for k in cases),
        )
