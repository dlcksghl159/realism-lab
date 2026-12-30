(() => {
  const id = key => document.getElementById(key)
  const lessons = Object.keys(Tracks.choices), drives = Object.keys(Tracks.ends)
  const rules = ['life', 'timer', 'travel', 'both', 'lugs', 'position', 'fifo', 'cells']
  const locale = id('locale'), slider = id('time')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const url = new URL(location.href)
  const initial = url.searchParams.get('lang')
  let lang = Object.keys(YardWords).includes(initial) ? initial : 'en'
  let lesson = lessons.includes(url.hash.slice(1)) ? url.hash.slice(1) : 'reach'
  let run = Tracks.choices[lesson][0], dose = 3, side = 1
  let time = Tracks.ends[run], cut, limit, passes, words, number, timer
  let playTo = 0, request = 0

  const cards = ['a','b'].map((key, i) => {
    const button = id(key)
    const fields = Array.from({length:3}, () => {
      const pair = document.createElement('span')
      const label = document.createElement('span'), value = document.createElement('span')
      label.className = 'label'
      value.className = 'value'
      pair.append(label, ' ', value)
      button.querySelector('.metrics').append(pair)
      return {label, value}
    })
    const zoom = id(i ? 'zoomB' : 'zoomA')
    button.onclick = zoom.onclick = () => { side = i; draw() }
    return {button, zoom, fields, band:button.querySelector('canvas')}
  })

  for (let m = 0; m <= 7; ++m) {
    const mark = document.createElement('span')
    mark.style.left = 100 * (336 + 160*m) / 1664 + '%'
    mark.textContent = m + (m === 0 ? ' m' : '')
    document.querySelector('.ruler').append(mark)
  }

  function setText(el, text) {
    if (el.textContent !== text) el.textContent = text
  }
  function hint(el, text) {
    el.setAttribute('aria-label', text)
    el.title = text
  }
  function options(el, keys, names, key) {
    el.replaceChildren(...keys.map((k,i) => new Option(names[i], k)))
    el.value = key
  }
  function nameOf(pass) {
    return words.rules[rules.indexOf(pass.key)]
  }
  function translate() {
    words = YardWords[lang]
    document.documentElement.lang = lang
    document.title = words.head[0] + ' · Realism Lab'
    number = new Intl.NumberFormat(lang, {minimumFractionDigits:1,maximumFractionDigits:2})
    timer = new Intl.NumberFormat(lang, {minimumFractionDigits:2})
    locale.value = lang
    id('localeValue').textContent = locale.selectedOptions[0].text
    hint(locale, words.head[2])
    for (const [i, key] of ['title','subtitle',null,'caseLabel','driveLabel','factorLabel'].entries()) {
      if (key) id(key).textContent = words.head[i]
    }
    options(id('lesson'), lessons, words.cases, lesson)
    options(id('drive'), drives, words.drives, run)
    for (const [i,key] of ['reset','prev',null,null,'next'].entries()) {
      if (key) hint(id(key), words.act[i])
    }
    id('cut').textContent = words.act[5]
    id('age').textContent = words.act[6]
    slider.setAttribute('aria-label', words.act[7])
    id('choices').setAttribute('aria-label', words.act[8])
    id('badge').setAttribute('aria-label', words.act[8])
    for (const [i,key] of ['how','read','keys'].entries()) id(key).textContent = words.help[i]
    describe()
    draw()
  }

  function describe() {
    id('caseValue').textContent = id('lesson').selectedOptions[0].text
    id('driveValue').textContent = id('drive').selectedOptions[0].text
    id('why').textContent = words.why[lessons.indexOf(lesson)]
      .replace('{k}', dose).replace('{d}', dose*2)
    for (const b of document.querySelectorAll('[data-dose]')) {
      b.setAttribute('aria-pressed', Number(b.dataset.dose) === dose)
    }
    cards.forEach(({button,zoom,fields}, i) => {
      hint(zoom, zoom.textContent + ' · ' + nameOf(passes[i]))
      button.querySelector('strong').textContent = nameOf(passes[i])
      button.querySelector('.lifetime').textContent = words.labels[0] + ' ' + passes[i].life/20 + ' s'
      fields.forEach(({label}, j) => { label.textContent = words.labels[j+1] })
    })
    id('playText').textContent = words.act[playTo ? 3 : 2]
    id('playIcon').setAttribute('d', playTo ? 'M5 4h5v16H5ZM14 4h5v16h-5Z' : 'M6 4l14 8-14 8Z')
  }

  function draw() {
    const frames = passes.map(p => Tracks.frame(p, time))
    const f = frames[side], letter = side ? 'B' : 'A'
    KilnArt.render(id('lane'), passes[side], f)
    cards.forEach(({button,zoom,fields,band}, i) => {
      const {last, total, units} = frames[i]
      const selected = button.getAttribute('aria-pressed') === 'true'
      if (selected !== (i === side)) {
        button.setAttribute('aria-pressed', i === side)
        zoom.setAttribute('aria-pressed', i === side)
      }
      KilnArt.band(band, frames[i])
      setText(fields[0].value, last === null ? words.labels[4] : number.format(last/100) + ' m')
      setText(fields[1].value, String(total))
      setText(fields[2].value, String(units))
    })
    const stamp = timer.format(time/20) + ' s'
    slider.value = time
    slider.setAttribute('aria-valuetext', stamp)
    setText(id('timer'), stamp)
    const result = words.result.replace('{x}', number.format(f.x/100))
      .replace('{a}', f.ink.slice(0,35).filter(a => a >= 10).length)
      .replace('{b}', f.ink.slice(35).filter(a => a >= 10).length)
    setText(id('result'), result)
    const subject = letter + ' · ' + nameOf(passes[side])
    id('lane').setAttribute('aria-label', words.scene + ' ' + subject)
    if (!playTo) setText(id('announce'), subject + ' · ' + stamp + ' · ' + result)
  }

  function stop() {
    if (request) cancelAnimationFrame(request)
    playTo = request = 0
  }
  function seek(t) {
    stop()
    time = Math.max(0, Math.min(limit, t))
    describe()
    draw()
  }
  function play(end) {
    stop()
    playTo = end
    const start = time, step = motion.matches ? 100 : 50
    let base
    const advance = stamp => {
      if (base === undefined) base = stamp
      const tick = Math.min(playTo, start + Math.floor((stamp - base)/step))
      if (tick >= playTo) return seek(playTo)
      if (time !== tick) {
        time = tick
        draw()
      }
      request = requestAnimationFrame(advance)
    }
    describe()
    draw()
    request = requestAnimationFrame(advance)
  }
  function prepare(atCut) {
    stop()
    passes = Tracks.pair(lesson, run, dose)
    cut = passes[0].end
    limit = cut + Math.max(...passes.map(p => p.life))
    slider.max = limit
    time = atCut ? cut : Math.min(time, limit)
    translate()
  }
  function share() {
    url.hash = lesson
    url.searchParams.set('lang', lang)
    // Standalone local files may decline address bar updates.
    try { history.replaceState(null, '', url) } catch {}
  }
  locale.onchange = () => {
    lang = locale.value
    translate()
    share()
  }
  id('lesson').onchange = e => {
    lesson = e.target.value
    run = Tracks.choices[lesson][0]
    prepare(true)
    share()
  }
  id('drive').onchange = e => {
    run = e.target.value
    prepare(time === cut)
  }
  for (const b of document.querySelectorAll('[data-dose]')) {
    b.onclick = () => {
      dose = Number(b.dataset.dose)
      prepare(time === cut)
    }
  }
  id('play').onclick = () => {
    if (playTo) return seek(time)
    if (time >= cut) time = 0
    play(cut)
  }
  id('reset').onclick = () => seek(0)
  id('prev').onclick = () => seek(time - 1)
  id('next').onclick = () => seek(time + 1)
  id('cut').onclick = () => seek(cut)
  id('age').onclick = () => {
    if (time < cut || time === limit) time = cut
    play(limit)
  }
  slider.oninput = () => seek(Number(slider.value))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playTo) seek(time)
  })
  prepare(true)
})()
