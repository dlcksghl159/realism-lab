/** Nearest pair of occupied pixel centres. See clarity.md.
 * Column nearest sites plus a lower envelope across each row.
 * Method reference: Felzenszwalb and Huttenlocher, 2012, doi:10.4086/toc.2012.v008a019.
 * Two independent single-channel Uint8Array masks. Overlap says nothing about depth.
 */
export function maskGap(width, height, a, b, threshold = 1) {
  if (
    ![width, height].every((x) => Number.isSafeInteger(x) && x > 0 && x <= 1e6) ||
    width * height > 0x7fffffff ||
    !Number.isInteger(threshold) ||
    threshold < 1 ||
    threshold > 255
  )
    throw RangeError('Invalid raster size or coverage threshold')
  const n = width * height
  if (
    ![a, b].every((m) => (m instanceof Uint8Array || m instanceof Uint8ClampedArray) && m.length === n)
  )
    throw TypeError('Pass two aligned coverage byte arrays, one sample per pixel')
  let countA = 0,
    countB = 0,
    overlap = 0
  let ia = -1,
    ib = -1,
    best = Infinity
  for (let i = 0; i < n; i++) {
    const left = a[i] >= threshold,
      right = b[i] >= threshold
    countA += Number(left)
    countB += Number(right)
    if (left && right) {
      if (!overlap) ia = ib = i
      overlap++
    }
  }
  const point = (i) => (i < 0 ? null : [(i % width) + 0.5, Math.floor(i / width) + 0.5])
  const result = () => ({
    countA,
    countB,
    overlap,
    gap: ia < 0 ? null : Math.sqrt(best),
    a: point(ia),
    b: point(ib),
  })
  if (overlap) best = 0
  if (!countA || !countB || overlap) return result()

  // Store the nearest occupied row of A for each column at each query height.
  const row = new Int32Array(n)
  const last = new Int32Array(width).fill(-1)
  for (let i = 0; i < n; i++) {
    const x = i % width
    if (a[i] >= threshold) last[x] = Math.floor(i / width)
    row[i] = last[x]
  }
  last.fill(-1)
  for (let i = n - 1; i >= 0; i--) {
    const x = i % width,
      y = Math.floor(i / width)
    if (a[i] >= threshold) last[x] = y
    if (last[x] >= 0 && (row[i] < 0 || last[x] - y < y - row[i])) row[i] = last[x]
  }

  // Each non-empty column offers (x-site)^2 + verticalError^2.
  // Keep the first integer x where a new site strictly wins, preserving ties.
  const sites = new Int32Array(width)
  const starts = new Float64Array(width)
  const cost = new Float64Array(width)
  for (let y = 0; y < height; y++) {
    const base = y * width
    let length = 0
    for (let x = 0; x < width; x++) {
      if (row[base + x] < 0) continue
      cost[x] = x * x + (y - row[base + x]) ** 2
      let start = 0
      while (length) {
        const j = sites[length - 1]
        start = Math.floor((cost[x] - cost[j]) / (2 * (x - j))) + 1
        if (start > starts[length - 1]) break
        length--
      }
      if (length === 0) start = 0
      if (start < width) {
        sites[length] = x
        starts[length++] = start
      }
    }
    let top = 0
    for (let x = 0; x < width; x++) {
      if (b[base + x] < threshold) continue
      while (top + 1 < length && starts[top + 1] <= x) top++
      const j = sites[top]
      const near = row[base + j]
      const d = (x - j) ** 2 + (y - near) ** 2
      if (d < best) {
        best = d
        ia = near * width + j
        ib = base + x
      }
    }
  }
  return result()
}
