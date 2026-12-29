/** Inspect the native playback samples with and without WebGL. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
const site = new URL('bench/', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
const manifest = JSON.parse(await readFile(new URL('../docs/bench/takes.json', import.meta.url)))
const errors = [],
  requests = []
const b = await openBrowser({
  args: [
    '--mute-audio',
    ...(process.argv.includes('--device')
      ? ['--use-angle=d3d11', '--ignore-gpu-blocklist']
      : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']),
  ],
})
const page = async (options = {}) => {
  const p = await b.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: 'reduce',
    ...options,
  })
  p.setDefaultTimeout(25000)
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()])
  })
  p.on('request', (r) => requests.push(r.url()))
  return p
}
async function fitted(p) {
  const overflow = await p.evaluate(async () => {
    await document.fonts.ready
    const offenders = []
    if (document.documentElement.scrollWidth > innerWidth + 1) offenders.push([innerWidth, 'page'])
    for (const e of document.querySelectorAll(
      'button,select,#result,.readout,.console,.window,.machine,.heading,.legend,.notes',
    )) {
      if (e.scrollWidth > e.clientWidth + 2)
        offenders.push([innerWidth, e.id || e.className || e.textContent, e.scrollWidth, e.clientWidth])
    }
    return offenders
  })
  assert.deepEqual(overflow, [])
}
try {
  const p = await page()
  const q = (s) => p.locator(s)
  const click = (s) => q(s).click()
  const text = (s) => q(s).textContent()
  // The two peaks can coincide in time. Wait for the metric as well as the timestamp.
  const sample = (val, metric) =>
    p.waitForFunction(
      ({ v, metric }) =>
        document.getElementById('time').value === String(v) &&
        (!metric || document.getElementById('result').textContent === metric),
      { v: val, metric },
    )
  await p.goto(site + '?flat')
  await p.waitForFunction(() => document.getElementById('status').textContent.includes('replay'))
  assert(!requests.some((x) => /stage\.js|\/gear\//.test(x)))
  assert.equal(await text('#gap'), '1.2534')
  assert(!(await q('#scene').isVisible()))
  const first = await q('#time').inputValue()
  await click('#full')
  assert.equal(await q('#time').inputValue(), first)
  assert.equal(await text('#gap'), '< 0.0001')
  await click('#pinned')
  assert.equal(await text('#count'), '618 keys')
  await click('#short')
  await click('#previous')
  await sample(first - 1)
  await click('#next')
  await sample(first)
  for (const [k, r] of Object.entries(manifest.takes)) {
    await q('#take').selectOption(k)
    assert.equal(await q('#goal').getAttribute('data-ok'), String(r.pass))
    await click('#surface')
    await sample(r.peaks[0], 'Vertex displacement')
    assert.equal((await text('#surface strong')).split(' ')[0], await text('#gap'))
    await click('#joint')
    await sample(r.peaks[1], 'Joint gap')
    assert.equal((await text('#joint strong')).split(' ')[0], await text('#gap'))
  }
  await q('#time').focus()
  await p.keyboard.press('Home')
  await sample(0)
  await p.keyboard.press('End')
  await sample(736)
  await click('#rate')
  assert.equal(await text('#rate'), '1/16×')
  await click('#play')
  await p.waitForFunction(() => document.getElementById('time').valueAsNumber < 736)
  await click('#play')
  assert.equal(await q('#play').getAttribute('aria-label'), 'Play')
  for (const [k, gap] of Object.entries({
    bend: '0.707',
    return: '1.000',
    longer: '0.000',
    straight: '0.000',
  })) {
    await click('[data-path=' + k + ']')
    await click('#half')
    assert.equal(await text('#error'), gap + ' units apart')
    await q('#scrub').focus()
    await p.keyboard.press('Home')
    assert.equal(await text('#error'), '0.000 units apart')
  }
  await click('#find')
  assert((await q('#shot').getAttribute('src')).endsWith('piston.webp'))
  for (const s of ['aligned', 'pinned', 'train', 'workshop']) {
    await click('[data-photo=' + s + ']')
    await p.waitForFunction((s) => {
      const img = document.getElementById('shot')
      return img.src.endsWith(s + '.webp') && img.complete && img.naturalWidth === 1440
    }, s)
  }
  const report = JSON.parse(
    await readFile(new URL('../studies/line/transfer/device.json', import.meta.url)),
  )
  const front = report.pairs.filter((r) => r.label === 'front' && r.name === 'large' && r.sort && !r.fit)
  assert.equal(front.length, 4)
  for (const item of front) {
    const mode = item.view,
      mip = item.mip ? 'mip' : 'linear'
    await click('[data-mode="' + mode + '"]')
    await click('[data-mip="' + mip + '"]')
    const note = await text('#sample-note')
    assert(
      note.startsWith(item.large.toLocaleString('en-US') + ' of ' + item.hits.toLocaleString('en-US')),
    )
    await p.waitForFunction(
      (src) => {
        const img = document.getElementById('map')
        return img.src.endsWith(src) && img.complete && img.naturalWidth === 1024
      },
      mode + '-' + mip + '.png',
    )
  }
  await click('[data-photo=film]')
  assert(await q('#clip').isVisible())
  const can = await q('#clip').evaluate((v) => Boolean(v.canPlayType('video/mp4; codecs="avc1.64001F"')))
  if (can) {
    const dimensions = await q('#clip').evaluate(async (v) => {
      v.muted = true
      await v.play()
      v.currentTime = 10.7
      return await new Promise((resolve) =>
        v.addEventListener(
          'seeked',
          () => {
            v.pause()
            resolve([v.videoWidth, v.videoHeight, v.duration])
          },
          { once: true },
        ),
      )
    })
    if (engine === 'webkit') {
      // This Windows build also returns the rendered size in videoWidth.
      const view = await q('#clip').boundingBox()
      assert(Math.abs(dimensions[0] / dimensions[1] - 16 / 9) < 0.009)
      assert(dimensions[0] === 1280 || Math.abs(dimensions[0] - view.width) <= 1)
    } else assert.deepEqual(dimensions.slice(0, 2), [1280, 720])
    assert(Math.abs(dimensions[2] - 23.5) < 0.03)
    console.log('Film seek passed')
  }
  await q('summary').click()
  for (const w of [
    320, 350, 375, 390, 430, 520, 600, 611, 729, 790, 799, 850, 941, 1024, 1155, 1366, 1536, 1920,
  ]) {
    await p.setViewportSize({ width: w, height: 820 })
    await fitted(p)
  }
  await p.close()
  let native = false
  if (engine === 'chromium') {
    const mobile = await page({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })
    const tap = (s) => mobile.locator(s).tap()
    await mobile.goto(site + '?light')
    await mobile.waitForFunction(() => document.getElementById('status').textContent.startsWith('3D'))
    await tap('#find')
    await mobile.waitForSelector('#markers:visible')
    await mobile.waitForFunction(
      () => document.getElementById('action').textContent === 'Restore all keys',
    )
    await fitted(mobile)
    for (const [ok, distance] of [
      [false, '1.2534'],
      [true, '< 0.0001'],
    ]) {
      if (ok) await tap('#find')
      await mobile.waitForFunction(
        (ok) => document.getElementById('markers').dataset.ok === String(ok),
        ok,
      )
      assert.equal(await mobile.locator('#gap').textContent(), distance)
      const [left, right] = await mobile
        .locator('#dots circle')
        .evaluateAll((nodes) => nodes.map((n) => n.cx.baseVal.value))
      assert(ok ? Math.abs(left - right) < 0.1 : Math.abs(left - right) > 8)
      const at = await mobile.locator('#dots').boundingBox()
      const action = await mobile.locator('#find').boundingBox()
      assert(at.y > 0 && action.y + action.height < 570)
    }
    await tap('[data-cam=pin]')
    await mobile.locator('#scene').focus()
    await mobile.keyboard.press('ArrowRight')
    await mobile.keyboard.press('Home')
    await mobile.keyboard.press('.')
    await mobile.waitForFunction(
      (v) => Number(document.getElementById('scene').dataset.sample) === v,
      Number(first) + 1,
    )
    await tap('#surface')
    await fitted(mobile)
    await mobile.evaluate(() =>
      document
        .getElementById('scene')
        .getContext('webgl2')
        .getExtension('WEBGL_lose_context')
        .loseContext(),
    )
    await mobile.waitForFunction(() => document.getElementById('status').textContent.includes('replay'))
    await tap('#short')
    assert(await mobile.locator('#poster').isVisible())
    await mobile.close()
    native = true
  }
  assert.deepEqual(errors, [])
  console.log(
    engine,
    'bench passed 11 imports, 3 edits, 4 paths, 18 widths, keyboard, stills',
    'WebGL touch & context loss:',
    native,
  )
} finally {
  await b.close()
}
