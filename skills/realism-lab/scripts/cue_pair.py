"""Compare off, A and B captures with a reference. Python 3.10+, stdlib only.

Supply equally registered, finite vectors of linear samples in the same units.
All six captures must have the same shape before flattening. This module has
no dependencies on the demonstration scene or on any particular engine.
"""

from math import fsum, isfinite, sqrt
from typing import NamedTuple


class Diagnosis(NamedTuple):
    # Coefficients give weights on the two reference responses, A then B.
    from_a: tuple[float, float] | None
    from_b: tuple[float, float] | None
    residual: float | None  # relative L2 error over the two fitted responses
    signed_gain: float | None  # projection on the reference A-minus-B signal


def dot(a, b):
    return fsum(x * y for x, y in zip(a, b, strict=True))


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b, strict=True))


def gain(response, reference):
    norm2 = dot(reference, reference)
    return dot(response, reference) / norm2 if norm2 > 1e-24 else None


def compare(reference, candidate):
    """Each argument supplies three flat vectors in the order off, A, B.

    None denotes an undefined quantity. Near-collinear reference columns
    cannot support reliable separation. Apply an independent noise floor to
    real captures before interpreting any numbers from this function.
    """
    ref0, ref_a, ref_b = (tuple(a) for a in reference)
    test0, test_a, test_b = (tuple(a) for a in candidate)
    arrays = (ref0, ref_a, ref_b, test0, test_a, test_b)
    if not ref0 or any(len(a) != len(ref0) for a in arrays):
        raise ValueError("Expected six equally sized nonempty vectors")
    if any(not isfinite(v) for a in arrays for v in a):
        raise ValueError("Non-finite input")
    u, v = sub(ref_a, ref0), sub(ref_b, ref0)
    p, q = sub(test_a, test0), sub(test_b, test0)
    signed = gain(sub(p, q), sub(u, v))
    uu, vv, uv = dot(u, u), dot(v, v), dot(u, v)
    det = uu * vv - uv**2
    if min(uu, vv) <= 1e-24 or det <= 1e-10 * uu * vv:
        return Diagnosis(None, None, None, signed)

    def fit(w):
        a, b = dot(u, w), dot(v, w)
        return ((vv * a - uv * b) / det, (uu * b - uv * a) / det)

    def residual2(w, weights):
        a, b = weights
        return fsum((z - a * x - b * y) ** 2 for z, x, y in zip(w, u, v))

    left, right = fit(p), fit(q)
    energy = dot(p, p) + dot(q, q)
    residual = None
    if energy > 1e-24:
        residual = sqrt((residual2(p, left) + residual2(q, right)) / energy)
    return Diagnosis(left, right, residual, signed)
