/** Menu and input load without WebGL. Start the 3D module on the first play request. */
import { el, all, focus, items, toast, write, pictogram, say, clamp } from './elements.js'
import { connect } from './controls.js'
import { modes, drawSheet, refresh } from './sheets.js'
import { preferences, controls, speed, cap } from './options.js'
import { sound } from './sound.js'

const options = preferences()
const v = options.values,
  audio = sound(v)
const reduce = matchMedia('(prefers-reduced-motion:reduce)')
const coarse = matchMedia('(any-pointer:coarse)')
const body = document.body
const stack = []
let where = { page: 'title' },
  titleMode = 'lesson'
let loading = null,
  manual = false,
  last = 0,
  failed = false,
  pending = null
let inputDevice = matchMedia('(pointer:coarse)').matches ? 'touch' : 'keys'
const button = (k) => document.querySelector('#title [data-do="' + k + '"]')
const modeButton = () => document.querySelector('#title [data-mode="' + titleMode + '"]')
const ui = {
  options,
  audio,
  get page() {
    return where.page
  },
  get binding() {
    return where.id === 'assign' ? where.data : null
  },
  get deviceName() {
    return inputDevice
  },
  get reduced() {
    return v.motion === 'Reduced' || (v.motion === 'Auto' && reduce.matches)
  },
  get sparks() {
    return v.flash === 'On' || (v.flash === 'Auto' && !this.reduced)
  },
  get touch() {
    return v.touch === 'On' || (v.touch === 'Auto' && (coarse.matches || inputDevice === 'touch'))
  },
  get pace() {
    return speed[v.pace]
  },
  device,
  send,
  perform,
  back,
  bind,
  blur,
  result,
  problem,
}
const input = connect(ui)
function scatter() {
  for (let i = 0; i < 13; i++) {
    const leaf = document.createElement('i')
    const s = (k, v) => leaf.style.setProperty(k, v)
    s('--s', 5 + ((i * 23) % 13) + 'px')
    s('--roll', 2.1 + (i % 7) * 0.443 + 's')
    s('--d', 6.7 + (i % 4) * 2.1 + 's')
    s('--dx', -14 - (i % 5) * 7 + 'vw')
    s('--delay', (-(i * 4.31) % 9) + 's')
    s('left', 12 + ((i * 49) % 112) + '%')
    el('wind').append(leaf)
  }
}
function sync() {
  body.classList.toggle('motionless', ui.reduced)
  body.classList.toggle('large', v.large)
  body.classList.toggle('solid', v.solid)
  body.classList.toggle('touch', ui.touch)
  body.dataset.input = inputDevice
  pictogram(
    button('audio'),
    v.sound ? 'audio' : 'mute',
    v.sound ? 'Mute sound effects' : 'Enable sound effects',
  )
  button('audio').setAttribute('aria-pressed', String(v.sound))
  button('full').hidden = !document.fullscreenEnabled
  pictogram(
    button('full'),
    document.fullscreenElement ? 'shrink' : 'expand',
    document.fullscreenElement ? 'Exit full screen' : 'Full screen',
  )
  ui.arena?.change()
}
function device(dev) {
  if (inputDevice === dev) return
  inputDevice = dev
  sync()
}
function apply() {
  if (!options.save()) toast('Settings will last until you close this page.')
  sync()
  if (v.sound) audio.unlock()
  else audio.clear()
}
function bind(which, code) {
  const data = ui.binding
  if (!data) return
  const warn = (s) => {
    write(el('bindStatus'), s)
    say(s)
  }
  if (which !== data.which) return warn('Choose a control on the selected device.')
  const r = options.mapping[which].assign(data.action, code)
  if (r.ok) {
    apply()
    back()
    say(controls[data.action] + ' set to ' + cap(which, code))
  } else if (r.reason === 'occupied') show({ page: 'sheet', id: 'swap', data: { ...data, code, ...r } })
  else warn('That control is reserved or unavailable. Try a different one.')
}
function point(target) {
  if (!target?.dataset.mode) return
  document.querySelector('.strokes .current')?.classList.remove('current')
  target.classList.add('current')
  titleMode = target.dataset.mode
}

function show(dest, restore = false) {
  const { page, id } = dest
  where = dest
  input.reset()
  const game = ui.arena?.round
  el('poster').hidden = !!game
  el('court').hidden = !game
  el('notice').hidden = true
  for (const node of all('[data-scope]')) node.hidden = node.id !== page
  body.dataset.page = page
  delete body.dataset.sheet
  let target
  if (page === 'sheet') {
    body.dataset.sheet = id
    target = drawSheet(ui, dest)
  } else if (page === 'play') {
    target = el('play')
    ui.arena.dirty(true)
  } else if (page === 'review') {
    target = el('cursor')
  } else if (page === 'title') {
    target = modeButton()
  } else target = items(el(page))[0]
  if (restore) {
    if (page === 'sheet') el('scroll').scrollTop = dest.scroll || 0
    target = items(el(page))[dest.focus] || target
  }
  if (page !== 'play') audio.clear()
  focus(target)
  last = performance.now()
}
function push(dest) {
  where.focus = items(el(where.page)).indexOf(document.activeElement)
  where.scroll = where.page === 'sheet' ? el('scroll').scrollTop : 0
  stack.push(where)
  show(dest)
}
const open = (id, data) => push({ page: 'sheet', id, data })
function title() {
  pending = null
  ui.arena?.close()
  stack.length = 0
  show({ page: 'title' })
}
function result() {
  stack.length = 0
  show({ page: 'sheet', id: 'result' })
}
function pause() {
  if (ui.page !== 'play') return
  ui.arena.pause()
  open('pause')
}
function blur() {
  input.reset()
  audio.clear()
  if (pending) pending.interrupted = true
  if (ui.page === 'play') pause()
  if (ui.page === 'review' || ui.page === 'photo') ui.arena?.halt()
}
function back() {
  if (where.page === 'play') return pause()
  if (['title', 'load'].includes(where.page) || where.id === 'result' || where.id === 'problem')
    return title()
  if (where.page === 'review') ui.arena.leaveReview()
  if (where.page === 'photo') ui.arena.leavePhoto()
  if (!stack.length) return title()
  const previous = stack.pop()
  if (previous.page === 'play') previous.focus = -1
  show(previous, true)
}
function problem(e) {
  console.error(e)
  failed = true
  stack.length = 0
  pending = null
  ui.arena?.close()
  show({ page: 'sheet', id: 'problem' })
}
async function fetchGame() {
  const { create } = await import('./arena.js')
  const update = (n, step) => {
    el('progress').value = n
    write(el('loadMessage'), step)
  }
  update(1, 'Dressing the guards')
  ui.arena = await create(ui, update)
  return ui.arena
}
async function begin(kind, pattern = 'mix', branch = false) {
  if (failed) {
    location.reload()
    return
  }
  audio.unlock()
  const task = (pending = { kind, pattern })
  if (!ui.arena) {
    write(el('loadName'), modes[kind])
    show({ page: 'load' })
    if (!loading) loading = fetchGame()
    try {
      await loading
    } catch (error) {
      failed = true
      if (where.page === 'load') problem(error)
      return
    }
    if (pending !== task) return
  }
  pending = null
  stack.length = 0
  try {
    audio.clear()
    ui.arena.start(kind, pattern, branch)
    show({ page: 'play' })
    ui.arena.render()
    last = performance.now()
    if (document.hidden || task.interrupted) pause()
  } catch (e) {
    problem(e)
  }
}
function send(time, evt) {
  if (where.page !== 'play') return
  const stamp = manual ? 0 : clamp(time - last, 0, Math.min(160, Math.max(0, performance.now() - last)))
  if (ui.arena.send(stamp * ui.pace, evt)) last = performance.now()
}

function perform(k, node, dir = 1) {
  const d = node?.dataset
  const a = ui.arena,
    r = a?.round
  if (k === 'back' || k === 'pause') back()
  else if (k === 'clear') title()
  else if (k === 'reload') location.reload()
  else if (k === 'home') {
    if (where.id === 'result' || r.review.end === r.review.start) title()
    else open('confirm')
  } else if (k === 'again') begin(r.kind, a.pattern)
  else if (k === 'lesson' || k === 'duel') begin(k)
  else if (k === 'pattern') begin('practice', d.pattern)
  else if (k === 'answer' && r.prompt)
    send(performance.now(), { forward: 0, side: 0, edges: [r.prompt.key] })
  else if (k === 'review') {
    if (where.page === 'play') a.pause()
    if (!r || r.review.end === r.review.start) return
    push({ page: 'review' })
    a.review()
  } else if (k === 'take') {
    if (where.page === 'play') a.pause()
    if (where.page === 'review') a.halt()
    open('take', a.practiceStart())
  } else if (k === 'branch') begin('practice', a.pattern, where.data)
  else if (k === 'photo') {
    if (where.page === 'review') a.halt()
    push({ page: 'photo' })
    a.photo()
  } else if (k === 'option' || k === 'audio') {
    const key = k === 'audio' ? 'sound' : d.option
    options.adjust(key, dir)
    if (d?.option) refresh(node, v)
    apply()
    if (key === 'sound' && v.sound) audio.play('close', 0.35)
    if (key === 'guide' && v.guide) audio.signal('ward')
    say((d?.option ? node.textContent : 'Sound effects ' + (v.sound ? 'on' : 'off')).trim())
  } else if (k === 'full') {
    const promise = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    promise?.catch(() => toast('Full screen is unavailable in this window.'))
  } else if (k === 'assign') open('assign', { action: d.action, which: d.which })
  else if (k === 'swap') {
    const { which, action, owner, code } = where.data
    const result = options.mapping[which].assign(action, code, owner)
    if (result.ok) apply()
    back()
    toast(result.ok ? 'Bindings swapped.' : 'The bindings changed. Try again.')
  } else if (k === 'defaults') {
    options.mapping[d.which].reset()
    apply()
    show(where)
    toast('Default bindings restored.')
  } else if (
    ['practice', 'help', 'settings', 'controls', 'keys', 'pad', 'display', 'hearing'].includes(k)
  )
    open(k)
  else a?.command(k)
}
for (const btn of all('#title [data-mode]')) {
  btn.addEventListener('focus', () => point(btn))
  btn.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'touch') point(btn)
  })
}
document.addEventListener('click', (e) => {
  const node = e.target.closest('button')
  if (!node || node.disabled || node.closest('[data-scope]')?.id !== where.page) return
  if (node.dataset.mode) {
    point(node)
    if (node.dataset.mode === 'practice') open('practice')
    else begin(node.dataset.mode)
  } else if (node.dataset.do) perform(node.dataset.do, node)
})
el('answer').dataset.do = 'answer'
document.addEventListener('contextmenu', (e) => {
  if (['play', 'photo'].includes(where.page)) e.preventDefault()
})
window.addEventListener('blur', blur)
window.addEventListener('pagehide', blur)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) blur()
})
for (const ev of ['resize', 'orientationchange'])
  window.addEventListener(ev, () => ui.arena?.dirty(true))
document.addEventListener('fullscreenchange', sync)
for (const setting of [reduce, coarse]) setting.addEventListener('change', sync)
el('court').addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  problem(new Error('Lost the drawing context'))
})
function advance(ms) {
  if (!ui.arena?.round) return
  if (where.page === 'play') ui.arena.advance(ms)
  if (where.page === 'review') ui.arena.film(ms)
  if (where.page !== 'load' && where.page !== 'title') ui.arena.render()
}
function loop() {
  if (!manual && !document.hidden) {
    try {
      const now = performance.now()
      input.poll(now)
      const step = Math.max(0, now - last)
      last = Math.max(now, last)
      advance(Math.min(step, 160))
    } catch (error) {
      problem(error)
    }
  }
  requestAnimationFrame(loop)
}
window.advanceTime = async (ms) => {
  if (!Number.isFinite(ms) || ms < 0 || ms > 60000) throw RangeError('Advance 0 to 60000 ms')
  manual = true
  if (loading) await loading
  input.poll(performance.now())
  ui.arena?.verifySize()
  advance(ms)
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}
window.render_game_to_text = () =>
  JSON.stringify({
    ready: !!ui.arena,
    failed,
    stage: where.page,
    panel: where.id ?? null,
    focused: (document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent)
      ?.trim()
      .slice(0, 56),
    device: inputDevice,
    touch: ui.touch,
    settings: options.snapshot(),
    sound: audio.active(),
    ...(ui.arena?.state() || {}),
  })
scatter()
sync()
requestAnimationFrame(loop)
