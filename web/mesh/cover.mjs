/** Pairs the game renderer and the triangle viewer at the same saved pose. */
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile, readFile } from 'node:fs/promises'

const root = new URL('../../', import.meta.url)
const dest = new URL('.local/mesh/', root)
await mkdir(dest, { recursive: true })
const poses = JSON.parse(
  execFileSync(
    process.env.PYTHON || 'python',
    [
      '-S',
      '-c',
      "import json,sys;sys.path.insert(0,'studies/play');from angles import poses;print(json.dumps(poses('test')))",
    ],
    { cwd: fileURLToPath(root), encoding: 'utf8' },
  ),
)
const table = JSON.parse(await readFile(new URL('docs/media/mesh/table.json', root)))
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const address = new URL('mesh-capture', base).href
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
try {
  const p = await browser.newPage()
  await p.route(address, (r) =>
    r.fulfill({ body: '<!doctype html><canvas></canvas>', contentType: 'text/html' }),
  )
  await p.goto(address)
  await p.evaluate(async (table) => {
    const { openMesh } = await import('./mesh-gl.js')
    const canvas = document.querySelector('canvas')
    const engine = openMesh(canvas, table)
    const state = {
      pose: 'cover',
      mode: 1,
      left: 'count',
      right: 'count',
      group: 0,
      yaw: 0,
      pitch: 0,
      zoom: 1,
      cut: 0.5,
    }
    await engine.prepare(state)
    window.shoot = async (view, side) => {
      table.cameras.cover = { shot: [view.eye, view.aim, view.mm] }
      const img = new Image()
      img.src = 'media/lens/' + view.id + '-full-16.webp'
      await img.decode()
      const paint = document.createElement('canvas')
      const w = (paint.width = 1280),
        h = (paint.height = 720)
      const ctx = paint.getContext('2d')
      ctx.drawImage(img, 0, 0)
      engine.draw(state, 2560, 1)
      ctx.imageSmoothingQuality = 'high'
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(w * (side + 0.06), 0)
      ctx.lineTo(w * (side - 0.06), h)
      ctx.lineTo(0, h)
      ctx.closePath()
      ctx.save()
      ctx.clip()
      ctx.drawImage(canvas, 0, 0, w, h)
      ctx.restore()
      ctx.beginPath()
      ctx.moveTo(w * (side + 0.06), 0)
      ctx.lineTo(w * (side - 0.06), h)
      ctx.lineWidth = 2
      ctx.strokeStyle = '#fcf1df'
      ctx.stroke()
      return paint.toDataURL()
    }
  }, table)
  const id = 'counter-b'
  for (const view of poses.filter((v) => v.id === id || process.argv.includes('--all'))) {
    const url = await p.evaluate((v) => window.shoot(v, 0.495), view)
    const input = fileURLToPath(new URL('pair-' + view.id + '.png', dest))
    await writeFile(input, Buffer.from(url.split(',')[1], 'base64'))
    if (view.id === id) {
      const output = fileURLToPath(new URL('docs/media/play/triangles.webp', root))
      execFileSync('ffmpeg', [
        '-nostdin',
        '-y',
        '-loglevel',
        'error',
        '-i',
        input,
        '-c:v',
        'libwebp',
        '-quality',
        '93',
        output,
      ])
    }
  }
} finally {
  await browser.close()
}
