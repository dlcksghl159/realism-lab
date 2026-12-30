"""Verify the saved camera study with the Python standard library and no Node process."""
from fractions import Fraction
from math import floor
import sys
from xml.etree import ElementTree

from model import DATA, LATER, ROOT, RULES, run, summary
from figure import timeline


def spacing():
    """Exact forward perspective depth mapping, D24 UNORM, positive eye distance."""
    top, far = 2**24 - 1, 1000
    rows = ['near_cm\tfar_m\taxial_m\tlower_code\tlower_m\tupper_m\tstep_mm']
    for cm in (20, 10, 5):
        n = Fraction(cm, 100)

        def code(z):
            return top * far * (z - n) / (z * (far - n))

        def inverse(k):
            return n * far * top / ((top - k) * far + k * n)

        assert code(n) == 0 and code(far) == top
        for z in (10, 100, 500):
            k = floor(code(z))
            lo, hi = inverse(k), inverse(k + 1)
            assert lo <= z < hi and code(lo) == k and code(hi) == k + 1
            rows.append(f'{cm}\t{far}\t{z}\t{k}\t{float(lo):.9f}\t{float(hi):.9f}'
                        f'\t{float(1000 * (hi - lo)):.9f}')
    return '\n'.join(rows) + '\n'


def check():
    if not __debug__:
        raise RuntimeError('Run with Python assertions enabled.')
    assert sys.argv[1:] in ([], ['--draw'])
    signals = {}
    count = 0
    header = 'route rule samples rejected changes in_m out_m at10_s at5_s stops_m trace_sha256'
    for name, rules in [('results.tsv', RULES), ('return.tsv', LATER)]:
        rows = (ROOT / name).read_text(encoding='utf8').splitlines()
        assert rows[0].split() == header.split()
        actual = []
        for case in DATA['cases']:
            if case.get('later') and rules == RULES:
                continue
            for rule in rules:
                samples = run(case, rule)
                signals[case['id'], rule] = samples
                actual.append('\t'.join(summary(case, rule, samples)))
                count += len(samples)
        assert len(rows) == len(actual) + 1
        for expected, found in zip(rows[1:], actual):
            assert expected == found, (expected, found)
    assert len(signals) == 87 and count == 79047
    assert all(sum(s.arm is None for s in signals['low', r]) == 124 for r in RULES + LATER)
    assert all(abs(signals['stops', r][900].arm - 2.12) < 1e-6 for r in LATER)
    assert signals['stops', 'full'][900].arm > 3.999
    rush = signals['rush', 'ease2']
    assert rush[88].arm - rush[89].arm > 2 / 60
    roof = signals['roof', 'retry']
    assert (roof[543].near, roof[544].near, roof[544].arm) == (.1, .2, .2)
    assert abs(roof[543].arm - roof[544].arm - 3.8) < 1e-9
    ElementTree.parse(ROOT / 'clearance.svg')
    chart = timeline(signals)
    ElementTree.fromstring(chart)
    for name, text in [('depth.tsv', spacing()), ('reversal.svg', chart)]:
        if sys.argv[1:] == ['--draw']:
            (ROOT / name).write_text(text, encoding='utf8', newline='\n')
        assert (ROOT / name).read_text(encoding='utf8') == text, name
    print(f'Checked {len(signals)} replays, {count:,} samples, nine depth intervals and the figure.')


if __name__ == '__main__':
    check()
