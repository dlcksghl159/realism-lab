import { Exposure } from './media/watch/exposure.js'

const $ = (id) => document.getElementById(id)
const all = (name) => [...document.querySelectorAll(name)]
const fract = (x) => x - Math.floor(x)
const limit = (x, a, b) => Math.min(b, Math.max(a, x))
const turn = Math.PI * 2
const choices = ['Chest', 'Grid', 'Surface', 'Spread']
const explanations = [
  'One ray at 68% of the target’s height. For the props, this is the same relative point.',
  'A regular 3 × 3 grid over the whole rectangle. Some points can land in empty air.',
  'Nine points near the centres of equal areas on the model, stored from a nearby angle.',
  'Nine surface points staggered across the silhouette to break up repeating rows.',
]
const params = new URL(location.href).searchParams
function setting(name, initial, min, max) {
  const raw = params.get(name)
  if (!raw || !/^\d{1,4}$/.test(raw)) return initial
  return limit(Number(raw), min, max)
}
const state = {
  subject: setting('target', 0, 0, 2),
  policy: setting('points', 2, 0, 3),
  cover: setting('cover', 4, 0, 5),
  opening: setting('open', 26, 0, 39),
  reveal: !!setting('xray', 0, 0, 1),
  dots: !!setting('dots', 1, 0, 1),
}
let data
const pictures = all('.subjects img')
const fmt = (n) => n.toLocaleString('en-US')
const percent = (v) => Math.round(v * 100) + '%'
function range(id) {
  const input = $(id)
  const distance = input.max - input.min
  input.style.setProperty('--stop', distance ? (100 * (input.value - input.min)) / distance + '%' : '0%')
  return Number(input.value)
}
function context(el) {
  const { width: w, height: h } = el.getBoundingClientRect()
  const scale = Math.min(2, devicePixelRatio || 1)
  if (el.width !== Math.round(w * scale) || el.height !== Math.round(h * scale)) {
    el.width = Math.max(1, Math.round(w * scale))
    el.height = Math.max(1, Math.round(h * scale))
  }
  const c = el.getContext('2d')
  c.setTransform(el.width / Math.max(1, w), 0, 0, el.height / Math.max(1, h), 0, 0)
  c.clearRect(0, 0, w, h)
  return { w, h, c }
}
function line(c, a, b, x, y, col, size = 1) {
  c.beginPath()
  c.moveTo(a, b)
  c.lineTo(x, y)
  c.lineWidth = size
  c.strokeStyle = col
  c.stroke()
}
function disc(c, x, y, r, col) {
  c.beginPath()
  c.arc(x, y, r, 0, turn)
  c.fillStyle = col
  c.fill()
}
function depth(colours, paint) {
  for (const [p, col] of colours) paint.addColorStop(p, col)
  return paint
}
function allowed(kind, q, u, v) {
  const stripe = fract(4 * u + 0.137)
  return (
    [u, v, 0.6 * u + 0.4 * v, Math.abs(2 * u - 1), stripe, Math.max(stripe, fract(3 * v + 0.37))][kind] <
    q
  )
}

function cover(c, w, h, x0, y0, sw, sh, q, shape) {
  const ux = (u) => x0 + (1 - u) * sw
  const vy = (v) => y0 + (1 - v) * sh
  const block = (lo, hi, horizontal = false) => {
    const length = horizontal ? w : h
    const min = horizontal ? vy(hi) : ux(hi)
    const max = horizontal ? vy(lo) : ux(lo)
    if (min >= (horizontal ? h : w) || max <= 0) return
    c.save()
    if (horizontal) c.transform(0, 1, 1, 0, 0, 0)
    const x = Math.max(min, -w),
      width = Math.min(max, 2 * w) - x
    const panel = depth(
      [
        [0, '#0a161a'],
        [0.08, '#16282e'],
        [0.36, '#1b2d32'],
        [0.86, '#112228'],
        [1, '#091419'],
      ],
      c.createLinearGradient(x, 0, x + width, 0),
    )
    c.shadowColor = '#020b10ae'
    c.shadowBlur = 16
    c.shadowOffsetX = 6
    c.fillStyle = panel
    c.fillRect(x, -16, width, length + 32)
    c.shadowColor = 'transparent'
    c.fillStyle = '#48616a'
    c.fillRect(x, 0, Math.min(width, 1.25), length)
    c.fillStyle = '#8fa9b055'
    c.fillRect(x + width - 1, 0, 1, length)
    if (width > 14) {
      c.fillStyle = '#06131580'
      c.fillRect(x + width - 5, 0, 3, length)
      c.fillStyle = '#71919830'
      c.fillRect(x + 3, 0, 0.8, length)
    }
    c.restore()
  }
  c.save()
  if (state.reveal) c.globalAlpha = 0.15
  if (shape === 0) block(q, 12)
  if (shape === 1) block(q, 12, true)
  if (shape === 2) {
    const y = (x) => y0 + ((1 - q - (0.6 * (x - x0)) / sw) * sh) / 0.4
    c.beginPath()
    c.moveTo(-w, -3 * h)
    c.lineTo(2 * w, -3 * h)
    c.lineTo(2 * w, y(2 * w))
    c.lineTo(-w, y(-w))
    c.closePath()
    c.fillStyle = '#132229'
    c.shadowBlur = 16
    c.shadowColor = '#000a'
    c.fill()
    line(c, 0, y(0), w, y(w), '#6e858f', 2)
  }
  if (shape === 3) {
    block(-12, (1 - q) / 2)
    block((1 + q) / 2, 12)
  }
  if (shape >= 4) {
    if (shape === 5) {
      const n = Math.ceil((h / sh) * 3) + 2
      for (let i = -n; i <= n; i++) block((i + q - 0.37) / 3, (i + 1 - 0.37) / 3, true)
    }
    const n = Math.ceil((w / sw) * 4) + 2
    for (let i = -n; i <= n; ++i) block((i + q - 0.137) / 4, (i + 1 - 0.137) / 4)
  }
  c.restore()
}

function surface() {
  const canvas = $('studio')
  const { w, h, c } = context(canvas)
  const { subject, policy, cover: mode, opening, dots, reveal } = state
  const card = data.cards[subject],
    points = card.ray[policy]
  const q = (opening + 0.5) / 40
  const [cx, cy, cw, ch] = card.crop
  const phone = w < 450
  const band = phone ? 136 : 167
  const sw = Math.min(((h - band) * cw) / ch, w * 0.8),
    sh = (sw * ch) / cw
  const left = (w - sw) * 0.5,
    top = (h - sh) * 0.5 - (phone ? 5 : 8)
  const light = c.createRadialGradient(w * 0.47, h * 0.45, 0, w * 0.47, h * 0.45, Math.max(w, h) * 0.69)
  c.fillStyle = depth(
    [
      [0, '#90bcc0'],
      [0.32, '#578491'],
      [0.64, '#2c515e'],
      [1, '#0d2028'],
    ],
    light,
  )
  c.fillRect(0, 0, w, h)
  for (let x = (w / 2) % 36; x < w; x += 36) line(c, x, 0, x, h, '#d4ffff14')
  for (let y = (h / 2) % 36; y < h; y += 36) line(c, 0, y, w, y, '#d4ffff14')
  c.save()
  c.shadowColor = '#061217bd'
  c.shadowBlur = 35
  c.shadowOffsetY = 10
  const img = pictures[subject]
  c.drawImage(
    img,
    cx * img.naturalWidth,
    cy * img.naturalHeight,
    cw * img.naturalWidth,
    ch * img.naturalHeight,
    left,
    top,
    sw,
    sh,
  )
  c.restore()
  cover(c, w, h, left, top, sw, sh, q, mode)
  c.fillStyle = depth(
    [
      [0, '#020f16d4'],
      [0.17, '#04121908'],
      [0.74, '#020e1500'],
      [1, '#020e15d6'],
    ],
    c.createLinearGradient(0, 0, 0, h),
  )
  c.fillRect(0, 0, w, h)
  for (const dx of [-1, 1])
    for (const dy of [-1, 1]) {
      const x = left + sw / 2 + dx * (sw / 2 + 8),
        y = top + sh / 2 + dy * (sh / 2 + 6)
      line(c, x, y, x - 12 * dx, y, '#b2d0d5c7', 1.5)
      line(c, x, y, x, y - 12 * dy, '#b2d0d5c7', 1.5)
    }
  let hits = 0
  for (const [u, v] of points) {
    const seen = allowed(mode, q, u, v)
    if (seen) hits++
    if (!dots) continue
    const x = left + (1 - u) * sw,
      y = top + (1 - v) * sh,
      r = phone ? 7.2 : 9
    disc(c, x, y, r + 1, '#081318ee')
    if (seen) {
      disc(c, x, y, r * 0.66, '#72f3e0')
      disc(c, x, y, r * 0.22, '#ddfff8')
    } else {
      c.lineCap = 'round'
      for (const k of [-1, 1])
        line(c, x - r * 0.42, y - k * r * 0.42, x + r * 0.42, y + k * r * 0.42, '#ffbf65', 2.3)
    }
  }
  const count = card.visible[mode][opening]
  const actual = count / card.total
  const guess = hits / points.length
  $('actual').textContent = percent(actual)
  $('guess').textContent = percent(guess)
  $('areaData').textContent = fmt(count) + ' of ' + fmt(card.total) + ' px'
  $('hitData').textContent =
    hits + ' of ' + points.length + (points.length === 1 ? ' point' : ' points') + ' clear'
  $('explain').textContent = explanations[policy]
  $('gap').textContent = (100 * q).toFixed(2) + '%'
  $('opening').setAttribute('aria-valuetext', $('gap').textContent)
  canvas.setAttribute(
    'aria-label',
    card.name +
      ', ' +
      data.families[mode] +
      ', ' +
      percent(actual) +
      ' visible. ' +
      choices[policy] +
      ' estimate ' +
      percent(guess) +
      (reveal ? '. X-ray preview.' : ''),
  )
}

function updateSight() {
  const { subject, policy, reveal, dots, cover, opening } = state
  for (const el of all('[data-subject]'))
    el.setAttribute('aria-pressed', +el.dataset.subject === subject)
  for (const el of all('[data-policy]')) el.setAttribute('aria-pressed', +el.dataset.policy === policy)
  $('reveal').setAttribute('aria-pressed', reveal)
  $('dots').setAttribute('aria-pressed', dots)
  $('dots').textContent = dots ? 'Hide points' : 'Show points'
  $('cover').selectedIndex = cover
  $('opening').value = opening
  range('opening')
  surface()
}
function sight() {
  for (const group of ['subject', 'policy'])
    for (const el of all('[data-' + group + ']')) {
      el.onclick = () => {
        state[group] = +el.dataset[group]
        updateSight()
      }
    }
  $('reveal').onclick = () => {
    state.reveal = !state.reveal
    updateSight()
  }
  $('dots').onclick = () => {
    state.dots = !state.dots
    updateSight()
  }
  $('cover').onchange = () => {
    state.cover = $('cover').selectedIndex
    updateSight()
  }
  $('opening').oninput = () => {
    state.opening = range('opening')
    surface()
  }
  $('restart').onclick = () => {
    Object.assign(state, { subject: 0, policy: 2, cover: 4, opening: 26, reveal: false, dots: true })
    updateSight()
  }
  updateSight()
}

const labels = ['Every tick', 'Hold', 'Confirm', 'Door event']
const pathLabels = ['Cancel each tick', 'Wait for 30 cm', 'Restart path', 'Join ahead']
let traces = []
let course = null
let active = null

function player(button, slider, hz, draw, action) {
  const key = $(button),
    value = $(slider)
  let frame = 0
  function stop() {
    if (active === stop) active = null
    cancelAnimationFrame(frame)
    key.querySelector('use').setAttribute('href', '#play')
    key.setAttribute('aria-label', 'Play ' + action)
  }
  key.onclick = () => {
    if (active === stop) {
      stop()
      return
    }
    active?.()
    active = stop
    key.querySelector('use').setAttribute('href', '#pause')
    key.setAttribute('aria-label', 'Pause ' + action)
    const start = performance.now()
    const offset = +value.value === +value.max ? 0 : +value.value
    function pump(now) {
      value.value = Math.min(+value.max, offset + Math.floor((Math.max(0, now - start) * hz) / 1000))
      draw()
      if (+value.value === +value.max) stop()
      else frame = requestAnimationFrame(pump)
    }
    pump(start)
  }
  value.oninput = () => {
    stop()
    draw()
  }
  return stop
}

function createTrace(title, policy) {
  const marks = []
  const end = 37 + range('duration')
  const everyday = policy === 0
  const actor = new Exposure({
    fullTicks: 36,
    period: everyday ? 1 : Number($('interval').value),
    phase: everyday ? 0 : range('phase'),
    confirm: policy > 1,
  })
  let first = null
  for (let t = 0; t < 144; t++) {
    const open = t >= 37 && t < end
    const out = actor.step(t, () => open, policy === 3 && (t === 37 || t === end))
    if (out.detected) first = t
    marks.push(out)
  }
  return { first, title, marks }
}

function showClock() {
  const tick = range('clockTick')
  const end = 37 + range('duration')
  $('timeStamp').textContent = 'Tick ' + tick
  $('timeStatus').textContent = tick >= 37 && tick < end ? 'Exposed' : 'Covered'
  $('clockTick').setAttribute('aria-valuetext', 'Tick ' + tick + ', ' + $('timeStatus').textContent)
  for (const [i, { first, title, marks }] of traces.entries()) {
    const el = $('trace' + i)
    const result = $('result' + i)
    const event = first !== null
    result.textContent = event ? 'Alert at ' + first : 'No alert'
    result.classList.toggle('fired', event)
    const { w, h, c } = context(el)
    const x = (t) => (t * w) / 144
    c.fillStyle = '#9bcfc6a6'
    c.fillRect(x(37), 0, x(end - 37), h)
    const tint = i === 0 ? '#102c35' : i === 1 ? '#ba4b1a' : '#16685c'
    c.beginPath()
    c.moveTo(0, h - 3)
    for (let t = 0; t < 144; t++) {
      const y = h - 3 - (h - 8) * marks[t].level
      c.lineTo(x(t), y)
      c.lineTo(x(t + 1), y)
    }
    c.lineWidth = 2
    c.strokeStyle = tint
    c.stroke()
    if (event) {
      line(c, x(first + 0.5), 0, x(first + 0.5), h, '#ac4019', 1.4)
      disc(c, x(first + 0.5), 5, 4, '#ac4019')
    }
    for (let t = 0; t < 144; t++)
      if (marks[t].queries > 0) {
        const y = h - 3
        line(c, x(t + 0.5), y, x(t + 0.5), h, '#28313790', 0.95)
      }
    const pos = x(tick + 0.5)
    line(c, pos, 0, pos, h, '#fcfaf0', 4)
    line(c, pos, 0, pos, h, '#14232b', 1.5)
    const level = marks[tick].level
    disc(c, pos, h - 3 - (h - 8) * level, 3, '#152c32')
    el.setAttribute(
      'aria-label',
      title + '. At tick ' + tick + ' suspicion is ' + percent(level) + '. ' + result.textContent,
    )
  }
}
function timing() {
  const duration = $('duration'),
    period = $('interval'),
    phase = $('phase')
  const render = () => {
    phase.max = Number(period.value) - 1
    phase.disabled = Number(period.value) === 1
    const ticks = range('duration')
    const offset = range('phase')
    $('durationText').textContent = ticks + ' ticks · ' + Math.round((1000 * ticks) / 120) + ' ms'
    $('phaseText').textContent = offset + (offset === 1 ? ' tick' : ' ticks')
    duration.setAttribute('aria-valuetext', $('durationText').textContent)
    phase.setAttribute('aria-valuetext', $('phaseText').textContent)
    traces = labels.map(createTrace)
    const [dense, hold, confirm, door] = traces.map((t) => t.first)
    const shut = 37 + ticks
    const message =
      hold !== null && hold >= shut
        ? 'Hold raises the alert behind cover.'
        : confirm === null && dense !== null
          ? 'Confirm has too little time to react.'
          : hold === null
            ? 'Hold never fills the meter.'
            : 'Hold raises the alert while the target is visible.'
    const answer =
      door === null
        ? 'The door event agrees with the reference. Neither raises an alert.'
        : 'The door event catches the target on tick ' + door + ', matching the reference.'
    $('tip').textContent = 'Cover starts at tick ' + shut + '. ' + message + ' ' + answer
    showClock()
  }
  for (const [i, label] of labels.entries()) {
    const row = document.createElement('div')
    row.className = 'trace'
    row.innerHTML =
      '<div class="row"><span>' +
      label +
      '</span><span id="result' +
      i +
      '"></span></div><canvas role="img" id="trace' +
      i +
      '"></canvas>'
    $('traces').append(row)
  }
  const stop = player('clockPlay', 'clockTick', 36, showClock, 'the exposure in slow motion')
  function initial(reset = false) {
    duration.value = reset ? 35 : setting('length', 35, 12, 72)
    const p = reset ? 12 : setting('period', 12, 1, 24)
    period.value = [1, 3, 6, 12, 24].includes(p) ? p : 12
    phase.max = Number(period.value) - 1
    phase.value = reset ? 2 : setting('phase', 2, 0, Number(phase.max))
    $('clockTick').value = reset ? 73 : setting('tick', 73, 0, 143)
    render()
  }
  for (const input of [duration, period, phase])
    input.oninput = () => {
      stop()
      render()
    }
  $('resetClock').onclick = () => {
    stop()
    initial(true)
  }
  initial()
}

function showPaths() {
  const tick = range('routeTick')
  const x = course.x[tick]
  $('seconds').textContent = ((tick + 1) / 24).toFixed(2) + ' s'
  $('routeTick').setAttribute('aria-valuetext', $('seconds').textContent)
  for (let i = 0; i < 4; i++) {
    const el = $('path' + i),
      { c, w, h } = context(el)
    const steps = course.actors[i]
    const [px, pz] = steps[tick]
    const gap = Math.hypot(px - x, pz - 6000) / 1000
    $('distance' + i).textContent = gap.toFixed(2) + ' m'
    const k = Math.min((h - 35) / 6000, w / 5950)
    const X = (delta) => w / 2 + k * delta,
      Y = (z) => h / 2 + k * (3000 - z)
    for (let a = -2; a <= 2; a++) line(c, X(a * 1000), 0, X(a * 1000), h, '#203438')
    for (let b = 0; b < 7; b++) line(c, 0, Y(b * 1000), w, Y(b * 1000), '#203438')
    const size = w < 180 ? 5 : 7
    line(c, X(-1800), Y(6000), X(1800), Y(6000), '#447977', 2)
    line(c, X(-1800), Y(3000), X(1800), Y(3000), '#9bafb5', Math.max(5, k * 200))
    c.beginPath()
    c.moveTo(X(-900), Y(0))
    for (let t = 0; t <= tick; t++) c.lineTo(X(steps[t][0]), Y(steps[t][1]))
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.strokeStyle = '#f9b651'
    c.lineWidth = 2.8
    c.stroke()
    disc(c, X(-900), Y(0), 4, '#fcfaed')
    disc(c, X(x), Y(6000), size + 3, '#75e6d6')
    disc(c, X(px), Y(pz), size + 1, '#152731')
    disc(c, X(px), Y(pz), size - 1, '#ffbc48')
    el.setAttribute(
      'aria-label',
      pathLabels[i] + '. Separation ' + gap.toFixed(2) + ' metres at ' + $('seconds').textContent,
    )
  }
}
function paths() {
  for (const [i, label] of pathLabels.entries()) {
    const fig = document.createElement('figure')
    fig.innerHTML =
      '<h3>' +
      label +
      '</h3><canvas width="240" height="248" role="img" id="path' +
      i +
      '"></canvas><figcaption class="row"><span>Distance</span><strong id="distance' +
      i +
      '"></strong></figcaption>'
    $('paths').append(fig)
  }
  const stop = player('routePlay', 'routeTick', 24, showPaths, 'all four paths')
  const choose = () => {
    stop()
    course = data.sets.find((c) => c.speed === +$('speed').value && c.delay === +$('delay').value)
    showPaths()
  }
  $('speed').value = setting('speed', 1800, 900, 1800) === 900 ? 900 : 1800
  const delay = setting('delay', 3, 1, 6)
  $('delay').value = [1, 3, 6].includes(delay) ? delay : 3
  $('routeTick').value = setting('frame', 108, 0, 239)
  $('speed').onchange = choose
  $('delay').onchange = choose
  choose()
}

function bookmark(id) {
  const url = new URL(location.href)
  url.search = ''
  url.hash = id
  let values = {
    target: state.subject,
    points: state.policy,
    cover: state.cover,
    open: state.opening,
    dots: +state.dots,
    xray: +state.reveal,
  }
  if (id === 'timing')
    values = {
      length: $('duration').value,
      period: $('interval').value,
      phase: $('phase').value,
      tick: $('clockTick').value,
    }
  if (id === 'pursuit')
    values = { frame: $('routeTick').value, delay: $('delay').value, speed: $('speed').value }
  for (const [key, value] of Object.entries(values)) url.searchParams.set(key, value)
  return url.href
}

function bind() {
  for (const element of all('.share')) {
    let timeout
    const title = element.querySelector('span')
    title.setAttribute('aria-live', 'polite')
    element.onclick = async () => {
      active?.()
      const link = bookmark(element.closest('section').id)
      try {
        if (!navigator.clipboard) throw Error('Clipboard unavailable')
        await navigator.clipboard.writeText(link)
        title.textContent = 'Copied'
        element.classList.add('copied')
      } catch {
        history.replaceState(null, '', link)
        title.textContent = 'URL updated'
      }
      clearTimeout(timeout)
      timeout = setTimeout(() => {
        title.textContent = 'Copy view'
        element.classList.remove('copied')
      }, 2200)
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) active?.()
  })
  const refresh = () => {
    surface()
    showClock()
    showPaths()
  }
  let next = 0
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(next)
    next = requestAnimationFrame(refresh)
  })
  for (const id of ['studio', 'trace0', 'path0']) observer.observe($(id))
  document.fonts.ready.then(refresh)
}
async function start() {
  const [json] = await Promise.all([
    fetch('media/watch/lab.json').then((r) => {
      if (!r.ok) throw Error('Study data unavailable')
      return r.json()
    }),
    ...pictures.map((p) => p.decode()),
  ])
  data = json
  sight()
  timing()
  paths()
  bind()
  document.body.dataset.ready = 'yes'
}
start().catch((error) => {
  $('error').hidden = false
  $('error').textContent =
    'The interactive data could not load. Reload this page or open the research for the recorded results.'
  console.error(error)
})
