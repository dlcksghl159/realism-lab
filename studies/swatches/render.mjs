// Read-only by default. --save refreshes the measured TSV and figures.
// Software Chromium, device scale 1. No external assets. MIT.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const url = (name) => new URL(name, import.meta.url)
const method = process.argv[2] || 'check'
assert(['check', '--save', '--round', '--butt'].includes(method))
const cap = ['--round', '--butt'].includes(method) ? method.slice(2) : null
const refresh = method === '--save'
const original = await readFile(url('catalog.tsv'), 'utf8')
const records = original
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((s) => s.split('\t'))
const ink = Object.fromEntries(records.map((r) => [r[1], r[4]]))
const [S, H] = ['skin', 'hair'].map((k) => records.filter((row) => row[0] === k).map((r) => r[1]))
const shots = []
const browser = await chromium.launch({
  headless: true,
  args: ['--disable-gpu', '--force-color-profile=srgb'],
})
const page = await browser.newPage({ viewport: { width: 1432, height: 964 }, deviceScaleFactor: 1 })
const film = await browser.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
film.on('console', (m) => {
  if (cap) console.log(m.text())
})
const png = async (locator) => (await locator.screenshot({ animations: 'disabled' })).toString('base64')
const click = (id) => page.locator('#' + id).click()
const lines = [
  'book\tlamp\tskin\thair\tkept_skin\tkept_hair\tbound_skin\tbound_hair\tskin_chip\thair_chip\tface_px\tcurl_px\tchanged_pixels\tfalse_confirmation',
]
const light = (hex, lamp) =>
  lamp === 'neutral'
    ? hex
    : hex
        .match(/../g)
        .map((v, i) => {
          const byte = parseInt(v, 16)
          const floor = Math.floor(([36, 46, 64][i] * byte) / 100)
          return (floor + [10, 17, 34][i]).toString(16).padStart(2, '0')
        })
        .join('')
        .toUpperCase()

async function stage() {
  await page.goto(url('index.html?lang=en').href)
  await page.addStyleTag({
    content:
      'header,footer,.lead,details{display:none}.wrap{container-type:normal}' +
      'figure{max-width:none;position:fixed;top:0;left:0;width:720px}' +
      '.book{position:fixed;left:754px;top:40px;width:620px}' +
      '#portrait{width:720px;height:820px;filter:none}',
  })
  if (cap)
    await page
      .locator('path[d^="M7 773V"]')
      .evaluate((p, cap) => p.setAttribute('stroke-linecap', cap), cap)
  const rect = await page.locator('#portrait').boundingBox()
  assert.deepEqual(rect, { x: 0, y: 0, width: 720, height: 820 })
  await film.evaluate(() => {
    if (window.pieces) return
    window.refs = new Map()
    window.frame = document.createElement('canvas')
    frame.width = 1432
    frame.height = 964
    window.ctx = frame.getContext('2d', { willReadFrequently: true })
    window.pieces = document.createElement('canvas')
    pieces.width = 28
    pieces.height = 216 * 7
    window.paper = document.createElement('canvas')
    paper.width = 720
    paper.height = 820
    window.portrait = paper.getContext('2d', { willReadFrequently: true })
    window.decode = async (raw) =>
      createImageBitmap(
        new Blob([Uint8Array.from(atob(raw), (c) => c.charCodeAt(0))], { type: 'image/png' }),
      )
  })
}

async function observe(book, lamp, s, h) {
  const data = await page.evaluate(() => {
    const picks = [...document.querySelectorAll('.choice :checked')]
    const ids = picks.map((n) => n.id)
    const keeps = [...document.querySelectorAll('#colors span')].map((n) => n.innerText.split(' ')[0])
    const centers = picks.map((n) => {
      const r = n.parentElement.querySelector('.paint').getBoundingClientRect()
      return [Math.floor(r.x + 0.25 * r.width), Math.floor(r.y + 0.48 * r.height)]
    })
    const id = (code) => material(code)[0]
    return {
      ids,
      keeps,
      bound: ids.map(id),
      centers,
      url: new URL(location.href).searchParams.get('look'),
    }
  })
  assert.deepEqual(data.ids, [s, h])
  assert.deepEqual(data.keeps, [s, h])
  assert.equal(data.url, s + '-' + h)
  const raw = await png(page)
  const keep = s === 'S51' && h === 'H08' && book !== 'original'
  if (keep) shots.push({ book, lamp, raw })
  const [samples, difference] = await film.evaluate(
    async ({ raw, crops, row, key, cap }) => {
      const pic = await decode(raw)
      ctx.drawImage(pic, 0, 0)
      pic.close()
      // Secondary diagnostic added after the patch comparison. Compare
      // every portrait pixel with the same choice and lamp before packing.
      let changed = 0
      if (cap ? !refs.has(key) : row < 72) {
        portrait.drawImage(frame, 0, 0)
        refs.set(key, paper.toDataURL('image/png').split(',')[1])
      } else {
        const reference = await decode(refs.get(key))
        portrait.drawImage(reference, 0, 0)
        reference.close()
        const a = new Uint32Array(ctx.getImageData(0, 0, 720, 820).data.buffer)
        const b = new Uint32Array(portrait.getImageData(0, 0, 720, 820).data.buffer)
        for (let k = 0; k < a.length; k++)
          if (a[k] !== b[k]) {
            if (cap && changed < 4)
              console.log(row, key, k % 720, Math.floor(k / 720), a[k].toString(16), b[k].toString(16))
            changed++
          }
      }
      const patches = crops.map(([x, y], index) => {
        const area = ctx.getImageData(x - 3, y - 3, 7, 7)
        pieces.getContext('2d').putImageData(area, index * 7, row * 7)
        const channels = new Set(new Uint32Array(area.data.buffer))
        if (channels.size !== 1) throw Error('Nonuniform patch at ' + [x, y] + ' on row ' + row)
        return [...area.data.slice(0, 3)]
          .map((c) => c.toString(16).padStart(2, '0'))
          .join('')
          .toUpperCase()
      })
      return [patches, changed]
    },
    {
      raw,
      cap,
      key: s + h + lamp,
      crops: [...data.centers, [360, 382], [337, 203]],
      row: lines.length - 1,
    },
  )
  assert.equal(samples[0], ink[s])
  assert.equal(samples[1], ink[h])
  assert.equal(samples[2], light(ink[data.bound[0]], lamp))
  assert.equal(samples[3], light(ink[data.bound[1]], lamp))
  const wrong = samples[2] !== light(ink[s], lamp) || samples[3] !== light(ink[h], lamp)
  lines.push(
    [book, lamp, s, h, ...data.keeps, ...data.bound, ...samples, difference, Number(wrong)].join('\t'),
  )
  return Number(wrong)
}

async function exercise(book) {
  await stage()
  if (book !== 'original')
    await page.evaluate((book) => {
      // The menu and serialized codes remain unchanged. Repack two art rows.
      const offsets = new Map(paints.map(([id], i) => [id, i]))
      const a = offsets.get('H08'),
        b = offsets.get('H45')
      ;[paints[a], paints[b]] = [paints[b], paints[a]]
      if (book === 'old-row') material = (code) => paints[offsets.get(code)]
      refresh()
    }, book)
  let errors = 0
  for (const [i, s] of S.entries())
    for (const [j, h] of H.entries()) {
      if (cap && (![1, 3].includes(i) || j < 1 || j > 4)) continue
      await click('neutral')
      await click(s)
      await click(h)
      await click('save')
      if (!cap) errors += await observe(book, 'neutral', s, h)
      await click(S[(i + 1) % S.length])
      await click(H[(j + 1) % H.length])
      await click('night')
      const trial = await page.evaluate(() =>
        [...document.querySelectorAll('.choice :checked')].map((n) => n.id),
      )
      assert.deepEqual(trial, [S[(i + 1) % 6], H[(j + 1) % 6]])
      await click('restore')
      errors += await observe(book, 'night', s, h)
    }
  console.log(book, lines.length - 1, 'cumulative views,', errors, 'wrong portraits in this condition')
  if (book !== 'old-row') assert.equal(errors, 0)
}

async function figures() {
  // The first image is a regular page. The second compares the same crops
  // of captured portraits, with the observed pair printed above each.
  const gallery = await browser.newPage({
    viewport: { width: 1250, height: 905 },
    deviceScaleFactor: 1,
  })
  await gallery.goto(url('index.html?lang=en&look=S26-H08').href)
  const overview = await png(gallery)
  await gallery.close()
  const files = await film.evaluate(
    async ({ shots, overview }) => {
      const samples = pieces.getContext('2d').getImageData(0, 0, 28, 216 * 7).data
      for (let i = 3; i < samples.length; i += 4)
        if (samples[i] !== 255) throw Error('Missing evidence row')
      const canvas = document.createElement('canvas')
      let c = canvas.getContext('2d')
      canvas.width = 1250
      canvas.height = 905
      c.drawImage(await decode(overview), 0, 0)
      const first = canvas.toDataURL('image/webp', 0.94)
      canvas.width = 1150
      canvas.height = 1028
      c.fillStyle = '#f5ecd8'
      c.fillRect(0, 0, canvas.width, canvas.height)
      c.textAlign = 'center'
      c.fillStyle = '#193b3b'
      c.font = 'bold 34px Georgia,serif'
      c.fillText('Old row', 295, 54)
      c.fillText('By code', 855, 54)
      c.font = 'bold 24px Georgia,serif'
      c.fillStyle = '#824228'
      c.fillText('S51 · Purple     H08 · Black', 295, 94)
      c.fillText('S51 · Purple     H08 · Black', 855, 94)
      for (const { book, lamp, raw } of shots) {
        const img = await decode(raw)
        const x = book === 'keyed' ? 585 : 25,
          y = lamp === 'neutral' ? 120 : 568
        c.drawImage(img, 90, 79, 540, 433, x, y, 540, 433)
        img.close()
      }
      return {
        'portrait.webp': first,
        'repacked.webp': canvas.toDataURL('image/webp', 0.97),
        'patches.png': pieces.toDataURL('image/png'),
      }
    },
    { shots, overview },
  )
  for (const [file, src] of Object.entries(files)) {
    const data = Buffer.from(src.split(',')[1], 'base64')
    assert(src.startsWith(file.endsWith('png') ? 'data:image/png;' : 'data:image/webp;'))
    await writeFile(url(file), data)
  }
}

try {
  console.log(browser.version())
  if (cap) {
    for (let k = 0; k < 5; k++) await exercise(k % 2 ? 'keyed' : 'original')
    assert.equal(lines.length, 41)
    assert.deepEqual(errors, [])
    console.log(
      cap,
      lines.slice(9).filter((s) => s.split('\t')[12] !== '0').length,
      'of 32 repeat images changed',
    )
  } else {
    for (const book of ['original', 'old-row', 'keyed']) await exercise(book)
    assert.equal(lines.length, 217)
    assert.deepEqual(errors, [])
    const table = lines.join('\n') + '\n'
    if (refresh) {
      await figures()
      await writeFile(url('paint.tsv'), table)
    } else assert.equal(table, (await readFile(url('paint.tsv'), 'utf8')).replaceAll('\r', ''))
    console.log('36 pairs, two lights, three bindings. All probes uniform over 7 by 7 pixels.')
  }
} finally {
  await browser.close()
}
