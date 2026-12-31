"""Offline cross-checks from the saved counts. Run score.mjs to rerender."""
from __future__ import annotations

from csv import DictReader
from fractions import Fraction
from itertools import product
from pathlib import Path
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
VIEWS = ('Flat', 'Depth')
HISTORY = ('straight', '20', '65')
SPANS = ('40', '120')
MARKS = ('Two', 'Five', 'Solid', 'Reset', 'Cut')
CLOCKS = ('Fit', 'Rim', 'Ink')
SIZES = ('320', '640')


def table(folder, name, length):
    with (folder / (name + '.tsv')).open(encoding='utf-8', newline='') as src:
        data = list(DictReader(src, delimiter='\t'))
    out = {}
    for row in data:
        assert all(row.keys()) and all(row.values())
        k = tuple(list(row.values())[:length])
        assert k not in out
        out[k] = row
    return out


def compare(a, b, tol=0.000501):
    assert abs(float(a)-float(b)) < tol, (a, b)


def check(folder, schedules, per_schedule):
    counts = table(folder, 'totals', 5)
    pairs = table(folder, 'pairs', 6)
    rates = table(folder, 'rates', 5)
    edges = table(folder, 'edges', 4)
    decisions = table(folder, 'reasons', 4)
    n = per_schedule * len(SIZES) * len(schedules)
    assert len(counts) == 12 * 6 * 3
    assert len(rates) == 12 * len(SIZES) * len(schedules)
    assert len(edges) == 72 and len(decisions) == 60 and len(pairs) == 168
    margins = []
    for group in product(VIEWS, HISTORY, SPANS):
        view, history, span = group
        split = [rates[group + (w, h)] for w, h in product(SIZES, schedules)]
        assert all(int(r['n']) == per_schedule for r in split)

        def get(style, clock='Ink'):
            return counts[group + (style, clock)]

        for style, clock in product(('Bare', *MARKS), CLOCKS):
            row = get(style, clock)
            assert int(row['n']) == n
            finite = n - int(row['abstain'])
            assert 0 <= int(row['hit15']) <= int(row['hit25']) <= int(row['hit40']) <= finite <= n
            if finite:
                assert float(row['mae_ms']) + .001 >= abs(float(row['bias_ms']))
            else:
                assert row['mae_ms'] == row['bias_ms'] == row['sd_ms'] == '-'
            if clock != 'Fit':
                # An unbounded interval can cover truth without giving a finite press.
                assert 0 <= int(row['contains']) <= n
                if history == 'straight':
                    assert int(row['contains']) == n
                prev = 0
                for window in ('15', '25', '40'):
                    total = int(row['narrow' + window])
                    assert prev <= total <= finite
                    assert 0 <= int(row['wrong' + window]) <= min(total, finite-int(row['hit'+window]))
                    prev = total
            if style in ('Two', 'Solid'):
                other = get('Five', clock)
                assert all(row[k] == other[k] for k in row if k != 'style')
            if (style == 'Bare') != (clock == 'Ink'):
                title = style + clock if style == 'Bare' else style
                assert sum(int(r[title]) for r in split) == int(row['hit25'])
                assert sum(int(r[title+'_abstain']) for r in split) == n-finite
        for style in MARKS:
            used = decisions[group + (style,)]
            assert sum(int(used[k]) for k in ('none','short','ahead','conflict','used')) == n
            assert int(used['used_outside']) <= int(used['used'])
            assert int(used['used_wrong25']) <= int(used['used'])
            a = get(style)
            for base, method in [('Bare', 'Fit'), ('Bare', 'Rim'), ('Five', 'Ink')]:
                if base == style:
                    continue
                b = get(base, method)
                pair = pairs[group + (style, base, method)]
                assert int(pair['n']) == n
                gain, loss = int(pair['gain25']), int(pair['loss25'])
                assert 0 <= gain <= min(int(a['hit25']), n-int(b['hit25']))
                assert 0 <= loss <= min(int(b['hit25']), n-int(a['hit25']))
                assert int(a['hit25'])-gain == int(b['hit25'])-loss
                for size in ('15', '25', '40'):
                    delta = int(a['hit'+size])-int(b['hit'+size])
                    compare(pair['delta'+size+'_pp'], Fraction(100*delta, n))
                xa, xb = int(a['abstain']), int(b['abstain'])
                both = int(pair['both'])
                assert max(0,n-xa-xb) <= both <= n-max(xa,xb)
                if both == n:
                    compare(pair['both25_pp'], pair['delta25_pp'])
                if style == 'Five' and (history == 'straight' or method == 'Rim'):
                    budget = 5 if (history,span) == ('straight','40') else -2
                    delta = Fraction(100*(gain-loss), n)
                    margins.append((group, method, delta, budget))
    for key in product(VIEWS, HISTORY, SIZES, ('Bare', *MARKS)):
        e = edges[key]
        assert int(e['poses']) == 2*int(e['pairs'])
        assert int(e['same']) == (int(e['pairs']) if key[-1]=='Bare' else 0)
        assert int(e['max_lost_px']) == 0 or key[-1]=='Cut'
        if key[-1] == 'Reset':
            assert int(e['max_ahead_px']) == 0
    return margins


def main():
    margins = check(HERE, ('30', '60', '120', 'uneven'), 32)
    assert len(margins) == 16
    assert all(delta >= required for _, _, delta, required in margins)
    for name in ('marks', 'glimpse', 'twins'):
        svg = ElementTree.parse(HERE / (name + '.svg')).getroot()
        assert svg.tag.endswith('}svg') and svg.find('{*}title') is not None
    straight = Fraction(5, 2) / 10
    turn = Fraction(5, 2) / Fraction(200, 13)
    assert straight-turn == Fraction(875, 10000) > 2*Fraction(40, 1000)
    print('Five tables, three original drawings and 16 first-run margins verified.')


if __name__ == '__main__':
    main()
