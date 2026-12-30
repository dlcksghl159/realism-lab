"""Read-only verification. Run python -B -S studies/landing-order/check.py."""
from fractions import Fraction as F
from pathlib import Path
from xml.etree import ElementTree

from courier import INK
from figure import picture
from order import DECK, PICTURE, POSES, RAIL, fit, measure, score, sight
from walk import HIGH, LOW, SPEEDS, STAIR, advance, counts, gate, replay

ROOT = Path(__file__).resolve().parent


def table(header, rows):
    return '\t'.join(header.split()) + '\n' + ''.join(
        '\t'.join(str(x) for x in values) + '\n' for values in rows)


def entrances():
    plans = [
        ('base', 'overlap', {}), ('base', 'band', {}), ('base', 'crossing', {}),
        ('base', 'wide', {'angle': F(3, 2)}),
        ('turn_in', 'crossing', {'diagonal': True}),
        ('turn_in', 'wide', {'angle': F(3, 2), 'diagonal': True}),
        ('solid_post', 'crossing', {'post': True}), ('solid_post', 'inset', {'post': True}),
    ]
    rows = []
    for name, method, options in plans:
        policy = 'crossing' if method == 'wide' else method
        rows.append([name, method, *counts(policy, **options)])
    assert rows[2][2:] == [864, 384, 0, 0, 54]
    assert rows[6][-2] == 96 and rows[7][-2] == 0
    return table('brief rule attempts intended missed unwanted outside_at_end', rows)


def motion():
    reached = set()
    steps = 0
    for lane in (F(-1, 2), F(0), F(1, 2)):
        for step in (*SPEEDS, 4):
            events = []
            for s, v, support, z, labels in replay(step, lane):
                assert support == (LOW if s <= 0 else HIGH if s >= 3 else STAIR)
                assert v == lane and z == sum(s > F(i, 2) for i in range(6)) * F(1, 4)
                events.extend(labels)
                if support == HIGH and step == F(1, 16):
                    reached.add((s * 128, v * 128))
                steps += 1
            assert events == ['enter-lower', 'leave-lower', 'enter-lower',
                              'leave-upper', 'enter-upper', 'leave-lower']
    assert set(POSES) <= reached and steps == 1032
    # One update containing a hidden reversal. An endpoint-only query sees no change.
    start = (F(-1, 8), 0, LOW)
    assert advance(start, 0) == (start, [])
    halfway, a = advance(start, F(1, 4))
    end, b = advance(halfway, F(-1, 4))
    assert end == start and a + b == ['enter-lower', 'leave-lower']
    assert gate(LOW, LOW, (-1, 0), (0, 0)) is None
    assert gate(LOW, LOW, (0, 0), (1, 0)) == 0
    assert gate(HIGH, LOW, (4, 0), (2, 0)) is None
    clipped = (LOW, LOW, (F(-1, 16), F(7, 8)), (F(3, 16), F(3, 4)))
    assert gate(*clipped, policy='band') == F(3, 4) and gate(*clipped) is None


def orders():
    rows, poses = [], []
    base = measure(False)
    bias = fit(base)
    for scene, frames in [('deck', base), ('curb', measure(True))]:
        assert len(frames) == 51
        assert fit(frames) == bias == 24
        assert score(frames, 'free')[-1] == sum(min(p.behind, p.front) for p in frames)
        assert score(frames, 'split')[-1] == 0
        for p in frames:
            poses.append([scene, p.s / 128, p.v / 128, p.cut, p.shoes, p.behind,
                          p.lost, p.front, p.props[0], p.props[1]])
        for action in (0, bias, 'last', 'free', 'props', 'split'):
            rows.append([scene, action, *score(frames, action)])
    example = next(p for p in base if (p.s, p.v) == PICTURE)
    assert (example.shoes, example.lost, example.behind, example.front) == (54, 54, 370, 109)
    assert {(16, 37), (12, 27)} <= {(x, y) for x, y, _ in INK}
    assert sight(*PICTURE, 16, 37, [DECK, *RAIL])
    assert not sight(*PICTURE, 12, 27, [DECK, *RAIL])
    assert len(INK) == 583 and sum(p.shoes for p in base) == 2379
    assert sum(p.behind > 0 and p.front > 0 for p in base) == 41
    order_table = table('scene rule bad_poses hidden exposed lost_shoe wrong', rows)
    pose_table = table('scene s v cut_px visible_shoe first_hidden first_lost_shoe '
                       'last_exposed props_hidden props_exposed', poses)
    return order_table, pose_table


def outputs():
    motion()
    order_table, pose_table = orders()
    svg = picture()
    ElementTree.fromstring(svg)
    return {'entrances.tsv': entrances(), 'orders.tsv': order_table, 'poses.tsv': pose_table,
            'landing.svg': svg}


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with Python assertions enabled.')
    for name, text in outputs().items():
        assert (ROOT / name).read_text(encoding='utf8') == text, name
    print('Verified 864 approaches under eight conditions, 12 trips, 102 poses and the drawing.')
