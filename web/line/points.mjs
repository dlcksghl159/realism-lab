/** Turnout dimensions shared between the pattern shop and the game. */
import { routes, rail } from './rail.mjs'
export const stop = 517,
  head = -532
export const heel = 52,
  tip = 9.25,
  swing = 0.067
export const disc = 7.5,
  cut = 7.59
export const switches = [routes[0], routes[2]].map(({ lane, sign, start, R }, i) => {
  const d = 2 * Math.sqrt(R * rail)
  const angle = Math.asin(d / (R + rail))
  return {
    lane,
    sign,
    start,
    i,
    x: start + d,
    z: sign * rail,
    angle: angle * sign,
    delta: 2 * Math.asin(cut / (2 * (R + rail))),
  }
})
