import { drawPlan } from './plan.mjs'
import { make } from './render.mjs'

export function booth(fallback) {
  const stage = document.getElementById('stage'),
    map = document.getElementById('map')
  let gpu = document.getElementById('gpu')
  const ctx = map.getContext('2d', { alpha: false })
  let model = null,
    lite = false,
    unavailable = false,
    quality = 'auto',
    last = '',
    dimensions = {},
    enabled = true

  function lost(event) {
    event.preventDefault()
    if (event.target !== gpu) return
    model = null
    unavailable = true
    last = ''
    fallback()
  }
  function setup() {
    if (model || unavailable) return
    const gl = gpu.getContext('webgl2', {
      powerPreference: 'high-performance',
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: true,
    })
    if (!gl) {
      unavailable = true
      return
    }
    // No renderer names leave the browser. Avoid large targets on software WebGL.
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const soft =
      ext &&
      /software|swiftshader|llvmpipe|warp|basic render/i.test(
        gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      )
    lite =
      quality === 'low' ||
      (quality === 'auto' &&
        (!!soft || stage.clientWidth <= 540 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 3072))
    gpu.addEventListener('webglcontextlost', lost)
    model = make(gpu, lite)
  }
  function reset(tier = quality) {
    // Dispose a renderer before rebinding. A lost context is replaced explicitly.
    quality = tier
    gpu.removeEventListener('webglcontextlost', lost)
    model?.dispose()
    model = null
    if (unavailable) {
      const replacement = gpu.cloneNode(false)
      gpu.replaceWith(replacement)
      gpu = replacement
    }
    last = ''
    unavailable = false
  }
  function paint(s, force = false) {
    if (!enabled) return
    let view = s.view
    if (view !== 'plan' && !unavailable) {
      try {
        setup()
      } catch (e) {
        unavailable = true
        console.warn('Glasshouse fell back to the overhead view.', e.message)
      }
    }
    if (unavailable) view = 'plan'
    const plan = view === 'plan',
      crop = view === 'lens' && s.narrow
    const css = stage.clientWidth || 640
    const cap = plan ? 1744 : lite ? 960 : 1728
    const w = Math.max(
      320,
      Math.min(cap, Math.round((css * Math.max(1, Math.min(2, devicePixelRatio))) / 16) * 16),
    )
    const h = (9 * w) / 16,
      width = crop ? (3 * w) / 4 : w
    const k = [
      view,
      s.t,
      s.press,
      s.side,
      s.turn,
      s.repeat,
      crop,
      s.offset,
      s.near,
      s.lens,
      width,
      h,
    ].join(',')
    if (!force && k === last) return
    stage.classList.toggle('narrow', crop)
    map.hidden = !plan
    gpu.hidden = plan
    if (plan) {
      if (map.width !== w) {
        map.width = w
        map.height = h
      }
      drawPlan(ctx, s, w, h)
    } else {
      try {
        model.render(s, width, h)
      } catch (e) {
        console.warn('Could not render this WebGL scene.', e.message)
        unavailable = true
        return paint(s, true)
      }
    }
    dimensions = { width, height: h, view, lite: !plan && lite }
    last = k
    document.getElementById('loading').hidden = true
  }
  function dispose() {
    enabled = false
    gpu.removeEventListener('webglcontextlost', lost)
    model?.dispose()
    model = null
  }
  return {
    paint,
    reset,
    dispose,
    get canvas() {
      return gpu
    },
    get unavailable() {
      return unavailable
    },
    get image() {
      return dimensions
    },
  }
}
