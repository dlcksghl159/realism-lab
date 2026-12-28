/** Direct slot arithmetic, independent of Python's recorded picture walk.
 * All returned times are microseconds. The rational variant keeps integer
 * numerators through every comparison and divides only for display. */
export const RATES = [24, 30, 60, 90, 120, 144]
export const LIFETIMES = [25000, 75000, 150000]
export const DELAYS = [60000, 100000, 140000]
export const GAPS = [0, 75000, 225000]
export const CLOSE = 150000
export const SOUND = 20000
export const PHASES = 128

export function schedule({ rate, phase, gap, life, delay }, rational = false) {
  if (
    !RATES.includes(rate) ||
    !Number.isInteger(phase) ||
    phase < 0 ||
    phase >= PHASES ||
    !GAPS.includes(gap) ||
    !LIFETIMES.includes(life) ||
    !DELAYS.includes(delay)
  )
    throw RangeError('Unknown warning schedule')

  const unit = rational ? PHASES * rate : 1
  const step = rational ? PHASES * 1000000 : Math.round(1000000 / rate)
  const origin = Math.floor((phase * step) / PHASES)
  const skip = Math.ceil(rate / 20)
  const slot = (t) => Math.ceil((t - origin) / step)
  const time = (i) => origin + i * step
  const cut = slot(gap * unit)
  const next = (t) => {
    const i = slot(t)
    return i >= cut && i < cut + skip ? cut + skip : i
  }

  const start = time(next(0))
  const end = CLOSE * unit
  const visible = start < life * unit
  const release = time(next(life * unit))
  const last = Math.min(end, release)
  const press = start + delay * unit
  const poll = time(next(press))
  const status = (t) => (visible ? (t < end ? 'inside' : 'late') : null)
  // Subtract missing samples before the cue turns off, even if the cut
  // straddles the final visible slot.
  const count = slot(life * unit)
  const shown = count - Math.min(skip, Math.max(0, count - cut))
  const lead = visible ? (end - start) / unit : 0
  return {
    slot0: origin / unit,
    step: step / unit,
    skip,
    cut: cut || 0,
    gapStart: time(cut - 1) / unit,
    gapEnd: time(cut + skip) / unit,
    start: visible ? start / unit : null,
    release: visible ? release / unit : null,
    lead,
    duration: visible ? (last - start) / unit : 0,
    pictures: shown || 0,
    either: Math.max(lead, CLOSE - SOUND),
    press: visible ? press / unit : null,
    poll: visible ? poll / unit : null,
    sent: status(press),
    received: status(poll),
  }
}

export function sweep(params, rational = false) {
  let seen = 0,
    sent = 0,
    received = 0,
    soundEarlier = 0
  for (let phase = 0; phase < PHASES; phase++) {
    const t = schedule({ ...params, phase }, rational)
    seen += Number(t.pictures > 0)
    sent += Number(t.sent === 'inside')
    received += Number(t.received === 'inside')
    soundEarlier += Number(t.either > t.lead)
  }
  return { seen, sent, received, soundEarlier }
}
