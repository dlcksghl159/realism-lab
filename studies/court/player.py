"""Generate the fighter mesh and the shared bind transforms."""

import argparse
from boots import boots
from sleeve import sleeves
from sabre import sabre
from loom import Loom
from helmet import helm
from doublet import doublet


def joints(s):
    s.bone("hips", (0, 962, 0))
    s.bone("chest", (0, 1140, 0), "hips")
    s.bone("head", (0, 1543, 0), "chest")
    s.bone("plume", (0, 1816, 0), "head")
    s.bone("plumeEnd", (0, 1856, -128), "plume")
    for sign, side in [(-1, "R"), (1, "L")]:
        s.bone("upper" + side, (sign * 293, 1425, 0), "chest")
        s.bone("armour" + side, (sign * 293, 1425, 0), "chest")
        s.bone("lower" + side, (sign * 293, 1118, 0), "upper" + side)
        s.bone("hand" + side, (sign * 293, 855, 0), "lower" + side)
        s.bone("thigh" + side, (sign * 99, 942, 0), "hips")
        s.bone("shin" + side, (sign * 99, 519, 0), "thigh" + side)
        s.bone("foot" + side, (sign * 99, 104, 0), "shin" + side)
        for kind, x, z in [("fore", 109, 104), ("side", 188, 1), ("tail", 102, -96)]:
            s.bone(kind + side, (sign * x, 982, z), "hips")
            s.bone(kind + side + "End", (sign * x * 1.27, 740, z * 1.3), kind + side)
    s.bone("sword", (-293, 774, 8), "handR")
    s.bone("knot", (-293, 774, -159), "sword")
    s.bone("knotEnd", (-293, 644, -172), "knot")


def make(fine, head=False):
    s = Loom(fine)
    if head:
        s.bone("head", (0, 0, 0))
        s.bone("plume", (0, 273, 0), "head")
        s.bone("plumeEnd", (0, 313, -128), "plume")
    else:
        joints(s)
        doublet(s)
        sleeves(s)
        boots(s)
        sabre(s)
    helm(s)
    return s


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--quick", action="store_true")
    parser.add_argument("--head", action="store_true")
    parser.add_argument("--samples", type=int, default=48)
    args = parser.parse_args()
    figure = make(not args.quick, args.head)
    key = "head" if args.head else ("lightweight" if args.quick else "guards")
    figure.save(key, ao=args.samples)
