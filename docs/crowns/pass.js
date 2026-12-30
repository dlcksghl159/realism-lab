// Integer millimetres and recorded 30 Hz samples are shared with the replay.
function crownPose (g, stand, tick, step, rule) {
  const span = (g.start - g.end) / step
  const returning = tick > span
  const d = g.end + step * Math.abs(tick - span)
  let count = 0
  const trees = g.stands[stand].map((tree, i) => {
    // Every tree reaches the high tier before the turnaround. Seeking on
    // either monotone leg reconstructs its history from the active threshold.
    const depth = d + tree.foot[2]
    const cutoff = returning && rule.hold ? g.release : rule.cutoffs[i]
    const high = rule.key === 'fine' || (rule.key !== 'cheap' && depth <= cutoff)
    const t = high ? (rule.morph ? Math.min(1, Math.max(0, (g.enter - depth) /
      (g.enter - g.close))) : 1) : 0
    const box = [Infinity, -Infinity, Infinity, -Infinity]
    let min = Infinity
    let max = -Infinity
    count += g.counts[+high]
    const parts = tree.parts.map(part => {
      const low = part[rule.shape]
      const fine = part[2]
      for (const p of fine) {
        const x = g.focus * p[0] / (d + p[2])
        min = Math.min(x, min)
        max = Math.max(x, max)
      }
      let points = low
      if (high && t === 1) points = fine
      else if (high) {
        const mids = g.edges.map(([a, b]) => low[a].map((v, k) => (v + low[b][k]) / 2))
        points = low.concat(mids).map((p, j) => p.map((v, k) => v + (fine[j][k] - v) * t))
      }
      return points.map(([x, y, z]) => {
        const u = g.width / 2 + g.focus * x / (d + z)
        const v = g.horizon - g.focus * (y - g.eye) / (d + z)
        box[0] = Math.min(box[0], u)
        box[1] = Math.max(box[1], u)
        box[2] = Math.min(box[2], v)
        box[3] = Math.max(box[3], v)
        return [x / 1000, y / 1000, z / 1000]
      })
    })
    const width = box[1] - box[0]
    return { parts, box, width, error: width - (max - min), high, t }
  })
  return { trees, d, count }
}

(() => {
  'use strict'
  const g = GROVE
  const byId = id => document.getElementById(id)
  const [stand, speed, rail, play, prev, next, turn, track, mask, left, right] =
    ['stand', 'speed', 'rail', 'play', 'prev', 'next', 'turn', 'track', 'mask', 'left', 'right'].map(byId)
  const catalog = JSON.parse(byId('crowns-copy').textContent)
  const language = byId('language')
  const requested = new URLSearchParams(location.search).get('lang')
  language.value = Object.hasOwn(catalog, requested) ? requested : 'en'
  let words, metres, pixels

  // Relabel in place. Do not seek, change the playback clock or replant the stands.
  function localize () {
    const tag = language.value
    document.documentElement.lang = tag
    words = catalog[tag]
    // Match the recorded viewer's toFixed rounding in every language.
    const decimal = new Intl.NumberFormat(tag).formatToParts(1.2).find(part => part.type === 'decimal').value
    metres = n => n.toFixed(1).replace('.', decimal)
    pixels = n => n.toFixed(2).replace('.', decimal)
    document.title = words.title + ' · ' + words.study
    for (const el of document.querySelectorAll('[data-copy]')) el.textContent = words[el.dataset.copy]
    for (const option of stand.options) option.textContent = option.value + ' · ' + words[option.dataset.size]
    for (const [el, key] of [[rail, 'position'], [prev, 'prev'], [next, 'next']]) {
      el.setAttribute('aria-label', words[key])
    }
    for (const { canvas, method } of panels) {
      const id = canvas.id.toUpperCase()
      canvas.closest('section').setAttribute('aria-label', words.view.replace('{id}', id))
      method.setAttribute('aria-label', words.method.replace('{id}', id))
      for (const option of method.options) option.textContent = words[option.value]
    }
    const links = { '{results}': byId('results'), '{trace}': byId('trace') }
    for (const a of Object.values(links)) a.textContent = words[a.id]
    byId('download').replaceChildren(...words.download.split(/(\{results\}|\{trace\})/).map(part => links[part] ?? part))
    playCaption()
  }
  const warn = () => {
    byId('warning').hidden = false
  }
  const panels = ['a', 'b'].map((name, i) => {
    const canvas = byId(name)
    const panel = { scene: landscape(canvas), canvas, method: i ? right : left, meter: byId('data-' + name),
      marker: canvas.parentElement.querySelector('.marker') }
    if (panel.scene.simple) warn()
    canvas.addEventListener('webglcontextlost', () => {
      // Preserve the same renderer in both panels after a graphics reset.
      for (const item of panels) {
        if (item.scene.simple) continue
        const replacement = item.canvas.cloneNode(false)
        item.canvas.replaceWith(replacement)
        item.scene = landscape(replacement, true)
        item.scene.plant(g.stands[stand.value])
        item.canvas = replacement
      }
      warn()
      seek(frame)
    })
    return panel
  })
  let step = 800
  let span = 60
  let frame = 19
  let running = false
  let animation

  function choices () {
    const limited = ['319', '802'].includes(stand.value)
    for (const { method } of panels) {
      const wanted = method.value
      method.replaceChildren()
      for (const rule of g.rules) {
        if (!limited || ['cut', 'both', 'shoulders'].includes(rule.key)) {
          method.add(new Option(words[rule.key], rule.key))
        }
      }
      method.value = wanted
      if (!method.value) method.value = method === left ? 'cut' : 'shoulders'
    }
    for (const { scene } of panels) scene.plant(g.stands[stand.value])
  }

  const pose = (tick, rule) => crownPose(g, stand.value, tick, step, rule)

  function display (panel) {
    const rule = g.rules.find(r => r.key === panel.method.value)
    const state = pose(frame, rule)
    const old = frame ? pose(frame - 1, rule) : state
    const row = state.trees.slice(0, 4).reduce((s, t, i) => s + Math.abs(t.error - old.trees[i].error), 0)
    const { width, box } = state.trees[g.watch]
    panel.scene.draw(state, mask.checked)
    panel.marker.hidden = !track.checked
    if (track.checked) {
      const [l, r, top, b] = box
      const x = v => v * 100 / g.width + '%'
      const y = v => v * 100 / g.height + '%'
      Object.assign(panel.marker.style, {
        left: x(l - 2), top: y(top - 2), width: x(r - l + 4), height: y(b - top + 4)
      })
    }
    const label = panel.method.previousElementSibling
    if (label.textContent !== words[rule.key]) label.textContent = words[rule.key]
    const items = [[words.width, pixels(width) + ' px'], [words.row, pixels(row) + ' px'],
      [words.triangles, state.count]]
    panel.meter.replaceChildren(...items.map(([label, value]) => {
      const span = document.createElement('span')
      const strong = document.createElement('strong')
      strong.textContent = value
      span.append(label + ' ', strong)
      return span
    }))
    const scene = words.scene.replace('{id}', panel.canvas.id.toUpperCase())
    panel.canvas.setAttribute('aria-label', [scene, words[rule.key],
      ...items.map(([label, value]) => label + ' ' + value)].join(', '))
  }

  function paint () {
    for (const panel of panels) display(panel)
    const distance = (g.end + step * Math.abs(frame - span)) / 1000
    const back = frame > span
    const where = (back ? words.retreat : frame === span ? words.turn : words.approach) + ' · ' + metres(distance) + ' m'
    const sample = words.sample.replace('{n}', frame).replace('{total}', span * 2)
    byId('leg').textContent = where
    byId('frame').textContent = sample
    turn.textContent = back ? words.approach : words.retreat
    turn.disabled = frame === span
    prev.disabled = frame === 0
    next.disabled = frame === span * 2
    rail.value = frame
    rail.setAttribute('aria-valuetext', where + ', ' + sample)
  }

  function playCaption () {
    play.textContent = running ? words.pause : frame === span * 2 ? words.replay : words.play
  }

  function pause () {
    running = false
    cancelAnimationFrame(animation)
    playCaption()
  }

  function seek (value) {
    frame = Math.max(0, Math.min(span * 2, value))
    pause()
    paint()
  }

  play.onclick = () => {
    if (running) return pause()
    if (frame === span * 2) seek(0)
    running = true
    playCaption()
    const start = performance.now()
    const base = frame
    function update (time) {
      if (!running) return
      const nextFrame = Math.min(span * 2, base + Math.floor(Math.max(0, time - start) * 0.03))
      if (frame !== nextFrame) {
        frame = nextFrame
        paint()
      }
      if (frame === span * 2) pause()
      else animation = requestAnimationFrame(update)
    }
    animation = requestAnimationFrame(update)
  }
  rail.oninput = () => seek(Number(rail.value))
  prev.onclick = () => seek(frame - 1)
  next.onclick = () => seek(frame + 1)
  byId('switch').onclick = () => seek((g.start - g.enter) / step - 1)
  turn.onclick = () => seek(2 * span - frame)
  for (const el of [track, mask, left, right]) el.onchange = () => seek(frame)
  stand.onchange = () => { choices(); seek(frame) }
  language.onchange = () => {
    localize()
    paint()
    const url = new URL(location.href)
    url.searchParams.set('lang', language.value)
    // Some file viewers disable history changes. The current ride still works.
    try { history.replaceState(history.state, '', url) } catch {}
  }
  speed.onchange = () => {
    const progress = frame / span
    step = Number(speed.value) * 1000 / 30
    span = (g.start - g.end) / step
    rail.max = span * 2
    seek(Math.round(progress * span))
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('select, input')) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      seek(frame + (e.key === 'ArrowRight' ? 1 : -1))
    }
  })
  localize()
  choices()
  paint()
})()
