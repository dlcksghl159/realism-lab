import { startProp } from './prop.js'

// One decoded atlas gives both views the same frame time, including after a seek.
const $ = (q) => document.querySelector(q)
const show = (node, en, ko) => {
  node.textContent = local(en, ko)
}
const local = (en, ko) => (document.documentElement.lang === 'ko' ? ko : en)
const schema = {
  reference: ['3×3 reference', '3×3 표본 기준', 'mean of nine subpixels', '세부 표본 9개 평균'],
  current: [
    'One sample',
    '한 번만 샘플링',
    'one changing offset without history',
    '프레임마다 위치가 바뀌는 표본 한 개',
  ],
  fixed: [
    'Fixed screen position',
    '화면 좌표 고정',
    'same screen coordinates, no motion',
    '물체 움직임을 무시하고 같은 화면 좌표 누적',
  ],
  camera: [
    'Camera motion only',
    '카메라 움직임만',
    'follow the camera and ignore the rotor',
    '카메라 이동만 반영하고 날개 회전은 생략',
  ],
  object: [
    'Camera + rotor motion',
    '카메라와 날개 움직임',
    'follow camera and rotor without rejecting old colors',
    '카메라와 날개를 따라 이전 색 누적',
  ],
  object_z: [
    'Motion + depth check',
    '움직임과 깊이 검사',
    'reject depth mismatches over 0.5%',
    '움직임을 반영한 뒤 깊이 차이가 0.5%를 넘으면 이전 색 제외',
  ],
  camera_both: [
    'Camera + both checks',
    '카메라 이동과 두 검사',
    'camera motion, depth test and color bounds',
    '카메라 이동과 깊이 검사, 색 범위 제한',
  ],
  object_both: [
    'All motion + both checks',
    '전체 움직임과 두 검사',
    'both motions, depth test and color bounds',
    '두 움직임과 깊이 검사, 색 범위 제한',
  ],
  joint: [
    'Speed-dependent blend',
    '속도에 따른 누적',
    'less history at speed, softer checks at rest',
    '빠를수록 이전 색을 덜 쓰고 멈출수록 검사 완화',
  ],
}
const box = $('#motion'),
  ids = ['A', 'B'],
  paths = $('#motionCase'),
  region = $('#motionRegion')
const range = $('#motionRange'),
  play = $('#motionPlay'),
  speed = $('#motionSpeed')
const canvases = ids.map((id) => $('#frame' + id))
const chooses = ids.map((id) => $('#method' + id))
const query = new URLSearchParams(location.search)
const maskButton = $('#motionMask')
const coverage = $('#motionCoverage')
const supportsMask = 'DecompressionStream' in window
maskButton.hidden = !supportsMask
let highlight = supportsMask && query.get('mask') === '1'
let maskCache,
  maskTask,
  maskError = false
const dim = document.createElement('canvas')
dim.width = 640
dim.height = 360
const dc = dim.getContext('2d')
const sheet = dc.createImageData(640, 360)
const plane = new Uint32Array(sheet.data.buffer)
// Keep scored pixels untouched. The alpha byte is assigned through ImageData.
for (let i = 0; i < plane.length; i++) sheet.data.set([12, 15, 14, 0], i * 4)
function requestMasks() {
  if (!highlight || region.value === 'frame' || maskTask || maskCache || maskError) return
  const task = (maskTask = new AbortController())
  fetch('media/motion/' + paths.value + '.bin', { signal: task.signal })
    .then((r) => {
      if (!r.ok) throw Error('No mask')
      return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
    })
    .then((buf) => {
      if (task !== maskTask) return
      if (buf.byteLength !== ((last - first + 1) * 2 * 640 * 360) / 8)
        throw Error('Unexpected mask size')
      maskCache = new Uint8Array(buf)
      paint()
    })
    .catch(() => {
      if (task !== maskTask) return
      maskError = true
      paint()
    })
}
function tint() {
  maskButton.disabled = region.value === 'frame'
  const active = highlight && !maskButton.disabled
  maskButton.setAttribute('aria-pressed', String(active))
  coverage.hidden = !active
  if (!active) return false
  requestMasks()
  if (maskError) {
    show(
      coverage,
      'Region overlay unavailable. Scores are still valid.',
      '영역을 표시할 수 없습니다. 점수는 그대로입니다.',
    )
    return false
  }
  if (!maskCache) {
    show(coverage, 'Loading the scoring region…', '채점 영역을 불러오는 중…')
    return false
  }
  const n = source === poster ? first : index
  const offset = ((n - first) * 2 + (region.value === 'guard' ? 0 : 1)) * 28800
  let count = 0
  for (let i = 0; i < plane.length; i++) {
    const hit = (maskCache[offset + (i >> 3)] >> (i & 7)) & 1
    sheet.data[4 * i + 3] = hit ? 0 : 202
    count += hit
  }
  dc.putImageData(sheet, 0, 0)
  const number = count.toLocaleString('en-US')
  coverage.dataset.pixels = String(count)
  show(
    coverage,
    'Scored pixels stay bright · ' + number + ' in this frame · scores cover the sequence.',
    '밝게 남은 부분이 채점 영역입니다. 이 프레임은 ' +
      number +
      '픽셀, 점수는 전체 구간 기준입니다.',
  )
  return true
}
maskButton.onclick = () => {
  highlight = !highlight
  paint()
  share()
}
const first = 9,
  last = 71,
  fps = 30
let wantPlay = false,
  assetURL,
  request
let archive,
  poster,
  video,
  source,
  state = 'idle',
  zoom = 1,
  focus = [0.6, 0.29],
  index = first
function choose(node, value) {
  if (Array.from(node.options).some((o) => o.value === value && !o.disabled)) node.value = value
}
choose(paths, query.get('motion'))
choose(region, query.get('area'))
function refreshNames() {
  $('#wireFilm').href = local('media/through-the-wires.mp4', 'media/through-the-wires.ko.mp4')
  chooses.forEach((select, i) => {
    const prior = select.value || query.get('method' + ids[i])
    select.replaceChildren(...Object.entries(schema).map(([k, n]) => new Option(local(n[0], n[1]), k)))
    select.value = i ? 'object_both' : 'camera'
    choose(select, prior)
  })
}
function share() {
  const url = new URL(location.href)
  url.hash = 'motion'
  if (highlight && region.value !== 'frame') url.searchParams.set('mask', '1')
  else url.searchParams.delete('mask')
  url.searchParams.set('motion', paths.value)
  url.searchParams.set('area', region.value)
  chooses.forEach((node, i) => url.searchParams.set('method' + ids[i], node.value))
  history.replaceState(null, '', url)
}
function status() {
  const isPlaying = wantPlay || (!!video && !video.paused)
  show(play, isPlaying ? 'Pause' : 'Play', isPlaying ? '일시정지' : '재생')
  const spot = $('#motionState')
  const record = archive?.values[paths.value]
  if (state === 'error')
    show(
      spot,
      'Video unavailable. Use the still or open the study.',
      '영상을 불러올 수 없습니다. 정지 화면과 실험 자료를 확인해 주세요.',
    )
  else if (state === 'fetching') show(spot, 'Loading synchronized video…', '비교 영상을 불러오는 중…')
  else if (state === 'ready')
    show(spot, 'One video · 30 fps · 640 × 360 per view', '영상 한 개 · 초당 30프레임 · 각 640 × 360')
  else if (record) {
    const mb = (record.bytes / 1e6).toFixed(1)
    show(
      spot,
      'Play or seek to load ' + mb + ' MB.',
      '재생하거나 프레임을 옮기면 ' + mb + ' MB를 불러옵니다.',
    )
  } else show(spot, 'Loading study…', '실험 자료를 불러오는 중…')
  const button = $('#motionZoom')
  button.setAttribute('aria-pressed', String(zoom !== 1))
  show(button, 'Zoom ' + zoom + '×', '확대 ' + zoom + '×')
}
function results() {
  if (!archive || !archive.values[paths.value]) return
  const values = archive.values[paths.value][region.value]
  const scores = chooses.map((s) => (s.value === 'reference' ? [0, 0] : values[s.value]))
  ids.forEach((id, i) => {
    const row = $('#error' + id)
    row.replaceChildren()
    for (const [j, text] of [
      local('Color error', '색 오차'),
      local('Change error', '변화 오차'),
    ].entries()) {
      const pair = document.createElement('span')
      pair.textContent = text
      const value = document.createElement('strong')
      value.textContent = scores[i]?.[j]?.toFixed(2) ?? '—'
      pair.append(value)
      row.append(pair)
    }
  })
  const compare = $('#motionTitleResult')
  if (!scores[0] || !scores[1])
    show(compare, 'No pixels in this region', '이 영역에 해당하는 픽셀이 없습니다')
  else if (chooses[0].value === 'reference' || chooses[1].value === 'reference') {
    show(compare, 'Distance from the 3×3 reference', '3×3 표본 기준과의 차이')
  } else {
    const pct = scores[0].map((x, i) => {
      const y = scores[1][i]
      if (!x) return '—'
      const k = 100 * (y / x - 1)
      return (k > 0 ? '+' : k < 0 ? '−' : '') + Math.abs(k).toFixed(2) + '%'
    })
    compare.textContent =
      local('B vs A · color error ', 'B 대 A · 색 오차 ') +
      pct[0] +
      local(' · change error ', ' · 변화 오차 ') +
      pct[1]
  }
  $('#motionReading').textContent = chooses
    .map((s, i) => ids[i] + ' · ' + local(...schema[s.value].slice(2)))
    .join('   /   ')
}
function frame(n) {
  index = Math.min(last, Math.max(first, n))
  range.value = String(index)
  $('#motionTime').textContent = String(index).padStart(3, '0')
}
function paint() {
  const overlay = tint()
  if (!archive || !source) return
  canvases.forEach((node, i) => {
    const k = archive.names.indexOf(chooses[i].value)
    if (k < 0) return
    const ctx = node.getContext('2d', { alpha: false })
    const size = 1 / zoom
    const [x, y] = focus.map((q) => Math.min(1 - size, Math.max(0, q - size / 2)))
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(
      source,
      ((k % 3) + x) * 640,
      (Math.floor(k / 3) + y) * 360,
      640 * size,
      360 * size,
      0,
      0,
      640,
      360,
    )
    if (overlay) ctx.drawImage(dim, x * 640, y * 360, size * 640, size * 360, 0, 0, 640, 360)
  })
}
function stop() {
  wantPlay = false
  video?.pause()
  status()
}
function discard() {
  wantPlay = false
  request?.abort()
  maskTask?.abort()
  maskCache = maskTask = undefined
  maskError = false
  if (assetURL) URL.revokeObjectURL(assetURL)
  assetURL = undefined
}
function switchCase() {
  discard()
  const prior = video
  video = null
  prior?.pause()
  if (prior) {
    prior.removeAttribute('src')
    prior.load()
  }
  state = 'idle'
  if (paths.value === 'still' && region.value === 'transition') region.value = 'guard'
  region.querySelector('option[value="transition"]').disabled = paths.value === 'still'
  frame(first)
  source = null
  for (const node of canvases) node.getContext('2d', { alpha: false }).clearRect(0, 0, 640, 360)
  const pic = (poster = new Image())
  pic.onload = () => {
    if (pic === poster && (!video || video.readyState < 2)) {
      source = pic
      paint()
    }
  }
  pic.onerror = () => {
    if (pic === poster && !video) {
      state = 'error'
      status()
    }
  }
  tint()
  pic.src = 'media/motion/' + paths.value + '.webp'
  status()
  results()
}

function prepare() {
  if (video) return video
  const clip = (video = document.createElement('video'))
  clip.muted = true
  clip.playsInline = true
  clip.loop = true
  clip.preload = 'auto'
  state = 'fetching'
  status()
  function display(time) {
    if (video !== clip || clip.seeking || clip.readyState < 2) return
    source = clip
    state = 'ready'
    frame(first + Math.round(time * fps))
    paint()
  }
  let pending = false
  function schedule() {
    if (pending || video !== clip || clip.paused) return
    pending = true
    function tick(now, info) {
      pending = false
      if (video !== clip || clip.paused) return
      display(info?.mediaTime ?? Math.floor(clip.currentTime * fps) / fps)
      schedule()
    }
    if (clip.requestVideoFrameCallback) clip.requestVideoFrameCallback(tick)
    else requestAnimationFrame(tick)
  }
  clip.onloadedmetadata = () => {
    if (video !== clip) return
    if (clip.videoWidth !== 1920 || clip.videoHeight !== 1080) {
      clip.onerror()
      return
    }
    if (index !== first) clip.currentTime = (index - first + 0.15) / fps
  }
  clip.onloadeddata = () => {
    if (video !== clip) return
    display(clip.currentTime)
    status()
  }
  clip.onseeked = () => {
    if (video !== clip) return
    display(clip.currentTime)
    status()
    schedule()
  }
  clip.onplaying = () => {
    if (video !== clip) return
    state = 'ready'
    status()
    schedule()
  }
  clip.onpause = () => {
    if (video !== clip) return
    status()
  }
  clip.onerror = () => {
    if (video !== clip) return
    video = null
    discard()
    clip.pause()
    state = 'error'
    source = poster?.naturalWidth ? poster : null
    frame(first)
    paint()
    status()
  }
  // A small local HTTP server may serve the whole file without byte ranges.
  // An object URL keeps all frame positions seekable there as well as on Pages.
  request = new AbortController()
  fetch('media/motion/' + paths.value + '.mp4', { signal: request.signal })
    .then((r) => {
      if (!r.ok) throw Error('Cannot load clip')
      return r.blob()
    })
    .then((blob) => {
      if (clip !== video) return
      assetURL = URL.createObjectURL(blob)
      clip.src = assetURL
      clip.playbackRate = Number(speed.value)
      if (wantPlay) begin(clip)
    })
    .catch(() => {
      if (clip === video) clip.onerror()
    })
  return clip
}
function begin(clip) {
  clip.play().catch(() => {
    if (clip !== video || !wantPlay) return
    if (clip.error) clip.onerror()
    else {
      wantPlay = false
      status()
    }
  })
}
play.onclick = () => {
  if (wantPlay || (video && !video.paused)) {
    stop()
    return
  }
  const v = prepare()
  wantPlay = true
  status()
  if (assetURL) begin(v)
}
function seek(n) {
  const v = prepare()
  stop()
  frame(n)
  if (v.readyState >= 1) v.currentTime = (index - first + 0.15) / fps
}
range.oninput = () => seek(Number(range.value))
$('#motionBack').onclick = () => seek(index === first ? last : index - 1)
$('#motionForward').onclick = () => seek(index === last ? first : index + 1)
speed.onchange = () => {
  if (video) video.playbackRate = Number(speed.value)
}
paths.onchange = () => {
  switchCase()
  share()
}
region.onchange = () => {
  if (region.value === 'frame') highlight = false
  paint()
  results()
  share()
}
chooses.forEach(
  (node) =>
    (node.onchange = () => {
      paint()
      results()
      share()
    }),
)
function zoomTo(value, point) {
  zoom = value
  focus = point
  status()
  paint()
}
$('#motionZoom').onclick = () => zoomTo(zoom === 1 ? 2 : zoom === 2 ? 4 : 1, focus)
for (const el of canvases)
  el.parentElement.onclick = (e) => {
    if (!e.detail) {
      zoomTo(zoom === 1 ? 2 : 1, [0.59, 0.31])
      return
    }
    const r = el.getBoundingClientRect()
    const p = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
    const q = p.map((x, i) => Math.min(1 - 1 / zoom, Math.max(0, focus[i] - 0.5 / zoom)) + x / zoom)
    zoomTo(zoom === 1 ? 2 : zoom === 2 ? 4 : 1, q)
  }
$('#motionReset').onclick = () => {
  paths.value = 'both'
  region.value = 'transition'
  chooses[0].value = 'camera'
  chooses[1].value = 'object_both'
  speed.value = '1'
  highlight = false
  zoom = 1
  focus = [0.6, 0.29]
  switchCase()
  share()
}
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) stop()
  })
  io.observe(box)
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
$('#showFilm').addEventListener('click', stop)
export function motionLanguage() {
  refreshNames()
  paint()
  results()
  status()
}
export function startMotion() {
  startProp(stop)
  refreshNames()
  switchCase()
  fetch('motion.json')
    .then((r) => {
      if (!r.ok) throw Error('Missing motion record')
      return r.json()
    })
    .then((result) => {
      archive = result
      results()
      paint()
      status()
    })
    .catch((e) => {
      console.error(e)
      state = 'error'
      status()
    })
}
