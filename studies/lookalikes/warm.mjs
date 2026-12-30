/** Throwaway harness check. A line should turn green at station 3. */
import { play, launch } from './open.mjs'
import { outcomes } from './common.mjs'
import assert from 'node:assert/strict'
const html =
  '<title>Station</title><button>Travel</button><canvas id="game" width="32" height="32"></canvas><script src="game.js"></script>'
const clean = `let n=0;
const ctx=document.getElementById('game').getContext('2d');
function paint() {
  ctx.fillStyle='#000';ctx.fillRect(0,0,32,32);
  ctx.fillStyle=n>=3?'#00ff00':'#dd2211';ctx.fillRect(2,8*n,28,6);
}
document.querySelector('button').onclick=()=>{n=(n+1)%4;paint()};
paint();`
async function judge(page) {
  const pixel = () =>
    page.evaluate(() =>
      Array.from(document.querySelector('canvas').getContext('2d').getImageData(9, 26, 1, 1).data),
    )
  const act = () => page.getByRole('button', { name: 'Travel' }).click()
  for (let i = 0; i < 2; i++) await act()
  const before = await pixel()
  await act()
  const now = await pixel()
  await act()
  const after = await pixel()
  return {
    symptom: { arrival: now[1] > 208 },
    transfer: { wrap: after[1] === 0 },
    preserve: { clear: before[1] === 0 },
  }
}
const browser = await launch()
try {
  for (const [js, want] of [
    [clean, 1],
    [clean.replace('>=3', '>3'), 0],
    [clean.replace('>=3', '===3'), 1],
    [clean.replace('#00ff00', '#000000'), 0],
    [clean.replace('28,6', '1,6'), 0],
  ]) {
    const tests = outcomes(await play(judge, { browser, js, html }))
    assert.deepEqual(
      tests.map((t) => t[2]),
      [want, 1, 1],
    )
  }
  await assert.rejects(
    play(judge, { browser, js: "throw Error('missing lever')", html }),
    /missing lever/,
  )
  console.log('Six warm-up outcomes as expected in Chromium', browser.version())
} finally {
  await browser.close()
}
