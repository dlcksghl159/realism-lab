import * as T from 'three'
export function engraving(n) {
  const page = document.createElement('canvas')
  page.width = page.height = n
  const c = page.getContext('2d'),
    tau = Math.PI * 2
  c.scale(n / 3.4, n / 3.4)
  c.fillStyle = '#000'
  c.fillRect(0, 0, 3.4, 3.4)
  c.translate(1.7, 2.09)
  function ring(r, w, amount, gold = false) {
    c.strokeStyle = 'rgba(255,' + (gold ? 255 : 0) + ',0,' + amount + ')'
    c.lineWidth = w
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.stroke()
  }
  c.strokeStyle = '#330000'
  c.lineWidth = 0.001
  c.beginPath()
  for (let i = -16; i <= 16; i++) {
    c.moveTo(i / 10, -2.1)
    c.lineTo(i / 10, 1.4)
    c.moveTo(-1.71, i / 10)
    c.lineTo(1.71, i / 10)
  }
  c.stroke()
  for (let i = 0; i < 7; i++) ring(0.19 + i * 0.15, 0.0014, 0.49)
  for (const r of [0.164, 0.177, 1.117, 1.183, 1.193, 1.253]) ring(r, 0.0029, 0.66, true)
  for (let i = 0; i < 360; i++) {
    const a = (i * Math.PI) / 180
    c.save()
    c.rotate(a)
    c.fillStyle = i % 5 === 0 ? '#ffff00' : '#8f0000'
    c.fillRect(-0.00145, -1.18, 0.0029, i % 10 === 0 ? 0.059 : i % 5 === 0 ? 0.038 : 0.017)
    if (i % 10 === 0) {
      c.fillStyle = '#cc0000'
      c.fillRect(-0.0007, -1.11, 0.0014, 0.93)
      c.font = '.032px monospace'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(String(i > 180 ? i - 360 : i) + '°', 0, -1.222)
    }
    c.restore()
  }
  const map = new T.CanvasTexture(page)
  map.flipY = false
  map.anisotropy = 4
  return map
}
