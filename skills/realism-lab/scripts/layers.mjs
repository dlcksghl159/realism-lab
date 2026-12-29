// A transparent pixel can see the outside if a path through clear neighbors
// reaches any border. The default ignores diagonal contact.
export function holes(ids, w, diagonal = false) {
  if (!Number.isSafeInteger(w) || w < 1 || !ids?.length || ids.length % w || ids.length > 0xffffffff)
    throw RangeError('Expected a nonempty rectangular grid and its integer width')
  for (let i = 0; i < ids.length; i++)
    if (!Number.isSafeInteger(ids[i]) || ids[i] < 0)
      throw TypeError('Part IDs must be nonnegative integers')
  const ext = new Uint8Array(ids.length),
    stack = new Uint32Array(ids.length)
  const flood = (start, kind) => {
    let n = 0,
      read = 0
    const push = (i) => {
      if (ids[i] === 0 && !ext[i]) {
        ext[i] = kind
        stack[n++] = i
      }
    }
    push(start)
    while (read < n) {
      const i = stack[read++]
      if (i % w !== 0) push(i - 1)
      if (i % w !== w - 1) push(i + 1)
      if (i >= w) push(i - w)
      if (i + w < ids.length) push(i + w)
      if (diagonal) {
        if (i >= w && i % w !== 0) push(i - w - 1)
        if (i >= w && i % w !== w - 1) push(i - w + 1)
        if (i + w < ids.length && i % w !== 0) push(i + w - 1)
        if (i + w < ids.length && i % w !== w - 1) push(i + w + 1)
      }
    }
    return n
  }
  for (let i = 0; i < w; i++) {
    flood(i, 1)
    flood(ids.length - 1 - i, 1)
  }
  for (let i = w; i < ids.length - w; i += w) {
    flood(i, 1)
    flood(i + w - 1, 1)
  }
  let holes = 0,
    count = 0,
    largest = 0
  for (let i = 0; i < ids.length; i++) {
    if (!ids[i] && !ext[i]) {
      const n = flood(i, 2)
      count++
      holes += n
      if (n > largest) largest = n
    }
  }
  return { ext, holes, count, largest }
}

// Remove a single layer from a second render at exactly the same instant.
// A change elsewhere can signal a different pose, crop, cutout or ID pass.
export function dropLayer(before, after, w, part, diagonal = false) {
  if (!Number.isSafeInteger(part) || part <= 0 || before?.length !== after?.length)
    throw RangeError('Expected a positive layer ID and equal grid sizes')
  const start = holes(before, w, diagonal)
  const end = holes(after, w, diagonal)
  const revealed = new Map()
  let visible = 0,
    inner = 0,
    outer = 0,
    elsewhere = 0,
    opened = 0,
    clipped = false
  for (let i = 0; i < before.length; i++) {
    const b = before[i],
      a = after[i]
    if (a === part) throw Error('Removed layer is still visible')
    if ((b || a) && (i < w || i >= before.length - w || !(i % w) || i % w === w - 1)) clipped = true
    if (start.ext[i] === 2 && end.ext[i] === 1) opened++
    if (b !== part) {
      if (b !== a) elsewhere++
      continue
    }
    visible++
    if (a) revealed.set(a, (revealed.get(a) || 0) + 1)
    else if (end.ext[i] === 2) inner++
    else outer++
  }
  return { start, end, visible, inner, outer, revealed, elsewhere, opened, clipped }
}
