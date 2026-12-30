import { openCampaign } from './campaign.mjs'
import { leaveBoard, interruptedBoard, clearBoard } from './draft.mjs'
import { input } from './input.js'
import { Dispatch } from './dispatch.mjs'
import { jobs } from './jobs.mjs'
import { matches, lanes, names, transfer, code } from './yard.mjs'
import { table, follow } from './table.mjs'
import { Tap } from '../../skills/realism-lab/scripts/selection.mjs'
import { diagram } from './diagram.js'
import { icon } from './marks.js'
import { cargo, symbols, list } from './freight.js'
import { preferences, keepOption, content, problems } from './cards.js'
import { foley } from './sound.js'
import { exhibit, stops } from './tour.mjs'

const $ = (s) => document.querySelector(s)
const all = (s) => Array.from(document.querySelectorAll(s))
const by = (id) => document.getElementById(id)
const set = (id, v) => {
  by(id).textContent = String(v)
}
const label = (el, s) => el.setAttribute('aria-label', s)
const pressed = (el, v) => el.setAttribute('aria-pressed', String(v))
const disabled = (el, v) => el.setAttribute('aria-disabled', String(v))
const pad = (n) => String(n).padStart(2, '0')
const pixels = (x) => x.toFixed(2) + 'px'
const query = new URLSearchParams(location.search)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const practice = query.has('practice')
const options = preferences(reduced.matches, practice)
const tap = new Tap(13)
const sounds = foley()
const field = by('field'),
  plan = by('plan'),
  screen3 = by('screen'),
  panel = by('drawer')
const targets = by('targets'),
  buttons = all('.lane')
const play = by('play'),
  clock = by('clock'),
  gallery = by('gallery')
const soundButtons = all('[data-act=sound]')
let desk,
  drawMap,
  journal,
  issue = '',
  saveSeq = 0,
  booted = false,
  version = 0
let page = 'home',
  dialog = '',
  lastFocus
let view = 'map',
  layout,
  over = null,
  manual = false,
  prev = 0,
  quiet = options.quiet === 'on'
let model,
  loadPromise,
  canvas,
  loadVersion = 0,
  loadError = false,
  activeTier = '',
  userView = ''
let chapter = 0,
  rolling = false,
  clockTime = 0,
  layer = true
let messageTimer = 0,
  captionTimer = 0,
  lastDraw = 0,
  modelStamp = 0
const ctrl = (k) => $('[data-act="' + k + '"]')
const shown = (id, on) => {
  by(id).hidden = !on
}
const say = (s) => {
  if (!s) return
  set('status', '')
  clearTimeout(captionTimer)
  captionTimer = setTimeout(() => set('status', s), 18)
}
function note(message) {
  clearTimeout(messageTimer)
  if (message) {
    set('notice', message)
    messageTimer = setTimeout(() => shown('notice', false), 3300)
  }
  shown('notice', !!message)
}
function syncOptions() {
  desk.speed = options.speed
  desk.coach = options.coach === 'on'
  quiet = options.quiet === 'on'
  const sound = options.sound === 'on'
  soundButtons.forEach((el) => {
    pressed(el, sound)
    el.title = sound ? 'Mute sound' : 'Enable sound'
    el.innerHTML = icon(sound ? 'sound' : 'mute')
  })
}
function setIssue(next) {
  issue = next
  shown('save', !!next)
  document.body.classList.toggle('has-warning', !!next)
  if (next) {
    by('save').innerHTML = icon(next === 'practice' ? 'info' : 'warn') + problems[next][0]
    say(problems[next][1])
  }
}
// The board advances on acceptance. Navigation can destroy the document
// while the journal is still queuing that decision behind another write.
let saving = false,
  lastSaved = null,
  showWrite = 0,
  clearWrite = 0
window.addEventListener('pagehide', (event) => {
  if (!event.persisted && (saving || issue === 'draft')) leaveBoard(journal, desk.game.capture())
})
function protectWrite(event) {
  event.preventDefault()
  event.returnValue = true
}
function receipt(state, label) {
  by('job-state').dataset.state = state
  set('write-note', label)
}
function beginWrite() {
  if (saving) return
  saving = true
  window.addEventListener('beforeunload', protectWrite)
  clearTimeout(clearWrite)
  receipt('', '')
  // Keep the job number stable during short writes. Start this clock at
  // the first pending write so a busy queue cannot keep hiding the wait.
  showWrite = setTimeout(() => receipt('busy', 'Saving progress on this device.'), 180)
}
function finishWrite(issue) {
  saving = false
  clearBoard()
  window.removeEventListener('beforeunload', protectWrite)
  clearTimeout(showWrite)
  if (!issue && by('job-state').dataset.state === 'busy') {
    receipt('ok', 'Progress saved on this device.')
    clearWrite = setTimeout(() => receipt('', ''), 1400)
  } else receipt('', '')
  setIssue(issue)
}
async function save() {
  if (!journal || ['conflict', 'recovered', 'unreadable', 'draft'].includes(issue)) return
  const stamp = ++saveSeq
  beginWrite()
  let answer
  try {
    const packet = desk.game.capture()
    const operation = journal.put(packet)
    leaveBoard(journal, packet)
    answer = await operation
    if (answer === 'saved') lastSaved = packet.active + 1
  } catch {
    answer = 'error'
  }
  if (stamp === saveSeq) finishWrite(answer === 'saved' ? '' : answer)
}
function showSheet(kind) {
  const was = panel.open
  if (!was) {
    lastFocus = document.activeElement
    if (page === 'yard' && desk.animation && !desk.paused) {
      desk.switchPause()
      updateYard()
    }
    if (page === 'tour' && rolling) {
      rolling = false
      updateTour()
    }
  }
  const [title, body] = content(kind, { page, desk, options, issue, chapter, lastSaved })
  dialog = kind
  invalidate()
  set('sheet-title', title)
  by('sheet-body').innerHTML = body
  if (!was) panel.showModal()
  panel.scrollTop = 0
  const selected = $('#drawer [aria-current=true]')
  const first = selected ?? ctrl('close')
  first.focus({ preventScroll: true })
  selected?.scrollIntoView({ block: 'nearest' })
}
function dismiss(focus = true) {
  if (!panel.open) return
  dialog = ''
  panel.close()
  invalidate()
  prev = 0
  if (focus && lastFocus?.isConnected && lastFocus.getClientRects().length)
    lastFocus.focus({ preventScroll: true })
}
function invalidate() {
  tap.cancel()
  version++
  over = null
}
function homeDetails() {
  const { game } = desk
  const started = game.completed || game.state.turns || game.index || game.log.redoCount
  $('#play span').textContent = started ? (game.won ? 'Continue' : 'Resume') : 'Play'
  set('book-count', game.completed ? game.completed + ' of 12 delivered' : '12 jobs')
}
function transition(next) {
  if (page === next) {
    dismiss()
    return false
  }
  dismiss(false)
  if (page === 'yard' && desk.animation && !desk.paused) desk.switchPause()
  if (page === 'tour') {
    rolling = false
    clearView(false, false)
  }
  modelStamp++
  page = next
  document.body.dataset.page = page
  for (const id of ['home', 'yard', 'tour']) shown(id, id === page)
  invalidate()
  note('')
  window.scrollTo(0, 0)
  prev = 0
  lastDraw = 0
  return true
}
function home() {
  transition('home')
  shown('loading', false)
  homeDetails()
  play.focus({ preventScroll: true })
}
function fallback() {
  const was = page === 'tour'
  view = 'map'
  loadError = true
  userView = 'map'
  if (was) leaveTour()
  shown('loading', false)
  if (page === 'yard') {
    reflow()
    say('The 3D view is unavailable. Playing on the map.')
    note('Playing on the map. 3D could not start.')
  }
  if (was) showSheet('gpu')
}
function forget() {
  loadVersion++
  model?.dispose()
  model = null
  loadPromise = null
  canvas?.remove()
  canvas = null
  activeTier = ''
}
function loading(message) {
  if (page !== 'tour' && page !== 'yard') return
  set('loading', message)
  shown('loading', true)
}
// Preserve a playable map while the meshes load. Never swap layouts under a held pointer.
function bootModel() {
  const small =
    options.tier === 'light' ||
    (options.tier !== 'full' && (matchMedia('(pointer:coarse)').matches || innerWidth < 740))
  if (activeTier && small !== (activeTier === 'light')) forget()
  if (model) return Promise.resolve(model)
  if (loadPromise) return loadPromise
  const id = ++loadVersion
  activeTier = small ? 'light' : 'full'
  const el = document.createElement('canvas')
  el.setAttribute('aria-hidden', 'true')
  el.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    if (id !== loadVersion) return
    const live = page === 'tour' || view === 'model'
    forget()
    if (live) fallback()
  })
  canvas = el
  loading('Preparing the miniature…')
  loadPromise = import('./miniature.js')
    .then(({ miniature }) =>
      miniature(el, small, (n) => {
        if (id === loadVersion && (page === 'tour' || userView === 'model') && n % 8 === 0)
          loading('Building the railway…')
      }),
    )
    .then((result) => {
      if (id !== loadVersion) {
        result.dispose()
        return null
      }
      model = result
      loadPromise = null
      loadError = false
      shown('loading', false)
      return model
    })
    .catch(() => {
      if (id !== loadVersion) return null
      loadError = true
      forget()
      shown('loading', false)
      return null
    })
  return loadPromise
}
function autoView() {
  if (loadError) return 'map'
  if (navigator.connection?.saveData) return 'map'
  const probe = document.createElement('canvas')
  try {
    const gl = probe.getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return 'map'
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const software =
      ext && /swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return software ? 'map' : 'model'
  } catch {
    return 'map'
  }
}
function boardView(command) {
  const desired = command === 'auto' ? (model ? 'model' : autoView()) : command
  const tick = ++modelStamp
  userView = desired
  if (desired === 'map' || !model) {
    view = 'map'
    shown('loading', false)
    reflow()
    if (desired === 'map') return
  }
  bootModel().then((m) => {
    if (page !== 'yard' || tick !== modelStamp) return
    if (!m) {
      fallback()
      return
    }
    screen3.append(canvas)
    view = 'model'
    reflow()
  })
}
function openYard(job, force) {
  if (Number.isInteger(job)) {
    const change = desk.go(job)
    if (change.write) save()
  }
  const marker = transition('yard')
  if (marker || force) boardView(force || userView || options.view)
  else updateYard()
  if (marker || Number.isInteger(job)) {
    const focus = desk.solved ? by('next') : desk.animation ? by('pause') : buttons[desk.cue.lane ?? 0]
    focus.focus({ preventScroll: true })
    say(
      desk.job.title +
        '. Match track ' +
        lanes[desk.job.track] +
        '. ' +
        list(desk.job.order) +
        '. ' +
        desk.prompt().detail,
    )
  }
}
function reflow() {
  invalidate()
  if (page === 'yard') {
    const w = field.clientWidth,
      h = field.clientHeight
    if (!w || !h) return
    layout = table(w, h, view === 'map', options.zoom === 'on')
    field.dataset.view = view
    field.classList.toggle('tiny', layout.rows[0].pieces[0].span < 43)
    field.classList.toggle('tight', layout.rows[0].pieces[0].span < 52)
    field.style.setProperty('--badge', pixels(layout.badge))
    field.style.setProperty('--tag-size', pixels(layout.font))
    shown('plan', view === 'map')
    shown('screen', view === 'model')
    updateYard()
  } else if (page === 'tour') updateTour()
}
function draw3(w, h, params) {
  if (!model) return
  const budget = model.small ? 900000 : 2376000
  const ratio = Math.min(devicePixelRatio || 1, Math.sqrt(budget / (w * h)), model.small ? 1.47 : 1.87)
  try {
    model.draw(Math.max(2, Math.round(w * ratio)), Math.max(2, Math.round(h * ratio)), params)
  } catch {
    forget()
    fallback()
  }
}
function draw(still = false) {
  if (page === 'yard' && layout) {
    const shot = desk.frame()
    const pan = desk.animation && options.pan === 'follow' && options.speed === 'standard'
    const cam = pan ? follow(layout, shot, desk.animation.take) : layout
    if (view === 'map') {
      drawMap ??= diagram(plan)
      drawMap.show(cam, shot)
    } else if (model) {
      const held = !desk.animation || desk.paused
      draw3(layout.w, layout.h, {
        frame: cam.frame,
        shot,
        lit: desk.cut,
        time: desk.time,
        wind: quiet ? 0 : 1,
        steam: quiet || model.small ? 0 : 0.681,
        history: (age) => desk.frame(age),
        samples: still && held && quiet && !model.small ? 3 : 1,
        mirror: model.small ? 0 : 1,
      })
    }
  } else if (page === 'tour' && model) {
    const w = gallery.clientWidth,
      h = gallery.clientHeight
    if (!w || !h) return
    const params = exhibit(chapter, clockTime, w / h, layer)
    if (!rolling && still) params.samples = model.small ? 2 : 8
    draw3(w, h, params)
  }
}
function order() {
  const { game, job } = desk
  set('job-num', 'Job ' + pad(game.index + 1))
  set('job-name', job.title)
  label($('.current'), `Job ${game.index + 1} of 12. ${job.title}. Choose a job.`)
  const moves = game.state.turns
  set('move-count', moves)
  set('move-text', moves === 1 ? 'Move' : 'Moves')
  set('goal', lanes[job.track])
  const correct = desk.animation ? 0 : matches(desk.rows, job)
  by('order').innerHTML = [...job.order]
    .map((k, i) => {
      const there = i >= job.order.length - correct
      return `<li>${cargo(k)}<span>${names[k]}</span>${there ? `<span class="tagged" title="In place">${icon('tick')}<span class="sr">In place</span></span>` : ''}</li>`
    })
    .join('')
}
function tracks() {
  if (!layout) return
  const { rows, from, size, job, animation, solved, cue } = desk
  const sending = from !== null
  targets.hidden = !!animation
  targets.classList.toggle('placing', sending)
  const active = !solved && !animation
  const canPreview =
    active && sending && over !== null && over !== from && transfer(rows, code(from, over, size))
  const aria = (i, keys) => {
    const why = desk.reason(i)
    const action =
      why ||
      (i === from
        ? 'Cancel selection.'
        : sending
          ? `Send ${list(desk.cut)} here.`
          : `Take ${list(keys.slice(0, size))}.`)
    return `Track ${lanes[i]}${job.track === i ? ', departure track' : ''}. ${keys ? list(keys) + '. ' + keys.length + ' of 4.' : 'Empty.'} ${action}`
  }
  for (const [i, b] of buttons.entries()) {
    const {
      box: [x, y, r, bottom],
      pieces,
    } = layout.rows[i]
    const row = rows[i],
      first = 4 - row.length
    Object.assign(b.style, {
      left: pixels(x),
      top: pixels(y),
      width: pixels(r - x),
      height: pixels(bottom - y),
    })
    b.className =
      'lane' +
      (i === job.track ? ' goal' : '') +
      (i === from ? ' picked' : '') +
      (active && cue.lane === i ? ' suggested' : '') +
      (active && over === i && !desk.reason(i) ? ' lit' : '')
    pressed(b, from === i)
    disabled(b, !!desk.reason(i))
    label(b, aria(i, row))
    const badge = `<span class="label">${lanes[i]}${i === job.track ? `<i class="destination-mark">${icon('pin')}</i>` : ''}${from === i ? `<i class="cancel">${icon('close')}</i>` : ''}</span>`
    const slots = pieces
      .map(({ x: cx, span }, j) => {
        const style = `left:${pixels(cx - x - 0.5 * span)};width:${pixels(span)}`
        if (animation) return ''
        const hint =
          ((canPreview && i === over) || (cue.lane === i && sending && !canPreview)) &&
          j < first &&
          j >= first - size
        if (hint) return `<span style="${style}" class="slot"><i class="arrive">${icon('go')}</i></span>`
        const k = row[j - first]
        if (!k) return ''
        const pick = i === from && j < first + size
        const text = names[k]
        return `<span style="${style}" class="slot${pick ? ' taken' : ''}">${pick ? '<i class="glimpse"></i>' : ''}<span class="tag">${text}</span></span>`
      })
      .join('')
    b.innerHTML = badge + slots
  }
}
function updateYard() {
  if (page !== 'yard') return
  order()
  tracks()
  const { game, animation, size, solved } = desk
  shown('size', !animation && !solved)
  shown('busy', !!animation)
  shown('next', solved)
  const prompt = desk.prompt()
  set('prompt', prompt.title)
  set('detail', prompt.detail)
  const b = by('pause')
  b.innerHTML = icon(desk.paused ? 'play' : 'pause')
  label(b, desk.paused ? 'Resume move' : 'Pause move')
  if (solved) $('#next span').textContent = game.index === jobs.length - 1 ? 'All jobs' : 'Next job'
  pressed(ctrl('model'), view === 'model')
  pressed(ctrl('map'), view === 'map')
  for (const n of [1, 2]) {
    const control = ctrl(n === 1 ? 'one' : 'two')
    pressed(control, n === size)
    control.classList.toggle('cue', desk.cue.size === n)
    disabled(
      control,
      n === 2 &&
        (desk.from === null ? !desk.rows.some((r) => r.length > 1) : desk.rows[desk.from].length < 2),
    )
  }
  disabled(ctrl('undo'), !game.log.undoCount)
  disabled(ctrl('redo'), !game.log.redoCount)
  disabled(ctrl('restart'), !game.state.turns)
  disabled(ctrl('hint'), !!animation || solved)
  set('hint-word', ['Hint', 'Show move', 'Hide hint'][desk.hint])
  draw(true)
}
function accept(event) {
  if (event.kind === 'same') return
  note(event.kind === 'blocked' ? event.message : '')
  const move = event.kind === 'move'
  const done = ['win', 'arrive'].includes(event.kind)
  if (event.kind !== 'blocked') invalidate()
  if (event.write) save()
  sounds.signal(event.kind)
  if (!desk.animation) sounds.moving(null)
  if (move || done) prev = 0
  const focused = document.activeElement
  updateYard()
  let message = event.message
  if (event.kind === 'win') message = 'Order complete. ' + desk.prompt().detail
  else if (event.kind === 'arrive') message += ' ' + desk.prompt().detail
  if (page === 'yard') {
    if (done && desk.solved) by('next').focus({ preventScroll: true })
    else if (focused && focused !== document.body && !focused.getClientRects().length)
      (desk.animation ? by('pause') : buttons[0]).focus({ preventScroll: true })
  }
  say(message)
}
function choose(track) {
  if (page !== 'yard') return
  accept(desk.pick(track))
}
function tourTime() {
  clock.value = String(Math.round(clockTime * 1000))
  clock.setAttribute('aria-valuetext', clockTime.toFixed(1) + ' seconds')
}
function clearView(active, focus = true) {
  by('clean').hidden = !active
  document.body.classList.toggle('clean-screen', active)
  $('.ride-top').hidden = active
  $('.ride-panel').hidden = active
  if (focus) (active ? by('clean') : ctrl('clear')).focus({ preventScroll: true })
}
function updateTour() {
  const [key, title, short, caption] = stops[chapter]
  set('view-title', title)
  set('view-no', pad(chapter + 1) + ' / ' + pad(stops.length))
  const unavailable = model?.small && key === 'brass'
  by('tour').dataset.stop = key
  shown('detail-settings', unavailable)
  shown('comparison', !unavailable)
  set(
    'view-caption',
    unavailable
      ? 'The Light model uses simplified reflections. Choose Full in Settings to compare.'
      : caption,
  )
  set('comparison', short + (layer ? ' on' : ' off'))
  pressed(ctrl('compare'), layer)
  label(ctrl('compare'), short)
  ctrl('run').innerHTML = icon(rolling ? 'pause' : 'play')
  label(ctrl('run'), rolling ? 'Pause ride' : 'Play ride')
  tourTime()
  draw(true)
}
let rideFrom = 'home'
async function tour(i = 0, keep = false) {
  clearView(false, false)
  if (page !== 'tour') rideFrom = page
  transition('tour')
  dismiss()
  if (!keep) {
    clockTime = 0
    layer = true
  }
  chapter = i
  rolling = !keep && !reduced.matches && !quiet
  const id = ++modelStamp
  const m = await bootModel()
  if (page !== 'tour' || id !== modelStamp) return
  if (!m) {
    fallback()
    return
  }
  gallery.append(canvas)
  updateTour()
  ctrl('run').focus({ preventScroll: true })
  prev = 0
}
function leaveTour() {
  rolling = false
  if (rideFrom === 'yard') openYard()
  else home()
}
function setOption(key, value) {
  if (!keepOption(options, key, value, practice)) return
  syncOptions()
  all('#drawer [data-opt="' + key + '"]').forEach((el) => pressed(el, el.dataset.value === value))
  if (key === 'sound') sounds.set(value === 'on')
  if (key === 'speed' && value === 'instant' && desk.animation) accept(desk.finish())
  if (key === 'view') userView = ''
  if (key === 'tier') forget()
  if (page === 'yard') {
    if (key === 'view' || key === 'tier') boardView(userView || options.view)
    else if (key === 'zoom') reflow()
    else if (key !== 'sound') updateYard()
  } else if (page === 'tour' && key === 'tier') {
    tour(chapter, true)
  }
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    say('Full screen is unavailable in this browser.')
  }
}
function back() {
  if (dialog) dismiss()
  else if (page === 'tour' && !by('clean').hidden) clearView(false)
  else if (page === 'tour') leaveTour()
  else if (page === 'yard') {
    if (desk.animation) accept(desk.switchPause())
    else if (desk.from !== null || desk.hint || desk.size === 2) accept(desk.cancel())
    else showSheet('settings')
  }
}
function command(name) {
  if (['settings', 'help', 'jobs', 'chapters', 'save'].includes(name)) {
    showSheet(name)
    return
  }
  if (name === 'home') {
    home()
    return
  }
  if (name === 'close') {
    dismiss()
    return
  }
  if (name === 'full') {
    fullscreen()
    return
  }
  if (name === 'sound') {
    setOption('sound', options.sound === 'on' ? 'off' : 'on')
    return
  }
  if (issue === 'draft' && (name === 'resume-draft' || name === 'keep-save')) {
    dismiss()
    setIssue('')
    if (name === 'resume-draft') save()
    else {
      desk = new Dispatch(journal.snapshot())
      syncOptions()
      homeDetails()
      openYard(null, view)
    }
    return
  }
  if (name === 'retry' || name === 'replace') {
    if (name === 'replace' && journal?.acceptPrevious()) setIssue('')
    dismiss()
    save()
    return
  }
  if (name === 'play-map' || name === 'retry3d') {
    dismiss()
    if (name === 'play-map') openYard(null, 'map')
    else tour(chapter)
    return
  }
  if (name === 'play' || name === 'next') {
    if (!desk.solved) {
      openYard()
      return
    }
    const next = desk.game.index + 1
    if (next >= jobs.length) showSheet('jobs')
    else openYard(next)
    return
  }
  if (name === 'tour') {
    tour()
    return
  }
  if (page === 'tour') {
    if (name === 'clear') clearView(by('clean').hidden)
    if (name === 'leave') leaveTour()
    if (name === 'forward') tour((chapter + 1) % stops.length)
    if (name === 'previous') tour((chapter + stops.length - 1) % stops.length)
    if (name === 'run') {
      rolling = !rolling
      prev = 0
      updateTour()
    }
    if (name === 'compare') {
      layer = !layer
      rolling = false
      updateTour()
    }
    return
  }
  if (page !== 'yard') return
  if (['undo', 'redo', 'restart'].includes(name)) {
    dismiss()
    accept(desk.move(name))
  }
  if (name === 'map' || name === 'model') setOption('view', name)
  if (name === 'one' || name === 'two') accept(desk.choice(name === 'one' ? 1 : 2))
  if (name === 'hint') accept(desk.hintStep())
  if (name === 'pause') accept(desk.switchPause())
  if (name === 'skip') accept(desk.finish())
}
document.addEventListener('click', (event) => {
  if (!booted) return
  const el = event.target.closest('button')
  if (!el || el.disabled || (dialog && !panel.contains(el))) return
  const data = el.dataset
  if (event.isTrusted) sounds.wake()
  if (data.lane !== undefined) {
    if (!event.detail) choose(Number(data.lane))
    return
  }
  if (data.opt) setOption(data.opt, data.value)
  if (data.job !== undefined) openYard(Number(data.job))
  if (data.stop !== undefined) tour(Number(data.stop))
  if (data.act) command(data.act)
  if (!['one', 'two', 'undo', 'redo', 'hint', 'restart', 'skip', 'pause'].includes(data.act))
    sounds.signal('click')
})
panel.addEventListener('cancel', (event) => {
  event.preventDefault()
  dismiss()
})
panel.addEventListener('click', (e) => {
  if (e.target !== panel) return
  const r = panel.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss()
})
clock.addEventListener('input', () => {
  rolling = false
  clockTime = clock.valueAsNumber / 1000
  updateTour()
})
function pick(event) {
  if (page !== 'yard' || dialog || !layout) return null
  const { left, top } = targets.getBoundingClientRect()
  return layout.pick(event.clientX - left, event.clientY - top)
}
function highlight(i) {
  if (i !== over && !desk.animation) {
    over = i
    tracks()
  }
}
targets.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0 || desk.animation) return
  const i = pick(e)
  if (!tap.begin(e.pointerId, i, version, e.clientX, e.clientY)) return
  targets.setPointerCapture(e.pointerId)
  if (e.isTrusted) sounds.wake()
  highlight(i)
})
targets.addEventListener('pointermove', (e) => {
  if (!e.isPrimary) return
  tap.move(e.pointerId, e.clientX, e.clientY)
  highlight(pick(e))
})
targets.addEventListener('pointerup', (e) => {
  const i = tap.finish(e.pointerId, pick(e), version, e.clientX, e.clientY)
  if (i !== null) choose(i)
  if (e.pointerType !== 'mouse') highlight(null)
})
targets.addEventListener('pointerleave', () => highlight(null))
for (const k of ['pointercancel', 'lostpointercapture'])
  targets.addEventListener(k, (e) => {
    if (tap.cancel(e.pointerId)) highlight(null)
  })
const controls = input({
  root: () => (panel.open ? panel : document.body),
  primary: () =>
    panel.open
      ? ctrl('close')
      : page === 'home'
        ? play
        : page === 'tour'
          ? ctrl('run')
          : desk.solved
            ? by('next')
            : desk.animation
              ? by('pause')
              : buttons[desk.cue.lane ?? 0],
  undo: () => {
    if (page === 'yard' && !panel.open) command('undo')
  },
  back,
})
window.addEventListener('keydown', (e) => {
  if (!booted || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return
  if (e.isTrusted) sounds.wake()
  const key = e.key.toLowerCase()
  const arrow = key.startsWith('arrow') && e.target.type !== 'range'
  if (arrow) {
    e.preventDefault()
    controls.walk(key.slice(5))
    return
  }
  if (key === 'escape') {
    e.preventDefault()
    if (!e.repeat) back()
    return
  }
  if (dialog || e.repeat) return
  if (page === 'tour' && key === 'v') {
    e.preventDefault()
    command('clear')
    return
  }
  if (key === '?' && page !== 'tour') {
    e.preventDefault()
    showSheet('help')
    return
  }
  if (key === 'f') {
    e.preventDefault()
    fullscreen()
    return
  }
  if (page === 'yard') {
    const track = lanes.indexOf(key.toUpperCase())
    if (track >= 0) {
      e.preventDefault()
      choose(track)
      return
    }
    const op = { z: 'undo', y: 'redo', r: 'restart', h: 'hint', 1: 'one', 2: 'two' }[key]
    if (op) {
      e.preventDefault()
      command(op)
      return
    }
  }
  if (key === ' ' && !e.target.closest('button,a,summary,input') && page !== 'home') {
    e.preventDefault()
    command(page === 'tour' ? 'run' : 'pause')
  }
})
function blur() {
  controls.reset()
  invalidate()
  sounds.suspend()
  prev = 0
  if (page === 'yard' && desk.animation && !desk.paused) accept(desk.switchPause())
  if (page === 'tour' && rolling) {
    rolling = false
    updateTour()
  }
}
window.addEventListener('blur', blur)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) blur()
  else prev = 0
})
window.addEventListener('resize', reflow)
new ResizeObserver(() => {
  if (booted) reflow()
}).observe(field)
function advance(seconds, idle = true) {
  if (dialog || page === 'home') return
  if (page === 'tour') {
    if (rolling && model) {
      clockTime = (clockTime + seconds) % 24
      tourTime()
      draw()
    }
    return
  }
  const moving = desk.animation && !desk.paused
  if (!moving && (desk.paused || quiet || view === 'map')) return
  const events = []
  const result = desk.tick(seconds, events)
  for (const { id } of events) if (['couple', 'switch', 'release'].includes(id)) sounds.signal(id)
  if (result) accept(result)
  else if (moving) {
    sounds.moving(desk.frame())
    draw()
  } else if (idle) draw()
}
function loop(time) {
  requestAnimationFrame(loop)
  controls.poll(time)
  const delta = prev ? Math.min(0.1, Math.max(0, (time - prev) / 1000)) : 0
  prev = time
  if (manual || document.hidden || dialog) return
  const idle = time - lastDraw >= 1000 / 24
  if (idle) lastDraw = time
  advance(delta, idle)
}
function describe() {
  const zone = targets.getBoundingClientRect()
  return JSON.stringify({
    page,
    practice,
    dialog,
    view,
    tier: activeTier,
    issue,
    saving,
    lastSaved,
    loading: !!loadPromise,
    options,
    ...desk.describe(),
    tracks:
      page === 'yard' && layout && !desk.animation
        ? layout.rows.map(({ box: [x, y, r, b] }, id) => ({
            key: lanes[id],
            box: [zone.left + x, zone.top + y, zone.left + r, zone.top + b],
            reason: desk.reason(id),
          }))
        : [],
    coordinates:
      'Track rectangles are CSS pixels from viewport top left, x right, y down. Rows A to C from top, wagons left to right. Rows show committed positions during travel.',
    cargo: names,
    ride:
      page === 'tour'
        ? { name: stops[chapter][0], title: stops[chapter][1], layer, seconds: clockTime, rolling }
        : null,
    notice: by('notice').hidden ? '' : by('notice').textContent,
  })
}
async function boot() {
  by('art').innerHTML = symbols()
  for (const el of all('[data-i]')) el.innerHTML = icon(el.dataset.i)
  try {
    if (!practice)
      journal = await Promise.race([
        openCampaign(),
        new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
      ])
  } catch {}
  const restored = journal?.snapshot()
  lastSaved = restored ? restored.active + 1 : null
  const draft = interruptedBoard(
    journal,
    // A reload may arrive as a regular navigation. Respect direct links.
    !['job', 'tour', 'ride'].some((name) => query.has(name)),
  )
  desk = new Dispatch(draft ?? restored)
  syncOptions()
  if (options.sound !== 'on') sounds.set(false)
  if (practice) {
    document.body.classList.add('practice')
    setIssue('practice')
  } else if (!journal) setIssue('storage')
  else if (draft) setIssue('draft')
  else if (journal.status === 'unreadable' || journal.status === 'recovered')
    setIssue(journal.status)
  homeDetails()
  booted = true
  play.disabled = false
  ctrl('full').hidden = !document.fullscreenEnabled
  const tourKey = query.get('tour')
  const job = Number(query.get('job')) - 1
  if (draft) {
    openYard(null, query.has('map') ? 'map' : query.has('3d') ? 'model' : null)
    showSheet('save')
  } else if (tourKey !== null || query.has('ride'))
    tour(
      Math.max(
        0,
        stops.findIndex(([key]) => key === tourKey),
      ),
    )
  else if (query.has('map') || query.has('3d') || query.has('play') || jobs[job]) {
    openYard(jobs[job] ? job : null, query.has('map') ? 'map' : query.has('3d') ? 'model' : null)
  }
  window.render_game_to_text = describe
  window.advanceTime = (ms) => {
    if (!Number.isFinite(ms) || ms < 0) throw RangeError('Advance in non-negative milliseconds')
    manual = true
    advance(ms / 1000)
  }
  window.resumeGameTime = () => {
    manual = false
    prev = 0
  }
  requestAnimationFrame(loop)
}
boot()
