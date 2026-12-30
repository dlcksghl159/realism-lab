// Render the two seed 49 meshes in one fixed orthographic view.
// Node 22 built-ins only. All illumination settings are artistic choices.
import { crc32, deflateSync } from 'node:zlib'
import { specimen } from './specimen.mjs'

const side = 512
const unit = a => a.map(x => x / Math.hypot(...a))
const dot = ([x, y, z], v) => x * v[0] + y * v[1] + z * v[2]
const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u]

function layer(direction, size, zoom = .8) {
  const forward = unit(direction)
  const right = unit(cross([0, 1, 0], forward))
  const down = cross(right, forward)
  const depth = new Float32Array(size * size).fill(-Infinity)
  const project = point => [
    (dot(point, right) * zoom + .5) * size - .5,
    (dot(point, down) * zoom + .5) * size - .5,
    dot(point, forward),
  ]
  function draw(m, paint) {
    const vertices = []
    for (let j = 0; j < m.position.length; j += 3) {
      vertices.push(project([m.position[j], m.position[j + 1] - .5, m.position[j + 2]]))
    }
    for (let j = 0; j < m.index.length; j += 3) {
      const a = m.index[j], b = m.index[j + 1], c = m.index[j + 2]
      const [x, y, d] = vertices[a], [u, v, e] = vertices[b], [r, s, f] = vertices[c]
      const area = (u - x) * (s - y) - (v - y) * (r - x)
      if (Math.abs(area) < 1e-10) continue
      const l = Math.max(0, Math.ceil(Math.min(x, u, r)))
      const t = Math.max(0, Math.ceil(Math.min(y, v, s)))
      const end = Math.min(size - 1, Math.max(x, u, r))
      const bottom = Math.min(size - 1, Math.max(y, v, s))
      for (let oy = t; oy <= bottom; oy++) {
        for (let ox = l; ox <= end; ox++) {
          const q = ((ox - x) * (s - y) - (oy - y) * (r - x)) / area
          const h = ((oy - y) * (u - x) - (ox - x) * (v - y)) / area
          const p = 1 - q - h
          if (Math.min(p, q, h) < 0) continue
          const i = oy * size + ox, z = p * d + q * e + h * f
          if (z <= depth[i]) continue
          depth[i] = z
          if (paint) paint(i, arr => [0, 1, 2].map(k =>
            p * arr[3 * a + k] + q * arr[3 * b + k] + h * arr[3 * c + k]))
        }
      }
    }
  }
  function visible(point) {
    const [x, y, z] = project(point)
    const left = Math.floor(x), top = Math.floor(y)
    let weight = 0
    for (let i = left; i <= left + 1; i++) {
      for (let j = top; j <= top + 1; j++) {
        if (z + 2.4 / (size * zoom) > depth[j * size + i]) {
          weight += (1 - Math.abs(x - i)) * (1 - Math.abs(y - j))
        }
      }
    }
    return weight
  }
  return { draw, visible }
}

function render(detail) {
  const model = specimen(49, detail)
  function shadow(direction, resolution) {
    const map = layer(direction, resolution)
    for (const mesh of Object.values(model)) map.draw(mesh)
    return map.visible
  }
  const sun = unit([.55, .85, .4]), eye = unit([Math.sin(.25), Math.tan(.14), Math.cos(.25)])
  const half = unit(sun.map((v, k) => v + eye[k]))
  const light = shadow(sun, 1280)
  const sky = [[-.8, .5, .3], [.35, .9, -.1], [.6, .3, .8], [.18, .4, -.94]].map(dir => shadow(dir, 416))
  const width = side * 2
  const view = layer(eye, width, .89)
  const rgb = new Float32Array(width * width * 3)
  const top = [.83, .821, .709], bottom = [.47, .535, .484]
  for (let i = 0; i < rgb.length; i++) {
    rgb[i] = (top[i % 3] + (bottom[i % 3] - top[i % 3]) * Math.floor(i / (width * 3)) / width) ** 2.2
  }
  for (const mesh of Object.values(model)) {
    const leaf = mesh === model.leaves
    view.draw(mesh, (i, sample) => {
      const color = sample(mesh.color), p = sample(mesh.position)
      let n = unit(sample(mesh.normal))
      if (leaf && dot(n, eye) < 0) n = n.map(x => -x)
      p[1] -= .5
      const at = p.map((x, k) => x + .0014 * n[k])
      const sunlit = light(at)
      const ambient = (.4 + .63 * sky.reduce((v, f) => v + f(at), 0) / 4) * (.83 + .17 * n[1])
      const direct = 1.52 * Math.max(0, dot(n, sun)) * sunlit
      const through = leaf ? (.11 + .67 * Math.max(0, -dot(n, sun))) * sunlit : 0
      const sheen = Math.max(0, dot(n, half)) ** 48 * sunlit * (mesh === model.wood ? .056 : .37)
      const rim = (1 - Math.abs(dot(n, eye))) ** 3 * ambient * .053
      for (let k = 0; k < 3; k++) {
        const matte = ambient * [.74, .82, .92][k] + direct * [1, .863, .675][k] + through * [1.45, 1, .33][k]
        rgb[3 * i + k] = 1.1 * (color[k] * matte + sheen * [1, .84, .63][k] + rim * [.72, .9, 1][k])
      }
    })
  }
  const small = Buffer.alloc(3 * side * side)
  for (let i = 0; i < small.length; i++) {
    const k = 2 * i - i % 3 + 6 * side * Math.floor(i / (3 * side))
    const l = k + width * 3
    const sum = rgb[k] + rgb[k + 3] + rgb[l] + rgb[l + 3]
    small[i] = Math.round(255 * Math.min(1, (sum / 4) ** (1 / 2.2)))
  }
  return small
}

function chunk(type, data) {
  const block = Buffer.alloc(12 + data.length)
  block.writeUInt32BE(data.length)
  block.write(type, 4)
  data.copy(block, 8)
  block.writeUInt32BE(crc32(block.subarray(4, -4)), block.length - 4)
  return block
}

export function preview() {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(2 * side)
  header.writeUInt32BE(side, 4)
  header[8] = 8
  header[9] = 2
  const panels = [render(1), render(0)]
  const stride = 6 * side + 1
  const raw = Buffer.alloc(stride * side)
  for (let y = 0; y < side; y++) {
    const j = y * stride
    for (let k = 0; k < panels.length; k++) {
      panels[k].copy(raw, j + 1 + k * 3 * side, y * 3 * side, (y + 1) * 3 * side)
    }
    raw[j] = 1
    for (let i = j + stride - 1; i > j + 3; i--) raw[i] -= raw[i - 3]
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}
