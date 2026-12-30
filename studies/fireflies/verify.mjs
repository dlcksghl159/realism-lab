// Optional browser and visual checks. Use --render only to replace the two WebPs.
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const local = name => new URL(name, import.meta.url)
const useGPU = process.argv.includes('--d3d11')
const browser = await chromium.launch({
  args: useGPU ? ['--use-angle=d3d11', '--enable-gpu'] : ['--use-angle=swiftshader']
})

async function open(options) {
  const page = await browser.newPage(options)
  const errors = []
  page.on('pageerror', error => errors.push(String(error)))
  page.on('request', request => {
    if (!request.url().startsWith('file:')) errors.push(request.url())
  })
  await page.goto(local('index.html').href)
  assert.deepEqual(errors, [])
  return { page, errors }
}

function python(arg, data) {
  return JSON.parse(execFileSync('python', ['-B', '-S', fileURLToPath(local('probe.py')), ...arg],
    { maxBuffer: 5e6, input: data ? JSON.stringify(data) : undefined }))
}

async function compare(page) {
  const {bad, renderer, hdr, count, max} = await page.evaluate(async frames => {
    const gl = painter.gl
    const renderer = gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    const bad = []
    let max = 0
    for (const [o, compressed] of frames) {
      const data = painter.draw({...o, measure: true})
      const raw = Uint8Array.from(atob(compressed), x => x.charCodeAt(0))
      const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))
      const ref = new Uint8Array(await new Response(stream).arrayBuffer())
      if (gl.getError() || ref.length !== 320 * 180 * 2) throw Error('Unexpected readback')
      let errors = 0
      for (let i = 0; i < 320 * 180; i++) {
        for (let g = 0; g < 2; g++) {
          const expected = ref[2*i + g], actual = data[4*i + g]
          if (expected !== actual) {
            bad.push([o.angle, o.post, o.drop, o.mode, i%320, 179-Math.floor(i/320), g, expected, actual])
            errors++
            if (bad.length > 1000) throw Error('Large probe mismatch')
          }
        }
      }
      max = Math.max(errors, max)
    }
    return {bad, renderer, hdr: painter.hdr, count: frames.length, max}
  }, python([]))
  console.log(renderer, browser.version(), hdr ? 'RGBA16F art' : 'RGBA8 art')
  assert.equal(count, 780)
  const distances = python(['--edges'], bad)
  const positions = new Set()
  const columns = 'angle_deg post_m drop_m mode col row swarm predicted drawn nearest_edge distance_px'
  const rows = [columns.replaceAll(' ', '\t')]
  for (let i = 0; i < bad.length; i++) {
    const diff = bad[i], [edge, distance] = distances[i]
    positions.add([diff[0], diff[1], diff[2], ...diff.slice(4, 7), edge, distance].join(' '))
    rows.push([...diff, edge, distance].join('\t'))
    assert.ok(distance < 0.05, 'Interior disagreement ' + diff.join(' '))
  }
  if (process.argv.includes('--record')) {
    await writeFile(local(useGPU ? 'd3d11.tsv' : 'swiftshader.tsv'), rows.join('\n') + '\n')
  }
  console.log(count, 'frames,', bad.length, 'pixel-channel differences, worst frame', max)
  if (bad.length) {
    console.log('angle post drop column row swarm edge distance_px')
    console.log([...positions].join('\n'))
  }
}

async function render(page) {
  const frames = await page.evaluate(() => {
    const source = document.createElement('canvas')
    const output = document.createElement('canvas')
    const engine = makePond(source)
    if (!engine.hdr) throw Error('The published render uses a float surface')
    source.width = 1280
    source.height = 720
    engine.draw({mode: 'late', scale: 2})
    const poster = source.toDataURL('image/webp', 0.96)
    source.width = 1920
    source.height = 1080
    const w = 572, h = 266, gap = 8
    output.width = 2*w + gap
    output.height = 3*h + 2*gap
    const pen = output.getContext('2d')
    pen.fillStyle = '#0b1923'
    pen.fillRect(0, 0, output.width, output.height)
    function panel(i, mode, x, y, post = 0, drop = 0) {
      engine.draw({mode, post, drop, scale: 2})
      pen.drawImage(source, x, y, w, h, (i%2)*(w+gap), Math.floor(i/2)*(h+gap), w, h)
    }
    panel(0, 'range', 950, 225)
    panel(1, 'late', 950, 225)
    panel(2, 'overlay', 950, 225, 1.6)
    panel(3, 'late', 950, 225, 1.6)
    panel(4, 'center', 340, 592, 0, pond.drop)
    panel(5, 'clip', 340, 592, 0, pond.drop)
    return {'poster.webp': poster, 'pairs.webp': output.toDataURL('image/webp', 0.97)}
  })
  for (const [name, url] of Object.entries(frames)) {
    assert.ok(url.startsWith('data:image/webp;base64,'))
    await writeFile(local(name), Buffer.from(url.split(',')[1], 'base64'))
    console.log('Saved', name)
  }
}

async function walkthrough(page, touch) {
  const active = page.locator('canvas')
  assert.ok(await active.isVisible())
  async function expect(wrong, blocked) {
    await page.waitForFunction(([w, b]) => document.getElementById('errors').textContent === w &&
      document.getElementById('covered').textContent === b, [wrong, blocked].map(x => x.toLocaleString('en-US')))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  const select = async selector => {
    const loc = page.locator(selector)
    if (touch) await loc.tap()
    else await loc.press('Space')
  }
  await expect(829, 0)
  await select('#compare')
  await expect(0, 0)
  await select('#compare')
  await expect(829, 0)
  if (touch) await select('[value=late]')
  else await page.locator('[value=range]').press('ArrowDown')
  await expect(0, 0)
  await page.locator('#post').press('End')
  await expect(0, 551)
  await select('[value=overlay]')
  await expect(551, 551)
  await page.locator('#angle').press('End')
  await page.locator('#post').press('Home')
  await expect(495, 495)
  await select('[value=late]')
  await expect(0, 495)
  await select('#lower')
  await expect(670, 485)
  await select('[value=clip]')
  await expect(0, 485)
  await select('#restore')
  await expect(829, 0)
  await select('summary')
  assert.ok(await page.locator('.explain').isVisible())
  console.log(touch ? 'Touch and keys' : 'Keys', page.viewportSize())
}

try {
  const { page, errors } = await open({viewport: {width: 1360, height: 880}})
  await walkthrough(page, false)
  if (process.argv.includes('--render')) await render(page)
  await compare(page)
  assert.deepEqual(errors, [])
  await page.close()
  for (const [width, textSize] of [[320, 100], [390, 100], [768, 100], [320, 200], [375, 200]]) {
    const height = textSize === 200 ? 790 : 844
    const { page, errors } = await open({viewport: {width, height}, hasTouch: true, isMobile: true})
    await page.evaluate(n => { document.documentElement.style.fontSize = n + '%' }, textSize)
    await walkthrough(page, true)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(errors, [])
    await page.close()
  }
  const fallback = await open({javaScriptEnabled: false})
  assert.ok(await fallback.page.locator('#still img').isVisible())
  assert.equal(await fallback.page.locator('#still img').evaluate(el => el.naturalWidth), 1280)
  assert.ok(await fallback.page.locator('form').isHidden())
  await fallback.page.close()
} finally {
  await browser.close()
}
