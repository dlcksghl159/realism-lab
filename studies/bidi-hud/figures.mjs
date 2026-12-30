// Lay out the two study figures in the same browser as the captured examples.
// Every call and clock in the artwork is checked against its archived RGB tile.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { chromium } from 'playwright'
import { cut, plainPng, raster } from './png.mjs'

const save = process.argv[2] === '--write'
assert.deepEqual(process.argv.slice(2), save ? ['--write'] : [])
const file = (name) => new URL(name, import.meta.url)
const base = `
  :root, body { background:#f7f4eb; color:#102e3a; position:relative; font-family:Arial,sans-serif }
  .label, .window, .tile, .plaque, .rule { position:absolute }
  .label { white-space:nowrap; line-height:1.15 }
  .rule { height:1px; background:#baccc6 }
  .window { border-radius:12px; overflow:hidden; width:474px; height:348px }
  .window .stage { position:absolute; left:-356px; top:-22px }
  .caption { position:absolute; top:17px; left:16px; border:1px solid #62818a;
    background:#102c36; color:#eff4eb; padding:9px 14px; border-radius:7px;
    font-size:17px; font-weight:bold; letter-spacing:.4px }
  .plaque { display:flex; justify-content:center; align-items:center; gap:13px;
    width:156px; height:48px; font-size:22px; font-weight:bold; border-radius:6px;
    border:2px solid #ecc171; background:#ffda87 }
  .plaque b { width:42px; text-align:center }
  .plaque i { color:#765626; font-style:normal }
`
function draw(which) {
  const place = (tag, parent, name, x, y) => {
    const el = document.createElement(tag)
    el.className = name
    el.style.left = x + 'px'
    el.style.top = y + 'px'
    parent.append(el)
    return el
  }
  const body = document.body
  body.replaceChildren()
  const label = (x, y, size, text, color = '#173341', weight = 'normal', middle = false) => {
    const el = place('div', body, 'label', x, y)
    el.textContent = text
    el.style.fontSize = size + 'px'
    el.style.color = color
    el.style.fontWeight = weight
    if (middle) el.style.transform = 'translateX(-50%)'
    return el
  }
  const title = (text) => { label(40, 51, 44, text).style.fontFamily = 'Georgia,serif' }
  const kicker = (text) => { label(41, 25, 15, text, '#006858', 'bold').style.letterSpacing = '1.8px' }
  const rule = (x, y, w) => { place('div', body, 'rule', x, y).style.width = w + 'px' }
  const patches = []
  function tile(x, y, element, key) {
    place('div', body, 'tile', x, y).append(element)
    patches.push({ x, y, key })
  }
  if (which === 'gates') {
    kicker('SIGNAL QUAY    /    STEP 02')
    title('Two docks, one call')
    label(42, 110, 20, 'Find 27 on the left plate. The two dock centers switch order when you change views.', '#415e65')
    const s = Quay.trip[1]
    for (const [x, view, text] of [[40, 'map', '2D map'], [542, 'view', '3D approach']]) {
      const window = place('div', body, 'window', x, 151)
      const stage = place('div', window, 'stage', -356, -22)
      stage.innerHTML = Quay.sea(s, view, view)
      stage.append(Quay.plaques(s, view, () => {}))
      place('div', window, 'caption', 16, 17).textContent = text
    }
    label(118, 524, 19, 'Dock plates', '#183942', 'bold', true)
    label(463, 524, 19, 'Plain call', '#9e3f25', 'bold', true)
    label(851, 524, 19, 'Isolated parts', '#006858', 'bold', true)
    for (const [dock, y] of [['M', 561], ['N', 619]]) {
      const left = dock === 'M' ? s.mark : s.num
      const right = dock === 'M' ? s.num : s.mark
      place('div', body, 'plaque', 40, y).innerHTML = `<b>${left}</b><i>-</i><b>${right}</b>`
      for (const [x, method] of [[303, 'raw'], [691, 'sign']])
        tile(x, y, Quay.call(s, method, dock), `64/${method}/${dock}`)
    }
    rule(40, 688, 976)
    label(40, 706, 18, 'Same sender and countdown. Only the order of the requested plates changes.', '#415e65')
  } else {
    kicker('SIGNAL QUAY    /    COUNTDOWN')
    title('A clock that jumps forward')
    label(42, 109, 21, 'Arabic-Indic digits in fixed minute and second positions. Each pair is set left to right.', '#415e65')
    const space = Dial.spaceWidth()
    const columns = [[230, 61], [560, 60], [890, 59]]
    for (const [x, seconds] of columns) {
      label(x + 160, 154, 22, seconds + ' seconds left', '#163843', 'bold', true)
      label(x + 134, 191, 15, 'MIN', '#46666b', 'bold', true)
      label(x + 186, 191, 15, 'SEC', '#46666b', 'bold', true)
      for (const [y, style] of [[216, 'spaces'], [349, 'padding']]) {
        const el = Dial.face('ar', 1, seconds, style, space)
        tile(x, y, el, `ar/1/${seconds}/${style}`)
        const mid = x + 160
        const at = (q) => {
          const box = el.querySelector(q).getBoundingClientRect()
          return box.left + box.width / 2
        }
        const swap = at('.minute') > at('.second')
        const a = swap ? seconds % 60 : Math.floor(seconds / 60)
        const b = swap ? Math.floor(seconds / 60) : seconds % 60
        const changed = a * 60 + b !== seconds
        label(mid, y + 76, 22, `${a} min  ${b} s`, changed ? '#a43e1b' : '#006858', 'bold', true)
      }
    }
    label(40, 236, 22, 'Text spaces', '#173341', 'bold')
    label(40, 291, 17, 'Fields exchanged', '#9e3f25')
    rule(40, 332, 1170)
    label(40, 369, 22, 'CSS padding', '#173341', 'bold')
    label(40, 424, 17, 'Fields preserved', '#006858')
    rule(40, 469, 1170)
    label(40, 486, 19, 'At 61 seconds, both fields contain the same number. That frame hides the reversal.', '#415e65')
  }
  return patches
}
async function render(browser, which, source, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, locale: 'en-US' })
  await page.route(/^https?:/, (r) => r.abort())
  await page.goto(file(source).href)
  await page.addStyleTag({ content: base })
  const patches = await page.evaluate(draw, which)
  const rgb = raster(await page.screenshot({ type: 'png' }), width, height)
  const card = which === 'gates'
  const h = card ? 48 : 64
  const data = gunzipSync(await readFile(file(card ? 'tiles.rgb.gz' : 'faces.rgb.gz')))
  const rows = gunzipSync(await readFile(file(card ? 'cards.tsv.gz' : 'clocks.tsv.gz')))
    .toString('ascii').trimEnd().split('\n').slice(1).map((r) => r.split('\t'))
  for (const { x, y, key } of patches) {
    const i = card ? 4 : 5
    const row = rows.find((r) => r[0] === 'chromium' && r.slice(1, i).join('/') === key)
    const bytes = 320 * h * 3
    const offset = Number(row[i]) * bytes
    assert.ok(data.subarray(offset, offset + bytes).equals(cut(rgb, width, x, y, 320, h)), key)
  }
  const name = file(which + '.png')
  if (save) await writeFile(name, plainPng(rgb, width, height))
  assert.ok(rgb.equals(raster(await readFile(name), width, height)), which)
  await page.close()
  console.log(which, 'verified', patches.length, 'complete archived tiles')
}

const browser = await chromium.launch({ executablePath: process.env.QUAY_CHROMIUM, args: ['--disable-gpu'] })
try {
  await render(browser, 'gates', 'index.html', 1056, 749)
  await render(browser, 'timer', 'clock.html', 1240, 535)
} finally {
  await browser.close()
}
