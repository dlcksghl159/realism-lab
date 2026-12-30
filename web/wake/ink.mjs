// Read only the on-screen numerals of our own film. Positions are in coded pixels.
// The player can use the media clock alone when a frame is unavailable.
export const left = 1754,
  top = 864,
  w = 76,
  h = 26
const start = 240,
  end = 1680
export const bytes = Math.ceil((w * h) / 32)
export function stencil(bright) {
  const code = new Uint8Array(bytes)
  for (let y = 0, j = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2, j++) if (bright(x, y) > 128) code[j >> 3] |= 1 << (j & 7)
  return code
}
const ones = Uint8Array.from({ length: 256 }, (_, k) => k.toString(2).replaceAll('0', '').length)
export function recognizer(reference, minimum = 8) {
  const data = Uint8Array.from(atob(reference), (c) => c.charCodeAt(0))
  const rows = []
  for (let offset = 0; offset < data.length; offset += 1 + bytes) {
    const row = { id: rows.length, code: data.subarray(offset + 1, offset + 1 + bytes) }
    for (let n = 0; n < data[offset]; n++) rows.push(row)
  }
  if (rows.length !== end - start) throw Error('Unexpected print length')
  function closest(sample, guess) {
    let found = null,
      best = Infinity,
      next = Infinity,
      previous
    for (let i = Math.max(guess - 12, start); i < Math.min(guess + 13, end); i++) {
      const row = rows[i - start]
      if (row === previous) {
        if (found?.id === row.id && Math.abs(i - guess) < Math.abs(found.n - guess)) found.n = i
        continue
      }
      previous = row
      let d = 0
      for (let j = 0; j < bytes; j++) d += ones[sample[j] ^ row.code[j]]
      if (d < best) {
        next = best
        best = d
        found = { id: row.id, n: i }
      } else if (d < next) next = d
    }
    return {
      match: best <= 24 && next - best >= minimum ? found.n : null,
      distance: best,
      margin: next - best,
    }
  }
  return closest
}

export function inkReader(ref) {
  const closest = recognizer(ref)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  return (movie, n) => {
    if (
      n < start - 12 ||
      n >= end + 12 ||
      movie.readyState < 2 ||
      !movie.videoWidth ||
      !movie.videoHeight ||
      !g
    )
      return null
    try {
      g.clearRect(0, 0, w, h)
      // An adaptive decoder can report a smaller picture than the encoded file.
      g.drawImage(movie, -left, -top, 1920, 1080)
      const a = g.getImageData(0, 0, w, h).data
      if (!a[3] || !a[a.length - 1]) return null
      const bits = stencil((x, y) => {
        const k = 4 * (x + w * y)
        return 0.2126 * a[k] + 0.7152 * a[k + 1] + 0.0722 * a[k + 2]
      })
      return closest(bits, n).match
    } catch {
      return null
    }
  }
}
