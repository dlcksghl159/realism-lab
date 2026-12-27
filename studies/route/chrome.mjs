/** Freeze game time. Vary only glyph fills between captures. */
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const source = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const folder = new URL('../../.local/route/hud/', import.meta.url)
const recording = process.argv.includes('--samples')
const wide = process.argv.includes('--wide')
const bare = process.argv.includes('--bare')
const sizes = wide
  ? [
      [344, 780],
      [740, 360],
      [768, 1024],
      [912, 590],
      [1164, 724],
      [1680, 945],
    ]
  : [
      [320, 568],
      [390, 844],
      [844, 390],
      [1024, 768],
      [1360, 765],
    ]
const tag = (wide ? 'other-' : '') + (bare ? 'bare' : 'game')
const root = new URL(tag + '/', folder)
await mkdir(root, { recursive: true })
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
const frames = [],
  errors = []
const bareCSS = `
 #curtain {display:none!important}
 #timer,#job,#hint,#prompt,#shortcuts,#compare,#backToGame,#guide .plate,#toast {background:none!important;border-color:transparent!important}
`
async function measure(page, name) {
  const labels = await page.evaluate(() => {
    function rect(box) {
      const x = Math.max(0, Math.floor(box.left)),
        y = Math.max(0, Math.floor(box.top))
      const w = Math.min(innerWidth, Math.ceil(box.right)) - x,
        h = Math.min(innerHeight, Math.ceil(box.bottom)) - y
      return [x, y, w, h]
    }
    const list = []
    for (const el of document.querySelectorAll('main *')) {
      if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
        continue
      if (
        !el.offsetWidth ||
        !el.offsetHeight ||
        el.matches('script,noscript,svg,.sr') ||
        el.closest('.sr')
      )
        continue
      for (const node of el.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue
        const range = document.createRange()
        range.selectNodeContents(node)
        const style = getComputedStyle(el)
        const color = style.color.match(/\d+/g).slice(0, 3)
        const foreground = '#' + color.map((x) => Number(x).toString(16).padStart(2, '0')).join('')
        const component = el.id || el.closest('[id]').id
        let count = 0
        for (const box of range.getClientRects()) {
          const b = rect(box)
          if (b[2] < 2 || b[3] < 2) continue
          const text = node.textContent.trim()
          const id = component + ' ' + text
          const key = id + ' ' + ++count
          if (list.some((r) => r.name === key)) continue
          // A conservative 24 CSS px cutoff regardless of weight.
          const target = parseFloat(style.fontSize) >= 24 ? 3 : 4.5
          list.push({ name: key, ink: foreground, rect: b, target })
        }
      }
    }
    return list
  })
  const row = { name, labels }
  if (recording)
    await page.screenshot({ path: fileURLToPath(new URL(name + '-proof.jpg', root)), quality: 94 })
  for (const [key, color] of [
    ['background', 'transparent'],
    ['black', '#000'],
    ['white', '#fff'],
  ]) {
    const style = await page.addStyleTag({
      content: 'main,main *{-webkit-text-fill-color:' + color + '!important;text-shadow:none!important}',
    })
    row[key] = name + '-' + key + '.png'
    await page.screenshot({ path: fileURLToPath(new URL(row[key], root)) })
    await style.evaluate((el) => el.remove())
  }
  assert(labels.length, name)
  frames.push(row)
}
try {
  for (let j = 0; j < sizes.length; j++) {
    const [w, h] = sizes[j]
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: j < 3 })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.goto(source + 'route/?manual')
    await page.waitForSelector('body[data-ready]', { timeout: 60000 })
    await page.evaluate(() => document.fonts.ready)
    await page.addStyleTag({
      content: '*{transition:none!important;animation:none!important}' + (bare ? bareCSS : ''),
    })
    const step = (n) => page.evaluate((ms) => window.advanceTime(ms), n)
    await measure(page, 'title-' + w)
    if (j < 3) await page.locator('#start').tap()
    else await page.click('#start')
    await step(0)
    await measure(page, 'drive-' + w)
    if (j < 3) {
      const stick = page.locator('#stick')
      const box = await stick.boundingBox()
      const x = box.x + box.width / 2,
        y = box.y + box.height * 0.084
      await page.mouse.move(x, y)
      await page.mouse.down()
      await step(980)
      await page.mouse.up()
    } else {
      await page.keyboard.down('w')
      await step(980)
      await page.keyboard.up('w')
    }
    assert(await page.locator('#prompt').isVisible())
    await measure(page, 'load-' + w)
    await page.locator('#prompt').click()
    await step(744)
    await measure(page, 'lift-' + w)
    const right = j < 3 ? '#center' : null
    if (right) await page.locator(right).tap()
    else await page.keyboard.press('c')
    await step(83)
    await measure(page, 'gate-' + w)
    console.log(w, h, frames.length)
    await page.close()
  }
  assert.deepEqual(errors, [])
  await writeFile(new URL('manifest.json', root), JSON.stringify({ frames }, null, 1) + '\n')
} finally {
  await browser.close()
}
