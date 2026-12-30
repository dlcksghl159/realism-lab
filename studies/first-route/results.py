"""Read the frozen search results and two independent editorial reviews."""

import csv
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
CASES = tuple(f"F{i:02}" for i in range(1, 19))
ROUTES = [(q, m) for q in ("terms", "question", "left", "right")
          for m in ("notes", "prompts", "candidate", "without")]
ROUTES += [("terms", "partial")]


def rows(table):
    with (HERE / (table + ".tsv")).open(encoding="utf8", newline="") as stream:
        return list(csv.DictReader(stream, delimiter="\t"))


def index(table, key="item"):
    data = rows(table)
    result = {r[key]: r for r in data}
    if len(result) != len(data):
        raise ValueError("Duplicate ID in " + table)
    return result


def pair(r):
    return r["case"], r["title"], r["test"]


def read_trials():
    """Recover the masked ID at each rank. Keep unanswered searches in the denominator."""
    ids = {pair(r): r["item"] for r in rows("deck")}
    short = {key: ids[pair(r)] for key, r in index("items").items()}
    assembled = defaultdict(dict)
    for table in ("runs", "extra"):
        for r in rows(table):
            number = int(r["rank"])
            case = r["case"]
            record = assembled[(r["query"], r["method"], case)]
            if number in record or not (0 <= number <= 3):
                raise ValueError(r)
            if number == 0:
                if r["source"] != "-" or r.get("item", r.get("title")) != "-":
                    raise ValueError(r)
                record[0] = "-"
            elif table == "runs":
                if not r["item"].startswith(case + "-"):
                    raise ValueError(r)
                record[number] = short[r["item"]]
            else:
                record[number] = ids[pair(r)]
    out = {}
    for key, record in assembled.items():
        if record == {0: "-"}:
            out[key] = []
        elif sorted(record) == list(range(1, len(record) + 1)):
            out[key] = [record[i] for i in sorted(record)]
        else:
            raise ValueError((key, record))
    expected = {(q, m, c) for q, m in ROUTES for c in CASES}
    if set(out) != expected:
        raise ValueError(set(out) ^ expected)
    return out


def reviews():
    a, b = index("orange"), index("spruce")
    return {i: a[i]["grade"] + b[i]["grade"] for i in index("deck")}


def score(trials, votes):
    """Count once per request. Separate empty lists, diagnosis and wrong first suggestions."""
    table = [["query", "method", "empty", "both_D1", "both_D3", "both_X1"]]
    table[0] += [name + "_" + key for name in ("orange", "spruce") for key in ("D1", "D3", "X1")]
    table[0] += ["direct_cases", "off_target_first"]
    matrix = [["query", "method", "case", "rank1", "rank2", "rank3", "grades"]]
    for query, method in ROUTES:
        cells = {}
        for case in CASES:
            codes = trials[query, method, case]
            grades = [votes[code] for code in codes]
            cells[case] = grades
            matrix.append([query, method, case, *codes, *(["-"] * (3 - len(codes))),
                           " ".join(grades) or "-"])

        def track(pos):
            direct, off = [], []
            first = 0
            for uid, grades in cells.items():
                if not grades:
                    continue
                values = [g[pos] for g in grades] if pos is not None else grades
                needed = "D" if pos is not None else "DD"
                first += int(values[0] == needed)
                if needed in values:
                    direct.append(uid)
                if values[0] == ("X" if pos is not None else "XX"):
                    off.append(uid)
            return [first, len(direct), len(off)], direct, off

        joint, direct, off = track(None)
        table.append([query, method, sum(not g for g in cells.values()), *joint,
                      *track(0)[0], *track(1)[0], " ".join(direct) or "-", " ".join(off) or "-"])
    return table, matrix


def decision(trials, votes):
    def served(method):
        return {c for c in CASES if any(votes[i] == "DD" for i in trials["terms", method, c])}

    def misleading(method):
        return sum(bool(codes) and votes[codes[0]] == "XX" for c in CASES
                   for codes in (trials["terms", method, c],))

    original = served("notes") | served("prompts")
    current = served("candidate")
    gain, loss = current - original, original - current
    wrong = misleading("candidate")
    limit = min(misleading("notes"), misleading("prompts"))
    adopt = len(gain) >= 3 and len(loss) <= 1 and wrong <= limit
    return sorted(gain), sorted(loss), wrong, limit, adopt


def tsv(table):
    return "".join("\t".join(map(str, row)) + "\n" for row in table)


if __name__ == "__main__":
    data, marks = read_trials(), reviews()
    print(tsv(score(data, marks)[0]))
    print("Readers", dict(sorted(Counter(marks.values()).items())))
    print("Added, lost, off target, limit, adopt", decision(data, marks))
