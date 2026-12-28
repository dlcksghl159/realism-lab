/** Separate two layers, with one binary sample at each pixel centre. */
import { PerspectiveCamera, Matrix4, Vector3 } from 'three'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'
import { readFile, writeFile } from 'node:fs/promises'
import { maskFor } from './project-layer.mjs'
export { maskFor }
import { maskGap } from '../../skills/realism-lab/scripts/mask-gap.mjs'
import { closeup, articulated } from './separation.mjs'
import { playthrough } from './live-armour.mjs'

export function sampleContact(target) {
  const { events, frames } = playthrough({ target, resist: 'firm', bend: true, grasp: true }, true)
  const e = events.find((r) => r.key === 'score')
  const pose = frames[e.wall - 1]
  const pair = closeup(...pose)
  const gap = articulated(...pose, true)
  assert(Math.abs(pair.near.gap - gap.gap) < 0.001)
  assert.equal(gap.part, 'head')
  return { ...pair, wall: e.wall, phase: e.phase, at: e.at, target }
}
const focus = [0.113, 1.468, -0.203]
export function view(az, el, radius = 1.4, fov = 36) {
  const a = (az * Math.PI) / 180,
    b = (el * Math.PI) / 180
  const arm = new Vector3(
    Math.cos(b) * Math.cos(a),
    Math.sin(b),
    Math.cos(b) * Math.sin(a),
  ).multiplyScalar(radius)
  const eye = arm.add(new Vector3(...focus)).toArray()
  const c = new PerspectiveCamera(fov, 16 / 9, 0.055, 440)
  c.position.fromArray(eye)
  c.lookAt(...focus)
  c.updateMatrixWorld()
  return {
    eye,
    focus,
    fov,
    matrix: new Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse),
  }
}
export function test(pair, az, el, w) {
  const { matrix } = view(az, el)
  const h = (w * 9) / 16
  const a = maskFor(pair.blade, matrix, w, h)
  const b = maskFor(pair.mask, matrix, w, h)
  const { countA, countB, overlap, gap } = maskGap(w, h, a, b)
  return [countA, countB, overlap, gap === null ? null : +gap.toFixed(4)]
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = {}
  const path = new URL('view.json', import.meta.url)
  for (const id of ['end', 'inset']) {
    const pair = sampleContact(id)
    const { target, wall, phase, at, near } = pair
    const rows = []
    for (const el of [-20, 0, 20]) {
      for (let az = -180; az < 180; az += 5)
        rows.push([az, el, test(pair, az, el, 320), test(pair, az, el, 960)])
    }
    const local = rows.filter((r) => r[1] === 0)
    console.log(id, rows.length, rows.filter((r) => r[2][2]).length, rows.filter((r) => r[3][2]).length)
    console.log('side', local.map((r) => (r[3][2] ? '#' : r[3][3] === null ? '-' : '.')).join(''))
    result[id] = { target, wall, phase, at, near, rows }
  }
  if (process.argv.includes('--write')) await writeFile(path, JSON.stringify(result) + '\n')
  else assert.deepEqual(JSON.parse(await readFile(path)), result)
}
