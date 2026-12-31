"""Reproduce selections, reader joins, counts and finite-population bands offline."""
from collections import Counter
from math import comb
from itertools import combinations
import re
from fractions import Fraction as F

import frame
from frame import HERE, load
import packets
import tally


def decisions(engine):
    folder = HERE / tally.COLLECTION[engine]
    rows = load(HERE / (engine + '.tsv'))
    assert len(rows) == len({r['path'] for r in rows}) == frame.PINS[engine][-1]
    first = [dict(id=engine + f'{i:03}', path=d)
             for i, d in enumerate(sorted(r['path'] for r in rows), 1)]
    assert frame.table(frame.select(first)) == (HERE / (engine + '.tsv')).read_text(encoding='utf8')
    keys = packets.keymap(rows)
    root = {k: r['path'] + '/' for r in rows for k in [keys.get(r['id'])] if k}
    meta = load(folder / 'packets.tsv')
    sizes = {}
    for r in load(folder / 'files.tsv'):
        key, token = r['key'], r['source']
        assert r['path'].startswith(root[key])
        assert (key, token) not in sizes
        assert re.fullmatch('S[0-9]{2,}', token)
        sizes[key, token] = int(r['last'])
    assert len(sizes) == {'G': 198, 'D': 99}[engine]
    assert [r['key'] for r in meta] == sorted(keys.values())
    for r in meta:
        assert int(r['files']) == sum(k == r['key'] for k, _ in sizes)
        assert re.fullmatch('[0-9a-f]{64}', r['sha256']) and int(r['bytes']) > 0
    assert sum(r['coverage'] != 'FULL' for r in meta) == (engine == 'G')
    for reader in packets.READERS:
        labels = load(folder / (reader + '.tsv'))
        assert [r['key'] for r in labels] == packets.order(keys, reader)
        for row in labels:
            key = row['key']
            assert row['vote'] in ('Y', 'N', 'U') and all(row.values())
            assert (row['check'] != '-') == (row['vote'] == 'Y')
            if row['sites'] == '-':
                assert not any(k == key for k, _ in sizes)
                assert row['vote'] == 'N'
                continue
            for site in row['sites'].split(','):
                m = re.fullmatch(r'(S[0-9]+):([0-9]+)(?:-([0-9]+))?', site)
                assert m and 1 <= int(m[2]) <= int(m[3] or m[2]) <= sizes[key, m[1]], row

    joined = tally.observations(engine)
    votes = Counter(r['pair'] for r in joined if r['key'] != '-')
    expected = {'G': dict(YY=31, NN=26, YN=8, NY=1, UN=1, UU=3),
                'D': dict(YY=34, NN=36, NY=1)}[engine]
    assert votes == expected
    assert tally.DIFFERENT[engine] <= {r['key'] for r in joined if r['pair'] == 'YY'}
    assert [r['id'] for r in tally.audit(joined)] == {
        'G': ['G103', 'G108'], 'D': ['D107', 'D104']}[engine]
    for rev in [False, True]:
        sets = tally.route_lists(joined, rev)
        scores, pairs = tally.score(joined, rev)
        if not rev:
            assert [r['leads'] for r in scores] == {'G': [7, 5, 6], 'D': [7, 8, 7]}[engine]
            assert all(r['unread'] == 0 for r in scores)
        for pair in pairs:
            a, b = [sets[pair[x]] for x in 'ab']
            def bound(favor):
                def credit(r):
                    if r['state'] in ('Y', 'N'):
                        return int(r['state'] == 'Y')
                    return int(r['id'] in favor)
                return sum(credit(r) * ((r['id'] in a) - (r['id'] in b)) for r in joined)
            assert (bound(b), bound(a)) == (pair['low'], pair['high'])
    stats, totals = tally.summary(joined)
    outside = {r['group']: r for r in stats if r['group'] in tally.REST}
    assert len(stats) == 9 and sum(r['read'] for r in stats) == len(keys)
    assert [(outside[g]['yes'], outside[g]['read']) for g in tally.REST] == [(11, 24), (7, 12)]
    estimate = sum(F(r['estimated']) for r in outside.values())
    assert estimate == {'G': F(166, 3), 'D': F(643, 12)}[engine]
    assert [int(float(totals[1][k])) for k in ('missed_min', 'missed_max')] == (
        [31, 90] if engine == 'G' else [32, 79])
    print(engine, len(rows), 'projects,', len(keys), 'paired readings,', len(sizes), 'scripts')


def coverage():
    # Enumerate every draw on small shelves and count failures directly.
    for N in range(1, 12):
        for n in range(1, N + 1):
            limits = [tally.interval(N, n, got, 0, 2) for got in range(n + 1)]
            for gold in range(N + 1):
                missed = 0
                for draw in combinations(range(N), n):
                    lo, hi = limits[sum(k < gold for k in draw)]
                    missed += not lo <= gold <= hi
                assert missed * 40 <= comb(N, n)
            for y, (lo, _) in enumerate(limits):
                for u in range(n - y + 1):
                    assert tally.interval(N, n, y, u, 2) == (lo, limits[y + u][1])
    # Also check all possible true counts for the four larger audited groups.
    for N, n in ((52, 24), (54, 12), (94, 24), (18, 12)):
        limits = [tally.interval(N, n, y, 0, 2) for y in range(n + 1)]
        for gold in range(N + 1):
            # Alternate form: distribute all gold entries across a fixed draw.
            bad = sum(comb(n, x) * comb(N - n, gold - x)
                      for x, (lo, hi) in enumerate(limits) if 0 <= gold-x <= N-n and not lo <= gold <= hi)
            assert 40 * bad <= comb(N, gold)


def main():
    for engine in tally.COLLECTION:
        decisions(engine)
    coverage()
    sheets = tally.results()
    for name, rows in sheets.items():
        assert (HERE / (name + '.tsv')).read_text(encoding='utf8') == frame.table(rows), name
    assert not any(all(p['low'] >= 2 for p in sheets['pairs']
                       if p['a'] == a and p['order'] == 'fixed') for a in tally.ROUTES)
    print('All six tables, shared-project bounds and tail coverage reproduced.')


if __name__ == '__main__':
    main()
