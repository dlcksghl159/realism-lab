"""Check the committed pilot with Python. --run also executes the original Node judges."""
import argparse
from collections import Counter, defaultdict
import csv
from hashlib import sha256
from pathlib import Path
import subprocess
import sys

DIR = Path(__file__).resolve().parent
GROUPS = ('symptom', 'transfer', 'preserve')
CASES = {letter + i for letter in 'ABC' for i in '123'}
ARMS = ('project', 'guided')


def data(name):
    with (DIR / (name + '.tsv')).open(encoding='utf8') as f:
        r = csv.DictReader(f, delimiter='\t')
        for row in r:
            assert None not in row and all(row.values())
            yield row


def digest(name):
    return sha256((DIR / name).read_bytes().replace(b'\r\n', b'\n')).hexdigest()


def recorded():
    tasks = list(data('dispatch'))
    submissions = list(data('attempts'))
    ids = [t['item'] for t in tasks]
    assert ids == [a['item'] for a in submissions]
    assert len(ids) == 36 and set(ids) == {f'R{i:02}' for i in range(1, 37)}
    assert [int(t['order']) for t in tasks] == list(range(1, 37))
    assert {f.stem for f in (DIR / 'answers').glob('*.mjs')} == set(ids)
    seen = set()
    first = {}
    for t, s in zip(tasks, submissions):
        a, b, c = t['condition'], t['block'], t['case']
        assert (a, b, c) not in seen
        assert a in ARMS and b in ('1', '2') and c in CASES
        seen.add((a, b, c))
        first.setdefault((b, c), a)
        assert s['sha256_lf'] == digest('answers/' + t['item'] + '.mjs')
        assert s['deviation'] == '-'
        assert s['reported_guide'].startswith('SKILL.md') if a == 'guided' else s['reported_guide'] == '-'
    assert all(first['1', c] != first['2', c] for c in CASES)
    files = list(data('files'))
    assert len(files) == len({r['path'] for r in files}) == 54
    for r in files:
        assert digest(r['path']) == r['sha256_lf']
    return tasks


def grade(tasks):
    tests = list(data('preflight'))
    keys = set()
    for r in tests:
        c, g = r['case'], r['group']
        assert c in CASES and g in GROUPS
        assert r['reference'] == '1' and r['starter'] == str(int(g == 'preserve'))
        keys.add((c, g, r['check']))
    assert len(keys) == len(tests) == 137
    assert Counter(g for c, g, name in keys) == {'symptom': 37, 'transfer': 57, 'preserve': 43}
    expected = {
        (t['item'], case, g, name)
        for t in tasks for case, g, name in keys if t['case'] == case
    }
    cells = defaultdict(list)
    for r in data('scores'):
        i, g = r['item'], r['group']
        expected.remove((i, r['case'], g, r['check']))
        assert r['pass'] in ('0', '1')
        cells[i, g].append(int(r['pass']))
    assert not expected
    by_group = {}
    for t in tasks:
        i = t['item']
        result = {}
        for g in GROUPS:
            assert cells[i, g]
            result[g] = int(all(cells[i, g]))
        result['complete'] = int(all(result.values()))
        by_group[t['block'], t['case'], t['condition']] = (i, result)
    return by_group


def summarize(results):
    columns = (*GROUPS, 'complete')
    fields = ['block', 'case', *ARMS, *(a + '_' + g for g in columns for a in ARMS)]
    rows = ['\t'.join(fields)]
    counts = {g: Counter() for g in columns}
    for block in ('1', '2'):
        for case in sorted(CASES):
            pair = [results[block, case, a] for a in ARMS]
            values = [block, case, *(i for i, r in pair)]
            for g in columns:
                a, b = [r[g] for i, r in pair]
                counts[g][b - a] += 1
                values.extend((str(a), str(b)))
            rows.append('\t'.join(values))
    for group, c in counts.items():
        print(group, 'guided wins, ties, losses', c[1], c[0], c[-1])
        assert c == {0: 18}
        assert all(r[group] for _, r in results.values())
    return '\n'.join(rows) + '\n'


def extra(tasks):
    expected = {
        c: {'starter', 'reference'} | {r['item'] for r in tasks if r['case'] == c}
        for c in CASES
    }
    covered = defaultdict(set)
    seen = defaultdict(set)
    for r in data('extra/replay'):
        c, k, i = r['case'], r['check'], r['source']
        assert c in CASES and i in expected[c] and i not in seen[c, k]
        assert r['pass'] == str(int(i != 'starter'))
        covered[c].add(k)
        seen[c, k].add(i)
    for c in CASES:
        assert len(covered[c]) == 2
        assert all(seen[c, k] == expected[c] for k in covered[c])


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--run', action='store_true', help='Re-evaluate the reviewed modules on Node 22')
    p.add_argument('--write', action='store_true', help='Create pairs.tsv if absent')
    args = p.parse_args()
    tasks = recorded()
    extra(tasks)
    subprocess.run([sys.executable, '-B', '-S', 'extra/verify.py'], cwd=DIR, check=True)
    if args.run:
        subprocess.run(['node', 'evaluate.mjs', '--solutions'], cwd=DIR, check=True)
        subprocess.run(['node', 'extra/replay.mjs'], cwd=DIR, check=True)
        subprocess.run(['node', 'extra/contact.mjs'], cwd=DIR, check=True)
        subprocess.run(['node', 'extra/balls.mjs'], cwd=DIR, check=True)
        subprocess.run(['node', '../../tests/ball-contact.mjs'], cwd=DIR, check=True)
    rows = summarize(grade(tasks))
    path = DIR / 'pairs.tsv'
    if args.write:
        with path.open('xb') as stream:
            stream.write(rows.encode())
    assert path.read_text(encoding='utf8') == rows
    print('36 modules, 548 checks, 18 pairs.')


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Run without -O.')
    main()
