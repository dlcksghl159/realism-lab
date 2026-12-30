// Called inside a blank Chromium canvas on the same origin as the local game.
// Only the type, rings, pointer and cuts live here. All poses come from WebGL.
export async function install({ shots, grades, taps, stage, y: labelY, lang, words, geometry }) {
  const canvas = document.querySelector('canvas')
  const c = canvas.getContext('2d', { alpha: false })
  const { width: W, height: H } = canvas
  const paper = '#fff9ed',
    ink = '#0b2520',
    gold = '#ffda8d'
  const secondary = {
    ko: 'Noto Sans KR',
    ja: 'Yu Gothic',
    'zh-Hans': 'Microsoft YaHei',
    'zh-Hant': 'Microsoft JhengHei',
  }[lang]
  const sans = secondary
    ? 'Instrument,"' + secondary + '",sans-serif'
    : 'Instrument,Arial,sans-serif'
  async function font(family, file, weight) {
    const face = new FontFace(family, 'url(../fonts/' + file + '.woff2)', { weight })
    document.fonts.add(await face.load())
  }
  await Promise.all([font('Book', 'lab-book', '450'), font('Instrument', 'instrument', '400 700')])
  async function load(src) {
    const im = new Image()
    im.src = src
    await im.decode()
    return im
  }
  const [a, b, ...states] = await Promise.all(shots.map(load))
  const ease = (t, start, stop) => {
    const f = Math.min(1, Math.max(0, (t - start) / (stop - start)))
    return f * f * (3 - 2 * f)
  }
  const mix = (a, b, t) => a + (b - a) * t
  function line(x, y, x1, y1, w, color) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x1, y1)
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  function box(x, y, w, h, r, color) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = color
    c.fill()
  }
  function circle(x, y, r, color, w = 0) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    if (w > 0) {
      c.lineWidth = w
      c.strokeStyle = color
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function type(s, x, y, face, color = paper, kern = 0, limit = Infinity) {
    c.font = face
    c.letterSpacing = kern + 'px'
    const span = c.measureText(s).width
    c.fillStyle = color
    if (span > limit) c.fillText(s, x, y, limit)
    else c.fillText(s, x, y)
    return Math.min(limit, span)
  }
  const at = [208, 261, 310, 358, 406]
  function pointer(f) {
    const prev = at.findLastIndex((t) => t <= f)
    const next = prev + 1
    const last = prev === -1 ? [1118, 712] : taps[prev]
    const end = next === taps.length ? [882, 988] : taps[next]
    const travel = next === taps.length ? ease(f, 416, 430) : ease(f, at[next] - 21, at[next] - 3)
    const x = mix(last[0], end[0], travel),
      y = mix(last[1], end[1], travel)
    const t = prev < 0 ? 1 : Math.min(1, (f - at[prev]) / 16)
    c.save()
    c.globalAlpha = ease(f, 178, 187) * (1 - ease(f, 418, 430))
    if (t < 1) {
      c.save()
      c.globalAlpha *= 1 - t
      circle(x, y, 12 + 57 * t, '#fffff8', 8)
      circle(x, y, 12 + 57 * t, ink, 3)
      c.restore()
    }
    const scale = 1 - 0.22 * Math.max(...at.map((t) => Math.max(0, 1 - Math.abs(t - f) / 5)))
    c.translate(x, y)
    c.scale(scale, scale)
    c.shadowColor = '#041d1b75'
    c.shadowBlur = 9
    c.shadowOffsetY = 4
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(4, 44)
    c.lineTo(14, 34)
    c.lineTo(25, 54)
    c.lineTo(34, 49)
    c.lineTo(23, 29)
    c.lineTo(38, 28)
    c.closePath()
    c.lineJoin = 'round'
    c.lineWidth = 4.8
    c.strokeStyle = '#fff'
    c.stroke()
    c.fillStyle = '#051e19'
    c.fill()
    c.restore()
  }
  function title(f, end) {
    c.save()
    const u = end ? ease(f, 515, 533) : 1 - ease(f, 67, 88)
    c.globalAlpha = u
    const g = c.createLinearGradient(0, 0, 895, 0)
    g.addColorStop(0, '#061d18cf')
    g.addColorStop(0.58, '#061d1877')
    g.addColorStop(1, '#061d1800')
    c.fillStyle = g
    c.fillRect(0, 0, W, H)
    const x = 100
    c.translate(0, (1 - u) * 20)
    line(x, 362, x + 69, 362, 3, gold)
    type('REALISM LAB', x + 92, 373, '680 28px Instrument', gold, 4)
    type('HUD Check', x - 6, 517, '450 112px Book', paper, -5, 570)
    type(words[+end], x, 613, '540 39px ' + sans, paper, -0.4, 589)
    c.restore()
  }
  function detail(f, i) {
    const { x, y, radius } = geometry.poses[0]
    const cx = (x * W) / geometry.width,
      cy = (y * H) / geometry.height
    const r = radius * Math.min(W / geometry.width, H / geometry.height)
    const color = i ? '#deff81' : '#ffac7f'
    const origin = i ? 446 : 93
    const u = ease(f, origin, origin + 12) * (1 - ease(f, i ? 498 : 143, i ? 509 : 157))
    c.save()
    c.globalAlpha = u
    const size = r + 13 * (1 - u)
    circle(cx, cy, size, ink, 7)
    circle(cx, cy, size, color, 4)
    const X = 42,
      Y = labelY
    c.translate(0, (1 - u) * 9)
    const pad = 23
    box(X, Y, 351, 166, 12, '#071d19f0')
    box(X + pad, Y + 23, 46, 46, 5, color)
    type(i ? 'B' : 'A', X + pad + 12, Y + 57, '690 32px Instrument', ink)
    type(grades[i].status, X + pad + 65, Y + 56, '630 31px ' + sans, color, 0, 225)
    const w = type(grades[i].value, X + pad, Y + 139, '620 67px Instrument', paper, -1.8, 233)
    type('px', X + pad + w + 12, Y + 137, '500 35px Instrument', paper)
    c.restore()
  }
  let previous
  window.compose = async (f, src) => {
    c.imageSmoothingEnabled = true
    c.imageSmoothingQuality = 'high'
    const tool = ease(f, 156, 174) * (1 - ease(f, 431, 449))
    const i = +(f >= 310)
    const shot = at.filter((t) => f >= t).length
    const fixed =
      tool === 1 &&
      ((f >= 174 && f <= 178) ||
        at.some((t) => f >= t + 17 && f <= (at[at.indexOf(t) + 1] ?? 430) - 21))
    const key = fixed
      ? 'desk' + shot
      : !src && ((f >= 105 && f <= 143) || (f >= 458 && f <= 498))
        ? 'hold' + i
        : null
    if (key && previous === key) return null
    previous = key
    if (src) {
      c.drawImage(await load(src), 0, 0, W, H)
      title(f, i)
    } else if (!tool) {
      c.drawImage(i ? b : a, 0, 0, W, H)
      detail(f, i)
    } else if (tool === 1) {
      c.drawImage(states[shot], 0, 0, W, H)
      pointer(f)
    } else {
      const sx = stage.x * 1.5,
        sy = stage.y * 1.5
      const scale = mix(W / (stage.width * 1.5), 1, tool)
      c.drawImage(
        states[shot],
        -sx * scale * (1 - tool),
        -sy * scale * (1 - tool),
        W * scale,
        H * scale,
      )
      c.save()
      c.globalAlpha = 1 - ease(tool, 0, 0.62)
      c.drawImage(
        i ? b : a,
        sx * tool * scale,
        sy * tool * scale,
        stage.width * 1.5 * scale,
        stage.height * 1.5 * scale,
      )
      c.restore()
    }
    return canvas.toDataURL()
  }
}
