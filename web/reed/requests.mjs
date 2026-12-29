// One exposure can fill one entry. Shots may be collected in any order.
export const assignments = [
  {
    key: 'portrait',
    name: 'Portrait',
    brief: 'Frame an open eye and the whole bill on the perch.',
    seek: 0.65,
  },
  {
    key: 'flight',
    name: 'In flight',
    brief: 'Keep an open eye and one extended wingtip in view.',
    seek: 7.52,
  },
  {
    key: 'landing',
    name: 'Touchdown',
    brief: 'Catch the feet on the branch before the wings fold.',
    seek: 9.69,
  },
  {
    key: 'splash',
    name: 'Waterline',
    brief: 'Find an open eye and the bill at the water.',
    seek: 7.89,
    extra: true,
  },
]
export const goalCount = assignments.filter((a) => !a.extra).length
export const entry = (key) => assignments.find((a) => a.key === key)
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const visible = (p, threshold) => p.framed && p.pixels >= 2 && p.fraction >= threshold && p.clear >= 0.56
const retry = (headline, hint) => ({ key: null, headline, hint })
const accept = (key, hint) => ({ key, headline: entry(key).name, hint })

export function evaluate(state, m, goal) {
  const eye = m[m.eye]
  if (!m.a.inside && !m.b.inside)
    return retry('Out of frame', 'Use Find to bring the bird back into view.')
  if (state.action === 'dive' && !(m.a.pixels || m.b.pixels))
    return retry('Below the surface', 'Try when the head emerges.')
  if (state.blink > 0.47) return retry('Mid-blink', 'Take the next frame with the eye open.')
  if (!visible(eye, 0.21)) {
    if (state.action === 'dive')
      return retry('Below the surface', 'Try just before the eye meets the water.')
    if (m.a.clear < 0.56 && m.b.clear < 0.56 && (m.a.pixels || m.b.pixels))
      return retry('Behind the reeds', 'Wait for a gap or try the return flight.')
    if (!m.a.framed && !m.b.framed) return retry('Tight crop', 'Give the eye a little more room.')
    return retry('Eye hidden', 'Wait for a side view with the eye in sight.')
  }
  const short = Math.min(m.width, m.height)
  const size = (eye.r * 2) / short
  const bill = m.bill.framed && visible(m.tip, 0.12)
  const touching = state.grounded && state.action === 'landing'
  const water = (state.t >= 0.146 && state.t <= 0.211) || (state.t >= 0.325 && state.t <= 0.435)
  const flight = !state.grounded && state.spread >= 0.66
  const atRest = state.grounded && !touching
  const tips = [m.left, m.right]
  const extended = tips.some((p) => visible(p, 0.092) && dist(p, m.center) > eye.r * 12.5)
  if (water && bill && size >= 0.009 && (goal === 'splash' || !flight || !extended))
    return accept('splash', 'The eye and bill are clear at the waterline.')
  if (flight) {
    if (!extended) return retry('Wingtip hidden', 'Zoom out and catch a wing as it opens.')
    if (!m.center.framed)
      return retry('Partial flight', 'Include the middle of the bird as well as a wingtip.')
    if (size < 0.0072) return retry('Distant flight', 'Move in a little with the zoom control.')
    return accept('flight', 'An open eye and a wingtip in the air.')
  }
  if (touching) {
    if (state.spread < 0.27) return retry('Wings folded', 'Step back to first contact with the branch.')
    if (!visible(m.legs, 0.045))
      return retry('Feet hidden', 'Wait until the wing moves clear of the perch.')
    if (size < 0.013) return retry('Distant landing', 'Zoom in until you can see the orange feet.')
    return accept('landing', 'The feet are visible on the return.')
  }
  if (atRest) {
    if (!bill) return retry('Bill out of view', 'Leave space in front of the bird.')
    if (size < 0.025) return retry('A little closer', 'Zoom in for a portrait with a clear eye.')
    if (dist(eye, m.bill) < eye.r * 8.7) return retry('Head turned', 'Wait for a clearer profile.')
    return accept('portrait', 'One open eye and the entire bill.')
  }
  if (water) return retry('At the water', 'Keep the eye and bill in view.')
  return retry('Between beats', 'Try a wider wing or wait for the feet to settle.')
}

export function prompt(state, goal) {
  const { t, action } = state
  if (goal === 'portrait') return state.grounded ? 'Keep the bill in view' : 'Wait for the perch'
  if (goal === 'splash')
    return action === 'ready'
      ? 'Look down and left'
      : t >= 0.1 && t <= 0.43
        ? 'At the waterline'
        : 'Follow the dive'
  if (goal === 'flight') {
    if (action === 'ready') return 'Takeoff soon'
    if (!state.grounded) return state.spread > 0.66 ? 'Look for a wingtip' : 'Wait for open wings'
    return 'Try a wider view'
  }
  if (goal === 'landing') {
    if (action === 'landing')
      return state.grounded
        ? state.spread < 0.27
          ? 'Try an earlier frame'
          : 'Watch the feet'
        : 'Almost down'
    if (!state.grounded) return 'Return to the perch'
    return 'Wait for the return'
  }
  return 'Free photography'
}
