/** CPU surface probes. One center ray per output cell, plus the precise marker ray. */
import * as T from 'three'
import assert from 'node:assert/strict'

const ray = new T.Raycaster()
const slate = 0x2c3a40
const world = ([x, y, z]) => new T.Vector3(x, z, -y).divideScalar(1000)
const surface = hit => hit ? hit.object.parent.name + '/' + hit.object.material.name : 'empty'

function color(hit) {
  if (!hit) return slate
  const rgb = new T.Color(0, 0, 0)
  const attr = hit.object.geometry.attributes.color
  for (const [name, weight] of [['a', 'x'], ['b', 'y'], ['c', 'z']]) {
    const vertex = new T.Color().fromBufferAttribute(attr, hit.face[name])
    rgb.add(vertex.multiplyScalar(hit.barycoord[weight]))
  }
  return rgb.getHex(T.SRGBColorSpace)
}

export function probes(scene, sample) {
  const rows = [['deg', 'face', 'i', 'axis', 'tip', 'marker', 'cell', 'hitTri', 'feltTri', 'noseTri',
    'hitAhead', 'feltAhead', 'noseAhead', 'nosePixels', 'cellTri', 'cellRange']]
  const pixels = []
  for (const [deg, face] of [[0, 1], [84, 1], [84, -1]]) {
    const a = deg * Math.PI / 180
    const lens = new T.PerspectiveCamera(360 / Math.PI * Math.atan(64 / 380), 1, .001, .8)
    lens.position.set(.38 * Math.sin(a), .047, .38 * Math.cos(a))
    lens.lookAt(0, .047, 0)
    lens.updateMatrixWorld(true)
    scene.rotation.y = face > 0 ? 0 : Math.PI
    function hitsAt(x, y) {
      ray.setFromCamera(new T.Vector2(x / 24 - 1, 1 - y / 24), lens)
      return ray.intersectObject(scene, true)
    }
    for (let i = 0; i < 24; ++i) {
      const row = sample(i)
      const base = world(row.head)
      const wanted = base.clone().add(new T.Vector3(.02504, 0, 0)).project(lens)
      const tip = world(row.tip)
      const u = base.project(lens).x
      const p = tip.clone().project(lens)
      const x = (1 + p.x) * 24, y = (1 - p.y) * 24
      const hits = hitsAt(x, y)
      const cell = hitsAt(Math.floor(x) + .5, Math.floor(y) + .5)[0]
      const felt = hits.find(h => surface(h) === 'Head/Felt')
      const nose = hits.find(h => surface(h) === 'Head/Cherry')
      const ahead = h => (tip.distanceTo(lens.position) - h.distance) * 1000
      assert(felt && nose && cell)
      let count = '.'
      if (i === 3) {
        count = 0
        for (let v = .5; v < 48; v++) for (let u = .5; u < 48; u++) {
          const hit = hitsAt(u, v)[0]
          if (surface(hit) === 'Head/Cherry') count++
          const c = color(hit)
          pixels.push(c >>> 16, (c >>> 8) & 255, c & 255)
        }
      }
      rows.push([deg, face, i, (wanted.x-u)*24, (p.x-u)*24, surface(hits[0]), surface(cell),
        hits[0].faceIndex, felt.faceIndex, nose.faceIndex, ahead(hits[0]), ahead(felt), ahead(nose),
        count, cell.faceIndex, cell.distance * 1000])
    }
  }
  scene.rotation.y = 0
  return { rows, rgb: Buffer.from(pixels) }
}
