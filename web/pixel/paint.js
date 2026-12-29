/** Tiny integer drawing tools. All illustrations are made locally. */
export function dice(seed) {
  let x = seed | 0
  return (a, b) => {
    x = (Math.imul(x, 1664525) + 1013904223) | 0
    return a + Math.floor(((x >>> 0) / 4294967296) * (b + 1 - a))
  }
}
export function paper(w, h) {
  const sheet = document.createElement('canvas')
  sheet.width = w
  sheet.height = h
  const g = sheet.getContext('2d')
  g.imageSmoothingEnabled = false
  return sheet
}
export function ink(g) {
  function box(x, y, w, h, c) {
    g.fillStyle = c
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  const dot = (x, y, c) => box(x, y, 1, 1, c)
  function disk(x, y, rx, ry, c) {
    for (let i = -ry; i <= ry; i++) {
      const t = Math.floor(rx * Math.sqrt(1 - (i / (ry + 0.32)) ** 2) + 0.16)
      box(x - t, y + i, t * 2 + 1, 1, c)
    }
  }
  function stroke(x1, y1, x2, y2, c, w = 1, h = w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))))
    for (let i = 0; i <= n; i++) box(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, w, h, c)
  }
  function glow(x, y, r, c) {
    const v = g.createRadialGradient(x, y, 0, x, y, r)
    v.addColorStop(0, c)
    v.addColorStop(0.42, c.slice(0, 7) + '39')
    v.addColorStop(1, c.slice(0, 7) + '00')
    box(x - r, y - r, 2 * r, 2 * r, v)
  }
  function cord(x, y, to, end, k, c, skip = 1) {
    for (let a = x; a < to; a += skip) {
      const u = (a - x) / (to - x)
      dot(a, y + (end - y) * u + 4 * k * u * (1 - u), c)
    }
  }
  return { box, dot, disk, stroke, glow, cord }
}
export function blend(a, b, t) {
  let out = '#'
  for (let j = 1; j < 7; j += 2) {
    const c = (s) => parseInt(s.slice(j, j + 2), 16)
    out += Math.round(c(a) + (c(b) - c(a)) * Math.max(0, Math.min(1, t)))
      .toString(16)
      .padStart(2, '0')
  }
  return out
}
export function letter(g, x, y, shade = false) {
  const { box, stroke } = ink(g)
  const line = shade ? '#8783a8' : '#c26245'
  box(x - 5, y - 4, 11, 8, '#1a1732')
  box(x - 4, y - 3, 9, 6, shade ? '#403c68' : '#fff3c2')
  stroke(x - 4, y - 3, x, y, line)
  stroke(x + 4, y - 3, x, y, line)
  box(x - 1, y, 3, 2, shade ? '#a99ab8' : '#e34d3d')
}
