"""Painted figures for a model railway. The soles, hand props and gaze share local space."""

import numpy as np
from parts import (
    ZERO,
    X,
    Y,
    Z,
    SIDES,
    BRASS,
    INK,
    BLACK,
    GUM,
    WARM,
    JADE,
    paint,
    shade,
    rot,
    unit,
    material,
)
from joinery import OXBLOOD, IVORY, GREEN

WOOL = paint("34415a", 0.641)
DENIM = paint("48698a", 0.633)
SUIT = paint("202d45", 0.657)
BOOTS = paint("3e2a1f", 0.336)
FLAX = paint("e1cca6", 0.671)
STRAW = material("d19959", 5, 0.613)
RUSSET = paint("a34023", 0.621)
UMBER = paint("573427", 0.638)
KRAFT = material("b78455", 12, 0.859)


def garment(s, a, b, r0, r1, mat):
    length = np.linalg.norm(b - a)
    rows = [
        (-0.224, 0.317 * r0),
        (0.046, 0.877 * r0),
        (0.166 * length, r0),
        (0.427 * length, r0 * 0.831 + r1 * 0.138),
        (0.779 * length, r1),
        (0.847 * length, r1 * 0.875),
        (0.924 * length, r1 * 1.023),
        (length + 0.12, 0.777 * r1),
    ]
    if not s.fine:
        rows = [rows[i] for i in (0, 2, 4, 7)]
    s.turn(a, b - a, rows, mat, 10)


def walk(s, job):
    official = job == "porter"
    delivery = job == "parcel"
    straw = job == "orchard"
    shirt, trousers, hair, skin = {
        "porter": (WOOL, SUIT, INK, paint("c1825f", 0.593)),
        "parcel": (RUSSET, DENIM, UMBER, paint("814931", 0.553)),
        "orchard": (FLAX, DENIM, UMBER, paint("d28f6b", 0.609)),
    }[job]
    # A resting contrapposto for the porter, two short walking steps for the others.
    stride = 0.25 if official else 1.653
    for side in SIDES:
        heel = np.array([side * (1.442 if official else 1.097), 1.116, side * stride - 0.267])
        knee = np.array([1.005 * side, 5.624, 0.426 + 0.628 * stride * side])
        hip = np.array([0.944 * side, 10.447 - 0.133 * side, -0.087])
        with s.at(heel, rot(Y, side * 0.184)):
            s.box([0, -0.811, 0.415], [1.362, 0.61, 2.689], shade(BOOTS, 0.676), 0.186)
            s.blob([0, -0.384, 0.553], [0.736, 0.536, 1.321], BOOTS, s.count(10), e=0.826)
            s.blob(ZERO, [0.681, 0.88, 0.731], BOOTS, s.count(9))
        garment(s, knee, heel, 0.952, 0.811, trousers)
        garment(s, hip, knee, 1.172, 0.976, trousers)
        s.blob(knee, [0.936, 1.0, 0.964], trousers, s.count(9))
    s.blob([0, 10.697, 0], [2.031, 1.377, 1.396], trousers, s.count(11))
    s.turn(
        ZERO,
        Y,
        [
            (10.416, 2.131, 1.457),
            (10.707, 2.141, 1.511),
            (11.676, 1.975, 1.311),
            (12.079, 1.822, 1.31),
            (13.153, 1.988, 1.344, 0, 0.132),
            (14.971, 2.247, 1.473, 0, 0.186),
            (15.815, 2.573, 1.378, 0, 0.113),
            (16.197, 1.944, 1.276),
            (16.758, 1.14, 0.994),
        ],
        shirt,
        14,
        e=0.818,
    )
    s.disk(Y * 17.146, Y, 0.782, 1.712, skin, 9)
    s.turn(
        Y * 16.418, Y, [(0.0, 1.394, 1.117), (0.918, 1.154, 0.946)], IVORY if official else shirt, 11
    )
    if s.fine:
        for d in SIDES:
            s.strut(
                [d * 0.908, 16.816, 0.876],
                [d * 0.174, 15.45, 1.594],
                [0.511, 0.348],
                shade(shirt, 1.138),
                0.086,
                guide=X,
            )
        for j in range(4):
            s.dome(
                [0.108, 14.784 - 0.948 * j, 1.66 - 0.058 * j],
                Z,
                0.163,
                BRASS if official else WARM,
                7,
            )
    if straw:
        s.box([0, 11.173, 1.548], [3.887, 4.748, 0.354], GREEN, 0.153)
        s.box([0, 14.113, 1.579], [2.794, 2.126, 0.426], GREEN, 0.189)
        for d in SIDES:
            s.strut(
                [d * 1.104, 14.856, 1.71], [d * 1.237, 16.683, 0.478], [0.396, 0.234], GREEN, guide=X
            )
    if official:
        s.box([-1.023, 14.847, 1.612], [1.415, 0.474, 0.302], BRASS, 0.077)
        s.box([0, 11.967, 0], [4.08, 0.669, 2.869], BOOTS, 0.221)
        s.box([0, 11.967, 1.553], [0.921, 0.792, 0.277], BRASS, 0.074)
    with s.at(
        [0, 18.559, 0.196], rot(Y, -0.598 if official else 0.299) @ rot(X, 0.211 if straw else 0.012)
    ):
        s.turn(
            ZERO,
            Y,
            [
                (-1.226, 0.527, 0.706, 0, 0.331),
                (-0.723, 1.023, 1.08, 0, 0.14),
                (-0.277, 1.151, 1.238),
                (0.311, 1.172, 1.315),
                (0.789, 1.138, 1.236),
                (1.286, 0.747, 0.812),
                (1.427, 0.227, 0.325),
            ],
            skin,
            14,
        )
        s.blob([0, 0.504, -0.338], [1.263, 1.206, 1.217], hair, s.count(13))
        s.blob([0, -0.314, 1.215], [0.237, 0.338, 0.254], skin, 7)
        for d in SIDES:
            s.blob([d * 1.088, -0.269, 0.016], [0.244, 0.414, 0.337], skin, 7)
            if s.fine:
                s.blob([d * 0.476, -0.04, 1.132], [0.139, 0.067, 0.109], UMBER, 7)
        if official:
            s.turn(
                ZERO,
                Y,
                [
                    (0.397, 1.284, 1.418),
                    (0.711, 1.318, 1.491),
                    (1.291, 1.638, 1.778, 0, 0.107),
                    (1.514, 1.376, 1.464, 0, 0.137),
                    (1.631, 0),
                ],
                SUIT,
                16,
            )
            s.blob([0, 0.47, 1.367], [1.162, 0.137, 1.015], BLACK, 13)
            s.disk(Y * 0.72, Y, 1.441, 0.224, OXBLOOD, 15)
            s.dome([0, 0.997, 1.638], Z, 0.277, BRASS, 9)
        if straw:
            s.turn(
                Y * 0.731,
                Y,
                [
                    (-0.123, 2.47),
                    (0.056, 2.683),
                    (0.221, 1.413),
                    (0.831, 1.21),
                    (1.135, 0.823),
                    (1.168, 0.136),
                ],
                STRAW,
                14,
            )
            s.disk(Y * 1.128, Y, 1.428, 0.299, GREEN, 14)
        if delivery:
            s.blob([0, 0.17, -1.356], [0.916, 0.819, 0.826], hair, 11)
    for d in SIDES:
        shoulder = np.array([d * 2.197, 15.578, 0.132])
        elbow = np.array([d * 2.918, 12.276, -0.415])
        wrist = np.array([d * 2.918, 9.613, 0.764])
        if delivery:
            elbow = np.array([d * 2.923, 12.647, 1.274])
            wrist = np.array([d * 2.441, 12.268, 3.946])
        if straw:
            elbow = np.array([d * 2.938, 12.352, 1.375])
            wrist = np.array([d * 2.133, 10.664, 3.333])
        if official and d == -1:
            elbow = np.array([-5.336, 16.676, 0.436])
            wrist = np.array([-6.169, 19.556, 1.126])
            s.rod(wrist - Y * 1.483, wrist + Y * 4.954, 0.173, GUM, 8)
            s.disk(wrist + Y * 5.32, Z, 2.011, 0.444, IVORY, 19, 0.104)
            s.disk(wrist + Y * 5.32 + Z * 0.237, Z, 1.38, 0.24, JADE, 21, 0.061)
        garment(s, shoulder, elbow, 0.876, 0.732, shirt)
        s.blob(elbow, [0.683, 0.763, 0.734], shirt, s.count(10))
        s.blob(shoulder, [0.938, 0.789, 0.947], shirt, s.count(10))
        garment(s, elbow, wrist, 0.786, 0.631, shirt)
        axis = unit(wrist - elbow)
        s.disk(
            wrist - 0.143 * axis, axis, 0.689, 0.316, IVORY if official else shade(shirt, 0.757), 9
        )
        s.blob(wrist + 0.351 * axis, [0.538, 0.61, 0.586], IVORY if official else skin, s.count(10))
    if delivery:
        s.box([0, 13.824, 3.375], [4.511, 3.571, 3.116], KRAFT, 0.197)
        s.box([0.538, 13.824, 3.375], [0.273, 3.664, 3.197], WARM, 0.057)
        s.box([0, 13.824, 3.375], [4.61, 0.264, 3.241], WARM, 0.055)
        s.box([-1.015, 14.862, 4.96], [1.197, 0.817, 0.113], IVORY)
    if straw:
        s.blob([0, 11.149, 4.066], [1.263, 1.27, 1.387], OXBLOOD, s.count(11))
        s.rod([0, 12.088, 3.967], [0.234, 12.817, 4.043], 0.133, GUM, 6)
        s.blob([0.391, 12.444, 4.05], [0.91, 0.119, 0.454], GREEN, 6)
