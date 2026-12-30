"""Offline replay. No file changes. Use --frames to send exact poses to the browser test."""

from pathlib import Path
import json
import sys

from loom import crossing, main_shots
from samples import COLUMNS, TILES, run
from compare import choices, intervals, windows
from wheel import reserve
from canal import figure


def table(rows, header=COLUMNS):
    output = ['\t'.join(header)] if header else []
    for row in rows:
        output.append('\t'.join(f'{v:.5f}' if isinstance(v, float) else str(v) for v in row))
    return '\n'.join(output) + '\n'


def rows(tracing):
    lines = {key: [] for key in TILES}
    frames = {}
    for mode, speed, angle in main_shots():
        if tracing and (angle != 64 or speed == 4.5):
            continue
        tag = mode if angle == 64 else mode + str(angle)
        records, poses = run(crossing(mode, speed, angle), tracing)
        for (tile, surface, rule), item in records.items():
            if rule == 'screen':
                assert item.at_total == 0
            if mode == 'flat' and rule == 'split':
                assert item.total == 0
            if mode == 'hold':
                assert records[tile, surface, 'pan'].result() == records[tile, surface, 'screen'].result()
            if mode == 'flat' and surface == 'tip' and rule in ('screen', 'pan'):
                relative = speed - 1 if rule == 'screen' else speed
                changed = (10 if tile == 'bayer' else 8) if relative % 4 else 0
                assert item.total == changed * item.matched
            assert item.error == records[tile, surface, 'screen'].error
            lines[tile].append([tag, speed, surface, rule, *item.result()])
        frames[tag + str(speed)] = poses
    return lines, frames


def verify(file, data):
    path = Path(__file__).with_name(file)
    if path.read_text(encoding='utf-8') != data:
        raise SystemExit('Unexpected measurements in ' + file)


def extra(shots):
    yield 'wheel.tsv', table(reserve(), ['tile', 'spin_deg', *COLUMNS[2:]])
    yield 'windows.tsv', table(windows(), None)
    yield 'choices.tsv', table(choices(shots), None)
    yield 'intervals.tsv', table(intervals(), None)


if __name__ == '__main__':
    tracing = sys.argv[1:] == ['--frames']
    shots, frames = rows(tracing)
    if tracing:
        print(json.dumps(frames, separators=(',', ':')))
    else:
        verify('passes.tsv', table(shots['bayer']))
        verify('diagonal.tsv', table(shots['twill']))
        for file, output in extra(shots):
            verify(file, output)
        verify('canal.svg', figure())
        print('Verified 96 loom conditions, 32 wheel conditions, 12 window checks, 16 decisions and 84 interval comparisons')
