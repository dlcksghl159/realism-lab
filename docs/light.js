import {
  $,
  set,
  read,
  pad,
  report,
  data,
  group,
  options,
  pressed,
  signed,
  loadImage,
  wipe,
} from './bench.js'

function intro() {
  const plate = wipe('craft')
  let pair = read('pair', ['clay', 'pinhole', 'bands'], 'clay'),
    playing = false
  const film = $('film')
  const description = () =>
    ({
      clay: [
        'Clay',
        'Finish',
        'Most surfaces switch to a single matte finish. Glass, leaves and the bright exterior stay in place. This is a construction view.',
      ],
      pinhole: [
        'All in focus',
        '52 mm · ƒ/2.63',
        'Only depth of field changes. Look at the bottles on the shelf and the spoon at the front.',
      ],
      bands: [
        'Static rings',
        'Transport',
        'A procedural band texture and transported dye at the same instant. Both the initial pattern and its motion change.',
      ],
    })[pair]
  function draw() {
    const [left, right, caption] = description()
    const button = $('watch')
    $('craft').hidden = playing
    film.hidden = !playing
    pressed('reveals', playing ? null : pair)
    $('watchText').textContent = playing ? 'Back to stills' : 'Play film · 21s'
    button
      .querySelector('path')
      .setAttribute('d', playing ? 'M1 2h5v12H1zM9 2h5v12H9z' : 'M3 2v12l11-6z')
    $('storyNote').textContent = playing
      ? 'A silent Cycles film. Six shots, 630 frames at 30 fps. Steam and the crema flow are art-directed.'
      : caption
    if (!playing)
      plate
        .images(
          'reveal/' + pair + '.webp',
          'reveal/' + (pair === 'bands' ? 'transport' : 'morning') + '.webp',
          left,
          right,
        )
        .catch((e) => report('storyNote', e))
  }
  function show(value) {
    playing = value
    if (!value) film.pause()
    draw()
    if (value)
      film.play().catch((e) => {
        if (e.name !== 'AbortError' && playing)
          $('storyNote').textContent = 'Use the video controls or open the MP4.'
      })
  }
  $('watch').onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    show(!playing)
  }
  group('reveals', (key) => {
    pair = key
    set({ pair })
    show(false)
  })
  draw()
}
intro()

const f = (x) => Number(x).toFixed(4)
const percent = (node, v, places = 1) => {
  node.textContent = signed(v, places)
  node.dataset.sign = v < 0 ? 'good' : v > 0 ? 'bad' : 'same'
}
const label = (key) =>
  ({
    nearest: 'Nearest',
    blend: 'Weighted four',
    gray: 'Gray only',
    chrome: 'Chrome only',
    angle: 'Known angles',
    mean: 'All states',
    uniform: 'Equal four',
  })[key]

const crops = { room: [0, 0, 1152, 648], shadow: [720, 391, 432, 243], cup: [306, 344, 528, 297] }
async function windowTest() {
  const modes = ['nearest', 'blend', 'angle', 'gray', 'chrome']
  const info = await data('window')
  const panel = wipe('lightWipe')
  const ids = [22, 23, 24, 19, 20, 21, 16, 17, 18]
  let spread = read('spread', ['sharp', 'broad'], 'sharp'),
    bearing = read('bearing', ids, 20),
    model = read('model', modes, 'blend')
  let zoom = read('zoom', Object.keys(crops), 'room')
  const buttons = ids.map((id) => {
    const b = document.createElement('button')
    b.textContent = String(id)
    b.dataset.v = id
    $('bearings').append(b)
    return b
  })
  const failed = (e) => report('windowError', e)
  const degree = (x) => String(x).replace('-', '−') + '°'
  const coords = (r) => degree(r.azimuth) + ' / ' + degree(r.elevation)
  const caseById = (id) => info[spread].cases.find((r) => r.id === id)
  function draw() {
    const overall = info[spread],
      row = caseById(bearing)
    const path = 'window/' + spread + '/'
    const url = (x) => path + pad(x) + '.webp'
    const mark = (name) => path + pad(bearing) + '-' + name + '.webp'
    const candidate = row.methods[model],
      nearest = row.methods.nearest
    const source = model === 'nearest' ? url(nearest.weights[0][0]) : mark(model)
    pressed('spread', spread)
    pressed('bearings', bearing)
    buttons.forEach((b) => {
      const val = b.textContent + ' · ' + coords(caseById(+b.dataset.v))
      b.title = val
      b.setAttribute('aria-label', val)
    })
    $('coords').textContent = coords(row)
    $('model').value = model
    pressed('zooms', zoom)
    $('lightWipe').dataset.zoom = zoom
    pressed('smallSpread', spread)
    const drawPair = panel.begin(),
      region = crops[zoom],
      modeLabel = label(model)
    const render = (img) => (ctx) => ctx.drawImage(img, ...region, 0, 0, 1152, 648)
    Promise.all([source, url(bearing)].map(loadImage))
      .then(([a, b]) => {
        drawPair(render(a), render(b), modeLabel, 'Held out')
      })
      .catch(failed)
    $('miniGain').textContent = 'Full frame · ' + signed(candidate.log / nearest.log - 1)
    $('fullWindow').href = 'media/light/' + source
    for (const probe of ['gray', 'chrome'])
      $(probe + 'Probe').src = 'media/light/' + mark('meter-' + probe)
    $('states').replaceChildren(
      ...candidate.weights.map(([id, weight]) => {
        const a = document.createElement('a')
        const img = document.createElement('img')
        img.width = 1152
        img.height = 648
        img.src = 'media/light/' + url(id)
        img.alt = ''
        const b = document.createElement('b')
        b.textContent = 'N° ' + pad(id)
        a.href = img.src
        a.append(img, b, (weight * 100).toFixed(1) + '%')
        a.title = degree(-45 + 24 * (id % 4)) + ' / ' + degree(20 + 12 * Math.floor(id / 4))
        return a
      }),
    )
    percent($('winGain'), candidate.log / nearest.log - 1)
    $('logScore').textContent = f(candidate.log)
    $('edgeScore').textContent = f(candidate.edge)
    $('repeatScore').textContent = f(row.repeat.log)
    $('windowTotal').textContent = (100 * overall.median_gain.log).toFixed(1) + '%'
    $('windowSub').textContent =
      'Median log error drop. Improved in ' +
      overall.wins +
      ' of 9 directions at ' +
      (spread === 'sharp' ? '1°' : '32°') +
      '.'
    const uncertain = model !== 'nearest' && Math.abs(nearest.log - candidate.log) <= row.repeat.log
    $('windowNote').textContent = uncertain
      ? 'The difference from the nearest frame is within repeat error.'
      : model === 'angle'
        ? 'All four neighboring directions get equal weight.'
        : 'Open a source below to check its shadow. Lower error is better.'
  }
  function change() {
    set({ spread, bearing, model, zoom })
    draw()
  }
  group('zooms', (v) => {
    zoom = v
    change()
  })
  group('smallSpread', (v) => {
    spread = v
    change()
  })
  group('spread', (v) => {
    spread = v
    change()
  })
  group('bearings', (v) => {
    bearing = +v
    change()
  })
  $('model').onchange = (e) => {
    model = e.target.value
    change()
  }
  for (const extreme of ['best', 'worst'])
    $(extreme + 'Window').onclick = () => {
      model = 'blend'
      bearing = info[spread][extreme]
      change()
    }
  ;(() => {
    options('model', modes, label)
    draw()
  })()
}
windowTest().catch((e) => report('windowError', e))

async function mixed() {
  const info = await data('bounce'),
    candidates = ['angle', 'update', 'cheap', 'direct', 'fixed', 'full']
  const panel = wipe('mixWipe')
  const names = (k) =>
    ({
      angle: 'Four plates',
      update: 'Update · 16',
      cheap: 'Update · 4',
      direct: 'Direct only',
      fixed: 'Fixed fill',
      full: 'Full · 16',
      target: 'Held out',
    })[k]
  let diameter = read('diameter', ['sharp', 'broad'], 'sharp')
  let fixture = read(
    'fixture',
    info.sharp.rows.map((r) => r.id),
    20,
  )
  let left = read('left', candidates, 'angle'),
    right = read('right', [...candidates, 'target'], 'update')
  let crop = read('crop', Object.keys(crops), 'shadow')
  const failed = (e) => report('mixError', e)
  function draw() {
    const setOf = info[diameter]
    const r = setOf.rows.find((row) => row.id === fixture)
    const prefix = 'window/' + diameter + '/' + pad(fixture)
    const file = (k) => prefix + (k === 'target' && fixture < 25 ? '' : '-' + k) + '.webp'
    const region = crops[crop]
    const doDraw = panel.begin()
    const part = (img) => (ctx) => ctx.drawImage(img, ...region, 0, 0, 1152, 648)
    Promise.all([left, right].map((k) => loadImage(file(k))))
      .then(([a, b]) => {
        doDraw(part(a), part(b), names(left), names(right))
      })
      .catch(failed)
    $('mixWipe').dataset.zoom = crop
    $('mixSheet').href = 'media/light/' + file('target')
    $('mixLeft').value = left
    $('mixRight').value = right
    $('mixAt').value = fixture
    pressed('focusMixed', crop)
    pressed('sizeMixed', diameter)
    const a = r.scores[left],
      b = r.scores[right]
    const flag = b && left !== right && Math.abs(a.log - b.log) <= r.repeat.log
    $('mixNote').textContent = flag
      ? 'The gap is within repeat error.'
      : 'Repeat error · ' + f(r.repeat.log)
    if (b) percent($('mixGain'), b.log / a.log - 1)
    else {
      $('mixGain').textContent = '—'
      $('mixGain').dataset.sign = 'same'
    }
    for (const [k, field] of [
      ['log', 'Log'],
      ['edge', 'Edge'],
      ['bright', 'Bright'],
    ]) {
      $('mix' + field).textContent = f(a[k]) + ' / ' + (b ? f(b[k]) : '—')
    }
    const { comparisons: s, meets } = setOf.fresh
    const { wins, gain, unresolved } = s.angle
    $('mixMedian').textContent = signed(-gain.log)
    const size = diameter === 'sharp' ? '1°' : '32°'
    $('mixRate').textContent =
      'Median change in log error at ' +
      size +
      ' across 18 new directions. Lower in ' +
      wins.log +
      ' cases.'
    const score = meets ? 'All four goals passed. ' : 'The edge test failed. '
    const gap =
      unresolved.length === 0
        ? 'All 18 log differences exceeded repeat error. '
        : unresolved.length + ' log differences fell within repeat error. '
    const other =
      s.full.wins.log === 0
        ? 'Rendering the whole frame at 16 samples gave less log error than the update at all 18 new angles.'
        : 'The update beat a full 16-sample render on ' +
          s.full.wins.log +
          ' of 18, all 18 gaps within repeat error.'
    $('mixVerdict').textContent =
      score + ('Median edge error change was ' + signed(-gain.edge) + '. ') + gap + other
  }
  function change() {
    set({ diameter, fixture, left, right, crop })
    draw()
  }
  group('sizeMixed', (k) => {
    diameter = k
    change()
  })
  group('focusMixed', (k) => {
    crop = k
    change()
  })
  $('mixLeft').onchange = (e) => {
    left = e.target.value
    change()
  }
  $('mixRight').onchange = (e) => {
    right = e.target.value
    change()
  }
  $('mixAt').onchange = (e) => {
    fixture = +e.target.value
    change()
  }
  for (const key of ['Best', 'Worst', 'Reset'])
    $('mix' + key).onclick = () => {
      fixture = key === 'Reset' ? 20 : info[diameter].fresh.comparisons.angle[key.toLowerCase()]
      left = 'angle'
      right = 'update'
      change()
    }
  ;(() => {
    options('mixLeft', candidates, names)
    options('mixRight', [...candidates, 'target'], names)
    const rows = info[diameter].rows
    options(
      'mixAt',
      rows.map((r) => r.id),
      (id, i) =>
        (id < 25 ? 'Center' : 'Fresh') +
        ' ' +
        id +
        ' · ' +
        rows[i].azimuth +
        '° / ' +
        rows[i].elevation +
        '°',
    )
    draw()
  })()
}
mixed().catch((e) => report('mixError', e))

async function photos() {
  const info = await data('photographs')
  const rooms = Object.keys(info.data).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const numbers = Array.from({ length: 25 }, (_, i) => i)
  const isDirect = (i) => info.direct.includes(i)
  const roomName = (v) =>
    v.replace('everett_', '').replace(
      /^([a-z]+)(\d+)$/,
      (_, k, n) =>
        ({
          kitchen: 'Kitchen',
          living: 'Living',
          lobby: 'Lobby',
          dining: 'Dining',
        })[k] +
        ' ' +
        n,
    )
  const worst = info.summary.bounce.worst_case
  let room = read('view', rooms, worst.view),
    lamp = read('lamp', numbers, worst.light),
    stat = read('metric', info.metrics, 'log')
  const points = []
  const map = $('map')
  const change = (r) => r.e[1][0] / r.e[0][0] - 1
  const tag = (i) => (isDirect(i) ? 'Direct' : 'Bounce')
  const point = (v, i) =>
    roomName(v) + ' · ' + tag(i) + ' ' + pad(i) + ' · ' + signed(change(info.data[v][i]))
  for (const [j, v] of rooms.entries()) {
    for (const [i, r] of info.data[v].entries()) {
      const button = document.createElement('button')
      button.type = 'button'
      button.tabIndex = -1
      if (!j && isDirect(i)) button.className = 'direct'
      const vchange = change(r)
      const color = vchange > 0 ? [159, 52, 22] : [12, 93, 61]
      const alpha = Math.min(1, Math.pow(Math.abs(vchange) / 0.68, 0.67))
      button.style.setProperty(
        '--tone',
        'rgb(' +
          color.map((t, i) => Math.round(t * alpha + [221, 220, 206][i] * (1 - alpha))).join(' ') +
          ')',
      )
      const choose = (x, y) => {
        room = rooms[Math.max(0, Math.min(rooms.length - 1, y))]
        lamp = Math.max(0, Math.min(24, x))
        redraw(true)
        points[rooms.indexOf(room) * 25 + lamp].focus({ preventScroll: true })
      }
      button.onclick = () => choose(i, j)
      button.onkeydown = (e) => {
        const shifts = {
          ArrowLeft: [i - 1, j],
          ArrowRight: [i + 1, j],
          ArrowUp: [i, j - 1],
          ArrowDown: [i, j + 1],
          Home: [0, j],
          End: [24, j],
        }
        if (Object.hasOwn(shifts, e.key)) {
          e.preventDefault()
          choose(...shifts[e.key])
        }
      }
      map.append(button)
      points.push(button)
    }
  }
  const bars = info.methods.map((m, i) => {
    const row = document.createElement('div')
    const name = document.createElement('span')
    const track = document.createElement('b')
    const bar = document.createElement('i')
    const out = document.createElement('output')
    if (m === 'blend') row.className = 'marked'
    track.append(bar)
    track.setAttribute('aria-hidden', 'true')
    row.append(name, track, out)
    $('photoBars').append(row)
    return (scores, max) => {
      name.textContent = label(m)
      bar.style.width = (scores[i] / max) * 100 + '%'
      out.textContent = f(scores[i])
    }
  })
  let active
  function redraw(push = false) {
    if (push) set({ view: room, lamp, metric: stat })
    const r = info.data[room][lamp]
    for (const [id, value] of [
      ['room', room],
      ['lamp', lamp],
      ['stat', stat],
    ])
      $(id).value = value
    if (active) {
      active.tabIndex = -1
      active.setAttribute('aria-pressed', 'false')
    }
    active = points[rooms.indexOf(room) * 25 + lamp]
    active.tabIndex = 0
    active.setAttribute('aria-pressed', 'true')
    const scores = r.e.map((v) => v[info.metrics.indexOf(stat)])
    const high = Math.max(...scores)
    for (const fn of bars) fn(scores, high)
    percent($('photoGain'), scores[1] / scores[0] - 1)
    $('split').textContent = tag(lamp) + ' · Four vs one'
    $('pool').replaceChildren(
      ...r.p.map((id, j) => {
        const out = document.createElement('span'),
          ratio = document.createElement('i')
        ratio.textContent = (100 * r.w[j]).toFixed(1) + '%'
        out.append(pad(id), ratio)
        return out
      }),
    )
    $('oracle').textContent =
      'If the answer were known, the best single frame by log error would be ' +
      pad(r.oracle[0]) +
      ' (' +
      f(r.oracle[1]) +
      '). The four weights above use only probes.'
  }
  $('room').onchange = (e) => {
    room = e.target.value
    redraw(true)
  }
  $('lamp').onchange = (e) => {
    lamp = +e.target.value
    redraw(true)
  }
  $('stat').onchange = (e) => {
    stat = e.target.value
    redraw(true)
  }
  for (const [id, split, which] of [
    ['good', 'bounce', 'best_case'],
    ['poor', 'bounce', 'worst_case'],
    ['hard', 'direct', 'worst_case'],
  ]) {
    $(id).onclick = () => {
      const pick = info.summary[split][which]
      room = pick.view
      lamp = pick.light
      stat = 'log'
      redraw(true)
    }
  }
  ;(() => {
    options('room', rooms, roomName)
    options('lamp', numbers, pad)
    points.forEach((btn, k) => {
      btn.title = point(rooms[Math.floor(k / 25)], k % 25)
      btn.setAttribute('aria-label', btn.title)
    })
    redraw()
  })()
}
photos().catch((e) => report('archiveError', e))

function sample(images, index, w, h, columns = 7) {
  const [a, b] = images
  const tile = (ctx, img, k) =>
    ctx.drawImage(img, (k % columns) * w, Math.floor(k / columns) * h, w, h, 0, 0, w, h)
  return (ctx) => {
    tile(ctx, a, index)
    if (b != null) {
      ctx.globalAlpha = 0.5
      tile(ctx, b, index + (a === b ? 1 : 0))
      ctx.globalAlpha = 1
    }
  }
}
const treatment = (key) =>
  ({
    solid: 'Blocked',
    absent: 'No glass',
    bypass: 'Shadow bypass',
    thin: 'Thin proxy',
    path: 'Refractive paths',
    open: 'No clamp',
    clear: 'No clamp or filter',
    mnee: 'Shadow caustics',
    split: 'Smooth caps',
  })[key]
const description = (key) =>
  ({
    solid: 'The cover is visible. Refractive caustics are disabled, leaving much of the dial dark.',
    absent: 'Removing the cover also removes its reflections.',
    bypass: 'The cover remains visible but cannot block a shadow ray.',
    thin: 'Shadow rays go straight through the cover, losing a little energy at each surface.',
    path: 'Enable light paths that refract through the cover before hitting the face.',
    open: 'Keep the filtered glossy response. Remove the indirect brightness clamp.',
    clear: 'Remove both indirect clamping and glossy filtering.',
    mnee: 'Request manifold next event estimation. Two flat-shaded glass caps limit eligibility.',
    split:
      'Enable smooth shading at both caps while keeping the boundary sharp. The corner normals are unchanged.',
  })[key]

async function bench() {
  const info = await data('gauge')
  const modes = ['solid', 'absent', 'bypass', 'thin', 'path']
  const control = wipe('dial')
  let eye = read('eye', ['left', 'center', 'right'], 'center'),
    source = read('source', ['broad', 'small', 'grazing'], 'small')
  let method = read('glass', modes, 'solid'),
    precision = read('ref', ['deep', 'base'], 'deep'),
    seed = read('seed', info.precision.seeds, 411)
  const allSeeds = info.precision.seeds
  const failed = (e) => report('dialError', e)
  async function draw(push = false) {
    if (precision === 'base' || modes.indexOf(method) < 2) seed = 411
    if (push) set({ eye, source, glass: method, ref: precision, seed })
    const key = eye + '-' + source
    const suffix = seed === 411 ? '' : seed === 718 || seed === 1501 ? '-a' : '-b'
    const offset = seed === 411 ? 0 : [718, 3427].includes(seed) ? -2 : 1
    const urls = (s) => 'dial/' + key + s + '.png'
    const second = precision === 'deep'
    pressed('eyes', eye)
    pressed('lamps', source)
    pressed('precision', precision)
    $('treatment').value = method
    $('seed').value = seed
    $('seed').disabled = !second || modes.indexOf(method) < 2
    const render = control.begin()
    const images = await Promise.all((second ? ['', '-a', '-b'] : ['']).map((s) => loadImage(urls(s))))
    const test = sample(
      [images[['', '-a', '-b'].indexOf(suffix)]],
      modes.indexOf(method) + offset,
      304,
      304,
    )
    const ref = sample(second ? images.slice(1) : [images[0], images[0]], second ? 6 : 5, 304, 304)
    if (!render(test, ref, treatment(method), 'Reference')) return
    const row = second ? info.precision.cells[key] : info.base.cells[key]
    const scores = second ? row.trials[seed][method] : row[method]
    $('sheet').href = 'media/light/' + urls(suffix)
    $('faceErr').textContent = scores.face.toFixed(2)
    $('rimErr').textContent = scores.rim.toFixed(2)
    $('noiseErr').textContent = (second ? row.noise : row.noise.face).toFixed(2)
    $('cause').textContent =
      description(method) +
      (modes.indexOf(method) < 2 || !second ? ' Only seed 411 is available in this comparison.' : '')
  }
  function refresh() {
    draw(true).catch(failed)
  }
  group('eyes', (v) => {
    eye = v
    refresh()
  })
  group('lamps', (v) => {
    source = v
    refresh()
  })
  group('precision', (v) => {
    precision = v
    refresh()
  })
  $('seed').onchange = (e) => {
    seed = +e.target.value
    refresh()
  }
  $('treatment').onchange = (e) => {
    method = e.target.value
    refresh()
  }
  ;(() => {
    options('treatment', modes, treatment)
    options('seed', allSeeds, String)
    draw().catch(failed)
  })()
}
bench().catch((e) => report('dialError', e))

async function sun() {
  const info = await data('sun')
  const modes = ['thin', 'bypass', 'path', 'open', 'clear', 'mnee', 'split'],
    seeds = [113, 449, 823]
  const control = wipe('sunWipe')
  let method = read('sun', modes, 'path'),
    seed = read('random', seeds, 113),
    moment = read('instant', [20, 49, 81], 49)
  const failed = (e) => report('sunError', e)
  async function draw(push = false) {
    if (push) set({ sun: method, random: seed, instant: moment })
    pressed('moment', moment)
    $('sunMethod').value = method
    $('sunSeed').value = seed
    const render = control.begin()
    const key = 'sun/' + moment
    const main = await loadImage(key + '.png')
    const fixed = method === 'split'
    const source = fixed ? await loadImage(key + '-split.png') : main
    const index = fixed ? seeds.indexOf(seed) * 3 + 2 : seeds.indexOf(seed) * 6 + modes.indexOf(method)
    const test = sample([source], index, 320, 180, fixed ? 3 : 4)
    const ref = sample([main, main], 18, 320, 180, 4)
    if (!render(test, ref, treatment(method), 'Reference')) return
    const row = info.frames[moment]
    const scores = row.trials[seed][method]
    $('sunSheet').href = 'media/light/' + key + (fixed ? '-split' : '') + '.png'
    $('sunErr').textContent = scores.face.toFixed(2)
    $('sunBias').textContent = scores.bias.toFixed(2)
    $('sunNoise').textContent = row.noise.toFixed(2)
    const linear = info.energy.frames[moment]
    const formatted = (v) => (100 * v).toFixed(1) + '%'
    $('sunLinear').textContent = formatted(linear.trials[seed][method].mae)
    $('sunLinearNoise').textContent = formatted(linear.noise)
    $('sunReading').textContent = formatted(info.energy.median[method].mae)
    $('sunMethodCaption').textContent = treatment(method) + ' · Mean over three seeds per view.'
    $('sunExplain').textContent = description(method)
    $('sunResult').textContent =
      'The two checks disagree. Removing the clamp and glossy filter gave the lowest display error, 17.89 vs. 22.08 for the proxy. The proxy had lower linear error, 29.0% vs. 38.2%. The two display references disagree by 14.43, larger than the margin.'
  }
  function refresh() {
    draw(true).catch(failed)
  }
  group('moment', (v) => {
    moment = +v
    refresh()
  })
  $('sunMethod').onchange = (e) => {
    method = e.target.value
    refresh()
  }
  $('sunSeed').onchange = (e) => {
    seed = +e.target.value
    refresh()
  }
  ;(() => {
    options('sunMethod', modes, treatment)
    options('sunSeed', seeds, String)
    draw().catch(failed)
  })()
}
sun().catch((e) => report('sunError', e))

async function edit() {
  const info = await data('edit')
  const control = wipe('hdWipe')
  let take = read('take', info.frames, 42)
  const buttons = $('hdList')
  for (const n of info.frames) {
    const b = document.createElement('button')
    b.textContent = String(n)
    b.dataset.v = n
    buttons.append(b)
  }
  const failed = (e) => report('editError', e)
  async function draw() {
    const key = 'edit/' + take + '.png'
    const render = control.begin()
    $('hdAt').value = info.frames.indexOf(take)
    const title = 'Frame ' + take
    $('hdAt').setAttribute('aria-valuetext', title)
    $('hdN').value = take + ' / 89'
    pressed('hdList', take)
    const row = info.triples[take]
    $('hdThin').textContent = row ? row.thin.mae.toFixed(2) : '—'
    $('hdClear').textContent = row ? row.clear.mae.toFixed(2) : '—'
    $('hdNote').textContent = row
      ? 'Mean absolute RGB difference on a scale of 0–255. The comparison uses frames ' +
        (take - 1) +
        ' and ' +
        (take + 1) +
        '.'
      : 'No complete three-frame run here. Choose 41, 42, 43 or 49.'
    $('hdLink').href = 'media/light/' + key
    const strip = await loadImage(key)
    render(
      sample([strip], 0, 800, 800, 2),
      sample([strip], 1, 800, 800, 2),
      treatment('thin'),
      treatment('clear'),
    )
  }
  function pick(v) {
    take = v
    set({ take })
    draw().catch(failed)
  }
  group('hdList', (v) => pick(+v))
  $('hdAt').oninput = (e) => pick(info.frames[+e.target.value])
  ;(() => draw().catch(failed))()
}
edit().catch((e) => report('editError', e))

async function ink() {
  const info = await data('mount')
  const control = wipe('markWipe')
  let stamp = read('stamp', ['steam', 'side', 'bottle'], 'steam')
  function draw() {
    const file = 'mount/' + stamp + '-'
    pressed('carriers', stamp)
    const r = info.rows.find((row) =>
      stamp === 'steam'
        ? row.label === 'STEAM'
        : stamp === 'bottle'
          ? row.label === 'Nº  02' && row.carrier === 'Wrapped label.006'
          : row.label === 'BAR  05' && row.carrier === 'Enamel inlay',
    )
    const rows = r.modes
    const mm = (v) => v.toFixed(3).replace('-', '−')
    const range = (k) => mm(rows[k].min_mm) + ' … ' + mm(rows[k].max_mm)
    $('openGap').textContent = mm(rows.before.max_mm) + ' mm'
    $('rigidGap').textContent = range('rigid')
    $('wrapGap').textContent = range('projected')
    $('shutGap').textContent = range('seated')
    $('inkName').textContent = r.label + ' · back of mark'
    $('inkNote').textContent =
      'Final geometry · ' +
      rows.seated.samples.toLocaleString('en') +
      ' samples on the back of this mark.'
    $('inkCount').textContent = info.totals.before.passes + ' → ' + info.totals.seated.passes
    $('markImage').href = 'media/light/' + file + 'seated.webp'
    control
      .images(file + 'loose.webp', file + 'seated.webp', 'Loose', 'Seated')
      .catch((e) => report('inkError', e))
  }
  group('carriers', (v) => {
    stamp = v
    set({ stamp })
    draw()
  })
  draw()
}
ink().catch((e) => report('inkError', e))
