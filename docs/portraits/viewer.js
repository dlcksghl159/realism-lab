(() => {
  'use strict'
  const id = name => document.getElementById(name)
  const catalog = JSON.parse(id('portraits-copy').textContent)
  const requested = new URLSearchParams(location.search).get('lang')
  const language = id('language')
  language.value = Object.hasOwn(catalog, requested) ? requested : 'en'
  const portrait = id('portrait')
  const other = document.createElement('canvas')
  other.width = portrait.width
  other.height = portrait.height
  const frame = id('frame')
  const end = Number(frame.max)
  const methods = ['plane', 'curve']
  const stops = [...document.querySelectorAll('button[data-at]')]
  let words, decimal, task, running = false, resumable = false, selected = 'plane'

  function localize () {
    const tag = language.value
    document.documentElement.lang = tag
    words = catalog[tag]
    decimal = new Intl.NumberFormat(tag).formatToParts(1.2).find(part => part.type === 'decimal').value
    document.title = words.title
    for (const el of document.querySelectorAll('[data-copy]')) el.textContent = words[el.dataset.copy]
    for (const [name, key] of [['language', 'language'], ['method', 'placement'], ['aim', 'aim'],
      ['prev', 'prev'], ['next', 'next'], ['frame', 'drawing'], ['stops', 'stops']]) {
      id(name).setAttribute('aria-label', words[key])
    }
    for (const option of document.querySelectorAll('.choose option')) option.textContent = words[option.value]
    caption()
  }
  function caption () {
    id('play').textContent = running ? words.pause : resumable ? words.resume : words.play
  }
  const number = (x, places = 2) => x.toFixed(places).replace('.', decimal)
  function crop (canvas, src, [x, y], width) {
    const c = canvas.getContext('2d')
    const scale = src.width / 384
    const height = width * canvas.height / canvas.width
    c.drawImage(src, (x - width / 2) * scale, (y - height / 2) * scale,
      width * scale, height * scale, 0, 0, canvas.width, canvas.height)
  }
  function show () {
    const i = frame.valueAsNumber
    const f = Pilot.pose(i, id('dent').checked)
    const method = id('method').value, aim = id('aim').value
    const guides = id('guide').checked, glint = id('glint').checked
    const mark = Pilot.mark(f, method), check = Pilot.mark(f, method, Pilot.witness)
    const original = Pilot.mark(f, 'original')
    const frameText = words.frame.replace('{n}', i).replace('{total}', end)
    id('title-frame').textContent = frameText
    frame.setAttribute('aria-valuetext', frameText)
    id('prev').disabled = i === 0
    id('next').disabled = i === end
    for (const button of stops) button.setAttribute('aria-pressed', String(Number(button.dataset.at) === i))
    for (const field of [id('method'), id('aim')]) field.previousElementSibling.textContent = words[field.value]
    portrait.setAttribute('aria-label', [words.portrait, frameText, words[method], words[selected], words[aim]].join(' · '))
    id('miss').textContent = number(mark.error) + ' px'
    id('test').textContent = number(check.error) + ' px'
    id('guideKey').hidden = !guides
    // Inspect the two openings before adding any trial paint. The corners agree
    // exactly and define a common crop, even when the middle of a lid lifts.
    for (const rule of methods) {
      const active = rule === selected
      const src = active ? portrait : other
      const eyes = [-1, 1].map(side => Pilot.eye(f, side, rule, aim))
      const eye = eyes[1]
      Portrait.draw(src, { pose: f, eyes, glint })
      const button = id(rule)
      button.setAttribute('aria-pressed', String(active))
      button.querySelector('strong').textContent = number(eye.visible, 1) + '%'
      const x = (eye.upper[0][0] + eye.upper.at(-1)[0]) / 2
      const y = (eye.upper[0][1] + eye.upper.at(-1)[1]) / 2 - 1.5
      crop(button.querySelector('canvas'), src, [x, y], 60)
      if (active) {
        id('ratio').textContent = number(eye.width / eyes[0].width, 3)
        id('white').textContent = number(eye.white, 1) + ' px²'
      }
    }
    // Compare the mark against the exact same painted face, including the chosen lid.
    other.getContext('2d').drawImage(portrait, 0, 0, 384, 352)
    Portrait.finish(other, original)
    Portrait.finish(portrait, mark, check, guides)
    const points = [mark.ink, mark.target]
    if (guides) points.push(...mark.anchors, check.ink, check.target)
    const min = [0, 1].map(j => Math.min(...points.map(p => p[j])))
    const max = [0, 1].map(j => Math.max(...points.map(p => p[j])))
    const center = Pilot.mix(min, max, .5)
    const width = Math.max(42, max[0] - min[0] + 16, (max[1] - min[1] + 10) * 2.4)
    crop(id('before'), other, center, width)
    crop(id('after'), portrait, center, width)
  }
  function pause () {
    cancelAnimationFrame(task)
    resumable = running && frame.valueAsNumber < end
    running = false
    caption()
  }
  function seek (n) {
    pause()
    resumable = false
    frame.value = n
    show()
    caption()
  }
  function play () {
    if (running) return pause()
    if (!resumable) frame.value = 0
    running = true
    caption()
    show()
    const step = 1000 / 12
    let due = performance.now() + step
    const tick = now => {
      if (now >= due) {
        if (frame.valueAsNumber >= end) return pause()
        frame.stepUp()
        show()
        // Let a slow renderer extend the shot, preserving every exposure.
        due = Math.max(due + step, now + step * .75)
      }
      task = requestAnimationFrame(tick)
    }
    task = requestAnimationFrame(tick)
  }
  language.onchange = () => {
    localize()
    show()
    const url = new URL(location.href)
    url.searchParams.set('lang', language.value)
    try { history.replaceState(history.state, '', url) } catch { /* A restricted file viewer can still relabel the drawing. */ }
  }
  for (const field of ['guide', 'dent', 'glint', 'method', 'aim']) id(field).onchange = show
  for (const rule of methods) id(rule).onclick = () => { selected = rule; show() }
  for (const button of stops) button.onclick = () => seek(Number(button.dataset.at))
  frame.oninput = () => seek(frame.valueAsNumber)
  id('play').onclick = play
  id('next').onclick = () => seek(frame.valueAsNumber + 1)
  id('prev').onclick = () => seek(frame.valueAsNumber - 1)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && running) pause()
    if (e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input,select')) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      seek(frame.valueAsNumber + (e.key === 'ArrowLeft' ? -1 : 1))
    }
  })
  document.addEventListener('visibilitychange', () => { if (document.hidden && running) pause() })
  localize()
  show()
  document.querySelector('.desk').hidden = false
  document.querySelector('details').hidden = false
})()
