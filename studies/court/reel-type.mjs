/** Typography for the short film. Use the same faces and foil mark as the game. */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const folder = new URL('../../.local/court/reel/', import.meta.url)
await mkdir(folder, { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const uri = async (path, type) =>
    'data:' +
    type +
    ';base64,' +
    (await readFile(new URL('../../docs/' + path, import.meta.url))).toString('base64')
  const inputs = await Promise.all(
    ['cormorant', 'instrument', 'barlow'].map((s) => uri('fonts/' + s + '.woff2', 'font/woff2')),
  )
  inputs.push(await uri('court/seal.svg', 'image/svg+xml'))
  const layers = await page.evaluate(async ([court, hands, marks, foil]) => {
    const c = document.createElement('canvas')
    c.width = 1920
    c.height = 1080
    const g = c.getContext('2d')
    const seal = new Image()
    seal.src = foil
    await seal.decode()
    for (const [name, file, weight] of [
      ['Court', court, '300 700'],
      ['Hand', hands, '400 700'],
      ['Mark', marks, '600'],
    ]) {
      const face = new FontFace(name, 'url(' + file + ')', { weight })
      document.fonts.add(await face.load())
    }
    const w = '#fff8e8',
      gold = '#f8d293',
      silver = '#d1dbd9',
      red = '#ffb196',
      jade = '#a2e3df'
    const layers = {}
    function gradient(x0, y0, x1, y1, stops) {
      const fill = g.createLinearGradient(x0, y0, x1, y1)
      for (const [at, level] of stops) fill.addColorStop(at, 'rgba(5,12,16,' + level + ')')
      g.fillStyle = fill
      g.fillRect(0, 0, c.width, c.height)
    }
    function save(name) {
      layers[name] = c.toDataURL().split(',')[1]
      g.clearRect(0, 0, c.width, c.height)
    }
    function line(x, y, end, thick = 2, col = gold) {
      g.fillStyle = col
      g.fillRect(x, y, end - x, thick)
    }
    function diamond(x, y, r, col = gold) {
      g.save()
      g.translate(x, y)
      g.rotate(Math.PI / 4)
      g.fillStyle = col
      g.fillRect(-r, -r, r * 2, r * 2)
      g.restore()
    }
    function type(x, y, text, size, family, weight, space, color = w, align = 'center', max = 1200) {
      g.save()
      g.textAlign = align
      g.fillStyle = color
      g.letterSpacing = space + 'px'
      g.font = weight + ' ' + size + 'px ' + family
      if (g.measureText(text).width > max) throw Error('Text width: ' + text)
      g.shadowColor = '#000b'
      g.shadowBlur = 13
      g.shadowOffsetY = 4
      g.fillText(text, x, y)
      g.restore()
    }
    // The lower strip is clear of the two opponents in the wide shot.
    gradient(0, 478, 0, 1080, [
      [0, 0],
      [0.56, 0.69],
      [1, 0.99],
    ])
    line(567, 797, 786, 2, '#f8d2938c')
    line(1134, 797, 1353, 2, '#f8d2938c')
    diamond(791, 798, 5)
    diamond(1129, 798, 5)
    type(965, 809, 'REALISM LAB', 36, 'Mark', 600, 9, gold)
    type(960, 958, 'The Lacquer Court', 148, 'Court', 600, -2.2)
    save('wide')
    gradient(0, 0, 1328, 0, [
      [0, 0.91],
      [0.36, 0.83],
      [0.7, 0.4],
      [1, 0],
    ])
    g.drawImage(seal, 127, 299, 118, 118)
    type(117, 588, 'Realism Lab', 153, 'Court', 600, -2, w, 'left', 920)
    type(128, 672, 'Play the duel. Get the skill.', 47, 'Hand', 500, -0.6, w, 'left', 820)
    line(130, 739, 216)
    diamond(220, 740, 5)
    type(130, 813, 'github.com/dlcksghl159/realism-lab', 39, 'Hand', 600, 0, gold, 'left', 810)
    save('close')
    for (const [name, tag, before, after] of [
      ['fold', 'GRIP', 'Wrist fixed to the sword', 'Wrist free to turn'],
      ['pole', 'ELBOW', 'A folded arm', 'A natural bend'],
      ['early', 'HIT TEST', 'Scored 114 mm short', 'Scored on contact'],
    ]) {
      gradient(0, 667, 0, 1080, [
        [0, 0],
        [0.47, 0.74],
        [1, 0.98],
      ])
      g.fillStyle = '#090f13'
      g.fillRect(957, 0, 6, 1080)
      g.fillStyle = '#e2c899a8'
      g.fillRect(959, 0, 2, 1080)
      for (let i = 0; i < 2; i++) {
        const x = i * 960 + 64
        const accent = i ? jade : red
        line(x, 854, x + 51, 3, accent)
        type(
          x + 74,
          867,
          (i ? 'AFTER' : 'BEFORE') + '   /   ' + tag,
          35,
          'Mark',
          600,
          4.4,
          accent,
          'left',
          807,
        )
        type(x - 2, 972, i ? after : before, 76, 'Court', 600, -0.75, w, 'left', 834)
      }
      save(name)
    }
    return layers
  }, inputs)
  for (const [key, data] of Object.entries(layers))
    await writeFile(new URL(key + '.png', folder), Buffer.from(data, 'base64'))
} finally {
  await browser.close()
}
