"""Recheck the two stages and independently reconstruct the tie distributions."""
from collections import Counter
from fractions import Fraction
import math
from pathlib import Path
import re

import check
import complete
import frame
from frame import HERE, load
import packets
import tally
import whole


def records(engine):
    roster = tally.observations(engine)
    root = {r['id']: r['path'] + '/' for r in roster}
    keys, kinds = complete.assignments(engine)
    assert Counter(kinds.values()) == {
        'G': dict(unread=70, repeat=18, challenge=7),
        'D': dict(unread=76, repeat=18, challenge=1)}[engine]
    folder = whole.folder(engine)
    old = HERE / tally.COLLECTION[engine]
    first = {r['key']: r['id'] for r in roster if r['key'] != '-'}
    files = load(folder / 'files.tsv')
    assert len(files) == {'G':493, 'D':201}[engine]
    lines = {}
    old_map = {(first[r['key']], r['source']): r for r in load(old / 'files.tsv')}
    left = {k: packets.LIMIT for k in root}
    for f in files:
        unit = f['id']
        assert f['key'] == keys.get(unit, '-')
        assert f['path'].startswith(root[unit]) and Path(f['path']).suffix.lower() in packets.EXT
        assert re.fullmatch('[0-9a-f]{64}', f['text_sha256'])
        token = (unit, f['source'])
        if token in old_map:
            before = old_map.pop(token)
            assert all(f[k] == before[k] for k in ('path', 'coverage', 'last'))
        length = int(f['chars'])
        assert f['coverage'] == ('part' if length > left[unit] else 'all')
        left[unit] = max(0, left[unit]-length)
        if f['key'] != '-':
            site = (f['key'], f['source'])
            assert site not in lines
            lines[site] = int(f['last'])
    assert not old_map

    second = load(folder / 'packets.tsv')
    assert len(second) == 95 and set(keys.values()) == {r['key'] for r in second}
    coverage = {}
    for r in second:
        key = r['key']
        assert key == keys[r['id']] and r['kind'] == kinds[r['id']]
        assert int(r['files']) == sum(p == key for p,_ in lines)
        assert int(r['bytes']) > 0 and re.fullmatch('[0-9a-f]{64}', r['sha256'])
        coverage[key] = 'PARTIAL' if any(f['key']==key and f['coverage'] != 'all' for f in files) else 'FULL'
        assert r['coverage'] == coverage[key]

    for who in packets.READERS:
        labels = load(folder / (who + '.tsv'))
        assert [r['key'] for r in labels] == complete.reshuffle(keys, who)
        for r in labels:
            assert len(r) == 6 and all(r.keys()) and all(r.values())
            assert r['vote'] in ('Y', 'N', 'U') and (r['vote'] == 'Y') == (r['check'] != '-')
            key = r['key']
            if r['vote'] == 'N':
                assert coverage[key] == 'FULL'
            if r['sites'] == '-':
                assert r['vote'] == 'N' and not any(p == key for p, _ in lines)
            else:
                for location in r['sites'].split(','):
                    m = re.fullmatch(r'(S[0-9]+):([0-9]+)(?:-([0-9]+))?', location)
                    assert m and 0 < int(m[2]) <= int(m[3] or m[2]) <= lines[key, m[1]], (r, who)

    joined = whole.merge(engine)
    for before, after in zip(roster, joined):
        assert before['id'] == after['id']
        if before['state'] == '-':
            assert after['final'] == {'YY': 'Y', 'NN': 'N'}.get(after['votes'], 'U')
        else:
            assert before['state'] == after['final']
    return joined


def budgets(rows):
    for result in whole.budgets(rows):
        # Count valid subsets by successes removed from a population of fixed size K.
        n, y, u, k = [result[f] for f in ('tied', 'tied_y', 'tied_u', 'seats')]
        for count, prefix in [(y,''), (u,'u_')]:
            fixed = result['above_u' if prefix else 'above_y']
            ways = {fixed+i: math.comb(k, i)*math.comb(n-k, count-i)
                    for i in range(k+1) if 0 <= count-i <= n-k}
            total = math.comb(n, count)
            assert sum(ways.values()) == total
            mean = Fraction(sum(i*v for i,v in ways.items()), total)
            assert result[prefix+'expected'] == tally.exact(mean)
            assert result[prefix+'lowest'] == min(ways)
            assert result[prefix+'highest'] == max(ways)
            if not prefix:
                for p in (5,95):
                    q = result[f'p{p:02d}']
                    before = sum(v for i,v in ways.items() if i < q)
                    assert before*100 < p*total <= (before+ways[q])*100
                if result['method'] != 'uniform':
                    assert result['fixed'] in ways and result['reversed'] in ways


def groups(rows):
    members, coverage = whole.shared(rows)
    assert {r['id'] for r in members} == {r['id'] for r in rows if r['final']=='Y'}
    def sources(r):
        return {token.partition('=')[2] for token in r['shared_text'].split(',') if token != '-'}
    for r in members:
        group = {r['id']}
        while True:
            scripts = set().union(*(sources(t) for t in members if t['id'] in group))
            extended = group | {t['id'] for t in members if scripts & sources(t)}
            if extended == group:
                break
            group = extended
        assert len(group) == r['members'] and min(group) == r['component']
    c = whole.catalogue(rows)
    assert c['missed'] == coverage[-1]['missed']
    assert c['inside'] == coverage[-1]['leads']
    assert c['missed']+c['inside'] == len(members)
    assert int(float(c['logical_low'])) <= c['missed'] <= int(float(c['logical_high']))


def main():
    check.main()
    for engine in tally.COLLECTION:
        rows = records(engine)
        budgets(rows)
        groups(rows)
    whole.main()
    import poster
    poster.verify()


if __name__ == '__main__':
    main()
