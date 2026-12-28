import { PerspectiveCamera, Vector3 } from 'three'
import { el, clamp, write, pictogram, toast } from './elements.js'
import { lastRequest } from './review.js'
import { moments } from './hud.js'
import { commands } from './options.js'

const pretty = (t) => (t / 120).toFixed(2) + ' s'
export function replayControls(ui, getRound, dirty) {
  const slider = el('cursor')
  const button = (k) => el('review').querySelector('[data-do="' + k + '"]')
  const rates = [0.25, 0.5, 1]
  let at = 0,
    rolling = false,
    rate = 0.5,
    now = null
  function play(on) {
    rolling = on
    pictogram(button('film'), on ? 'pause' : 'play', on ? 'Pause replay' : 'Play replay')
  }
  function select(target) {
    const { review: tape } = getRound()
    at = clamp(target, tape.start, tape.end)
    if (at === tape.end) play(false)
    const t = Math.round(at)
    const view = tape.seek(t)
    const g = view.bout
    now = view
    slider.value = t
    const choice = tape.moments.findLast((e) => e.wall <= t)
    const req = lastRequest(g, tape.start)
    const label = choice && t - choice.wall < 51 ? moments[choice.key] : ''
    let action = ''
    if (req) {
      const name = commands[req.tap]
      if (req.state === 'started') {
        const age = t - req.began
        const key = req.action === 'counter' ? 'Counter' : name
        if (req.began > req.at && age < 30 && (!label || choice.wall < req.began))
          action = key + ' · ' + pretty(req.began - req.at) + ' wait'
        else action = age === 0 ? key + ' starts' : key + ' ' + pretty(age) + ' ago'
        if (age && label === 'Parried' && name === 'Parry') action = 'Guard ' + pretty(age) + ' ago'
      } else action = name + (req.state === 'queued' ? ' queued' : ' unused')
    }
    const line = [req?.began > choice?.wall ? '' : label, action].filter(Boolean).join(' · ')
    write(el('moment'), line)
    const clock = pretty(t - tape.start) + ' / ' + pretty(tape.end - tape.start)
    write(el('tape'), clock)
    write(el('ticker'), 'Tick ' + t)
    slider.setAttribute('aria-valuetext', [clock, line].filter(Boolean).join(' · '))
    const plan = tape.practiceStart(g)
    write(button('take').querySelector('span'), plan.rewind ? 'Retry attack' : 'Take control')
    button('take').title = plan.rewind
      ? 'Practise the last exchange from tick ' + plan.at
      : 'Practise from this moment'
    button('prev').disabled = !tape.moments.some((e) => e.wall < t)
    button('next').disabled = !tape.moments.some((e) => e.wall > t)
    dirty(!rolling)
  }
  function review() {
    play(false)
    const { review: tape } = getRound()
    slider.min = tape.start
    slider.max = tape.end
    el('dots').innerHTML = tape.moments
      .map(
        (e) =>
          `<i data-key="${e.key}" style="left:${(100 * (e.wall - tape.start)) / (tape.end - tape.start)}%"></i>`,
      )
      .join('')
    select(tape.moments.at(-1)?.wall ?? tape.end)
  }
  function seek(t) {
    play(false)
    select(t)
  }
  slider.addEventListener('input', () => seek(+slider.value))
  function command(k) {
    const { review: tape } = getRound()
    const t = Math.round(at)
    if (k === 'film') {
      if (t === tape.end) select(tape.start)
      play(!rolling)
    } else if (k === 'prev') seek(tape.moments.findLast((e) => e.wall < t)?.wall ?? tape.start)
    else if (k === 'next') seek(tape.moments.find((e) => e.wall > t)?.wall ?? tape.end)
    else if (k === 'rate') {
      rate = rates[(rates.indexOf(rate) + 1) % rates.length]
      write(button('rate'), rate + '×')
    }
  }
  function film(ms) {
    if (rolling) select(at + ms * rate * 0.12)
  }
  function halt() {
    play(false)
  }
  function leaveReview() {
    halt()
    const r = getRound()
    r.review.leave(r.bout)
    now = null
    dirty(true)
  }
  return {
    get now() {
      return now
    },
    get rolling() {
      return rolling
    },
    get at() {
      return at
    },
    get rate() {
      return rate
    },
    review,
    seek,
    command,
    film,
    halt,
    leaveReview,
    reset() {
      now = null
      rolling = false
    },
  }
}

const subjects = ['Both', 'Heron', 'Ember']
export function cameraControls(getBout, getCamera, dirty, save) {
  const camera = new PerspectiveCamera(37, 1, 0.055, 440)
  const zoom = el('zoom'),
    rise = el('rise'),
    blur = el('blur'),
    surface = el('lens')
  const title = el('photo').querySelector('[data-do="subject"]')
  let shot = null,
    pointer
  const change = () => {
    if (!shot) return
    shot.dist = +zoom.value / 10
    shot.y = +rise.value / 15
    shot.blur = +blur.value / 10
    dirty()
  }
  for (const f of [zoom, rise, blur]) f.addEventListener('input', change)
  function reset(subject = 0) {
    const frames = getBout().frames()
    const cam = getCamera()
    const [a, b] = frames
    const target = frames[subject - 1]
    const x = target?.x ?? (a.x + b.x) / 2,
      z = target?.z ?? (a.z + b.z) / 2
    const y = target ? 1.4 : 1.1
    const delta = cam.position.clone().sub(new Vector3(x, y, z))
    const angle = target ? target.yaw + 0.65 : Math.atan2(delta.x, delta.z)
    const tilt = target ? 0.042 : Math.asin(clamp(delta.y / delta.length(), -0.85, 0.85))
    const dist = target
      ? Math.max(1.51, (1.27 * innerHeight) / innerWidth)
      : cam.position.distanceTo(new Vector3(x, y, z)) * 1.14
    shot = { subject, x, z, y, angle, tilt, dist, blur: target ? 2.63 : 0 }
    zoom.value = shot.dist * 10
    rise.value = shot.y * 15
    blur.value = shot.blur * 10
    write(title, subjects[subject])
    change()
  }
  function eye(aspect) {
    const { x, y, z, angle, tilt, dist } = shot
    const r = dist * Math.cos(tilt)
    camera.position.set(x + r * Math.sin(angle), y + dist * Math.sin(tilt), z + r * Math.cos(angle))
    if (camera.position.y < 0.151) camera.position.y = 0.151
    camera.lookAt(x, y, z)
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return camera
  }
  function rotate(x, y) {
    if (!shot) return
    shot.angle -= x
    shot.tilt = clamp(shot.tilt + y, -0.48, 1.31)
    dirty()
  }
  const pan = (d) =>
    rotate(
      d === 'left' ? -0.092 : d === 'right' ? 0.092 : 0,
      d === 'up' ? 0.075 : d === 'down' ? -0.075 : 0,
    )
  surface.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    if (pointer) return
    surface.setPointerCapture(e.pointerId)
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }
  })
  surface.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointer?.id) return
    const scale = 4.5 / Math.min(innerWidth, innerHeight)
    rotate((e.clientX - pointer.x) * scale, (e.clientY - pointer.y) * scale)
    pointer.x = e.clientX
    pointer.y = e.clientY
  })
  surface.addEventListener('lostpointercapture', () => (pointer = null))
  surface.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      zoom.value = Number(zoom.value) + Math.sign(e.deltaY) * 3
      change()
    },
    { passive: false },
  )
  function command(k) {
    if (k === 'resetShot') reset()
    else if (k === 'subject') reset((shot.subject + 1) % subjects.length)
    else if (k === 'save') {
      try {
        save()
      } catch {
        toast('Could not save the image.')
      }
    }
  }
  return {
    get shot() {
      return shot
    },
    eye,
    pan,
    rotate,
    command,
    photo: () => reset(),
    leavePhoto() {
      shot = pointer = null
      dirty(true)
    },
  }
}
