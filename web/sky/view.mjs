import { seascape } from './coast.mjs'
import { paintKites } from './tether.mjs'
import svg from './sails.svg'
import sky from './sunrise.webp'
import { aspect, degrees, focal } from './rig.mjs'

const bitmap = async (src) => {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}
export async function pictures() {
  const [heavens, ink] = await Promise.all([bitmap(sky), bitmap(svg)])
  const atlas = document.createElement('canvas')
  atlas.width = 1536
  atlas.height = 1024
  atlas.getContext('2d').drawImage(ink, 0, 0)
  return { heavens, atlas }
}
export function thumbnail(canvas, atlas, flight, mark) {
  const ctx = canvas.getContext('2d')
  const size = canvas.width
  ctx.clearRect(0, 0, size, size)
  if (mark < 0) return
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(atlas, flight * 512, (mark === 3 ? 1 : 0) * 512, 512, 512, 0, 0, size, size)
}

// A flat indication for browsers without WebGL 2. No scenery or depth verdict
// comes from this backup. The shot card still uses the full geometry.
function map(ctx, img, atlas, frame, f) {
  const { width: w, height: h } = ctx.canvas
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  const { pitch, yaw } = frame.view
  const horizon = h * 0.5 + focal * w * Math.tan(pitch * degrees)
  const deg = focal * w * degrees
  ctx.fillStyle = '#466989'
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(img, w * 0.5 - (120 + yaw) * deg, horizon - 60 * deg, 210 * deg, 63 * deg)
  const water = ctx.createLinearGradient(0, horizon, 0, horizon + h)
  water.addColorStop(0, '#e6baa0')
  water.addColorStop(0.22, '#46748a')
  water.addColorStop(1, '#173b57')
  ctx.fillStyle = water
  ctx.fillRect(0, horizon, w, h)
  ctx.restore()
  paintKites(ctx, atlas, f, frame, false)
}

export function viewfinder({ main, backup, images, initial, onChange }) {
  let world = null,
    full = initial,
    stale = false
  const { heavens, atlas } = images
  function load() {
    try {
      world = seascape(main, heavens, atlas, { full })
    } catch {
      world = null
    }
    backup.hidden = !!world
    main.hidden = !world
  }
  load()
  main.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    world = null
    main.hidden = true
    backup.hidden = false
    stale = true
    onChange()
  })
  main.addEventListener('webglcontextrestored', () => {
    load()
    stale = true
    onChange()
  })
  let lastFrame, lastFlight
  function draw(frame, f, canopy, w) {
    const pixels = Math.round(w / 16) * 16
    if (!stale && frame === lastFrame && f === lastFlight && canopy === full && pixels === main.width)
      return
    stale = false
    full = canopy
    lastFrame = frame
    lastFlight = f
    if (pixels !== main.width) {
      main.width = backup.width = pixels
      main.height = backup.height = pixels / aspect
    }
    if (world) {
      world.canopy(canopy)
      world.draw(frame, f)
    } else map(backup.getContext('2d'), heavens, atlas, frame, f)
  }
  return {
    draw,
    get lite() {
      return !world
    },
    get image() {
      return world ? main : backup
    },
  }
}
