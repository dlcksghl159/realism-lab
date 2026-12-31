// Millimetres. A row can run around a turned part or across a piece of fabric.
// Adjacent rows share normals, separate surfaces can keep a crisp cut edge.
import {
  BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Matrix4,
  TubeGeometry, Vector3
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const turn = 2 * Math.PI

export function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export const finish = {
  wood: 0, side: 1, top: 2, paper: 3, ribbon: 4, silk: 5, brass: 6, steel: 7,
  enamel: 8, cloth: 9, felt: 10, cord: 11, ink: 12, pearl: 13
}

export function form() {
  const positions = []
  const normals = []
  const data = []
  const colors = []
  const indices = []
  const tint = new Color()
  const frame = new Matrix4()
  const p = new Vector3()
  const n = new Vector3()
  const du = new Vector3()
  const dv = new Vector3()

  function at(x = 0, y = 0, z = 0, yaw = 0, roll = 0) {
    frame.makeRotationY(yaw)
    if (roll) frame.multiply(new Matrix4().makeRotationZ(roll))
    frame.setPosition(x, y, z)
  }
  function emit(x, y, z, nx, ny, nz, kind, ao = 1, phase = 0) {
    p.set(x, y, z).applyMatrix4(frame)
    n.set(nx, ny, nz).transformDirection(frame)
    positions.push(p.x, p.y, p.z)
    normals.push(n.x, n.y, n.z)
    colors.push(tint.r * ao, tint.g * ao, tint.b * ao, kind)
    data.push(x, y, z, phase)
  }

  // A patch with U running around the object and V climbing its side.
  // get(i, j) supplies xyz and optionally ambient exposure and yarn coordinate.
  function grid(count, rows, loop, hex, kind, get, flip = false) {
    tint.setHex(hex)
    const start = positions.length / 3
    const samples = new Array(count * rows)
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < count; i++) samples[j * count + i] = get(i, j)
    }
    const point = (i, j) => samples[j * count + i]
    const diff = (out, b, a) => out.set(b[0]-a[0], b[1]-a[1], b[2]-a[2])
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < count; i++) {
        const low = i ? i - 1 : loop ? count - 1 : 0
        const high = i + 1 < count ? i + 1 : loop ? 0 : count - 1
        diff(du, point(high, j), point(low, j))
        diff(dv, point(i, Math.min(rows - 1, j + 1)), point(i, Math.max(0, j - 1)))
        n.crossVectors(dv, du)
        if (flip) n.negate()
        const [x, y, z, ao, phase] = point(i, j)
        emit(x, y, z, n.x, n.y, n.z, kind, ao, phase)
        if (j && high !== i) {
          const a = start + (j - 1) * count + i
          const b = start + (j - 1) * count + high
          if (flip) indices.push(a, b + count, a + count, a, b, b + count)
          else indices.push(a, a + count, b + count, a, b + count, b)
        }
      }
    }
  }

  function lathe(profile, hex, kind, steps = 48, center = [0, 0, 0]) {
    grid(steps, profile.length, true, hex, kind, (i, j) => {
      const [r, y, ao, phase] = profile[j]
      const a = turn * i / steps
      return [center[0] + r * Math.cos(a), center[1] + y,
        center[2] + r * Math.sin(a), ao, phase]
    })
  }

  function bead(center, radii, hex, kind = finish.enamel, steps = 20) {
    const rows = Math.max(6, Math.ceil(steps * .54))
    grid(steps, rows + 1, true, hex, kind, (i, j) => {
      const t = turn * i / steps
      const a = Math.PI * (j / rows - .5)
      const scale = Math.max(.0001, Math.cos(a))
      return [
        center[0] + radii[0] * scale * Math.cos(t),
        center[1] + radii[1] * Math.sin(a),
        center[2] + radii[2] * scale * Math.sin(t), .83 + .17 * Math.sin(a)
      ]
    })
  }

  function add(geometry, hex, kind, offset = [0, 0, 0]) {
    tint.setHex(hex)
    const first = positions.length / 3
    const { position, normal } = geometry.attributes
    for (let i = 0; i < position.count; i++) {
      emit(position.getX(i) + offset[0], position.getY(i) + offset[1], position.getZ(i) + offset[2],
        normal.getX(i), normal.getY(i), normal.getZ(i), kind)
    }
    if (geometry.index) {
      for (const k of geometry.index.array) indices.push(first + k)
    } else {
      for (let i = 0; i < position.count; i++) indices.push(first + i)
    }
    geometry.dispose()
  }

  function block(center, size, radius, hex, kind) {
    add(new RoundedBoxGeometry(...size, 1, radius), hex, kind, center)
  }
  function rod(a, b, radius, hex, kind, sides = 6, tip = radius) {
    const axis = new Vector3().fromArray(b).sub(new Vector3().fromArray(a)).normalize()
    const lateral = Math.abs(axis.y) < .97 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0)
    lateral.cross(axis).normalize()
    const up = new Vector3().crossVectors(axis, lateral)
    grid(sides, 2, true, hex, kind, (i, j) => {
      const c = j ? b : a
      const angle = turn * i / sides
      const r = j ? tip : radius
      const lx = r * Math.cos(angle)
      const ly = -r * Math.sin(angle)
      return [c[0] + lateral.x * lx + up.x * ly, c[1] + lateral.y * lx + up.y * ly,
        c[2] + lateral.z * lx + up.z * ly]
    })
  }
  function line(points, radius, hex, kind = finish.cord, closed = false, steps = 0, sides = 7) {
    const path = new CatmullRomCurve3(points.map(a => new Vector3(...a)), closed)
    add(new TubeGeometry(path, steps || Math.max(3, points.length * 3), radius, sides, closed), hex, kind)
  }
  // Twist the round section in a transported frame. The groove between each
  // of the three plies remains visible when the cord bends through an eyelet.
  function braid(points, radius, hex) {
    const path = new CatmullRomCurve3(points.map(a => new Vector3(...a)))
    const steps = Math.ceil(path.getLength() * 4.5)
    const centers = path.getSpacedPoints(steps)
    const { normals, binormals } = path.computeFrenetFrames(steps, false)
    grid(12, steps + 1, true, hex, finish.cord, (i, j) => {
      const angle = turn * i / 12
      const twist = (.5 + .5 * Math.sin(3 * angle - j * .94)) ** 3
      const r = radius * (1.016 - .151 * twist)
      p.copy(centers[j]).addScaledVector(normals[j], r * Math.cos(angle))
        .addScaledVector(binormals[j], r * Math.sin(angle))
      return [p.x, p.y, p.z, 1.06 - .42 * twist]
    }, true)
  }

  function build() {
    const geometry = new BufferGeometry()
    geometry.setIndex(indices)
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
    geometry.setAttribute('detail', new Float32BufferAttribute(data, 4))
    geometry.setAttribute('swatch', new Float32BufferAttribute(colors, 4))
    geometry.computeBoundingSphere()
    return geometry
  }
  return { at, grid, lathe, bead, block, rod, line, braid, build }
}
