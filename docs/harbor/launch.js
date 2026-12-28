// Fetch the engine and scene only after the player chooses to start.
const revision = new URL(document.currentScript.src).search
const byId = (id) => document.getElementById(id)
const start = byId('start')
const canvas = byId('canvas')
const panel = byId('landing')
const statusText = byId('load')
const meter = byId('bar')
const expand = byId('expand')
const trace = new URLSearchParams(location.search).getAll('trace').includes('1')
if (trace) window.render_game_to_text = () => window.realismTrace || '{}'
if (document.fullscreenEnabled) {
  expand.hidden = false
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      expand.hidden = true
    }
  }
  document.addEventListener('fullscreenchange', () => {
    const text = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'
    expand.title = text
    expand.setAttribute('aria-label', text)
  })
}
canvas.addEventListener('contextmenu', (event) => event.preventDefault())
// Canvas blur and a top-level tab switch can reach different engine signals.
const away = () => {
  if (panel.hidden && document.activeElement === canvas) canvas.blur()
}
const back = () => {
  if (panel.hidden && !document.hidden && document.hasFocus()) canvas.focus({ preventScroll: true })
}
window.addEventListener('blur', away)
window.addEventListener('focus', back)
document.addEventListener('visibilitychange', () => (document.hidden ? away() : back()))

// A tiny synchronous save avoids racing an IndexedDB sync on a fast reload.
// Standalone exports and blocked storage fall back to Godot's own user files.
const profileKey = 'realism-lab.farwater.v1'
window.farwaterProfile = {
  read() {
    try {
      return localStorage.getItem(profileKey)
    } catch {
      return null
    }
  },
  store(text) {
    if (typeof text !== 'string' || text.length > 8192) return false
    try {
      localStorage.setItem(profileKey, text)
      return true
    } catch {
      return false
    }
  },
}
const label = start.querySelector('span')
let timeout
let loading = false,
  failed = false,
  transferred = 0,
  total = 0,
  lastUpdate = -1
function problem(error) {
  if (failed) return
  clearTimeout(timeout)
  console.warn('Farwater could not start', error)
  failed = true
  panel.hidden = false
  document.body.className = 'error'
  meter.hidden = true
  label.textContent = 'Reload'
  start.disabled = false
  statusText.textContent =
    error instanceof SupportError
      ? error.message
      : 'The game could not load. Check your connection or watch the run.'
}
class SupportError extends Error {}
async function get(path) {
  const response = await fetch(path)
  if (!response.ok || !response.body) throw new Error('Missing game resource ' + path)
  return response
}
function count(bytes) {
  transferred += bytes
  meter.value = Math.min(0.995, transferred / total)
  const pc = Math.round(meter.value * 100)
  if (lastUpdate !== pc) {
    statusText.textContent = pc + '% downloaded'
    lastUpdate = pc
  }
}
async function read(info, signature) {
  const response = await get(info.path + '?v=' + info.hash.slice(0, 12))
  const stream = response.body.pipeThrough(
    new TransformStream({
      transform(value, controller) {
        count(value.byteLength)
        controller.enqueue(value)
      },
    }),
  )
  const compressed = await new Response(stream).arrayBuffer()
  const bytes = new Uint8Array(compressed)
  // Some servers decompress .gz files before they reach fetch.
  const decoded =
    bytes[0] === 31 && bytes[1] === 139
      ? await new Response(
          new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip')),
        ).arrayBuffer()
      : compressed
  assertModule(new Uint8Array(decoded), signature, info.unpacked)
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', decoded)
    const value = Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, '0')).join('')
    if (value !== info.raw) throw new Error('Incomplete game file')
  }
  return decoded
}
function assertModule(bytes, signature, length) {
  if (bytes.length !== length || signature.some((byte, i) => bytes[i] !== byte))
    throw new Error('Invalid game file')
}
function runtime(info) {
  return new Promise((resolve, reject) => {
    const tag = document.createElement('script')
    tag.onload = () => resolve()
    tag.onerror = () => reject(new Error('Engine script unavailable'))
    tag.src = 'far.js?v=' + info.hash.slice(0, 12)
    document.head.append(tag)
  })
}
function enter() {
  if (failed || panel.hidden) return
  clearTimeout(timeout)
  panel.hidden = true
  document.body.className = 'in-game'
  canvas.focus({ preventScroll: true })
}
async function boot() {
  if (failed) {
    location.reload()
    return
  }
  if (loading) return
  loading = true
  timeout = setTimeout(() => {
    if (!panel.hidden) problem(new Error('Load timeout'))
  }, 180000)
  start.disabled = true
  label.textContent = 'Loading'
  statusText.textContent = 'Checking browser'
  document.body.className = 'loading'
  meter.hidden = false
  if (
    !('DecompressionStream' in window) ||
    !('WebAssembly' in window) ||
    !('WebGL2RenderingContext' in window)
  )
    throw new SupportError(
      'Play requires WebGL 2, WebAssembly and gzip streams. Try a current browser or watch the run.',
    )
  const test = document.createElement('canvas').getContext('webgl2')
  if (!test) throw new SupportError('Enable hardware acceleration and WebGL 2, or watch the run.')
  test.getExtension('WEBGL_lose_context')?.loseContext()
  const { pack } = await (await get('bundle.json' + revision)).json()
  total = pack['far.wasm'].size + pack['far.pck'].size
  const [wasm, pck] = await Promise.all([
    read(pack['far.wasm'], [0, 97, 115, 109]),
    read(pack['far.pck'], [71, 68, 80, 67]),
    runtime(pack['far.js']),
  ])
  if (failed) return
  if (Engine.getMissingFeatures({ threads: false }).length)
    throw new SupportError('Enable hardware acceleration and WebGL 2, or watch the run.')
  meter.value = 1
  statusText.textContent = 'Preparing the lake'
  const game = new Engine({
    executable: 'far',
    canvas,
    canvasResizePolicy: 2,
    focusCanvas: true,
    ensureCrossOriginIsolationHeaders: false,
    onPrint: (...args) => {
      if (args.join(' ').includes('VISUAL READY')) enter()
      if (trace) console.log(...args)
    },
    onPrintError: (...args) => console.error(...args),
    onExit: () => problem(new Error('Game closed')),
  })
  // Present straight to the drawing buffer on WebKit ports. Keep the
  // existing renderer, antialiasing and reflection resolution.
  window.farwaterDirect =
    /AppleWebKit/.test(navigator.userAgent) && !/(Chrome|Chromium|Edg|OPR)\//.test(navigator.userAgent)
  window.farwaterModule = () =>
    Promise.resolve(new Response(wasm, { headers: { 'Content-Type': 'application/wasm' } }))
  await game.init('far')
  delete window.farwaterModule
  await game.preloadFile(pck, 'far.pck')
  await game.start({ args: ['--main-pack', 'far.pck', ...(trace ? ['--fixed-fps', '60'] : [])] })
  if (trace) enter()
}
start.addEventListener('click', () => {
  boot().catch(problem)
})
