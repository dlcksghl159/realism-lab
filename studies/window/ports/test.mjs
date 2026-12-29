import { visibleID } from './visible.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
let n = 0
for (const row of (await readFile('cases.txt', 'utf8')).trim().split('\n')) {
  const [answer, w, h, pitch, x, y, r, l, p, t, ...ids] = row.split(' ').map(Number)
  assert.equal(visibleID(Int32Array.from(ids), w, h, pitch, x, y, r, l, p, t), answer, 'Sample ' + n)
  n++
}
console.log('JavaScript passed', n)
