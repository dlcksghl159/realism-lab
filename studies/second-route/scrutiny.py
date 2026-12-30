"""Sensitivity analysis. Keep this distinct from the original decision in analysis.py."""

from analysis import CASES, HERE, METHODS, encode, judgments, lists, read, score


def review():
    ratings = judgments()
    grades = {r["item"]: r["grade"] for r in read("scrutiny")}
    runs = lists()
    previous = score()[1]
    output = [("method", "yes1", "yes3", "all1", "all3", "old3", "lost", "gained_outside_old3")]
    all_hits = {}
    yes = {}
    matrix = [("id", "any_DD", "any_Y", "any_DDY", *METHODS)]
    for method in METHODS:
        single, joint = set(), set()
        n1 = k1 = 0
        for c in CASES:
            items = runs[method, c]
            accept = [i for i in items if grades[i] == "Y"]
            keep = [i for i in accept if ratings[i] == "DD"]
            if accept:
                single.add(c)
                n1 += accept[0] == items[0]
            if keep:
                joint.add(c)
                k1 += keep[0] == items[0]
        yes[method] = single
        all_hits[method] = joint
        output.append(
            (
                method,
                n1,
                len(single),
                k1,
                len(joint),
                len(previous[method]),
                " ".join(sorted(previous[method] - joint)) or "-",
                " ".join(sorted(single - previous[method])) or "-",
            )
        )
    for c in CASES:

        def names(hit):
            return "".join(m for m in METHODS if c in hit[m]) or "-"

        first = []
        for method in METHODS:
            items = runs[method, c]
            first.append(next((i for i in items if ratings[i] == "DD" and grades[i] == "Y"), "-"))
        matrix.append((c, names(previous), names(yes), names(all_hits), *first))
    return {"secondary": output, "reach": matrix}, yes, all_hits


if __name__ == "__main__":
    import sys

    tables, yes, all_hits = review()
    if sys.argv[1:] == ["--write"]:
        for name, out in tables.items():
            with (HERE / (name + ".tsv")).open("x", encoding="utf8", newline="") as f:
                f.write(encode(out))
    print(encode(tables["secondary"]))
    for lookup in (yes, all_hits):
        print(sorted(set(CASES) - set.union(*lookup.values())))
