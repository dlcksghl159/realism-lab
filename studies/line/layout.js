/** Inspect a route with the same renderer as the puzzle. No command commits here. */
import * as T from 'three'
import { optics } from '../../web/line/optics.js'
import { valley } from '../../web/line/valley.js'
import { railway } from '../../web/line/railway.js'
import { parked, journey } from '../../web/line/drive.mjs'
import { code, transfer, decode } from '../../web/line/yard.mjs'
import { jobs } from '../../web/line/jobs.mjs'
import { convoy } from '../../skills/realism-lab/scripts/carriage.mjs'
import { engine, wagon, S, pinLength } from '../../web/line/rail.mjs'

function moving(rows, index) {
  const travel = decode(index)
  const after = transfer(rows, index)
  if (!after) return null
  return journey({ before: { rows }, after: { rows: after }, travel })
}

async function main() {
  const query = new URLSearchParams(location.search)
  const small = query.has('small')
  const lab = optics(document.querySelector('canvas'), {
    fine: !small,
    keep: true,
    map: small ? 1536 : 3072,
  })
  const { shop, renderer, scene } = lab
  const [rail, land] = await Promise.all([railway(lab, { small }), valley(lab, { small })])
  const { common } = shop
  renderer.setClearColor(new T.Color(0.133, 0.102, 0.061))

  const view = ({
    at = [0, 6, 0],
    az = -0.079,
    el = 0.891,
    width = 1192,
    fov = 21,
    depth,
    exposure = 1.06,
    shadow = 1,
    wear = 1,
    ao = 1,
    contact = 1,
    steps = 1,
    dof = 0,
    sun = [-0.77, 1.061, -0.423],
    lit = '',
    lightWidth = width > 627 ? 1150 : width * 1.371,
    centre,
    job = 8,
    rows = jobs[job].start,
    action = [0, 1, 1],
    time,
    follow = false,
    lane = 0,
    station,
    load = 'am',
    points,
    clock = 0,
    leaf = 3,
    wind = 1,
    trim = small ? 1 : 0,
    sample = small ? 0 : 3,
  } = {}) => {
    let shot
    if (time != null) {
      const take = moving(rows, code(...action))
      shot = take.frame(time * take.duration)
      if (follow) at = [shot.motor.x, 20, shot.motor.z]
    } else if (station != null) {
      const cars = convoy(S(lane).point, station, [engine, ...[...load].map(() => wagon)], pinLength)
      shot = parked(['', '', ''])
      shot.lane = lane
      shot.motor = cars[0]
      shot.points = [+(lane === 0), +(lane === 2)]
      for (let j = 1; j < cars.length; j++) {
        shot.cars[load[j - 1]] = cars[j]
        shot.links.push([cars[j - 1].rearPin, cars[j].frontPin])
      }
      shot.load = load
      if (follow) at = [shot.motor.x, 20, shot.motor.z]
    } else shot = parked(rows)
    if (points) shot.points = points
    rail.pose(shot, lit)
    common.sampleMask.value = sample
    common.trimMask.value = trim
    common.leafMode.value = leaf
    common.wind.value = wind
    land.time(clock)
    lab.resize(innerWidth, innerHeight)
    lab.frame({ at, width, fov, az, el, depth })
    common.sun.value.fromArray(sun).normalize()
    common.occlusion.value = ao
    common.shadow.value = shadow
    common.contactStrength.value = contact
    common.wear.value = wear
    lab.print.exposure.value = exposure
    lab.illuminate(centre ?? (width > 627 ? [0, 0, 0] : at), lightWidth)
    if (steps <= 1) lab.draw()
    else for (let i = 0; i < steps; i++) lab.sample(i, dof, i === steps - 1)
  }
  window.land = land
  window.rail = rail
  window.lab = lab
  window.view = view
  const foliage = query.has('foliage')
  if (query.has('ride') || foliage) {
    const player = document.querySelector('footer')
    const seek = player.querySelector('input')
    const [toggle, wide] = player.querySelectorAll('button')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let variant = 3
    const names = ['Face', 'Whole crown', 'Cluster', 'Mixed']
    if (foliage) {
      document.title = 'Canopy normals · The Orchard Line'
      document
        .querySelector('canvas')
        .setAttribute(
          'aria-label',
          'A slow pan through the model orchard. Change the lighting normals without changing geometry.',
        )
      wide.title = 'Cycle through face, whole crown, cluster and mixed normals'
    }
    let playing = !reduce,
      board = false,
      stamp = 0,
      t = 0,
      handle
    function render() {
      const a = (t / 24) * Math.PI * 2
      const station = -72 - 387 * Math.cos(a + 0.533)
      const lane = query.has('near') ? 2 : 0
      const r = S(lane)
      const p = r.point(station)
      const q = r.point(station + 155)
      const at = [0.658 * p[0] + 0.342 * q[0], 19, 0.658 * p[1] + 0.342 * q[1]]
      const width = Math.max(249, (innerWidth / innerHeight) * 115)
      const tracking = {
        width,
        at,
        az: -0.586 + Math.sin(a - 0.44) * 0.239,
        el: 0.51 + 0.177 * Math.sin(a - 0.899),
        fov: 19,
        lightWidth: Math.max(488, width * 1.22),
      }
      const tabletop = {
        width: Math.max(1241, (innerWidth / innerHeight) * 547),
        at: [0, 8, 0],
        az: -0.062,
        el: 1.053,
        fov: 13,
      }
      if (foliage)
        view({
          width: Math.max(154, (innerWidth / innerHeight) * 91) + 51 * (1 - Math.cos(a)),
          at: [-153 + 9 * Math.sin(a), 31, -172],
          el: 0.227 + 0.092 * Math.sin(a),
          az: -0.334 + 0.319 * Math.sin(a),
          leaf: variant,
          wind: 0,
          steps: playing ? 1 : 9,
        })
      else view({ ...(board ? tabletop : tracking), load: 'al', station, lane, clock: t })
      seek.value = Math.round(t * 1000)
      seek.setAttribute('aria-valuetext', t.toFixed(1) + ' seconds')
      toggle.textContent = playing ? 'Pause' : 'Play'
      wide.textContent = foliage ? names[variant] : board ? 'Follow' : 'Overview'
    }
    function frame(now) {
      if (!playing) return
      if (stamp) t = (t + Math.min(0.096, (now - stamp) / 1000)) % 24
      stamp = now
      render()
      handle = requestAnimationFrame(frame)
    }
    function run(on) {
      cancelAnimationFrame(handle)
      stamp = 0
      playing = on
      if (on) handle = requestAnimationFrame(frame)
      render()
    }
    seek.oninput = () => {
      t = Number(seek.value) / 1000
      run(false)
    }
    toggle.onclick = () => run(!playing)
    wide.onclick = () => {
      if (foliage) variant = (variant + 1) % 4
      else board = !board
      render()
    }
    window.onkeydown = (e) => {
      if (e.target.matches('button,input')) return
      if (e.code === 'Space') run(!playing)
      if (e.code === 'KeyF') wide.click()
      if (e.key.startsWith('Arrow')) {
        t = (t + (e.key === 'ArrowLeft' ? 23.65 : 0.35)) % 24
        run(false)
      }
    }
    document.onvisibilitychange = () => {
      if (document.hidden) run(false)
    }
    window.onresize = render
    player.hidden = false
    run(playing)
  } else view()
  window.ready = true
}
main().catch((e) => {
  window.failure = true
  throw e
})
