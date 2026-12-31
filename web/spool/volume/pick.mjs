import { Box3, Matrix4, Ray, Vector3 } from 'three'

// Keep the draw triangles, including lips, bore, thread and folded hem.
// Each three-millimetre cell owns triangles by first corner. Its actual box
// grows to include the other corners, even on the broad face of the label.
function index(geometry) {
  const positions = geometry.attributes.position
  const corners = geometry.index.array
  const a = new Vector3()
  const b = new Vector3()
  const c = new Vector3()
  const p = new Vector3()
  const bins = new Map()
  for (let k = 0; k < corners.length; k += 3) {
    a.fromBufferAttribute(positions, corners[k])
    const id = Math.floor(a.x / 3) + 16 * Math.floor(a.y / 3) + 256 * Math.floor(a.z / 3)
    let bin = bins.get(id)
    if (!bin) {
      bin = { box: new Box3(), faces: [] }
      bins.set(id, bin)
    }
    b.fromBufferAttribute(positions, corners[k + 1])
    c.fromBufferAttribute(positions, corners[k + 2])
    bin.box.expandByPoint(a).expandByPoint(b).expandByPoint(c)
    bin.faces.push(k)
  }
  const cells = Array.from(bins.values())
  for (const cell of cells) {
    cell.box.expandByScalar(1e-6)
    cell.faces = Uint32Array.from(cell.faces)
  }

  return (ray, hit, distance) => {
    for (const { box, faces } of cells) {
      if (!ray.intersectsBox(box)) continue
      for (const k of faces) {
        a.fromBufferAttribute(positions, corners[k])
        b.fromBufferAttribute(positions, corners[k + 1])
        c.fromBufferAttribute(positions, corners[k + 2])
        if (ray.intersectTriangle(a, b, c, false, p)) {
          const d = p.distanceToSquared(ray.origin)
          if (d < distance) {
            distance = d
            hit.copy(p)
          }
        }
      }
    }
    return distance
  }
}

export function probe(group, body, ribbon) {
  const main = index(body.geometry)
  const knot = index(ribbon.geometry)
  const local = new Ray()
  const point = new Vector3()
  const toLocal = new Matrix4()

  return ray => {
    toLocal.copy(group.matrixWorld).invert()
    local.copy(ray).applyMatrix4(toLocal)
    let distance = main(local, point, Infinity)
    if (ribbon.visible) distance = knot(local, point, distance)
    if (distance === Infinity) return null
    const { x, y, z } = point.applyMatrix4(group.matrixWorld)
    return { x, y, z }
  }
}
