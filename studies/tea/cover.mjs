/** GitHub cover. Use game geometry for a single lift and pour. */
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { film } from './studio.mjs'
import { dissolve } from '../../web/tea/lens.mjs'
import { length } from '../../web/tea/ritual.mjs'

const root = new URL('../../docs/', import.meta.url)
const work = new URL('../../.local/tea/jacket/', import.meta.url)
const out = process.argv.includes('--save') ? new URL('teahouse/', root) : work
const fps = 18
const total = fps * 4
await mkdir(work, { recursive: true })
const read = (path) => readFile(new URL(path, root))
const font = async (name) =>
  'data:font/woff2;base64,' + (await read('fonts/' + name + '.woff2')).toString('base64')
const mark = await read('mark.svg')
const css = `
@font-face{font-family:Display;src:url(${await font('fraunces')});font-weight:100 900}
@font-face{font-family:Text;src:url(${await font('instrument')});font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{overflow:hidden;background:transparent;color:#fff7e6}
main{height:800px;width:1600px;display:flex;flex-direction:column;align-items:flex-start;position:relative;padding:72px 81px 79px;
background:linear-gradient(90deg,#150f09fc,#170f0cf4 16%,#160e0cce 30%,#160f0b6b 40%,#160e0a06 54%,transparent 61%),linear-gradient(0deg,#1009037a,transparent 22%)}
img{position:absolute;inset:0;z-index:-1}
header,aside,b{display:flex;align-items:center}
header{gap:22px;font:690 24px Text;letter-spacing:4.5px}
header svg{width:56px;height:56px;margin-left:-3px}
header i{width:7px;height:7px;border-radius:50%;background:#ffad65}
h1{font:550 193px/.87 Display;letter-spacing:-.045em;font-variation-settings:"opsz" 110,"SOFT" 42;margin:44px 0 36px -9px;text-shadow:0 4px 20px #190b028a}
h1 span{color:#ffaa54}
p{font:535 38px Text;letter-spacing:-.8px}
aside{gap:19px;margin-top:auto;font:635 34px Text;color:#ffc47c;letter-spacing:-.65px}
b{width:56px;height:56px;border-radius:50%;background:#ffb362;justify-content:center}
b svg{width:26px;height:26px;margin-left:5px}
`
const page = `<main><header>${mark}OPEN SOURCE<i></i>AGENT SKILL</header>
<h1>Realism<br>Lab<span>.</span></h1><p>Build and test 2D and 3D games</p>
<aside><b><svg viewBox="0 0 24 24"><path fill="#271709" d="M4 4Q4 2 6 3L21 11Q23 12 21 13L6 21Q4 22 4 20Z"/></svg></b>Play Yuja House</aside></main>`

function ease(a) {
  const t = Math.min(1, Math.max(0, a))
  return t * t * (3 - 2 * t)
}
function pose(i) {
  const t = i / fps,
    flow = Math.max(0, t - 0.315)
  const moving = ease((flow + 0.09) / 1.02) * ease((length + 0.21 - flow) / 1.13)
  const track = ease(t / 4)
  const seated = dissolve(
    [[-81, 335, 572], [-82, 84, -42], 52.5, 10, [-68, 87, -45]],
    [[-40, 355, 552], [-68, 86, -34], 53, 9, [-52, 86, -22]],
    track,
  )
  const raised = dissolve(
    [[-179, 326, 644], [-67, 150, -49], 49, 12, [-45, 112, -25]],
    [[-135, 351, 641], [-73, 147, -31], 51, 10, [-53, 118, -32]],
    track,
  )
  return {
    shot: dissolve(seated, raised, moving),
    offset: -0.392,
    rise: 0.014 - 0.033 * moving,
    scale: 0.783 - 0.108 * moving,
    flow,
    clock: t,
    mist: 0.64,
    blur: 1.18,
    choice: 'yuja',
  }
}
const motion = process.argv.includes('--motion')
await film(1600, 800, async (frame) => {
  for (const i of motion ? Array.from({ length: total }, (_, i) => i) : [0, 17, 31, 49, 71]) {
    await writeFile(
      new URL('take' + String(i).padStart(3, '0') + '.png', work),
      await frame(pose(i), 'png'),
    )
  }
})
const browser = await chromium.launch()
try {
  const p = await browser.newPage({ viewport: { width: 1600, height: 800 } })
  const first = await readFile(new URL('take000.png', work))
  await p.setContent(
    `<!doctype html><meta charset="utf-8"><style>${css}</style><body><img src="data:image/png;base64,${first.toString('base64')}" alt="">${page}</body>`,
  )
  await p.evaluate(async () => {
    await document.images[0].decode()
    await document.fonts.ready
  })
  await p.screenshot({ type: 'jpeg', path: fileURLToPath(new URL('realism-lab.jpg', out)), quality: 94 })
  await p.locator('img').evaluate((e) => e.remove())
  await p.screenshot({ path: fileURLToPath(new URL('lettering.png', work)), omitBackground: true })
} finally {
  await browser.close()
}
if (motion) {
  const path = new URL('cover.webp', out)
  const width = 1040
  const encoder = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-nostdin',
      '-y',
      '-framerate',
      String(fps),
      '-i',
      'take%03d.png',
      '-i',
      'lettering.png',
      '-filter_complex',
      `[0:v][1:v]overlay=format=rgb,scale=${width}:-2:flags=lanczos,format=bgra`,
      '-frames:v',
      String(total),
      '-c:v',
      'libwebp_anim',
      '-compression_level',
      '5',
      '-quality',
      '66',
      '-loop',
      '1',
      fileURLToPath(path),
    ],
    { cwd: fileURLToPath(work), stdio: 'inherit' },
  )
  if (encoder.error || encoder.status) throw encoder.error || Error('Motion encoder')
  console.log(total, 'frames', (await stat(path)).size, 'bytes')
}
