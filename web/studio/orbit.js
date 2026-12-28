/** Accessible orbit, with an optional two-finger zoom. */
export function orbit(canvas, refresh) {
  const $ = (id) => document.getElementById(id)
  const held = new Map()
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b))
  let type = 'action',
    solo = false,
    a = 0,
    b = 0,
    k = 1,
    last,
    anchor
  const poseKeys = [...document.querySelectorAll('[data-pose]')]
  function reset(choice = type, single = solo) {
    anchor = null
    type = choice
    solo = single
    a = 0
    b = 0
    k = 1
    for (const el of poseKeys) el.setAttribute('aria-pressed', String(type === el.dataset.pose))
    refresh()
  }
  function view(side) {
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1)
    const wide = type === 'full',
      detail = type === 'close'
    const span = solo ? (wide ? 3.15 : detail ? 0.86 : 1.81) : wide ? 3.21 : detail ? 1.18 : 2.05
    const width = solo ? (wide ? 3.14 : detail ? 1.03 : 2.18) : wide ? 5.36 : detail ? 1.5 : 3.15
    const target =
      anchor ||
      (wide
        ? solo
          ? [0, 1.27, 0.26]
          : [-0.31, 1.29, 0.17]
        : solo
          ? detail
            ? [0.03, 1.455, 0.069]
            : [-0.05, 1.278, 0.12]
          : detail
            ? side
              ? [-0.08, 1.39, -0.43]
              : [-0.11, 1.39, 0.83]
            : [-0.16, 1.283, 0.19])
    const yaw = (solo ? -0.635 : detail ? (side ? -1.14 : -2.16) : -1.49) + a
    const angle = (anchor ? 0.139 : wide ? 0.122 : detail ? 0.016 : 0.06) + b
    const fov = 32
    const d = (anchor ? Math.max(0.97, 1.56 / aspect) : Math.max(span, width / aspect)) / (0.57349 * k)
    const x = Math.cos(angle) * Math.sin(yaw),
      z = Math.cos(angle) * Math.cos(yaw)
    return {
      eye: [target[0] + x * d, Math.max(0.075, target[1] + Math.sin(angle) * d), target[2] + z * d],
      focus: target,
      fov,
    }
  }
  function shift(x, y, zoom) {
    a += x
    b = clamp(b + y, -0.2, 1.26)
    k = clamp(k * zoom, 0.55, 3.25)
    $('hint').hidden = true
    refresh()
  }
  const distance = () => {
    const [p, q] = held.values()
    return !q ? 0 : Math.hypot(p.x - q.x, p.y - q.y)
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    held.set(e.pointerId, e)
    last = distance()
  })
  canvas.addEventListener('pointermove', (e) => {
    const p = held.get(e.pointerId)
    if (!p) return
    held.set(e.pointerId, e)
    if (held.size > 1) {
      const v = distance()
      if (last > 0 && v > 1) shift(0, 0, v / last)
      last = v
    } else shift((p.x - e.x) * 0.009, (e.y - p.y) * 0.006, 1)
  })
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(event, (e) => held.delete(e.pointerId))
  window.addEventListener('blur', () => held.clear())
  const plus = () => shift(0, 0, 1.19)
  const minus = () => shift(0, 0, 1 / 1.19)
  const home = () => reset()
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) return
      e.preventDefault()
      shift(0, 0, Math.exp(-clamp(e.deltaY * (e.deltaMode ? 12 : 1), -200, 200) * 0.002))
    },
    { passive: false },
  )
  const keys = new Map(
    Object.entries({
      ArrowLeft: () => shift(0.135, 0, 1),
      ArrowRight: () => shift(-0.135, 0, 1),
      ArrowUp: () => shift(0, 0.097, 1),
      ArrowDown: () => shift(0, -0.097, 1),
      Home: home,
      '+': plus,
      '=': plus,
      '-': minus,
    }),
  )
  canvas.addEventListener('keydown', (e) => {
    if (keys.has(e.key) && !e.metaKey && !e.altKey && !e.ctrlKey) {
      keys.get(e.key)()
      e.preventDefault()
    }
  })
  for (const el of poseKeys) el.onclick = () => reset(el.dataset.pose)
  $('near').onclick = plus
  $('far').onclick = minus
  $('home').onclick = home
  function locate(p) {
    reset()
    anchor = p
    for (const el of poseKeys) el.setAttribute('aria-pressed', 'false')
  }
  return {
    view,
    reset,
    locate,
    release() {
      if (anchor) reset()
    },
  }
}
