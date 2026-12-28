"""Measure the input representation separately from the engine query."""

from struct import pack, unpack
import sys
from swing_cases import HERE, load, reference, save


def quantize(value):
    if isinstance(value, dict):
        return {k: quantize(x) for k, x in value.items()}
    if isinstance(value, list):
        return list(unpack("<3f", pack("<3f", *value)))
    return value


if __name__ == "__main__":
    for name in ("moving", "fresh"):
        cases = load(HERE / (name + "-cases.json.gz"))
        old = load(HERE / (name + "-truth.json.gz"))
        p = HERE / (name + "-rounded.json.gz")
        new = [reference(quantize(x)) for x in cases]
        if "--write" in sys.argv:
            save(p, new)
        elif new != load(p):
            raise SystemExit("Rounded reference changed")
        print(
            name,
            sum(x[0] != y[0] for x, y in zip(old, new)),
            max(
                (abs(x[2] - y[2]) * 240, i)
                for i, (x, y) in enumerate(zip(old, new))
                if x[0] == y[0] == "hit"
            ),
        )
