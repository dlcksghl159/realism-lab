/**
 * Can one player policy win these finite, equally weighted worlds?
 *
 * Use pure functions. Each world contains a complete possible future.
 * advance must return a fresh state. observe must return only a string the
 * player could know. Include public randomness, memory cues and visible time.
 * Each action in a single observation must mean the same player input.
 * A hidden refusal belongs in advance, never in the list of visible actions.
 * Terminal outcomes are visible and irreversible. Return true for a win,
 * false for a loss or null to keep playing. No legal moves also means loss.
 *
 * This is an exact, bounded search with perfect recall. Use small cases.
 * For fixed nonuniform priors, repeat worlds in proportion to their weights.
 * Set policy to true for a replay tree. Each branch sees only its own history.
 */
export function auditChoices({
  worlds,
  horizon,
  observe,
  actions,
  advance,
  outcome,
  policy = false,
  maxVisits = 1000000,
}) {
  if (!Array.isArray(worlds) || !worlds.length) throw TypeError('Expected at least one world')
  if (!Number.isSafeInteger(horizon) || horizon < 0 || horizon > 256)
    throw RangeError('Expected a horizon of 0 to 256 actions')
  if (!Number.isSafeInteger(maxVisits) || maxVisits < 1) throw RangeError('Invalid visit budget')
  if (typeof policy !== 'boolean') throw TypeError('Policy must be a boolean')
  if (![observe, actions, advance, outcome].every((fn) => typeof fn === 'function'))
    throw TypeError('Expected four callbacks')

  let visits = 0,
    decisions = 0
  function solve(pool, step) {
    if (pool.length > maxVisits - visits) throw RangeError('Visit budget exceeded')
    visits += pool.length
    let wins = 0
    const groups = new Map()
    for (const state of pool) {
      const end = outcome(state)
      if (end === true) {
        wins++
        continue
      }
      if (end === false) continue
      if (end !== null) throw TypeError('Outcome must be true, false or null')
      if (step === horizon) throw RangeError('Unfinished world at horizon')
      const signal = observe(state)
      if (typeof signal !== 'string') throw TypeError('Observation must be a string')
      const moves = actions(state)
      if (
        !Array.isArray(moves) ||
        new Set(moves).size !== moves.length ||
        moves.some((a) => typeof a !== 'string' || !a) ||
        moves.includes(undefined)
      )
        throw TypeError('Actions must be distinct nonempty strings')
      const batch = groups.get(signal)
      if (!batch) {
        groups.set(signal, { moves: moves.slice(), states: [state] })
      } else {
        if (moves.length !== batch.moves.length || moves.some((a, i) => a !== batch.moves[i]))
          throw Error(
            'Same observation has different actions. Reveal the difference or model a refused move.',
          )
        batch.states.push(state)
      }
    }
    const tree = policy ? [] : null
    for (const [observation, { moves, states }] of groups) {
      decisions++
      let best = null,
        move = null
      const scores = policy ? [] : null
      for (const action of moves) {
        if (states.length > maxVisits - visits) throw RangeError('Visit budget exceeded')
        const child = solve(
          states.map((s) => advance(s, action)),
          step + 1,
        )
        if (policy) scores.push({ action, wins: child.wins })
        // Equal scores keep the first action, even when all choices lose.
        if (best === null || child.wins > best.wins) {
          best = child
          move = action
        }
      }
      wins += best?.wins ?? 0
      if (policy)
        tree.push({
          observation,
          count: states.length,
          action: move,
          scores,
          next: best?.tree ?? [],
        })
    }
    return { wins, tree }
  }

  const { wins, tree } = solve(worlds, 0)
  return { wins, count: worlds.length, visits, decisions, tree }
}

/** Follow one observation in a saved tree. Pass the returned .next on the next turn. */
export function readChoice(tree, observation) {
  if (!Array.isArray(tree) || typeof observation !== 'string')
    throw TypeError('Expected a policy tree and an observation string')
  const branch = tree.find((b) => b.observation === observation)
  if (!branch) throw Error('Observation absent from this policy')
  return branch
}
