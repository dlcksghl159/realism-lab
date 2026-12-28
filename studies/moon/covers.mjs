/** Build the link cards with the same type and image files as the game page. */
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
const out = fileURLToPath(new URL('../../.local/moon/plates/', import.meta.url))
await mkdir(out, { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 800 } })
  await page.goto(new URL('moonwinder.html', process.env.LAB_URL || 'http://127.0.0.1:4178/').href)
  await page.addStyleTag({
    content: `
    @font-face { font-family: B;src:url(fonts/barlow.woff2) }
    body { height:800px; overflow:hidden; position:relative; background:#060f12 url(media/moon/cover.webp) center 72% / cover no-repeat; }
    body:before{content:'';position:absolute;inset:0;background:
      linear-gradient(90deg,#051014f7 0%,#050f13e0 21%,#07141699 36%,#09111241 47%,transparent 55%),
      linear-gradient(0deg,#040e12d4,transparent 17%,transparent 70%,#02091357)}
    #lockup {position:absolute;left:5.6%;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;}
    .inside{width:616px;text-align:center;color:#ffedc8}
    .inside img{width:100%}
    .inside .star{width:40%;margin:0 auto 30px}
    .inside p{font:600 40px/1.12 Cormorant;margin-top:30px;letter-spacing:-.013em;text-shadow:0 2px 5px #000}
    .book{font:500 34px/1.24 Instrument;letter-spacing:-.015em}
    .book strong{font:normal 196px/.84 B;letter-spacing:-.022em;display:block;margin:64px 0 39px;}
    .book strong span{color:#ffb443}
    .cap,.play{display:flex;align-items:center;gap:20px}
    .cap{font-size:25px;font-weight:680;letter-spacing:.118em}
    .cap img{width:55px}
    .play{font-size:30px;font-weight:690;letter-spacing:-.006em;margin-top:49px}
    .play i{font-style:normal;display:grid;place-items:center;width:57px;height:57px;border-radius:50%;background:#ffb443}
    .play i:after{content:'';border:12px solid transparent;border-right:0;border-left:20px solid #0c1a1a;margin-left:5px}
  `,
  })
  const lockups = {
    moonwinder: `<div class="inside"><img class="star" src="moon/crest.svg" alt="">
    <img src="moon/wordmark.svg" alt="Moonwinder"><p>Wind three moons. Slip past the owls.<br>Wake the sky clock.</p></div>`,
    'realism-lab': `<div class="book"><div class="cap"><img src="mark.svg" alt="">OPEN SOURCE</div>
    <strong>REALISM<br>LAB<span>.</span></strong>An agent skill for building 3D games
    <div class="play"><i></i>Play Moonwinder</div></div>`,
  }
  for (const [slug, markup] of Object.entries(lockups)) {
    await page.evaluate(async (body) => {
      document.body.innerHTML = '<div id="lockup">' + body + '</div>'
      await Promise.all(Array.from(document.images, (img) => img.decode()))
      void document.body.offsetHeight
      await document.fonts.ready
    }, markup)
    await page.screenshot({ path: join(out, slug + '.jpg'), type: 'jpeg', quality: 94 })
  }
} finally {
  await browser.close()
}
