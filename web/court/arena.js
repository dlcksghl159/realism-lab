import { portraitView } from './bounds.js'
import { caster } from './mesh.js'
import { assemble } from './stage.js'
import { landscape } from './world.js'
import { response } from './response.js'
import { Round, readAttack } from './round.js'
import { el, clamp } from './elements.js'
import { display } from './hud.js'
import { replayControls, cameraControls } from './rewind.js'

const tick = 120
const wait = () => new Promise((resolve) => requestAnimationFrame(resolve))
const profiles = {
  Detail: { pixels: 2654208, samples: 4, reflection: 0.62 },
  Balanced: { pixels: 1485000, samples: 2, reflection: 0.385 },
  Light: { pixels: 720000, samples: 0, reflection: 0 },
}
const shorten = (n) => Math.round(n * 1000) / 1000
function actor({ x, z, yaw, hp, action, age }) {
  return { x: shorten(x), z: shorten(z), yaw: shorten(yaw), hp, action: action || 'idle', age }
}
const choices = ['Light', 'Balanced', 'Detail']

export async function create(ui, loading) {
  const canvas = el('court'),
    v = ui.options.values
  if (!window.WebGL2RenderingContext) throw Error('WebGL 2 unavailable')
  const data = new URL('gear/', location.href)
  let count = 1
  data.loaded = () => {
    count++
    loading(
      count,
      count <= 6 ? 'Dressing the guards' : count < 23 ? 'Opening the court' : 'Lighting the garden',
    )
  }
  const stage = await assemble(canvas, data, 'guards', 'wrap')
  const { renderer, director, lights } = stage
  renderer.debug.onShaderError = () => {
    throw Error('Unable to compile a material')
  }
  const gl = renderer.getContext()
  const extension = gl.getExtension('WEBGL_debug_renderer_info')
  const software =
    extension &&
    /llvmpipe|swiftshader|software|microsoft basic/i.test(
      gl.getParameter(extension.UNMASKED_RENDERER_WEBGL),
    )
  const compact = matchMedia('(pointer:coarse)').matches || navigator.deviceMemory < 4
  // Choose once per load. Adapting resolution during play never downloads or swaps geometry.
  const small = v.scenery === 'Small' || (v.scenery === 'Auto' && (software || compact))
  const scenery = small ? 'Small' : 'Full'
  if (small) data.small = new URL('small/', location.href)
  async function shadow() {
    if (!small) return
    const response = await fetch(new URL('caster.bin', data.small))
    if (!response.ok) throw Error('Could not open the shadow model')
    stage.cast.proxy = await caster(await response.arrayBuffer(), stage.figures[0].costume.mesh.geometry)
  }
  const [, world] = await Promise.all([
    shadow(),
    landscape(stage, data, { bed: true, atlas: software || compact ? 2048 : 4096 }),
  ])
  const fx = response(stage, world)
  const { bath } = world
  const hud = display(ui)
  const reel = replayControls(ui, () => r, dirty)
  const photo = cameraControls(current, () => director.camera, dirty, save)
  let r = null,
    pattern = 'mix',
    snap = true,
    pending = true,
    dt = 0,
    layout = true,
    profile = null
  let average = 0,
    samples = 0,
    automatic = software || compact ? 0 : 2
  let seed = 1,
    screenW = 0,
    screenH = 0
  function verifySize() {
    if (innerWidth !== screenW || innerHeight !== screenH) dirty(true)
  }
  function current() {
    return reel.now?.bout || r.bout
  }
  function dirty(reset = false) {
    pending = true
    if (reset) snap = layout = true
  }
  function change() {
    if (r) hud.controls(r)
    layout = true
    dirty(true)
  }
  function close() {
    photo.leavePhoto()
    reel.reset()
    hud.reset()
    delete el('play').dataset.mode
    r = null
  }
  function start(kind, mode = 'mix', branch = false) {
    pattern = mode
    const from = branch ? (branch.rewind ? r.review.seek(branch.at).bout : current()) : null
    if (kind === 'streak') seed = (Math.random() * 4294967296) >>> 0
    close()
    r = new Round(kind, { pattern, seed, effects: fx, from })
    director.range = 0
    samples = average = 0
    dt = 0
    change()
  }
  function send(offset, evt) {
    if (!r) return false
    if (r.guided) {
      if (r.prompt && evt.edges.some((cmd) => r.answer(cmd))) {
        dirty()
        return true
      }
    } else r.record(offset, evt)
    return false
  }
  function update(g, from) {
    const first = g.events.length - (g.ordinal - from)
    for (let i = first; i < g.events.length; i++) hud.onEvent(g.events[i])
  }
  function pause() {
    r.pause()
    samples = average = 0
  }
  function adapt(ms) {
    if (v.level !== 'Auto' || ms <= 0 || ms > 158 || r.prompt) return
    average += ms
    samples++
    if (samples >= 54) {
      if (average / samples > 26 && automatic > 0) {
        automatic--
        dirty()
      }
      average = samples = 0
    }
  }
  function advance(ms) {
    adapt(ms)
    if (r.prompt) return
    const before = !!r.prompt
    dt = (ms * ui.pace) / 1000
    r.advance(ms * ui.pace, update)
    if (before !== !!r.prompt) layout = true
    dirty()
    if (r.complete) {
      render()
      ui.result()
    }
  }
  function size(w, h) {
    const key = v.level === 'Auto' ? choices[automatic] : v.level
    const p = profiles[key]
    const budget = software && v.level === 'Auto' ? 213200 : p.pixels
    const scale = Math.min(
      window.devicePixelRatio || 1,
      Math.sqrt(budget / (w * h)),
      renderer.capabilities.maxTextureSize / Math.max(w, h),
    )
    const x = Math.max(1, Math.round(w * scale)),
      y = Math.max(1, Math.round(h * scale))
    if (profile !== key) {
      const n = Math.min(p.samples, renderer.capabilities.maxSamples)
      if (bath.eye.samples !== n) {
        bath.eye.dispose()
        bath.eye.samples = n
      }
      bath.ratio = p.reflection
      bath.settle.value = n >= 4 ? 0.33 : n >= 2 ? 0.405 : 0.47
      for (const figure of stage.figures) figure.costume.uniforms.coarse.value = 1
      lights.polish.value = +!!p.reflection
      bath.glare.value = key === 'Light' ? 0.053 : 0.17
      profile = key
    }
    if (canvas.width !== x || canvas.height !== y) renderer.setSize(x, y, false)
  }
  function area(width, height) {
    if (ui.page === 'review') {
      const box = el('review').querySelector('.timeline').getBoundingClientRect()
      return [0.04, 0.113, 0.04, Math.min(0.39, (height - box.top + 8) / height)]
    }
    return hud.margins(width, height, r) || director.margins
  }
  function render() {
    if (!r || !pending) return
    const w = innerWidth,
      h = innerHeight
    if (!w || !h) return
    screenW = w
    screenH = h
    size(w, h)
    const q = photo.shot
    const g = current()
    const frames = reel.now ? g.frames() : g.image(r.alpha)
    if (ui.page === 'play') hud.paint(r)
    if (layout && !q) {
      director.margins = area(w, h)
      portraitView(director, h, w / h)
      layout = false
    }
    const cam = q ? photo.eye(w / h) : director.frame(frames, reel.now ? 1 / tick : dt, w / h, snap)
    stage.set(frames, g.clock.wall / tick)
    const highlight = +(v.outline && !q && ['cross', 'high'].includes(readAttack(g)))
    stage.figures[1].costume.uniforms.markBlade.value = highlight
    bath.keyline.value = highlight
    bath.dof.value.set(q?.dist ?? 4, q?.blur ?? 0, 1)
    lights.wind.value = ui.reduced ? 0 : 1
    fx.leaves.leaves.visible = fx.leaves.shade.visible = !ui.reduced
    fx.sample({ flashes: ui.sparks })
    world.draw(cam)
    snap = pending = false
  }
  function save() {
    dirty()
    render()
    const anchor = document.createElement('a')
    anchor.download = 'lacquer-court-' + current().clock.wall + '.png'
    anchor.href = canvas.toDataURL('image/png')
    anchor.click()
  }

  function state() {
    if (!r) return {}
    const g = current()
    return {
      mode: r.kind,
      pattern,
      axes: 'Metres, Y up, +Z towards the starting blue side. Yaw from +Z in radians. W approaches Ember. A and D circle. 120 ticks/s.',
      tick: g.clock.wall,
      action: g.clock.action,
      held: g.clock.remaining,
      blue: actor(g.player),
      red: actor(g.enemy),
      status: g.status,
      score: [g.touches, g.errors],
      parries: g.replies,
      attack: readAttack(g),
      prompt: r.prompt,
      lesson: r.lessonIndex,
      cue: ui.page === 'play' && (r.guided || v.advice) ? r.hint : null,
      input: g.inputs.at(-1),
      last: g.events.slice(-3).map(({ wall, key, cmd }) => ({ wall, key, cmd })),
      axesInput: reel.now?.axes ?? r.axes,
      tape: {
        start: r.review.start,
        end: r.review.end,
        view: reel.now?.bout.clock.wall ?? null,
        events: r.review.moments.map(({ wall, key }) => [wall, key]),
        playing: reel.rolling,
        rate: reel.rate,
      },
      photo: photo.shot,
      video: {
        scenery,
        profile,
        software: !!software,
        size: [canvas.width, canvas.height],
        margins: director.margins,
        range: shorten(director.range),
        sparks: ui.sparks,
        outline: !!bath.keyline.value,
      },
    }
  }
  loading(23, 'Lighting the garden')
  await wait()
  // Do the initial shader compilation before the first input enters the queue.
  start('duel')
  render()
  close()
  loading(24, 'Ready')
  await wait()
  return {
    scenery,
    get round() {
      return r
    },
    get pattern() {
      return pattern
    },
    change,
    verifySize,
    dirty,
    render,
    advance,
    send,
    start,
    close,
    pause,
    state,
    practiceStart: () => r.review.practiceStart(current()),
    review: reel.review,
    film: reel.film,
    halt: reel.halt,
    leaveReview: reel.leaveReview,
    photo: photo.photo,
    pan: photo.pan,
    rotate: photo.rotate,
    leavePhoto: photo.leavePhoto,
    command(k) {
      if (photo.shot) photo.command(k)
      else reel.command(k)
    },
  }
}
