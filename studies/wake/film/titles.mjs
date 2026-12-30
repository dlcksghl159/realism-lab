import { width as W, height as H, pane, hold } from './timeline.mjs'
import { smooth, clamp } from '../../../web/wake/space.mjs'

const amber = '#ffb557',
  mint = '#89f5d5',
  cream = '#fff8df',
  ice = '#d4e7e7',
  blue = '#0b1e24'
const data = {
  en: {
    headline: 'Four tests for motion in games',
    end: 'Try both methods in your browser',
    open: 'Realism Lab',
    stop: 'Frame at peak A',
    comp: [
      ['Waterline', 'Read the wave label', 'Solve for the surface', 'Center height'],
      ['Pennant', '1 step, 6 passes', '6 steps, 1 pass each', 'Tip vs. 36 × 2 reference'],
      ['Camera', 'Hold the endpoint', 'Follow the segment', 'Camera position'],
      ['Focus ring', 'Keep incoming velocity', 'Constrain velocity to path', 'Distance off path'],
    ],
  },
  ko: {
    headline: '게임 속 움직임을 보는 네 가지 실험',
    end: '브라우저에서 직접 비교해 보세요',
    open: 'Realism Lab',
    stop: 'A 오차가 가장 큰 순간',
    comp: [
      ['수면', '파도의 원래 좌표 사용', '지금 위치의 수면 계산', '중심 높이'],
      ['깃발', '한 번에 6회 보정', '6단계로 나눠 1회씩 보정', '기준 36 × 2 대비 끝점 거리'],
      ['카메라', '목표의 끝 위치만 사용', '이동 구간 전체를 추적', '카메라 위치'],
      ['선택 표시', '이전 속도 유지', '방향과 속력 제한', '선분을 벗어난 거리'],
    ],
  },
}
export async function typography(fonts) {
  for (const [name, url] of Object.entries(fonts)) {
    const face = new FontFace(name, 'url(' + url + ')', {
      weight:
        name === 'fraunces'
          ? '100 900'
          : name === 'instrument'
            ? '400 700'
            : name === 'pretendard'
              ? '100 900'
              : '600',
    })
    document.fonts.add(await face.load())
  }
  await document.fonts.ready
}

function fill(g, x, y, w, h, color) {
  g.fillStyle = color
  g.fillRect(x, y, w, h)
}
function label(
  g,
  value,
  x,
  y,
  size,
  weight = 500,
  color = cream,
  family = 'instrument,pretendard',
  spacing = 0,
  align = 'left',
  max = Infinity,
) {
  g.fillStyle = color
  g.font = weight + ' ' + size + 'px ' + family
  g.textAlign = align
  g.letterSpacing = spacing + 'px'
  const measure = g.measureText(value).width
  if (measure > max) throw Error(value + ' too long ' + Math.round(measure) + ' > ' + max)
  g.fillText(value, x, y)
  return measure
}
function emblem(g, x, y, sz) {
  g.save()
  g.translate(x, y)
  g.scale(sz / 44, sz / 44)
  g.fillStyle = amber
  g.fill(new Path2D('M7 32L19 3l17 19-17-6Zm-4 4q9-12 20-7 10 5 18-3-4 13-18 9Q12 31 3 36Z'))
  g.restore()
}
function title(g, q, lang, plate) {
  const intro = q.i === 0,
    copy = data[lang]
  const open = plate || intro
  const fade = plate ? 1 : smooth((q.local + 0.025) / 0.46) * smooth((4 - q.local) / 0.54)
  const s = g.createLinearGradient(30, 860, 1000, 450)
  s.addColorStop(0, 'rgba(3,20,28,.86)')
  s.addColorStop(1, 'rgba(3,20,28,0)')
  g.globalAlpha = fade
  fill(g, 0, 0, W, H, s)
  const rise = (1 - fade) * 24
  g.translate(0, rise)
  const x = 107
  const y = 790
  emblem(g, x - 6, y - 291, 54)
  label(g, copy.open.toUpperCase(), x + 65, y - 250, 33, 650, cream, 'instrument', 5)
  label(g, 'Wake', x - 12, y, 246, 660, cream, 'fraunces', -12)
  label(g, open ? copy.headline : copy.end, x + 1, y + 91, 46, 570, cream, undefined, -1, 'left', 870)
  if (!open) label(g, 'dlcksghl159.github.io/realism-lab/wake', x + 2, y + 155, 34, 600, mint)
}
export function annotate(g, q, lang = 'en', plate = '', views = []) {
  if (plate === 'clean') return
  const ko = lang === 'ko'
  if (q.title) {
    title(g, q, lang, plate)
    return
  }
  const copy = data[lang]
  const [name, a, b, quality] = copy.comp[q.index]
  const width = W / 2
  const head = 106
  fill(g, width - 2, 0, 4, pane, '#0b1e24')
  fill(g, 0, pane, W, H - pane, blue)
  const first = pane + 70
  label(g, '0' + q.i, 60, first, 33, 600, amber, 'barlow', 2)
  fill(g, 107, first - 14, 52, 2, amber)
  const x = 185
  const dx = label(g, name, x, first, 40, 665, cream, undefined, -0.65) + x
  fill(g, dx + 35, first - 34, 2, 38, '#3d5960')
  label(
    g,
    quality + '    ·    8 s RMS    ·    ' + q.deck.rate + ' Hz',
    dx + 73,
    first,
    32,
    550,
    ice,
    undefined,
    0,
  )
  const peak = q.local >= hold
  if (peak) {
    label(g, copy.stop, W - 257, first, 31, 620, amber, undefined, 0, 'right')
  } else {
    label(
      g,
      ['0.5×', '0.5×', '1×', '1/3×'][q.index],
      W - 257,
      first,
      32,
      650,
      ice,
      undefined,
      0,
      'right',
    )
  }
  const time = q.name === 'camera' ? Math.round(q.time * 12) / 12 : q.time
  label(g, time.toFixed(3) + ' s', W - 65, first, 36, 600, cream, 'barlow', 1, 'right')
  fill(g, 0, pane + head, W, 2, '#335055')
  fill(g, 0, pane + head, W * clamp(q.local / hold), 3, peak ? amber : mint)
  for (let i = 0; i < 2; i++) {
    const x = width * i + 61
    const xEnd = width * (i + 1) - 65
    const y = pane + 201
    const c = i ? mint : amber
    const num = q.deck.rms[i] * 1000
    g.beginPath()
    if (i) g.arc(x + 33, y - 15, 34, 0, Math.PI * 2)
    else g.roundRect(x, y - 48, 66, 66, 8)
    g.fillStyle = c
    g.fill()
    label(g, i ? 'B' : 'A', x + 33, y, 41, 700, blue, 'instrument', 0, 'center')
    label(g, i ? b : a, x + 95, y, 39, 595, cream, undefined, -0.42, 'left', 505)
    label(g, num < 0.01 ? '< 0.01' : num.toFixed(2), xEnd - 74, y + 3, 58, 600, c, 'barlow', 0, 'right')
    label(g, 'mm', xEnd, y + 3, 30, 620, c, undefined, 0, 'right')
  }
  if (peak && plate !== 'clean') tags(g, q, views, ko)
  fill(g, width - 1, pane + 139, 2, 87, '#3d5960')
}
export function tagPosition(q, x0, x, y) {
  const cloth = q.name === 'cloth',
    camera = q.name === 'camera'
  const dx = cloth ? -70 : camera ? -90 : 121
  const cx = x0 + clamp(x + dx + (dx < 0 ? -120 : 120), 176, 784)
  const cy = clamp(y + (cloth ? 180 : q.name === 'marker' ? -106 : -124), 74, pane - 65)

  return { cx, cy, dx }
}

function tags(g, q, views, ko) {
  for (const [k, { scene, pair }] of views.entries()) {
    const x0 = k * 960
    const [x, y] = pair[0]
    const c = k ? mint : amber
    const cloth = q.name === 'cloth'
    const { cx, cy, dx } = tagPosition(q, x0, x, y)
    const left = cx - 149,
      right = cx + 149
    const d = x + x0
    const a = dx < 0 ? -1 : 1
    g.beginPath()
    const yy = y + (cloth ? 24 : -24)
    g.moveTo(d + a * 21, yy)
    g.lineTo(d + a * Math.abs(yy - cy) * 0.62, cy)
    g.lineTo(cx, cy)
    g.lineWidth = 7
    g.strokeStyle = blue
    g.stroke()
    g.lineWidth = 3
    g.strokeStyle = c
    g.stroke()
    g.beginPath()
    g.roundRect(left, cy - 36, right - left, 72, 9)
    g.fillStyle = blue
    g.fill()
    const n = scene.errors[k] * 1000
    label(g, ko ? '지금' : 'Now', left + 21, cy + 11, 30, 595, ice)
    label(
      g,
      (n < 0.01 ? '< 0.01' : n.toFixed(2)) + ' mm',
      right - 20,
      cy + 13,
      37,
      600,
      c,
      'barlow',
      0,
      'right',
      177,
    )
  }
}
