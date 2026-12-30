import { check, clamp, clone, edit, grade, initial, propose, report, restore } from './measure.mjs'
import { sheet } from './sheet.mjs'
import { draw, thumb } from './draw.mjs'
import { decode, localFrames, save } from './files.mjs'
const book = __HUD_TEXT__,
  sample = __HUD_STUDY__
const id = (name) => document.getElementById(name)
const all = (q) => Array.from(document.querySelectorAll(q))
const text = (name, value) => {
  const n = id(name)
  if (n.textContent !== value) n.textContent = value
}
const label = (el, value) => {
  el.title = value
  el.setAttribute('aria-label', value)
}
const press = (el, value) => el.setAttribute('aria-pressed', String(value))
let lang = 'en',
  words = book.en,
  format
let data,
  images,
  art = null,
  base,
  example = true,
  frame = 0,
  layout = 0,
  marks = true
let gesture = null,
  undo = [],
  pending = false,
  notice = null
const viewer = id('surface')
const fields = []
for (const el of all('[data-icon]'))
  el.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#glyph-' + el.dataset.icon + '"/></svg>'
for (const [key, d] of Object.entries(book)) {
  const option = new Option(d.name, key)
  option.lang = key
  id('lang').append(option)
}
function warn(key = null, bad = false) {
  notice = key
  id('alert').hidden = !key
  id('alert').toggleAttribute('data-error', bad)
  text('alert', key ? words[key] : '')
}
function localize() {
  const key = location.hash.slice(1)
  lang = Object.hasOwn(book, key) ? key : 'en'
  words = book[lang]
  document.documentElement.lang = lang
  document.title = 'HUD Check · ' + words.help + ' · Realism Lab'
  id('lang').value = lang
  text('langName', words.name)
  format = new Intl.NumberFormat(lang, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  })
  for (const el of all('[data-t]')) el.textContent = words[el.dataset.t]
  for (const el of all('[data-label]')) label(el, words[el.dataset.label])
  label(id('json'), words.raw)
  label(id('sheet'), words.both)
  label(id('png'), words.image)
  if (notice) text('alert', words[notice])
  if (data) refresh()
}
id('lang').onchange = (e) => {
  const hash = '#' + e.target.value
  try {
    history.replaceState(history.state, '', hash)
  } catch {
    location.hash = hash
  }
  if (location.hash === hash) localize()
}
window.addEventListener('hashchange', localize)
id('help').onclick = () => id('about').showModal()
id('close').onclick = () => id('about').close()
const fmt = (n) => format.format(n) + ' px'
const title = (i) => (example ? words[data.poses[i].key] : words.frame.replace('{n}', i + 1))
const snapshot = () => ({ data: clone(data), frame, layout })
function remember(before) {
  if (JSON.stringify(before.data) === JSON.stringify(data)) return
  undo.push(before)
  if (undo.length > 50) undo.shift()
}
function change(fn) {
  if (pending || gesture) return
  warn()
  const before = snapshot()
  fn()
  remember(before)
  refresh()
}
function goBack() {
  if (!undo.length || gesture || pending) return
  const old = undo.pop()
  data = old.data
  frame = old.frame
  layout = old.layout
  warn()
  refresh()
}
id('undoAction').onclick = goBack
id('resetAction').onclick = () =>
  change(() => {
    data = clone(base)
    frame = layout = 0
  })
id('guides').onclick = () => {
  marks = !marks
  refresh()
}
id('fit').onclick = () =>
  change(() => {
    const result = propose(data, layout)
    if (!result) {
      warn('noFit', true)
      return
    }
    if (data.poses.every((_, i) => !check(data, i, layout).warning)) {
      warn(data.poses.some((_, i) => check(data, i, layout).clipped) ? 'crop' : 'already')
      return
    }
    data.layouts[1] = result
    layout = 1
    warn(data.poses.some((_, i) => check(data, i, layout).clipped) ? 'crop' : 'moved')
  })
for (const [i, key] of ['a', 'b'].entries())
  id(key).onclick = () => {
    if (gesture) return
    layout = i
    warn()
    refresh()
  }
const valueOf = (group, field) =>
  group === 'margin' ? data.margin : data[group][group === 'poses' ? frame : layout][field]
function add(group, field, term) {
  const row = document.createElement('label'),
    n = document.createElement('span'),
    input = document.createElement('input')
  n.dataset.t = term
  input.type = 'number'
  input.step = 'any'
  input.min = '0'
  input.id = group + '-' + field
  row.append(n, input)
  id(group === 'layouts' ? 'rect' : 'disk').append(row)
  fields.push({ input, group, field, term })
  input.onchange = () => {
    const value = input.valueAsNumber
    change(() => edit(data, group, group === 'poses' ? frame : layout, field, value))
    input.value = rounded(valueOf(group, field))
  }
  input.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      input.blur()
    }
    if (e.key === 'Escape') {
      input.value = rounded(valueOf(group, field))
      input.blur()
    }
    if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const value =
      valueOf(group, field) +
      (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : e.altKey ? 0.1 : 1)
    input.value = rounded(value)
    input.dispatchEvent(new Event('change'))
  }
}
for (const k of ['x', 'y', 'width', 'height']) add('layouts', k, k)
for (const k of ['x', 'y', 'radius']) add('poses', k, k === 'radius' ? k : 'c' + k)
add('margin', 'margin', 'margin')
const rounded = (v) => String(Math.round(v * 100) / 100)
function fitSurface() {
  if (!data) return
  const width = id('board').clientWidth
  const ratio = data.width / data.height
  const maxHeight = Math.max(265, Math.min(950, window.innerHeight * 0.74))
  const w = Math.min(width, ratio * maxHeight)
  viewer.style.width = w + 'px'
  viewer.style.aspectRatio = data.width + '/' + data.height
  const canvas = id('canvas')
  const scale = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1))
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round((w / ratio) * scale))
  paint()
}
function paint() {
  const css = viewer.clientWidth
  if (!css) return
  const target = data.poses[frame],
    box = data.layouts[layout]
  const pct = (a, axis) => (a * 100) / data[axis] + '%'
  for (const [key, x, y] of [
    ['point', target.x, target.y],
    ['hud', box.x, box.y],
    ['corner', box.x + box.width, box.y + box.height],
  ]) {
    const el = id(key)
    el.style.left = pct(x, 'width')
    el.style.top = pct(y, 'height')
    if (key === 'hud') {
      el.style.width = pct(box.width, 'width')
      el.style.height = pct(box.height, 'height')
    }
  }
  draw(id('canvas'), { data, images, art }, frame, layout, marks, css)
}
function refresh(silent = false) {
  if (!data) return
  const results = data.poses.map((_, i) => check(data, i, layout))
  const here = results[frame]
  const status = grade(here)
  text('collection', example ? 'Reedlight' : words.localTitle)
  text('title', title(frame))
  text('active', layout ? 'B' : 'A')
  text(
    'time',
    example
      ? new Intl.NumberFormat(lang, { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(
          data.poses[frame].time / 1000,
        ) + ' s'
      : '',
  )
  text('poseIndex', frame + 1 + ' / ' + data.poses.length)
  text('measure', data.width + ' × ' + data.height + (example ? ' CSS px' : ' px'))
  text('gap', format.format(here.gap))
  id('gap').toggleAttribute('data-long', format.format(here.gap).length >= 7)
  text('grade', words[status])
  id('grade').toggleAttribute('data-ok', status === 'clear')
  text(
    'caption',
    status === 'cropped'
      ? words.crop
      : status === 'overlap'
        ? words.fail
        : status !== 'clear'
          ? words.tight
          : results.some((v) => v.warning || v.clipped)
            ? words.other
            : words.pass,
  )
  text('skinText', art ? words.remove : words.add)
  text('gapA', fmt(check(data, frame, 0).gap))
  text('gapB', fmt(check(data, frame, 1).gap))
  press(id('a'), layout === 0)
  press(id('b'), layout === 1)
  press(id('guides'), marks)
  id('undoAction').disabled = !undo.length
  id('demo').hidden = example
  const current =
    title(frame) + ' · ' + (layout ? 'B' : 'A') + ' · ' + words[status] + ' · ' + fmt(here.gap)
  id('canvas').setAttribute('aria-label', current)
  if (!silent) text('summary', current)
  for (const [i, btn] of [...id('frames').children].entries()) {
    const state = results[i]
    const name = title(i)
    btn.children[1].textContent = name
    btn.children[2].textContent = fmt(state.gap)
    btn.toggleAttribute('data-warn', state.warning || state.clipped)
    label(btn, name + ' · ' + words[grade(state)] + ' · ' + fmt(state.gap))
    press(btn, i === frame)
  }
  for (const { input, group, field, term } of fields) {
    if (input !== document.activeElement) input.value = rounded(valueOf(group, field))
    input.setAttribute(
      'aria-label',
      (group === 'layouts' ? words.hud : words.spot) + ' · ' + words[term],
    )
  }
  paint()
}
function pointOnScreen(event) {
  const area = viewer.getBoundingClientRect()
  return [
    ((event.clientX - area.left) * data.width) / area.width,
    ((event.clientY - area.top) * data.height) / area.height,
  ]
}
function translate(key, dx, dy, from) {
  const resize = key === 'corner'
  const group = key === 'point' ? 'poses' : 'layouts'
  const which = group === 'poses' ? frame : layout
  const before = from[group][which]
  for (const [k, delta] of resize
    ? [
        ['width', dx],
        ['height', dy],
      ]
    : [
        ['x', dx],
        ['y', dy],
      ]) {
    const v = before[k] + delta
    if (resize) {
      const max = k === 'width' ? data.width - before.x : data.height - before.y
      edit(data, group, which, k, clamp(v, 1, max))
    } else edit(data, group, which, k, v)
  }
}
function drag(event) {
  if (gesture?.pointer !== event.pointerId) return
  const [x, y] = pointOnScreen(event)
  const { before, key, offset } = gesture
  translate(key, x - offset[0], y - offset[1], before.data)
  refresh(true)
}
function stop(commit) {
  if (!gesture) return
  const old = gesture.before
  gesture = null
  delete viewer.dataset.drag
  if (commit) remember(old)
  else data = old.data
  refresh()
}
viewer.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || gesture || pending) return
  warn()
  const pick = e.target.closest('.handle')
  const key = pick?.id || 'point'
  const offset = pick ? pointOnScreen(e) : [data.poses[frame].x, data.poses[frame].y]
  gesture = { pointer: e.pointerId, key, offset, before: snapshot() }
  viewer.dataset.drag = key
  viewer.setPointerCapture(e.pointerId)
  // Commit a tap on release. Relocating the handle underneath a new touch
  // during pointerdown can cancel that contact before its first move.
})
viewer.addEventListener('pointermove', drag)
viewer.addEventListener('pointerup', (e) => {
  if (gesture?.pointer !== e.pointerId) return
  drag(e)
  stop(true)
})
for (const kind of ['pointercancel', 'lostpointercapture'])
  viewer.addEventListener(kind, (e) => {
    if (gesture?.pointer === e.pointerId) stop(false)
  })
window.addEventListener('blur', () => stop(false))
window.addEventListener('keydown', (e) => {
  if (e.isComposing || id('about').open) return
  if (e.key === 'Escape' && gesture) {
    stop(false)
    return
  }
  if (e.target.matches('input,select')) return
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    goBack()
    return
  }
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (e.target.matches('.handle')) {
    const n = e.shiftKey ? 10 : 1
    const delta = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }[
      e.key
    ]
    if (!Array.isArray(delta)) return
    e.preventDefault()
    change(() => translate(e.target.id, delta[0], delta[1], data))
  }
})
for (const handle of all('.handle'))
  handle.onclick = (e) => {
    if (e.detail || gesture) return
    const key =
      handle.id === 'point' ? 'poses-x' : handle.id === 'corner' ? 'layouts-width' : 'layouts-x'
    id(key).focus()
    id(key).select()
  }
function mount(next, source, isExample) {
  stop(false)
  frame = layout = 0
  images = source
  art = null
  marks = true
  example = isExample
  data = clone(next)
  base = clone(data)
  undo = []
  id('frames').replaceChildren(
    ...images.map((image, i) => {
      const button = document.createElement('button')
      const preview = new Image()
      preview.alt = ''
      preview.src = thumb(image)
      button.append(preview, document.createElement('span'), document.createElement('small'))
      button.onclick = () => {
        if (gesture) return
        frame = i
        warn()
        refresh()
      }
      return button
    }),
  )
  warn()
  fitSurface()
  refresh()
}
async function openFiles(run) {
  if (pending) return
  stop(false)
  pending = true
  warn('busy')
  id('main').inert = true
  id('open').disabled = true
  id('demo').disabled = true
  try {
    await run()
    warn()
  } catch (e) {
    warn(
      ['files', 'tooBig', 'mismatch', 'wrongReport'].includes(e.message)
        ? e.message
        : 'formatError',
      true,
    )
  } finally {
    pending = false
    id('main').inert = false
    id('open').disabled = false
    id('demo').disabled = false
  }
}
function defaults() {
  return openFiles(async () => {
    const source = await Promise.all(sample.items.map((v) => decode(v)))
    mount(sample.data, source, true)
  })
}
id('demo').onclick = defaults
id('open').onclick = () => id('images').click()
id('images').onchange = () => {
  const selected = [...id('images').files]
  id('images').value = ''
  if (!selected.length) return
  openFiles(async () => {
    const isReport = (file) => file.type === 'application/json' || /\.json$/i.test(file.name)
    const reports = selected.filter(isReport)
    if (reports.length > 1 || reports[0]?.size > 65536) throw Error('wrongReport')
    const artFiles = selected.filter((file) => !isReport(file))
    const next = artFiles.length ? await localFrames(artFiles) : null
    const template = next ? initial(next[0].width, next[0].height, next.length) : base
    let proposed = template
    if (reports.length) {
      try {
        proposed = restore(template, JSON.parse(await reports[0].text()), !next && example)
      } catch {
        throw Error('wrongReport')
      }
    }
    if (next) {
      mount(proposed, next, false)
    } else {
      const old = snapshot()
      data = proposed
      remember(old)
      refresh()
    }
  })
}
id('skin').onclick = () => {
  if (art) {
    art = null
    refresh()
  } else id('sprite').click()
}
id('sprite').onchange = () => {
  const file = id('sprite').files[0]
  id('sprite').value = ''
  if (!file) return
  openFiles(async () => {
    art = await decode(file)
    refresh()
  })
}
id('json').onclick = () => {
  if (!data || pending) return
  save(
    new Blob([JSON.stringify(report(data, example), null, 2) + '\n'], { type: 'application/json' }),
    'hud-check.json',
  )
}
id('sheet').onclick = () => {
  if (!data || pending) return
  const canvas = sheet({ data, images, art }, words, example, lang, marks)
  canvas.toBlob((blob) => {
    if (!blob) return warn('saveError', true)
    save(blob, 'hud-check-AB.png')
  }, 'image/png')
}
id('png').onclick = () => {
  if (!data || pending) return
  const canvas = document.createElement('canvas')
  canvas.width = images[frame].width
  canvas.height = images[frame].height
  const file = 'hud-check-' + (frame + 1) + '-' + (layout ? 'B' : 'A') + '.png'
  draw(canvas, { data, images, art }, frame, layout, marks, viewer.clientWidth)
  canvas.toBlob((blob) => {
    if (!blob) return warn('saveError', true)
    save(blob, file)
  }, 'image/png')
}
localize()
let lastWidth = -1,
  resizeJob = null
new ResizeObserver(([entry]) => {
  if (entry.contentRect.width === lastWidth) return
  lastWidth = entry.contentRect.width
  cancelAnimationFrame(resizeJob)
  resizeJob = requestAnimationFrame(fitSurface)
}).observe(id('board'))
window.addEventListener('resize', () => {
  stop(false)
  fitSurface()
})
defaults()
