(() => {
  const $ = id => document.getElementById(id)
  const state = { frame: 5, grid: 'screen', camera: 'turn', speed: 5, tile: 'bayer' }
  const fields = {
    grid: ['screen', 'pan', 'split'],
    camera: ['flat', 'turn', 'hold'],
    speed: [4, 5],
    tile: ['bayer', 'twill'],
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const fps = () => reduced.matches ? 2 : 5
  const limit = 40
  let copy, percent, timer, current, before

  function controls() {
    $('settings').replaceChildren()
    for (const [field, names] of Object.entries(fields)) {
      const group = document.createElement('fieldset')
      const title = document.createElement('legend')
      title.textContent = copy[field]
      const list = document.createElement('div')
      list.className = 'options ' + field
      for (const [i, name] of names.entries()) {
        const button = document.createElement('button')
        button.id = field + '-' + name
        if (field === 'grid') {
          const letter = document.createElement('b')
          letter.textContent = 'ABC'[i]
          button.append(letter, ' ')
        }
        button.append(copy[name] || String(name))
        button.addEventListener('click', () => {
          pause()
          state[field] = name
          render()
        })
        list.append(button)
      }
      group.append(title, list)
      $('settings').append(group)
    }
  }

  function language(name) {
    const lang = Object.hasOwn(LOOM_WORDS, name) ? name : 'en'
    copy = LOOM_WORDS[lang]
    document.documentElement.lang = lang
    document.title = copy.title
    percent = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 1 })
    $('language').value = lang
    for (const el of document.querySelectorAll('[data-label]')) {
      el.textContent = copy[el.dataset.label].replace('{fps}', fps())
    }
    for (const el of document.querySelectorAll('[data-hint]')) {
      el.title = copy[el.dataset.hint]
      el.setAttribute('aria-label', el.title)
    }
    $('time').setAttribute('aria-label', copy.frame)
    document.querySelector('.transport').setAttribute('aria-label', copy.transport)
    $('settings').setAttribute('aria-label', copy.settings)
    controls()
    updatePlay()
    render()
  }

  function geometry(n) {
    const id = [state.camera, state.speed, n].join('-')
    if (current?.id === id) return current
    if (before?.id === id) return before
    const block = LoomArt.draw(state.camera, state.speed, n)
    block.id = id
    return block
  }

  function render() {
    const { frame, grid, tile, speed, camera } = state
    const next = geometry(frame)
    before = frame ? geometry(frame - 1) : null
    current = next
    const now = current.print(tile, grid)
    const previous = before?.print(tile, grid)
    const difference = $('diff').checked ? new Uint8Array(now.length) : null
    const measures = Meter.read(current, before, now, previous, difference)
    Press.show($('loom'), now)
    for (const [paint, m] of Object.entries(measures)) {
      $(paint + '-rate').textContent = m.matched ? percent.format(m.changes / m.matched) : '—'
      $(paint + '-fixed').textContent = m.screen ? percent.format(m.fixed / m.screen) : '—'
      Meter.detail($(paint + '-before'), current, previous || now, paint, before)
      Meter.detail($(paint + '-now'), current, difference || now, paint)
    }
    $('time').value = frame
    $('counter').textContent = frame + ' / ' + limit
    $('time').setAttribute('aria-valuetext', $('counter').textContent)
    $('back').disabled = $('home').disabled = frame === 0
    $('next').disabled = frame === limit
    for (const [field, names] of Object.entries(fields)) {
      for (const name of names) {
        $(field + '-' + name).setAttribute('aria-pressed', String(state[field] === name))
      }
    }
    const tip = current.view.center + 70
    const location = tip < 0 ? copy.left : tip < 70 ? copy.middle : copy.right
    $('loom').setAttribute('aria-label', [copy.alt, copy.frame, frame, location].join(' '))
    $('hint').textContent = !frame ? copy.first : camera === 'hold' ? copy.same : copy[grid + 'Help']
    $('answer').textContent = speed === 5 ? copy.five : copy.four
  }

  function updatePlay() {
    $('action').textContent = timer ? copy.pause : copy.play
    $('play').classList.toggle('running', Boolean(timer))
    $('samples').setAttribute('aria-live', timer ? 'off' : 'polite')
  }

  function pause() {
    clearInterval(timer)
    timer = null
    updatePlay()
  }

  function seek(n) {
    pause()
    state.frame = Math.max(0, Math.min(limit, n))
    render()
  }

  function play() {
    if (timer) return pause()
    if (state.frame === limit) seek(0)
    // Present each integer pose once. A slow device can take longer.
    timer = setInterval(() => {
      state.frame++
      if (state.frame === limit) pause()
      render()
    }, 1000 / fps())
    updatePlay()
  }

  $('language').addEventListener('change', e => {
    const lang = e.target.value
    language(lang)
    const url = new URL(location.href)
    url.searchParams.set('lang', lang)
    try {
      history.replaceState(history.state, '', url)
    } catch (error) {
      if (url.protocol !== 'file:' || error.name !== 'SecurityError') throw error
    }
  })
  $('play').addEventListener('click', play)
  $('diff').addEventListener('change', render)
  $('back').addEventListener('click', () => seek(state.frame - 1))
  $('next').addEventListener('click', () => seek(state.frame + 1))
  $('home').addEventListener('click', () => seek(0))
  $('time').addEventListener('input', e => seek(e.currentTarget.valueAsNumber))
  $('loom').addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return
    if (e.key === 'ArrowLeft') seek(state.frame - 1)
    else if (e.key === 'ArrowRight') seek(state.frame + 1)
    else if (e.key === 'Home') seek(0)
    else if (e.key === 'End') seek(limit)
    else if (e.key === ' ') {
      if (!e.repeat) play()
    } else return
    e.preventDefault()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  reduced.addEventListener('change', () => {
    pause()
    document.querySelector('[data-label="pace"]').textContent = copy.pace.replace('{fps}', fps())
  })
  language(new URL(location.href).searchParams.get('lang'))
})()
