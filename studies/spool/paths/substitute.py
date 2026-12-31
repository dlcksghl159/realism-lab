"""Constructed substitutions. Fix each denominator and replace k long drags."""

from collections import defaultdict
from fractions import Fraction

from score import BASE, CUTS, rows


def scenarios():
    source = defaultdict(dict)
    for r in rows("rates"):
        key = (r["device"], r["subset"], r["block"], r["measure"])
        source[key][int(r["limit"])] = tuple(
            int(r[c]) for c in ("misread_points", "points", "missed_drags", "drags")
        )
    for r in rows("subset"):
        if r["subset"] == "paired":
            key = (r["device"], "paired", r["block"], "peak")
            source[key][int(r["limit"])] = tuple(int(r[c]) for c in ("fp", "p", "fn", "n"))
    return source


def best(table, excursion=40, count=0):
    """Remove only trials beyond the largest limit. Use the metric's value on replacements."""
    assert 0 <= count <= table[max(CUTS)][3] - table[max(CUTS)][2]
    losses = {}
    for q, (a, p, b, d) in table.items():
        losses[q] = (Fraction(a, p) + Fraction(b + count * (q >= excursion), d)) / 2
    return tuple(q for q in CUTS if losses[q] == min(losses.values()))


def first_unique(table, amplitude, target):
    # Two sets of cutoffs. Only one set's cost rises, by 1/(2D) per trial.
    assert target < amplitude
    drags = table[target][3]

    def cost(q):
        a, p, b, d = table[q]
        assert d == drags
        return Fraction(a, p) + Fraction(b, d)

    rival = min(cost(q) for q in CUTS if q >= amplitude)
    assert all(cost(target) < cost(q) for q in CUTS if q < amplitude and q != target)
    diff = (cost(target) - rival) * drags
    needed = max(0, diff.numerator // diff.denominator + 1)
    assert best(table, amplitude, needed) == (target,)
    assert not needed or best(table, amplitude, needed - 1) != (target,)
    return needed


def encode(limits):
    return ",".join(map(str, limits))


def trial():
    output = ["device\tsubset\tblock\tmetric\tdrags\toriginal\tfirst_32_alone\tat_six\tat_seven"]
    for (device, sub, block, metric), data in sorted(scenarios().items()):
        assert sorted(data) == list(CUTS)
        if metric == "peak":
            minimum = first_unique(data, 40, 32)
            assert best(data, 40, 6) == (32,)
            if sub == "all":
                assert (
                    minimum
                    == {
                        ("DESKTOP", "0"): 1,
                        ("DESKTOP", "1"): 6,
                        ("TOUCH", "0"): 6,
                        ("TOUCH", "1"): 6,
                    }[device, block]
                )
        else:
            minimum = "-"
            assert best(data, 0, 6) == best(data, 0, 7) == best(data)
        value = 40 if metric == "peak" else 0
        output.append(
            "\t".join(
                map(
                    str,
                    (
                        device,
                        sub,
                        block,
                        metric,
                        data[0][3],
                        encode(best(data)),
                        minimum,
                        encode(best(data, value, 6)),
                        encode(best(data, value, 7)),
                    ),
                )
            )
        )
    return "\n".join(output) + "\n"


if __name__ == "__main__":
    (BASE / "six.tsv").write_bytes(trial().encode("utf8"))
