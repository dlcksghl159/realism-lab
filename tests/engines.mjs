/** Set LAB_ENGINE to firefox or webkit to repeat the UI checks. */
import { chromium, firefox, webkit } from 'playwright'
export const engine = process.env.LAB_ENGINE || 'chromium'
export async function openBrowser(options) {
  if (engine === 'chromium') return chromium.launch(options)
  if (engine === 'firefox') return firefox.launch({ firefoxUserPrefs: { 'media.volume_scale': '0' } })
  if (engine === 'webkit') return webkit.launch()
  throw Error('Unsupported LAB_ENGINE')
}
