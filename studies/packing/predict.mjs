// Compute the five choices in PNG method 0. A row chooses one predictor
// across all RGB bytes. A sample's left neighbor is three bytes back.
export function predict(rgb, width, height) {
  const stride = 3 * width
  const signed = Buffer.alloc((stride + 1) * height)
  const entropy = Buffer.alloc(signed.length)
  const sub = Buffer.alloc(signed.length)
  const trial = Array.from({ length: 5 }, (_, id) => {
    const row = Buffer.alloc(stride + 1)
    row[0] = id
    return row
  })
  const w = new Float64Array(stride + 1)
  for (let i = 1; i <= stride; i++) w[i] = i * Math.log2(i)
  const histogram = new Uint32Array(256)
  for (let y = 0; y < height; y++) {
    const start = stride * y
    for (let i = start; i < start + stride; i++) {
      const byte = rgb[i]
      const a = i < start + 3 ? 0 : rgb[i - 3]
      const b = y ? rgb[i - stride] : 0
      const c = y && i >= start + 3 ? rgb[i - stride - 3] : 0
      const da = Math.abs(b - c), db = Math.abs(a - c), dc = Math.abs(a + b - 2 * c)
      const near = da <= db && da <= dc ? a : db <= dc ? b : c
      const j = i - start + 1
      trial[0][j] = byte
      trial[1][j] = byte - a
      trial[2][j] = byte - b
      trial[3][j] = byte - ((a + b) >> 1)
      trial[4][j] = byte - near
    }
    trial[1].copy(sub, start + y)
    let err = Infinity, bitCost = Infinity
    for (const row of trial) {
      histogram.fill(0)
      let sum = 0, score = 0
      for (let k = 1; k <= stride; k++) {
        const n = row[k]
        sum += Math.min(n, 256 - n)
        histogram[n]++
      }
      for (let k = 0; k < 256; k++) score -= w[histogram[k]]
      if (sum < err) {
        row.copy(signed, start + y)
        err = sum
      }
      if (score < bitCost) {
        row.copy(entropy, start + y)
        bitCost = score
      }
    }
  }
  return { sub, signed, entropy }
}
