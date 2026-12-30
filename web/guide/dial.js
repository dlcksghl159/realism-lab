// Display the two transfer functions on the exact same output scale.
function paint(id, responses, k, amber) {
  const el = $(id)
  const ctx = el.getContext('2d')
  if (!ctx) return
  const turn = Math.PI / 180
  const ink = amber ? '#ffb574' : '#9de7c3'
  const [u, v] = responses[k]
  const reach = 168 / Math.hypot(...responses[0])
  const tau = Math.PI * 2
  ctx.setTransform(1, 0, 0, 1, 256, 256)
  ctx.clearRect(-256, -256, 512, 512)
  function disc(x, y, r, fill, line, width = 1) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, tau)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (line) {
      ctx.strokeStyle = line
      ctx.lineWidth = width
      ctx.stroke()
    }
  }
  function stroke(a, b, c, d, color, width) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(a, b)
    ctx.lineTo(c, d)
    ctx.stroke()
  }
  const body = ctx.createLinearGradient(-45, -225, 42, 238)
  body.addColorStop(0, '#45625c')
  body.addColorStop(0.35, '#223d39')
  body.addColorStop(1, '#0b211f')
  disc(0, 6, 229, '#06151473')
  disc(0, 0, 228, body, '#759489', 2)
  disc(0, 0, 211, '#0c2523', '#061815', 5)
  const well = ctx.createRadialGradient(-26, -42, 12, 0, 0, 211)
  well.addColorStop(0, '#173d39')
  well.addColorStop(1, '#0e2623')
  disc(0, 0, 204, well)
  ctx.lineCap = 'round'
  for (let i = 0; i < 360; i += 5) {
    const n = i * turn,
      x = Math.cos(n),
      y = Math.sin(n)
    const strong = i % 45 === 0
    const d = strong ? 178 : i % 15 === 0 ? 186 : 193
    stroke(
      x * d,
      y * d,
      x * 201,
      y * 201,
      strong ? '#dce7d6' : i % 15 === 0 ? '#7c9e92' : '#5d7a73',
      strong ? 5 : 2.5,
    )
  }
  for (let r of [56, 112, 168]) disc(0, 0, r, null, '#41605c', 1.7)
  for (let i = 0; i < 180; i += 45) {
    const x = 168 * Math.cos(i * turn),
      y = 168 * Math.sin(i * turn)
    stroke(-x, -y, x, y, '#496968', 1.9)
  }
  ctx.setLineDash([5, 9])
  stroke(0, 0, 201 * Math.cos(k * turn), 201 * Math.sin(k * turn), '#fff5d1', 4)
  ctx.setLineDash([])
  ctx.save()
  ctx.rotate(k * turn)
  ctx.beginPath()
  ctx.moveTo(201, 0)
  ctx.lineTo(245, 19)
  ctx.lineTo(245, -19)
  ctx.closePath()
  ctx.fillStyle = '#fff3d3'
  ctx.strokeStyle = '#0f2725'
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.fill()
  ctx.restore()
  // Trace the output locus for the whole turn, then draw the current reading.
  ctx.beginPath()
  for (let [x, y] of responses) ctx.lineTo(reach * x, reach * y)
  ctx.closePath()
  ctx.strokeStyle = ink + '8a'
  ctx.lineWidth = 6
  ctx.stroke()
  const x = reach * u,
    y = reach * v
  disc(0, 0, 6, '#acc4b9')
  if (x || y) stroke(0, 0, x, y, ink, 8)
  ctx.shadowColor = ink + '7f'
  ctx.shadowBlur = 22
  disc(x, y, 16, ink, '#09231d', 5)
  ctx.shadowBlur = 0
  if (!x && !y) {
    stroke(-7, -7, 7, 7, '#422716', 4)
    stroke(7, -7, -7, 7, '#422716', 4)
  }
}
function drawFine() {
  const k = $('direction').valueAsNumber
  const controls = ['roundWheel', 'splitWheel']
  const readings = controls.map((dial, i) => {
    const [x, y] = fine[i][k]
    paint(dial, fine[i], k, i === 1)
    const heading = (Math.round((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360
    const label = x || y ? heading + '°' : words.still
    const line = $(i ? 'secondReading' : 'firstReading')
    line.dataset.longest = words.still
    line.replaceChildren(element('span', label))
    return label
  })
  text('bearing', k + '°')
  $('direction').setAttribute(
    'aria-valuetext',
    k + '°, ' + words.radial + ' ' + readings[0] + ', ' + words.axes + ' ' + readings[1],
  )
  $('tool').href =
    (local ? 'stick.html' : '../look/') + (language === 'en' ? '#fine/' : '#' + language + '/fine/') + k
  for (const b of $('fine').querySelectorAll('[data-turn]'))
    b.setAttribute('aria-pressed', String(Number(b.dataset.turn) === k))
}
function fineView(show) {
  $('plate').hidden = $('exampleBar').hidden = show
  $('fine').hidden = !show
  if (!show) return
  for (const id of ['reach', 'radial', 'axes']) text(id, words[id])
  label('direction', words.inputHeading)
  text('note', words.fineNote)
  $('study').href = repo + 'studies/look/README.md#where-the-diagonal-went'
  put('#tool span', words.compareFine)
  drawFine()
}
$('direction').oninput = drawFine
for (const b of $('fine').querySelectorAll('[data-turn]'))
  b.onclick = () => {
    $('direction').value = b.dataset.turn
    drawFine()
  }
