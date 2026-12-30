// Playwright is the stage. Send the rendered PNGs to a local encoder in order.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { frames, cuts, width, height, fps } from './timeline.mjs'
import assert from 'node:assert/strict'
const args = process.argv.slice(2),
  option = (k, v) => args.find((s) => s.startsWith('--' + k + '='))?.split('=')[1] ?? v
const out = option('out', '.local/wake/film')
const selected = option('only', '')
const record = args.includes('--record')
const pilot = args.includes('--pilot')
const tone = args.includes('--tone')
const disk = Number(option('disk', 0))
const chroma = Number(option('chroma', 100))
assert.ok(chroma >= -100 && chroma <= 100)
assert.ok(disk >= 0 && disk <= 1)
const crops = ['frame\tside\tx\ty\tu\tv']
const gpu = args.includes('--d3d11')
const scale = Number(option('scale', 1))
const samples = Number(option('samples', 3))
const langs = option('lang', 'en,ko').split(',')
const zones = args.includes('--zones')
const crf = Number(option('crf', 16))
assert.ok(Number.isInteger(crf) && crf > 0 && crf < 51)
assert.ok(langs.every((l) => l === 'en' || l === 'ko') && new Set(langs).size === langs.length)
assert.ok([1, 1.5, 2].includes(scale) && [1, 3, 5, 7].includes(samples))
const stills = selected
  ? selected.split(',').map(Number)
  : [70, 136, 282, 509, 510, 615, 792, 870, 1001, 1106, 1230, 1406, 1558, 1590, 1835]
if (zones && record) for (let t = 1320; t < 1590; t++) if (!stills.includes(t)) stills.push(t)
assert.ok(stills.every((f) => Number.isInteger(f) && f >= 0 && f < frames))
const fonts = Object.fromEntries(
  ['barlow', 'fraunces', 'instrument', 'pretendard'].map((key) => [
    key,
    'data:font/woff2;base64,' + readFileSync('docs/fonts/' + key + '.woff2', 'base64'),
  ]),
)
const js = (
  await build({
    entryPoints: ['studies/wake/film/stage.mjs'],
    bundle: true,
    globalName: 'Wake',
    loader: { '.glsl': 'text' },
    format: 'iife',
    write: false,
  })
).outputFiles[0].text
mkdirSync(out, { recursive: true })
const b = await chromium.launch({
  channel: 'chromium',
  args: gpu
    ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const issues = [],
  tracks = []
function open(lang) {
  const dest = join(out, lang + '.mp4')
  if (existsSync(dest)) throw Error('Use a fresh directory for a new recording')
  const encoder = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-n',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'png',
      '-i',
      'pipe:0',
      '-vf',
      'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-an',
      '-vcodec',
      'libx264',
      '-threads',
      '6',
      '-preset',
      'slow',
      '-crf',
      String(crf),
      ...(zones ? ['-x264-params', 'zones=0,239,b=0.70/1320,1679,b=3.05/1680,1919,b=0.70'] : []),
      '-g',
      String(2 * fps),
      '-force_key_frames',
      cuts.map((i) => i / fps).join(','),
      '-movflags',
      '+faststart',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      dest,
    ],
    { windowsHide: true, stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const done = once(encoder, 'close')
  encoder.stdin.on('error', (e) => issues.push(e.message))
  return { lang, encoder, done }
}
const frameList = record ? Array.from({ length: frames }, (_, i) => i) : stills
const previous = {}
try {
  const p = await b.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => issues.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  await p.addScriptTag({ content: js })
  const meta = await p.evaluate(
    async ([f, n, s, d, pilot, chroma, tone]) => {
      const shot = (window.shot = await Wake.stage(f, n, s, d, pilot, chroma, tone))
      const gl = shot.gl,
        info = gl.getExtension('WEBGL_debug_renderer_info')
      return {
        driver: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'webgl2',
        scores: shot.stats,
      }
    },
    [fonts, samples, scale, disk, pilot, chroma, tone],
  )
  console.log(meta)
  if (gpu) assert.doesNotMatch(meta.driver, /swiftshader|basic render driver/i)
  if (record) for (const lang of langs) tracks.push(open(lang))
  const begin = performance.now()
  for (const i of frameList) {
    const still = stills.includes(i)
    const data = await p.evaluate(
      ([frame, langs, still]) => {
        const m = window.shot,
          d = m.render(frame),
          files = {}
        if (!d.repeat || still || d.q.local < 4.5)
          for (const lang of langs) files[lang] = m.edition(d, lang).toDataURL()
        if (still) files.clean = m.edition(d, 'en', 'clean').toDataURL()
        return { files, geometry: still ? d.views.map((v) => v.pair) : [] }
      },
      [i, langs, still],
    )
    assert.deepEqual(issues, [])
    for (const [iSide, pair] of data.geometry.entries())
      crops.push(
        [
          i,
          iSide,
          ...pair.flatMap(([x, y]) => [Math.round(x) + (iSide * width) / 2, Math.round(y)]),
        ].join('\t'),
      )
    for (const [lang, url] of Object.entries(data.files)) {
      const file = Buffer.from(url.split(',')[1], 'base64')
      assert.equal(file.readUInt32BE(16), width)
      assert.equal(file.readUInt32BE(20), height)
      assert.equal(file.toString('ascii', file.length - 8, file.length - 4), 'IEND')
      if (still) writeFileSync(join(out, i + '-' + lang + '.png'), file)
      previous[lang] = file
    }
    for (const { encoder, lang } of tracks)
      if (!encoder.stdin.write(previous[lang])) await once(encoder.stdin, 'drain')
    if (i % 60 === 0 || still) console.log(i, ((performance.now() - begin) / 1e3).toFixed(1) + 's')
  }
  writeFileSync(join(out, 'points.tsv'), crops.join('\n') + '\n')
  for (const { encoder } of tracks) encoder.stdin.end()
  for (const { done } of tracks) assert.equal((await done)[0], 0)
  assert.deepEqual(issues, [])
} finally {
  for (const { encoder } of tracks) if (encoder.exitCode === null) encoder.kill()
  await b.close()
}
