"""Open the rest, keep first labels and count uncertainty in the search itself."""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
from fractions import Fraction as F
from math import comb

import complete
import frame
import packets
import tally

HERE, load, fmt = frame.HERE, frame.load, tally.exact


def folder(engine):
    return HERE / ('all-' + tally.COLLECTION[engine])


def merge(engine):
    second, kinds = complete.assignments(engine)
    marks = [{r['key']: r['vote'] for r in load(folder(engine) / (w + '.tsv'))}
             for w in packets.READERS]
    assert all(set(m) == set(second.values()) for m in marks)
    rows = tally.observations(engine)
    for r in rows:
        name = r['id']
        key = second.get(name, '-')
        kind = kinds.get(name, '-')
        votes = ''.join(m[key] for m in marks) if key != '-' else '--'
        state = {'YY': 'Y', 'NN': 'N', '--': '-'}.get(votes, 'U')
        earlier = r['state']
        assert (earlier == '-') == (kind == 'unread')
        r.update(second=key, sample=kind, votes=votes, new=state,
                 final=state if earlier == '-' else earlier)
        assert r['final'] in ('Y', 'N', 'U')
    return rows


def label_counts(rows):
    counts = Counter(r['final'] for r in rows)
    return counts['Y'], counts['N'], counts['U']


def catalogue(rows):
    name = rows[0]['engine']
    old = {t['meaning']: t for t in load(HERE / 'totals.tsv') if t['engine'] == name}
    groups = [r for r in rows if r['group'] in tally.REST]
    picked = [r for r in rows if r['group'] not in tally.REST]
    a, b, c = label_counts(picked)
    d, e, f = label_counts(groups)
    estimate = sum(F(r['estimated']) for r in load(HERE / 'strata.tsv')
                   if r['engine'] == name and r['group'] in tally.REST)
    visible = old['weighted']
    return dict(engine=name, selected=len(picked), inside=a, inside_no=b, inside_u=c,
                outside=len(groups), missed=d, outside_no=e, outside_u=f,
                estimate=visible['missed_min'], error=fmt(estimate-d),
                sampling_low=old['sampling']['missed_min'], sampling_high=old['sampling']['missed_max'],
                logical_low=old['logical']['missed_min'], logical_high=old['logical']['missed_max'],
                estimated_pct=visible['fraction_min_pct'], observed_pct=tally.share(d, a),
                low_pct=tally.share(d, a+c), high_pct=tally.share(d+f, a),
                unopened_pct=tally.share(len(groups), len(picked)))


def frequency(rows):
    """Separate readers changing a vote from the resulting panel changing a label."""
    for kind in ('unread', 'repeat', 'challenge'):
        sub = [r for r in rows if r['sample'] == kind]
        pairs = Counter(r['votes'] for r in sub)
        transition = Counter(r['state'] + r['new'] for r in sub if kind != 'unread')
        out = dict(engine=rows[0]['engine'], sample=kind, count=len(sub),
                   changed=sum(v for k, v in transition.items() if k[0] != k[1]) if transition else '-')
        for x in 'YNU':
            for y in 'YNU':
                out['votes_' + x + y] = pairs[x+y]
                out['panels_' + x + y] = transition[x+y] if transition else '-'
        yield out


def quantiles(inside, n, yes, seats):
    """The middle 90 percent under uniform sampling among tied items."""
    total = comb(n, seats)
    values = []
    numerator = 0
    for i in range(seats + 1):
        numerator += comb(yes, i) * comb(n-yes, seats-i)
        for index, rank in enumerate((1, 19)):
            if 20*numerator >= rank*total and len(values) == index:
                values.append(inside+i)
    assert numerator == total and len(values) == 2
    return values


def budgets(rows):
    chosen, reverse = (tally.route_lists(rows, rev) for rev in (False, True))
    methods = [*tally.ROUTES, 'uniform']
    for method in methods:
        def score(r):
            return 0 if method == 'uniform' else int(r[method])

        cutoff = sorted(map(score, rows), reverse=True)[frame.K-1]
        higher = [r for r in rows if score(r) > cutoff]
        ties = [r for r in rows if score(r) == cutoff]
        n, seats = len(ties), frame.K-len(higher)
        a, _, c = label_counts(higher)
        y, _, u = label_counts(ties)

        def hits(pool):
            return label_counts(r for r in rows if r['id'] in pool.get(method, set()))

        def low(value):
            return max(0, seats-(n-value))

        def high(value):
            return min(value, seats)

        def mean(value):
            return F(seats*value, n)

        q5, q95 = quantiles(a, n, y, seats)
        fix = method != 'uniform'
        yield dict(engine=rows[0]['engine'], method=method, cutoff=cutoff, fixed=hits(chosen)[0] if fix else '-',
                   reversed=hits(reverse)[0] if fix else '-', fixed_u=hits(chosen)[2] if fix else '-',
                   above=len(higher), above_y=a, above_u=c, tied=n, tied_y=y, tied_u=u, seats=seats,
                   lowest=a+low(y), p05=q5, expected=fmt(a+mean(y)), p95=q95, highest=a+high(y),
                   u_lowest=c+low(u), u_expected=fmt(c+mean(u)), u_highest=c+high(u),
                   possible=a+c+high(y+u))


def shared(rows):
    engine = rows[0]['engine']
    main = HERE / tally.COLLECTION[engine]
    again = folder(engine)

    def sites(place):
        def reader(who):
            return {r['key']: {k.partition(':')[0] for k in r['sites'].split(',')}
                    for r in load(place / (who + '.tsv'))}
        a, b = (reader(w) for w in packets.READERS)
        return {k: a[k] & b[k] for k in a}

    first, second = sites(main), sites(again)
    citations = {r['id']: second[r['second']] if r['sample'] == 'unread' else first[r['key']]
                 for r in rows if r['final'] == 'Y'}
    sources = defaultdict(list)
    mentioned = defaultdict(list)
    for f in load(again / 'files.tsv'):
        name = f['id']
        if f['source'] not in citations.get(name, set()):
            continue
        if f['chars'] != '-' and int(f['chars']) >= 120:
            # text_sha256 describes the whole source, even for a partial packet.
            assert f['text_sha256'] != '-'
            key = f['text_sha256']
            sources[key].append(name)
            mentioned[name].append((key, f['source']))

    parent = {key: key for key in citations}

    def root(key):
        while parent[key] != key:
            key = parent[key]
        return key

    for ids in sources.values():
        for member in ids[1:]:
            a, b = root(ids[0]), root(member)
            parent[max(a,b)] = min(a,b)
    groups = {i: root(i) for i in parent}
    sizes = Counter(groups.values())
    roster = []
    for r in rows:
        name = r['id']
        if name not in groups:
            continue
        key = groups[name]
        proof = [s + '=' + h for h,s in mentioned[name] if len(set(sources[h])) > 1]
        roster.append(dict(engine=engine, component=key, members=sizes[key], id=name, path=r['path'],
                           group=r['group'], shared_text=','.join(proof) or '-'))
    ranks = tally.route_lists(rows)
    ranks['union'] = set.union(*ranks.values())
    coverage = []
    for route, chosen in ranks.items():
        ids = set(groups) & chosen
        unique = {groups[k] for k in ids}
        coverage.append(dict(engine=engine, budget=route, opened=len(chosen), leads=len(ids),
                             total_leads=len(groups), missed=len(groups)-len(ids),
                             groups=len(unique), total_groups=len(sizes), missed_groups=len(sizes)-len(unique)))
    return roster, coverage


def tables():
    out = {name: [] for name in ('all', 'counts', 'panels', 'ties', 'components', 'reach', 'coverage')}
    for engine in tally.COLLECTION:
        rows = merge(engine)
        out['all'].extend({k: r[k] for k in (
            'engine', 'id', 'path', 'group', 'key', 'pair', 'state', 'sample', 'second',
            'votes', 'new', 'final')} for r in rows)
        out['counts'].append(catalogue(rows))
        out['panels'].extend(frequency(rows))
        out['ties'].extend(budgets(rows))
        roster, coverage = shared(rows)
        out['components'].extend(roster)
        out['reach'].extend(coverage)
        for area in ('selected', 'outside', 'quiet'):
            def included(r):
                return r['group'] == area if area != 'selected' else r['group'] not in tally.REST
            group = [r for r in rows if included(r)]
            for when in ('sample', 'remaining', 'whole'):
                cases = [r for r in group if when == 'whole' or (r['sample'] == 'unread') == (when == 'remaining')]
                y,n,u = label_counts(cases)
                out['coverage'].append(dict(engine=engine, area=area, stage=when, count=len(cases),
                                            yes=y, no=n, unsure=u, yield_pct=tally.share(y,n+u)))
    return out


def main(write=False):
    for name, data in tables().items():
        path = HERE / (name + '.tsv')
        result = frame.table(data)
        if write:
            path.write_bytes(result.encode('utf-8'))
        assert result == path.read_text(encoding='utf-8')
        print(name, len(data))


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--write', action='store_true')
    main(ap.parse_args().write)
