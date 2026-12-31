import { linear, radial, surface } from './paint.mjs'
import { bench } from './bench.mjs'
import { textiles } from './fabric.mjs'
import { notions } from './notions.mjs'
import { makeReel } from './reel.mjs'

// The camera fits a 160 x 100 mm play area and reveals extra table at the
// edges. The painted surface includes the full range from 6:5 to 11:5.
const density = 8

function windowLight(c) {
  const wash = (gradient, span = 165) => {
    c.fillStyle = gradient
    c.fillRect(-span, -span, span * 2, span * 2)
  }
  // The brightest part of the opening falls across the working surface.
  // The edges of the desk pick up more blue light from the room.
  c.save()
  c.globalAlpha = .59
  wash(linear(c, -72, -36, 72, 36, '#0a0c21aa', [.093, '#15112173'],
    [.16, '#3615232c'], [.26, '#380d1800'], [.76, '#260d2100'],
    [.88, '#220f2459'], [.95, '#110d2190'], '#15102375'))
  wash(linear(c, 28, -56, -28, 56, '#190c1e73', [.11, '#1d14285f'],
    [.22, '#240e1b27'], [.33, '#28112300'], [.73, '#25151a00'],
    [.85, '#190e1c32'], '#180e227b'))
  c.globalAlpha = .87
  c.translate(-4, -2)
  c.scale(116, 73)
  wash(radial(c, 0, 0, 1.32, '#2a102200', [.34, '#220e2600'],
    [.65, '#15091b20'], [.91, '#160e1b93'], '#190f16'), 3)
  c.restore()
}

function table(w, h) {
  const c = surface(w * density, h * density)
  c.setTransform(density, 0, 0, density, w * density / 2, h * density / 2)
  bench(c, density)
  textiles(c)
  notions(c)
  windowLight(c)
  return c.canvas
}

// Scale the background once on resize. Subsequent frames are a 1:1 copy,
// including on browsers that rasterize the drawing on the CPU.
function frame(tabletop, width, height, scale) {
  const c = surface(width, height)
  c.imageSmoothingQuality = 'medium'
  c.setTransform(scale, 0, 0, scale, width / 2, height / 2)
  const w = tabletop.width / density, h = tabletop.height / density
  if (w * scale < width || h * scale < height) {
    c.fillStyle = '#190f16'
    c.fillRect(-width / scale, -height / scale, width * 2 / scale, height * 2 / scale)
  }
  c.drawImage(tabletop, -w / 2, -h / 2, w, h)
  return c.canvas
}

// draw() accepts physical pixels and a pose in millimetres. Positive yaw
// turns +X toward -Z. contactH and castH each default to the supplied h.
export function createRoom(canvas) {
  const c = canvas.getContext('2d')
  let room, background, reel

  function draw(options = {}) {
    const width = Math.round(options.width ?? canvas.width)
    const height = Math.round(options.height ?? canvas.height)
    if (!(width > 0 && height > 0 && Number.isFinite(width + height))) return
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    const scale = Math.min(width / 160, height / 100)
    const w = width / scale, h = height / scale
    const tw = Math.max(224, Math.min(320, Math.ceil(w / 16) * 16))
    const th = Math.max(144, Math.min(320, Math.ceil(h / 16) * 16))
    if (!room || room.width !== tw * density || room.height !== th * density) room = table(tw, th)
    if (!background || background.width !== width || background.height !== height) {
      background = frame(room, width, height, scale)
    }
    if (!reel) reel = makeReel()
    c.save()
    c.resetTransform()
    c.globalAlpha = 1
    c.globalCompositeOperation = 'source-over'
    c.shadowColor = 'transparent'
    c.filter = 'none'
    c.setLineDash([])
    c.imageSmoothingEnabled = true
    c.imageSmoothingQuality = 'medium'
    c.drawImage(background, 0, 0)
    c.setTransform(scale, 0, 0, scale, width / 2, height / 2)
    reel(c, options, scale)
    c.restore()
  }

  function dispose() {
    room = background = reel = null
  }

  return { draw, dispose }
}
