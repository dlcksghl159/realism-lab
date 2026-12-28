/** Separate the cargo and the opaque guide artwork on a CSS pixel grid. */
import './wayfinding.js'
import { Matrix4, Vector3 } from 'three'
import { maskFor } from '../court/project-layer.mjs'
import { maskGap } from '../../skills/realism-lab/scripts/mask-gap.mjs'

function artwork([plate, box]) {
  const guide = document.querySelector('#guide')
  const label = guide.querySelector('.plate'),
    pointer = guide.querySelector('.bearing')
  const { a, b } = new DOMMatrix(getComputedStyle(pointer).transform)
  const w = pointer.offsetWidth,
    h = pointer.offsetHeight,
    r = parseFloat(getComputedStyle(label).borderTopLeftRadius)
  const x = (box[0] + box[2]) / 2,
    y = (box[1] + box[3]) / 2
  function mark(u, v) {
    const X = Math.max(0, plate[0] + r - u, u - plate[2] + r),
      Y = Math.max(0, plate[1] + r - v, v - plate[3] + r)
    const hit = X * X + Y * Y <= r * r
    const dx = Math.abs(((u - x) * a + (v - y) * b) / w)
    const dy = (-(u - x) * b + (v - y) * a) / h + 0.5
    // Two triangles joined at half width. The notch reaches 26% of height.
    const arrow = dx <= 0.5 && dy >= 0.26 * (1 - 2 * dx) && dy <= 1 - 2 * dx
    const bounds = u >= box[0] && u < box[2] && v >= box[1] && v < box[3]
    return +hit + 2 * +arrow + 4 * +bounds
  }
  return { mark, guide }
}

let cargo
function object({ camera, parts }) {
  const o = parts.cargo
  if (!o.visible) return null
  const identity = new Matrix4()
  if (
    !o.children.length ||
    o.children.some((a) => !a.visible || !a.isMesh || !a.geometry.index || !a.matrix.equals(identity))
  )
    throw Error('Expect fixed cargo parts')
  if (!cargo) {
    const points = [],
      triangles = []
    for (const part of o.children) {
      const base = points.length / 3
      for (const j of part.geometry.index.array) triangles.push(j + base)
      for (const v of part.geometry.attributes.position.array) points.push(v)
    }
    cargo = {
      model: { points, triangles },
      min: new Vector3(Infinity, Infinity, Infinity),
      max: new Vector3(-Infinity, -Infinity, -Infinity),
    }
    for (let j = 0; j < points.length; j += 3) {
      const p = new Vector3().fromArray(points, j)
      cargo.min.min(p)
      cargo.max.max(p)
    }
  }
  const vp = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  const m = vp.multiply(o.matrixWorld)
  const { min, max, model } = cargo
  let l = innerWidth,
    t = innerHeight,
    r = 0,
    b = 0
  for (let k = 0; k < 8; k++) {
    const v = new Vector3(
      k & 1 ? max.x : min.x,
      k & 2 ? max.y : min.y,
      k & 4 ? max.z : min.z,
    ).applyMatrix4(m)
    if (Math.abs(v.z) >= 1) throw Error('Parcel reaches a clipping plane')
    const x = (1 + v.x) * innerWidth * 0.5,
      y = (1 - v.y) * innerHeight * 0.5
    l = Math.min(l, x)
    r = Math.max(r, x)
    t = Math.min(t, y)
    b = Math.max(b, y)
  }
  return { m, model, bbox: [l, t, r, b] }
}

function area(boxes, margin = 2) {
  const x = Math.max(0, Math.floor(Math.min(...boxes.map((b) => b[0]))) - margin)
  const y = Math.max(0, Math.floor(Math.min(...boxes.map((b) => b[1]))) - margin)
  const w = Math.min(innerWidth, Math.ceil(Math.max(...boxes.map((b) => b[2]))) + margin) - x
  const h = Math.min(innerHeight, Math.ceil(Math.max(...boxes.map((b) => b[3]))) + margin) - y
  return { x, y, width: w, height: h }
}
const candidates = []
function read(shape, guide, key) {
  if (!shape || !guide) return null
  const { mark } = artwork(guide)
  const { x, y, width: w, height: h } = area([shape.bbox, ...guide], 10)
  const model = maskFor(shape.model, shape.m, w, h, x + 0.5, y + 0.5, innerWidth, innerHeight)
  const plate = new Uint8Array(w * h),
    both = new Uint8Array(w * h)
  let arrow = 0,
    box = 0
  const detail =
    key[0] === 1248 &&
    key[1] === 'jump' &&
    key[2] === 'normal' &&
    [130, 131].includes(key[3]) &&
    key[4] === 'before'
  // For two illustrated frames keep a few extra rows for the magnifier.
  const clip = area(guide, detail ? 10 : 2)
  const cells = []
  for (let v = clip.y; v < clip.y + clip.height; v++) {
    for (let u = clip.x; u < clip.x + clip.width; u++) {
      const flags = mark(u + 0.5, v + 0.5)
      const i = (v - y) * w + u - x
      plate[i] = flags & 1
      both[i] = flags & 3
      if (model[i]) {
        cells.push((v - clip.y) * clip.width + u - clip.x)
        arrow += Number(!!(flags & 2))
        box += Number(!!(flags & 4))
      }
    }
  }
  if (cells.length)
    candidates.push({
      key,
      cells,
      box: clip,
      mark: guide,
      html: document.querySelector('#guide').outerHTML,
    })
  const a = maskGap(w, h, model, plate)
  const b = maskGap(w, h, model, both)
  const px = (d) => (d === null ? null : +d.toFixed(3))
  return [a.countA, a.overlap, arrow, box, b.overlap, px(a.gap), px(b.gap)]
}

const probes = []
window.arrow = async (opts) => {
  const rows = []
  let shape
  const before = probes.length
  const actual = await window.measure(opts, (stage, f, side, mark) => {
    if (side === 'before') {
      shape = object(stage)
      rows.push([f])
    }
    const d = read(shape, mark, [innerWidth, opts.path, opts.look, f, side])
    rows.at(-1).push(d)
    if (
      mark &&
      opts.path === 'jump' &&
      opts.look === 'normal' &&
      ((f % 47 === 0 && probes.length - before < 10) || (innerWidth === 1248 && f >= 125 && f <= 135))
    ) {
      const { guide } = artwork(mark),
        box = area(mark, 5)
      probes.push({ f, side, html: guide.outerHTML, box, mark })
    }
  })
  return { rows, actual, checks: probes.length - before }
}
window.proofRows = () => probes.map(({ f, side, box }) => ({ f, side, box }))
window.proofArrow = (i) => {
  const { html, box, mark } = probes[i]
  const last = document.getElementById('guide')
  last.outerHTML = html
  const { mark: sample, guide } = artwork(mark)
  if (guide.parentElement?.hidden) throw Error('Hidden')
  const values = []
  for (let y = box.y; y < box.y + box.height; y++) {
    for (let x = box.x; x < box.x + box.width; x++) values.push(sample(x + 0.5, y + 0.5) & 3)
  }
  return values
}
window.proofDiff = async (url, values) => {
  const image = new Image()
  image.src = url
  await image.decode()
  const c = document.createElement('canvas')
  c.width = image.naturalWidth
  c.height = image.naturalHeight
  if (c.width * c.height !== values.length) throw Error('Mismatched clip')
  const ctx = c.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const pixels = ctx.getImageData(0, 0, c.width, c.height).data
  return [1, 2].map((bit, ch) => {
    let only = 0,
      extra = 0,
      shared = 0
    for (let i = 0; i < values.length; i++) {
      const a = !!(values[i] & bit),
        b = pixels[4 * i + ch] >= 128
      if (a && b) shared++
      else if (a) only++
      else if (b) extra++
    }
    return [only, extra, shared]
  })
}
window.candidates = () => candidates.map(({ key, box }) => ({ key, box }))
window.showGuide = (i) => {
  const { html, mark } = candidates[i]
  document.querySelector('#guide').outerHTML = html
  for (const [j, path] of ['.plate', '.bearing'].entries()) {
    const r = document.querySelector('#guide ' + path).getBoundingClientRect()
    const diff = [r.left, r.top, r.right, r.bottom].map((x, k) => Math.abs(x - mark[j][k]))
    if (Math.max(...diff) > 0.01) throw Error('Recreated artwork moved')
  }
}
window.overlap = async (i, url) => {
  const { box, cells, mark, key } = candidates[i]
  const image = new Image()
  image.src = url
  await image.decode()
  const c = document.createElement('canvas')
  c.width = image.naturalWidth
  c.height = image.naturalHeight
  if (c.width !== box.width || c.height !== box.height) throw Error('Expected one pixel per CSS pixel')
  const ctx = c.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const values = ctx.getImageData(0, 0, c.width, c.height).data
  if (
    key[0] === 1248 &&
    key[1] === 'jump' &&
    key[2] === 'normal' &&
    [130, 131].includes(key[3]) &&
    key[4] === 'before'
  ) {
    const [, b] = mark
    const x = Math.floor((b[0] + b[2]) / 2) - 16,
      y = Math.floor((b[1] + b[3]) / 2) - 12
    const cargo = new Set(cells)
    const pixels = []
    for (let r = 0; r < 24; r++)
      for (let col = 0; col < 32; col++) {
        const u = x + col - box.x,
          v = y + r - box.y
        if (u < 0 || v < 0 || u >= box.width || v >= box.height) throw Error('Loupe overflow')
        const j = v * box.width + u
        pixels.push(values[j * 4 + 1] + 256 * Number(cargo.has(j)))
      }
    ;(window.loupe ??= {})[key[3]] = { x, y, pixels }
  }
  return [32, 128, 224].map((threshold) => {
    let plate = 0,
      arrow = 0,
      either = 0
    for (const j of cells) {
      const a = values[j * 4] >= threshold,
        b = values[j * 4 + 1] >= threshold
      plate += a
      arrow += b
      either += a || b
    }
    return [plate, arrow, either]
  })
}
