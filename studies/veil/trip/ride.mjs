// MIT. Measure the scene modules in a fresh, offline Chrome page. No screenshots.
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const options = process.argv.slice(2)
if (options.some(x => x !== '--write' && x !== '--reverse')) throw new Error('Unknown option')
const reverse = options.includes('--reverse')
if (reverse && options.includes('--write')) throw new Error('Keep the forward run as reference')

const sources = [
  ['forward', 'harbor/road.mjs', 'createHarbor'],
  ['side', 'shore/side.mjs', 'createShore']
]

const header = ['scene', 'near', 'start', 'offset', 'mode', 'on', 'off', 'post',
  'post_rgb', 'residual', 'opposed', 'r', 'g', 'b']

const lines = [header.join('\t')]
const info = {node: process.version}
const browser = await chromium.launch({channel: 'chrome'})
try {
  info.chrome = browser.version()
  for (const [scene, file, name] of sources) {
    const url = new URL('../../../web/veil/' + file, import.meta.url)
    const code = (await readFile(url, 'utf8')).replace(/\r\n/g, '\n')
    if (/^\s*import\b/m.test(code)) throw new Error('Use a standalone renderer')
    const digest = createHash('sha256').update(code).digest('hex')
    info[scene] = digest
    const page = await browser.newPage({offline: true, serviceWorkers: 'block'})
    let requests = 0
    const errors = []
    page.on('request', () => { requests++ })
    page.on('pageerror', e => errors.push(e.message))
    await page.route('**/*', route => route.abort())
    await page.addScriptTag({type: 'module', content: code + '\nwindow.makeRide = ' + name})
    await page.waitForFunction(() => typeof window.makeRide === 'function')
    const rows = await page.evaluate(replay, {scene, reverse})
    if (requests || errors.length) throw new Error('Unexpected request or error ' + errors.join(', '))
    for (const row of rows) lines.push(header.map(key => row[key]).join('\t'))
    await page.close()
  }
} finally {
  await browser.close()
}

const result = ['# ' + JSON.stringify(info), ...lines].join('\n') + '\n'
if (options.includes('--write')) {
  await writeFile(new URL('ride.tsv', import.meta.url), result)
} else {
  process.stdout.write(result)
}

function replay({scene, reverse}) {
  function check(condition, why) {
    if (!condition) throw new Error(scene + ' ' + why)
  }
  const w = 960, h = 540, pixels = w * h
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const {draw, model} = window.makeRide(canvas)
  const ctx = canvas.getContext('2d')
  const attributes = ctx.getContextAttributes()
  check(attributes.colorSpace === 'srgb' && attributes.willReadFrequently, 'context')
  check(model.cycle === 96 && model.postPitch === 8 && model.focal === 480, 'scale')
  check(model.width === w && model.height === h, 'dimensions')
  check(scene === 'forward' ? model.postPhase === 3.5 : model.leftPx(1, 4) === 120, 'markers')
  const unit = 1e6
  const value = Float64Array.from({length: 256}, (_, i) => {
    const v = i / 255
    return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
  })
  const red = value.map(x => x * .2126)
  const green = value.map(x => x * .7152)
  const blue = value.map(x => x * .0722)
  const diff = Uint32Array.from({length: 65536}, (_, i) =>
    Math.round(unit * Math.abs(value[i >> 8] - value[i & 255])))

  function read(distance, near, mode, posts) {
    draw({distance, near: Boolean(near), mode, posts})
    return ctx.getImageData(0, 0, w, h).data
  }

  function equal(a, b, why) {
    const p = new Uint32Array(a.buffer), q = new Uint32Array(b.buffer)
    check(p.length === pixels && q.length === pixels, 'byte count')
    for (let i = 0; i < pixels; i++) {
      if (p[i] !== q[i]) throw new Error(why + ' at pixel ' + i)
    }
  }

  function accumulator() {
    const previousOn = new Int32Array(pixels), previousOff = new Int32Array(pixels)
    // Follow-up. Keep the separate channel sums to explain RGB vs luminance.
    const sum = {on: 0, off: 0, post: 0, post_rgb: 0, residual: 0, opposed: 0, r: 0, g: 0, b: 0}
    function add(yes, no, step) {
      let on = 0, off = 0, post = 0, residual = 0, opposed = 0
      let dr = 0, dg = 0, db = 0
      let alpha = 255
      for (let k = 0, i = 0; k < pixels; k++, i += 4) {
        const a = yes[i], b = yes[i+1], c = yes[i+2]
        const d = no[i], e = no[i+1], f = no[i+2]
        alpha &= yes[i+3] & no[i+3]
        const u = Math.round(unit * (red[a] + green[b] + blue[c]))
        const v = Math.round(unit * (red[d] + green[e] + blue[f]))
        post += Math.abs(u - v)
        dr += diff[a*256 + d]
        dg += diff[b*256 + e]
        db += diff[c*256 + f]
        if (step) {
          const move = u - previousOn[k]
          const base = v - previousOff[k]
          const mark = move - base
          on += Math.abs(move)
          off += Math.abs(base)
          residual += Math.abs(mark)
          if (mark * base < 0) opposed += Math.min(Math.abs(mark), Math.abs(base))
        }
        previousOn[k] = u
        previousOff[k] = v
      }
      check(alpha === 255, 'partial alpha')
      check(on === off + residual - 2 * opposed, 'motion decomposition')
      sum.on += on
      sum.off += off
      sum.post += post
      sum.post_rgb += dr + dg + db
      sum.r += dr
      sum.g += dg
      sum.b += db
      sum.residual += residual
      sum.opposed += opposed
    }
    return {add, sum}
  }

  const rows = []
  const initial = read(2.5, 1, 'depth', true)
  const starts = [2.5, 8.5]
  for (const near of [1, 0]) for (const offset of [0, 24, 48, 72]) {
    for (const mode of ['uniform', 'depth']) {
      const windows = [accumulator(), accumulator()]
      for (let i = 0; i <= 15; ++i) {
        const t = (reverse ? 15 - i : i) / 15
        let baseline
        for (const index of (reverse ? [1, 0] : [0, 1])) {
          const distance = starts[index] + offset + t
          const a = read(distance, near, mode, reverse)
          const b = read(distance, near, mode, !reverse)
          const yes = reverse ? a : b, no = reverse ? b : a
          if (scene === 'forward' && !near) {
            if (baseline) equal(no, baseline, 'quiet deck repeated six metres later')
            baseline = no
          }
          windows[index].add(yes, no, i)
        }
      }
      for (const [j, {sum}] of windows.entries()) {
        check(Object.values(sum).every(Number.isSafeInteger), 'integer precision')
        rows.push({scene, near, start: starts[j], offset, mode, ...sum})
      }
    }
  }
  equal(initial, read(2.5, 1, 'depth', true), 'same pose after all draws')
  return rows
}
