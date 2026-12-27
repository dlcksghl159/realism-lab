// Keep the model and Three.js off the critical loading path.
export function startProp(stop) {
  const q = (selector) => document.querySelector(selector)
  const panel = q('#propDialog'),
    canvas = q('#propGL'),
    state = q('#propState')
  const play = q('#propPlay'),
    guard = q('#propGuard'),
    light = q('#propLight')
  const preferReduced = matchMedia('(prefers-reduced-motion: reduce)')
  let actor,
    task,
    spinning = !preferReduced.matches
  const controls = [...panel.querySelectorAll('.prop-tools button, .prop-tools input')]
  function share(on) {
    const url = new URL(location.href)
    if (on) {
      url.searchParams.set('model', 'fan')
      url.hash = 'motion'
    } else url.searchParams.delete('model')
    history.replaceState(null, '', url)
  }
  function refresh() {
    play.textContent = spinning ? 'Pause rotor' : 'Spin rotor'
    actor?.play(spinning)
  }
  function ready() {
    if (!panel.open || !actor) return
    state.hidden = true
    canvas.hidden = false
    for (const control of controls) control.disabled = false
    actor.setActive(true)
    refresh()
  }
  function reportFailure() {
    state.textContent = '3D view unavailable. Try the GLB download below.'
    for (const control of controls) control.disabled = true
    state.hidden = false
    canvas.hidden = true
  }
  async function open() {
    stop()
    if (!panel.open) panel.showModal()
    share(true)
    if (actor) {
      ready()
      return
    }
    if (task) return
    state.textContent = 'Loading the fan and studio lights…'
    task = import('./live/viewer.min.js').then(({ mountProp }) => mountProp(canvas))
    try {
      actor = await task
      ready()
    } catch (error) {
      console.warn(error.message)
      reportFailure()
    } finally {
      task = null
    }
  }
  q('#openProp').onclick = open
  q('#closeProp').onclick = () => panel.close()
  panel.onclick = (e) => {
    if (e.target === panel) panel.close()
  }
  panel.onclose = () => {
    actor?.setActive(false)
    share(false)
  }
  play.onclick = () => {
    spinning = !spinning
    refresh()
  }
  guard.onclick = () => {
    const value = guard.getAttribute('aria-pressed') !== 'true'
    guard.setAttribute('aria-pressed', String(value))
    actor.setGuard(value)
  }
  light.oninput = () => actor.light(Number(light.value))
  q('#propLeft').onclick = () => actor.turn(-20)
  q('#propRight').onclick = () => actor.turn(20)
  q('#propReset').onclick = () => {
    light.value = '-53'
    guard.setAttribute('aria-pressed', 'true')
    actor.reset()
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    actor?.dispose()
    actor = null
    reportFailure()
  })
  if (new URL(location.href).searchParams.get('model') === 'fan') open()
}
