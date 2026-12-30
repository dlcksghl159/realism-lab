"""Replay the recorded lookups. No network, optional packages or browser."""
import csv
import json
from pathlib import Path
import re
import sys
import unicodedata

HERE = Path(__file__).resolve().parent
SKILL = HERE.parents[1] / 'skills' / 'realism-lab'
sys.path.insert(0, str(SKILL / 'scripts'))
import notes

ROWS = notes.read_notes()
HTML = (SKILL / 'scripts/guide.html').read_text(encoding='utf-8')
GUIDE = json.loads(HTML.split('<script id="data" type="application/json">')[1].split('</script>')[0])


def read(file):
    with (HERE / file).open(encoding='utf-8', newline='') as stream:
        return list(csv.DictReader(stream, delimiter='\t'))


def ids(values):
    return ','.join(values) or '-'


def search(edition, terms):
    found = notes.find(ROWS, terms, edition=edition)
    partial = [] if found else notes.partial(ROWS, terms, edition=edition)
    return [str(len(found)), ids(r['id'] for r in found[:4]), ids(r['id'] for r, _ in partial)]


def fold(s):
    text = ''.join(c for c in unicodedata.normalize('NFKD', s)
                   if not unicodedata.category(c).startswith('M'))
    return re.sub(r'[\s\-·.,_()/]+', '', text.lower().replace('ß', 'ss'))


def browse(edition, terms):
    # Replay the guide's two text filters. None of these queries use initials or item numbers.
    result = []
    local, english = (GUIDE['editions'][e] for e in (edition, 'en'))
    for key, field in [('routes', 'items'), ('map', 'checks')]:
        found = []
        for name, value in GUIDE[key].items():
            section = value[0] if key == 'routes' else value
            text = [name, *local[field][name], local['sections'][section], *english[field][name]]
            fields = [fold(t) for t in text]
            if all(any(fold(word) in t for t in fields) for word in terms.split()):
                found.append(name)
        result.append(ids(found))
    return result


def check():
    if not __debug__:
        raise RuntimeError('Run with Python assertions enabled.')
    probes, baseline, other = (read(f) for f in ('probes.tsv', 'baseline.tsv', 'followups.tsv'))
    assert [r['id'] for r in probes] == [f'D{i:02}' for i in range(1, 13)]
    for p, b in zip(probes, baseline, strict=True):
        query = p['edition'], p['terms']
        result = [p['id'], *search(*query), *browse(*query)]
        assert list(b.values()) == result, (query, b, result)
        if p['route'] != 'notes':
            assert (SKILL / 'references' / (p['route'] + '.md')).is_file()
    assert [r['id'] for r in baseline if int(r['matches'])] == ['D05', 'D09']
    for row in other:
        query = row['edition'], row['terms']
        lookup = {'notes': search, 'guide': browse}[row['route']]
        answer = lookup(*query)
        assert row['result'].split('|') == answer, (query, row['result'], answer)
    assert len(other) == 65
    print(f'Checked {len(probes)} term pairs across notes and guide, plus {len(other)} follow-ups.')


if __name__ == '__main__':
    check()
