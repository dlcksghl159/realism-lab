/** Capture the initial configuration at a wide aspect for link previews. */
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(new URL('sight.html', process.env.LAB_URL || 'http://127.0.0.1:4178/').href)
  await page.waitForSelector('body[data-ready=yes]')
  await page.evaluate(() => {
    const strip = document.createElement('section')
    strip.className = 'card'
    strip.append(
      document.querySelector('header .brand'),
      document.querySelector('h1'),
      document.querySelector('.scores'),
    )
    document.body.append(strip)
  })
  await page.addStyleTag({
    content: `
 :root{--edge:0px}
 body{overflow:hidden}
 .bar,.end,#timing,#pursuit,.edition,.below,.bench,.subjects,.tools{display:none!important}
 #sight{padding:0}
 .lab{border:none;border-radius:0;display:block}
 .viewport{height:630px;width:680px;margin-left:auto}
 .card{position:absolute;inset:0 auto 0 0;width:520px;background:#0b1316;display:flex;flex-direction:column;align-items:start;justify-content:center;padding:52px;gap:43px}
 h1{font-size:103px;line-height:.92}
 .brand{font-size:33px;gap:12px}
 .brand img{width:46px;height:46px}
 .scores{width:450px;border:0;margin:0;padding:0}
 .scores>div>span{font-size:18px;font-weight:650}
 .scores>div+div{padding-left:36px}
 .scores strong{font-size:95px}
 .scores small{display:none}
 `,
  })
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((ok) =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))),
    )
  })
  await page.screenshot({
    path: fileURLToPath(new URL('../docs/media/watch/sight.jpg', import.meta.url)),
    quality: 94,
  })
} finally {
  await browser.close()
}
