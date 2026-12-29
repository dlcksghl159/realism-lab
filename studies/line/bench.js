/** A single miniature on the photographic stand. */
import * as T from 'three'
import { optics } from '../../web/line/optics.js'
import { wagons } from '../../web/line/yard.mjs'
import { locomotive, wheelset } from '../../web/line/pose.mjs'
import { home } from '../../web/line/rail.mjs'

async function main() {
  const search = new URLSearchParams(location.search)
  const selected = search.get('car')
  const pick = selected && selected.length === 1 && wagons.includes(selected) ? selected : ''
  const goods = search.has('proof') ? wagons : pick
  const small = search.has('small')
  const lab = optics(document.querySelector('canvas'), { fine: !small, keep: true, map: 2048 })
  const { shop, scene, renderer } = lab
  renderer.setClearColor(new T.Color(0.114, 0.113, 0.097))
  const [train, table] = await Promise.all([
    shop.load(small ? 'engine-s' : 'engine'),
    shop.load('stand'),
    shop.footprint(),
  ])
  const motor = shop.figure(train)
  const base = shop.figure(table, 0, true)
  scene.add(motor, base)
  const props = new Map()
  if (goods) {
    const suffix = small ? '-s' : ''
    const frame = shop.figure(await shop.load('wagon' + suffix))
    scene.add(frame)
    props.set('wagon', frame)
    for (const id of goods) {
      const payload = shop.figure(await shop.load('goods-' + id + suffix))
      scene.add(payload)
      props.set(id, payload)
    }
  }
  const { common } = shop
  const view = ({
    car = pick,
    at = [0, car ? 18.44 : 22.4, 0],
    az = -0.62,
    el = 0.263,
    width = 131,
    fov = 20,
    depth,
    sun = [-0.92, 1.36, -0.51],
    exposure = 1.024,
    shadow = 1,
    wear = 1,
    ao = 1,
    contact = 1,
    angle = 0.84,
    steps = 1,
    dof = 0,
    platform = true,
    lightWidth = 142,
  } = {}) => {
    lab.resize(innerWidth, innerHeight)
    lab.frame({ at, width, fov, az, el, depth })
    const standing = { x: 0, z: 0, angle: 0 }
    motor.visible = !car
    for (const [key, prop] of props) prop.visible = !!car && (key === 'wagon' || key === car)
    if (car) wheelset(props.get('wagon'), { ...standing, station: -6 * angle, half: 19 })
    else locomotive(motor, { ...standing, station: home - angle * 10.5 })
    common.sun.value.fromArray(sun).normalize()
    common.wear.value = wear
    common.occlusion.value = ao
    common.shadow.value = shadow
    common.contactStrength.value = contact
    shop.ground({
      motor: car ? { ...standing, x: -1024 } : standing,
      cars: car ? { [car]: standing } : {},
    })
    base.visible = platform
    lab.print.exposure.value = exposure
    lab.illuminate([0, 17, 0], lightWidth)
    if (steps <= 1) lab.draw()
    else for (let i = 0; i < steps; i++) lab.sample(i, dof, i === steps - 1)
  }
  window.lab = lab
  window.view = view
  const settings = {
    az: -0.66,
    el: 0.395,
    fov: 22,
    at: [0, pick ? 18.44 : 22.4, 0],
    sun: [-0.72, 1.15, -0.45],
  }
  let drag,
    settle,
    zoom = 1
  function paint() {
    settings.width = Math.max(pick ? 89 : 112, (innerWidth / innerHeight) * (pick ? 64 : 77)) / zoom
    view(settings)
    clearTimeout(settle)
    if (!drag && !search.has('capture')) {
      let i = 0
      function refine() {
        if (drag) return
        lab.sample(i, 1.12, ++i % 4 === 0)
        if (i < 16) settle = setTimeout(refine, 12)
      }
      settle = setTimeout(refine, 180)
    }
  }
  const el = renderer.domElement
  el.onpointerdown = (e) => {
    if (drag || e.button !== 0) return
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    el.setPointerCapture(e.pointerId)
    clearTimeout(settle)
  }
  el.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    settings.az -= (e.clientX - drag.x) * 0.008
    settings.el = Math.min(1.48, Math.max(0.041, settings.el + (e.clientY - drag.y) * 0.005))
    drag.x = e.clientX
    drag.y = e.clientY
    paint()
  }
  el.onlostpointercapture = () => {
    drag = undefined
    paint()
  }
  el.onwheel = (e) => {
    zoom = Math.max(0.87, Math.min(2.65, zoom * Math.exp(-0.001 * e.deltaY)))
    paint()
  }
  el.ondblclick = () => {
    Object.assign(settings, { az: -0.66, el: 0.395 })
    zoom = 1
    paint()
  }
  window.onkeydown = (e) => {
    if (e.key === 'ArrowLeft') settings.az -= 0.12
    if (e.key === 'ArrowRight') settings.az += 0.12
    if (e.key === 'ArrowUp') settings.el = Math.min(1.48, settings.el + 0.07)
    if (e.key === 'ArrowDown') settings.el = Math.max(0.041, settings.el - 0.07)
    if (e.key === 'Home') el.ondblclick()
    if (e.key === ' ') settings.contact = 1 - (settings.contact ?? 1)
    paint()
  }
  window.onresize = paint
  paint()
  window.ready = true
}
main().catch((e) => {
  window.failure = true
  throw e
})
