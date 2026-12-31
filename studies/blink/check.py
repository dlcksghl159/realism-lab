"""Audit the small evidence tables and independently blend the saved pixel sums."""
import csv
import hashlib
import itertools
import json
import math
from pathlib import Path
import struct
import zlib

ROOT = Path(__file__).resolve().parent
MODES = ('D1', 'G1', 'D2', 'G2')
SETS = list(itertools.product(('paint', 'round'), (96, 288), (1, -1)))


def read(path):
    return (ROOT / path).read_text(encoding='utf-8')


def files():
    ledger = json.loads(read('record.json'))
    plate = json.loads(read('plate.json'))
    assert set(ledger['source']) == {'before.md', 'search.md', 'ink.mjs', 'portrait.mjs',
                                     'shot.mjs', 'wardrobe.mjs', 'bench.mjs', 'run.mjs'}
    assert ledger['source']['before.md'] == '96bbe88f9dceb3c38f5e4ee8656c3b8b1a0b84382e0a3a7f9a77be71516f747d'
    assert set(ledger['files']) == {'frames.tsv', 'fine.tsv'}
    assert (plate['width'], plate['height']) == (1000, 688)
    assert set(plate['files']) == {'plate.mjs', 'png.mjs', 'lantern.png'}
    for group in (ledger['source'], ledger['files'], plate['files']):
        for name, digest in group.items():
            b = (ROOT / name).read_bytes() if name.endswith('.png') else read(name).encode()
            assert hashlib.sha256(b).hexdigest() == digest, name
    return ledger


def table(path, field):
    rows = {}
    with (ROOT / path).open(encoding='utf-8', newline='') as f:
        for r in csv.DictReader(f, delimiter='\t'):
            row = {k: v if k in ('art', 'mode') else int(v) for k, v in r.items()}
            key = row['art'], row['width'], row['sign'], row[field]
            assert key not in rows
            rows[key] = row
    return rows


def inspect(rows, fine, ledger):
    assert set(rows) == {(*key, t) for key in SETS for t in range(13)}
    assert set(fine) == {(*key, m) for key in SETS for m in MODES}
    assert len(ledger['controls']) == len(SETS)
    assert {tuple(r[:3]) for r in ledger['controls']} == set(SETS)
    for art, w, sign, repeat, clear, overlap in ledger['controls']:
        assert (repeat, overlap) == (3, 0) and clear > 0
    results = {}
    alarm = []
    for key in SETS:
        art, w, sign = key
        d = 288 // w
        total = 0
        sums = dict.fromkeys(MODES, 0)
        for t in range(13):
            row = rows[key + (t,)]
            if t == 0:
                other = rows[art, w, -sign, 0]
                assert all(v == other[k] for k, v in row.items() if k != 'sign')
            assert 0 <= row['covered'] <= row['eye'] <= 144 * 45 // d**2
            assert 0 <= row['lash'] <= row['eye']
            assert (row['glove'] > 0) == (9 <= t <= 11)
            assert 0 <= row['glove'] <= 144 * 45 // d**2 - row['eye']
            for m in ('target',) + MODES:
                changed = row[m+'Change']
                assert 0 <= changed <= row['eye'] and row[m+'Leak'] == 0
                if t == 0:
                    assert changed > 0
                if t in (4, 5):
                    assert changed == 0
            if t in (4, 5):
                assert 0 < row['alarmChange'] <= row['eye']
                alarm.append(row['alarmChange'])
            else:
                assert row['alarmChange'] == row['targetChange']
            for hand in 'LR':
                assert 0 <= row['signal'+hand] <= 255 * row['covered']
                total += row['signal'+hand]
                for m in MODES:
                    value, peak, x, y = (row[m+k+hand] for k in ('Sum', 'Peak', 'X', 'Y'))
                    assert 0 <= peak <= 255 and peak <= value <= peak * row['covered']
                    if value:
                        assert 42 <= d*x < 186 and 108 <= d*y < 153
                    else:
                        assert (x, y) == (-1, -1)
                    sums[m] += value
            if t in (4, 5):
                for item in ['signal'] + [m+k for m in MODES for k in ('Sum', 'Peak', 'X', 'Y')]:
                    assert row[item+'L'] == row[item+'R']
        assert total > 0
        results[key] = total, sums
        for m in MODES:
            r = fine[key + (m,)]
            best, neg_t, neg_a = max((rows[key+(t,)][m+'Sum'+hand], -t, -a)
                                     for t in range(13) for a, hand in enumerate('LR'))
            assert (r['sum'], r['frame'], r['aim']) == (best, -neg_t, -neg_a)
            worst = rows[key + (r['frame'],)]
            for first, second in [('peak', 'Peak'), ('peakX', 'X'), ('peakY', 'Y')]:
                assert r[first] == worst[m+second+'LR'[r['aim']]]
            # Comparing the held candidate to two targets uses the original mask.
            assert abs(best-r['held8vs16']) <= r['target8to16'] <= best+r['held8vs16']
            for field in ('signal16', 'rerun16vs16'):
                assert 0 <= r[field] <= r['area16']*255
    print(f'{len(rows)} pose pairs. All guards held. The {len(alarm)} closed alarm pairs'
          f' changed {min(alarm)} to {max(alarm)} pixels each.')
    return results


def rgb(value):
    return tuple((value >> shift) & 255 for shift in (16, 8, 0))


def encode(x):
    s = 12.92*x if x <= .0031308 else 1.055*x**(1/2.4)-.055
    return min(255, max(0, math.floor(s*255+.5)))


def blend(parts, reveal):
    # One quadrant has 16 samples. Each of its four RGB sums is premultiplied.
    count = 16 * len(parts)
    eye, hair, *colors = map(sum, zip(*parts))
    cover = (1-reveal)
    duplicate, group = [], []
    for i in range(3):
        b, h, e, eh = [colors[i+j] for j in range(0, 12, 3)]
        # A completed eye is composited over the background. Then copy hair.
        first = e + b * (count-eye) / count
        duplicate.append((first*(1-cover*hair/count) + cover*h) / count)
        # The group divides the eye into two mutually exclusive contributions.
        grouped = (e-eh) + reveal*eh
        group.append((grouped + b * ((count-eye) + cover*hair) / count) / count)
    return duplicate, group


def rederive(parts, tick):
    reveal = .40 - tick/60
    assert len(parts) == 4
    natural = [0.0]*3
    target = [0.0]*3
    for eye, hair, *sums in parts:
        assert 0 <= hair <= eye <= 16 and len(sums) == 12
        # For each of the 32 saved pixels every quadrant is either all eye,
        # or all its eye samples sit under hair. Thus the ordinary color is
        # recoverable from these sums without saving a separate underlay.
        assert eye == 16 or eye == hair
        for i in range(3):
            b, h, e, eh = [sums[i+j] for j in range(0, 12, 3)]
            assert 0 <= b <= 16 and 0 <= e <= eye
            assert 0 <= h <= min(hair, b) and 0 <= eh <= min(hair, e)
            plain = b if eye == hair else e - eh + h
            natural[i] += plain / 64
            target[i] += (plain + reveal*(eh-h)) / 64
    values = dict(ordinary=natural, target=target)
    values['D1'], values['G1'] = blend(parts, reveal)
    high = [blend([cell], reveal) for cell in parts]
    for k, name in enumerate(('D2', 'G2')):
        values[name] = [sum(v[k][i] for v in high)/4 for i in range(3)]
    return {k: tuple(map(encode, v)) for k, v in values.items()}


def check_samples(fine, ledger):
    examples = {}
    for art, width, sign, method, colors, parts in ledger['proof']:
        key = art, width, sign, method
        assert key not in examples
        row = fine[key]
        computed = rederive(parts, row['frame'])
        assert computed == {k: rgb(v) for k, v in colors.items()}, key
        gap = max(abs(a-b) for a, b in zip(computed[method], computed['target']))
        assert gap == row['peak']
        examples[key] = computed
    assert set(examples) == set(fine)
    print(len(examples), 'selected pixels rebuilt across all six treatments')
    return examples


def illustration(fine, examples):
    raw = (ROOT / 'lantern.png').read_bytes()
    assert raw[:8] == b'\x89PNG\r\n\x1a\n'
    i, chunks = 8, {}
    while i < len(raw):
        n, tag = struct.unpack_from('>I4s', raw, i)
        chunks[tag] = raw[i+8:i+n+8]
        assert zlib.crc32(raw[i+4:i+n+8]) == struct.unpack_from('>I', raw, i+n+8)[0]
        i += 12 + n
    assert struct.unpack('>IIBBBBB', chunks[b'IHDR']) == (1000, 688, 8, 2, 0, 0, 0)
    data = bytearray(zlib.decompress(chunks[b'IDAT']))
    stride = 3001
    assert len(data) == 688 * stride
    for start in range(0, len(data), stride):
        assert data[start] == 1
        for i in range(start+4, start+stride):
            data[i] = (data[i] + data[i-3]) & 255

    def at(x, y):
        k = y*stride + 1 + 3*x
        return tuple(data[k:k+3])

    for j, m in enumerate(('G1', 'D1')):
        key = 'paint', 96, -1, m
        case, swatches = fine[key], examples[key]
        assert case['aim'] == 1
        assert case['frame'] == (2, 9)[j]
        top, left = 405 + 142*j, (20, 14)[j]
        x, y = case['peakX']-left, case['peakY']-38
        for i, name in enumerate(('ordinary', 'D1', 'G1', 'D2', 'target')):
            a = 24 + 194*i
            assert at(a+8*x, top+8*y) == swatches[name] == at(a+18, top+110)
            assert at(a+8*x, top-5) == at(a-4, top+8*y) == rgb(0xffdc99)
            for u, v in itertools.product(range(22), range(11)):
                px, py = a+8*u, top+8*v
                color = at(px, py)
                assert all(at(px+dx, py+dy) == color for dx in range(8) for dy in range(8))
                if name == 'target':
                    assert color == at(341 + 222*j + left+u, 48+38+v)
    print('The plate matches the swatches, enlarged pixels and original eye crops.')


def report(results):
    def choice(keys, pct):
        return next((m for m in MODES if all(results[k][1][m]*100 <= pct*results[k][0]
                                              for k in keys)), 'opaque')
    print('art    size turn     signal       D1      G1      D2      G2')
    for (art, w, sign), (signal, sums) in results.items():
        values = ' '.join(f'{100*sums[m]/signal:6.2f}%' for m in MODES)
        print(f'{art:6}  {w:3}  {sign:+3}   {signal:8}   {values}')
    for pct, expect in [(5, 'opaque'), (10, 'D2'), (20, 'D1')]:
        result = choice(SETS, pct)
        assert result == expect
        print(f'{pct}% budget gives {result}')
    assert choice([k for k in SETS if k[2] > 0], 10) == 'G1'
    assert choice([k for k in SETS if k[1] == 288], 10) == 'D1'
    assert choice([k for k in SETS if k[0] == 'round'], 10) == 'G1'


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with Python assertions enabled')
    record = files()
    detail = table('fine.tsv', 'mode')
    performance = inspect(table('frames.tsv', 'pose'), detail, record)
    witnesses = check_samples(detail, record)
    illustration(detail, witnesses)
    report(performance)
