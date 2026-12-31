import { createRoom as flat } from '../flat/room.mjs'
import { createRoom as volume } from '../volume/room.mjs'
import { aim, locate, turn, radius } from './carry.mjs'

// One visible canvas. Keep a prepared room for each camera so a comparison
// needs no second mesh build, wood-grain pass or shader compile.
export function makeScene(stage, onLoss, onRestore) {
  const byId = id => document.getElementById(id)
  const overlay = byId('overlay')
  const rooms = new Map()
  let view, active, rect, width, height, fx, fy, px, previous
  let unavailable = false
  function prepare(id) {
    if (rooms.has(id)) return rooms.get(id)
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.id = 'board'
    if (id === '3d') {
      if (unavailable) return null
      // Preflight on the actual canvas. Avoid the WebGLRenderer error path
      // on browsers which expose the interface but cannot allocate a context.
      const gl = canvas.getContext('webgl2', {
        alpha: false, antialias: true, preserveDrawingBuffer: true,
      })
      if (!gl || gl.isContextLost()) return null
      canvas.addEventListener('webglcontextlost', event => {
        event.preventDefault()
        unavailable = true
        onLoss()
      })
      canvas.addEventListener('webglcontextrestored', () => {
        unavailable = false
        onRestore()
      })
    }
    const room = (id === '3d' ? volume : flat)(canvas)
    rooms.set(id, { canvas, room })
    return rooms.get(id)
  }
  function open(id) {
    if (id === '3d') {
      try {
        if (unavailable || !prepare(id)) {
          id = '2d'
          unavailable = true
        }
      } catch {
        id = '2d'
        unavailable = true
      }
    }
    if (id === view) return view
    active?.canvas.remove()
    active = prepare(id)
    stage.prepend(active.canvas)
    view = id
    width = previous = null
    return id
  }
  function size() {
    const box = stage.getBoundingClientRect()
    const ratio = Math.min(2.25, window.devicePixelRatio || 1, 1920 / Math.max(1, box.width))
    const w = Math.max(1, Math.round(box.width * ratio))
    const h = Math.max(1, Math.round(box.height * ratio))
    const changed = width !== w || height !== h || rect?.width !== box.width || rect?.height !== box.height
    rect = box
    if (!changed) return false
    width = w
    height = h
    fx = rect.width / w
    fy = rect.height / h
    px = view === '2d' ? Math.min(w / 160, h / 100) : Math.min(w / 166, h / 112)
    overlay.setAttribute('viewBox', '0 0 ' + rect.width + ' ' + rect.height)
    previous = null
    return true
  }
  function draw(pose, { contact, cast }) {
    const { x, z, h, yaw } = pose
    const next = [x, z, h, yaw, contact, cast]
    if (previous && next.every((x, i) => x === previous[i])) return
    active.room.draw({ width, height, x, z, h, yaw, contact, cast })
    previous = next
  }
  const toScreen = ({ u, v }) => ({ u: (width / 2 + u * px) * fx, v: (height / 2 + v * px) * fy })
  const fromScreen = ({ u, v }) => ({ u: (u / fx - width / 2) / px, v: (v / fy - height / 2) / px })
  function project(x, y, z) {
    if (view === '2d') return toScreen({ u: x, v: z })
    const p = active.room.project(x, y, z)
    return { u: p.u * fx, v: p.v * fy }
  }
  function pick(point, pose) {
    if (point.u < 0 || point.u >= rect.width || point.v < 0 || point.v >= rect.height) return null
    if (view === '3d') return active.room.pick(point.u / fx, point.v / fy)
    // For the painted view, the entire disk moves with the marked layer.
    // The hole is a painted recess. Reading its center is intentional.
    const { u: x, v: z } = fromScreen(point)
    return Math.hypot(x - pose.x, z - pose.z) <= 12 ? { x, y: 26, z } : null
  }
  function local(event) {
    const box = stage.getBoundingClientRect()
    return { u: event.clientX - box.left, v: event.clientY - box.top }
  }
  function projectedRing(center, r, point) {
    let d = ''
    for (let n = 0; n < 64; n++) {
      const a = n * Math.PI / 32
      const p = point(center.x + r * Math.cos(a), center.z + r * Math.sin(a))
      d += (n ? 'L' : 'M') + xy(p)
    }
    return d + 'Z'
  }
  function destination(carry, options) {
    const yaw = carry.source.yaw + options.angle * turn
    return (x, z) => aim(project, carry, options.mode, { x, z, yaw, h: 0 })
  }
  const xy = p => p.u.toFixed(3) + ' ' + p.v.toFixed(3)
  function move(id, p) {
    byId(id).setAttribute('transform', 'translate(' + xy(p) + ')')
  }
  const floor = (x, z) => project(x, 0, z)
  function marks(carry, motion, options, cursor) {
    // These are on a separate layer. Changing the grip and hiding the guides
    // never changes either shadow or the room being compared.
    const show = carry && options.guides
    const dragging = carry?.kind === 'drag' || carry?.kind === 'keys'
    const ready = show && motion.fits
    overlay.classList.toggle('ready', Boolean(ready))
    overlay.classList.toggle('limit', Boolean(show && motion.pose.limited))
    const display = (id, value) => { byId(id).style.display = value ? 'inline' : 'none' }
    display('aim', show)
    display('check', ready)
    display('needle', show || cursor)
    display('pin', show)
    display('tether', show && motion.pose.gap > 1.5)
    display('landing', show && dragging)
    display('stem', show && dragging && !ready && view === '3d')
    if (!show) {
      if (cursor) move('needle', cursor)
      return
    }
    const { target, pointer } = carry
    const { pose, seat } = motion
    const goal = { x: target, z: 0 }
    const point = destination(carry, options)
    byId('ring').setAttribute('d', projectedRing(goal, dragging ? radius : 22, dragging ? point : floor))
    if (dragging) {
      byId('foot').setAttribute('d', projectedRing(seat, 12, floor))
      byId('stemline').setAttribute('d', 'M' + xy(point(target, 0)) + 'L' + xy(floor(target, 0)))
    }
    if (ready) {
      const at = floor(target, 22)
      move('check', { u: at.u, v: at.v + 10 })
    }
    move('needle', pointer)
    move('pin', pose.actual)
    byId('thread').setAttribute('d', 'M' + xy(pose.actual) + 'L' + xy(pointer))
  }
  return {
    open, size, draw, local, pick, project, marks, toScreen, fromScreen, destination,
    get unavailable() { return unavailable },
    get scale() { return px * fx },
    get dimensions() { return [rect.width, rect.height] },
    get pixels() { return [width, height] },
    get view() { return view },
    capAt(pose) { return locate(project, { x: 0, y: 26, z: 0 }, pose) },
  }
}
