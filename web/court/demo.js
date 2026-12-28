export function demonstrate(g) {
  const b = g.enemy,
    edges = []
  if (b.action === 'cross' && b.age === 54) edges.push('ward')
  if (b.action === 'high' && b.age === 85) edges.push('slip')
  if (
    (b.action === 'open' && g.clock.wall === g.touch.wall + 2) ||
    (b.action === 'high' && b.age === 136)
  )
    edges.push('slash')
  return { edges }
}
