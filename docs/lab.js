import { scenes } from './scenes.js'
import { startMotion, configureMotion } from './motion.js'

const $ = (q) => document.querySelector(q)
const $$ = (q) => Array.from(document.querySelectorAll(q))
const repo = 'https://github.com/dlcksghl159/realism-lab'
const el = (tag, cls, text) => {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text != null) node.textContent = text
  return node
}
const icon = (id) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'ic')
  svg.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#' + id)
  svg.append(use)
  return svg
}
const href = (node, url) => {
  node.href = url
  return node
}
const params = new URLSearchParams(location.search)
let scene = Object.keys(scenes).includes(params.get('scene')) ? params.get('scene') : 'bar'
let which = Math.max(
  0,
  scenes[scene].modes.findIndex((pair) => pair[0] + '_' + pair[1] === params.get('pair')),
)
let hidden = false,
  reverse = false,
  zoomed = false,
  large = false,
  request = 0
let probes = [],
  active = null,
  notebook = [],
  evidence,
  selected = 'diagonal_parquet',
  page = 0
const label = (node, text) => node.setAttribute('aria-label', text)
const data = async (path) => {
  const r = await fetch(path)
  if (!r.ok) throw Error(path + ' ' + r.status)
  return r.json()
}
function urlState() {
  const url = new URL(location.href)
  url.searchParams.delete('lang')
  url.searchParams.set('scene', scene)
  const m = scenes[scene].modes[which]
  url.searchParams.set('pair', m[0] + '_' + m[1])
  history.replaceState(null, '', url)
}
function prepare() {
  $('#query').placeholder = 'Search a technique or creator'
  setMenu(false)
  present()
  filters()
  list()
  if (evidence) chart()
  studies()
  refreshProbes()
  refreshGrain()
  configureMotion()
  for (const key of ['ground', 'light', 'flow']) $('#' + key + 'Entry').href = key + '.html?lang=en'
  explainLive()
}
function setMenu(v) {
  $('#jump').classList.toggle('open', v)
  $('#menuBtn').setAttribute('aria-expanded', String(v))
  $('#menuBtn use').setAttribute('href', v ? '#close' : '#menu')
}
$('#menuBtn').onclick = () => setMenu(!$('#jump').classList.contains('open'))
$$('nav a').forEach((link) => (link.onclick = () => setMenu(false)))
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.nav')) setMenu(false)
})

const slider = $('#scrub'),
  stage = $('#stage'),
  viewer = $('#stillViewer')
function split(n) {
  slider.value = n
  stage.style.setProperty('--pos', slider.value + '%')
  slider.setAttribute('aria-valuetext', 'Left ' + slider.value + ' percent')
}
slider.oninput = () => split(slider.value)
function zoom(value) {
  zoomed = value
  stage.style.setProperty('--scale', zoomed ? '2' : '1')
  $('#zoomStill').textContent = zoomed ? '1×' : '2×'
  $('#zoomStill').setAttribute('aria-pressed', String(zoomed))
  label($('#zoomStill'), zoomed ? 'Reset zoom' : 'Zoom 2×')
}
$('#zoomStill').onclick = () => {
  zoom(!zoomed)
  loadImages()
}
stage.ondblclick = (e) => {
  const r = stage.getBoundingClientRect()
  stage.style.setProperty(
    '--center',
    [((e.clientX - r.x) * 100) / r.width + '%', ((e.clientY - r.y) * 100) / r.height + '%'].join(' '),
  )
  zoom(!zoomed)
  loadImages()
}
function enlarge(v) {
  large = v
  viewer.classList.toggle('enlarged', v)
  $('#full use').setAttribute('href', large ? '#close' : '#expand')
  label($('#full'), large ? 'Close enlarged view' : 'Enlarge comparison')
  for (const node of $$('.header,.scene-tabs,#details,.manifest,.section,footer')) node.inert = large
  loadImages()
  if (v) slider.focus({ preventScroll: true })
  else $('#full').focus({ preventScroll: true })
}
$('#full').onclick = () => enlarge(!large)
viewer.onclick = (e) => {
  if (e.target === viewer && large) enlarge(false)
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    setMenu(false)
    if (large) enlarge(false)
  }
})
const small = matchMedia('(max-width: 750px)')
small.addEventListener('change', loadImages)
async function loadImages() {
  const ticket = ++request
  stage.setAttribute('aria-busy', 'true')
  const m = scenes[scene].modes[which]
  const variants = reverse ? [m[1], m[0]] : [m[0], m[1]]
  const suffix = small.matches && !large && !zoomed ? '-sm.webp' : '.webp'
  const pending = variants.map((variant) => {
    const item = new Image()
    item.src =
      scene === 'bar'
        ? 'media/light/' + (variant.startsWith('steam-') ? 'mount/' : 'reveal/') + variant + '.webp'
        : 'media/' + scene + '-' + variant + suffix
    return item
  })
  const status = $('#imageStatus')
  status.textContent = 'Loading matched captures…'
  status.hidden = true
  const timer = setTimeout(() => {
    if (ticket === request) status.hidden = false
  }, 120)
  try {
    await Promise.all(pending.map((im) => im.decode()))
    if (ticket !== request) return
    for (const [i, id] of ['#imageA', '#imageB'].entries()) $(id).src = pending[i].src
    status.hidden = true
  } catch {
    if (ticket === request) {
      status.hidden = false
      status.textContent = 'Image unavailable. Reload this page.'
    }
  } finally {
    clearTimeout(timer)
    if (ticket === request) stage.setAttribute('aria-busy', 'false')
  }
}
function present() {
  const item = scenes[scene],
    m = item.modes[which]
  const index = Object.keys(scenes).indexOf(scene)
  const single =
    scene === 'bar'
      ? which === 1
      : !((scene === 'street' && which === 0) || (scene === 'desk' && which === 0))
  $('#studyType').textContent =
    '0' + (index + 1) + '  /  ' + (single ? 'Isolated change' : 'Combined changes')
  $('#studyTitle').textContent = item.title
  $('#studyPoint').textContent = hidden
    ? 'Choose a side before revealing the labels. Which surface tells you more about the light?'
    : m[5]
  $('#limitation').textContent = hidden
    ? 'Sides are randomized. A visual check cannot measure physical accuracy.'
    : m[8]
  $('#contrast').replaceChildren(...item.modes.map((group, i) => new Option(group[2], String(i))))
  $('#contrast').value = String(which)
  const cafe = scene === 'bar'
  const lang = 'en'
  const target = [
    'light.html?lang=' + lang + '#window',
    'light.html?lang=' + lang + '&pair=pinhole#story',
    'flow.html?lang=' + lang + '#story',
    'light.html?lang=' + lang + '#marks',
  ]
  $('#shot').textContent =
    'Cycles · ' +
    (cafe && which === 2 ? '92 mm · 160 spp' : cafe && which === 3 ? '108 mm · 128 spp' : item.shot)
  $('#method').href = cafe ? target[which] : repo + '/tree/main/studies/cycles#' + scene
  $('#method span').textContent = cafe ? 'Explore the experiment' : 'Capture recipe'
  $('.film-time').textContent = cafe ? '00:21' : '00:18'
  stage.style.setProperty('--center', cafe && which > 1 ? '50% 49%' : item.region)
  $$('.scene-tabs [data-scene]').forEach((node) =>
    node.setAttribute('aria-pressed', String(node.dataset.scene === scene)),
  )
  ;['A', 'B'].forEach((side, i) => {
    const k = reverse ? 1 - i : i
    const term = hidden ? 'Hidden' : m[3 + k]
    $('#tag' + side).replaceChildren(el('b', '', side), el('span', '', term))
    $('#condition' + side).textContent = hidden ? 'Select Reveal to see the method' : m[6 + k]
    $('#image' + side).alt = side + ' · ' + item.title + ' · ' + (hidden ? term : m[6 + k])
  })
  $('#blind').textContent = hidden ? 'Reveal' : 'Blind test'
  $('#blind').setAttribute('aria-pressed', String(hidden))
  zoom(zoomed)
  split(slider.value)
  loadImages()
}
function select(name, i) {
  scene = name
  which = i
  hidden = false
  reverse = false
  zoom(false)
  split(scene === 'desk' ? 67 : scene === 'bar' && which === 0 ? 36 : 48)
  present()
  urlState()
}
$$('[data-scene]').forEach((node) => (node.onclick = () => select(node.dataset.scene, 0)))
$('#contrast').onchange = (e) => select(scene, Number(e.target.value))
$('#blind').onclick = () => {
  hidden = !hidden
  if (hidden) {
    reverse = Math.random() < 0.5
    split(50)
  }
  present()
}
const film = $('#filmDialog'),
  player = $('#reel')
film.setAttribute('aria-label', 'Realism Lab')
$('#showFilm').onclick = () => {
  const morning = scene === 'bar'
  const src = morning ? 'media/light/morning-shift.mp4' : 'media/realism-lab.mp4'
  if (player.getAttribute('src') !== src) player.src = src
  player.poster = morning ? 'media/light/reveal/morning.webp' : 'media/desk-mapped-sm.webp'
  $('#filmDialog .note').textContent = morning
    ? 'Morning shift · A silent 21-second Cycles film. The first shot follows the pressure needle. The remaining five follow one extraction.'
    : 'Silent · Control on the left, treatment on the right. Three shots show the camera, a forest floor and rain on paving.'
  film.showModal()
  player.currentTime = 0
  player.play().catch(() => {})
}
$('#closeFilm').onclick = () => film.close()
film.addEventListener('close', () => player.pause())
film.onclick = (e) => {
  if (e.target === film) film.close()
}

function explainLive() {
  const enabled = Object.fromEntries($$('#toggles input').map((el) => [el.value, el.checked]))
  const notes = []
  if (!enabled.normal) notes.push('Normal detail is off. Check the grip.')
  if (!enabled.rough) notes.push('Roughness is fixed at 0.5.')
  if (!enabled.metal) notes.push('Mapped parts are dielectric.')
  if (!enabled.linear)
    notes.push(
      enabled.metal || enabled.rough
        ? 'The packed data is intentionally decoded as sRGB.'
        : 'Enable a packed channel to see the decoding error.',
    )
  if (!enabled.contact) notes.push('The static occlusion bake is off. Look below the lens.')
  if (!notes.length)
    notes.push(
      'The model stays fixed. The table uses baked ambient occlusion and a real-time direct shadow.',
    )
  $('#shaderNote').textContent = notes.join(' ')
  active?.update(enabled)
}
const gl = $('#gl'),
  sun = $('#sun'),
  magnify = $('#magnify')
$('#load').onclick = async () => {
  const button = $('#load')
  button.disabled = true
  $('#liveStatus').textContent = 'Loading studio and maps…'
  try {
    const { mount } = await import('./live/viewer.min.js')
    gl.hidden = false
    active = await mount(gl)
    $('.load3d').hidden = true
    $('#livePreview').hidden = true
    $('#rig').disabled = false
    $('#glHint').hidden = false
    gl.focus({ preventScroll: true })
    explainLive()
  } catch {
    gl.hidden = true
    button.disabled = false
    $('#liveStatus').textContent =
      'Could not load WebGL 2 or the model. The still comparisons work independently.'
  }
}
gl.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  $('#shaderNote').textContent = 'Graphics context lost. Reload to restart this viewer.'
})
gl.onkeydown = (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    active?.turn(e.key === 'ArrowRight' ? 0.12 : -0.12)
  }
}
$('#toggles').onchange = explainLive
sun.oninput = () => {
  $('#sunAngle').textContent = sun.value + '°'
  active?.light(+sun.value)
}
magnify.oninput = () => {
  $('#zoomLevel').textContent = (+magnify.value).toFixed(2) + '×'
  active?.zoom(+magnify.value)
}
$('#reset3D').onclick = () => {
  active?.home()
  $$('#toggles input').forEach((x) => (x.checked = true))
  sun.value = -48
  magnify.value = 1
  sun.oninput()
  magnify.oninput()
  explainLive()
}

function pct(value) {
  return (value < 0 ? '−' : '+') + Math.abs(value).toFixed(2) + '%'
}
function chart() {
  const enabled = $('#outlier').checked
  const included = evidence.filter((m) => enabled || m.id !== 'diagonal_parquet')
  const sums = included.reduce((a, m) => [a[0] + m.base, a[1] + m.test], [0, 0])
  const total = sums[0],
    delta = 100 * (sums[1] / total - 1)
  const wins = included.filter((m) => m.test < m.base).length
  const losses = included.length - wins
  $('#nSamples').textContent = 'N = ' + included.length
  $('#change').textContent = pct(delta)
  $('#changeCopy').textContent = enabled
    ? 'Average error drops sharply, but 35 of 64 materials get worse. Remove the floor and watch the sign change.'
    : 'On the other 63 surfaces, the same adjustment slightly increases average error. Test the material you plan to ship.'
  $('#won').textContent = wins + ' improved'
  $('#lost').textContent = losses + ' regressed'
  if (!included.some((m) => m.id === selected)) selected = included[0].id
  const matrix = $('#matrix')
  matrix.replaceChildren()
  function inspect(m) {
    selected = m.id
    const name = m.id.replaceAll('_', ' ')
    $('#materialInfo').textContent =
      name +
      ' · ' +
      'error ' +
      pct(100 * (m.test / m.base - 1)) +
      ' · ' +
      'baseline share ' +
      ((100 * m.base) / total).toFixed(2) +
      '%'
    matrix
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.material === selected)))
  }
  evidence.forEach((m) => {
    const b = el('button', m.test < m.base ? 'better' : 'worse')
    b.dataset.material = m.id
    if (!enabled && m.id === 'diagonal_parquet') {
      b.className = 'absent'
      b.disabled = true
    }
    b.title = m.id.replaceAll('_', ' ') + ' · ' + pct(100 * (m.test / m.base - 1))
    b.setAttribute('aria-label', b.title)
    b.onclick = b.onfocus = () => inspect(m)
    b.onmouseenter = () => {
      if (!b.disabled) inspect(m)
    }
    matrix.append(b)
  })
  inspect(included.find((m) => m.id === selected))
}
$('#outlier').onchange = () => {
  if ($('#outlier').checked) selected = 'diagonal_parquet'
  chart()
}
function studies() {
  const rows = [
    [
      'sweep',
      '01 / 48 ' + 'materials',
      'Four samples, one pixel',
      'With a moving light, quadrant shading reduced both error measures on 48 of 48 materials on average. At the coarser footprint alone it worked on 38.',
    ],
    [
      'foliage',
      '02 / 25 ' + 'masks',
      'A fuller leaf can be wrong',
      'Fitting the cutoff restored overall coverage. Local occupancy error increased in 110 of 150 mask and mip pairs.',
    ],
    [
      'intake',
      '03 / 521 glTF',
      'Check the alpha path',
      'We found 95 alpha paths to inspect. For 92, the provider listed an opacity-related key. A visual check is still needed.',
    ],
    [
      'reflect',
      '04 / 53 ' + 'measured materials',
      'Move the light sideways',
      'Hold the sample count at 24. A different layout reduced off-plane scaled error on 50 materials. See all four spheres below.',
    ],
    [
      'runtime',
      '05 / WebGL 2',
      'Time the shader',
      'Three fragment shaders share a matched light sequence. GPU timers measure isolated passes after 108 reference checks.',
    ],
    [
      'discovery',
      '06 / 3,735 DOI',
      'Beyond the top papers',
      'A seeded sample surfaced 285 candidates absent from the highly cited set. We screened titles and abstracts with the same patterns.',
    ],
  ]
  $('#studies').replaceChildren(
    ...rows.map(([id, type, title, copy]) => {
      const card = el('article', 'study')
      const link = href(el('a', 'under', 'Reproduce'), repo + '/tree/main/studies/' + id)
      link.append(icon('ext'))
      card.append(el('div', 'mono', type), el('h3', '', title), el('p', '', copy), link)
      return card
    }),
  )
}
const topics = {
  all: 'All topics',
  material: 'Materials',
  light: 'Light & shadows',
  world: 'Environment',
  geometry: 'Geometry',
  camera: 'Camera & image',
  character: 'Characters',
  motion: 'Motion',
  runtime: 'Performance',
  combat: 'Combat',
  input: 'Controls',
  access: 'Accessibility',
  interface: 'Interface & HUD',
  feedback: 'Game feel',
}
const kinds = {
  all: 'All sources',
  krclip: 'Korean clip',
  clip: 'English clip',
  article: 'Article excerpt',
  talk: 'Talk overview',
  abstract: 'Abstract excerpt',
  book: 'Book excerpt',
  guide: 'Technical notes',
  paper: 'Paper excerpt',
  report: 'Project or player report',
}
function filters() {
  for (const [id, items] of [
    ['topic', topics],
    ['kind', kinds],
  ]) {
    const menu = $('#' + id),
      value = menu.value || 'all'
    menu.replaceChildren(
      ...Object.entries(items)
        .filter(
          ([key]) =>
            key === 'all' || notebook.some((x) => x[id === 'topic' ? 'topic' : 'scope'] === key),
        )
        .map(([key, name]) => new Option(name, key)),
    )
    menu.value = Array.from(menu.options).some((option) => option.value === value) ? value : 'all'
  }
}
function list() {
  if (!notebook.length) return
  const topic = $('#topic').value,
    kind = $('#kind').value
  const terms = $('#query').value.trim().toLowerCase().split(/\s+/)
  const result = notebook.filter(
    (r) =>
      (topic === 'all' || r.topic === topic) &&
      (kind === 'all' || r.scope === kind) &&
      terms.every((word) => r.needle.includes(word)),
  )
  const pages = Math.max(1, Math.ceil(result.length / 6))
  page = Math.max(0, Math.min(pages - 1, page))
  $('#count').textContent = result.length + ' / ' + notebook.length + ' notes'
  $('#notes').replaceChildren(
    ...result.slice(page * 6, page * 6 + 6).map((r) => {
      const item = el('li'),
        link = href(el('a'), r.href)
      const author = el('span', 'attribution'),
        prompt = el('span', 'prompt')
      author.append(
        el('b', '', r.source),
        el('small', '', kinds[r.scope] + (r.lang ? ' · ' + r.lang.toUpperCase() : '')),
      )
      prompt.append(el('span', 'topic', topics[r.topic]), el('span', '', r.en))
      link.append(author, prompt, icon('ext'))
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      item.append(link)
      return item
    }),
  )
  if (!result.length)
    $('#notes').append(el('li', 'empty', 'No matches. Try a shorter phrase or clear the filters.'))
  $('#pageNum').textContent = String(page + 1) + ' / ' + pages
  $('#prev').disabled = page === 0
  $('#next').disabled = page >= pages - 1
}
for (const node of $$('.library-controls select,.library-controls input'))
  node.oninput = () => {
    page = 0
    list()
  }
$('#clear').onclick = () => {
  $('#query').value = ''
  $('#topic').value = 'all'
  $('#kind').value = 'all'
  page = 0
  list()
  $('#query').focus()
}
function flip(delta) {
  page += delta
  list()
  if ($('.library-controls').getBoundingClientRect().top < 0)
    $('.library-controls').scrollIntoView({ block: 'start' })
}
$('#prev').onclick = () => flip(-1)
$('#next').onclick = () => flip(1)
$$('.copy').forEach(
  (button) =>
    (button.onclick = async () => {
      const code = $('#' + button.dataset.copy)
      try {
        await navigator.clipboard.writeText(code.textContent)
      } catch {
        const range = document.createRange()
        range.selectNodeContents(code)
        const selected = window.getSelection()
        selected.removeAllRanges()
        selected.addRange(range)
        if (!document.execCommand('copy')) {
          button.querySelector('span').textContent = 'Select and copy'
          return
        }
      }
      const done = 'Copied'
      $('#copied').textContent = button.dataset.copy + ' ' + done
      button.querySelector('span').textContent = done
      setTimeout(() => (button.querySelector('span').textContent = 'Copy'), 1600)
    }),
)

const probeNames = {
  acrylic_felt_green: 'Green felt',
  aniso_brushed_aluminium_1: 'Brushed aluminium',
  aniso_miro_7: 'Miro 7',
  aniso_sari_silk_2color: 'Two-tone silk',
  aniso_copper_sheet: 'Copper sheet',
  aniso_metallic_paper_gold: 'Gold metallic paper',
  aniso_metallic_paper_copper: 'Copper metallic paper',
  aniso_morpho_melenaus: 'Morpho',
  aniso_green_pvc: 'Green PVC',
  cardboard: 'Cardboard',
  cc_green_malachite: 'Green Malachite',
  leaf_maple: 'Maple leaf',
  paper_blue: 'Blue paper',
  paper_green: 'Green paper',
  paper_red: 'Red paper',
  paper_white: 'White paper',
  paper_yellow: 'Yellow paper',
  satin_blue: 'Blue satin',
  cm_military_green: 'Military Green',
  vch_frozen_amethyst: 'Frozen Amethyst',
}
function probeLabel(k) {
  return probeNames[k]
    ? probeNames[k]
    : k
        .replace(/^aniso_/, '')
        .replaceAll('_', ' ')
        .replace(/\b[a-z]/g, (x) => x.toUpperCase())
}
function refreshProbes() {
  const list = $('#probe')
  if (!probes.length) return
  const id = list.value || params.get('material') || 'cc_green_malachite'
  list.replaceChildren(...probes.map((x) => new Option(probeLabel(x.id), x.id)))
  list.disabled = false
  list.value = probes.some((x) => x.id === id) ? id : 'cc_green_malachite'
  showProbe()
}
function showProbe() {
  const probe = probes.find((x) => x.id === $('#probe').value)
  if (!probe) return
  const side = $('#direction').value === 'side'
  const dimension = $('#direction').value + $('#metric').value
  const scores = probe[dimension]
  const title = probeLabel(probe.id)
  const current = scores[2] < scores[1]
  const pct = Math.abs(100 * (scores[2] / scores[1] - 1)).toFixed(1)
  const direction = side ? 'off-plane' : 'in-plane'
  const won = probes.filter((x) => x[dimension][2] < x[dimension][1]).length
  const ref =
    'Compared with the three-angle fit, adding side light lowered this error on ' +
    won +
    ' of ' +
    probes.length +
    ' materials.'
  $('#probeResult').textContent =
    title + ' · ' + pct + '% ' + (current ? 'less' : 'more') + ' ' + direction + ' error'
  $('#probeNote').textContent = ref + ' ' + 'Each fit uses one fixed sample layout.'
  $$('#probeRail .probe-thumb').forEach((el, i) => {
    el.style.backgroundImage = 'url("media/probes/' + probe.id + '.webp")'
    if (i > 0) {
      const n = scores[i - 1]
      el.parentNode.lastElementChild.textContent =
        'Error ' + (n >= 100 ? n.toFixed(1) : n >= 0.001 ? n.toPrecision(3) : n.toExponential(2))
    }
  })
}
$('#probe').onchange = () => {
  showProbe()
  const url = new URL(location.href)
  url.searchParams.set('material', $('#probe').value)
  history.replaceState(null, '', url)
}
$('#direction').onchange = $('#metric').onchange = showProbe
data('probes.json')
  .then((rows) => {
    const ids = [
      'cc_green_malachite',
      'acrylic_felt_green',
      'aniso_brushed_aluminium_1',
      'leaf_maple',
      'paper_blue',
      'aniso_miro_7',
    ]
    probes = [
      ...ids.map((id) => rows.find((x) => x.id === id)),
      ...rows.filter((x) => !ids.includes(x.id)),
    ]
    refreshProbes()
  })
  .catch(() => {
    $('#probeResult').textContent = 'Material data unavailable. See the study below.'
  })
let grain = {}
function setMode(directional, save = false) {
  $('#lightLab').hidden = directional
  $('#grainLab').hidden = !directional
  $('#grainMode').setAttribute('aria-pressed', String(directional))
  $('#lightMode').setAttribute('aria-pressed', String(!directional))
  if (save) {
    const url = new URL(location.href)
    if (directional) url.searchParams.set('study', 'direction')
    else url.searchParams.delete('study')
    url.hash = 'materials'
    history.replaceState(null, '', url)
  }
}
$('#lightMode').onclick = () => setMode(false, true)
$('#grainMode').onclick = () => setMode(true, true)
setMode(params.get('study') === 'direction')

function refreshGrain() {
  const ids = Object.keys(grain)
  if (!ids.length) return
  const pick = $('#brush')
  const id = pick.value || params.get('brush') || params.get('material')
  pick.replaceChildren(...ids.map((x) => new Option(probeLabel(x), x)))
  pick.value = ids.includes(id) ? id : 'aniso_brushed_aluminium_1'
  pick.disabled = false
  showGrain()
}

function showGrain() {
  const id = $('#brush').value,
    count = $('#budget').value,
    key = $('#score').value
  if (!Object.hasOwn(grain, id)) return
  const row = grain[id][count],
    [rx, ry, axis] = row.fit,
    numbers = row[key]
  const broader = (axis + 90) % 180
  const delta = (a, b) => {
    const pct = Math.abs(100 * (b / a - 1)).toFixed(1)
    return `${pct}% ${b < a ? 'lower' : 'higher'}`
  }
  const both = (index) =>
    Object.values(grain).filter((x) =>
      ['shape', 'scaled'].every((metric) => x[count][metric][index] < x[count][metric][0]),
    ).length
  const label = key === 'shape' ? 'shape error' : key === 'scaled' ? 'scaled error' : 'linear error'
  const title = probeLabel(id)
  $('#grainResult').textContent = `${title} · ${label} ${delta(numbers[0], numbers[1])}`
  $('#grainNote').textContent =
    `The directional fit is ${delta(numbers[0], numbers[1])} than equal widths on this measure. Turning its axis by 90° makes the error ${delta(numbers[1], numbers[2])} than the fitted direction.`
  $('#grainParams').textContent =
    `Roughness ${rx.toFixed(2)} × ${ry.toFixed(2)} · broad axis ${broader}° from tangent`
  $('#grainScope').textContent =
    `At ${count} samples, ${both(1)} of 8 materials improved in both shape and scaled error. Limiting the fit to the two known axes helped on ${both(3)} of 8. Scores come from separate light sweeps around the mirror direction. The spheres share one studio light field.`
  $$('#grainRail .probe-thumb').forEach((node, i) => {
    node.style.backgroundImage = `url("media/direction/${id}-${count}.webp")`
    if (i) node.parentNode.lastElementChild.textContent = 'Error ' + numbers[i - 1].toPrecision(3)
  })
}
for (const selector of ['#brush', '#budget', '#score'])
  $(selector).onchange = () => {
    showGrain()
    const url = new URL(location.href)
    for (const key of ['brush', 'budget', 'score']) url.searchParams.set(key, $('#' + key).value)
    url.searchParams.set('study', 'direction')
    url.hash = 'materials'
    history.replaceState(null, '', url)
  }
data('direction.json')
  .then((rows) => {
    grain = rows
    for (const key of ['budget', 'score']) {
      const node = $('#' + key)
      if (Array.from(node.options).some((option) => option.value === params.get(key)))
        node.value = params.get(key)
    }
    refreshGrain()
  })
  .catch((error) => {
    console.error(error)
    $('#grainResult').textContent = 'Open the study for the material results.'
  })

prepare()
startMotion()
data('data.json')
  .then((rows) => {
    evidence = rows
    chart()
  })
  .catch(() => {
    $('#changeCopy').textContent = 'Open the measurement ledger linked below.'
    $('#outlier').disabled = true
  })
data('notebook.json')
  .then((rows) => {
    notebook = rows.map((r) => ({
      ...r,
      needle: [r.source, r.en, r.tag, r.keywords || '', topics[r.topic], r.lang || '']
        .join(' ')
        .toLowerCase(),
    }))
    // Show one entry from each collection on the opening page.
    const picks = ['n34', 'n113', 'n175', 'n45', 'n200', 'n99']
    notebook = [
      ...picks.map((id) => notebook.find((r) => r.id === id)).filter(Boolean),
      ...notebook.filter((r) => !picks.includes(r.id)),
    ]
    filters()
    list()
  })
  .catch(() => {
    $('#notes').append(
      el('li', 'empty', 'Could not load the notebook. Reload the page or open the repository.'),
    )
  })
