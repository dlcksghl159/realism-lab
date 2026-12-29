/** GitHub and link preview. Uses the bridge image from the paired renders. */
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { spawnSync } from 'node:child_process'
const home = new URL('../../docs/', import.meta.url)
const stage = new URL('../../.local/line/press/', import.meta.url)
await mkdir(stage, { recursive: true })
const data = async (name, type = 'image/webp') =>
  'data:' + type + ';base64,' + (await readFile(new URL(name, home))).toString('base64')
const fonts = await Promise.all(
  ['fraunces', 'instrument'].map((s) => data('fonts/' + s + '.woff2', 'font/woff2')),
)
const mark = await readFile(new URL('mark.svg', home), 'utf8')
const css = `
@font-face{font-family:Line;src:url(${fonts[0]});font-weight:100 900}
@font-face{font-family:Rail;src:url(${fonts[1]});font-weight:400 700}
*{margin:0;box-sizing:border-box}
body{width:1600px;height:800px;overflow:hidden;color:#fff6dc;background:transparent;font:600 34px/1.1 Rail}
main{height:100%;padding:78px 83px;position:relative;display:flex;flex-direction:column;align-items:flex-start;
background:linear-gradient(90deg,#051916fd 0%,#051916ef 18%,#051916d4 31%,#071a16a6 39%,#071a164c 48%,#04100e00 57%),
linear-gradient(0deg,#05191697,transparent 22%);}
img{position:absolute;height:900px;width:1600px;left:0;top:-45px;z-index:-1}
header,section{display:flex;align-items:center;gap:20px}
header{font:700 25px Rail;letter-spacing:4.8px}
header svg{width:58px;height:58px;margin-left:-3px}
header i{width:7px;height:7px;background:#ffb553;border-radius:8px}
h1{font:650 198px/.827 Line;letter-spacing:-.039em;font-variation-settings:"opsz" 120,"SOFT" 28;
margin:43px 0 0 -8px;text-shadow:0 3px 11px #03150f63}
h1 b{font-weight:inherit;color:#ffb444}
p{font:515 38px Rail;letter-spacing:-.78px;margin-top:41px}
section{margin-top:auto;color:#ffbd63;font:640 32px Rail;letter-spacing:-.45px}
section i{width:56px;height:56px;background:#ffb345;color:#132021;display:grid;place-items:center;border-radius:50%}
section svg{width:25px;height:25px;margin-left:4px}
`
const sheet = `<main><header>${mark}OPEN SOURCE <i></i>AGENT SKILL</header>
<h1>Realism<br>Lab<b>.</b></h1>
<p>Build and test 2D and 3D games</p>
<section><i><svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 1L23 12L3 23Z"/></svg></i>Play The Orchard Line</section></main>`
const b = await chromium.launch()
try {
  const p = await b.newPage({ viewport: { width: 1600, height: 800 } })
  const img = await data('orchard/frames/title-on.webp')

  await p.setContent(
    '<!doctype html><html lang="en"><meta charset="utf-8"><style>' +
      css +
      '</style><body><img src="' +
      img +
      '" alt=""/>' +
      sheet +
      '</body></html>',
  )
  await p.evaluate(async () => {
    await document.images[0].decode()
    await document.fonts.ready
  })
  await p.screenshot({
    path: fileURLToPath(new URL('media/line/realism-lab.jpg', home)),
    type: 'jpeg',
    quality: 93,
  })
  await p.locator('img').evaluate((e) => e.remove())
  await p.screenshot({ path: fileURLToPath(new URL('plate.png', stage)), omitBackground: true })
} finally {
  await b.close()
}
if (process.argv.includes('--motion')) {
  const dst = new URL('media/line/arrival.webp', home)
  const w = 960,
    q = 63
  const run = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-nostdin',
      '-y',
      '-framerate',
      '60',
      '-i',
      '../film/frames/title/%04d.png',
      '-i',
      'plate.png',
      '-filter_complex',
      '[0:v]fps=15,crop=1920:960:0:54,scale=' +
        w +
        ':' +
        w / 2 +
        ':flags=lanczos,format=rgba[scene];[1:v]scale=' +
        w +
        ':' +
        w / 2 +
        ':flags=lanczos[print];[scene][print]overlay=format=rgb,format=bgra',
      '-frames:v',
      '60',
      '-c:v',
      'libwebp_anim',
      '-compression_level',
      '5',
      '-quality',
      String(q),
      '-loop',
      '1',
      fileURLToPath(dst),
    ],
    { cwd: fileURLToPath(stage), stdio: 'inherit' },
  )
  if (run.error || run.status) throw run.error || Error('Motion encoder')
}
