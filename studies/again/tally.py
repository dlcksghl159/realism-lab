"""Score fixed directory shortlists and the independent audit outside them."""
from __future__ import annotations
from collections import Counter
from fractions import Fraction as F
from itertools import permutations
from math import comb
import argparse

import frame
import packets


COLLECTION = {'G': 'godot', 'D': 'defold'}
DIFFERENT = {'G': {'P025', 'P053', 'P057'}, 'D': set()}
REST = ('outside', 'quiet')
ROUTES = 'FBQ'


def interval(N, n, y, u, groups):
    """Invert two inclusive hypergeometric tails, allowing uncertain cases."""
    assert 0 <= y <= y + u <= n <= N
    if n == N:
        return y, y + u
    assert n and groups > 0
    total = comb(N, n)

    def compatible(success, obs, above):
        nums = range(obs, n + 1) if above else range(obs + 1)
        s = sum(comb(success, x) * comb(N - success, n - x) for x in nums)
        return 40 * groups * s >= total

    low = next(k for k in range(y, N - n + y + 1) if compatible(k, y, True))
    high = next(k for k in range(N - n + y + u, y + u - 1, -1)
                if compatible(k, y + u, False))
    return low, high


def observations(engine):
    roster = frame.load(frame.HERE / (engine + '.tsv'))
    folder = frame.HERE / COLLECTION[engine]
    ids = packets.keymap(roster)
    readers = [{r['key']: r for r in frame.load(folder / (p + '.tsv'))}
               for p in packets.READERS]
    assert set(readers[0]) == set(readers[1]) == set(ids.values())
    for row in roster:
        key = ids.get(row['id'], '-')
        pair = ''.join(r[key]['vote'] for r in readers) if key != '-' else '--'
        if key in DIFFERENT[engine]:
            assert pair == 'YY'
        state = {'YY': 'Y', 'NN': 'N', '--': '-'}.get(pair, 'U')
        row.update(engine=engine, key=key, pair=pair, state=state,
                   same=('different' if key in DIFFERENT[engine] else 'same') if state == 'Y' else '-')
    return roster


def route_lists(rows, reverse=False):
    members = {}
    for method in ROUTES:
        ties = sorted(rows, key=lambda r: frame.fingerprint('tie', r['id']), reverse=reverse)
        order = sorted(ties, key=lambda r: -int(r[method]))
        if not reverse:
            assert all(i == int(r['rank_' + method]) for i, r in enumerate(order, 1))
        members[method] = {r['id'] for r in order[:frame.K]}
    return members


def score(rows, reverse=False):
    engine = rows[0]['engine']
    policy = 'reverse' if reverse else 'fixed'
    members = route_lists(rows, reverse)
    lists, differences = [], []

    def count(ids):
        c = Counter(r['state'] for r in rows if r['id'] in ids)
        assert sum(c.values()) == len(ids)
        return c

    for method, chosen in members.items():
        c = count(chosen)
        end = min(int(r[method]) for r in rows if r['id'] in chosen)
        tied = {r['id'] for r in rows if int(r[method]) == end}
        picked = [r for r in rows if r['id'] in chosen]
        lists.append(dict(engine=engine, order=policy, method=method, leads=c['Y'],
                          same=sum(r['same'] == 'same' for r in picked),
                          no=c['N'], unresolved=c['U'], unread=c['-'],
                          cap=frame.K - c['N'], zero=sum(int(r[method]) == 0 for r in picked),
                          cutoff=end, take=len(tied & chosen), tied=len(tied)))
    for a, b in permutations(ROUTES, 2):
        same = members[a] & members[b]
        ac, bc = count(members[a] - same), count(members[b] - same)
        delta = ac['Y'] - bc['Y']
        differences.append(dict(engine=engine, order=policy, a=a, b=b, shared=len(same),
                                a_only=ac['Y'], b_only=bc['Y'],
                                low=delta - bc['U'] - bc['-'],
                                high=delta + ac['U'] + ac['-']))
    return lists, differences


def exact(z):
    return f'{float(z):.3f}'


def share(num, other):
    return exact(100 * num / (num + other)) if num + other > 0 else '-'


def summary(rows):
    engine = rows[0]['engine']
    groups = sorted(set(r['group'] for r in rows))
    incomplete = sum(any(r['state'] == '-' and r['group'] == s for r in rows) for s in groups)
    output = []
    for s in groups:
        sub = [r for r in rows if r['group'] == s]
        c = Counter(r['state'] for r in sub)
        N = len(sub)
        n = N - c['-']
        assert n and all(int(r['N']) == N and int(r['n']) == n for r in sub)
        weight = F(N, n)
        lo, hi = interval(N, n, c['Y'], c['U'], incomplete)
        w = c['Y'] * weight
        output.append(dict(engine=engine, group=s, size=N, read=n, weight=str(weight), yes=c['Y'],
                           no=c['N'], uncertain=c['U'], unopened=c['-'],
                           estimated=str(w), band_low=lo, band_high=hi,
                           observed_low=c['Y'], possible_high=N - c['N']))

    def tot(out, tag):
        return sum(F(r[tag]) for r in output if (r['group'] in REST) == out)

    totals = []
    for label, low, high in (('weighted', 'estimated', 'estimated'),
                             ('sampling', 'band_low', 'band_high'),
                             ('logical', 'observed_low', 'possible_high')):
        a, b = tot(False, low), tot(False, high)
        c, d = tot(True, low), tot(True, high)
        totals.append(dict(engine=engine, meaning=label, inside_min=exact(a), inside_max=exact(b),
                           missed_min=exact(c), missed_max=exact(d), all_min=exact(a+c),
                           all_max=exact(b+d), fraction_min_pct=share(c, b), fraction_max_pct=share(d, a)))
    return output, totals


def audit(rows):
    first = sorted(rows, key=lambda r: frame.fingerprint('audit', r['id']))
    options = [r for r in first if r['state'] == 'Y']
    lead = next((r for r in options if r['group'] in REST), options[0] if options else None)
    dispute = next((r for r in first if r['pair'] in {'NY', 'YN'}), None)
    return [r for r in (lead, dispute) if r]


def results():
    sheets = {s: [] for s in ('joined', 'lists', 'pairs', 'strata', 'totals', 'first')}
    for engine in COLLECTION:
        rows = observations(engine)
        for row in rows:
            sheets['joined'].append({k: row[k] for k in (
                'engine', 'id', 'key', 'path', 'group', 'pair', 'state', 'same')})
        for reverse in (False, True):
            lists, pairs = score(rows, reverse)
            sheets['lists'].extend(lists)
            sheets['pairs'].extend(pairs)
        strata, totals = summary(rows)
        sheets['strata'].extend(strata)
        sheets['totals'].extend(totals)
        sheets['first'].extend(audit(rows))
    return sheets


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--write', action='store_true')
    opts = p.parse_args()
    sheets = results()
    for title, rows in sheets.items():
        name = frame.HERE / (title + '.tsv')
        content = frame.table(rows)
        if opts.write:
            name.write_bytes(content.encode('utf8'))
        assert name.read_text(encoding='utf8') == content, name
        if title in ('lists', 'totals', 'first'):
            print(content)
    d = sheets['pairs']
    print('Preferred', [m for m in ROUTES if all(r['low'] >= 2 for r in d
                                                 if r['a'] == m and r['order'] == 'fixed')])


if __name__ == '__main__':
    main()
