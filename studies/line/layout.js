/** Inspect a route with the same renderer as the puzzle. No command commits here. */
import * as T from 'three'
import { optics } from '../../web/line/optics.js'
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
  const rail = await railway(lab, { small })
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
  window.rail = rail
  window.lab = lab
  window.view = view
  view()
  window.ready = true
}
main().catch((e) => {
  window.failure = true
  throw e
})
