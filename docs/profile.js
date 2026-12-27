/** Measured plane gaps use original uncompressed vertices. Display geometry is quantized. */
const $ = (id) => document.getElementById(id)
const DEG = Math.PI / 180
const fmt = (n) => n.toLocaleString('en-US')
const angle = (n) => Number(n.toFixed(2)) + '°'
const group = (n) => (n >= 37 ? 37 : n >= 25 ? 25 : n >= 13 ? 13 : n >= 1 ? 1 : 0)
const categories = {
  Furniture: '가구',
  'Containers & Storage': '용기와 수납',
  'Electronics & Appliances': '전자제품과 가전',
  'Tools & Equipment': '공구와 장비',
  'Food & Kitchen': '음식과 주방',
  'Decor & Art': '장식과 미술',
  'Apparel & Personal Items': '의류와 소지품',
  'Industrial & Infrastructure': '산업과 기반 시설',
  'Office & Stationery': '사무와 문구',
  Leisure: '레저',
  Lighting: '조명',
}

function boundary(points) {
  const sorted = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])
  function half(seq) {
    const stack = []
    for (const [x, y] of seq) {
      while (stack.length > 1) {
        const [a, b] = stack[stack.length - 2],
          [u, v] = stack[stack.length - 1]
        if ((u - a) * (y - b) > (v - b) * (x - a)) break
        stack.pop()
      }
      stack.push([x, y])
    }
    stack.pop()
    return stack
  }
  return half(sorted).concat(half(sorted.reverse()))
}

export function unpack(view, item) {
  const half = [0, 8, 16].map((i) => view.getFloat64(item.byte + i, true) / 2)
  const points = []
  let offset = item.byte + 24
  for (let i = 0; i < item.count; i++, offset += 6) {
    points.push(half.map((h, k) => (h * view.getInt16(offset + 2 * k, true)) / 32767))
  }
  return { points, half }
}

export function project({ points, half }, [tilt, az]) {
  const ca = Math.cos(az * DEG),
    sa = Math.sin(az * DEG)
  const ct = Math.cos(tilt * DEG),
    st = Math.sin(tilt * DEG)
  const spin = (x, y) => [ct * x - st * y, st * x + ct * y]
  const hull = boundary(points.map(([x, y, z]) => spin(ca * x + sa * z, y)))
  const w = half[0] * Math.abs(ca) + half[2] * Math.abs(sa),
    h = half[1]
  const box = [spin(-w, -h), spin(w, -h), spin(w, h), spin(-w, h)]
  const foot = hull.reduce((p, q) => (p[1] <= q[1] ? p : q))
  const floor = Math.min(...box.map((p) => p[1]))
  return { box, hull, foot, floor }
}

function diagram(profile, pose, expected, d) {
  const canvas = $('outline')
  const { box, hull, foot, floor } = project(profile, pose)
  const error = Math.abs(foot[1] - floor - expected / 1000)
  if (error > d / 131068 + 6e-10) throw Error('Projection and reference differ')
  const ratio = Math.min(2, devicePixelRatio || 1)
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  const targetWidth = Math.round(w * ratio),
    targetHeight = Math.round(h * ratio)
  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth
    canvas.height = targetHeight
  }
  const c = canvas.getContext('2d')
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
  c.clearRect(0, 0, w, h)
  const edge = Math.max(...box.map((p) => p[0]))
  const scale = Math.min((w * 0.71) / (2 * edge), (h * 0.72) / (-2 * floor))
  const baseline = h * 0.86
  const xy = ([x, y]) => [w / 2 + x * scale, baseline - (y - floor) * scale]
  const line = (points, color, width, dash = [], shade = null) => {
    c.beginPath()
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    if (shade) {
      c.closePath()
      c.fillStyle = shade
      c.fill()
    }
    c.setLineDash(dash)
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  const teal = '#0a6e60',
    orange = '#c43c11'
  const point = (x, y, r, fill) => {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fillStyle = fill
    c.fill()
  }
  const text = (s, x, y, color, align = 'left') => {
    c.fillStyle = color
    c.textAlign = align
    c.font = '600 ' + (w < 420 ? 12 : 14) + 'px Instrument, sans-serif'
    c.fillText(s, x, y)
  }
  c.fillStyle = '#282a2111'
  c.fillRect(0, baseline, w, h - baseline)
  line(
    [
      [0, baseline],
      [w, baseline],
    ],
    '#32352f',
    1.8,
  )
  line(box.map(xy), '#55554b', 1.8, [8, 6], '#fffdf327')
  line(hull.map(xy), teal, 2, [], '#247c6c36')
  const [x0, y0] = xy([0, 0])
  line(
    [
      [x0 - 9, y0],
      [x0 + 9, y0],
    ],
    teal,
    1,
  )
  line(
    [
      [x0, y0 - 9],
      [x0, y0 + 9],
    ],
    teal,
    1,
  )
  const [x, y] = xy(foot)
  const bar = w * 0.925
  line(
    [
      [x, y],
      [bar, y],
    ],
    orange,
    1,
    [4, 4],
  )
  line(
    [
      [bar, y],
      [bar, baseline],
    ],
    orange,
    2,
  )
  for (const end of [y, baseline])
    line(
      [
        [bar - 6, end],
        [bar + 6, end],
      ],
      orange,
      2,
    )
  point(x, y, 4.3, orange)
  point(...xy(box[0]), 3.6, '#474941')
  text(expected.toFixed(2) + ' mm', w * 0.965, baseline + Math.min(27, h * 0.092), orange, 'right')
  text(angle(pose[0]) + '   /   ' + angle(pose[1]), w * 0.04, h * 0.089, '#494b44')
}

export async function explorer(data, t) {
  const response = await fetch('media/ground/shapes.bin')
  if (!response.ok) throw Error('Geometry unavailable')
  const buf = await response.arrayBuffer()
  if (globalThis.crypto?.subtle) {
    const hash = await crypto.subtle.digest('SHA-256', buf)
    const value = Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, '0')).join('')
    if (value !== data.sha256) throw Error('Inconsistent geometry files')
  }
  const view = new DataView(buf)
  const { items, poses } = data
  const params = new URL(location.href).searchParams
  const dropdown = $('object')
  let offset = 0
  for (const item of items) {
    item.byte = offset
    dropdown.add(new Option(item.id.replaceAll('_', ' '), item.id))
    offset += 24 + item.count * 6
  }
  if (offset !== view.byteLength) throw Error('Unexpected shape layout')
  let index = items.findIndex((i) => i.id === params.get('asset'))
  if (index < 0) index = items.findIndex((i) => i.id === 'wooden_bucket_02')
  let current,
    shape,
    pose = Number(params.get('pose') ?? 14)
  if (!Number.isInteger(pose) || pose < 0 || pose >= items[index].gaps.length) pose = 14
  let last = 1
  const draw = () => diagram(shape, poses[pose], current.gaps[pose], current.d)
  const link = $('copyLink')
  function update() {
    const [tilt, az] = poses[pose]
    const first = group(pose)
    if (first) last = (pose - first) % 12
    dropdown.selectedIndex = index
    $('count').textContent = index + 1 + ' / ' + items.length
    $('source').textContent = current.credit + ' ↗'
    $('source').href = current.source
    $('category').textContent = t(current.category, categories[current.category] || current.category)
    $('tiltValue').textContent = angle(tilt)
    for (const button of $('tilt').children) {
      const start = Number(button.dataset.pose)
      button.hidden = start === 37 && !current.transfer
      button.setAttribute('aria-pressed', start === first)
    }
    $('azimuth').disabled = !first
    $('azimuth').max = first === 37 ? 23 : 11
    $('azimuth').value = pose - first
    $('azimuth').setAttribute('aria-valuetext', angle(az))
    $('bearing').textContent = first ? angle(az) : '—'
    const mm = current.gaps[pose]
    $('measured').textContent = mm.toFixed(2)
    $('relative').textContent =
      t('Of the diagonal', '물체 대각선 대비') + '  ' + (mm / (10 * current.d)).toFixed(2) + '%'
    $('counts').textContent = fmt(current.points) + ' → ' + fmt(current.count)
    $('tolerance').textContent = ((current.d * 1000) / 512).toFixed(3) + ' mm'
    $('grid').textContent = (current.transfer ? '9 × 9' : '5 × 5') + t(' grid', ' 격자')
    $('decision').textContent = current.accept[pose]
      ? t('Within bound', '허용 폭 이내')
      : t('Exact fallback', '직접 계산')
    $('basis').textContent =
      current.widths[pose] == null
        ? t('Outside the grid domain.', '격자 범위를 벗어났습니다.')
        : t('Bound width', '높이 범위의 폭') + '  ' + current.widths[pose].toFixed(3) + ' mm'
    link.textContent = t('Copy this test link', '이 조건 링크 복사')
    draw()
  }
  function select() {
    current = items[index]
    if (!current.transfer && pose >= 37) pose = 13 + last
    shape = unpack(view, current)
    update()
  }
  dropdown.onchange = () => {
    index = dropdown.selectedIndex
    select()
  }
  $('prior').onclick = () => {
    index = (index + items.length - 1) % items.length
    select()
  }
  $('after').onclick = () => {
    index = (index + 1) % items.length
    select()
  }
  $('azimuth').oninput = (e) => {
    pose = group(pose) + Number(e.target.value)
    update()
  }
  for (const button of $('tilt').children)
    button.onclick = () => {
      const start = Number(button.dataset.pose)
      if (start === group(pose)) return
      pose = start ? start + last : 0
      update()
    }
  link.onclick = async () => {
    const dest = new URL(location.href)
    dest.searchParams.set('lang', t('en', 'ko'))
    dest.searchParams.set('asset', current.id)
    dest.searchParams.set('pose', pose)
    dest.hash = 'explore'
    history.replaceState(null, '', dest)
    try {
      await navigator.clipboard.writeText(dest.href)
      link.textContent = t('Link copied', '복사했습니다')
    } catch {
      link.textContent = t('Copy the URL from the address bar', '주소창에서 링크를 복사하세요')
    }
  }
  select()
  new ResizeObserver(draw).observe($('outline'))
  document.fonts.ready.then(draw)
  return update
}
