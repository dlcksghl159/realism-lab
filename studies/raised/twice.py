"""Exploratory check of how often two recorded judgments disagree."""
from argparse import ArgumentParser
import csv
from fractions import Fraction as F
from io import StringIO
from pathlib import Path
from generate import ANGLES, SOURCES, download, read_trials, require

HERE = Path(__file__).resolve().parent
STEPS = tuple(range(0, 181, 15))


def avg(x):
    seq = list(x)
    return sum(seq, F()) / len(seq)


def pair(counts, i, j):
    """Uniform draw of two distinct trials. All ordered choices are equally likely."""
    x, n = counts[i]
    y, m = counts[j]
    return F(x * (m - y) + y * (n - x), n * (m - (i == j)))


def by_angle(responses, step):
    seq = []
    for idx, i in enumerate(ANGLES):
        j = (i + step) % 360
        a = avg(pair(person, i, j) for person in responses)
        b = avg((pair(person, i, i) + pair(person, j, j)) / 2 for person in responses)
        seq.append((idx, a, b, a - b))
    return seq


def rows(data):
    _, people = read_trials(data)
    responses = []
    for person in people:
        one = {a: (r["down"], sum(r.values())) for a, r in person.items()}
        require(set(one) == set(ANGLES) and min(n for _, n in one.values()) >= 2,
                "Need two or more answers at every angle")
        responses.append(one)
    out = []
    for d in STEPS:
        line = by_angle(responses, d)
        a, b, c = (avg(row[k] for row in line) for k in (1, 2, 3))
        require(a - b == c, "disagreement accounting")
        out.append([d, a, b, c, min(row[1] for row in line), max(row[1] for row in line)])
    return out, responses


def margin(p, k):
    yes, n = p[k]
    return 2 * yes - n


def compare_starts(responses):
    """Keep one starting orientation. Compare matching pictures in both directions."""
    people = len(responses)
    out = []
    for i in ANGLES:
        row = [i]
        for step in (0, 60, -60, 180):
            j = (i + step) % 360
            probability = avg(pair(person, i, j) for person in responses)
            margins = [(margin(p, i), margin(p, j)) for p in responses]
            opposite = sum(a * b < 0 for a, b in margins)
            unknown = sum(a * b == 0 for a, b in margins)
            require(opposite + unknown <= people, "heading pairs")
            row.extend([probability, opposite, unknown])
        out.append(row)
    return out


def tables():
    by_step = StringIO()
    by_start = StringIO()
    w = csv.writer(by_step, delimiter="\t", lineterminator="\n")
    s = csv.writer(by_start, delimiter="\t", lineterminator="\n")
    w.writerow("experiment step different repeat excess minimum_start maximum_start".split())
    names = [f"{label}_{measure}" for label in ("repeat", "cw60", "ccw60", "half")
             for measure in ("different", "opposite", "unresolved")]
    s.writerow(["experiment", "angle", *names])
    for exp, source in SOURCES.items():
        records, responses = rows(download(source))
        for record in records:
            w.writerow([exp, *record])
        for record in compare_starts(responses):
            s.writerow([exp, *record])
    return {"disagreement.tsv": by_step.getvalue(), "origins.tsv": by_start.getvalue()}


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--verify", action="store_true", help="Compare online with the saved TSVs")
    args = cli.parse_args()
    for name, result in tables().items():
        path = HERE / name
        if args.verify:
            require(result == path.read_text("utf8"), f"{name} changed")
        else:
            path.write_bytes(result.encode("utf8"))
    print("Checked all 13 separations and 24 starting positions in both experiments")
