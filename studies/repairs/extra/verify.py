"""Recheck nominal inputs, classifications and charges using independent arithmetic."""
from collections import Counter
import csv
from decimal import Decimal, localcontext
from fractions import Fraction
from pathlib import Path

DIR = Path(__file__).resolve().parent
PROGRAMS = ['reference', 'R07', 'R13', 'R21', 'R30']


def rows(name):
    with (DIR / (name + '.tsv')).open(encoding='utf-8') as f:
        yield from csv.DictReader(f, delimiter='\t')


def verify_contacts():
    remaining = {
        (p, h, sign, k)
        for p in PROGRAMS for h in [8, 128, 2048] for sign in (-1, 0, 1)
        for k in (range(8, 51) if sign else [0])
    }
    summary = Counter()
    with localcontext() as ctx:
        ctx.prec = 90
        for r in rows('contact'):
            p, h = r['program'], int(r['halfSpan'])
            sign, k = int(r['sign']), int(r['exponent'])
            remaining.remove((p, h, sign, k))
            # The text is a shortest decimal for a binary64, not the exact ordinate.
            y = Fraction(float(r['y']))
            assert y == 5 + Fraction(sign, 2**k)
            d = 25 - y*y
            x = r['x']
            if x == '-':
                assert r['ms'] == '-'
                label = 'missing' if d >= 0 else 'ok'
            elif d < 0:
                label = 'extra'
            else:
                expected_x = -(Decimal(d.numerator) / Decimal(d.denominator)).sqrt()
                t = (expected_x + h) * 32 / (2*h) + 1
                label = 'ok'
                for given, expected in [(x, expected_x), (r['ms'], t)]:
                    error = abs(Decimal.from_float(float(given)) - expected)
                    if error > Decimal('0.0000002') * max(1, abs(expected)):
                        label = 'report'
            assert r['classification'] == label
            summary[p, label] += 1
            if k == 8 or sign == 0:
                assert label == 'ok'
    assert not remaining
    for p, counts in zip(PROGRAMS, [
        [234,18,0,9], [261,0,0,0], [226,22,0,13], [261,0,0,0], [220,25,0,16],
    ]):
        assert [summary[p, k] for k in ('ok','extra','missing','report')] == counts
    keys = {(p, j) for p in PROGRAMS for j in [0,1]}
    for r in rows('charges'):
        p = r['program']
        y = Fraction(float(r['height']))
        j = (y - 5)*2**50
        keys.remove((p,j))
        assert j in (0,1)
        # At both heights later entry positions lie in [95,100] and [195,200].
        # The first disc can only spend a charge at the lower height.
        expected = '1,2' if j == 0 else '2,3'
        agrees = r['ids'] == expected
        assert agrees == (j == 0 or p in ('R07','R21'))
        assert r['ids'] in ('1,2','2,3')
    assert not keys
    print('Exploratory brush sweep verified across 1,305 single and 10 three-flower traces.')


if __name__ == '__main__':
    verify_contacts()
