"""Recheck Wake's archived water probes and the independent geometric model."""

import argparse
import gzip
import sys
from hashlib import sha256
from math import isfinite
from typing import NamedTuple

sys.dont_write_bytecode = True
from collect import HEADER, HERE, KEYS, VARIANTS, line, manifest, require  # noqa: E402
from model import boundary, replay, slice_height, support  # noqa: E402
from plots import cells, eyes  # noqa: E402


SERIES = ("shared", "swift")
CASES = {
    "eye": (90, 60, 50, 34),
    "radius": (0, 60, 81, 0),
    "peak": (90, 82, 25, 34),
    "edge": (90, 82, 26, 34),
    "cancellation": (90, 60, 94, -34),
    "diagonal": (0, 60, 71, 34),
}


class Reading(NamedTuple):
    chord: float
    front: float
    oblique: float
    change: float
    vertex_front: float
    vertex_oblique: float

    @property
    def worst(self):
        return max(self.front, self.oblique)


def load():
    payload = gzip.decompress((HERE / "readings.tsv.gz").read_bytes())
    rows = iter(payload.splitlines(keepends=True))
    require(next(rows, b"") == line(HEADER), "Reading columns")
    data, digests, chords = {}, {}, {}
    for group in SERIES:
        digest = sha256()
        for mode, d in VARIANTS:
            dataset = data[group, mode, d] = {}
            for key in KEYS:
                raw = next(rows, None)
                require(raw is not None, ("Missing reading", group, mode, d, key))
                digest.update(raw)
                fields = raw.decode("ascii").strip().split("\t")
                require(fields[:7] == list(map(str, (group, mode, d, *key))), key)
                v = Reading(*map(float, fields[7:]))
                require(all(isfinite(x) and x >= 0 for x in v), key)
                require(chords.setdefault(key, v.chord) == v.chord, "Cutaway changed")
                # Two unsigned errors to the same scalar reference give two
                # possible distances. All three readings were rounded separately.
                alternatives = (abs(v.front - v.oblique), v.front + v.oblique)
                require(min(abs(v.change - x) for x in alternatives) < 2e-8, key)
                if mode == "strip" or key[1] == 0:
                    require(v.change == 0 and v.front == v.oblique, key)
                    require(v.vertex_front == v.vertex_oblique, key)
                if mode == "strip" and key[1] == 0:
                    require(v == data[group, "pilot", d][key], "Single wave changed")
                dataset[key] = v
        digests[group] = digest.hexdigest()
    require(next(rows, None) is None, "Extra readings")
    for mode, d in VARIANTS:
        a, b = (data[group, mode, d] for group in SERIES)
        require(all(a[k] != b[k] for k in KEYS), "Expected distinct paired rows")
    recorded = (HERE / "builds.tsv").read_bytes().replace(b"\r\n", b"\n")
    require(manifest(digests) == recorded, "Record checksum or build metadata")
    require(max(chords.values()) <= 1, "Original 1152 by 728 cutaway")
    return data


def independent():
    tri = ((0, 1, -1), (0, 7, 1), (2, 5, -1))  # Y = 4 + 2X + 3Z
    require(slice_height(*tri, 0.5) == 5, "Linear surface")
    require(slice_height(*tri, 2) is None, "Outside triangle")
    edge = ((0, 4, 0), (2, 8, 0), (0, 7, 1))
    require(slice_height(*edge, 0.5) == 5, "Line coincides with an edge")
    tip = ((0, 4, 0), (2, 11, 1), (0, 7, 1))
    require(slice_height(*tip, 0) == 4, "Line touches one vertex")
    require(slice_height(*tip, 0.5) is None, "Beyond a lone vertex")
    mesh = (HERE / "mesh.tsv").read_text("ascii").splitlines()
    expected = "density axis vertices faces checked_faces max_u_m max_v_m grid_sha256 points_sha256"
    require(mesh[0].split() == expected.split(), "Grid columns")
    filters = [
        "density pose wave probes min_arg max_arg any_vertex_above_10 all_vertices_above_10".split()
    ]
    models, labels, vertices = {}, {}, {}
    for d, row in zip((15, 64), mesh[1:], strict=True):
        models[d], labels[d], vertices[d] = replay(d, row.split("\t"), filters)
        for key, p in models[d].items():
            if key[1] == 0:
                require(max(p) - min(p) < 1e-8, ("Single-wave model", key))
    return models, labels, filters, vertices


def measured(data, labels):
    table = [
        (
            "series mode density subset probes cut_mm over_cut over_1 changed change_over_1 "
            "front_mm oblique_mm change_mm vertex_mm chord_mm"
        ).split()
    ]
    # Overlapping slices of a single paired sweep. Only the first row per
    # condition is a total. Label-based slices use the reconstructed inverse.
    for (group, mode, d), readings in data.items():
        cut = 5 if d == 15 else 1
        subsets = {
            "all": KEYS,
            "menu": [k for k in KEYS if k[1] in (0, 60)],
            "extra_angles": [k for k in KEYS if k[1] in (37, 82)],
            "center": [k for k in KEYS if k[3] == 0],
            "sides": [k for k in KEYS if k[3] != 0],
            "single": [k for k in KEYS if k[1] == 0],
            "crossing": [k for k in KEYS if k[1] != 0],
            "outer": [k for k, q in labels[d].items() if abs(q.u) > 2],
            "outer_from_inside": [
                k for k, q in labels[d].items() if abs(q.x) <= 2 < abs(q.u)
            ],
        }
        for name, keys in subsets.items():
            probes = [readings[k] for k in keys]
            chord, front, oblique, change, va, vb = map(max, zip(*probes))
            n = sum(v.worst > cut for v in probes)
            if name == "all":
                require(n == 0 if mode == "strip" else n > 0, (group, mode, d))
            table.append(
                [
                    group,
                    mode,
                    d,
                    name,
                    len(probes),
                    cut,
                    n,
                    sum(v.worst > 1 for v in probes),
                    sum(v.change > 0 for v in probes),
                    sum(v.change > 1 for v in probes),
                    *(f"{x:.8f}" for x in (front, oblique, change, max(va, vb), chord)),
                ]
            )
    return table


def paired(data):
    table = [
        "series start end smaller same larger max_increase_mm s angle sample offset_cm".split()
    ]
    for group in SERIES:
        for i, j in ((0, 1), (2, 3), (0, 2), (1, 3)):
            before, after = VARIANTS[i], VARIANTS[j]
            a, b = (data[(group, *variant)] for variant in (before, after))
            delta = {k: b[k].worst - a[k].worst for k in KEYS}
            peak = max(delta, key=delta.get)
            table.append(
                [
                    group,
                    "%s%d" % before,
                    "%s%d" % after,
                    sum(x < 0 for x in delta.values()),
                    sum(x == 0 for x in delta.values()),
                    sum(x > 0 for x in delta.values()),
                    f"{delta[peak]:.8f}",
                    *peak,
                ]
            )
    return table


def compare(models, data, vertices):
    table = ["density comparison probes over_1 max_mm s angle sample offset_cm".split()]
    for d, rows in models.items():

        def add(name, values):
            peak = max(values, key=values.get)
            table.append(
                [
                    d,
                    name,
                    len(values),
                    sum(x > 1 for x in values.values()),
                    f"{values[peak]:.7f}",
                    *peak,
                ]
            )

        for name, measure in [
            ("pilot", lambda p: max(abs(p.front), abs(p.oblique))),
            ("strip", lambda p: abs(p.strip)),
            ("combined_change", lambda p: abs(p.front - p.oblique)),
            ("distance_change", lambda p: abs(p.front - p.distance)),
            ("orbit_change", lambda p: abs(p.front - p.orbit)),
            ("flipped", lambda p: abs(p.flipped)),
            ("diagonal_change", lambda p: abs(p.strip - p.flipped)),
        ]:
            add(name, {k: measure(p) for k, p in rows.items()})
        add("pilot_vertex", {k: max(pair) for k, pair in vertices[d].items()})
        # Compare magnitudes, never recover a signed height from the capture.
        for group in SERIES:
            for mode in ("pilot", "strip"):
                gap, change, vertex = {}, {}, {}
                for k, v in data[group, mode, d].items():
                    p = rows[k]
                    a, b = (
                        (p.front, p.oblique) if mode == "pilot" else (p.strip, p.strip)
                    )
                    gap[k] = max(abs(abs(a) - v.front), abs(abs(b) - v.oblique))
                    change[k] = abs(abs(a - b) - v.change)
                    va, vb = vertices[d][k] if mode == "pilot" else (0, 0)
                    vertex[k] = max(
                        abs(va - v.vertex_front), abs(vb - v.vertex_oblique)
                    )
                add(f"{group}_{mode}_magnitude_gap", gap)
                add(f"{group}_{mode}_change_gap", change)
                add(f"{group}_{mode}_vertex_gap", vertex)
    return table


def edge_case(data, vertices):
    # Exploratory follow-up at the largest disagreement in the pilot's
    # chosen-triangle vertex maximum. Neither adjacent sample was captured.
    _, group, d, key, side = max(
        (abs(p - data[group, "pilot", d][k][4 + side]), group, d, k, side)
        for group in SERIES
        for d, rows in vertices.items()
        for k, pair in rows.items()
        for side, p in enumerate(pair)
    )
    measured_vertex = data[group, "pilot", d][key][4 + side]
    return [
        (
            "series density s angle sample offset_cm pose recorded_probe_vertex_mm "
            "probe_x_m edge_x_m half_width_um model_probe_vertex_mm "
            "left_height_mm right_height_mm left_vertex_mm right_vertex_mm"
        ).split(),
        [
            group,
            d,
            *key,
            ("front", "oblique")[side],
            f"{measured_vertex:.8f}",
            *(f"{x:.10f}" for x in boundary(d, key, side)),
        ],
    ]


def disagreements(data, models):
    """Keep every change of classification at the common 1 mm threshold."""
    table = ["series mode density s angle sample offset_cm capture_mm model_mm".split()]
    for (group, mode, d), readings in data.items():
        for key, v in readings.items():
            p = models[d][key]
            predicted = (
                max(abs(p.front), abs(p.oblique)) if mode == "pilot" else abs(p.strip)
            )
            if (predicted > 1) != (v.worst > 1):
                table.append(
                    [group, mode, d, *key, f"{v.worst:.8f}", f"{predicted:.7f}"]
                )
    return table


def cases(data, models, labels):
    table = [
        (
            "case series density s angle sample offset_cm t_s x_m u_m v_m span_mm "
            "pilot_front_mm pilot_oblique_mm change_mm strip_mm model_strip_mm "
            "model_front_mm model_oblique_mm model_distance_mm model_orbit_mm model_flipped_mm"
        ).split()
    ]
    for case, k in CASES.items():
        for d in (15, 64):
            q, p = labels[d][k], models[d][k]
            for group in SERIES:
                old = data[group, "pilot", d][k]
                new = data[group, "strip", d][k]
                table.append(
                    [
                        case,
                        group,
                        d,
                        *k,
                        f"{(10 * k[2] + 4) / 120:.8f}",
                        *(f"{v:.8f}" for v in (q.x, q.u, q.v)),
                        f"{1000 * (q.right - q.left):.5f}",
                        *(
                            f"{v:.8f}"
                            for v in (old.front, old.oblique, old.change, new.front)
                        ),
                        *(f"{v:.6f}" for v in p),
                    ]
                )
    return table


def main(write):
    data = load()
    models, labels, filters, vertices = independent()
    tables = {
        "scores.tsv": measured(data, labels),
        "paired.tsv": paired(data),
        "model.tsv": compare(models, data, vertices),
        "boundary.tsv": edge_case(data, vertices),
        "threshold.tsv": disagreements(data, models),
        "support.tsv": [
            "density s angle reach_m cell_u_m cell_v_m strip_L pilot_L".split(),
            *support(15),
            *support(64),
        ],
        "filter.tsv": filters,
        "cases.tsv": cases(data, models, labels),
    }
    outputs = {name: b"".join(map(line, rows)) for name, rows in tables.items()}
    outputs["eyes.svg"] = eyes(data, CASES["eye"])
    outputs["cells.svg"] = cells(labels, CASES["edge"])
    for name, content in outputs.items():
        path = HERE / name
        if write:
            path.write_bytes(content)
        require(path.read_bytes().replace(b"\r\n", b"\n") == content, name)
    print(
        "Wake water contact verified, 4 builds, 2 series, 2,304 probes per grid and variant"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--write", action="store_true", help="regenerate derived reports"
    )
    main(parser.parse_args().write)
