"""Optional stress test with Node.js and Python's decimal arithmetic."""
from __future__ import annotations

from decimal import Decimal as D, localcontext
import json
import math
from pathlib import Path
from random import Random
import subprocess


def cases():
    rng = Random(230)
    limits = [0, 1e-22, 1e-17, 1e-13, 1e-6, .01/math.log(2), .5/math.log(2),
              1, 2, 80, 500, 1e4, 1e22, 1e300]
    for dt in limits + [10**rng.uniform(-8, 3) for _ in range(120)]:
        for scale in [1e-300, 1e-9, 1e-2, 1, 1e6, 1e90, 1e307]:
            for trio in [(0, 0, 1), (1, 1, 1), (-1, 1, 1), (1, 1, -1),
                         (1, 0, 0), (0, 1, 0), (0, 1, -1),
                         tuple(rng.uniform(-1, 1) for _ in range(3))]:
                yield [x*scale for x in trio] + [dt, 1]


def main():
    root = Path(__file__).resolve().parents[3]
    inputs = list(cases())
    source = """import {followLine} from './skills/realism-lab/scripts/follow.mjs'
import fs from 'node:fs'
const cases = JSON.parse(fs.readFileSync(0, 'utf8'))
console.log(JSON.stringify(cases.map(a => followLine(...a))))"""
    raw = subprocess.check_output(['node', '--input-type=module', '-e', source],
                                  cwd=root, input=json.dumps(inputs).encode('utf8'))
    # JavaScript may print a large double in integer notation.
    out = json.loads(raw, parse_int=float)
    assert len(out) == len(inputs)
    with localcontext() as ctx:
        ctx.prec = 100
        worst = D(0)
        for params, value in zip(inputs, out):
            x, a, b, dt, half = map(D, params)
            u = D(2).ln() * dt / half
            if u:
                q = (-u).exp()
                reference = x*q + a*((1-q)/u-q) + b*(1-(1-q)/u)
            else:
                reference = x
            error = abs(reference-D(value)) / max(abs(x), abs(a), abs(b))
            assert error < D('1e-14'), params
            worst = max(error, worst)
    print(len(inputs), 'calls. Maximum absolute error / largest input position', f'{worst:.3E}')


if __name__ == '__main__':
    main()
