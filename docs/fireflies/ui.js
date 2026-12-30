const byId = id => document.getElementById(id)
const form = byId('controls')
const canvas = form.querySelector('canvas')
const modes = form.elements.mode
let painter, previous = 'range', pending = 0

const books = JSON.parse(byId('words').textContent)
const picker = byId('locale')
let copy, number, decimal, labels, stillReason = 'unavailable'

function message(key, values = labels) {
  return copy[key].replace(/\{(\w+)\}/g, (_, field) => values[field])
}

function metres(post) {
  const sign = post > 0 ? '+' : post < 0 ? '−' : ''
  return sign + decimal.format(Math.abs(post)) + ' m'
}

function setLanguage(tag) {
  const language = Object.keys(books).find(key => key.toLowerCase() === tag.toLowerCase()) || 'en'
  document.documentElement.lang = language
  picker.value = language
  copy = books[language]
  picker.setAttribute('aria-label', copy.language)
  picker.title = copy.language
  picker.parentElement.hidden = false
  number = new Intl.NumberFormat(language)
  decimal = new Intl.NumberFormat(language, {minimumFractionDigits: 1, maximumFractionDigits: 1})
  labels = {...copy, positive: metres(1.6), negative: metres(-1.6), drop: '49 cm'}
  document.title = copy.title + ' · Realism Lab'
  for (const node of document.querySelectorAll('[data-msg]')) {
    node.textContent = copy[node.dataset.msg]
  }
  // Keep the examples in sync with the actual labels, even when a sentence reorders them.
  for (const node of document.querySelectorAll('[data-rich]')) {
    const pieces = copy[node.dataset.rich].split(/\{(\w+)\}/)
    node.replaceChildren(...pieces.map((piece, i) => {
      if (i % 2 === 0) return piece
      if (piece === 'positive' || piece === 'negative') return labels[piece]
      const emphasis = document.createElement('b')
      emphasis.textContent = labels[piece]
      return emphasis
    }))
  }
  byId('still').querySelector('img').alt = copy.poster
  byId('fallback').textContent = copy[stillReason]
  readControls()
  refresh()
}

function describe(mode, drop, blocked, wrong) {
  if (mode === 'overlay') return message(blocked ? 'overlayOn' : 'overlayOff')
  if (mode === 'center') return message(wrong ? 'centerLow' : 'centerHigh')
  return message(mode + (drop ? 'Low' : 'High'))
}

function readControls() {
  const angle = Number(byId('angle').value), post = Number(byId('post').value)
  const drop = byId('lower').checked ? pond.drop : 0
  const mode = modes.value
  if (mode !== 'clip') previous = mode
  const row = readings.find(([y, a, x]) => y === drop && a === angle && Math.abs(x - post) < 0.001)
  const [, , , total, blocked, range, late, write, center, clip] = row
  const wrong = {range, late, overlay: late + blocked, write, center, clip}[mode]
  const angleText = message('angleText', {value: number.format(angle)})
  const postText = message('postText', {value: number.format(post)})
  byId('degrees').value = number.format(angle) + '°'
  byId('metres').value = metres(post)
  byId('post').setAttribute('aria-valuetext', postText)
  byId('angle').setAttribute('aria-valuetext', angleText)
  byId('samples').textContent = number.format(total)
  byId('errors').textContent = number.format(wrong)
  byId('errors').classList.toggle('exact', wrong === 0)
  byId('covered').textContent = number.format(blocked)
  byId('note').textContent = describe(mode, drop, blocked, wrong)
  byId('compare').textContent = mode === 'clip' ? message('back', {name: copy[previous]}) : copy.compare
  canvas.setAttribute('aria-label', message(drop ? 'sceneLow' : 'sceneHigh', {angle: angleText, post: postText}))
  return {angle, post, mode, drop}
}

function show() {
  const {angle, post, mode, drop} = readControls()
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
function fallback(reason = 'unavailable') {
  stillReason = reason
  byId('fallback').textContent = copy[reason]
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
  fallback('lost')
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
picker.addEventListener('change', () => {
  setLanguage(picker.value)
  const url = new URL(location.href)
  url.searchParams.set('lang', picker.value)
  try {
    history.replaceState(history.state, '', url)
  } catch {
    // Restricted local viewers can still switch languages for the current visit.
  }
})
setLanguage(new URL(location.href).searchParams.get('lang') || 'en')
start()
