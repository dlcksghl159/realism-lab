import { portraits } from './camera.js'
import { icon, button, round, focus, byId, write, all, announce } from './ui.js'
const subjects = Object.keys(portraits)
const controls = {
  angle: ['Orbit', -180, 180, 1],
  pitch: ['Tilt', 2, 81, 1],
  zoom: ['Zoom', 0.65, 2.4, 0.01],
  focus: ['Focus', -0.36, 0.35, 0.005],
  blur: ['Blur', 0, 2, 0.025],
  exposure: ['Light', 0.45, 2.7, 0.025],
}
const filters = { surface: 'Detail', atmosphere: 'Glow', signals: 'Signals' }
const clamp = (x, low, high) => Math.max(low, Math.min(high, x))
const loop = (n) => ((((n + 180) % 360) + 360) % 360) - 180

export function booth(api) {
  const panel = byId('photo')
  const p = {}
  let drag, active
  panel.innerHTML = `
  <div id="orbit" aria-hidden="true"></div>
  <div id="toolbar">
   <div class="top edge">
     ${round('back', 'back', 'Leave photo mode')}
     <div class="subject">
      ${round('prevShot', 'back', 'Previous subject')}
      <span id="subject" aria-live="polite"></span>
      ${round('nextShot', 'next', 'Next subject')}
     </div>
     <div class="row">
      ${round('show', 'eyeOff', 'Hide controls. Tap the scene to restore')}
      ${round('save', 'down', 'Save image')}
     </div>
   </div>
   <div id="optics">
    <div class="filters">${Object.entries(filters)
      .map(([id, name]) => button('filter-' + id, name))
      .join('')}${button('resetLens', 'Reset')}</div>
    <div class="tune"><input id="value" type="range"><output for="value" id="reading"></output></div>
    <div class="lenses">${Object.entries(controls)
      .map(([id, [name]]) => button('tune-' + id, name))
      .join('')}</div>
   </div>
  </div>
  <button id="restoreUI" aria-label="Show photo controls" data-cmd="show" hidden>${icon('eye')}</button>
  <div id="saved" role="status" hidden></div>`
  const bar = byId('value')
  const eye = byId('orbit')
  const toolbar = byId('toolbar')
  const hidden = byId('restoreUI')
  const first = () => panel.querySelector('[data-cmd="back"]')
  function refresh() {
    const [name, min, max, step] = controls[active]
    write(byId('subject'), portraits[p.subject].name)
    bar.setAttribute('aria-label', name)
    Object.assign(bar, { min, max, step, value: p[active] })
    const s =
      active === 'angle' || active === 'pitch'
        ? Number(bar.value) + '°'
        : active === 'focus'
          ? Math.round(Number(bar.value) * 100) + '%'
          : Number(bar.value).toFixed(2)
    write(byId('reading'), s)
    bar.setAttribute('aria-valuetext', s)
    for (const el of all('button[data-cmd*="-"]', toolbar)) {
      const [cmd, id] = el.dataset.cmd.split('-')
      el.setAttribute('aria-pressed', String(cmd === 'tune' ? id === active : p[id]))
    }
    api.dirty()
  }
  function reset(key, initial = false) {
    Object.assign(p, {
      subject: key,
      angle: 0,
      pitch: portraits[key].pitch,
      zoom: 1,
      focus: 0,
      blur: 1,
      exposure: 1.37,
    })
    if (initial) Object.assign(p, { surface: true, atmosphere: true, signals: false })
    active = 'angle'
    refresh()
  }
  function show() {
    toolbar.hidden = !toolbar.hidden
    hidden.hidden = !toolbar.hidden
    focus(toolbar.hidden ? hidden : first())
  }
  let timer = 0
  function save() {
    const canvas = api.snap()
    canvas.toBlob((data) => {
      const msg = byId('saved')
      if (data) {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(data)
        a.download = 'Moonwinder-' + p.subject + '.png'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      }
      write(msg, data ? 'PNG ready' : 'Cannot save a frame')
      msg.hidden = false
      clearTimeout(timer)
      timer = setTimeout(() => {
        msg.hidden = true
      }, 1800)
    }, 'image/png')
  }
  bar.oninput = () => {
    p[active] = Number(bar.value)
    refresh()
  }
  eye.onpointerdown = (e) => {
    if (drag || e.button !== 0) return
    eye.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, pitch: p.pitch, angle: p.angle, x: e.clientX, y: e.clientY }
  }
  eye.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const scale = 230 / Math.max(310, innerWidth)
    p.angle = loop(Math.round(drag.angle - (e.clientX - drag.x) * scale))
    p.pitch = clamp(Math.round(drag.pitch + (e.clientY - drag.y) * scale * 0.73), 2, 81)
    if (active !== 'angle' && active !== 'pitch') active = 'angle'
    refresh()
  }
  eye.onlostpointercapture = (e) => {
    if (drag?.id === e.pointerId) drag = null
  }
  eye.onpointerup = (e) => {
    if (
      toolbar.hidden &&
      drag?.id === e.pointerId &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5
    )
      show()
  }
  eye.onwheel = (e) => {
    e.preventDefault()
    active = 'zoom'
    p.zoom = clamp(Math.round((p.zoom - 0.075 * Math.sign(e.deltaY)) * 100) / 100, 0.65, 2.4)
    refresh()
  }
  function handle(cmd) {
    const [kind, id] = cmd.split('-')
    if (cmd === 'show') show()
    else if (cmd === 'prevShot' || cmd === 'nextShot') {
      const n = subjects.length
      reset(subjects[(subjects.indexOf(p.subject) + n + (cmd === 'nextShot' ? 1 : -1)) % n])
    } else if (cmd === 'resetLens') reset(p.subject, true)
    else if (cmd === 'save') save()
    else if (kind === 'tune') {
      active = id
      refresh()
      focus(bar)
    } else if (kind === 'filter') {
      p[id] = !p[id]
      refresh()
    } else return false
    return true
  }
  function open(subject) {
    toolbar.hidden = false
    hidden.hidden = true
    panel.hidden = false
    reset(subject, true)
    focus(first())
    announce('Photo mode. Drag to orbit. H or Y hides controls.')
  }
  return {
    open,
    handle,
    config: p,
    first: () => (toolbar.hidden ? hidden : first()),
    close() {
      drag = null
      panel.hidden = true
    },
  }
}
