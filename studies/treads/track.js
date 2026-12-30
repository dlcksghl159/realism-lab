// One tick is 50 ms. This replay advances the axle in 5 or 10 cm increments.
// The independent Python check finds crossing times directly from the endpoints.
const Tracks = (() => {
  const ends = { steady:70, slow:140, wait:110, reverse:90 }
  const choices = {
    reach:    ['steady','full', 'life','travel'],
    clock:    ['slow',  'full', 'timer','travel'],
    hold:     ['wait',  'full', 'travel','both'],
    back:     ['reverse','full','travel','lugs'],
    station:  ['reverse','full','travel','position'],
    narrow:   ['steady','strip','travel','lugs'],
    slots:    ['reverse','full','fifo','cells'],
    clean:    ['steady','dry',  'timer','lugs']
  }

  function advance(run, t) {
    if (run === 'slow') return 5
    if (run === 'reverse' && t > 20 && t <= 30) return -10
    if (run === 'wait' && t > 16 && t <= 56) return 0
    return 10
  }

  function roll(run, mode, dose, source, store = 'age') {
    const life = store !== 'age' ? 240 : 80 * ((mode === 'life' || mode === 'both') ? dose : 1)
    const end = ends[run]
    const events = [], positions = [0], stamps = []
    const teeth = [Array(10).fill(0),Array(10).fill(0)]
    for (let i = 0; i < 10; ++i) {
      for (let w = 0; w < 2; ++w) {
        if (source === 'full' || (source === 'strip' && !w && i >= 7)) teeth[w][i] = dose
      }
    }
    const dirty = teeth.map(row => row.some(Boolean))
    let x = 0, distance = 0
    for (let t = 1; t <= end; ++t) {
      const dx = advance(run, t)
      x += dx
      distance += Math.abs(dx)
      positions.push(x)
      if (!dx || x % 20 !== 10) continue
      const row = (x - 10) / 20, lug = row % 10
      for (let w = 0; w < 2; ++w) {
        let left = 0
        if (dirty[w]) {
          switch (mode) {
            case 'timer': left = dose * 20 - t; break
            case 'lugs':
              left = teeth[w][lug]
              if (left) teeth[w][lug]--
              break
            case 'position': left = 200 * dose - x; break
            case 'life': left = 200 - distance; break
            default: left = 200 * dose - distance
          }
        }
        const birth = left > 0
        events.push([t, row, w, distance, Math.max(0,left), birth])
        if (birth) stamps.push({time:t, row, w, cell:w*35+row})
      }
    }
    return { run, mode, dose, source, store, end, life, positions, stamps, events }
  }

  function frame(pass, now) {
    const { life, end, positions, stamps, store } = pass
    const n = Math.min(Math.floor(now), end)
    const next = Math.min(n+1,end)
    const x = positions[n] + (positions[next] - positions[n]) * (now-n)
    const marks = []
    let total = 0, last = null, units = 0
    for (const stamp of stamps) {
      if (stamp.time > now) break
      total++
      last = 10 + 20 * stamp.row
      if (store === 'cells') {
        const old = marks.findIndex(m => m.cell === stamp.cell)
        if (old >= 0) marks.splice(old, 1)
      }
      marks.push(stamp)
      if ((store === 'fifo' || store === 'cells') && marks.length > 40) marks.shift()
    }
    const ink = Array(70).fill(0)
    for (const m of marks) {
      ink[m.cell] = Math.max(0, Math.min(20, life + m.time - now))
    }
    for (const a of ink) if (a >= 10) units++
    return { ink, x, now, total, last, units }
  }

  function pair(lesson, run, dose) {
    const [,source, ...rules] = choices[lesson]
    return rules.map(key => {
      const cap = key === 'fifo' || key === 'cells'
      const pass = roll(run, cap ? 'travel' : key, dose, source, cap ? key : 'age')
      return { ...pass, key }
    })
  }
  return { choices, ends, roll, frame, pair }
})()
