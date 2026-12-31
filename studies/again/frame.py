"""A finite frame of public example directories. Never fetch or run a game."""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
from collections import Counter, defaultdict
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
PINS = {
    'G': ('godotengine/godot-demo-projects',
          '64e8cd6dd1495acf1dfa1461d632b9b18abeab0e',
          'ebf07882450a666e44dd9c3f50462543606d19ad',
          'project.godot', 'README.md', 140),
    'D': ('defold/examples',
          '8c6af7541c9ca10bed5481f82dda3d0a40fd7c39',
          '403bdaa02bc73068dd8999c1dd645b5a742a92a2',
          'game.project', 'example.md', 147),
}

# The same path is the entire search budget for each route. No code, example
# descriptions or popularity. Names in README examples are already public.
K = 15
SEED = '23be99d4f528d19e'
STOP = set("""
about after again also another before between both does each even every find first
from game games godot defold have into just keep make more other over same should
some still than that their them then there these they this time what when where
which while will with would your play work need player down like only using each
""".split())
DIRECT = 'animation animate button click drag input interaction interrupt press repeat restart sound tap timer tween'
BANKS = [
    'aim button click control cursor drag finger fire gesture hit input interact joypad joystick jump key keyboard mouse move pick press select shoot tap touch trigger turn ui wheel',
    'animate animation attack bounce change cycle delay effect fade feedback flash flip fly follow force frame hit jump launch lerp light load motion move particle path physics platform projectile push roll rotate run scroll shake slide smooth sound spawn spring switch throw timer trail transition tween velocity walk zoom',
    'animation camera character color cursor effect enemy flash gui health hud indicator interface label light material menu message particle player projectile render score shader sound sprite text texture trail ui visual weapon world',
]


def fingerprint(scope, value):
    return hashlib.sha256(f'{SEED}/{scope}/{value}'.encode('utf-8')).hexdigest()


def terms(value):
    """Small, fixed prefix dictionary for plurals and related words."""
    pieces = re.sub(r'([a-z])([A-Z])', r'\1 \2', value)
    return {w[:4] for w in re.findall('[a-z]+', pieces.lower())
            if (len(w) >= 3 or w == 'ui') and w not in STOP}


def corpus():
    path = HERE.parent / 'second-route' / 'briefs.tsv'
    with path.open(encoding='utf8', newline='') as f:
        rows = list(csv.DictReader(f, delimiter='\t'))
    assert len(rows) == 27
    return Counter(t for r in rows for t in terms(r['request']))


def score(path, documents):
    tokens = terms(path)
    weights = [documents[t] for t in tokens if documents[t]]
    # F: number of reports using the name, summed over distinct stems.
    freq = sum(weights)
    # B: how many distinct categories can the path cover with distinct words?
    groups = [tokens & terms(group) for group in BANKS]
    matched = {0}
    for word in sorted(tokens):
        matched |= {m | (1 << i) for i, group in enumerate(groups)
                    if word in group for m in matched if not m & (1 << i)}
    boundary = 100 * max(bin(m).count('1') for m in matched) + len(set.union(*groups))
    # Q: a deliberately simple targeted query. Do not discard zeroes.
    query = len(tokens & terms(DIRECT))
    return {'F': freq, 'B': boundary, 'Q': query}


def roster(engine, tree):
    _, _, ref, project, label, count = PINS[engine]
    assert tree['truncated'] is False and tree['sha'] == ref
    files = [i['path'] for i in tree['tree'] if i['type'] == 'blob']
    assert len(set(files)) == len(files)
    suffix = '/' + project
    dirs = sorted(f[:-len(suffix)] for f in files if f.endswith(suffix))
    assert len(dirs) == count and project not in files
    assert all(d + '/' + label in files for d in dirs)
    assert all('..' not in d.split('/') and not re.search(r'[\t\n\r\\]', d)
               and d and not d.startswith('/') for d in dirs)
    return [dict(id=f'{engine}{i:03}', path=d) for i, d in enumerate(dirs, 1)]


def select(frame):
    """Draw all picked directories and independent samples outside the union."""
    documents = corpus()
    rows = [dict(row, **score(row['path'], documents)) for row in frame]
    for method in 'FBQ':
        ordered = sorted(rows, key=lambda r: (-r[method], fingerprint('tie', r['id'])))
        for i, row in enumerate(ordered, 1):
            row['rank_' + method] = i
    strata = defaultdict(list)
    for r in rows:
        s = ''.join(t for t in 'FBQ' if r['rank_' + t] <= K)
        r['group'] = s or ('quiet' if not (r['F'] or r['B'] or r['Q']) else 'outside')
        strata[r['group']].append(r)
    for s, subset in strata.items():
        n = min(len(subset), {'outside': 24, 'quiet': 12}.get(s, len(subset)))
        for i, row in enumerate(sorted(subset, key=lambda r: fingerprint('audit', r['id']))):
            row['N'] = len(subset)
            row['n'] = n
            row['audit'] = int(i < n)
    return rows


def table(rows):
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=list(rows[0]), delimiter='\t', lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    return buf.getvalue()


def load(path):
    return list(csv.DictReader(path.read_text(encoding='utf8').splitlines(), delimiter='\t'))


def main():
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument('engine', choices=PINS)
    arg.add_argument('--tree', type=Path, help='local JSON from the pinned Git trees API')
    arg.add_argument('--write', action='store_true')
    args = arg.parse_args()
    fn = HERE / (args.engine + '.tsv')
    if args.tree:
        tree = json.loads(args.tree.read_bytes())
        if 'pin' in tree:
            tree = tree['tree']
        frame = roster(args.engine, tree)
    else:
        if args.write:
            arg.error('Supply the pinned tree to write a roster')
        frame = [dict(id=r['id'], path=r['path']) for r in load(fn)]
    rows = select(frame)
    assert len(rows) == PINS[args.engine][-1]
    if args.write:
        fn.write_bytes(table(rows).encode('utf8'))
    assert fn.read_text(encoding='utf8') == table(rows)
    print(args.engine, len(rows), 'projects,', sum(r['audit'] for r in rows), 'to read')
    print(dict(sorted(Counter(r['group'] for r in rows).items())))


if __name__ == '__main__':
    main()
