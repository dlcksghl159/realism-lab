// Optional independent raster check. Exercise the real scanline printer at its default origin.
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
function records(name) {
  const [header, ...rows] = read(name).trim().split(/\r?\n/).map(line => line.split('\t'))
  return rows.map(row => Object.fromEntries(header.map((k, i) => [k, row[i]])))
}
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ offline: true })
  for (const name of ['print', 'loom']) {
    await page.addScriptTag({ content: read('../shuttle/' + name + '.js') })
  }
  const counts = await page.evaluate(({ probes, edges, trials }) => {
    const saved = new Map(), art = new Map()
    const diff = (a, b) => Math.abs(a - b)
    function sample(view, speed, n, tile, rule, style) {
      const key = [view, speed, n, tile, rule, style].join('-')
      if (saved.has(key)) return saved.get(key)
      const upper = !['opaque', 'original'].includes(style)
      const solid = !['raised', 'original'].includes(style)
      function raster(frame, sign) {
        const shot = [view, speed, frame].join('-')
        if (!art.has(shot)) art.set(shot, LoomArt.draw(view, speed, frame))
        const original = art.get(shot)
        const base = original.paint
        const block = new Press.Block(original.view)
        block.paint.set(base)
        block.plane(1, true)
        if (style === 'band') block.rect(128 | 16, 40, -5, 58, 0)
        const mark = []
        if (sign) {
          const y = upper ? -4 : -1
          block.rect(solid ? 16 : 11, 48, y, 51, y+3)
          for (let j = 0; j < 3; j++) {
            const x = 48 + (sign === 'falling' ? j : 2-j)
            block.rect(solid ? 0 : 5, x, y+j, x+1, y+j+1)
          }
        }
        for (let p = 0; p < base.length; p++) {
          if ((base[p] >> 6) !== 2) block.paint[p] = base[p]
          else if (sign && !(block.paint[p] & 128)) mark.push(p)
        }
        return { bits: block.print(tile, rule), mark }
      }
      const a = raster(n, 'falling'), b = raster(n, 'rising')
      const distance = (x, y) => a.mark.reduce((sum, p) => sum + (x[p] ^ y[p]), 0)
      const tones = x => a.mark.reduce((sum, p) => sum + x[p], 0)
      const result = { h: distance(a.bits, b.bits), w: diff(tones(a.bits), tones(b.bits)) }
      if (['print', 'band'].includes(style)) {
        const before = raster(n-1).bits, after = raster(n+1).bits
        result.falling = [distance(a.bits, before), distance(a.bits, after)]
        result.rising = [distance(b.bits, before), distance(b.bits, after)]
        result.in = diff(result.falling[0], result.rising[0])
        result.out = diff(result.falling[1], result.rising[1])
      }
      saved.set(key, result)
      return result
    }
    for (const row of [...probes, ...edges, ...trials]) {
      for (const i of [1, 2]) {
        const actual = sample(row.view || 'turn', +(row.speed || 5), +row.frame + (i-1)*8,
          row.tile || 'twill', row.rule, row.case || row.surface)
        const check = (name, value) => {
          const field = row[name + i]
          const expected = row.answer ? +field : parseInt(field[0], 16)
          if (value !== expected) throw Error(JSON.stringify({ row, name, i, value, expected }))
        }
        if (row.answer) {
          const [start, end] = actual[i === 1 ? row.first : row.second]
          check('in', start)
          check('out', end)
        } else {
          for (const name of (row.surface ? ['h', 'w', 'in', 'out'] : ['h', 'w'])) {
            check(name, actual[name])
          }
        }
      }
    }
    return { first: probes.length, followup: edges.length, trials: trials.length }
  }, { probes: records('probes.tsv'), edges: records('edges.tsv'), trials: records('protocol.tsv') })
  console.log('Verified scanline patches at the displayed origin.', counts)
} finally {
  await browser.close()
}
