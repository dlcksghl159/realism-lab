import { RATES, LIFETIMES, DELAYS, CLOSE, PHASES, schedule, sweep } from './model.js'

const $ = (id) => document.getElementById(id)
const end = 360000
const picks = {
  flash: { mode: 'onset', rate: 60, life: 25000, delay: 100000, phase: 0, at: 20000 },
  delivery: { mode: 'middle', rate: 24, life: 150000, delay: 100000, phase: 12, at: 134000 },
  tie: { mode: 'clocks', rate: 30, life: 75000, delay: 100000, phase: 81, at: 125000 },
}
const modes = ['onset', 'middle', 'clocks']
const names = {
  onset: ['At onset', 'In recovery'],
  middle: ['Midway', 'In recovery'],
  clocks: ['Rounded', 'Exact'],
}
const groups = { rate: RATES, life: LIFETIMES, delay: DELAYS }
const search = new URLSearchParams(location.search)
const initial = picks[Object.hasOwn(picks, search.get('case')) ? search.get('case') : 'flash']
function integer(name, max) {
  const v = search.get(name)
  return /^\d+$/.test(v) && +v <= max ? +v : initial[name]
}
let config = { ...initial, phase: integer('phase', 127), at: integer('at', end) }
if (modes.includes(search.get('mode'))) config.mode = search.get('mode')
for (const [key, options] of Object.entries(groups)) {
  if (options.includes(+search.get(key))) config[key] = +search.get(key)
  const box = $(key)
  for (const v of options) {
    const label = document.createElement('label')
    const button = document.createElement('input')
    button.type = 'radio'
    button.name = key
    button.value = v
    const text = document.createElement('span')
    text.textContent = key === 'rate' ? v : v / 1000 + ' ms'
    label.append(button, text)
    box.append(label)
  }
}
let tests,
  labels,
  events,
  running = false,
  token,
  lastUpdated
const pct = (t) => (100 * t) / end + '%'
const ms = (t) => +(t / 1000).toFixed(3) + ' ms'
const status = (x) => (x == null ? 'No press' : x === 'inside' ? 'In time' : 'Late')
const fit = (t) => Math.min(end, Math.max(0, Math.round(t)))
let waiting,
  preview = !search.has('at')
function persist() {
  clearTimeout(waiting)
  const query = new URLSearchParams(Object.entries(config))
  history.replaceState(null, '', '?' + query + location.hash)
}
function place(line, cls, start, finish) {
  if (start > end || (finish ?? start) < 0) return
  const shape = document.createElement('i')
  shape.className = cls
  shape.style.left = pct(Math.max(0, start))
  if (finish != null) shape.style.width = pct(Math.min(end, finish) - Math.max(start, 0))
  line.append(shape)
}
function lane(row, t, i) {
  const node = $('lane' + row)
  node.querySelectorAll('i').forEach((e) => e.remove())
  place(node, 'dropped', t.gapStart, t.gapEnd)
  if (t.start !== null) place(node, 'light', t.start, t.release)
  for (let k = 0; t.slot0 + t.step * k <= end; k++) {
    if (k >= t.cut && k < t.cut + t.skip) continue
    const at = t.slot0 + t.step * k
    events.add(fit(Math.ceil(at - 1e-8)))
    place(node, 'tick', at)
  }
  if (t.press !== null) {
    place(node, 'press', t.press)
    place(node, 'poll', t.poll)
    events.add(fit(Math.ceil(t.press - 1e-8)))
  }
  const figure = $(row.toLowerCase())
  figure.querySelector('figcaption span').textContent = labels[i]
  const details = figure.querySelector('p')
  details.textContent =
    t.start === null
      ? 'No warning picture'
      : t.pictures + ' picture' + (t.pictures === 1 ? '' : 's') + ' · ' + ms(t.lead) + ' to act'
  $('name' + row).textContent = row + ' · ' + labels[i]
}
function display(at) {
  config.at = fit(at)
  $('progress').value = config.at
  $('cursor').style.left = pct(config.at)
  $('time').textContent = ms(config.at)
  const states = tests.map((t) => t.start !== null && config.at >= t.start && config.at < t.release)
  const signal = config.at < config.life ? 'Cue active' : 'Cue ended'
  $('signal').textContent = signal
  $('progress').setAttribute(
    'aria-valuetext',
    ms(config.at) +
      '. ' +
      signal +
      '. A ' +
      (states[0] ? 'on' : 'off') +
      ', B ' +
      (states[1] ? 'on' : 'off'),
  )
  $('back').disabled = config.at === 0
  $('next').disabled = config.at === end
  $('condition').textContent = config.at < CLOSE ? 'Guard open' : 'Guard closed'
  for (const i of tests.keys()) {
    const figure = $(i ? 'b' : 'a')
    const lit = states[i]
    figure.classList.toggle('lit', lit)
    figure.querySelector('strong').textContent = lit ? 'On' : 'Off'
  }
}
function result(a, b) {
  if (a.start === null && b.start === null)
    return 'Neither display samples the flash. Try holding the warning for 150 ms or shifting the first picture.'
  if (a.start === null)
    return (
      'A misses every warning picture. B first shows the cue at ' +
      ms(b.start) +
      '. ' +
      (b.received === 'inside'
        ? 'Its input is handled before closure.'
        : 'Its input still misses closure.')
    )
  if (b.start === null)
    return 'Only A samples this flash. Check the frame offset near the end of the cue.'
  if (config.mode === 'clocks' && a.received !== b.received)
    return (
      'A handles the input at ' +
      ms(a.poll) +
      '. B handles it at ' +
      ms(b.poll) +
      '. ' +
      (config.rate === 30 && config.delay === 100000
        ? 'Three rounded periods total 99.999 ms. A press after 100 ms just misses a poll.'
        : 'Rounding changed which side of the deadline a poll landed on.')
    )
  if (a.received !== b.received && a.sent === 'inside' && b.sent === 'inside')
    return (
      'Both presses arrive before closure. A polls at ' +
      ms(a.poll) +
      ' and B at ' +
      ms(b.poll) +
      '. The game only checks for input on a displayed frame here.'
    )
  if (a.sent === 'late' && b.sent === 'inside')
    return (
      'The warning appears on both displays. A gives the player ' +
      ms(a.lead) +
      ' to act. A press after ' +
      ms(config.delay) +
      ' is already late.'
    )
  if (a.received === b.received) {
    if (a.received === 'inside')
      return (
        'Both polls are in time. A has ' +
        ms(a.lead) +
        ' from the first cue to closure. B has ' +
        ms(b.lead) +
        '.'
      )
    if (a.sent === 'inside' && b.sent === 'inside')
      return 'Both presses are in time and both polls are late. Check input handling before extending the warning.'
    return 'Both inputs miss the deadline. Try an earlier press or a different display rate.'
  }
  return (
    'A handles the press at ' +
    ms(a.poll) +
    '. B handles it at ' +
    ms(b.poll) +
    '. The guard closes at 150 ms.'
  )
}
function matrix(sums) {
  const body = $('totals')
  body.replaceChildren()
  for (const [stat, title] of [
    ['seen', 'Warning shown'],
    ['sent', 'Button pressed'],
    ['received', 'Input handled'],
  ]) {
    const row = document.createElement('tr')
    const h = document.createElement('th')
    h.scope = 'row'
    h.textContent = title
    row.append(h)
    for (let j = 0; j < 2; j++) {
      const count = sums[j][stat]
      const cell = document.createElement('td')
      const bar = document.createElement('div')
      bar.style.setProperty('--count', (100 * count) / PHASES + '%')
      cell.append(count + ' / ' + PHASES, bar)
      row.append(cell)
    }
    body.append(row)
  }
  $('sound').textContent =
    'An independent sound at 20 ms would arrive before the picture or supply the only cue in ' +
    sums[0].soundEarlier +
    ' offsets for A and ' +
    sums[1].soundEarlier +
    ' for B. The press above uses visual cues only.'
}
function update(sync = true) {
  const { mode, life, rate, delay, phase } = config
  const dual = mode === 'clocks'
  const options = [
    { rate, life, phase, delay, gap: mode === 'onset' ? 0 : mode === 'middle' ? 75000 : 225000 },
    { rate, life, phase, delay, gap: 225000 },
  ]
  labels = names[mode]
  tests = options.map((v, i) => schedule(v, dual && i === 1))
  events = new Set([0, life, CLOSE, end])
  for (let i = 0; i < 2; i++) lane(i ? 'B' : 'A', tests[i], i)
  events = Array.from(events).sort((a, b) => a - b)
  $('finding').textContent = result(...tests)
  $('description').textContent = dual
    ? 'Both displays lose frames in recovery. Compare a rounded frame interval with the exact fraction of a second.'
    : 'Two displays lose the same number of frames. Move the hitch and see which warning survives.'
  $('gap').textContent = dual
    ? 'A repeats a period of ' + ms(tests[0].step) + '. B uses exactly 1/' + rate + ' second.'
    : 'Each display skips ' +
      tests[0].skip +
      ' slot' +
      (tests[0].skip === 1 ? '' : 's') +
      '. The gap between pictures lasts ' +
      ms(tests[0].gapEnd - tests[0].gapStart) +
      '.'
  $('offset').textContent = phase + 1 + ' / ' + PHASES
  $('phase').setAttribute(
    'aria-valuetext',
    ms(tests[0].slot0) + ' after start, offset ' + (phase + 1) + ' of ' + PHASES,
  )
  matrix(options.map((v, i) => sweep(v, dual && i === 1)))
  for (const [i, t] of tests.entries()) {
    const list = $(i ? 'valuesB' : 'valuesA')
    const show = (x) => (x === null ? '—' : ms(x))
    list.replaceChildren()
    for (const [key, value] of [
      ['First cue', show(t.start)],
      ['Press', show(t.press)],
      ['Poll', show(t.poll)],
      ['Result', status(t.received)],
    ]) {
      const row = document.createElement('div'),
        label = document.createElement('dt'),
        valueCell = document.createElement('dd')
      label.textContent = key
      valueCell.textContent = value
      if (key === 'Result') valueCell.dataset.result = t.received ?? 'none'
      row.append(label, valueCell)
      list.append(row)
    }
  }
  $('mode').value = mode
  $('phase').value = phase
  for (const key of Object.keys(groups)) {
    for (const field of $(key).querySelectorAll('input')) field.checked = +field.value === config[key]
  }
  for (const b of document.querySelectorAll('[data-pick]')) {
    b.setAttribute(
      'aria-pressed',
      String(
        Object.entries(picks[b.dataset.pick]).every(
          ([key, value]) => key === 'at' || config[key] === value,
        ),
      ),
    )
  }
  $('manual').hidden = true
  display(config.at)
  if (sync) persist()
}
function stop() {
  running = false
  cancelAnimationFrame(token)
  $('run').querySelector('use').setAttribute('href', '#play-icon')
  $('run').setAttribute('aria-label', 'Play in slow motion')
}
$('run').onclick = () => {
  if (running) {
    stop()
    persist()
    return
  }
  if (config.at === end || preview) display(0)
  preview = false
  running = true
  $('run').querySelector('use').setAttribute('href', '#pause-icon')
  $('run').setAttribute('aria-label', 'Pause the replay')
  const from = config.at,
    begin = performance.now()
  lastUpdated = begin
  function advance(now) {
    if (!running) return
    if (now - lastUpdated >= 12 || now - begin >= 7200) {
      display(from + (now - begin) * 50)
      lastUpdated = now
    }
    if (config.at >= end) {
      stop()
      persist()
      return
    }
    token = requestAnimationFrame(advance)
  }
  token = requestAnimationFrame(advance)
}
function scrub(t) {
  stop()
  display(t)
  preview = false
  $('manual').hidden = true
  clearTimeout(waiting)
  waiting = setTimeout(persist, 130)
}
$('next').onclick = () => scrub(events.find((t) => t > config.at) ?? end)
$('back').onclick = () => scrub([...events].reverse().find((t) => t < config.at) ?? 0)
$('progress').oninput = (e) => scrub(+e.target.value)
$('progress').onkeydown = (e) => {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 1, ArrowDown: -1 }[e.key]
  if (step) {
    e.preventDefault()
    scrub(config.at + step * (e.shiftKey ? 10000 : 1000))
  }
}
$('settings').onsubmit = (e) => e.preventDefault()
$('settings').oninput = (e) => {
  stop()
  const field = e.target
  if (field.id === 'mode') config.mode = field.value
  else if (field.id === 'phase') config.phase = +field.value
  else if (Object.hasOwn(groups, field.name)) config[field.name] = +field.value
  const shifting = field.id === 'phase'
  update(!shifting)
  if (shifting) {
    clearTimeout(waiting)
    waiting = setTimeout(persist, 130)
  }
}
for (const btn of document.querySelectorAll('[data-pick]')) {
  btn.onclick = () => {
    stop()
    preview = true
    config = { ...picks[btn.dataset.pick] }
    update()
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) {
    stop()
    persist()
  }
})
let timer
$('share').onclick = async () => {
  stop()
  persist()
  clearTimeout(timer)
  try {
    await navigator.clipboard.writeText(location.href)
    $('share').classList.add('ok')
    $('share').querySelector('use').setAttribute('href', '#ok-icon')
    $('copy-message').textContent = 'Link copied'
    $('share').querySelector('span').textContent = 'Copied'
    timer = setTimeout(() => {
      $('share').querySelector('span').textContent = 'Copy link'
      $('share').classList.remove('ok')
      $('share').querySelector('use').setAttribute('href', '#link-icon')
      $('copy-message').textContent = ''
    }, 1900)
  } catch {
    $('manual').hidden = false
    $('manual').value = location.href
    $('manual').focus()
    $('manual').select()
  }
}
for (const img of document.querySelectorAll('.picture img')) {
  const fallback = () => img.closest('figure').classList.add('unavailable')
  img.addEventListener('error', fallback)
  if (img.complete && !img.naturalWidth) fallback()
}
update(false)
