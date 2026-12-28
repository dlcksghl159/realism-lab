/** Replay the locked paths with the actual guide layout. Measure two independent layers. */
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { gunzipSync, gzipSync } from 'node:zlib'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
const base = new URL('route/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const entry = await build({
  entryPoints: ['studies/route/arrow.js'],
  // Leave the locked layout experiment on disk intact. Observe the two DOM
  // layouts at the original call sites, before the hand-off to the next frame.
  plugins: [
    {
      name: 'inspect-guide',
      setup(builder) {
        builder.onLoad({ filter: /[\\/]wayfinding\.js$/ }, async ({ path }) => {
          let contents = (await readFile(path, 'utf8')).replaceAll('\r\n', '\n')
          for (const [before, after] of [
            [
              'window.measure = async ({ device, path, look }) => {',
              'window.measure = async ({ device, path, look }, inspect) => {',
            ],
            ...[
              ['old', 'before'],
              ['applied', 'after'],
            ].map(([value, side]) => {
              const site = '    const ' + value + ' = mark()'
              return [
                site,
                site +
                  "\n    if (inspect && old && g.carrying) inspect(stage, frame, '" +
                  side +
                  "', " +
                  value +
                  ')',
              ]
            }),
          ]) {
            assert.equal(contents.split(before).length, 2)
            contents = contents.replace(before, after)
          }
          return { contents, loader: 'js' }
        })
      },
    },
  ],
  bundle: true,
  write: false,
  format: 'esm',
  target: 'es2022',
})
const history = JSON.parse(
  gunzipSync(await readFile(new URL('markers-release.json.gz', import.meta.url))),
)
const format = process.argv.includes('--test')
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--ignore-gpu-blocklist'],
})
const data = { browser: browser.version(), samples: [], checks: [] }
const errors = []
const sizes = [...new Set(history.shots.map((s) => s.w))]
const local = new URL('../../.local/route/probe/', import.meta.url)
await mkdir(local, { recursive: true })
try {
  for (const w of format ? sizes : [1248]) {
    const group = history.shots.filter((s) => s.w === w)
    const h = group[0].h
    const p = await browser.newPage({
      deviceScaleFactor: 1,
      locale: 'en-US',
      viewport: { width: w, height: h },
    })
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(e.message)
    })
    await p.route('**/route/route.js', (r) =>
      r.fulfill({ contentType: 'text/javascript', body: Buffer.from(entry.outputFiles[0].contents) }),
    )
    await p.goto(base.href)
    await p.waitForFunction(() => window.arrow !== undefined, null, { timeout: 65000 })
    for (const hist of format ? group : group.filter((f) => f.look === 'normal' && f.path === 'jump')) {
      const { path, device, look } = hist
      const { rows, actual } = await p.evaluate((opts) => window.arrow(opts), { path, device, look })
      assert.equal(actual.rows.length, hist.rows.length)
      let drift = 0
      for (const [i, r] of actual.rows.entries()) {
        const ref = hist.rows[i]
        assert.equal(r[0], ref[0])
        assert.equal(r[1], ref[1])
        for (const k of [4, 5]) {
          assert.equal(!!r[k], !!ref[k])
          if (r[k]) drift = Math.max(drift, ...r[k].flat().map((n, j) => Math.abs(n - ref[k].flat()[j])))
        }
      }
      const summary = rows.filter((r) => r[1]?.[4] > 0)
      console.log(
        w,
        path,
        look,
        rows.length,
        summary.length,
        summary.filter((r) => r[1][1] === 0).length,
        'max drift',
        drift,
      )
      data.samples.push({ w, h, path, device, look, drift, rows })
    }
    const tests = await p.evaluate(() => window.proofRows())
    await p.addStyleTag({
      content: `
    html,body{background:black!important}
    body *{visibility:hidden!important;animation:none!important;transition:none!important}
    #guide,#guide .bearing,#guide .plate{visibility:visible!important;opacity:1!important;box-shadow:none!important;filter:none!important}
    #guide{isolation:isolate}
    #guide .plate{background:red!important;border-color:red!important}
    #guide .bearing{mix-blend-mode:screen}
    #guide .bearing:before{background:lime!important}`,
    })
    for (const [i, { f, side, box }] of tests.entries()) {
      const ref = await p.evaluate((i) => window.proofArrow(i), i)
      const image = await p.screenshot({ clip: box })
      if (i === 0 || f === 130) await writeFile(new URL(w + '-' + i + '.png', local), image)
      const url = 'data:image/png;base64,' + image.toString('base64')
      const check = await p.evaluate((pair) => window.proofDiff(...pair), [url, ref])
      data.checks.push({ w, f, side, check })
    }
    console.log('art', tests.length, data.checks.at(-1)?.check)
    const targets = await p.evaluate(() => window.candidates())
    const measures = []
    for (const [i, { key, box }] of targets.entries()) {
      await p.evaluate((i) => window.showGuide(i), i)
      const image = await p.screenshot({ clip: box })
      const url = 'data:image/png;base64,' + image.toString('base64')
      const res = await p.evaluate(([i, url]) => window.overlap(i, url), [i, url])
      measures.push([key, ...res])
    }
    console.log(
      'Browser',
      w,
      measures.length,
      'hit',
      measures.filter((a) => a[2][2]).length,
      'arrow only',
      measures.filter((a) => a[2][2] && !a[2][0]).length,
    )
    ;(data.screen ??= []).push(...measures)
    if (w === 1248) {
      const loupe = await p.evaluate(() => window.loupe)
      assert.equal(Object.keys(loupe).length, 2)
      const path = process.argv.includes('--detail')
        ? new URL('../../docs/media/route/loupe.json', import.meta.url)
        : new URL('loupe.json', local)
      await writeFile(path, JSON.stringify(loupe) + '\n')
    }
    await p.close()
  }
} finally {
  await browser.close()
}
assert.deepEqual(errors, [])
const dest = new URL('arrow.json.gz', import.meta.url)
const bytes = gzipSync(Buffer.from(JSON.stringify(data)), { level: 9 })
if (format && process.argv.includes('--write')) await writeFile(dest, bytes)
else await writeFile(new URL('arrow.json.gz', local), bytes)
