export function controller(seed) {
  let state = seed,
    side = 0,
    forward = 0
  const roll = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  return () => {
    if (roll() < 0.04) {
      side = roll() * 2 - 1
      forward = roll() * 2 - 1
    }
    return {
      side,
      forward,
      edges: roll() < 0.083 ? [['slash', 'ward', 'slip'][Math.floor(roll() * 3)]] : [],
    }
  }
}
