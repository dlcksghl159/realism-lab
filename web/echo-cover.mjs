/** Social image made from the live diagram and the measured default setting. */
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(new URL('echo.html', process.env.LAB_URL || 'http://127.0.0.1:4178/').href)
  await page.waitForSelector('body[data-ready=yes]')
  await page.evaluate(() => {
    const box = document.createElement('div')
    box.className = 'card'
    box.append(
      document.querySelector('.brand'),
      document.querySelector('h1'),
      document.querySelector('.readings'),
    )
    document.body.append(box, document.querySelector('.paper'))
  })
  await page.addStyleTag({
    content: `
 body{display:grid;height:630px;grid-template-columns:430px 770px;background:#0b1c21;overflow:hidden}
 header.bar,main,footer.bar{display:none}
 .card{display:flex;flex-direction:column;justify-content:center;gap:54px;padding:0 10px 0 55px;align-items:start;position:relative}
 .brand{font-size:33px;gap:12px}
 .brand img{width:46px;height:46px}
 h1{font-size:108px;max-width:365px;line-height:.9}
 .readings{padding:0;width:100%}
 .readings strong{font-size:73px}
 .readings span{font-size:19px}
 .readings>div+div{padding-left:24px}
 .paper{height:630px;margin-right:16px}
 `,
  })
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((done) =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done))),
    )
  })
  await page.screenshot({
    path: fileURLToPath(new URL('../docs/media/echo/doors.jpg', import.meta.url)),
    quality: 94,
  })
} finally {
  await browser.close()
}
