const byId = id => document.getElementById(id)
const form = byId('controls')
const canvas = form.querySelector('canvas')
const modes = form.elements.mode
let painter, previous = 'range', pending = 0

function describe(mode, drop, blocked, wrong) {
  switch (mode) {
    case 'range':
      return drop ? 'Each swarm gets one distance. Parts above and below the sheet need opposite orders.'
        : 'Glass dims lights that float above it. Try Glass first, then slide the stone across them.'
    case 'late':
      return drop ? 'The lower lights shine at full strength through glass. Compare the split.'
        : 'The glass draws before the lights. Move the stone to test whether it still hides them.'
    case 'overlay':
      return blocked ? 'The lights bypass the solid depth test. Some now shine through the stone.'
        : 'The lights bypass the solid depth test. Try the camera at 30° and the stone at +1.6 m.'
    case 'write':
      return drop ? 'Glass now stops the lower lights completely. It should let 12% of their light through.'
        : 'The glass also writes depth. Lower the swarms to see what it blocks.'
    case 'center':
      return wrong ? 'One center places the entire disc on one side. Its glow can cross the glass.'
        : 'Each disc stays on one side of the glass. Try lowering both swarms.'
    case 'clip':
      return drop ? 'Light below the sheet draws first. The glass transmits 12% of it. The upper part draws last.'
        : 'Each point of light draws on its own side of the glass. The stone still hides what it covers.'
  }
}

function show() {
  const angle = Number(byId('angle').value), post = Number(byId('post').value)
  const drop = byId('lower').checked ? pond.drop : 0
  const mode = modes.value
  if (mode !== 'clip') previous = mode
  const row = readings.find(([y, a, x]) => y === drop && a === angle && Math.abs(x - post) < 0.001)
  const [, , , total, blocked, range, late, write, center, clip] = row
  const wrong = {range, late, overlay: late + blocked, write, center, clip}[mode]
  const format = n => n.toLocaleString('en-US')
  byId('degrees').value = angle + '°'
  byId('metres').value = (post > 0 ? '+' : '') + post.toFixed(1).replace('-', '−') + ' m'
  byId('post').setAttribute('aria-valuetext', byId('metres').value)
  byId('angle').setAttribute('aria-valuetext', byId('degrees').value)
  byId('samples').textContent = format(total)
  byId('errors').textContent = format(wrong)
  byId('errors').classList.toggle('exact', wrong === 0)
  byId('covered').textContent = format(blocked)
  byId('note').textContent = describe(mode, drop, blocked, wrong)
  const title = form.querySelector('input[value="' + previous + '"]').nextElementSibling.textContent
  byId('compare').textContent = mode === 'clip' ? 'Back to ' + title : 'See the split'
  canvas.setAttribute('aria-label', 'Two amber swarms ' + (drop ? 'crossing' : 'above') +
    ' a glass path. View at ' + angle + ' degrees. Stone at ' + post + ' metres.')
  const width = Math.min(1600, Math.max(320, Math.round(canvas.clientWidth * devicePixelRatio / 16) * 16))
  if (canvas.width !== width) {
    canvas.width = width
    canvas.height = width * 9 / 16
  }
  painter.draw({angle, post, mode, drop, scale: width <= 1024 ? 2 : 1})
}

function refresh() {
  if (pending || form.hidden) return
  pending = requestAnimationFrame(() => {
    pending = 0
    if (!form.hidden) show()
  })
}
function fallback() {
  form.hidden = true
  byId('still').hidden = false
}
function start() {
  try {
    painter = makePond(canvas)
    form.hidden = false
    byId('still').hidden = true
    show()
  } catch (error) {
    console.warn(error)
    fallback()
  }
}
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault()
  fallback()
})
canvas.addEventListener('webglcontextrestored', start)
form.addEventListener('submit', event => event.preventDefault())
form.addEventListener('input', refresh)
byId('compare').addEventListener('click', () => {
  modes.value = modes.value === 'clip' ? previous : 'clip'
  refresh()
})
byId('restore').addEventListener('click', () => {
  form.reset()
  refresh()
})
window.addEventListener('resize', refresh)
start()
