import { newRun } from './route.mjs'
import { pixelGrid } from '../../skills/realism-lab/scripts/pixelgrid.mjs'
const find = (id) => document.getElementById(id)
const ways = {
  output:
    'Output subtracts the camera first, scales the difference and rounds once at the display. The cat can move in single display pixels. Adjacent sprites no longer have to share a low-resolution grid.',
  view: 'View subtracts first and rounds on the art grid. The courier holds still and every pixel shares the same grid. The scenery has to move four display pixels at a time.',
  remainder:
    'Camera remainder scrolls the scene one display pixel at a time but keeps the courier on the world grid. Watch how often the silhouette changes position.',
}
const anchor = 50.375
const zoom = 4
const at = (i) => 89.125 + (i * 23.5) / 60
const place = (k, i) => pixelGrid(at(i) - anchor, zoom, k).project(at(i))
function movements(mode) {
  let total = 0
  for (let j = 1; j < 120; j++) total += place(mode, j) !== place(mode, j - 1)
  return total
}
export function survey(render) {
  const cursor = find('cursor'),
    toggle = find('roll'),
    mode = find('case')
  const runner = newRun()
  let playing = false,
    start = 0,
    origin = 0
  function paint() {
    const n = Number(cursor.value)
    runner.x = at(n)
    const second = mode.value
    for (const [id, key, readout] of [
      ['before', 'world', 'base'],
      ['after', second, 'result'],
    ]) {
      const canvas = find(id)
      const { x } = render(canvas, runner, zoom, {
        mode: key,
        time: 0,
        viewX: runner.x - anchor,
        crop: 91 * zoom,
        actor: 'run2',
      })
      const ctx = canvas.getContext('2d')
      const goal = anchor * zoom
      ctx.fillStyle = '#fff6ce'
      for (let i = 2; i < canvas.height; i += 10) ctx.fillRect(goal - 0.5, i, 2, 5)
      ctx.fillStyle = '#2d1b36'
      ctx.fillRect(x - 2, 178, 5, 15)
      ctx.fillStyle = '#ffce70'
      ctx.fillRect(x - 1, 179, 3, 13)
      find(readout).textContent = 'x = ' + x + ' px'
    }
    find('step').textContent = n + 1 + ' / 120'
    cursor.setAttribute('aria-valuetext', 'Frame ' + (n + 1) + ' of 120')
    if (n === 119) stop()
  }
  function compare() {
    const key = mode.value
    find('idea').textContent = ways[key]
    find('findings').textContent =
      `World moves ${movements('world')} times in 119 steps. ${mode.selectedOptions[0].textContent} moves ${movements(key)} times.`
    const right = find('after')
    right.setAttribute('aria-label', mode.selectedOptions[0].textContent + ' grid example')
    paint()
  }
  function stop() {
    playing = false
    toggle.setAttribute('aria-pressed', 'false')
    toggle.setAttribute('aria-label', 'Play test')
    toggle.querySelector('use').setAttribute('href', '#play')
  }
  function step(d) {
    stop()
    cursor.value = String((Number(cursor.value) + d + 120) % 120)
    paint()
  }
  function animate(time) {
    if (!playing) return
    const to = Math.min(119, Math.max(0, origin + Math.floor((time - start) * 0.06)))
    if (to !== Number(cursor.value)) {
      cursor.value = String(to)
      paint()
    }
    if (playing) requestAnimationFrame(animate)
  }
  let drawn = false
  function ready() {
    if (drawn) return
    drawn = true
    compare()
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) ready()
    else stop()
  })
  observer.observe(find('before'))
  toggle.onclick = () => {
    if (playing) return stop()
    origin = Number(cursor.value)
    if (origin === 119) {
      origin = 0
      cursor.value = '0'
      paint()
    }
    playing = true
    start = performance.now()
    toggle.setAttribute('aria-pressed', 'true')
    toggle.setAttribute('aria-label', 'Pause test')
    toggle.querySelector('use').setAttribute('href', '#p')
    requestAnimationFrame(animate)
  }
  cursor.oninput = () => {
    stop()
    paint()
  }
  find('next').onclick = () => step(1)
  find('prev').onclick = () => step(-1)
  mode.onchange = () => {
    stop()
    compare()
  }
  return stop
}
