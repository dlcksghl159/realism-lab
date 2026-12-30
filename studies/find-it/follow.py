"""Exploratory re-review with two new readers. No changes to the original tallies."""

import argparse
from collections import Counter
from check import HERE, load, packet, rows

PACKETS = {
    'jade': 'faaa09f1f123b0b6a4c063967bcd5c9fc6448ca4b7425f01b642014226df56d7',
    'cedar': '1ded3a0a91a9616eb635857d314a9aa411460259ef0f86137c12e9c878183842',
}
WIDE = ['wide1', 'wide2', 'wide3']
SEARCHERS = ['slate', 'chalk']


def second():
    questions, initial, rankings, _, first = load()
    cases = {k: q for k, q in questions.items() if q['url']}
    old = {k: ''.join(c[k] for c in first.values()) for k in initial}
    items = {r['candidate']: r for r in rows('second-items')}
    assert len(rows('second-items')) == len(items) == 71
    assert list(items) == [f'M{i:03}' for i in range(1, 72)]
    assert len({(r['question'], r['title'], r['text']) for r in items.values()}) == 71
    reviews = []
    for name in PACKETS:
        order = packet(name, cases, items, PACKETS)
        marks = rows(name)
        assert [m['candidate'] for m in marks] == order
        assert all(m['grade'] in ('D', 'P', 'O') and m['reason'].strip() for m in marks)
        reviews.append({m['candidate']: m['grade'] for m in marks})
    pair = {k: ''.join(v[k] for v in reviews) for k in items}
    saved = {r['candidate']: r for r in rows('lists') if r['method'] == 'wide' and r['question'] in cases}
    selected = {}
    for name in SEARCHERS:
        picks = rows(name)
        assert [p['id'] for p in picks] == list(cases)
        for p in picks:
            assert p['reason'].strip()
            selected[p['id'], name] = p['key']
    links = rows('second-choices')
    choices = {(r['question'], r['source']): r for r in links}
    assert len(links) == len(choices) == 90
    assert {r['candidate'] for r in links} == items.keys()
    summary = [['question', 'previous', *WIDE, *SEARCHERS, 'same_key', 'new_direct']]
    changed = Counter()
    for q in cases:
        labels = {}
        for name in WIDE + SEARCHERS:
            row = choices[q, name]
            k = labels[name] = row['candidate']
            assert q == items[k]['question']
            ref = row['original']
            if name in SEARCHERS:
                assert row['key'] == selected[q, name] and ref == '-'
                continue
            assert ref == rankings[q, 'wide'][WIDE.index(name)]
            assert saved[ref]['key'] == row['key']
            assert all(items[k][c] == initial[ref][c] for c in ['question', 'title', 'text'])
            changed[old[ref], pair[k]] += 1
        result = [pair[k] for k in labels.values()]
        prior = old[rankings[q, 'wide'][0]]
        extra = 'DD' in result[3:] and 'DD' not in result[:3]
        overlap = selected[q, 'slate'] == selected[q, 'chalk']
        summary.append([q, prior, *result, int(overlap), int(extra)])
    assert sum(changed.values()) == 54
    again = [['water_clay', 'jade_cedar', 'repeated_items']]
    again.extend([a, b, n] for (a, b), n in sorted(changed.items()))
    return {'second-results': summary, 'repeats': again}


def check(write=False):
    tables = second()
    for name, entries in tables.items():
        assert len({len(row) for row in entries}) == 1
        text = ''.join('\t'.join(map(str, r))+'\n' for r in entries)
        path = HERE / f'{name}.tsv'
        if write:
            with path.open('x', encoding='utf8', newline='') as out:
                out.write(text)
        assert path.read_text('utf8') == text
    keys, *votes = tables['second-results']
    for i, key in enumerate(keys[1:7], 1):
        print(key, dict(sorted(Counter(r[i] for r in votes).items())))
    print('Additional jointly direct results among the two selections', sum(v[-1] for v in votes))
    print('Checked 54 repeats, 17 more suggestions and 142 new ratings.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true', help='Exclusively create new exploratory tables')
    check(parser.parse_args().write)
