/** Observe layout in the shipping DOM. No GPU is needed. */
import { display } from '../../web/court/hud.js'
import { optionsFor } from '../../web/court/options.js'
import { el } from '../../web/court/elements.js'

const selectors = {
  red: '.ember',
  blue: '.heron',
  pause: '#score button',
  walk: '#moveKeys',
  stick: '#stick',
  ward: '#actions [data-key="ward"]',
  slip: '#actions [data-key="slip"]',
  slash: '#actions [data-key="slash"]',
  title: '#headline',
  hint: '#advice',
  caption: '#caption',
}
export function areas(touch, large) {
  const b = document.body
  b.dataset.page = 'play'
  b.classList.toggle('large', large)
  b.classList.toggle('solid', large)
  b.classList.toggle('touch', touch)
  b.dataset.input = touch ? 'touch' : 'keys'
  el('poster').hidden = el('title').hidden = true
  el('play').hidden = false
  const options = optionsFor()
  Object.assign(options.values, { solid: large, large })
  const ui = display({ touch, options, deviceName: b.dataset.input, audio: { signal() {}, event() {} } })
  let r
  function visit(move = '', hint = null, key) {
    r = {
      kind: 'duel',
      marks: [3, 3],
      hint,
      bout: {
        clock: { wall: 147 },
        number: 1,
        enemy: { action: move },
        score: 0,
        touches: 0,
        errors: 0,
        status: 'fight',
      },
    }
    ui.reset()
    ui.controls(r)
    if (key) ui.onEvent({ key, kind: move, wall: 143 })
    ui.paint(r)
    const all = {}
    for (const [id, sel] of Object.entries(selectors)) {
      const node = document.querySelector(sel)
      const q = node.getBoundingClientRect()
      if (q.width > 0 && q.height > 0)
        all[id] = [q.x, q.y, q.right, q.bottom].map((v) => Math.round(v * 10) / 10)
    }
    const margins = ui.margins(innerWidth, innerHeight, r).map((v) => +v.toFixed(6))
    return { margins, boxes: all }
  }
  return {
    idle: visit(),
    cross: visit('cross', 'ward', 'windup'),
    high: visit('high', 'slip', 'windup'),
    opening: visit('open', 'slash', 'parry'),
    hit: visit('', null, 'hit'),
    short: visit('', null, 'short'),
  }
}
window.sampleAreas = areas
