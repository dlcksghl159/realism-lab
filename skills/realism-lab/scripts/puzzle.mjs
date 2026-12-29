/** Unit-cost, deterministic finite graphs. No engine or renderer required. */
const id = (a) => Number.isSafeInteger(a) || (typeof a === 'string' && a.length > 0)
function check(value) {
  if (!id(value)) throw new TypeError('Expected a nonempty string or integer ID')
}
function add(map, key, value) {
  const list = map.get(key)
  if (list) list.push(value)
  else map.set(key, [value])
}

/** Multi-source BFS. Return only states proved able to reach one of the goals.
 * predecessors must supply directed predecessors, not outgoing neighbours.
 * A partial map would lie about reachability. Abort rather than return one.
 */
export function distances(goals, predecessors, maxStates) {
  if (!Number.isSafeInteger(maxStates) || maxStates < 1)
    throw new RangeError('Set a positive state budget')
  const todo = [],
    table = new Map()
  const visit = (key, d) => {
    check(key)
    if (table.has(key)) return
    if (table.size >= maxStates) throw new RangeError('State budget exceeded')
    table.set(key, d)
    todo.push(key)
  }
  for (const g of goals) visit(g, 0)
  if (!todo.length) throw new RangeError('Missing goal')
  for (let i = 0; i < todo.length; i++) {
    const current = todo[i],
      d = table.get(current) + 1
    for (const k of predecessors(current)) visit(k, d)
  }
  return table
}

/** Inspect an exported graph of [state, action, nextState, optionalTags].
 * A goal ends play. Every label must have one result in its source state.
 * Withhold all edges tagged with the requested lesson for the second run.
 */
export function inspectPuzzle({ start, goals, edges, lesson }) {
  check(start)
  if (lesson !== undefined) check(lesson)
  if (!Array.isArray(edges) || !Array.isArray(goals) || !goals.length)
    throw new TypeError('Pass edges and goals')
  const goalSet = new Set(goals),
    known = new Set([start, ...goals])
  for (const goal of goals) check(goal)
  const seen = new Map(),
    out = new Map()
  for (const row of edges) {
    if (!Array.isArray(row) || row.length < 3 || row.length > 4) throw new TypeError('Malformed edge')
    const [origin, action, target, tags = []] = row
    check(origin)
    check(action)
    check(target)
    if (!Array.isArray(tags)) throw new TypeError('Expected tags')
    for (const tag of tags) check(tag)
    const used = seen.get(origin) ?? new Set()
    if (used.has(action)) throw new Error('More than one result for a command')
    used.add(action)
    seen.set(origin, used)
    known.add(origin)
    known.add(target)
    if (!goalSet.has(origin)) add(out, origin, { action, target, tags })
  }
  const forward = [start],
    reached = new Set(forward),
    parents = new Map()
  for (let i = 0; i < forward.length; i++) {
    const u = forward[i]
    for (const { action, target } of out.get(u) ?? []) {
      if (reached.has(target)) continue
      parents.set(target, [u, action])
      reached.add(target)
      forward.push(target)
    }
  }
  function solve(skip) {
    const incoming = new Map()
    for (const [u, steps] of out)
      for (const { target, tags } of steps)
        if (skip === undefined || !tags.includes(skip)) add(incoming, target, u)
    const field = distances(goalSet, (k) => incoming.get(k) ?? [], known.size)
    const best = (k) =>
      (out.get(k) ?? []).filter(
        ({ target, tags }) =>
          (skip === undefined || !tags.includes(skip)) &&
          field.has(k) &&
          field.get(target) === field.get(k) - 1,
      )
    const path = field.has(start) ? [] : null
    if (path) {
      let k = start
      while (!goalSet.has(k)) {
        const e = best(k)[0]
        path.push(e.action)
        k = e.target
      }
    }
    return { field, path, first: best(start).map((e) => e.action) }
  }
  const { field, path, first } = solve()
  const dead = forward.filter((s) => !field.has(s))
  let trap = null
  if (dead.length) {
    const path = []
    let here = dead[0]
    while (here !== start) {
      const [parent, action] = parents.get(here)
      path.push(action)
      here = parent
    }
    trap = { state: dead[0], actions: path.reverse() }
  }
  const result = {
    reachable: reached.size,
    unreachable: [...known].filter((k) => !reached.has(k)),
    stuckStates: dead.length,
    trap,
    minimum: path?.length ?? null,
    first,
    path,
  }
  if (lesson !== undefined) {
    const other = solve(lesson)
    result.withoutLesson = other.path
    result.lesson =
      path === null
        ? 'unsolved'
        : other.path === null
          ? 'required'
          : other.path.length > path.length
            ? 'shorter'
            : 'optional'
  }
  return result
}
