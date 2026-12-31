"""Give a reader source locations without revealing shortlist membership.

The optional online mode reads plain text from a pinned public repository.
It never loads an engine, imports a project, follows a link in code or runs it.
"""
from __future__ import annotations
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import re
import time
from urllib.parse import quote
from urllib.request import Request, urlopen

from frame import PINS, HERE, load, roster, select, table, fingerprint

EXT = {'.gd', '.script', '.cs', '.lua', '.gui_script', '.render_script'}
LIMIT = 36000
READERS = ('north', 'south')


def eligible(directory, dirs, entries):
    prefix = directory + '/'
    inner = [p + '/' for p in dirs if p.startswith(prefix)]
    for path, entry in sorted(entries.items()):
        if not path.startswith(prefix) or any(path.startswith(p) for p in inner):
            continue
        rel = path[len(prefix):]
        if any(part.startswith('.') for part in rel.split('/')):
            continue
        if Path(rel).suffix.lower() in EXT:
            yield entry


def keymap(rows):
    keys = [row['id'] for row in rows if int(row['audit'])]
    ordered = sorted(keys, key=lambda k: fingerprint('name', k))
    return {code: f'P{i:03}' for i, code in enumerate(ordered, 1)}


def order(keys, reader):
    return sorted(keys.values(), key=lambda k: fingerprint(reader, k))


def verify(raw, blob):
    return (len(raw) == blob['size'] and
            hashlib.sha1(b'blob %d\0' % len(raw) + raw).hexdigest() == blob['sha'])


def read_blob(blob, root, repo, rev, online):
    if blob['mode'] not in ('100644', '100755') or blob['size'] > 2_000_000:
        return None
    name = blob['sha']
    assert re.fullmatch('[0-9a-f]{40}', name)
    path = root / name
    if not path.exists() and online:
        url = f'https://raw.githubusercontent.com/{repo}/{rev}/' + quote(blob['path'])
        for attempt in range(3):
            try:
                req = Request(url, headers={'User-Agent': 'realism-lab-reading'})
                with urlopen(req, timeout=20) as stream:
                    raw = stream.read(blob['size'] + 1)
                if verify(raw, blob):
                    path.write_bytes(raw)
                    break
            except OSError:
                pass
            if attempt < 2:
                time.sleep(1 + attempt)
    if not path.is_file():
        return None
    data = path.read_bytes()
    if not verify(data, blob):
        raise ValueError('Stale cache file ' + name)
    try:
        s = data.decode('utf-8-sig').replace('\r\n', '\n').replace('\r', '\n')
    except UnicodeError:
        return None
    return s if '\0' not in s else None


def pack(key, scripts, texts):
    entire = True
    budget = LIMIT
    cites = []
    blocks = []
    for i, item in enumerate(scripts, 1):
        token = 'S%02d' % i
        s = texts[item['sha']]
        if s is None or len(s) > budget:
            entire = False
        used = '' if s is None else s[:budget]
        budget -= len(used)
        lines = used.split('\n') if used else []
        cites.append(dict(key=key, source=token, path=item['path'], last=len(lines),
                          coverage='unknown' if s is None else 'part' if len(used) < len(s) else 'all'))
        if used:
            blocks.append('FILE ' + token)
            for j, line in enumerate(lines, 1):
                blocks.append(str(j) + ' ' + line)
    header = f"{key} {'FULL' if entire else 'PARTIAL'} {len(scripts)} scripts"
    return cites, '\n'.join([header] + blocks) + '\n'


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('engine', choices=PINS)
    ap.add_argument('tree', type=Path, help='the matching Git tree JSON')
    ap.add_argument('work', type=Path, help='private directory, kept out of the release')
    ap.add_argument('--fetch', action='store_true', help='download missing script text')
    args = ap.parse_args()
    name = args.engine
    tree = json.loads(args.tree.read_bytes())
    universe = roster(name, tree)
    assert (HERE / (name + '.tsv')).read_text(encoding='utf8') == table(select(universe))
    rows = load(HERE / (name + '.tsv'))
    keys = keymap(rows)
    dirs = [row['path'] for row in rows]
    entries = {f['path']: f for f in tree['tree'] if f['type'] == 'blob'}
    groups = {keys[r['id']]: list(eligible(r['path'], dirs, entries))
              for r in rows if r['id'] in keys}
    blobs = {b['sha']: b for source in groups.values() for b in source}
    work = args.work / name
    cache = work / 'cache'
    packets = work / 'packets'
    for d in (cache, packets):
        d.mkdir(parents=True, exist_ok=True)
    repo, rev = PINS[name][:2]

    def get(item):
        return read_blob(item, cache, repo, rev, args.fetch)

    with ThreadPoolExecutor(max_workers=4) as pool:
        texts = dict(zip(blobs, pool.map(get, blobs.values())))
    loc = []
    meta = []
    for key in sorted(groups):
        links, text = pack(key, groups[key], texts)
        loc.extend(links)
        data = text.encode('utf8')
        (packets / (key + '.txt')).write_bytes(data)
        meta.append(dict(key=key, bytes=len(data), sha256=hashlib.sha256(data).hexdigest(),
                         coverage=text.splitlines()[0].split(' ')[1], files=len(groups[key])))
    for who in READERS:
        (packets / (who + '.txt')).write_bytes(('\n'.join(order(keys, who)) + '\n').encode())
    (work / 'packets.tsv').write_bytes(table(meta).encode('utf8'))
    (work / 'files.tsv').write_bytes(table(loc).encode('utf8'))
    print(len(keys), 'packets,', len(loc), 'scripts,', sum(t is None for t in texts.values()),
          'unavailable blobs,', sum(r['coverage'] != 'FULL' for r in meta), 'partial packets')


if __name__ == '__main__':
    main()
