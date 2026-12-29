const get = (id) => document.getElementById(id)
const one = (selector) => document.querySelector(selector)
const all = (selector) => Array.from(document.querySelectorAll(selector))

// The four customers have the same names, amounts and opening offer on both days.
function orderBook() {
  let page = 1,
    show = false,
    cup = ''
  const tickets = ['Bloom or Mint', 'Yuja or Mint']
  const buttons = [get('yuja'), get('bloom')]
  function draw() {
    get('page').textContent = 'Day 0' + page
    get('ticket').textContent = show ? tickets[page - 1] : 'Covered'
    one('#swap span').textContent = show ? 'Swap to day 0' + (3 - page) : 'Reveal last ticket'
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(cup === b.id)))
    let title = 'Which will you spend first?'
    let copy = 'Pick a garnish to uncover the last ticket.'
    let verdict = ''
    if (show) {
      title = 'Sol asks for ' + tickets[page - 1] + '.'
      copy = 'Nabi needs the yuja. Duru needs the mint. What will you save for Sol?'
    }
    if (cup) {
      const canServe = (page === 1) === (cup === 'yuja')
      verdict = canServe ? 'yes' : 'no'
      title = canServe ? 'All four get a cup.' : 'Sol would go without.'
      const last = page === 1 ? 'the bloom' : 'the second slice of yuja'
      copy = canServe
        ? 'Nabi gets yuja, Duru gets mint and Sol gets ' + last + '.'
        : page === 1
          ? 'Sol needs bloom or mint. Bori took the only flower. Duru needs the mint.'
          : 'Sol needs yuja or mint. Bori and Nabi took both slices. Duru needs the mint.'
    }
    one('.status').dataset.verdict = verdict
    get('answer').textContent = title
    get('explain').textContent = copy
  }
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      cup = b.id
      show = true
      draw()
    }),
  )
  get('swap').addEventListener('click', () => {
    if (show) page = 3 - page
    show = true
    draw()
  })
  get('reset').addEventListener('click', () => {
    page = 1
    show = false
    cup = ''
    draw()
  })
  draw()
}

function comparisons() {
  const range = get('wipe'),
    box = get('comparison'),
    zoom = get('magnify')
  function slide(v) {
    range.value = String(v)
    box.style.setProperty('--line', range.value + '%')
    range.setAttribute(
      'aria-valuetext',
      range.value + ' percent original, ' + (100 - Number(range.value)) + ' percent revised',
    )
    all('[data-show]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.show === range.value)),
    )
  }
  range.addEventListener('input', () => slide(range.value))
  all('[data-show]').forEach((b) => b.addEventListener('click', () => slide(b.dataset.show)))
  zoom.addEventListener('click', () => {
    const on = box.classList.toggle('zoom')
    zoom.setAttribute('aria-pressed', String(on))
    zoom.textContent = on ? 'Zoom out' : 'Zoom in'
  })
  slide(54)
  const early = get('early')
  const inks = all('[data-ink]')
  inks.forEach((b) =>
    b.addEventListener('click', () => {
      early.hidden = b.dataset.ink === 'after'
      early.previousElementSibling.hidden = !early.hidden
      inks.forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
    }),
  )
}

function player() {
  const film = get('movie'),
    frame = get('cinema')
  const bar = one('.transport'),
    run = get('run'),
    seek = get('seek'),
    full = get('expand'),
    cc = get('caption')
  const chapters = ['The pour', 'Mint', 'Chrysanthemum', 'Yuja']
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const poster = film.poster
  const name = (button, label, id) => {
    button.setAttribute('aria-label', label)
    button.querySelector('use').setAttribute('href', '#' + id)
  }
  const toggle = (on) => {
    frame.classList.toggle('wide', on)
    document.body.classList.toggle('expanded', on)
    name(full, on ? 'Close full view' : 'Expand film', on ? 'closed' : 'full')
    for (const el of all('main>*:not(.opening), .opening>*:not(#cinema), footer, .skip')) el.inert = on
    full.focus({ preventScroll: true })
  }
  let fallback = false
  const unavailable = () => {
    fallback = true
    if (frame.classList.contains('wide')) toggle(false)
    bar.hidden = true
    one('.file').hidden = false
    one('.filmLabel').hidden = true
    const image = document.createElement('img')
    image.id = 'movie'
    image.src = poster
    image.alt = 'A plume of tea lands beside a slice of citrus.'
    if (film.isConnected) film.replaceWith(image)
  }
  if (
    film.error ||
    (!film.canPlayType('video/mp4; codecs="avc1.64002a"') && !film.canPlayType('video/mp4'))
  )
    return unavailable()
  film.addEventListener('error', unavailable, { once: true })
  film.controls = false
  film.muted = true
  bar.hidden = false
  let requested = null,
    retried = false
  const clock = () => {
    const t = requested ?? film.currentTime
    const value = '0:' + String(Math.floor(t)).padStart(2, '0')
    seek.value = String(t)
    seek.style.setProperty('--pos', (100 * t) / 14 + '%')
    seek.setAttribute('aria-valuetext', t.toFixed(1) + ' of 14 seconds')
    get('at').textContent = value
    const i = t < 4.75 ? 0 : t < 7.35 ? 1 : t < 10.35 ? 2 : 3
    one('.filmLabel b').textContent = '0' + (1 + i) + ' — 04'
    get('reel').textContent = chapters[i]
  }
  const sync = () => name(run, film.paused ? 'Play film' : 'Pause film', film.paused ? 'play' : 'pause')
  const play = () =>
    film.play().catch(() => {
      if (film.error) unavailable()
      else sync()
    })
  film.addEventListener('playing', () => {
    requested = null
    clock()
  })
  film.addEventListener('play', sync)
  film.addEventListener('pause', sync)
  film.addEventListener('timeupdate', clock)
  film.addEventListener('loadedmetadata', () => {
    if (requested !== null) film.currentTime = requested
  })
  film.addEventListener('seeked', () => {
    if (requested === null || film.seeking) return
    // WebKit can acknowledge the first seek with the poster's timestamp.
    // Allow one correction to the latest request while paused.
    if (film.paused && !retried && Math.abs(film.currentTime - requested) > 0.05) {
      retried = true
      film.currentTime = requested
      return
    }
    requested = null
    clock()
  })
  function jump(t) {
    film.pause()
    // Aim End at the last encoded frame so a loop cannot wrap back to zero.
    requested = Math.min(t, Number(seek.max) - 1 / 60)
    retried = false
    if (film.readyState) film.currentTime = requested
    else if (film.preload === 'none') {
      // Reveal a frame even before Play with preload="none".
      film.preload = 'auto'
      film.load()
    }
    clock()
  }
  seek.addEventListener('input', () => jump(seek.valueAsNumber))
  seek.addEventListener('keydown', (event) => {
    // A native range already at zero emits no input for Home. The last
    // timeupdate can lag the playhead, especially during the first 250 ms.
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      jump(event.key === 'Home' ? 0 : Number(seek.max))
    } else if (/^(Arrow|Page)/.test(event.key)) clock()
  })
  run.addEventListener('click', () => {
    if (film.paused) play()
    else {
      film.pause()
      clock()
    }
  })
  const track = film.textTracks[0]
  const line = document.createElement('div')
  line.className = 'subtitle'
  line.hidden = true
  frame.append(line)
  const read = () => {
    line.textContent = track?.activeCues?.[0]?.text || ''
    line.hidden = !line.textContent || cc.getAttribute('aria-pressed') !== 'true'
  }
  if (track) {
    cc.addEventListener('click', () => {
      const on = cc.getAttribute('aria-pressed') !== 'true'
      track.mode = on ? 'hidden' : 'disabled'
      cc.setAttribute('aria-pressed', String(on))
      read()
    })
    track.addEventListener('cuechange', read)
  } else cc.hidden = true
  full.addEventListener('click', () => toggle(!frame.classList.contains('wide')))
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && frame.classList.contains('wide')) toggle(false)
  })
  reduced.addEventListener('change', () => {
    if (reduced.matches) film.pause()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) film.pause()
  })
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && !fallback) film.pause()
  })
  observer.observe(frame)
  sync()
  clock()
  if (
    !reduced.matches &&
    !navigator.connection?.saveData &&
    (!location.hash || location.hash === '#film')
  )
    play()
}
orderBook()
comparisons()
player()
