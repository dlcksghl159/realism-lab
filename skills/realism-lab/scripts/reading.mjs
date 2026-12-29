// Text checks for one rendered label and a list of time-limited messages.
// No language has a built-in speed. Compare project assumptions explicitly.
export function labelLines(boxes, vertical = false) {
  // Pass the text range rectangles of one short, single-style label. Shaping,
  // fallback fonts or bidi runs can produce several fragments on one line.
  const lines = []
  for (const rect of boxes) {
    const { left, top, width, height } = rect
    if (![left, top, width, height].every(Number.isFinite) || height < 0 || width < 0)
      throw new TypeError('Expected finite rectangles with non-negative dimensions')
    if (!width || !height) continue
    const size = vertical ? width : height
    const mid = (vertical ? left : top) + size / 2
    lines.push([mid, size])
  }
  lines.sort((a, b) => a[0] - b[0] || b[1] - a[1])
  let count = 0,
    center = 0,
    height = 0
  for (const [mid, size] of lines) {
    if (!count || mid - center >= Math.min(size, height) / 2) {
      count++
      center = mid
      height = size
    }
  }
  return count
}

function finite(value, name, allowZero = false) {
  if (!Number.isFinite(value) || value < 0 || (!allowZero && value === 0))
    throw new RangeError(name + ' must be ' + (allowZero ? 'non-negative' : 'positive') + ' and finite')
  return value
}

// Find a time window that is short even for a reader who can pause and
// resume messages instantly. Check only cues entirely contained in it.
// Re-evaluate within overlapping groups. Keep one witness per group.
function crowded(group) {
  if (group.length < 2) return null
  const deadlines = [...new Set(group.map((r) => r.endMs))]
  let worst = null
  for (const endMs of deadlines) {
    let required = 0,
      count = 0
    for (let i = group.length - 1; i >= 0; i--) {
      const r = group[i]
      if (r.endMs > endMs) continue
      required += r.requiredMs
      count++
      if (count < 2) continue
      const slackMs = (endMs - r.startMs) / r.speed - required
      if (slackMs < -1e-7 && (!worst || slackMs < worst.slackMs))
        worst = { startMs: r.startMs, endMs, slackMs }
    }
  }
  if (!worst) return null
  const ids = group.filter((c) => c.startMs >= worst.startMs && c.endMs <= worst.endMs).map((c) => c.id)
  return { ...worst, ids }
}

export function readingWindows(messages, { locale, perSecond, speed = 1, overheadMs = 0 } = {}) {
  if (!Array.isArray(messages)) throw new TypeError('Expected an array of displayed messages')
  finite(perSecond, 'perSecond')
  finite(speed, 'speed')
  finite(overheadMs, 'overheadMs', true)
  if (typeof locale !== 'string' || !locale.trim() || !Intl.Segmenter.supportedLocalesOf(locale).length)
    throw new RangeError('Choose a supported locale')
  const segmenter = new Intl.Segmenter(locale, { granularity: 'grapheme' })
  const seen = new Set()
  const rows = messages.map(({ id, startMs, endMs, text }) => {
    if (typeof id !== 'string' || !id.trim() || seen.has(id))
      throw new TypeError('Give each message a unique string id')
    seen.add(id)
    if (typeof text !== 'string' || !text.trim()) throw new TypeError('Supply the displayed plain text')
    finite(startMs, 'startMs', true)
    finite(endMs, 'endMs')
    if (endMs <= startMs) throw new RangeError('endMs must follow startMs')
    // Include spaces, brackets and punctuation. Newline controls do not add a visible unit.
    let units = 0
    for (const part of segmenter.segment(text)) {
      if (!/^[\n\r\u2028\u2029]+$/u.test(part.segment)) units++
    }
    const availableMs = finite((endMs - startMs) / speed, 'availableMs')
    const requiredMs = finite((units * 1000) / perSecond + overheadMs, 'requiredMs')
    const slackMs = availableMs - requiredMs
    const rate = finite((1000 * units) / availableMs, 'rate')
    return {
      id,
      startMs,
      endMs,
      units,
      speed,
      rate,
      availableMs,
      requiredMs,
      slackMs,
      tight: slackMs < -1e-7,
    }
  })
  const overlaps = []
  let group = [],
    until = -Infinity
  const finish = () => {
    const witness = crowded(group)
    if (witness) overlaps.push(witness)
    group = []
  }
  for (const r of [...rows].sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs)) {
    if (r.startMs >= until) finish()
    group.push(r)
    until = Math.max(until, r.endMs)
  }
  finish()
  return { locale, perSecond, speed, overheadMs, rows, overlaps }
}
