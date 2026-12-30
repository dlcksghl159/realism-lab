/** Each opportunity is a full replay from a known start. No private game state. */
export const sets = {
  A: [0, 1, 7, 14, 30, 36, 52, 68],
  B: [96, 150, 231, 233, 320, 352, 353, 400],
  C: [101, 102, 103, 115, 130, 160, 185, 215],
  D: [0, 1, 4, 5, 1, 4, 5, 8],
  E: [62, 63, 67, 68, 69, 71, 72, 92],
  F: [50, 119, 120, 121, 150, 190, 241, 290],
}
export const suggested = { A: 4, B: 7, C: 7, D: 0, E: 3, F: 5 }
export function options(game, slot, next = 0) {
  if (
    !Object.hasOwn(sets, game) ||
    !Number.isInteger(slot) ||
    slot < 0 ||
    slot >= 8 ||
    ![0, 1].includes(next)
  )
    throw RangeError('Picture choice')
  return {
    game,
    slot,
    next,
    n: sets[game][slot] + next,
    site: game === 'D' ? (slot < 4 ? 'shelf' : 'trench') : '',
  }
}

export function replay(win, { game, n, site }) {
  const repeat = (key, times) => Array(times).fill(key)
  switch (game) {
    case 'A': {
      const path = [{ keys: 'R', ticks: 76 }]
      if (n) path.push({ keys: 'L', ticks: n })
      win.replayFlight('dawn', path)
      break
    }
    case 'B':
      win.airmail.replay(n, [[96, 'f']])
      break
    case 'C': {
      const path = [{ ticks: 30 }, { ticks: Math.min(n - 30, 130), keys: ['ArrowRight'] }]
      if (n > 160) path.push({ ticks: n - 160 })
      win.shoal.replay(path)
      break
    }
    case 'D': {
      const travel = (site === 'shelf' ? 404 : 508) - n
      win.tidewire.replay(site, [
        ...repeat('feed', Math.floor(travel / 100)),
        ...repeat('trim', travel % 100),
      ])
      break
    }
    case 'E':
      win.replay({ hold: 44, after: n, view: 'high' })
      break
    case 'F':
      win.replay(n, [[0, 'Space']])
      break
    default:
      throw RangeError('No such scene')
  }
  return win.document.getElementById('game')
}
