"""Post hoc denominator check. Keep the original masks, including raster disagreements."""


def results(records, sample):
    shots = {(r["flight"], r["word"], r["camera"]): int(r["mark"]) for r in records("shots")}
    data = []
    for prior, r in zip(records("masks"), records("borders"), strict=True):
        assert list(prior.values())[:5] == list(r.values())[:5]
        f, w, c, i, t = list(r.values())[:5]
        a, b = map(int, [r["whole"], r["middle"]])
        u, p, x, y = map(int, list(prior.values())[5:])
        inside = sample(int(f), w, c, shots[f, w, c])[-1][int(i)]
        cat = "mark" if t == "1" else "other" if inside else "outside"
        assert a >= b >= 0 and a > 0
        data.append((cat, (int(f), w, c, int(i)), a, b, u, p, x, y))
    assert len(data) == 384
    return data


def verify(records, sample):
    data = results(records, sample)
    shift = [abs(b - u) for _, _, _, b, u, *_ in data]
    assert sum(d > 0 for d in shift) == 7 and max(shift) == 1
    assert sum(b < a and b > 0 for _, _, a, b, *_ in data) == 10
    assert sum(b == 0 for _, _, _, b, *_ in data) == 156
    assert sum(a < u for _, _, a, b, u, *_ in data) == 5
    expected = {
        "mark": (96, 96, 0, 8, 8, 0, 0),
        "other": (132, 132, 10, 13, 14, 0, 0),
        "outside": (156, 0, 0, 0, 156, 0, 156),
    }
    changes = []
    margins = [[], []]
    for label in expected:
        rows = [r for r in data if r[0] == label]
        counts = [len(rows), sum(r[4] > 0 for r in rows), sum(0 < r[3] < r[2] for r in rows)]
        for j in [6, 7]:
            counts.extend(
                [
                    sum(0 < r[4] and 2 * r[j] < r[4] for r in rows),
                    sum(2 * r[j] < r[2] for r in rows),
                ]
            )
            for r in rows:
                if r[4] == 0:
                    continue
                if (2 * r[j] < r[4]) != (2 * r[j] < r[2]):
                    changes.append((r, j))
                for k, (divisor, band) in enumerate([(r[4], 15), (r[2], 22)]):
                    if abs(2 * r[j] - divisor) <= band:
                        margins[k].append((j, r[1]))
        print(label, *counts)
        assert tuple(counts) == expected[label]
    assert changes == [(("other", (0, "1100", "blend", 0), 3753, 3683, 3683, 3683, 1853, 3683), 6)]
    assert len(margins[0]) == 8 and margins[0] == margins[1]
    assert all(j == 6 and f == 0 and i == 0 for j, (f, _, _, i) in margins[0])
    print("One label change. Eight borderline records under each conservative allowance.")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O")
    from check import records, sample

    verify(records, sample)
