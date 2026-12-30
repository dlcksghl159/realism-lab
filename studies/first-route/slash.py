"""Post-review diagnostic. Does removing only the separator change any destination?"""

import pool

if __name__ == "__main__":
    questions = pool.read(pool.HERE / "questions.tsv")
    cases = [dict(q, question=q["terms"].replace(" / ", " ")) for q in questions]
    pairs = pool.run(cases)
    deltas = []
    for row in cases:
        for method in pool.METHODS:
            a, b = [pairs[row["id"] + "/" + source]["result"][method] for source in pool.SOURCES]
            if a != b:
                deltas.append((row["id"], method, a, b))
    print(len(deltas), "of", len(cases) * len(pool.METHODS), "lists changed")
    if deltas:
        raise SystemExit(str(deltas))
