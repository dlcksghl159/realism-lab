import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { paint, W, gray } from '../../web/rowan/paint.mjs'
import { chosen, render, plants } from '../../web/rowan/hedge.mjs'
import { reduce, badge, frame, overlay } from '../../web/rowan/grid.mjs'

function area(changed, w) {
  let biggest = 0
  while (changed.size) {
    const stack = [changed.values().next().value]
    let n = 0
    while (stack.length) {
      const a = stack.pop()
      if (!changed.delete(a)) continue
      n++
      stack.push(a - w, a + w)
      if (a % w) stack.push(a - 1)
      if (a % w < w - 1) stack.push(a + 1)
    }
    biggest = Math.max(biggest, n)
  }
  return biggest
}

const pack = process.argv.includes('--reserve')
const stats = new Map()
const tags = paint()
plants.forEach((_, i) => chosen(tags, i))
for (const reverse of [false, true])
  for (const wind of [0, 1, 2, 3]) {
    const start = { reverse, wind, normal: false, marks: 63, late: true }
    for (const layout of pack ? ['reserve'] : ['stamp', 'separate']) {
      const setup = { ...start, policy: 'hue', marks: layout === 'stamp' ? 63 : 0 }
      const green = render({ ...setup, ripe: 0 })
      const red = render({ ...setup, ripe: 63 })
      const single = plants.map((_, i) => render({ ...setup, ripe: 1 << i }))
      for (const step of pack ? [3, 4] : [3, 4, 6]) {
        const w = W / step
        for (let u = 0; u < step; u++)
          for (let v = 0; v < step; v++) {
            const renderGrid = (src, ripe) =>
              overlay(reduce(src, step, u, v), { ripe, marks: 63 }, layout, step, u, v)
            const clean = renderGrid(green, 0)
            const ready = renderGrid(red, 63)
            const hue = reduce(red, step, u, v)
            if ((u === 0 && v === 0) || wind === 3)
              assert.deepEqual(ready, frame({ ...start, step, u, v, layout, ripe: 63, policy: 'star' }))
            const selected = reduce(tags.pixels, step, u, v)
            if (layout !== 'stamp') {
              selected.fill(0)
              overlay(selected, { ripe: 0, marks: 63 }, layout, step, u, v)
              overlay(hue, { ripe: 0, marks: 63 }, layout, step, u, v)
            }
            const ownership = new Map()
            for (const [i, { x, y }] of plants.entries()) {
              const own = renderGrid(single[i], 1 << i)
              const diff = new Set()
              const outside = (k) => {
                const px = (k % w) * step + u,
                  py = Math.floor(k / w) * step + v
                return px < x - 25 || px + step > x + 25 || py < y - 30 || py + step > y + 22
              }
              let edits = 0,
                over = 0,
                loss = 0,
                collision = 0,
                spill = 0
              for (let k = 0; k < own.length; k++) {
                if (own[k] === clean[k]) continue
                assert.equal(own[k], ready[k])
                if (ownership.has(k)) throw Error('Two states claim a pixel')
                ownership.set(k, i)
                if (Math.abs(gray(own[k]) - gray(clean[k])) >= 48) diff.add(k)
                if (selected[k] && selected[k] !== own[k]) loss++
                if (outside(k)) spill++
              }
              const aim = badge(i, 'ripe', step, u, v, layout)
              const marks = layout !== 'stamp' ? badge(i, 'selected', step, u, v, layout) : []
              for (const [k] of aim) {
                if (hue[k] !== ready[k]) edits++
                if (marks.some(([m]) => m === k)) collision++
              }
              for (const [k] of [...aim, ...marks]) if (outside(k)) over++
              const group = [+reverse, layout, step].join('\t')
              const a = stats.get(group) ?? [0, 0, 0, 0, 0, 0, 0, 0, 0, 999]
              const n = area(diff, w)
              a[0]++
              a[1] += +(n < 4)
              a[2] += +(loss > 0)
              a[3] += loss
              a[4] += +(over > 0)
              a[5] += over
              a[6] += edits
              a[7] += +(collision > 0)
              a[8] += +(spill > 0)
              a[9] = Math.min(a[9], n)
              stats.set(group, a)
            }
            for (let k = 0; k < clean.length; k++) if (ready[k] !== clean[k]) assert(ownership.has(k))
          }
      }
    }
  }
const src =
  [
    'other layout step count missed spoiled lost outside pixels edits overlap spill minimum'
      .split(' ')
      .join('\t'),
    ...[...stats].map(([s, v]) => s + '\t' + v.join('\t')),
  ].join('\n') + '\n'
if (pack) {
  for (let i = 0; i < 6; i++)
    for (let v = 0; v < 6; v++) assert.throws(() => badge(i, 'ripe', 6, 0, v, 'reserve'), /larger/)
}
const target = new URL(pack ? './reserve.tsv' : './mini.tsv', import.meta.url)
if (process.argv.includes('--record')) writeFileSync(target, src, { flag: 'wx' })
assert.equal(readFileSync(target, 'utf8').replaceAll('\r\n', '\n'), src)
console.log(src)
