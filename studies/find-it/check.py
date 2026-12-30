"""Check the nine-edition lookup experiment from published data. Python 3.10+."""

import argparse
import csv
import json
from collections import Counter
from hashlib import sha256
from pathlib import Path

HERE = Path(__file__).resolve().parent
METHODS = ('before', 'plus', 'ranked', 'stable', 'wide', 'old-prompts', 'prompts')
COLLECTORS = (
    '24cdd5435b89c7971cd7a4b17bdf449043887f598d92335eb00464bb5145d36f',
    'da4103f57aca1fbfd9d20a40d6cb1a6a3c67b3165d859fe743365b00ae3d4567',
    '9d7410335a88f7b20368bdbabcbd2b54402e573a4b6090fb9d6471134cfc8b8c',
)
PACKETS = {'water': '8609dd1cfddf0ec49bca99eabeaeeffd837b6ec7585cb24e44edc3641ae4ceb9',
           'clay': '9e3fd708e03eacca112bbb30eeae5f59808f55514770e59d27621f4f534c7a0c'}


def rows(stem):
    with (HERE / (stem + '.tsv')).open('r', encoding='utf8', newline='') as f:
        return list(csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE))


def digest(text):
    return sha256(text.encode('utf8')).hexdigest()


def packet(name, questions, items, expected=PACKETS):
    order = sorted(items, key=lambda label: digest(name + '/' + label))
    names = 'candidate request observe control title text'.split()
    output = [names]
    for label in order:
        r = items[label]
        combined = {**questions[r['question']], **r}
        output.append([combined[k] for k in names])
    assert digest(''.join('\t'.join(r) + '\n' for r in output)) == expected[name]
    return order


def load():
    qs = rows('questions')
    assert [q['id'] for q in qs] == [f'Q{n:02}' for n in range(1, 37)]
    assert len({r['tag'] for r in qs}) == 9
    assert [q['slot'] for q in qs] == ['input', 'image', 'example1', 'example2'] * 9
    assert len({q['url'] for q in qs if q['url']}) == 18
    assert all(bool(q['url']) == (q['slot'] in ['input', 'image']) for q in qs)
    for i, stamp in enumerate(COLLECTORS):
        clean = [{k: v for k, v in q.items() if k != 'id'} for q in qs[i*12:(i+1)*12]]
        assert digest(json.dumps(clean, ensure_ascii=False, indent=2)+'\n') == stamp
    questions = {q['id']: q for q in qs}
    items = {r['candidate']: r for r in rows('items')}
    assert len(items) == len(rows('items')) == 106
    assert list(items) == [f'P{i:03}' for i in range(1, 107)]
    assert len({(i['question'], i['title'], i['text']) for i in items.values()}) == 106
    ballots = {}
    for r in rows('lists'):
        key = (r['question'], r['method'])
        seq = ballots.setdefault(key, [])
        n = int(r['order'])
        if n == 0:
            assert not seq and r['candidate'] == r['key'] == '-'
            seq.append(None)
        else:
            assert 0 < n <= 3 and n == len(seq)+1
            label = r['candidate']
            assert items[label]['question'] == key[0] and label not in seq
            seq.append(label)
    assert set(ballots) == {(q, m) for q in questions for m in METHODS}
    assert {i for s in ballots.values() for i in s if i is not None} == items.keys()
    picks = {k: ([] if v == [None] else v) for k, v in ballots.items()}
    full = {(r['question'], r['method']): int(r['returned']) for r in rows('sentences')}
    assert full.keys() == picks.keys() and len(full) == len(rows('sentences'))
    assert all(0 <= n <= 3 for n in full.values())
    grades = {}
    for name in PACKETS:
        order = packet(name, questions, items)
        marks = rows(name)
        assert [m['candidate'] for m in marks] == order
        assert all(m['grade'] in ('D','P','O') and m['reason'].strip() for m in marks)
        grades[name] = {r['candidate']: r['grade'] for r in marks}
    return questions, items, picks, full, grades


def scores(questions, items, picks, full, grades):
    a, b = grades.values()
    pair = {k: a[k]+b[k] for k in items}
    metrics = ['empty', 'first', 'three', 'wrong', 'first_disagree', 'gain', 'loss', 'long_empty']
    per = [['sample', 'question', 'method', 'rank1', 'rank2', 'rank3', 'base_three', *metrics]]
    totals = [['sample', 'reader', 'method', 'n', *metrics]]
    for label, source in (('external', True), ('prompted', False)):
        cases = [q for q, r in questions.items() if bool(r['url']) == source]
        assert len(cases) == 18
        for reader, groups in [('joint', pair), *grades.items()]:
            direct = 'DD' if reader == 'joint' else 'D'
            wrong = 'OO' if reader == 'joint' else 'O'
            for method in METHODS:
                results = Counter()
                for q in cases:
                    old = any(groups[k] == direct for k in picks[q, 'before'])
                    votes = [groups[k] for k in picks[q, method]]
                    first = votes[0] if votes else '-'
                    hit = direct in votes
                    different = int(first[0] != first[-1]) if reader == 'joint' else 0
                    row = [not votes, first == direct, hit, first == wrong, different, hit and not old,
                           old and not hit, full[q, method] == 0]
                    results.update(dict(zip(metrics, map(int, row))))
                    if reader == 'joint':
                        per.append([label, q, method, *votes, *(['-']*(3-len(votes))), int(old), *map(int, row)])
                values = [results[k] if k != 'first_disagree' or reader == 'joint' else '-' for k in metrics]
                totals.append([label, reader, method, len(cases), *values])
    cross = Counter(pair.values())
    assert sum(cross.values()) == 106
    disagreements = [['water', 'clay', 'items']]
    for x in 'DPO':
        for y in 'DPO':
            disagreements.append([x, y, cross[x+y]])
    assert len(per) == 253 and len(totals) == 43
    return {'scores': totals, 'by-case': per, 'votes': disagreements}


def check(create=False):
    tables = scores(*load())
    for name, entries in tables.items():
        assert len({len(row) for row in entries}) == 1
        plain = ''.join('\t'.join(map(str, row))+'\n' for row in entries)
        path = HERE / f'{name}.tsv'
        if create:
            with path.open('x', encoding='utf8', newline='') as f:
                f.write(plain)
        assert path.read_text('utf8') == plain, name
    for row in tables['scores'][1:]:
        if row[1] == 'joint' and row[2] in {'before', 'ranked', 'stable', 'wide'}:
            print(*row)
    print('Three source packets, 36 questions, 106 texts and 212 ratings verified.')


if __name__ == '__main__':
    options = argparse.ArgumentParser()
    options.add_argument('--write', action='store_true', help='Exclusively create new result tables')
    check(options.parse_args().write)
