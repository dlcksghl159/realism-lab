/** Repose the same vertex buffers as the railway game, in millimetres. */
import { Vector3, Matrix4, Color } from 'three'
import { optics } from '../line/optics.js'
import { locomotive } from '../line/pose.mjs'
import { home } from '../line/rail.mjs'

const lenses = {
  full: { at: [0, 21.65, 0], az: -0.728, el: 0.338, width: 123, height: 76.4 },
  rod: { at: [0, 11.2, 12.7], az: -0.043, el: 0.142, width: 85, height: 34 },
  piston: { at: [-26.6, 10.2, -14.72], az: Math.PI - 0.064, el: 0.122, width: 30, height: 15.2 },
  pin: { at: [22.37, 10.5, 12.4], az: 0.128, el: 0.151, width: 28, height: 19 },
}
const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
export async function stage({ canvas, readings, light, onLoss }) {
  const base = '../line/gear/'
  const lab = optics(canvas, {
    fine: !light,
    map: light ? 1024 : 2048,
    samples: light ? 2 : 4,
    keep: true,
  })
  const { scene, shop, camera, renderer } = lab
  renderer.setClearColor(new Color(0.08, 0.092, 0.073))
  const [part, mount] = await Promise.all([
    shop.load(light ? 'engine-s' : 'engine', base),
    shop.load('plinth', './'),
    shop.footprint(base),
  ])
  const engine = shop.figure(part)
  const { skin, bones, rests } = engine.userData
  const { index, matrix, ends } = readings
  if (index.names.some((k, i) => bones[k] !== i)) throw Error('Rig mismatch')
  const pivots = rests.map((p) => new Matrix4().makeTranslation(-p[0], -p[1], -p[2]))
  const standing = { x: 0, z: 0, angle: 0 }
  scene.add(engine, shop.figure(mount, 0, true))
  shop.ground({ motor: standing, cars: {} })
  shop.common.sun.value.set(-0.72, 1.15, -0.45).normalize()
  lab.print.exposure.value = 1.02
  let timer,
    lost = false
  let settings, dims
  function stop() {
    clearTimeout(timer)
  }
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      stop()
      lost = true
      onLoss()
    },
    { once: true },
  )
  function pose(id, i) {
    if (!id) {
      locomotive(engine, { ...standing, station: home - index.times[i] * Math.PI * 21 })
      return
    }
    for (const [j, item] of skin.entries()) {
      const v = matrix(id, i, j, item.elements)
      for (const n of [12, 13, 14]) v[n] *= 1000
      item.multiply(pivots[j])
    }
  }
  function paint({ id, i, lens = 'full', az = 0, tilt = 0, zoom = 1, busy = false, flipped = false }) {
    stop()
    if (lost) return
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const { height, width, at, az: y, el } = lenses[lens]
    const scale = Math.min(
      light ? 1.66 : 2,
      Math.max(light ? 1.5 : 1, devicePixelRatio || 1),
      Math.sqrt((light ? 640000 : 2050000) / (w * h)),
    )
    const pixels = [Math.max(1, Math.round(scale * w)), Math.max(1, Math.round(scale * h))]
    lab.resize(...pixels)
    const aim = {
      at: flipped ? [at[0], at[1], -at[2]] : at,
      az: (flipped ? Math.PI - y : y) + az,
      el: clamp(el + tilt, 0.018, 1.45),
      width: Math.max(width, (height * w) / h) / zoom,
    }
    lab.frame(aim)
    camera.far = Math.min(camera.far, camera.position.distanceTo(new Vector3(...aim.at)) + 480)
    camera.updateProjectionMatrix()
    pose(id, i)
    lab.illuminate([0, 17, 0], 142)
    lab.draw()
    if (!busy) {
      let n = 0
      const refine = () => {
        const end = ++n % (light ? 2 : 4) === 0
        lab.sample(n - 1, lens === 'full' ? 0.63 : 0, end)
        if (n < (light ? 8 : 16)) timer = setTimeout(refine, 16)
      }
      timer = setTimeout(refine, 155)
    }
    settings = aim
    dims = pixels
    if (!id || lens !== 'piston' || busy || Math.abs(Math.sin(az / 2)) > 0.36) return
    return ends(id, i).map((p) => {
      const pt = new Vector3(...p).project(camera)
      return [(0.5 + 0.5 * pt.x) * w, (0.5 - 0.5 * pt.y) * h]
    })
  }
  return {
    paint,
    stop,
    dispose: () => {
      stop()
      lab.dispose()
    },
    info: () => ({ settings, dims, light, lost }),
  }
}
