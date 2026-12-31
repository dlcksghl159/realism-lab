/** Recreate the article's paired illustration with the same local app. */
import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
try {
  const page = await browser.newPage()
  await page.goto(new URL('../../skills/realism-lab/scripts/veil.html#en', import.meta.url).href)
  await page.waitForSelector('body[data-ready]')
  const uri = await page.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 1928
    c.height = 540
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#f5f1e6'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(document.querySelector('#sideArt'), 0, 0)
    document.getElementById('close').click()
    ctx.drawImage(document.querySelector('#frontArt'), 968, 0)
    return c.toDataURL('image/jpeg', 0.91)
  })
  await writeFile(new URL('./coast.jpg', import.meta.url), Buffer.from(uri.split(',')[1], 'base64'), {
    flag: process.argv.includes('--write') ? 'w' : 'wx',
  })
} finally {
  await browser.close()
}
