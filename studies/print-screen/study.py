"""Run the bounded study and format tabular outputs without writing any files."""

from collections import defaultdict
from dataclasses import dataclass
from fractions import Fraction
from statistics import fmean

from geometry import cards, sprite
from masks import (
    GOAL,
    PITCHES,
    Patch,
    count,
    crop_counts,
    crop_summary,
    patch,
    swatches,
    two_layers,
)
from motif import moth


@dataclass(frozen=True)
class Pose:
    name: str
    p: int
    frame: int
    offset: Fraction
    votes: Patch


def pictures(art):
    """Count the three treatments at exactly the same poses."""
    for label, start, step in (("walk", 0, 1), ("even", 0, 2), ("odd", 1, 2)):
        for k in range(12):
            u = start + k * step
            for p in PITCHES:
                yield Pose(label, p, k, u, patch(p, u))
    for name, axis in (("sprite-x", 0), ("sprite-y", 1)):
        for k in range(12):
            support = list(sprite(art, k if axis == 0 else 0, k if axis == 1 else 0))
            for p in PITCHES:
                yield Pose(name, p, k, k, count(support, p))
    for name, poses in cards():
        for camera in poses:
            support = list(camera.samples(art))
            for p in PITCHES:
                yield Pose(name, p, camera.k, Fraction(camera.k, 2), count(support, p))


def bins(entry):
    return {f"n{i:03b}": x for i, x in enumerate(entry.counts)}


def readings(positions):
    for pose in positions:
        yield dict(
            case=pose.name,
            p=pose.p,
            frame=pose.frame,
            offset=pose.offset,
            n=pose.votes.total,
            **bins(pose.votes),
        )


def score(name, p, entries):
    """Weight each pose equally even when projected areas differ."""
    target = float(GOAL)
    values = [v.share for v in entries]
    absolute = [abs(r - target) for r in values]
    jump = max(abs(a - b) for a, b in zip(values, values[1:]))
    terms = [[12.5 * t / v.total for t in v.moments] for v in entries]
    return dict(
        case=name,
        p=p,
        frames=len(values),
        mean_pct=100 * fmean(values),
        mae_pp=100 * fmean(absolute),
        peak_pp=100 * max(absolute),
        jump_pp=100 * jump,
        rear_missing=values.count(0),
        back_missing=sum(v.counts[0] == 0 for v in entries),
        solo_peak_pp=100 * max(v.worst_solo for v in entries),
        pair_peak_pp=100 * max(v.worst_pair for v in entries),
        one_pp=fmean(abs(t[0]) for t in terms),
        two_pp=fmean(abs(t[1]) for t in terms),
        three_pp=fmean(abs(t[2]) for t in terms),
    )


def results(positions):
    grouped = defaultdict(list)
    for pose in positions:
        grouped[pose.name, pose.p].append(pose.votes)
    return [score(name, p, entries) for (name, p), entries in grouped.items()]


def experiment(art=None):
    if art is None:
        art = moth()
    phases = list(swatches())
    crops = []
    for p in PITCHES:
        for (n, origin), counter in crop_counts(p).items():
            crops.append(crop_summary(p, n, origin, counter))
    poses = list(pictures(art))
    return {
        "pairs": list(two_layers()),
        "phases": [dict(p=p, u=u, v=v, **bins(entry)) for p, u, v, entry in phases],
        "crops": crops,
        "observations": list(readings(poses)),
        "results": results(poses),
    }


def cell(value):
    if isinstance(value, str):
        return value
    if isinstance(value, int):
        return str(value)
    if isinstance(value, Fraction) and value.denominator == 1:
        return str(value.numerator)
    return f"{float(value):.6f}".rstrip("0").rstrip(".")


def tsv(rows):
    keys = list(rows[0])
    lines = ["\t".join(keys)]
    for row in rows:
        if list(row) != keys:
            raise ValueError("table columns differ")
        lines.append("\t".join(cell(row[k]) for k in keys))
    return "\n".join(lines) + "\n"
