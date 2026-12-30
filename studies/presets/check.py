"""Recompute every simulated outcome and suite using the standard library."""
import argparse
import csv
from itertools import combinations, product
import json
from math import isclose
from pathlib import Path
import subprocess
from verify import replay
import figure

HERE = Path(__file__).resolve().parent
WORDS = [''.join(b) for b in product('01', repeat=4)]
EDITS = ('blend','reserve')
CONDITIONS = dict(primary={},early=dict(shutter=12),late=dict(shutter=30),
                  wide=dict(gate=0.5),inside=dict(inside=True),unmarked=dict(mark=False))
SCENES = ('crane','vine','tide')


def read(name):
    with (HERE / (name + '.tsv')).open(encoding='utf8') as f:
        yield from csv.DictReader(f, delimiter='\t')


def families():
    # One bit per assignment to two of the four controls.
    pairs = list(combinations(range(4), 2))
    masks = {}
    for w in WORDS:
        masks[w] = sum(1 << (4*k + int(w[i]+w[j], 2))
                       for k, (i, j) in enumerate(pairs))
    complete = (1 << 24) - 1
    # Check all 65,535 nonempty subsets. Retain every minimum.
    covers = []
    for size in range(1, 17):
        for seq in combinations(WORDS, size):
            mask = 0
            for word in seq:
                mask |= masks[word]
            if mask == complete:
                covers.append(seq)
    shortest = [s for s in covers if len(s) == len(covers[0])]
    assert len(shortest) == 16 and len(shortest[0]) == 5
    assert sum('0000' in s for s in shortest) == 5
    plans = {'single': tuple(w for w in WORDS if w.count('1') <= 1)}
    for n, seq in enumerate(shortest):
        plans[f'pair{n+1:02}'] = seq
    plans['full'] = tuple(WORDS)
    return plans


def shots():
    sources = json.loads((HERE / 'sky.json').read_text(encoding='utf8'))
    assert len(sources) == 3
    sites = dict(zip(SCENES, sources))
    todo = set(product(CONDITIONS, SCENES, WORDS, EDITS))
    all_shots = {}
    for row in read('shots'):
        key = tuple(row[k] for k in ('condition','scene','word','edit'))
        todo.remove(key)
        c, name, word, edit = key
        audit = {}
        actual = replay(sites[name], word, edit, audit=audit, **CONDITIONS[c])
        for k in ("inViewAtPress", "shownAtPhoto"):
            assert row[k] == audit[k], (key, k)
        for k, n in actual.items():
            if n is None:
                assert row[k] == '-'
            elif isinstance(n, float):
                assert isclose(float(row[k]), n, abs_tol=1e-9, rel_tol=0), (key,k,n,row[k])
            else:
                assert int(row[k]) == n, (key,k,n,row[k])
        mask = row['inViewAtPress']
        if c == 'unmarked':
            assert mask == '-' and int(row['target']) == -1
        else:
            assert len(mask) == 4 and set(mask) <= {'0','1'}
            if word[1] == '0' and actual['target'] >= 0:
                assert mask[actual['target']] == '1'
        assert 0 <= int(row['shownAtPhoto']) <= 3
        all_shots[key] = actual
    assert not todo
    return all_shots


def decisions(all_shots):
    plans = families()
    todo = set(product([c for c in CONDITIONS if c != 'unmarked'], plans))
    outcomes = {}
    for row in read('suites'):
        c, test = row['condition'], row['suite']
        todo.remove((c,test))
        chosen = plans[test]
        assert tuple(row['words'].split(',')) == chosen
        assert int(row['baseline']) == ('0000' in chosen)
        ab = {(site, w):tuple(all_shots[c,site,w,e]['hit'] for e in EDITS)
              for site, w in product(SCENES, WORDS)}
        subset = [ab[s,w] for s,w in product(SCENES, chosen)]
        assert len(subset) == int(row['photos'])
        for index, label in enumerate('AB'):
            assert int(row[EDITS[index]]) == sum(pair[index] for pair in subset)
            for site in SCENES:
                assert int(row[site+'Miss'+label]) == sum(
                    not ab[site,w][index] for w in WORDS if w not in chosen
                )
        members = list(ab.values())
        for name, goal in (('gain',(False, True)), ('loss',(True, False))):
            assert int(row[name]) == subset.count(goal)
            present = '-' if goal not in members else str(int(goal in subset))
            assert row['found'+name.title()] == present
        diff = subset.count((True,False))-subset.count((False,True))
        assert row['decision'] == ('blend' if diff>0 else 'reserve' if diff<0 else 'tie')
        outcomes[c,test] = row
    assert not todo
    assert [int(outcomes['primary','full'][k]) for k in EDITS] == [35,48]
    assert [sum(s['lost'] for (c,_,_,e),s in all_shots.items() if c=='primary' and e==edit)
            for edit in EDITS] == [117,224]
    assert [sum(outcomes[c,p]['decision'] == outcomes[c,'full']['decision']
                for p in plans if p.startswith('pair'))
            for c in CONDITIONS if c != 'unmarked'] == [16,13,16,16,16]
    print('Verified 576 camera traces, all minimum covers and 90 suite decisions.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--full', action='store_true', help='Repeat mirror tests and the Node measurements.')
    options = parser.parse_args()
    decisions(shots())
    figure.check()
    if options.full:
        from verify import _check
        _check()
        subprocess.run(['node', 'study.mjs'],cwd=HERE,check=True)
        subprocess.run(['node', '../../tests/setting-pairs.mjs'],cwd=HERE,check=True)


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Run without -O.')
    main()
