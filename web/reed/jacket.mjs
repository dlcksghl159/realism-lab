// Typeset the cover over frames from the game's offline camera.
import { chromium } from 'playwright'
import { readFile, mkdir } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const [master, destination, work] = process.argv.slice(2)
if (!master || !destination)
  throw Error('Supply master frame folder, destination and optionally working directory for animation')
await mkdir(destination, { recursive: true })
const root = fileURLToPath(new URL('../../docs/', import.meta.url))
const paths = {
  '/': [fileURLToPath(new URL('jacket.html', import.meta.url)), 'text/html; charset=utf-8'],
  '/mark.svg': [join(root, 'mark.svg'), 'image/svg+xml'],
  '/fonts/fraunces.woff2': [join(root, 'fonts/fraunces.woff2'), 'font/woff2'],
  '/fonts/instrument.woff2': [join(root, 'fonts/instrument.woff2'), 'font/woff2'],
}
const lang = process.argv.find((a) => a.startsWith('--lang='))?.slice(7) ?? 'en'
const labels = JSON.parse(await readFile(new URL('editions.json', import.meta.url), 'utf8'))[lang]
if (!Array.isArray(labels)) throw Error('Unknown language')
const b = await chromium.launch({ channel: 'chromium' })
const token = (i) => String(i).padStart(4, '0') + '.png'
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 640 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route('https://jacket.test/**', async (route) => {
    const name = new URL(route.request().url()).pathname
    const frame = name.match(/^\/frame\/(\d{1,4})$/)
    const file = frame ? [join(master, token(Number(frame[1]))), 'image/png'] : paths[name]
    if (!file) {
      await route.fulfill({ status: 404, body: '' })
      return
    }
    try {
      await route.fulfill({ body: await readFile(file[0]), contentType: file[1] })
    } catch (err) {
      errors.push(err.message)
      await route.abort()
    }
  })
  await p.goto('https://jacket.test/')
  await p.evaluate(
    async ([lang, labels]) => {
      document.documentElement.lang = lang
      const nodes = ['.type span', '.dek', '.cta span'].map((selector) =>
        document.querySelector(selector),
      )
      nodes.forEach((n, i) => (n.textContent = labels[i]))
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
      for (const n of nodes) {
        if (n.getBoundingClientRect().right > 624) n.style.letterSpacing = '.045em'
        if (n.getBoundingClientRect().right > 624) throw Error('Line extends into the bird')
      }
      if (nodes[1].getBoundingClientRect().bottom + 10 > nodes[2].getBoundingClientRect().top)
        throw Error('Not enough space below the title')
    },
    [lang, labels],
  )
  const change = (i, x, y, width) =>
    p.evaluate(
      async ([i, x, y, width]) => {
        const bird = document.querySelector('#bird')
        bird.src = '/frame/' + i
        await bird.decode()
        bird.style.left = x + 'px'
        bird.style.top = y + 'px'
        bird.style.width = width + 'px'
      },
      [i, x, y, width],
    )
  const still = (name) =>
    p.screenshot({ path: join(destination, name + '.jpg'), type: 'jpeg', quality: 94 })
  await still('realism-lab')
  if (work && !work.startsWith('--')) {
    await mkdir(work, { recursive: true })
    const sections = [
      [200, 340, 160, -12, 1174],
      [480, 605, 266, -22, 1240],
      [765, 885, 305, 0, 1155],
      [1205, 1330, 247, -24, 1230],
    ]
    let n = 0
    const contact = process.argv.includes('--contact')
    for (const [start, end, x, y, w] of sections) {
      for (let i = start; i < end; i += 5) {
        if (contact && (i - start) % 35) continue
        await change(i, x, y, w)
        await p.screenshot({ path: join(work, token(n++)) })
      }
    }
    if (!contact) {
      const cmd = spawnSync(
        'ffmpeg',
        [
          '-nostdin',
          '-hide_banner',
          '-loglevel',
          'error',
          '-n',
          '-framerate',
          '12',
          '-i',
          resolve(work, '%04d.png'),
          '-frames:v',
          String(n),
          '-c:v',
          'libwebp_anim',
          '-lossless',
          '0',
          '-q:v',
          '73',
          '-compression_level',
          '4',
          '-loop',
          '0',
          resolve(destination, 'cover.webp'),
        ],
        { stdio: 'inherit' },
      )
      assert.equal(cmd.status, 0)
    }
    console.log(n, 'frames')
  }
  if (lang === 'en') {
    await change(264, 176, -8, 1168)
    await p.evaluate(async () => {
      document.body.dataset.poster = 'film'
      document.querySelector('h1').textContent = 'Reedlight'
      document.querySelector('.type span').textContent = 'Realism Lab'
      document.querySelector('.dek').textContent = 'A kingfisher in six shots.'
      document.querySelector('.cta span').textContent = 'Watch the film'
      await document.fonts.ready
    })
    await still('cover')
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
