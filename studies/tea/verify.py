"""Independent counts from subset capacity and a trie of public ticket histories."""

from collections import Counter
from itertools import product
import json
from pathlib import Path
import sys

# Bit 0, 1 and 2 are stock bins. The six requests are nonempty proper subsets.
BINS = (1, 2, 4)
VIEWS = ("Now", "Next", "Singles", "Next + singles", "Ledger", "Full")
CASES = (
    ("Counter", 4, (2, 1, 1)),
    ("Afternoon", 5, (2, 2, 1)),
    ("Evening", 6, (2, 2, 2)),
    ("Spare", 5, (2, 2, 2)),
)


def capacity(stock):
    return {
        mask: sum(n for bit, n in zip(BINS, stock) if mask & bit)
        for mask in range(1, 8)
    }


def covers(queue, limits):
    # All requests confined to a set of bins must fit those bins.
    return all(
        sum(not (t & ~mask) for t in queue) <= cap for mask, cap in limits.items()
    )


def largest(queue, initial):
    stock = list(initial)
    for t in queue:
        i = max((j for j in range(3) if t & (1 << j)), key=stock.__getitem__)
        if not stock[i]:
            return 0
        stock[i] -= 1
    return 1


def signals(sequence, mode):
    remaining = Counter(sequence)
    for i, t in enumerate(sequence):
        remaining[t] -= 1
        key = (t,)
        if mode in (1, 3):
            key += sequence[i + 1 : i + 2]
        if mode in (2, 3):
            key += tuple(remaining[b] for b in BINS)
        if mode == 4:
            key += tuple(remaining[b] for b in range(1, 7))
        if mode == 5:
            key += sequence[i + 1 :]
        yield key


def public_tree(queues, mode):
    root = {}
    for q in queues:
        node = root
        for screen in signals(q, mode):
            node = node.setdefault(screen, {})
        node[None] = node.get(None, 0) + 1
    return root


def best(node, stock):
    if None in node:
        return node[None]
    total = 0
    for key, child in node.items():
        possible = [0]
        for i, bit in enumerate(BINS):
            if stock[i] and bit & key[0]:
                stock[i] -= 1
                possible.append(best(child, stock))
                stock[i] += 1
        total += max(possible)
    return total


def verify(name, n, stock, stored=None):
    limits = capacity(stock)
    good = [q for q in product(range(1, 7), repeat=n) if covers(q, limits)]
    simple = sum(largest(q, stock) for q in good)
    result = {k: best(public_tree(good, i), list(stock)) for i, k in enumerate(VIEWS)}
    print(name, len(good), simple, *result.values())
    if stored:
        assert stored["id"] == name and stored["stock"] == list(stock)
        assert stored["all"] == 6**n and stored["n"] == n
        assert stored["feasible"] == len(good) and stored["greedy"] == simple
        assert stored["counts"] == result
        for k, pair in stored["witnesses"].items():
            assert len(pair) == 2 and pair[0]["action"] != pair[1]["action"]
            screens = set()
            for row in pair:
                q = tuple(sum(1 << "ABC".index(c) for c in s) for s in row["queue"])
                assert len(q) == n and covers(q, limits)
                screens.add(next(signals(q, VIEWS.index(k))))
                valid = []
                for i, b in enumerate(BINS):
                    s = list(stock)
                    s[i] -= 1
                    if s[i] >= 0 and b & q[0] and covers(q[1:], capacity(s)):
                        valid.append("ABC"[i])
                assert valid == [row["action"]]
            assert len(screens) == 1


if __name__ == "__main__":
    if "--counter" in sys.argv:
        verify(*CASES[0])
    else:
        data = json.loads(Path(__file__).with_name("results.json").read_bytes())
        assert len(data) == len(CASES)
        for case, stored in zip(CASES, data):
            verify(*case, stored)
