import { Matrix4, PerspectiveCamera, Vector3 } from 'three'
import { kingfisher } from '../../../web/reed/actor.mjs'
import { WATER } from '../../../web/reed/track.mjs'
import { angle } from '../../../skills/realism-lab/scripts/optics.mjs'
import { cuts, point } from './timeline.mjs'
import { writeFileSync } from 'node:fs'
const bird = kingfisher(undefined, 1, false, true)
const camera = new PerspectiveCamera(6, 16 / 9, 127, 17500)
const m = new Matrix4()
const rows = []
for (const cut of cuts) {
  let last = null,
    velocity = null
  for (let i = 0; i < cut.count; i++) {
    const frame = cut.start + i
    const setup = point(cut, frame)
    const { time, target, origin, focal } = setup
    bird.step(time)
    camera.position.set(...origin)
    camera.fov = angle(24, focal)
    camera.lookAt(...target)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const center = bird.markers().center.project(camera)
    let left = 2,
      right = -2,
      top = -2,
      bottom = 2,
      seen = 0
    for (const mesh of Object.values(bird.pose)) {
      const p = mesh.geometry.attributes.position.array
      const world = mesh.matrixWorld.elements
      const t = m
        .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        .multiply(mesh.matrixWorld).elements
      for (let j = 0; j < p.length; j += 3) {
        const x = p[j],
          y = p[j + 1],
          z = p[j + 2]
        if (y * world[5] + x * world[1] + z * world[9] + world[13] < WATER) continue
        const a = 1 / (x * t[3] + y * t[7] + z * t[11] + t[15])
        const u = (x * t[0] + y * t[4] + z * t[8] + t[12]) * a
        const v = (x * t[1] + y * t[5] + z * t[9] + t[13]) * a
        left = Math.min(left, u)
        right = Math.max(right, u)
        top = Math.max(top, v)
        bottom = Math.min(bottom, v)
        seen++
      }
    }
    const round = (x) => +x.toFixed(4),
      side = (x) => (seen ? round(50 + 50 * x) : '')
    const anchor = new Vector3().fromArray(target)
    const view = last ? last.clone().project(camera) : null
    const speed = view ? new Vector3(960 * view.x, 540 * view.y, 0) : null
    rows.push({
      frame,
      cut: cut.name,
      time: round(time),
      seen,
      left: side(left),
      right: side(-right),
      top: side(-top),
      bottom: side(bottom),
      x: round(50 + center.x * 50),
      y: round(50 - center.y * 50),
      move: speed ? round(speed.length()) : '',
      change: speed && velocity ? round(speed.distanceTo(velocity)) : '',
    })
    last = anchor
    velocity = speed
  }
  const data = rows.slice(-cut.count).filter((r) => r.seen)
  const bad = data.filter((r) => Math.min(r.left, r.right, r.top, r.bottom) < 0)
  const worst = ['left', 'right', 'top', 'bottom'].map((k) =>
    Math.min(...data.map((r) => r[k])).toFixed(1),
  )
  console.log(
    cut.name,
    bad.length,
    bad[0]?.frame,
    bad.at(-1)?.frame,
    worst.join(' '),
    Math.max(...data.map((r) => r.move)),
    Math.max(...data.map((r) => r.change)),
  )
}
const file = process.argv.find((p) => p.endsWith('.csv'))
if (file)
  writeFileSync(
    file,
    [Object.keys(rows[0]), ...rows.map(Object.values)].map((row) => row.join(',')).join('\n') + '\n',
  )
