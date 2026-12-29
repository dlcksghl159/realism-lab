import { point, ratio, valueView, soften, reduce } from './pair.mjs'
const $ = (id) => document.getElementById(id)
const canvas = $('image'),
  loupe = $('loupe')
const main = canvas.getContext('2d', { alpha: false, colorSpace: 'srgb' })
const buttons = [...$('probe').children]
const clamp = (n, w) => Math.max(0, Math.min(w - 1, n))
const text = (id, s) => ($(id).textContent = s)
const status = (s) => text('load', s)
const setButton = (btn, selected) => btn.setAttribute('aria-pressed', selected ? 'true' : 'false')
const size = ({ width, height }) => width + ' × ' + height
let frames = [],
  index = 0,
  demo = true,
  active = 0,
  points = [],
  phase = 0,
  half = false,
  filter = 'color',
  view,
  pending = 0
let flash
const toView = ([x, y]) => (half ? [(x + (phase & 1)) >> 1, (y + (phase >> 1)) >> 1] : [x, y])
const toSource = ([x, y]) => (half ? [2 * x - (phase & 1), 2 * y - (phase >> 1)] : [x, y])
const absolute = ({ width, height }) =>
  points.map(([u, v]) => [clamp(Math.floor(u * width), width), clamp(Math.floor(v * height), height)])
const dimensions = ({ width, height }) => ({ width, height })
const inspect = (d, xy) => {
  const pixels = xy.map((p) => point(d, ...p))
  return { ...dimensions(d), pixels, ratio: ratio(...pixels.map((p) => p.luminance)) }
}
function read() {
  const src = frames[index].src,
    pair = absolute(src)
  const orig = inspect(src, pair),
    shown = inspect(view, pair.map(toView))
  const [a, b] = shown.pixels
  const collision = a.x === b.x && a.y === b.y
  text('ratio', shown.ratio.toFixed(2))
  text(
    'context',
    collision
      ? 'Both points share one pixel'
      : half || filter !== 'color'
        ? 'Original  ' + orig.ratio.toFixed(2) + ' : 1'
        : 'Selected pixels in color',
  )
  for (let i = 0; i < 2; i++) {
    const button = buttons[i]
    const pixel = shown.pixels[i]
    setButton(button, i === active)
    const swatch = button.querySelector('.swatch')
    swatch.style.backgroundColor = pixel.hex
    swatch.style.color = pixel.luminance > 0.179 ? '#000' : '#fff'
    button.querySelector('.hex').textContent = pixel.hex
    button.querySelector('small').textContent = pair[i].join(', ')
    const mark = $('markers').children[i]
    const u = (pixel.x + 0.5) / view.width,
      v = (pixel.y + 0.5) / view.height
    mark.style.left = 100 * u + '%'
    mark.style.top = 100 * v + '%'
    mark.classList.toggle('active', i === active)
    mark.style.transform =
      'translate(' +
      (u < 0.095 || (i && u < 0.905) ? 0 : -100) +
      '%,' +
      (v < 0.18 || (i && v < 0.82) ? 0 : -100) +
      '%)'
  }
  text('target', 'Move ' + 'AB'[active])
  ;['cx', 'cy'].forEach((k, i) => {
    $(k).max = (i ? src.height : src.width) - 1
    $(k).value = pair[active][i]
    $(k).setAttribute('aria-label', 'XY'[i] + ' coordinate for point ' + 'AB'[active])
  })
  const { x, y } = shown.pixels[active]
  const g = loupe.getContext('2d')
  g.save()
  g.fillStyle = '#323336'
  g.fillRect(0, 0, 420, 220)
  g.imageSmoothingEnabled = false
  g.drawImage(canvas, x - 10, y - 5, 21, 11, 0, 0, 420, 220)
  g.beginPath()
  for (let x = 0; x <= 420; x += 20) {
    g.moveTo(x, 0.5)
    g.lineTo(x, 220)
  }
  for (let y = 0; y <= 220; y += 20) {
    g.moveTo(0, y)
    g.lineTo(420, y)
  }
  g.strokeStyle = 'rgba(0,0,0,.24)'
  g.stroke()
  g.lineWidth = 4
  g.strokeStyle = '#151515'
  g.strokeRect(197, 97, 26, 26)
  g.lineWidth = 2
  g.strokeStyle = 'white'
  g.strokeRect(199, 99, 22, 22)
  g.restore()
  return { source: orig, view: shown }
}
function showPoints() {
  clearTimeout(flash)
  $('markers').hidden = !$('pins').checked
}
function highlight() {
  $('markers').hidden = false
  clearTimeout(flash)
  flash = setTimeout(showPoints, 1120)
}
function fit() {
  if (!view) return
  const mat = $('mat'),
    d = $('drawing')
  const { width, height } = frames[index].src
  const scale = Math.min(mat.clientWidth / width, mat.clientHeight / height)
  d.style.width = Math.floor(Math.max(1, width * scale)) + 'px'
  d.style.height = Math.floor(Math.max(1, height * scale)) + 'px'
}
function explain() {
  let label = size(view) + ' px'
  if (filter === 'blur')
    label += ' · r ' + Math.max(1, Math.round(Math.min(view.width, view.height) / 88))
  text('raster', label)
  const smaller = half ? ' Try moving the grid one pixel.' : ' Try Half size.'
  const explanation = demo
    ? 'Watch the envelope above the mailbox. Change the outline while the two points stay put.' + smaller
    : frames.length === 1
      ? 'Open a pair together to compare two versions.'
      : 'The points keep their relative positions when you switch frames.'
  text(
    'tip',
    filter === 'gray'
      ? 'Look for shapes that blend together without color. Check the same spots in Color.'
      : filter === 'four'
        ? 'Four shades simplify the light and dark areas. Check which paths or cues merge.'
        : filter === 'blur'
          ? 'Compare the largest shapes. Which bright area competes with the next action?'
          : explanation,
  )
}
function paint() {
  if (!frames.length) return
  const frame = frames[index]
  $('name').textContent = frame.name
  $('name').title = frame.name
  text('dimensions', size(frame.src))
  for (const [i, tab] of [...$('tabs').children].entries()) setButton(tab, i === index)
  for (const el of $('filters').children) setButton(el, filter === el.dataset.view)
  for (const el of $('scale').children) setButton(el, half === !!Number(el.dataset.half))
  $('phase').value = String(phase)
  $('alignment').hidden = !half
  const { width, height, data } = frame.src
  view = half
    ? reduce(frame.src, phase)
    : filter === 'color'
      ? frame.src
      : new ImageData(new Uint8ClampedArray(data), width, height)
  if (filter === 'gray' || filter === 'four') valueView(view, filter === 'four' ? 4 : 256)
  if (filter === 'blur') soften(view)
  canvas.width = view.width
  canvas.height = view.height
  canvas.classList.toggle('crisp', demo)
  canvas.setAttribute(
    'aria-label',
    (demo ? 'Courier leaping toward the next mailbox. ' : 'Screenshot. ') +
      frame.label +
      ', ' +
      filter +
      ', ' +
      size(view) +
      ' pixels. Use the coordinate controls to sample a pixel.',
  )
  main.putImageData(view, 0, 0)
  fit()
  showPoints()
  read()
  explain()
}
function put(x, y) {
  if (!view || !Number.isFinite(x) || !Number.isFinite(y)) return
  const { width, height } = frames[index].src
  points[active] = [
    (clamp(Math.round(x), width) + 0.5) / width,
    (clamp(Math.round(y), height) + 0.5) / height,
  ]
  read()
  highlight()
}
function select(list, isDemo) {
  demo = isDemo
  frames = list
  index = demo ? 1 : 0
  active = 0
  phase = 0
  filter = 'color'
  half = false
  $('pins').checked = false
  points = demo
    ? [
        [211.5 / 320, 76.5 / 180],
        [212.5 / 320, 76.5 / 180],
      ]
    : [
        [0.42, 0.5],
        [0.58, 0.5],
      ]
  $('tabs').replaceChildren()
  for (const [i, f] of frames.entries()) {
    const b = document.createElement('button')
    b.textContent = f.label
    b.addEventListener('click', () => {
      index = i
      paint()
    })
    $('tabs').append(b)
  }
  $('tabs').hidden = list.length < 2
  $('reset').setAttribute('aria-label', demo ? 'Reset demo' : 'Clear images and return to demo')
  $('reset').title = $('reset').getAttribute('aria-label')
  $('resetText').textContent = demo ? 'Reset demo' : 'Clear images'
  status(
    isDemo
      ? ''
      : list.length === 2 && size(list[0].src) !== size(list[1].src)
        ? 'Different dimensions. Check that each point still lands on its target.'
        : '',
  )
  paint()
  if (!demo) highlight()
}
function pixels(img) {
  const width = img.naturalWidth,
    height = img.naturalHeight
  if (width > 8192 || height > 8192 || width * height > 9000000)
    throw Error('Choose a frame up to 9 million pixels, no more than 8192 on either side.')
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  const ctx = el.getContext('2d', { alpha: false, colorSpace: 'srgb', willReadFrequently: true })
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(img, 0, 0)
  const data = ctx.getImageData(0, 0, width, height)
  el.width = el.height = 1
  return data
}
async function decodeFrame(url) {
  const img = new Image()
  img.src = url
  try {
    await img.decode()
  } catch {
    throw Error('Could not read this image. Try a still PNG, JPEG or WebP.')
  }
  return pixels(img)
}
async function sample() {
  const id = ++pending
  const src = await decodeFrame('data:image/png;base64,DEMO_IMAGE')
  if (id !== pending) return
  const list = ['No outline', '1 px', '2 px'].map((label, n) => {
    const image = new ImageData(new Uint8ClampedArray(src.data), src.width, src.height)
    for (let y = -3 - n; y < 3 + n; y++)
      for (let x = -4 - n; x <= 4 + n; x++) {
        if (Math.abs(x) > 4 || y < -3 || y > 2)
          image.data.set([26, 23, 50], 4 * (320 * (76 + y) + 207 + x))
      }
    return { name: 'Rooftop Post', src: image, label }
  })
  select(list, true)
}
async function receive(files) {
  if (!files?.length) return
  const id = ++pending
  if (files.length > 2) return status('Choose one or two screenshots at a time.')
  const list = []
  try {
    for (const file of files) {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
        throw Error('Choose PNG, JPEG or WebP images.')
      if (file.size > 32 * 1024 * 1024) throw Error('Choose an image up to 32 MiB.')
      const url = URL.createObjectURL(file)
      try {
        const src = await decodeFrame(url)
        if (id !== pending) return
        list.push({ src, name: file.name || 'Pasted image', label: 'Frame ' + (list.length + 1) })
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    select(list, false)
  } catch (e) {
    if (id === pending) status(e.message)
  }
}
function save() {
  if (!view) return
  const result = {
    version: 1,
    example: demo,
    slot: index + 1,
    filter,
    half,
    phase: half ? [phase & 1, phase >> 1] : null,
    ...read(),
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(result, null, 2) + '\n'], { type: 'application/json' }),
  )
  link.download = 'frame-check.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
$('save').onclick = save
$('open').onclick = () => $('files').click()
$('files').onchange = (e) => {
  receive(Array.from(e.target.files))
  e.target.value = ''
}
$('pins').onchange = showPoints
$('reset').onclick = () => sample().catch((e) => status(e.message))
for (const el of $('filters').children)
  el.onclick = () => {
    filter = el.dataset.view
    paint()
  }
for (const el of $('scale').children)
  el.onclick = () => {
    half = !!Number(el.dataset.half)
    paint()
  }
$('phase').onchange = (e) => {
  phase = Number(e.target.value)
  paint()
}
for (const [i, b] of buttons.entries())
  b.onclick = () => {
    if (!view) return
    active = i
    read()
    highlight()
  }
function pointIn(e, r, w, h) {
  return [
    clamp(Math.floor(((e.clientX - r.left) * w) / r.width), w),
    clamp(Math.floor(((e.clientY - r.top) * h) / r.height), h),
  ]
}
canvas.addEventListener('click', (e) => {
  if (!view) return
  const r = canvas.getBoundingClientRect()
  const pair = pointIn(e, r, view.width, view.height)
  put(...toSource(pair))
})
loupe.addEventListener('click', (e) => {
  if (!view) return
  const [u, v] = pointIn(e, loupe.getBoundingClientRect(), 21, 11)
  const [x, y] = toView(absolute(frames[index].src)[active])
  if (u !== 10 || v !== 5) put(...toSource([x + u - 10, y + v - 5]))
})
const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }
loupe.addEventListener('keydown', (e) => {
  if (!view || !Object.hasOwn(arrows, e.key) || e.altKey || e.metaKey || e.ctrlKey) return
  e.preventDefault()
  const [dx, dy] = arrows[e.key],
    s = e.shiftKey ? 10 : 1
  const [x, y] = absolute(frames[index].src)[active]
  put(x + s * dx, y + s * dy)
})
for (const [i, id] of ['cx', 'cy'].entries()) {
  $(id).onchange = (e) => {
    if (!view) return
    const pos = absolute(frames[index].src)[active]
    if (Number.isFinite(e.target.valueAsNumber)) pos[i] = e.target.valueAsNumber
    put(...pos)
  }
  $(id).onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      $(id).blur()
      $(id).focus()
    }
  }
}
let drag = 0
window.addEventListener('dragenter', (e) => {
  if (e.dataTransfer.types.includes('Files')) {
    document.body.classList.add('over')
    drag++
  }
})
window.addEventListener('dragleave', () => {
  if (--drag <= 0) {
    drag = 0
    document.body.classList.remove('over')
  }
})
window.addEventListener('dragover', (e) => e.preventDefault())
window.addEventListener('drop', (e) => {
  e.preventDefault()
  drag = 0
  document.body.classList.remove('over')
  receive(Array.from(e.dataTransfer.files))
})
window.addEventListener('paste', (e) => {
  if (e.clipboardData?.files.length) {
    e.preventDefault()
    receive(Array.from(e.clipboardData.files))
  }
})
new ResizeObserver(fit).observe($('mat'))
if (location.protocol !== 'file:') $('home').href = '../'
sample().catch((e) => status(e.message))
