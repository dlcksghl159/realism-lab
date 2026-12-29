/** Inspect a route with the same renderer as the puzzle. No command commits here. */
import * as T from 'three'
import { plume } from '../../web/line/steam.js'
import { ride } from '../../web/line/survey.mjs'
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
  const workshop = query.has('workshop')
  const room = query.has('room') || workshop
  const lab = optics(document.querySelector('canvas'), {
    fine: !small,
    keep: true,
    room,
    samples: query.has('single') ? 0 : undefined,
    map: small ? 1536 : 3072,
  })
  const { shop, renderer, scene } = lab
  const [rail, land] = await Promise.all([
    railway(lab, { small }),
    valley(lab, { small }),
    lab.studio?.load(),
  ])
  const vapour = room || query.has('steam') ? plume(lab) : null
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
    environment = 1,
    box = 1,
    blur = 0.95,
    roomGain = 0.287,
    shadow = 1,
    wear = 1,
    ao = 1,
    assembly = 1,
    reflect = small ? 0 : 1,
    density = 0.59,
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
    prep = false,
    clock = 0,
    steam = 1,
    history,
    leaf = 3,
    wind = 1,
    trim = small ? 1 : 0,
    sample = small ? 0 : 3,
  } = {}) => {
    let shot
    if (time != null) {
      const take = moving(rows, code(...action))
      shot = take.frame(time * take.duration)
      history ??= (age) => take.frame(time * take.duration - age)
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
    if (room) {
      lab.studio.show(environment > 0)
      common.probeWeight.value = environment
      common.finiteRoom.value = box
      common.softness.value = blur
      common.backgroundGain.value = roomGain
    }
    common.sampleMask.value = sample
    common.trimMask.value = trim
    common.leafMode.value = leaf
    common.wind.value = wind
    land.time(clock)
    lab.resize(innerWidth, innerHeight)
    lab.frame({ at, width, fov, az, el, depth })
    common.sun.value.fromArray(sun).normalize()
    vapour?.set(clock, history ?? (() => shot), steam)
    common.jointVisibility.value = assembly
    common.occlusion.value = ao
    common.riverMode.value = reflect
    common.riverScale.value = density
    common.shadow.value = shadow
    common.contactStrength.value = contact
    common.wear.value = wear
    lab.print.exposure.value = exposure
    if (prep) return
    lab.illuminate(centre ?? (width > 627 ? [0, 0, 0] : at), lightWidth)
    if (steps <= 1) lab.draw()
    else for (let i = 0; i < steps; i++) lab.sample(i, dof, i === steps - 1)
  }
  window.land = land
  window.rail = rail
  window.lab = lab
  window.view = view
  window.ride = ride
  const foliage = query.has('foliage')
  const works = query.has('mill'),
    river = query.has('water')
  const depot = query.has('depot'),
    market = query.has('market')
  if (query.has('ride') || foliage || works || river || depot || market || workshop) {
    let viewId = 0
    const player = document.querySelector('footer')
    const seek = player.querySelector('input')
    const [toggle, wide] = player.querySelectorAll('button')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (workshop) {
      document.title = 'Reflected light · The Orchard Line'
      wide.title = 'Switch the background and the source of specular reflections'
      document
        .querySelector('canvas')
        .setAttribute(
          'aria-label',
          'A miniature locomotive in a room with shelves and windows. Compare two treatments of reflected light.',
        )
    }
    if (works)
      document
        .querySelector('canvas')
        .setAttribute(
          'aria-label',
          'A working waterwheel turns beside a timber mill on the model railway.',
        )
    if (river) {
      wide.title = 'Toggle a planar reflection. The label indicates the current treatment.'
      document
        .querySelector('canvas')
        .setAttribute('aria-label', 'Miniature stream. Compare a reflected view and a simple sky tint.')
    }
    const tour = market ? ['Tractor', 'Trailer', 'Fruit stand'] : ['Station', 'Signal', 'Parcel']
    if (market) {
      wide.title = 'Cycle through the tractor, trailer and apple stand'
      document
        .querySelector('canvas')
        .setAttribute(
          'aria-label',
          'A red orchard tractor rests on a dirt road next to the apple stand.',
        )
    }
    if (depot) {
      wide.title = 'Cycle through a station overview and painted figures'
      document
        .querySelector('canvas')
        .setAttribute('aria-label', 'Orchard station and the two painted figures on the platform.')
    }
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
      const lane = query.has('near') ? 2 : 0
      const tracking = ride(t, lane, innerWidth / innerHeight)
      const { station } = tracking
      const tabletop = {
        width: Math.max(1241, (innerWidth / innerHeight) * 547),
        at: [0, 8, 0],
        az: -0.062,
        el: 1.053,
        fov: 13,
      }
      if (workshop) {
        const s = 69 - 35 * Math.cos(a)
        const [x, z] = S(2).point(s)
        const [back, y] = S(2).point(s + 83)
        view({
          at: [x + 0.389 * (back - x), 20.572, z + 0.421 * (y - z)],
          az: -0.371 + 0.171 * Math.cos(a - 0.145),
          el: 0.119 + 0.026 * Math.sin(a + 0.017),
          width: Math.max(213, (innerWidth / innerHeight) * 115),
          fov: 24,
          environment: board ? 0 : 1,
          station: s,
          history: (age) => {
            const h = ((t - age) * Math.PI) / 12
            return {
              motor: convoy(S(2).point, 69 - 35 * Math.cos(h), [engine], pinLength)[0],
              v: ((35 * Math.PI) / 12) * Math.sin(h),
            }
          },
          lane: 2,
          load: 'a',
          steps: playing ? 1 : 18,
          dof: 0.846,
          clock: t,
        })
      } else if (market) {
        const ar = innerWidth / innerHeight
        const frame = [
          {
            at: [298.5, 7.41, 178.6],
            width: Math.max(63, ar * 43),
            az: -0.571 + 0.533 * Math.sin(a),
            el: 0.318 + 0.145 * Math.sin(a + 0.1),
            fov: 24,
          },
          {
            at: [316, 7, 175],
            az: 0.311 + 0.525 * Math.sin(a),
            el: 0.463 + 0.117 * Math.sin(a + 0.3),
            width: Math.max(122, ar * 87),
            fov: 18,
          },
          {
            at: [206, 18, 214],
            width: Math.max(72, ar * 54),
            az: 0.154 + 0.347 * Math.sin(a),
            el: 0.227 + 0.111 * Math.sin(a + 0.086),
          },
        ][viewId]
        view({ ...frame, clock: t, steps: playing ? 1 : 15, dof: viewId === 1 ? 1.044 : 0.506 })
      } else if (depot) {
        const frame = [
          {
            at: [278, 35, -168],
            az: -0.43 + 0.46 * Math.sin(a),
            el: 0.321 + 0.142 * Math.sin(a + 0.26),
            width: Math.max(185, (innerWidth / innerHeight) * 130),
          },
          {
            at: [315, 16.1, -144],
            az: -0.833 + 0.334 * Math.sin(a),
            el: 0.197 + 0.126 * Math.sin(a + 0.44),
            fov: 23,
            width: Math.max(54, (innerWidth / innerHeight) * 45),
          },
          {
            at: [258, 15.82, -157],
            az: -0.096 + 0.224 * Math.sin(a),
            el: 0.234 + 0.126 * Math.cos(a),
            fov: 24,
            width: Math.max(51, (innerWidth / innerHeight) * 41),
          },
        ][viewId]
        view({
          ...frame,
          station: viewId ? -136 : 153 + 41 * Math.sin(a),
          lane: viewId ? 1 : 0,
          load: 'am',
          clock: t,
          steps: playing ? 1 : 13,
          dof: viewId ? 0.714 : 1.587,
        })
      } else if (river) {
        const mill = {
          station: 246,
          load: 'am',
          at: [-373, -9, -131],
          az: -0.423 + 0.307 * Math.sin(a),
          el: 0.238 + 0.048 * Math.cos(a),
          fov: 31,
          width: Math.max(90, (innerWidth / innerHeight) * 64),
        }
        const span = {
          station: -401 + 51 * Math.sin(a),
          load: 'al',
          at: [-356, -6, 0],
          az: 0.066 + 0.074 * Math.sin(a),
          el: 0.139 + 0.049 * Math.cos(a),
          fov: 26,
          width: Math.max(161, (innerWidth / innerHeight) * 113),
        }
        view({
          ...(query.has('span') ? span : mill),
          reflect: board ? 0 : 1,
          clock: t,
          steps: playing ? 1 : 10,
          dof: 0.314,
        })
      } else if (works) {
        const close = {
          at: [-368, 0, -147],
          az: -1.102 + 0.34 * Math.sin(a),
          el: 0.274 + 0.174 * Math.sin(a + 0.8),
          width: Math.max(137, (innerWidth / innerHeight) * 93),
        }
        const mill = {
          at: [-307, 25, -151],
          az: -0.786 + 0.515 * Math.sin(a),
          el: 0.438 + 0.16 * Math.sin(a + 0.6),
          width: Math.max(238, (innerWidth / innerHeight) * 181),
        }
        view({ ...(board ? close : mill), clock: t, steps: playing ? 1 : 12, dof: 1.336 })
      } else if (foliage)
        view({
          width: Math.max(154, (innerWidth / innerHeight) * 91) + 51 * (1 - Math.cos(a)),
          at: [-153 + 9 * Math.sin(a), 31, -172],
          el: 0.227 + 0.092 * Math.sin(a),
          az: -0.334 + 0.319 * Math.sin(a),
          leaf: variant,
          wind: 0,
          steps: playing ? 1 : 9,
        })
      else
        view({
          ...(board ? tabletop : tracking),
          load: 'al',
          station,
          lane,
          clock: t,
          history: (age) => {
            const h = ((t - age) * Math.PI) / 12 + 0.533
            return {
              motor: convoy(S(lane).point, -72 - 387 * Math.cos(h), [engine], pinLength)[0],
              v: ((387 * Math.PI) / 12) * Math.sin(h),
            }
          },
        })
      seek.value = Math.round(t * 1000)
      seek.setAttribute('aria-valuetext', t.toFixed(1) + ' seconds')
      toggle.textContent = playing ? 'Pause' : 'Play'
      wide.textContent = workshop
        ? board
          ? 'Simple'
          : 'Workshop'
        : depot || market
          ? tour[viewId]
          : river
            ? board
              ? 'Sky only'
              : 'Mirror on'
            : foliage
              ? names[variant]
              : works
                ? board
                  ? 'Mill'
                  : 'Wheel'
                : board
                  ? 'Follow'
                  : 'Overview'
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
      if (depot || market) viewId = (viewId + 1) % 3
      else if (foliage) variant = (variant + 1) % 4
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
