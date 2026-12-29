import { $, icon } from './receipt.js'
import { length } from './ritual.mjs'
import { reel, cinematicLength } from './lens.mjs'
import { garnishes, leaves } from './orders.mjs'
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const tab = $('tour')
export function studio({ leave, notify, invalidate, click, freeze }) {
  let angle = 4,
    height = 42,
    zoom = 1.25,
    split = false,
    wipe = 0.48
  let t = length,
    pick = 0,
    movie = false,
    playing = false,
    clean = false
  let pointers = new Map()
  function show(k, film = false) {
    pick = k
    t = film ? 0 : length
    movie = film
    playing = film
    clean = false
    tab.hidden = false
    pointers.clear()
    document.body.classList.add('touring')
    buttons()
    $('exitTour').focus({ preventScroll: true })
    invalidate()
  }
  const tool = (action, text, title = '', symbol = '') =>
    `<button data-action="${action}" type="button" title="${title || text}">${symbol ? icon(symbol) : ''}${text}</button>`
  function buttons() {
    tab.innerHTML = `<div class="bar">
      <button type="button" data-action="leave" id="exitTour">${icon('undo')}Back to game</button>
      ${tool('hide', 'Clean view', 'Toggle controls (V)', 'camera')}
    </div>
    <div id="split" ${!movie && split ? '' : 'hidden'}><b>Base</b><b>Finish</b></div>
    <div class="studio">
    ${
      movie
        ? '<p>Yuja House · Camera study</p>'
        : `<div class="views">
       ${garnishes.map((g, i) => `<button data-action="inspect-${i}" aria-pressed="${i === pick}"><img src="art/pick-${g}.webp" width="29" height="29" alt="">${leaves[i]}</button>`).join('')}
    </div>`
    }
    <div class="studio-row">
     ${tool('play', playing ? 'Pause' : movie ? 'Play' : 'Pour', 'Play or pause (Space)', playing ? 'pause' : 'play')}
     ${movie ? '' : `<button data-action="compare" aria-pressed="${split}">Compare</button>`}
     ${tool('film', movie ? 'Orbit' : 'Watch film')}
     ${movie ? '' : tool('reset-view', 'Reset')}
    </div>
    <label class="time">${movie ? 'Film' : 'Pour'} <input type="range" data-track="time" aria-label="${movie ? 'Film' : 'Pour'} position in seconds" min="0" max="${movie ? cinematicLength : length}" value="${t}" step=".001"></label>
    ${!movie && split ? `<label class="time">Split <input type="range" data-track="split" aria-label="Base material coverage in percent" value="${Math.round(wipe * 100)}" min="0" max="100" step="1"></label>` : ''}
    ${movie ? '' : `<p>${split ? 'Same view and light. Compare flat finishes and surface detail.' : 'Drag to orbit · Scroll or pinch to zoom'}</p>`}
    </div>`
    hide(clean)
    label()
  }
  function hide(on) {
    clean = on
    tab.classList.toggle('clean', clean)
    if (clean) {
      tab.tabIndex = 0
      tab.focus({ preventScroll: true })
      notify('Clean view. Tap or press V to show controls.')
    } else tab.removeAttribute('tabindex')
  }
  function label() {
    tab.style.setProperty('--split', 100 * wipe + '%')
    const control = tab.querySelector('input[data-track=time]')
    if (control) {
      control.value = t
      control.setAttribute('aria-valuetext', t.toFixed(2) + ' seconds')
    }
  }
  function sync(key) {
    const before = document.activeElement
    const action = key || before?.dataset?.action
    const track = before?.dataset?.track
    buttons()
    if (action) tab.querySelector('[data-action="' + action + '"]')?.focus({ preventScroll: true })
    if (track) tab.querySelector('[data-track="' + track + '"]')?.focus({ preventScroll: true })
    invalidate()
  }
  function input(k) {
    if (k === 'leave' || k === 'cancel' || k === 'start') {
      pointers.clear()
      playing = false
      tab.hidden = true
      tab.innerHTML = ''
      document.body.classList.remove('touring')
      leave()
      return
    }
    if (k === 'hide' || k === 'camera') {
      hide(!clean)
      if (!clean) tab.querySelector('[data-action=hide]').focus({ preventScroll: true })
      return
    }
    if (k === 'play' || k === 'confirm') {
      if (!playing && t >= (movie ? cinematicLength : length) - 0.0001) t = 0
      playing = !playing
      if (playing && !movie && t === 0) click()
    } else if (k === 'film') {
      movie = !movie
      t = movie ? 0 : length
      playing = movie
    } else if (k === 'compare' || k === 'undo') {
      if (movie) return
      split = !split
    } else if (k === 'reset-view') {
      angle = 4
      height = 42
      zoom = 1.25
      wipe = 0.48
    } else if (k.startsWith('inspect-')) {
      pick = Number(k.at(-1))
      movie = false
    } else if (['up', 'down', 'left', 'right'].includes(k)) {
      if (movie) {
        t = clamp(t + (k === 'left' ? -0.33 : 0.33), 0, cinematicLength)
        playing = false
      } else {
        angle = clamp(angle + ({ left: -10, right: 10 }[k] || 0), -105, 105)
        height = clamp(height + ({ up: 6, down: -6 }[k] || 0), 22, 84)
      }
    } else if (k === 'zin' || k === 'zout')
      zoom = clamp(zoom * (k === 'zin' ? 1.14 : 1 / 1.14), 0.72, 2.78)
    else return
    sync()
  }
  function advance(dt) {
    if (!playing) return
    const end = movie ? cinematicLength : length
    t = Math.min(t + dt, end)
    if (t >= end) {
      playing = false
      sync()
    } else label()
  }
  function shot(sceneTime, aspect) {
    if (movie) {
      const scene = reel(Math.min(t, cinematicLength))
      // Keep the complete composition when the phone is upright.
      if (aspect < 1.25) scene.scale = 1.02
      return scene
    }
    const theta = (angle * Math.PI) / 180,
      ramp = (height * Math.PI) / 180
    const center = 100
    const d = 600
    const span = Math.cos(ramp) * d
    const eye = [Math.sin(theta) * span, center + Math.sin(ramp) * d, Math.cos(theta) * span]
    const focal = 48 * zoom
    return {
      shot: [eye, [0, center, 0], focal, 10.6, [0, 83, 2]],
      choice: garnishes[pick],
      clock: freeze() ? 0 : sceneTime,
      mist: 0.47,
      flow: t,
      rise: aspect < 0.69 ? 0.231 : aspect < 1 ? 0.169 : 0.102,
      scale: Math.min(0.942, 1.175 / aspect),
      compare: split ? wipe : 0,
    }
  }
  tab.addEventListener('input', (e) => {
    const control = e.target
    if (control.dataset.track === 'split') wipe = control.valueAsNumber / 100
    if (control.dataset.track === 'time') {
      t = control.valueAsNumber
      playing = false
      const play = tab.querySelector('[data-action=play]')
      play.innerHTML = icon('play') + (movie ? 'Play' : 'Pour')
    }
    label()
    invalidate()
  })
  let dragged = false
  const gap = () => {
    const [a, b] = pointers.values()
    return Math.max(5, Math.hypot(b.x - a.x, b.y - a.y))
  }
  tab.addEventListener('pointerdown', (e) => {
    if (e.target !== tab) return
    dragged = false
    tab.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  })
  tab.addEventListener('pointermove', (e) => {
    const q = pointers.get(e.pointerId)
    if (!q || movie) return
    const before = pointers.size === 2 ? gap() : 0
    const dx = e.clientX - q.x,
      dy = e.clientY - q.y
    q.x = e.clientX
    q.y = e.clientY
    if (dx || dy) dragged = true
    if (before) zoom = clamp((zoom * gap()) / before, 0.72, 2.78)
    else {
      angle = clamp(angle - dx * 0.31, -105, 105)
      height = clamp(height + dy * 0.17, 22, 84)
    }
    invalidate()
  })
  tab.addEventListener('lostpointercapture', (e) => pointers.delete(e.pointerId))
  tab.addEventListener('click', (e) => {
    if (e.target === tab && !dragged && clean) input('hide')
  })
  tab.addEventListener(
    'wheel',
    (e) => {
      if (e.target.closest('.studio') || movie) return
      e.preventDefault()
      zoom = clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.72, 2.78)
      invalidate()
    },
    { passive: false },
  )
  return {
    show,
    input,
    advance,
    shot,
    get state() {
      return { angle, height, zoom, split, wipe, movie, t, playing, pick, clean }
    },
  }
}
