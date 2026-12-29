// Repeated, isolated shutter commands. No input device or display latency.
import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { instrument } from './capture.mjs'

const site = new URL('reed/?test&direct', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const gpu = process.argv.includes('--d3d11')
const short = process.argv.includes('--quick')
const b = await chromium.launch(
  gpu
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
)
const rows = []
const paths = ['canvas', 'direct', 'bitmap', 'pack']
const measures = ['color', 'id', 'read', 'sync', 'png', 'observed', 'later', 'fetch']
const order = [0, 1, 7, 2, 6, 3, 5, 4]
try {
  console.log(b.version())
  for (const [width, height] of [
    [640, 360],
    [1440, 900],
    [1920, 1080],
  ]) {
    const p = await b.newPage({ viewport: { width, height } })
    await p.goto(site.href)
    await p.waitForFunction(() => window.advanceTime)
    await p.evaluate(instrument)
    const data = []
    for (let i = -8; i < (short ? 8 : 40); i++) {
      const group = []
      for (const [index, n] of order.entries()) {
        const treatment = (n + i + 8) % 8
        const arm = paths[treatment % 4],
          immediate = treatment < 4
        const time = 120 + Math.max(0, i) * 267
        const t = await p.evaluate((opts) => window.trial(opts), { arm, time, immediate })
        assert(t.width === width && t.height === height && t.time === time + 48)
        assert(t.values.every((v) => Number.isFinite(v) && v >= 0))
        assert.equal(t.deferred, !immediate)
        group.push(t)
        if (i >= 0) data.push(t)
        rows.push([
          width,
          height,
          i,
          index,
          arm,
          Number(t.deferred),
          t.time,
          t.headline,
          t.different,
          ...t.values.map((n) => n.toFixed(2)),
        ])
      }
      assert.equal(new Set(group.map((s) => s.headline)).size, 1)
    }
    for (const arm of paths)
      for (const deferred of [false, true]) {
        const list = data.filter((d) => d.arm === arm && d.deferred === deferred)
        const summary = measures.map((name, i) => {
          const v = list.map((d) => d.values[i]).sort((a, b) => a - b)
          return name + ' ' + [0.5, 0.95].map((f) => v[Math.ceil(f * v.length) - 1].toFixed(1)).join('/')
        })
        console.log(
          width,
          arm,
          deferred ? 'async' : 'sync',
          ...summary,
          'max errors',
          Math.max(...list.map((d) => d.different)),
        )
      }
    await p.close()
  }
} finally {
  await b.close()
}
const output = process.argv.find((s) => s.endsWith('.csv'))
if (output)
  await writeFile(
    output,
    'width,height,block,slot,arm,deferred,clock_ms,headline,different,' +
      measures.map((k) => k + '_ms').join(',') +
      '\n' +
      rows.map((d) => d.join(',')).join('\n') +
      '\n',
  )
