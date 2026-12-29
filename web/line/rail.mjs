/** The whole board uses millimetres. +X goes from engine to buffer stop. +Z faces the player. */
export const spacing = 110,
  radius = 235,
  rail = 8.7,
  gauge = 16.5
export const home = -462,
  last = 468,
  pitch = 72,
  enginePitch = 94,
  pinLength = 14
export const pitchToCar = (pitch + enginePitch) / 2
export const engine = { front: 40, back: 40, span: 41, width: 34, body: 40, rim: 43, r: 10.5 }
export const wagon = { front: 29, back: 29, span: 38, width: 32, body: 29, rim: 32, r: 6 }
export const firstX = (count) => last - (count - 1) * pitch
export const laneZ = (id) => (id - 1) * spacing
// Leave space between the two crossing inserts. The wagon pair clears the
// first turnout at home and the engine's front axle clears the last exit
// when attaching a cut to a siding of four.
const inputs = [-264, 0, -160]
function track(lane, R = radius) {
  const sign = lane - 1
  const start = inputs[lane]
  const phi = sign ? Math.acos(1 - spacing / (2 * R)) : 0
  const t = R * phi
  const run = 2 * R * Math.sin(phi)
  const end = start + run
  const bendEnd = start + 2 * t
  const extra = 2 * t - run
  function point(s) {
    if (!sign || s <= start) return [s, 0]
    if (s >= bendEnd) return [s - extra, sign * spacing]
    const early = s < start + t
    const a = (early ? s - start : bendEnd - s) / R
    const x = R * Math.sin(a),
      z = R * (1 - Math.cos(a))
    return [early ? start + x : end - x, sign * (early ? z : spacing - z)]
  }
  function yaw(s) {
    return (sign * Math.max(0, Math.min(s - start, bendEnd - s))) / R
  }
  function station(x) {
    if (!sign || x <= start) return x
    if (x >= end) return x + extra
    return x - start < run / 2
      ? start + R * Math.asin((x - start) / R)
      : bendEnd - R * Math.asin((end - x) / R)
  }
  function side(s, d = 0) {
    const [x, z] = point(s)
    if (!d) return [x, z]
    const a = yaw(s)
    return [x - Math.sin(a) * d, z + Math.cos(a) * d]
  }
  return { lane, R, sign, start, phi, end, bendEnd, extra, point, yaw, station, side }
}
export const routes = Array.from({ length: 3 }, (_, i) => track(i))
export const S = (lane) => routes[lane]
export const otherRoutes = (R) => [track(0, R), track(1, R), track(2, R)]
