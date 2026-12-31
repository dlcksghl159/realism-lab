"""Prepare the second, independently shuffled read, with hidden repetitions."""
from __future__ import annotations
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import hashlib
import json

import frame
import packets
import tally


def assignments(engine):
    rows = tally.observations(engine)
    old = [r for r in rows if r['state'] != '-']
    repeats = sorted(old, key=lambda r: frame.fingerprint('repeat', r['id']))[:18]
    queue = {'unread': [r for r in rows if r['state'] == '-'],
             'repeat': repeats,
             'challenge': [r for r in old if r['state'] == 'U' and r not in repeats]}
    sources = {r['id']: name for name, items in queue.items() for r in items}
    ordered = sorted(sources, key=lambda k: frame.fingerprint('new-key', k))
    keys = {k: f'P{i:03}' for i, k in enumerate(ordered, 1)}
    return keys, sources


def reshuffle(keys, who):
    return sorted(keys.values(), key=lambda k: frame.fingerprint('reread-' + who, k))


def same_source(s):
    return hashlib.sha256(s.encode('utf8')).hexdigest()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('engine', choices=frame.PINS)
    ap.add_argument('tree', type=Path)
    ap.add_argument('work', type=Path)
    ap.add_argument('--fetch', action='store_true')
    args = ap.parse_args()
    name = args.engine
    tree = json.loads(args.tree.read_bytes())
    rows = frame.roster(name, tree)
    assert frame.table(frame.select(rows)) == (frame.HERE / (name + '.tsv')).read_text(encoding='utf8')
    new, sources = assignments(name)
    old = packets.keymap(tally.observations(name))
    dirs = [r['path'] for r in rows]
    entries = {f['path']: f for f in tree['tree'] if f['type'] == 'blob'}
    groups = {r['id']: list(packets.eligible(r['path'], dirs, entries)) for r in rows}
    blobs = {b['sha']: b for source in groups.values() for b in source}
    base = args.work / name
    cache = base / 'cache'
    target = base / 'again'
    out = target / 'packets'
    for d in (cache, out):
        d.mkdir(parents=True, exist_ok=True)
    repo, rev = frame.PINS[name][:2]

    def get(item):
        return packets.read_blob(item, cache, repo, rev, args.fetch)

    with ThreadPoolExecutor(max_workers=4) as pool:
        texts = dict(zip(blobs, pool.map(get, blobs.values())))
    first = frame.HERE / tally.COLLECTION[name]
    saved = {r['key']: r['sha256'] for r in frame.load(first / 'packets.tsv')}
    loc, meta = [], []
    for code in sorted(groups):
        scripts = groups[code]
        if code in old:
            _, body = packets.pack(old[code], scripts, texts)
            assert same_source(body) == saved[old[code]]
        key = new.get(code, '-')
        files, text = packets.pack(key, scripts, texts)
        for record, blob in zip(files, scripts):
            content = texts[blob['sha']]
            record.update(id=code, chars=len(content) if content is not None else '-',
                          text_sha256='-' if content is None else same_source(content))
            loc.append(record)
        if key == '-':
            continue
        data = text.encode('utf8')
        (out / (key + '.txt')).write_bytes(data)
        meta.append(dict(key=key, id=code, kind=sources[code], bytes=len(data),
                         sha256=same_source(text), coverage=text.splitlines()[0].split(' ')[1],
                         files=len(scripts)))
    for who in packets.READERS:
        (out / (who + '.txt')).write_bytes(('\n'.join(reshuffle(new, who)) + '\n').encode())
    (target / 'packets.tsv').write_bytes(frame.table(meta).encode('utf8'))
    (target / 'files.tsv').write_bytes(frame.table(loc).encode('utf8'))
    print(name, len(meta), 'second packets,', len(loc), 'eligible scripts across the whole catalogue,',
          sum(t is None for t in texts.values()), 'missing,',
          sum(r['coverage'] != 'FULL' for r in meta), 'partial second packets,',
          sum(r['bytes'] for r in meta), 'bytes to read')


if __name__ == '__main__':
    main()
