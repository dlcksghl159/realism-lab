// A bounded experiment in the cost of a literal versus a backward copy.
// The output is a zlib stream. Only nonempty scanline data is used here.
import assert from 'node:assert/strict'
import { inflateSync } from 'node:zlib'

// Code ranges from RFC 1951, section 3.2.5. Keep the information in one
// table per alphabet, including the special code for a full 258-byte copy.
function ranges(first, widths, count, last) {
  const extra = new Uint8Array(last + 1)
  const index = new Uint8Array(last + 1)
  const residue = new Uint16Array(last + 1)
  let cursor = first
  for (let symbol = 0; symbol < count; symbol++) {
    const width = widths(symbol)
    const size = symbol === 27 && last === 258 ? 31 : 1 << width
    for (let n = 0; n < size; n++, cursor++) {
      extra[cursor] = width
      index[cursor] = symbol
      residue[cursor] = n
    }
  }
  assert.equal(cursor, last + 1)
  return { index, extra, residue }
}
const length = ranges(3, j => j === 28 ? 0 : Math.max(0, (j >> 2) - 1), 29, 258)
const offset = ranges(1, j => Math.max(0, (j >> 1) - 1), 30, 32768)
const order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]

class Bits {
  out = []
  partial = 0
  n = 0

  put(value, count) {
    this.partial |= value << this.n
    this.n += count
    while (this.n >= 8) {
      this.out.push(this.partial & 255)
      this.partial >>>= 8
      this.n -= 8
    }
  }

  get size() { return 8 * this.out.length + this.n }

  append(other) {
    for (const byte of other.out) this.put(byte, 8)
    this.put(other.partial, other.n)
  }
}

// Standard Huffman tree. Retry with a raised frequency floor if a very
// infrequent symbol ended up deeper than the format allows.
function book(weights, maxDepth) {
  const live = []
  for (let s = 0; s < weights.length; s++) if (weights[s]) live.push(s)
  if (!live.length) live.push(0)
  if (live.length === 1) live.push(live[0] === 0 ? 1 : 0)
  live.sort((a, b) => weights[a] - weights[b])
  const depths = new Uint8Array(weights.length)
  for (let floor = 1; ; floor *= 2) {
    const leaves = live.map(key => ({ key, count: Math.max(floor, weights[key]) }))
    const queue = []
    let i = 0, j = 0
    function pop() {
      const leaf = j === queue.length || (i < leaves.length && leaves[i].count <= queue[j].count)
      return leaf ? leaves[i++] : queue[j++]
    }
    for (let k = 1; k < leaves.length; k++) {
      const a = pop(), b = pop()
      queue.push({ a, b, count: a.count + b.count })
    }
    function visit(node, depth) {
      if (node.key !== undefined) depths[node.key] = depth
      else {
        visit(node.a, depth + 1)
        visit(node.b, depth + 1)
      }
    }
    visit(queue.at(-1), 0)
    if (Math.max(...depths) <= maxDepth) break
  }
  const pattern = new Uint16Array(weights.length)
  let code = 0
  for (let bits = 1; bits <= maxDepth; bits++) {
    code *= 2
    for (let i = 0; i < weights.length; i++) {
      if (depths[i] !== bits) continue
      for (let j = 0; j < bits; j++) pattern[i] = (pattern[i] << 1) | ((code >> j) & 1)
      code++
    }
  }
  assert.equal(code, 1 << maxDepth)
  return { depths, write: (bits, i) => bits.put(pattern[i], depths[i]) }
}

function treeHeader(bits, lit, dist) {
  const symbols = []
  const frequencies = new Uint32Array(19)
  function add(k, payload = 0, width = 0) {
    frequencies[k]++
    symbols.push([k, payload, width])
  }
  const a = [...lit.depths], b = [...dist.depths]
  while (!a.at(-1)) a.pop()
  while (!b.at(-1)) b.pop()
  const sizes = a.concat(b)
  for (let i = 0; i < sizes.length;) {
    const k = sizes[i]
    let n = 1
    while (sizes[i + n] === k && n < 138) n++
    if (!k && n >= 11) add(18, n - 11, 7)
    else if (!k && n >= 3) add(17, n - 3, 3)
    else if (i && sizes[i - 1] === k && n >= 3) {
      n = Math.min(n, 6)
      add(16, n - 3, 2)
    } else {
      n = 1
      add(k)
    }
    i += n
  }
  const codes = book(frequencies, 7)
  let count = order.length
  while (count > 4 && !codes.depths[order[count - 1]]) count--
  bits.put(a.length - 257, 5)
  bits.put(b.length - 1, 5)
  bits.put(count - 4, 4)
  for (let i = 0; i < count; i++) bits.put(codes.depths[order[i]], 3)
  for (const [symbol, payload, width] of symbols) {
    codes.write(bits, symbol)
    bits.put(payload, width)
  }
}

// A tree orders 258-byte prefixes. New entries become roots, so recent
// matches are visited first. Keep only the nearest reference for each
// attainable length. A farther offset might still have a cheaper code.
function matches(bytes, base, size, head, links, limit) {
  const begin = new Uint32Array(size + 1)
  const found = []
  for (let i = 0; i < size; i++) {
    begin[i] = found.length
    const p = base + i
    const key = bytes[p] | (bytes[p + 1] << 8) | (bytes[p + 2] << 16)
    const bucket = Math.imul(key, 0x9e3779b1) >>> 14
    let q = head[bucket]
    head[bucket] = p
    // Split the old tree around this prefix. The two pending links
    // become the rightmost lower branch and leftmost upper branch.
    let below = 2 * (p & 65535), above = below + 1
    let lower = 0, upper = 0, seen = 2
    const cap = Math.min(258, bytes.length - p)
    let trials = 0
    for (; q >= 0 && p - q <= 32768 && trials < limit; trials++) {
      let k = Math.min(lower, upper)
      while (k < cap && bytes[q + k] === bytes[p + k]) k++
      const usable = Math.min(k, size - i)
      if (usable > seen) {
        found.push((p - q) * 512 + usable)
        seen = usable
      }
      const slot = 2 * (q & 65535)
      if (k === cap) {
        links[below] = links[slot]
        links[above] = links[slot + 1]
        break
      }
      if (bytes[q + k] < bytes[p + k]) {
        links[below] = q
        below = slot + 1
        lower = k
        q = links[below]
      } else {
        links[above] = q
        above = slot
        upper = k
        q = links[above]
      }
    }
    if (q < 0 || p - q > 32768 || trials === limit) {
      links[below] = -1
      links[above] = -1
    }
  }
  begin[size] = found.length
  return { begin, found }
}

// Approximate symbol prices from the preceding parse. Charge the exact
// number of extra bits for each length and distance in the recurrence.
function prices(freq) {
  const total = freq.reduce((a, b) => a + b, 0)
  return Float64Array.from(freq, n => Math.min(15, Math.log2((total + 1) / (n || 0.5))))
}

function block(bytes, base, size, choices, passes) {
  const { begin, found } = choices
  const remaining = new Float64Array(size + 1)
  const jump = new Uint16Array(size)
  const back = new Uint16Array(size)
  const lit = new Uint32Array(286), dist = new Uint32Array(30)
  for (let i = base; i < base + size; i++) lit[bytes[i]]++
  for (let k = 257; k < lit.length; k++) lit[k] = Math.ceil(size / (50 + (k - 257) * 20))
  dist.fill(1)
  let best = null
  for (let pass = 0; pass < passes; pass++) {
    const a = prices(lit), b = prices(dist)
    // Compare a literal with each retained copy followed by the cheapest
    // remaining suffix. A tie keeps the earlier choice.
    for (let i = size - 1; i >= 0; i--) {
      let cost = a[bytes[base + i]] + remaining[i + 1]
      let next = 1, distance = 0, k = 3
      for (let j = begin[i]; j < begin[i + 1]; j++) {
        const d = found[j] >>> 9, upto = found[j] & 511
        const step = b[offset.index[d]] + offset.extra[d]
        for (; k <= upto; k++) {
          const value = step + a[257 + length.index[k]] + length.extra[k] + remaining[i + k]
          if (value < cost) {
            cost = value
            next = k
            distance = d
          }
        }
      }
      remaining[i] = cost
      jump[i] = next
      back[i] = distance
    }
    lit.fill(0)
    dist.fill(0)
    lit[256] = 1
    for (let i = 0; i < size; i += jump[i]) {
      if (jump[i] === 1) lit[bytes[base + i]]++
      else {
        lit[257 + length.index[jump[i]]]++
        dist[offset.index[back[i]]]++
      }
    }
    // Compare complete block sizes including dynamic tables. Refining
    // the probabilities does not guarantee a smaller bitstream.
    const l = book(lit, 15), d = book(dist, 15), bits = new Bits()
    treeHeader(bits, l, d)
    for (let i = 0; i < size; i += jump[i]) {
      const k = jump[i], m = back[i]
      if (k === 1) l.write(bits, bytes[base + i])
      else {
        l.write(bits, 257 + length.index[k])
        bits.put(length.residue[k], length.extra[k])
        d.write(bits, offset.index[m])
        bits.put(offset.residue[m], offset.extra[m])
      }
    }
    l.write(bits, 256)
    if (!best || bits.size < best.size) best = bits
  }
  return best
}

export function pack(bytes) {
  const span = 32768, trials = 96, passes = 3
  assert(bytes.length > 0 && bytes.length <= 12_100_000)
  const heads = new Int32Array(1 << 18).fill(-1)
  const links = new Int32Array(2 * 65536)
  const stream = new Bits()
  stream.put(0x78, 8)
  stream.put(0xda, 8)
  for (let base = 0; base < bytes.length; base += span) {
    const count = Math.min(span, bytes.length - base)
    stream.put(Number(base + count === bytes.length), 1)
    stream.put(2, 2)
    const options = matches(bytes, base, count, heads, links, trials)
    stream.append(block(bytes, base, count, options, passes))
  }
  if (stream.n) stream.out.push(stream.partial)
  // RFC 1950 wrapper ends with Adler-32, most significant byte first.
  let a = 1, b = 0
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521
    b = (b + a) % 65521
  }
  stream.out.push(b >>> 8, b & 255, a >>> 8, a & 255)
  const result = Buffer.from(stream.out)
  assert(inflateSync(result).equals(bytes), 'DEFLATE round trip')
  return result
}
