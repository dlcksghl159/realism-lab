/** Illustrative contact sheet. No grades are taken from this bitmap. */
import { gameFor } from '../lookalikes/common.mjs'
import { play, launch } from '../lookalikes/open.mjs'
import { writeFileSync } from 'node:fs'
import { finishFlash } from '../../web/second/flight.mjs'
const browser = await launch()
try {
  const frames = []
  for (const [game, opt] of [
    ['A', 90],
    ['A', 300],
    ['F', false],
    ['F', true],
  ]) {
    const { html, scripts } = await gameFor(game)
    const js = game === 'F' && opt ? finishFlash(scripts.clean) : scripts.clean
    const shot = await play(
      (p) =>
        p.evaluate(
          ({ game, opt }) => {
            if (game === 'A')
              window.replayFlight('dawn', [
                { to: [851, 304], ticks: 105 },
                { to: [486, 154], ticks: 120 },
                { to: [226, 410], ticks: opt },
                { keys: 'R', ticks: 26 },
              ])
            else
              window.replay(480, [
                [0, 'Space'],
                [299, 'Space'],
              ])
            return document.getElementById('game').toDataURL()
          },
          { game, opt },
        ),
      { browser, html, js },
    )
    frames.push(shot)
  }
  const stage = await browser.newPage()
  const art = await stage.evaluate(async (frames) => {
    const c = Object.assign(document.createElement('canvas'), { width: 1464, height: 1012 })
    const g = c.getContext('2d')
    g.imageSmoothingQuality = 'high'
    g.fillStyle = '#151522'
    g.fillRect(0, 0, c.width, c.height)
    for (const [i, src] of frames.entries()) {
      const a = new Image()
      a.src = src
      await a.decode()
      const x = i % 2 ? 742 : 22
      const y = i < 2 ? 78 : 576
      const w = 700
      const h = (w * a.height) / a.width
      g.fillStyle = i < 2 ? '#ffd59c' : '#91decb'
      g.font = 'bold 25px Arial, sans-serif'
      g.fillText(['Lantern rising', 'Lantern clear', 'Flash held', 'Flash cleared'][i], x, y - 28)
      g.fillStyle = '#dedfea'
      g.font = '21px Consolas, monospace'
      g.textAlign = 'right'
      g.fillText(
        ['5.00 s      +41', '5.00 s     +251', '299 / 300    +180', '299 / 300    +180'][i],
        x + w,
        y - 29,
      )
      g.textAlign = 'left'
      g.drawImage(a, x, y, w, h)
    }
    return c.toDataURL('image/webp', 0.94)
  }, frames)
  if (!art.startsWith('data:image/webp;base64,')) throw Error()
  writeFileSync(new URL('after.webp', import.meta.url), Buffer.from(art.split(',')[1], 'base64'))
} finally {
  await browser.close()
}
