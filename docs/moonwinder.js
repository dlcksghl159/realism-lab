const $ = (s) => document.querySelector(s)
const all = (s) => Array.from(document.querySelectorAll(s))
const media = 'media/moon/'
const repo = 'https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/'
const clips = {
  film: { src: 'moonwinder', offset: 3.2, end: 36.8, mb: 18.8 },
  run: { src: 'run', offset: 0, end: 29, mb: 12.5 },
}
function pressed(selector, key, value) {
  for (const b of all(selector)) b.setAttribute('aria-pressed', String(b.dataset[key] === value))
}
function cutPlayer() {
  const v = $('#player')
  const trigger = $('#startFilm')
  const status = $('#videoNote')
  let current = 'film',
    serial = 0,
    seek = null
  let started = false,
    resume = false,
    cancelPlacement = () => {}
  function start() {
    const id = serial
    status.textContent = ''
    v.play().catch((e) => {
      if (id === serial && !v.error && e.name !== 'AbortError') {
        v.controls = true
        trigger.hidden = true
        status.textContent = 'Press Play in the video controls or open the MP4.'
      }
    })
  }
  function change(to, entering = false) {
    if (current === to) return
    const from = clips[current],
      next = clips[to]
    const time = seek ?? v.currentTime
    const playing = resume || (!v.paused && !v.ended)
    cancelPlacement()
    resume = playing
    const id = ++serial
    const captions = entering ? null : v.textTracks[0]?.mode
    current = to
    pressed('[data-cut]', 'cut', to)
    v.pause()
    v.poster = media + to + '.webp'
    const url = media + next.src
    // A reused element can keep a cancelled caption load when entering at #run.
    const previous = v.querySelector('track')
    const track = previous.cloneNode()
    track.src = url + '.vtt'
    v.src = url + '.mp4'
    previous.replaceWith(track)
    if (captions) track.track.mode = captions
    seek = started ? Math.min(next.end - 1 / 30, Math.max(0, time - from.offset + next.offset)) : null
    v.preload = started ? 'auto' : 'none'
    const ticket = new AbortController()
    const once = { signal: ticket.signal, once: true }
    let callback, timer
    cancelPlacement = () => {
      if (ticket.signal.aborted) return
      ticket.abort()
      clearTimeout(timer)
      if (callback !== undefined) v.cancelVideoFrameCallback?.(callback)
      seek = null
      resume = false
    }
    const place = () => {
      if (id !== serial || ticket.signal.aborted) return
      if (v.seeking) return cancelPlacement()
      const target = seek
      const restart = resume
      cancelPlacement()
      if (target > 0) v.currentTime = target
      if (restart) start()
    }
    v.addEventListener(
      'loadedmetadata',
      () => {
        if (captions) track.track.mode = captions
        if (seek === null || seek === 0) return place()
        // Some players report the requested time before presenting frame zero,
        // then complete the first seek there. Wait for that initial frame.
        let presented = false
        if (v.requestVideoFrameCallback) {
          callback = v.requestVideoFrameCallback(() => {
            presented = true
            if (v.readyState >= v.HAVE_FUTURE_DATA) place()
          })
        }
        // One decoded frame can precede canplay by a whole network request.
        // Start the paused-player fallback only when playback can advance.
        const ready = () => {
          if (presented) place()
          else timer = setTimeout(place, 220)
        }
        if (v.readyState >= v.HAVE_FUTURE_DATA) ready()
        else v.addEventListener('canplay', ready, once)
        // A manual scrub takes priority over an automatic cut.
        v.addEventListener('seeking', cancelPlacement, once)
      },
      once,
    )
    if (started) v.load()
    $('#downloadFilm').href = url + '.mp4'
    $('#originalFilm').href =
      'https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/' +
      url +
      '.mp4'
    $('#duration').textContent = 'In-engine capture · 720p · ' + next.mb + ' MB'
    trigger.setAttribute('aria-label', to === 'run' ? 'Start gameplay' : 'Start the short film')
    status.textContent = ''
  }
  v.addEventListener('error', () => {
    cancelPlacement()
    trigger.hidden = true
    status.textContent = 'Video unavailable here. Use Save MP4 or watch the 3D replay.'
  })
  v.addEventListener('play', () => {
    trigger.hidden = true
    v.controls = true
    started = true
  })
  v.addEventListener('ended', () => {
    started = false
    seek = null
  })
  v.controls = false
  trigger.hidden = false
  trigger.addEventListener('click', () => {
    start()
    v.focus({ preventScroll: true })
  })
  for (const el of all('[data-cut]')) el.addEventListener('click', () => change(el.dataset.cut))
  $('#watch').addEventListener('click', () => {
    change('film')
    start()
  })
  if (location.hash === '#run') {
    change('run', true)
    $('#film').scrollIntoView()
  }
  $('#hero .instructions').addEventListener('click', () => {
    $('#keys').open = true
  })
  if (location.hash === '#keys') $('#keys').open = true
}

const pairs = {
  focus: [
    'focus-deep',
    'focus',
    'Deep focus',
    'Shallow focus',
    'Watch the owl behind the beetle.',
    'Only the aperture changes. Shallow focus lets the shell stand out. It also hides the direction of the owl’s eyes. We keep the route sharp during play.',
    'workshop',
    'The shelf and owl in sharp focus.',
    'The beetle’s eyes in focus with a softly blurred workshop.',
  ],
  mirror: [
    'mirror-dry',
    'mirror-coat',
    'Probe only',
    'Lacquer',
    'Look below the front foot.',
    'The first surface reflects the studio. The second also reflects nearby objects. The foot stays sharp at contact while the reflection of the glowing eye spreads across the lacquer.',
    'polish',
    'A beetle casting a contact shadow on the dial.',
    'The feet and luminous eye also reflect in the dial.',
  ],
  hinge: [
    'caught',
    'clear',
    'Turn only',
    'Lift, then turn',
    'Find the knee inside the lid.',
    'Both endpoints clear the leg. Halfway through the turn, the knee breaks through the brass rim. Lifting the shell by 7.2 mm first gives the joint room to pass.',
    'fit',
    'A golden knee clips through the floral shell.',
    'The same moving knee clears a raised shell.',
  ],
  camera: [
    'frame-blocked45',
    'frame-clear62',
    '45° down',
    '62° down',
    'Can you see the whole shell?',
    'The low view has a clear line to the centre of the beetle. The owl still hides part of the shell. A steeper camera clears those markers on the tested routes.',
    'framing',
    'The owl’s head overlaps the edge of the beetle.',
    'A steeper view separates the two silhouettes.',
  ],
}
function comparisons() {
  const wipe = $('#wipe'),
    reveal = $('#reveal')
  let serial = 0
  function split(x) {
    reveal.value = x
    const k = Number(x)
    wipe.style.setProperty('--x', x + '%')
    $('#left').hidden = k < 30
    $('#right').hidden = k > 70
    $('.edge i').hidden = k < 6 || k > 94
    reveal.setAttribute(
      'aria-valuetext',
      x +
        ' percent ' +
        $('#left').textContent +
        ', ' +
        (100 - k) +
        ' percent ' +
        $('#right').textContent,
    )
  }
  async function show(key, edit = true) {
    const id = ++serial
    const [a, b, left, right, title, text, link, altA, altB] = pairs[key]
    const note = $('#pairNote')
    const images = [a, b].map((name) => {
      const img = new Image()
      img.src = media + name + '.webp'
      return img
    })
    note.textContent = ''
    wipe.setAttribute('aria-busy', 'true')
    try {
      await Promise.all(images.map((img) => img.decode()))
      if (id !== serial) return
      for (const [i, img] of images.entries()) {
        img.className = i ? 'after' : 'before'
        img.alt = i ? altB : altA
        wipe.querySelector('.' + img.className).replaceWith(img)
      }
      wipe.style.aspectRatio = images[0].naturalWidth + '/' + images[0].naturalHeight
      $('#left').textContent = left
      $('#right').textContent = right
      $('#subject').textContent = title
      $('#description').textContent = text
      $('#method').href = repo + link + '.md'
      pressed('[data-pair]', 'pair', key)
      split(key === 'hinge' ? 65 : 45)
      if (edit) {
        const target = new URL(location)
        target.searchParams.set('pair', key)
        target.hash = 'compare'
        history.replaceState(null, '', target)
      }
    } catch {
      if (id === serial)
        note.textContent = 'Could not open that pair. Try again when the images are available.'
    } finally {
      if (id === serial) wipe.removeAttribute('aria-busy')
    }
  }
  for (const el of all('[data-pair]')) el.addEventListener('click', () => show(el.dataset.pair))
  for (const el of all('[data-reveal]')) el.addEventListener('click', () => split(el.dataset.reveal))
  reveal.addEventListener('input', () => split(reveal.value))
  split(45)
  const chosen = new URLSearchParams(location.search).get('pair')
  if (chosen && Object.hasOwn(pairs, chosen)) show(chosen, false)
}

const asPath = (points) => 'M' + points.map((p) => p.join(' ')).join('L')
const circle = (p, r) => 'cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '"'
function plot(board, n) {
  const info = n === 'off' ? board.off : board.runs[n]
  const track = board.path.slice(0, Math.ceil(info.end / 8))
  track.push(info.p)
  const [x, z] = info.p
  const route = asPath(track)
  const heard = info.heard?.[0] ?? 0
  const lines = board.guards
    .map((p, i) => {
      const active = heard & (1 << i)
      const path = active ? asPath([p, ...info.distance[i].slice(1), info.at]) : ''
      const hue = active ? '#8aeafa' : '#ecd8aa'
      return (
        (active
          ? '<path stroke="#02222f" stroke-width=".88" d="' +
            path +
            '"/><path stroke="' +
            hue +
            '" stroke-width=".57" stroke-dasharray="1.36 .62" d="' +
            path +
            '"/>'
          : '') +
        '<circle ' +
        circle(p, 4.78) +
        ' stroke="' +
        hue +
        '" stroke-width=".38"/>' +
        '<g transform="translate(' +
        p.join(' ') +
        ')"><rect x="-6.2" y="-8.58" width="12.4" height="3.8" rx=".48" fill="#051317" stroke="none"/><text x="0" y="-5.71" text-anchor="middle" fill="' +
        hue +
        '" font-size="3" font-weight="700">' +
        (i ? 'East' : 'West') +
        '</text></g>'
      )
    })
    .join('')
  const bell = info.at
    ? '<g transform="translate(' +
      info.at.join(' ') +
      ')"><circle r="3.15" stroke="#9ff2fb" stroke-width=".38" fill="#082e37"/><use href="moon/glyphs.svg#bell" x="-2.49" y="-2.49" width="4.98" height="4.98" stroke-width="1.95" stroke="#c1faff"/></g>'
    : ''
  const result = info.by
    ? '<g transform="translate(' +
      x +
      ' ' +
      z +
      ')" stroke="#ff9971"><circle r="2.89" stroke-width=".36" fill="#4e1710"/><path d="M-1.26-1.26L1.26 1.26 M1.26-1.26L-1.26 1.26" stroke-width=".62"/></g>'
    : '<circle ' +
      circle(board.home[3], 3.42) +
      ' stroke="#85f4d6" stroke-width=".51"/><circle ' +
      circle(board.home[3], 1.06) +
      ' fill="#85f4d6"/>'
  return (
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    route +
    '" stroke="#171208" stroke-width="1.13"/><path d="' +
    route +
    '" stroke="#ffdb85" stroke-width=".605"/>' +
    result +
    lines +
    bell +
    '</g>'
  )
}
async function diagram() {
  const data = await fetch(media + 'drops.json')
  if (!data.ok) throw Error('missing run data')
  const board = await data.json()
  if (board.runs.length !== 353) throw Error('missing placements')
  const slider = $('#tick'),
    earlier = $('#earlier'),
    later = $('#later')
  const end = $('#end')
  let pending
  function permalink(t) {
    clearTimeout(pending)
    const ref = new URL(location)
    ref.searchParams.set('drop', t)
    ref.hash = 'bell'
    // Keep rapid slider scrubbing below browser history limits.
    const source = location.href
    pending = setTimeout(() => {
      if (location.href === source) history.replaceState(null, '', ref)
    }, 330)
  }
  function show(value, edit = true) {
    const t = String(value)
    const off = t === 'off'
    const row = off ? board.off : board.runs[t]
    if (!row) return
    const stamp = off ? 'No bell' : 'Tick ' + t + ' · ' + (Number(t) / board.hz).toFixed(3) + ' s'
    if (!off) slider.value = t
    slider.setAttribute('aria-valuetext', off ? 'No bell. Move to choose a placement.' : stamp)
    earlier.disabled = !off && value <= 0
    later.disabled = !off && value >= board.runs.length - 1
    slider.dataset.omit = String(off)
    pressed('[data-at]', 'at', t)
    $('#when').textContent = stamp
    $('#heard').textContent = off
      ? 'No bell'
      : ['Neither owl', 'West owl', 'East owl', 'Both owls'][row.heard[0]]
    $('#away').textContent = off ? 'No source' : row.distance[1][0].toFixed(2) + ' cm'
    end.textContent = (row.by ? row.by + ' · ' : 'Home · ') + (row.end / board.hz).toFixed(2) + ' s'
    end.classList.toggle('home', !row.by)
    $('#follow').href = 'moon/?drop=' + t
    $('#trace').innerHTML = plot(board, t)
    const goal = $('.footrow span:last-child')
    goal.textContent = row.by ? 'Capture' : 'Home'
    goal.classList.toggle('home', !row.by)
    if (edit) permalink(t)
  }
  const n = new URLSearchParams(location.search).get('drop')
  show(n === 'off' || (n !== null && Object.hasOwn(board.runs, n) && /^\d+$/.test(n)) ? n : '83', false)
  slider.addEventListener('input', () => show(slider.value))
  earlier.addEventListener('click', () => show(Math.max(0, Number(slider.value) - 1)))
  later.addEventListener('click', () => show(Math.min(board.runs.length - 1, Number(slider.value) + 1)))
  for (const el of all('[data-at]'))
    el.addEventListener('click', (e) => {
      if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return
      e.preventDefault()
      show(el.dataset.at)
    })
  $('.footrow').hidden = false
  $('#dataNote').hidden = true
  $('#try').hidden = false
  if (['#bell', '#compare', '#kit'].includes(location.hash)) $(location.hash).scrollIntoView()
}
cutPlayer()
comparisons()
diagram().catch(() => {
  $('#dataNote').hidden = false
})
