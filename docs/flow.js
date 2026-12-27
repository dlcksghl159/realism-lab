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
import { cpuSolver, gpuSolver, count, n, methods, exact } from './patterns.js'

const names = (k) =>
  ({
    bilinear: 'Bilinear',
    limited: 'MacCormack',
    bfecc: 'BFECC',
    inverse: 'Refined return',
    trace: 'Backtrace',
  })[k]
const flavors = ['bilinear', 'limited', 'bfecc', 'inverse']
const sign = (node, v, digits = 1) => {
  node.textContent = signed(v, digits)
  node.dataset.sign = v < 0 ? 'good' : v > 0 ? 'bad' : 'same'
}
function paint(canvas, values, error) {
  const context = canvas.getContext('2d', { alpha: false })
  const image = context.createImageData(n, n)
  for (let i = 0; i < values.length; i++) {
    const a = Math.min(1, Math.max(0, values[i] * (error ? 4 : 1)))
    const x = a ** 0.72
    const index = 4 * ((i % n) + n * (n - 1 - Math.floor(i / n)))
    image.data[index] = error ? 12 + 245 * Math.sqrt(x) : 17 + 230 * x
    image.data[index + 1] = error ? 22 + 76 * x : 29 + 192 * x
    image.data[index + 2] = error ? 20 + 38 * x : 24 + 133 * x
    image.data[index + 3] = 255
  }
  context.putImageData(image, 0, 0)
}

function solver() {
  const motions = ['shear', 'translation'],
    patterns = ['bands', 'ring', 'cross', 'seeds']
  let pattern = read('pattern', patterns, 'bands'),
    motion = read('motion', motions, 'shear'),
    residual = read('error', [0, 1], 0) === 1
  const steps = Array.from({ length: count + 1 }, (_, k) => k)
  let requested = read('step', steps, count),
    current = -1,
    latest = -1
  let sim,
    cache = [],
    playing = false,
    request = 0,
    lastTime = 0,
    waiting = false,
    forceCPU = false
  const glCanvas = document.createElement('canvas')
  glCanvas.width = n
  glCanvas.height = n
  function prepare() {
    if (!forceCPU) {
      try {
        const gl = glCanvas.getContext('webgl2', { alpha: false, antialias: false, depth: false })
        if (gl && gl.getExtension('EXT_color_buffer_float')) sim = gpuSolver(gl)
      } catch {
        forceCPU = true
      }
    }
    if (!sim) sim = cpuSolver()
    cache = []
    current = latest = -1
    $('samples').dataset.backend = sim.backend
    $('step').disabled = false
    $('transportPlay').disabled = false
  }
  function controls() {
    const play = $('transportPlay')
    play.setAttribute('aria-label', playing ? 'Pause' : 'Play')
    play
      .querySelector('path')
      .setAttribute('d', playing ? 'M2 2H6V14H2ZM10 2H14V14H10Z' : 'M3 2v12l11-6z')
    $('residual').setAttribute('aria-pressed', residual)
    $('residual').textContent = residual ? 'Show dye' : 'Show error'
    pressed('signal', pattern)
    pressed('motion', motion)
    if (!sim) return
    $('solverStatus').textContent =
      sim.backend +
      ' · ' +
      '160² grid. Values are mean absolute dye errors across all cells. ' +
      (residual
        ? 'The three estimates show error ×4. The exact field stays visible.'
        : 'The first field is evaluated directly at this step.')
  }
  function calculate(i) {
    if (cache[i]) return cache[i]
    if (current < 0 || current > i) {
      sim.reset(exact(pattern, motion, 0))
      current = 0
    }
    while (current < i) {
      sim.step(current, motion)
      current++
    }
    const fields = sim.snapshot()
    const truth = exact(pattern, motion, i)
    return (cache[i] = { truth, fields })
  }
  function render() {
    if (!sim) prepare()
    let output
    try {
      output = calculate(requested)
    } catch (e) {
      if (sim.backend === 'CPU') throw e
      forceCPU = true
      sim = null
      prepare()
      output = calculate(requested)
    }
    const { truth, fields } = output
    paint($('truth'), truth, false)
    for (const [j, x] of fields.entries()) {
      let total = 0
      const diff = new Float32Array(x.length)
      for (let k = 0; k < x.length; k++) {
        const d = Math.abs(x[k] - truth[k])
        total += d
        diff[k] = d
      }
      if (!Number.isFinite(total)) throw Error('Invalid shader output')
      const method = methods[j],
        error = total / x.length
      $(method + 'MAE').textContent = error.toFixed(5)
      $(method).dataset.mae = String(error)
      paint($(method), residual ? diff : x, residual)
    }
    $('step').value = requested
    $('stepOut').textContent = pad(requested) + ' / ' + count
    latest = requested
    $('samples').dataset.step = String(latest)
    $('samples').dataset.motion = motion
    $('samples').dataset.pattern = pattern
    controls()
  }
  function save() {
    set({ pattern, motion, step: requested, error: residual ? 1 : null })
  }
  function stop() {
    if (request) cancelAnimationFrame(request)
    request = 0
    playing = false
    controls()
  }
  function tick(time) {
    if (!playing) return
    if (time - lastTime >= 61) {
      lastTime = time
      requested = latest + 1
      render()
      if (requested >= count) {
        stop()
        save()
        return
      }
    }
    request = requestAnimationFrame(tick)
  }
  $('transportPlay').onclick = () => {
    if (playing) {
      stop()
      save()
      return
    }
    if (latest === count || latest < 0) {
      requested = 0
      render()
    }
    playing = true
    lastTime = performance.now()
    controls()
    request = requestAnimationFrame(tick)
  }
  $('step').oninput = (e) => {
    stop()
    requested = +e.target.value
    if (!waiting) {
      waiting = true
      requestAnimationFrame(() => {
        waiting = false
        render()
      })
    }
  }
  $('step').onchange = save
  $('residual').onclick = () => {
    residual = !residual
    render()
    save()
  }
  function choose() {
    stop()
    current = -1
    cache = []
    render()
    save()
  }
  group('signal', (v) => {
    pattern = v
    choose()
  })
  group('motion', (v) => {
    motion = v
    choose()
  })
  controls()
  glCanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    stop()
    sim = null
    forceCPU = true
    render()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) {
      stop()
      save()
    }
  })
  window.addEventListener('pagehide', (e) => {
    stop()
    if (!e.persisted) sim?.close()
  })
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          if (!sim) render()
        } else if (playing) {
          stop()
          save()
        }
      },
      { rootMargin: '350px' },
    )
    observer.observe($('transport'))
  } else render()
}
solver()

async function cost() {
  const summary = await data('transport')
  const sampled = await data('advect').catch(() => null)
  let size = read('grid', [512, 1024], 1024)
  let task = read('job', ['analytic', 'sampled'], 'analytic')
  function draw() {
    const revised = task === 'sampled'
    pressed('gridSize', size)
    pressed('jobs', task)
    if (revised && !sampled) {
      $('timing').replaceChildren()
      $('ratio').textContent = 'No timing data available.'
      $('timeNote').textContent = ''
      return
    }
    const { milliseconds, ratios } = (revised ? sampled : summary.gpu).overall[size]
    const solvers = revised ? ['bilinear', 'bfecc', 'inverse'] : methods
    const high = Math.max(...solvers.map((k) => milliseconds[k].p95))
    $('timing').replaceChildren(
      ...solvers.map((key) => {
        const passes = key === 'bilinear' ? 1 : key === 'limited' ? 2 : 3
        const row = document.createElement('div')
        const name = document.createElement('span')
        const track = document.createElement('div')
        const label = document.createElement('span')
        name.textContent = names(key) + ' · ' + passes + (passes === 1 ? ' pass' : ' passes')
        for (const type of ['median', 'p95']) {
          const bar = document.createElement('i')
          bar.style.width = (100 * milliseconds[key][type]) / high + '%'
          track.append(bar)
        }
        label.textContent =
          milliseconds[key].median.toFixed(3) + ' / ' + milliseconds[key].p95.toFixed(3) + ' ms'
        row.append(name, track, label)
        return row
      }),
    )
    $('timePlan').href =
      'https://github.com/dlcksghl159/realism-lab/blob/main/studies/light/' +
      (revised ? 'inverse' : 'transport') +
      '-gpu-plan.md'
    if (revised) {
      const ratio = ratios.inverse_vs_bfecc.median.toFixed(2)
      const times = sampled.sessions.map((s) => s[1024].milliseconds.inverse.p95.toFixed(3)).join(' / ')
      $('ratio').textContent =
        'The refined return took a median ' +
        ratio +
        '× the time of ordinary BFECC on the same sampled field.'
      $('timeNote').textContent =
        'The 1024² test checks each session for a median ratio ≤ 1.25 and p95 below 0.5 ms. Refined p95 by session was ' +
        times +
        ' ms. ' +
        (sampled.meets ? 'All three passed.' : 'At least one session missed the target.')
    } else {
      const x = ratios.bfecc_vs_bilinear.median.toFixed(2)
      const y = ratios.bfecc_vs_limited.median.toFixed(2)
      $('ratio').textContent =
        'In paired trials BFECC took a median ' +
        x +
        '× as long as bilinear and ' +
        y +
        '× as long as MacCormack.'
      $('timeNote').textContent =
        'Here the shader computes motion from a formula. The second test reads displacement and dye sources from a texture. Compare methods within a test.'
    }
  }
  group('gridSize', (v) => {
    size = +v
    set({ grid: size })
    draw()
  })
  group('jobs', (v) => {
    task = v
    set({ job: task })
    draw()
  })
  draw()
}
cost().catch((e) => report('restError', e))

async function cache() {
  const results = await data('cache')
  let life = read('data', ['keep', 'new'], 'keep'),
    tag = read('tag', ['tag', 'plain'], 'tag')
  const files = ['transport', 'bands', 'restored']
  let version = 0
  async function draw() {
    const stage = ++version
    const key = life + '-' + tag
    const values = results[key]
    pressed('lifetime', life)
    pressed('tag', tag)
    const images = await Promise.all(files.map((name) => loadImage('aba/' + key + '-' + name + '.webp')))
    if (stage !== version) return
    images.forEach((img, i) => {
      const el = $('aba' + i)
      el.src = img.src
      el.alt = ['Original foam', 'Requested rings', 'Restored foam'][i]
      $('delta' + i).textContent = i ? values[i === 1 ? 'change' : 'restore'].foam.toFixed(3) : '0.000'
    })
    $('cacheNote').textContent =
      life === 'keep'
        ? 'The change barely reached the image with persistent data on. A refresh tag alone did little here.'
        : 'Rebuilding made the rings visible. Switching back restored a close match to the original. The film rebuilds each frame.'
    $('cache').dataset.condition = key
  }
  const refresh = () => draw().catch((e) => report('restError', e))
  group('lifetime', (v) => {
    life = v
    set({ data: life })
    refresh()
  })
  group('tag', (v) => {
    tag = v
    set({ tag })
    refresh()
  })
  refresh()
}
cache().catch((e) => report('restError', e))

function creamTable(d) {
  let res = read('res', [128, 256, 512], 512),
    method = read('variant', flavors.slice(1), 'bfecc')
  function draw() {
    pressed('resolution', res)
    if (res !== 512 && method === 'inverse') method = 'bfecc'
    options('variant', res === 512 ? flavors.slice(1) : flavors.slice(1, 3), names)
    $('variant').value = method
    const revised = method === 'inverse'
    const scores = revised ? d.inverse.conditions.movie : d[res]
    const comparison = revised ? scores.original_rule.inverse : scores.pairs[method + '-bilinear']
    const change = comparison.gain
    for (const [label, key] of [
      ['inner', 'in'],
      ['outer', 'out'],
    ]) {
      const value = -change[label]
      $(label + 'Label').textContent = signed(value, 1)
      $(key + 'Circle').setAttribute('fill', value < 0 ? '#1d553c' : '#843b25')
    }
    sign($('globalDye'), -change.mae)
    $('whichDye').textContent =
      names(method) + ' vs. bilinear. ' + (comparison.meets ? 'Met the rule.' : 'Missed the rule.')
    $('candidate').textContent = names(method)
    $('cupTable').replaceChildren(
      ...Object.entries(scores.cases).map(([frame, v]) => {
        const row = document.createElement('tr')
        const x = v.scores.bilinear.inner,
          y = v.scores[method].inner
        const first = document.createElement('th')
        first.scope = 'row'
        first.textContent = frame
        const a = document.createElement('td'),
          b = document.createElement('td'),
          c = document.createElement('td')
        a.textContent = x.toFixed(6)
        b.textContent = y.toFixed(6)
        sign(c, y / x - 1)
        row.append(first, a, b, c)
        return row
      }),
    )
    const improvement = d.inverse.conditions.movie.paired.gain.inner
    const succ = Object.values(d.inverse.conditions).filter((k) => k.passes).length
    $('newResult').textContent =
      'Refining the return changed median core error by ' +
      signed(-improvement) +
      ' relative to film BFECC. ' +
      succ +
      ' of three flows met both checks. The movie retains the original method.'
  }
  group('resolution', (v) => {
    res = +v
    draw()
    set({ res, variant: method })
  })
  $('variant').onchange = (e) => {
    method = e.target.value
    draw()
    set({ res, variant: method })
  }
  draw()
}

async function cup() {
  const d = await data('crema')
  creamTable(d)
  const modes = ['full', 'macro', 'error']
  let subject = read('recipe', flavors, 'bilinear'),
    view = read('crop', modes, 'full')
  const frame = wipe('pour'),
    zoom = wipe('macro')
  const sheet = loadImage('crema/crop.png')
  const size = d.pixels.size
  const [w, h] = size
  function crop(img, i) {
    return (ctx) => ctx.drawImage(img, 0, h * i, w, h, 0, 0, w, h)
  }
  let revision = 0
  async function show() {
    const current = ++revision
    pressed('cupMode', subject)
    pressed('cremaViews', view)
    $('pour').hidden = view !== 'full'
    $('macro').hidden = view !== 'macro'
    $('errorField').hidden = view !== 'error'
    $('cupMAE').textContent = d.pixels.errors[subject].mae.toFixed(3) + ' / 255'
    $('cupCaption').textContent =
      view === 'full'
        ? 'Time 8 s. Identical grain, shader, camera and exposure. The right side follows the complete history of the flow.'
        : view === 'macro'
          ? 'The exact 660 × 278 crop used for scoring. The number is mean absolute RGB error from the backtrace.'
          : names(subject) + ' vs. backtrace. Absolute RGB difference ×8, clipped for display.'
    if (view === 'full') {
      await frame.images('crema/' + subject + '.png', 'crema/trace.png', names(subject), names('trace'))
    } else {
      const img = await sheet
      if (current !== revision) return
      const i = flavors.indexOf(subject) + 1
      if (view === 'macro') zoom.begin()(crop(img, i), crop(img, 0), names(subject), names('trace'))
      else {
        const ctx = $('errorField').getContext('2d', { alpha: false, willReadFrequently: true })
        crop(img, 0)(ctx)
        const a = ctx.getImageData(0, 0, w, h)
        crop(img, i)(ctx)
        const b = ctx.getImageData(0, 0, w, h)
        for (let k = 0; k < a.data.length; k++)
          if (k % 4 !== 3) b.data[k] = 8 * Math.abs(a.data[k] - b.data[k])
        ctx.putImageData(b, 0, 0)
      }
    }
    if (current === revision) {
      $('pourFrame').dataset.recipe = subject
      $('pourFrame').dataset.crop = view
    }
  }
  const refresh = () => show().catch((e) => report('cupError', e))
  group('cupMode', (v) => {
    subject = v
    set({ recipe: subject })
    refresh()
  })
  group('cremaViews', (v) => {
    view = v
    set({ crop: view })
    refresh()
  })
  refresh()
}
cup().catch((e) => report('cupError', e))

async function pixels() {
  const measured = await data('offsets')
  const w = 257,
    h = 193
  let device = read('device', ['hardware', 'swift'], 'hardware')
  let axis = read('axis', ['x+', 'x-', 'y+', 'y-'], 'x+')
  let exponent = read(
    'k',
    Array.from({ length: 14 }, (_, i) => 12 + i),
    18,
  )
  let rounded = read('round', [0, 1], 0) === 1
  function show() {
    pressed('backend', device)
    pressed('axis', axis)
    $('exponent').value = exponent
    $('round').checked = rounded
    const unit = '1 / ' + (2 ** exponent).toLocaleString('en-US')
    $('fraction').textContent = unit
    $('exponent').setAttribute('aria-valuetext', unit + ' texel')
    for (const name of ['absolute', 'relative']) {
      const key = [device, name + (rounded ? '_rounded' : '_truncated'), 'checker', axis, exponent].join(
        ',',
      )
      const row = measured.rows[key]
      const ctx = $(name).getContext('2d', { alpha: false })
      const img = ctx.createImageData(w, h)
      let total = 0
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const error = row.mask?.[axis[0] === 'x' ? i : j] === '1'
          if (error) total++
          const k = 4 * ((h - 1 - j) * w + i)
          const dark = ((i + j) % 2) * 6
          img.data[k] = error ? 248 : 25 + dark
          img.data[k + 1] = error ? 113 : 53 + dark
          img.data[k + 2] = error ? 47 : 44 + dark
          img.data[k + 3] = 255
        }
      if (total !== row.over) throw Error('Corrupt diagnostic')
      ctx.putImageData(img, 0, 0)
      $(name === 'absolute' ? 'absOver' : 'relOver').textContent =
        row.over.toLocaleString('en-US') + ' / 49,601'
    }
    $('maskNote').textContent =
      'Measurements replayed from one 257 × 193 test, with one bilinear step. The slider moves from larger to smaller displacements.'
    $('subpixel').dataset.key = [device, axis, exponent, +rounded].join('/')
  }
  function change() {
    show()
    set({ device, axis, k: exponent, round: +rounded })
  }
  group('backend', (v) => {
    device = v
    change()
  })
  group('axis', (v) => {
    axis = v
    change()
  })
  $('exponent').oninput = (e) => {
    exponent = +e.target.value
    change()
  }
  $('round').onchange = (e) => {
    rounded = e.target.checked
    change()
  }
  show()
}
pixels().catch((e) => report('maskNote', e))
