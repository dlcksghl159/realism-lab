import { scenes } from './scenes.js'
import { startMotion, motionLanguage } from './motion.js'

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
let ko = (params.get('lang') || navigator.language || 'en').toLowerCase().startsWith('ko')
let scene = Object.keys(scenes).includes(params.get('scene')) ? params.get('scene') : 'desk'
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
const t = (en, kr) => (ko ? kr : en)
const local = (x) => t(...x)
const label = (node, en, kr) => node.setAttribute('aria-label', t(en, kr))
const data = async (path) => {
  const r = await fetch(path)
  if (!r.ok) throw Error(path + ' ' + r.status)
  return r.json()
}
const translated = $$('[data-ko]').map((node) => [node, node.textContent])
const labelled = $$('[data-label-ko]').map((node) => [node, node.getAttribute('aria-label')])
function urlState() {
  const url = new URL(location.href)
  url.searchParams.set('lang', t('en', 'ko'))
  url.searchParams.set('scene', scene)
  const m = scenes[scene].modes[which]
  url.searchParams.set('pair', m[0] + '_' + m[1])
  history.replaceState(null, '', url)
}
function chooseLanguage() {
  document.documentElement.lang = t('en', 'ko')
  document.title = t(
    'Realism Lab — Interactive 3D studies and an open agent skill',
    'Realism Lab — 3D 사실감 비교 실험과 오픈소스 스킬',
  )
  for (const [node, original] of translated) node.textContent = t(original, node.dataset.ko)
  for (const [node, original] of labelled)
    node.setAttribute('aria-label', t(original, node.dataset.labelKo))
  $('#language').textContent = t('한국어', 'English')
  $('#language').lang = t('ko', 'en')
  $('#query').placeholder = t('Search a technique or creator', '기법 또는 제작자 검색')
  setMenu(false)
  present()
  filters()
  list()
  if (evidence) chart()
  studies()
  refreshProbes()
  refreshGrain()
  motionLanguage()
  $('#groundEntry').href = 'ground.html?lang=' + t('en', 'ko')
  explainLive()
}
$('#language').onclick = () => {
  ko = !ko
  chooseLanguage()
  urlState()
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
  slider.setAttribute(
    'aria-valuetext',
    t('Left ' + slider.value + ' percent', '왼쪽 ' + slider.value + '%'),
  )
}
slider.oninput = () => split(slider.value)
function zoom(value) {
  zoomed = value
  stage.style.setProperty('--scale', zoomed ? '2' : '1')
  $('#zoomStill').textContent = zoomed ? '1×' : '2×'
  $('#zoomStill').setAttribute('aria-pressed', String(zoomed))
  label($('#zoomStill'), zoomed ? 'Reset zoom' : 'Zoom 2×', zoomed ? '확대 해제' : '2배로 확대')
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
  label(
    $('#full'),
    large ? 'Close enlarged view' : 'Enlarge comparison',
    large ? '크게 보기 닫기' : '비교 크게 보기',
  )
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
    item.src = 'media/' + scene + '-' + variant + suffix
    return item
  })
  const status = $('#imageStatus')
  status.textContent = t('Loading matched captures…', '비교 이미지 불러오는 중…')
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
      status.textContent = t(
        'Image unavailable. Reload this page.',
        '이미지를 불러오지 못했습니다. 다시 열어 주세요.',
      )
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
  const single = !((scene === 'street' && which === 0) || (scene === 'desk' && which === 0))
  $('#studyType').textContent =
    '0' +
    (index + 1) +
    '  /  ' +
    (single ? t('Isolated change', '단일 비교') : t('Combined changes', '복합 비교'))
  $('#studyTitle').textContent = local(item.title)
  $('#studyPoint').textContent = hidden
    ? t(
        'Choose a side before revealing the labels. Which surface tells you more about the light?',
        '먼저 한쪽을 골라 보세요. 어느 쪽에서 빛과 재질이 더 잘 느껴지나요?',
      )
    : local(m[5])
  $('#limitation').textContent = hidden
    ? t(
        'Sides are randomized. A visual check cannot measure physical accuracy.',
        '좌우를 무작위로 정했습니다. 선호만으로 물리적 정확도를 판단할 수 없습니다.',
      )
    : local(m[8])
  $('#contrast').replaceChildren(...item.modes.map((group, i) => new Option(local(group[2]), String(i))))
  $('#contrast').value = String(which)
  $('#shot').textContent = 'Cycles · ' + item.shot
  $('#method').href = repo + '/tree/main/studies/cycles#' + scene
  stage.style.setProperty('--center', item.region)
  $$('.scene-tabs [data-scene]').forEach((node) =>
    node.setAttribute('aria-pressed', String(node.dataset.scene === scene)),
  )
  ;['A', 'B'].forEach((side, i) => {
    const k = reverse ? 1 - i : i
    const term = hidden ? t('Hidden', '비공개') : local(m[3 + k])
    $('#tag' + side).replaceChildren(el('b', '', side), el('span', '', term))
    $('#condition' + side).textContent = hidden
      ? t('Select Reveal to see the method', '공개 버튼으로 확인')
      : local(m[6 + k])
    $('#image' + side).alt = side + ' · ' + local(item.title) + ' · ' + (hidden ? term : local(m[6 + k]))
  })
  $('#blind').textContent = hidden ? t('Reveal', '공개') : t('Blind test', '블라인드')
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
  split(scene === 'desk' ? 67 : 48)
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
  if (!player.getAttribute('src')) player.src = 'media/realism-lab.mp4'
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
  if (!enabled.normal)
    notes.push(t('Normal detail is off. Check the grip.', '노멀 맵을 껐습니다. 손잡이를 살펴보세요.'))
  if (!enabled.rough) notes.push(t('Roughness is fixed at 0.5.', '거칠기를 0.5로 고정했습니다.'))
  if (!enabled.metal)
    notes.push(t('Mapped parts are dielectric.', '텍스처 부품을 비금속으로 바꿨습니다.'))
  if (!enabled.linear)
    notes.push(
      enabled.metal || enabled.rough
        ? t(
            'The packed data is intentionally decoded as sRGB.',
            '패킹된 맵을 의도적으로 sRGB로 읽었습니다.',
          )
        : t(
            'Enable a packed channel to see the decoding error.',
            '거칠기 또는 금속성 맵을 켜야 해석 오류가 보입니다.',
          ),
    )
  if (!enabled.contact)
    notes.push(
      t(
        'The static occlusion bake is off. Look below the lens.',
        '탁자 차폐 맵을 껐습니다. 렌즈 아래를 확인하세요.',
      ),
    )
  if (!notes.length)
    notes.push(
      t(
        'The model stays fixed. The table uses baked ambient occlusion and a real-time direct shadow.',
        '모델은 고정돼 있습니다. 바닥의 차폐는 미리 계산했고 직접광 그림자는 실시간입니다.',
      ),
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
  $('#liveStatus').textContent = t('Loading studio and maps…', '조명과 텍스처를 불러오는 중…')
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
    $('#liveStatus').textContent = t(
      'Could not load WebGL 2 or the model. The still comparisons work independently.',
      'WebGL 2 또는 모델을 불러올 수 없습니다. 위 비교 이미지는 따로 볼 수 있습니다.',
    )
  }
}
gl.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  $('#shaderNote').textContent = t(
    'Graphics context lost. Reload to restart this viewer.',
    '그래픽 연결이 끊겼습니다. 새로고침해 주세요.',
  )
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
    ? t(
        'Average error drops sharply, but 35 of 64 materials get worse. Remove the floor and watch the sign change.',
        '평균 오차는 크게 줄었지만 64개 중 35개는 오히려 나빠졌습니다. 마루를 빼면 부호가 바뀝니다.',
      )
    : t(
        'On the other 63 surfaces, the same adjustment slightly increases average error. Test the material you plan to ship.',
        '나머지 63개에서는 같은 보정으로 평균 오차가 조금 커졌습니다. 실제로 쓸 재질을 따로 시험하세요.',
      )
  $('#won').textContent = t(wins + ' improved', wins + '개 개선')
  $('#lost').textContent = t(losses + ' regressed', losses + '개 악화')
  if (!included.some((m) => m.id === selected)) selected = included[0].id
  const matrix = $('#matrix')
  matrix.replaceChildren()
  function inspect(m) {
    selected = m.id
    const name = m.id.replaceAll('_', ' ')
    $('#materialInfo').textContent =
      name +
      ' · ' +
      t('error ', '오차 ') +
      pct(100 * (m.test / m.base - 1)) +
      ' · ' +
      t('baseline share ', '기준 오차 비중 ') +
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
      '01 / 48 ' + t('materials', '재질'),
      t('Four samples, one pixel', '한 픽셀 안의 네 표본'),
      t(
        'With a moving light, quadrant shading reduced both error measures on 48 of 48 materials on average. At the coarser footprint alone it worked on 38.',
        '광원을 움직이자 네 구역을 나눠 계산한 방법이 재질별 평균에서 48개 모두의 두 오차를 줄였습니다. 큰 묶음에서는 38개만 개선됐습니다.',
      ),
    ],
    [
      'foliage',
      '02 / 25 ' + t('masks', '마스크'),
      t('A fuller leaf can be wrong', '면적과 형태의 차이'),
      t(
        'Fitting the cutoff restored overall coverage. Local occupancy error increased in 110 of 150 mask and mip pairs.',
        '기준값을 맞추면 전체 면적이 비슷해져도 모양이 달라집니다. 마스크와 축소 단계 150개 조합 중 110개는 위치별 오차가 커졌습니다.',
      ),
    ],
    [
      'intake',
      '03 / 521 glTF',
      t('Check the alpha path', '사라진 투명도'),
      t(
        'We found 95 alpha paths to inspect. For 92, the provider listed an opacity-related key. A visual check is still needed.',
        '95개 파일에서 투명도 입력을 확인할 필요가 있었습니다. 이 중 92개는 별도 관련 항목이 있었습니다. 실제 결함 여부는 화면에서 다시 확인해야 합니다.',
      ),
    ],
    [
      'reflect',
      '04 / 53 ' + t('measured materials', '실측 재질'),
      t('Move the light sideways', '옆쪽 조명의 효과'),
      t(
        'Hold the sample count at 24. A different layout reduced off-plane scaled error on 50 materials. See all four spheres below.',
        '표본 24개 중 절반의 조명 위치를 바꾸니 평면 밖에서 재질 50개의 보정 오차가 줄었습니다. 아래에서 구체를 비교해 보세요.',
      ),
    ],
    [
      'runtime',
      '05 / WebGL 2',
      t('Time the shader', '셰이더 실행 시간'),
      t(
        'Three fragment shaders share a matched light sequence. GPU timers measure isolated passes after 108 reference checks.',
        '108개 지점에서 값을 검증한 뒤 같은 조명 경로로 세 가지 셰이더를 실행했습니다. GPU에서 그리기에 쓴 시간만 측정합니다.',
      ),
    ],
    [
      'discovery',
      '06 / 3,735 DOI',
      t('Beyond the top papers', '인용 순위가 놓친 후보'),
      t(
        'A seeded sample surfaced 285 candidates absent from the highly cited set. We screened titles and abstracts with the same patterns.',
        '동일한 검색식으로 제목과 초록을 검토했습니다. 무작위 표본에서 인용 상위 목록에 없던 후보 285개를 찾았습니다.',
      ),
    ],
  ]
  $('#studies').replaceChildren(
    ...rows.map(([id, type, title, copy]) => {
      const card = el('article', 'study')
      const link = href(el('a', 'under', t('Reproduce', '재현 방법')), repo + '/tree/main/studies/' + id)
      link.append(icon('ext'))
      card.append(el('div', 'mono', type), el('h3', '', title), el('p', '', copy), link)
      return card
    }),
  )
}
const topics = {
  all: ['All topics', '모든 주제'],
  material: ['Materials', '재질'],
  light: ['Light & shadows', '빛과 그림자'],
  world: ['Environment', '환경'],
  geometry: ['Geometry', '모델과 형상'],
  camera: ['Camera & image', '카메라와 화질'],
  character: ['Characters', '인물과 반응'],
  motion: ['Motion', '움직임'],
  runtime: ['Performance', '성능'],
}
const kinds = {
  all: ['All sources', '모든 자료'],
  krclip: ['Korean clip', '한국어 자막 구간'],
  clip: ['English clip', '영어 자막 구간'],
  article: ['Article excerpt', '기사 문단'],
  talk: ['Talk overview', '강연 개요'],
  abstract: ['Abstract excerpt', '초록 일부'],
  book: ['Book excerpt', '기술서 일부'],
  guide: ['Technical notes', '기술 자료'],
  paper: ['Paper excerpt', '논문 일부'],
  report: ['Developer report', '개발자 기록'],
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
        .map(([key, name]) => new Option(local(name), key)),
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
  $('#count').textContent = result.length + ' / ' + notebook.length + t(' notes', '개 자료')
  $('#notes').replaceChildren(
    ...result.slice(page * 6, page * 6 + 6).map((r) => {
      const item = el('li'),
        link = href(el('a'), r.href)
      const author = el('span', 'attribution'),
        prompt = el('span', 'prompt')
      author.append(
        el('b', '', r.source),
        el('small', '', local(kinds[r.scope]) + (r.lang ? ' · ' + r.lang.toUpperCase() : '')),
      )
      prompt.append(el('span', 'topic', local(topics[r.topic])), el('span', '', t(r.en, r.ko)))
      link.append(author, prompt, icon('ext'))
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      item.append(link)
      return item
    }),
  )
  if (!result.length)
    $('#notes').append(
      el(
        'li',
        'empty',
        t(
          'No matches. Try a shorter phrase or clear the filters.',
          '일치하는 항목이 없습니다. 검색어를 줄이거나 필터를 초기화해 보세요.',
        ),
      ),
    )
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
          button.querySelector('span').textContent = t('Select and copy', '선택 후 복사')
          return
        }
      }
      const done = t('Copied', '복사 완료')
      $('#copied').textContent = button.dataset.copy + ' ' + done
      button.querySelector('span').textContent = done
      setTimeout(() => (button.querySelector('span').textContent = t('Copy', '복사')), 1600)
    }),
)

const probeNames = {
  acrylic_felt_green: ['Green felt', '초록 펠트'],
  aniso_brushed_aluminium_1: ['Brushed aluminium', '브러시드 알루미늄'],
  aniso_miro_7: ['Miro 7', '미로 7'],
  aniso_sari_silk_2color: ['Two-tone silk', '두 가지 색 실크'],
  aniso_copper_sheet: ['Copper sheet', '구리 판'],
  aniso_metallic_paper_gold: ['Gold metallic paper', '금색 금속지'],
  aniso_metallic_paper_copper: ['Copper metallic paper', '구릿빛 금속지'],
  aniso_morpho_melenaus: ['Morpho', '모르포나비'],
  aniso_green_pvc: ['Green PVC', '초록 PVC'],
  cardboard: ['Cardboard', '골판지'],
  cc_green_malachite: ['Green Malachite', '그린 말라카이트'],
  leaf_maple: ['Maple leaf', '단풍잎'],
  paper_blue: ['Blue paper', '파란 종이'],
  paper_green: ['Green paper', '초록 종이'],
  paper_red: ['Red paper', '빨간 종이'],
  paper_white: ['White paper', '흰 종이'],
  paper_yellow: ['Yellow paper', '노란 종이'],
  satin_blue: ['Blue satin', '파란 새틴'],
  cm_military_green: ['Military Green', '밀리터리 그린'],
  vch_frozen_amethyst: ['Frozen Amethyst', '프로즌 애머시스트'],
}
function probeLabel(k) {
  return probeNames[k]
    ? local(probeNames[k])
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
  const direction = side ? t('off-plane', '평면 밖에서') : t('in-plane', '같은 평면에서')
  const won = probes.filter((x) => x[dimension][2] < x[dimension][1]).length
  const ref = t(
    'Compared with the three-angle fit, adding side light lowered this error on ' +
      won +
      ' of ' +
      probes.length +
      ' materials.',
    '시선 세 각도만 쓴 경우와 비교하면 옆쪽 빛을 추가했을 때 ' +
      probes.length +
      '개 중 ' +
      won +
      '개에서 이 오차가 줄었습니다.',
  )
  $('#probeResult').textContent = t(
    title + ' · ' + pct + '% ' + (current ? 'less' : 'more') + ' ' + direction + ' error',
    title + ' · ' + direction + ' 오차 ' + pct + '% ' + (current ? '감소' : '증가'),
  )
  $('#probeNote').textContent =
    ref +
    ' ' +
    t('Each fit uses one fixed sample layout.', '세 방식 모두 표본 배치를 하나로 고정했습니다.')
  $$('#probeRail .probe-thumb').forEach((el, i) => {
    el.style.backgroundImage = 'url("media/probes/' + probe.id + '.webp")'
    if (i > 0) {
      const n = scores[i - 1]
      el.parentNode.lastElementChild.textContent =
        t('Error ', '오차 ') +
        (n >= 100 ? n.toFixed(1) : n >= 0.001 ? n.toPrecision(3) : n.toExponential(2))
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
    $('#probeResult').textContent = t(
      'Material data unavailable. See the study below.',
      '재질 데이터를 불러오지 못했습니다. 아래 실험 원문을 확인해 주세요.',
    )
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
    return t(`${pct}% ${b < a ? 'lower' : 'higher'}`, `${pct}% ${b < a ? '감소' : '증가'}`)
  }
  const both = (index) =>
    Object.values(grain).filter((x) =>
      ['shape', 'scaled'].every((metric) => x[count][metric][index] < x[count][metric][0]),
    ).length
  const label =
    key === 'shape'
      ? t('shape error', '모양 오차')
      : key === 'scaled'
        ? t('scaled error', '밝기 보정 오차')
        : t('linear error', '선형 오차')
  const title = probeLabel(id)
  $('#grainResult').textContent = `${title} · ${label} ${delta(numbers[0], numbers[1])}`
  $('#grainNote').textContent = t(
    `The directional fit is ${delta(numbers[0], numbers[1])} than equal widths on this measure. Turning its axis by 90° makes the error ${delta(numbers[1], numbers[2])} than the fitted direction.`,
    `결에 따라 폭을 따로 맞췄을 때의 변화입니다. 여기서 결만 90° 돌리면 오차가 ${delta(numbers[1], numbers[2])}합니다.`,
  )
  $('#grainParams').textContent = t(
    `Roughness ${rx.toFixed(2)} × ${ry.toFixed(2)} · broad axis ${broader}° from tangent`,
    `거칠기 ${rx.toFixed(2)} × ${ry.toFixed(2)} · 넓은 축은 접선에서 ${broader}°`,
  )
  $('#grainScope').textContent = t(
    `At ${count} samples, ${both(1)} of 8 materials improved in both shape and scaled error. Limiting the fit to the two known axes helped on ${both(3)} of 8. Scores come from separate light sweeps around the mirror direction. The spheres share one studio light field.`,
    `방향 ${count}개로 맞췄을 때 재질 8개 중 ${both(1)}개에서 모양과 밝기 보정 오차가 모두 줄었습니다. 결을 두 축 중 하나로 제한하면 ${both(3)}개가 개선됐습니다. 구체는 같은 조명으로 렌더했고, 점수는 정반사 방향 주변으로 빛을 따로 움직여 계산했습니다.`,
  )
  $$('#grainRail .probe-thumb').forEach((node, i) => {
    node.style.backgroundImage = `url("media/direction/${id}-${count}.webp")`
    if (i)
      node.parentNode.lastElementChild.textContent = t('Error ', '오차 ') + numbers[i - 1].toPrecision(3)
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
    $('#grainResult').textContent = t(
      'Open the study for the material results.',
      '원문에서 재질별 결과를 확인해 주세요.',
    )
  })

chooseLanguage()
startMotion()
data('data.json')
  .then((rows) => {
    evidence = rows
    chart()
  })
  .catch(() => {
    $('#changeCopy').textContent = t(
      'Open the measurement ledger linked below.',
      '아래 측정값 링크에서 원본 표를 확인해 주세요.',
    )
    $('#outlier').disabled = true
  })
data('notebook.json')
  .then((rows) => {
    notebook = rows.map((r) => ({
      ...r,
      needle: [r.source, r.en, r.ko, r.tag, ...topics[r.topic], r.lang || ''].join(' ').toLowerCase(),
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
      el(
        'li',
        'empty',
        t(
          'Could not load the notebook. Reload the page or open the repository.',
          '자료실을 열지 못했습니다. 새로고침하거나 저장소에서 확인해 주세요.',
        ),
      ),
    )
  })
