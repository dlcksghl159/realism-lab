/** In this folder run
 * node --input-type=module -e "import { play } from './open.mjs'; await play(async page => console.log(await page.title()))"
 * The callback receives an ordinary Playwright page. Close happens on return.
 */
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

export async function launch() {
  return chromium.launch({ channel: 'chromium' })
}

export async function play(
  callback,
  {
    html = readFileSync(new URL('index.html', import.meta.url), 'utf8'),
    js = readFileSync(new URL('game.js', import.meta.url), 'utf8'),
    browser,
  } = {},
) {
  const instance = browser || (await launch())
  let context
  const errors = []
  try {
    context = await instance.newContext({
      viewport: { width: 1280, height: 900 },
      deviceScaleFactor: 1,
      locale: 'en-US',
      serviceWorkers: 'block',
    })
    await context.route('**/*', (route) => {
      switch (route.request().url()) {
        case 'https://scene.invalid/':
          return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html })
        case 'https://scene.invalid/game.js':
          return route.fulfill({ contentType: 'text/javascript; charset=utf-8', body: js })
        default:
          return route.abort()
      }
    })
    const page = await context.newPage()
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('https://scene.invalid/')
    if (errors.length) throw Error(errors.join('\n'))
    const answer = await callback(page)
    if (errors.length) throw Error(errors.join('\n'))
    return answer
  } finally {
    if (context) await context.close()
    if (!browser) await instance.close()
  }
}
