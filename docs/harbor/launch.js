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
  failed = false
function problem(error) {
  if (failed) return
  clearTimeout(timeout)
  console.warn('Farwater could not start', error)
  failed = true
  for (const controller of pending) controller.abort()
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
// Progress accounts for the two large files separately. Keep a partial
// gzip stream in memory while this tab is open. Never persist game data.
const pending = new Set()
const progress = []
let figures, detail
function showDownload() {
  if (failed) return
  const [engine, scene] = progress
  const fraction = ({ offset, expected, verified }) => (verified ? 1 : Math.min(0.99, offset / expected))
  const label = (part) => (part.retry ? 'retry' : Math.floor(fraction(part) * 100) + '%')
  meter.value =
    (fraction(engine) * engine.size + fraction(scene) * scene.size) / (engine.size + scene.size)
  const a = 'Engine ' + label(engine),
    b = 'Scene ' + label(scene)
  if (figures.data !== a) figures.data = a
  if (detail.textContent !== b) detail.textContent = b
}
function beginDownload(engine, scene) {
  // Only announce changes of phase. The progress element carries the live value.
  const wrapper = document.createElement('div')
  wrapper.setAttribute('aria-hidden', 'true')
  figures = document.createTextNode('')
  detail = document.createElement('span')
  wrapper.append(figures, detail)
  const voice = document.createElement('span')
  voice.className = 'sr'
  voice.textContent = 'Downloading the engine and scene'
  statusText.replaceChildren(voice, wrapper)
  for (const file of [engine, scene]) {
    if (!(file.size > 0 && file.size < file.unpacked && file.unpacked < 40000000))
      throw new Error('Unexpected game size')
    progress.push({ size: file.size, expected: file.size, offset: 0, retry: false, verified: false })
  }
  showDownload()
}
async function read(info, signature, part) {
  const path = info.path + '?v=' + info.hash.slice(0, 12)
  // Allow both raw gzip on Pages and servers that decode it for us.
  let buffer = new Uint8Array(info.size)
  for (let attempt = 0; attempt < 2; attempt++) {
    const request = new AbortController()
    pending.add(request)
    let idle
    const watch = () => {
      clearTimeout(idle)
      idle = setTimeout(() => request.abort(), 20000)
    }
    watch()
    try {
      // Ranges refer to the encoded file. Never resume at an offset taken
      // from a browser-decoded response.
      const resume = part.offset >= 2 && part.offset < info.size && buffer[0] === 31 && buffer[1] === 139
      const headers = resume ? { Range: 'bytes=' + part.offset + '-' } : {}
      const response = await fetch(path, { signal: request.signal, headers })
      if (!response.ok || !response.body) throw new Error('Game file unavailable')
      if (response.status === 206) {
        const expected = 'bytes ' + part.offset + '-' + (info.size - 1) + '/' + info.size
        if (!resume || response.headers.get('content-range') !== expected)
          throw new Error('Unexpected game range')
      } else {
        part.offset = 0
        part.expected = info.size
      }
      part.retry = false
      showDownload()
      const reader = response.body.getReader()
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        if (!value.length) continue
        watch()
        if (!part.offset && value[0] !== 31 && buffer.length < info.unpacked)
          buffer = new Uint8Array(info.unpacked)
        buffer.set(value, part.offset)
        part.offset += value.length
        if (part.offset >= 2)
          part.expected = buffer[0] === 31 && buffer[1] === 139 ? info.size : info.unpacked
        if (part.offset > part.expected) throw new Error('Oversized game file')
        showDownload()
      }
      if (part.offset !== part.expected) throw new Error('Incomplete game file')
      break
    } catch (error) {
      request.abort()
      if (failed || attempt) throw error
      part.retry = true
      showDownload()
    } finally {
      clearTimeout(idle)
      pending.delete(request)
    }
  }
  const encoded = part.expected === info.size
  const decoded = encoded
    ? await new Response(
        new Blob([buffer.subarray(0, part.offset)])
          .stream()
          .pipeThrough(new DecompressionStream('gzip')),
      ).arrayBuffer()
    : buffer.buffer
  assertModule(new Uint8Array(decoded), signature, info.unpacked)
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', decoded)
    const value = Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, '0')).join('')
    if (value !== info.raw) throw new Error('Incomplete game file')
  }
  part.verified = true
  showDownload()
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
  if (failed) return
  beginDownload(pack['far.wasm'], pack['far.pck'])
  const [wasm, pck] = await Promise.all([
    read(pack['far.wasm'], [0, 97, 115, 109], progress[0]),
    read(pack['far.pck'], [71, 68, 80, 67], progress[1]),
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
