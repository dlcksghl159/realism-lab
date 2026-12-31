// A small woodturner's kit. Build the tools in the room from profiles, wire
// paths and chamfered blocks, then draw them as one piece of scenery.
import {
  BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Matrix4,
  Quaternion, TubeGeometry, Vector3
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const brass = 1, cotton = 2, linen = 3, enamel = 4, ivory = 5, lit = 6, steel = 7
const turn = Math.PI * 2
const up = new Vector3(0, 1, 0)

export function lathe() {
  const positions = []
  const normals = []
  const wood = []
  const paint = []
  const indices = []
  const tint = new Color()
  const p = new Vector3()
  const n = new Vector3()
  const rotation = new Quaternion()
  const local = new Matrix4()

  function vertex(x, y, z, nx, ny, nz, kind, value = 1) {
    wood.push(x, y, z)
    p.set(x, y, z).applyMatrix4(local)
    n.set(nx, ny, nz).transformDirection(local)
    positions.push(p.x, p.y, p.z)
    normals.push(n.x, n.y, n.z)
    paint.push(tint.r * value, tint.g * value, tint.b * value, kind)
  }

  function form(at, rings, hex, kind = 0, segments = 32, axis = up) {
    rotation.setFromUnitVectors(up, axis)
    local.makeRotationFromQuaternion(rotation).setPosition(...at)
    tint.setHex(hex)
    for (let k = 0; k < rings.length; k++) {
      const [r, height, value = 1] = rings[k]
      const [prevR, prevY] = rings[Math.max(0, k - 1)]
      const [nextR, nextY] = rings[Math.min(rings.length - 1, k + 1)]
      const dy = nextY - prevY
      const dr = nextR - prevR
      const first = positions.length / 3
      for (let i = 0; i < segments; i++) {
        const x = Math.cos(turn * i / segments)
        const z = Math.sin(turn * i / segments)
        vertex(x * r, height, z * r, x * dy, -dr, z * dy, kind, value)
        if (k > 0) {
          const a = first + i
          const b = first + (i + 1) % segments
          indices.push(a - segments, a, b, a - segments, b, b - segments)
        }
      }
    }
  }

  function bead(center, radii, hex, kind = enamel, segments = 16) {
    const shape = []
    const steps = Math.max(5, Math.ceil(segments / 2))
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      shape.push([.001 + Math.sin(u * Math.PI) * radii[0],
        -Math.cos(u * Math.PI) * radii[1], .56 + u * .57])
    }
    form(center, shape, hex, kind, segments)
  }

  function merge(geometry, hex, kind) {
    const first = positions.length / 3
    tint.setHex(hex)
    const { position, normal } = geometry.attributes
    for (let i = 0; i < position.count; i++) {
      vertex(position.getX(i), position.getY(i), position.getZ(i),
        normal.getX(i), normal.getY(i), normal.getZ(i), kind)
    }
    if (geometry.index) {
      for (const id of geometry.index.array) indices.push(first + id)
    } else {
      for (let i = 0; i < position.count; i++) indices.push(first + i)
    }
    geometry.dispose()
  }

  function block(at, size, hex, bevel = 1.15, kind = 0, angle = 0) {
    local.makeRotationY(angle).setPosition(...at)
    merge(new RoundedBoxGeometry(...size, 1, bevel), hex, kind)
  }

  function wire(points, width, hex, kind = brass, closed = false, steps = 0) {
    local.identity()
    const line = new CatmullRomCurve3(points.map(v => new Vector3(...v)), closed)
    const detail = kind === cotton && width > .5 ? 5 : 7
    merge(new TubeGeometry(line, steps || Math.max(6, points.length * 3), width, detail, closed), hex, kind)
  }

  function rod(start, end, width, hex, kind = brass) {
    const axis = new Vector3(...end).sub(new Vector3(...start))
    const length = axis.length()
    form(start, [[width, 0], [width, length]], hex, kind, 10, axis.normalize())
  }

  function facet(first, second, third, hex) {
    const a = new Vector3(...first)
    const b = new Vector3(...second)
    const c = new Vector3(...third)
    const up = new Vector3().crossVectors(b.sub(a), c.sub(a)).normalize()
    const corners = up.y > 0 ? [first, second, third] : [first, third, second]
    if (up.y < 0) up.negate()
    local.identity()
    tint.setHex(hex)
    for (const point of corners) {
      indices.push(positions.length / 3)
      vertex(...point, up.x, up.y, up.z, steel)
    }
  }

  function build() {
    const result = new BufferGeometry()
    result.setIndex(indices)
    result.setAttribute('position', new Float32BufferAttribute(positions, 3))
    result.setAttribute('normal', new Float32BufferAttribute(normals, 3))
    result.setAttribute('stock', new Float32BufferAttribute(wood, 3))
    result.setAttribute('pigment', new Float32BufferAttribute(paint, 4))
    positions.length = normals.length = wood.length = paint.length = indices.length = 0
    return result
  }

  return { form, bead, block, wire, rod, facet, build }
}
