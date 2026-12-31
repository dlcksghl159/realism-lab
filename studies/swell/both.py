"""Replay both locked sites offline and apply the two cross-site decisions."""
import argparse
import csv
from hashlib import sha256

from archive import pathname
from check import require, structural_checks, validate
from strip import reproduce

SELECTED = {
    "41002": "4f54ab0e36209aaf8acef25b8b545db7b99b1e94ad11cdcdcd57ab15b57a90a3",
    "46002": "8dcbaf7bcf243ef3a91e2faa3509e98123b7f308e5e246fb91a6c60371dde92d",
}
SETTINGS = ("primary", "blur", "margin")
CLEAR = {"LL", "LR", "RL", "RR"}
REVERSED = {"LR", "RL"}


def read(station, name):
    with pathname(station, name).open(encoding="ascii", newline="") as stream:
        return list(csv.DictReader(stream, delimiter="\t"))


def decide(station, setting):
    counts = {r["measure"]: r[setting] for r in read(station, "counts")}
    pairs = read(station, "pairs")

    def n(key):
        return int(counts[key])

    def total(test):
        return sum(int(row[setting]) for row in pairs if test(row))

    def eligible(key):
        return n(key) >= 365 and n(key + "_days") >= 183

    def recurring(key):
        return n(key + "_days") >= 5 and n(key + "_months") >= 3

    def status(key, meets):
        if not eligible(key):
            return "counts_only"
        return "yes" if meets else "no"

    require(total(lambda r: True) == n("scheduled") == 4 * 365, "Scheduling")
    for field in ("fixed", "moving"):
        good = total(lambda r: r[field] in CLEAR)
        lower = total(lambda r: r[field] in REVERSED)
        upper = lower + total(lambda r: r[field] == "unknown")
        require((good, lower, upper) ==
                (n(field + "_clear"), n(field + "_reversal"), n(field + "_upper")),
                "Reference totals or unknown bounds")
    one = total(lambda r: r["fixed"] in CLEAR and r["one"] != r["fixed"])
    two = total(lambda r: r["fixed"] in CLEAR and r["two"] != r["fixed"])
    exact = total(lambda r: r["fixed"] in REVERSED and r["two"] == r["fixed"])
    require((one, two, exact) == (n("one_error"), n("two_error"), n("two_exact_flip")),
            "Heading comparison")
    common = total(lambda r: r["fixed"] in CLEAR and r["moving"] in CLEAR)
    gains = total(lambda r: r["fixed"] in {"LL", "RR"} and r["moving"] in REVERSED)
    require((common, gains) == (n("both_clear"), n("camera_gained")), "Paired camera comparison")

    # The improvement is one percentage point of all clear fixed pairs.
    # Half of an odd number of reversals must be rounded up.
    split = status("fixed_clear", recurring("fixed_reversal")
                   and exact >= (n("fixed_reversal") + 1) // 2
                   and one - two >= (n("fixed_clear") + 99) // 100)
    camera = status("both_clear", recurring("camera_gained"))
    require(split == counts["split_site_rule"] and camera == counts["camera_site_rule"],
            "Site decision")
    return split, camera


def joint(a, b):
    if "counts_only" in (a, b):
        return "counts_only"
    return "yes" if a == b == "yes" else "no"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--annual", action="store_true", help="also verify local annual files")
    args = parser.parse_args()
    structural_checks()
    reproduce(refine=True)
    for station, expected in SELECTED.items():
        selection = pathname(station, "extract").read_text(encoding="utf-8")
        require(sha256(selection.encode()).hexdigest() == expected, "Changed extract")
        validate(station, read_annual=args.annual)

    print("\nsetting\tdecision\t41002\t46002\tboth")
    for setting in SETTINGS:
        atlantic = decide("41002", setting)
        pacific = decide("46002", setting)
        for name, a, p in zip(("split", "camera_gains"), atlantic, pacific):
            print(setting, name, a, p, joint(a, p), sep="\t")
    print("Only primary results govern the decision.")


if __name__ == "__main__":
    main()
