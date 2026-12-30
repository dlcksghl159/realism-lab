import { chromium, firefox, webkit } from 'playwright'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
const engine = process.argv[2] || 'chromium'
const software = process.argv.includes('--software')
const pilot = process.argv.includes('--pilot')
const output = process.argv.indexOf('--out')
const bundle = await build({
  entryPoints: ['studies/wake/probe.mjs'],
  bundle: true,
  globalName: 'Grid',
  format: 'iife',
  loader: { '.glsl': 'text' },
  write: false,
})
const b = await { chromium, firefox, webkit }[engine].launch(
  engine === 'chromium'
    ? {
        channel: 'chromium',
        args: software
          ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
          : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
      }
    : {},
)
const p = await b.newPage()
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const data = { engine, runtime: await b.version(), software, count: pilot ? 3 : 96, series: [] }
try {
  await p.addScriptTag({ content: bundle.outputFiles[0].text })
  for (const old of [true, false])
    for (const d of [15, 64]) {
      const result = await p.evaluate(({ old, d, count }) => Grid.probe(old, d, count), {
        old,
        d,
        count: data.count,
      })
      if (result === null) {
        console.log(engine, 'No WebGL 2 context')
        process.exitCode = 2
        break
      }
      assert.equal(result.length, 8 * data.count)
      data.series.push({ old, d, result })
      const vals = result.flatMap(([, , , rows]) => rows)
      console.log(
        engine,
        data.runtime,
        old ? 'pilot filter' : 'contact strip',
        d,
        vals.length,
        ...vals[0].map((_, k) => Math.max(...vals.map((v) => v[k]))),
      )
    }
  assert.deepEqual(errors, [])
  if (!process.exitCode && output > 0) {
    const path = process.argv[output + 1]
    assert(/^\.local\/wake\/[A-Za-z0-9_.-]+\.json$/.test(path) && !path.includes('..'))
    await writeFile(path, JSON.stringify(data) + '\n')
  }
} finally {
  await b.close()
}
