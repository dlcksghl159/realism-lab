/** Small JSON checkpoints. A cell reads an exact string or null, then compares
 * and swaps that string in ONE storage transaction. Callers own the schema.
 */
export async function openJournal(cell, valid) {
  if (
    !cell ||
    typeof cell.read !== 'function' ||
    typeof cell.swap !== 'function' ||
    typeof valid !== 'function'
  )
    throw new TypeError('Expected a cell and a synchronous validator')
  let base = await cell.read()
  let current = null,
    generation = 0,
    status = 'empty',
    tail = Promise.resolve()
  function parse(raw) {
    if (typeof raw !== 'string') return null
    try {
      const value = JSON.parse(raw)
      if (value !== null && valid(value) === true) return value
    } catch {
      /* Incomplete or incompatible. Never modify the cell during load. */
    }
    return null
  }
  if (base !== null) {
    let pair
    if (typeof base === 'string') {
      try {
        pair = JSON.parse(base)
      } catch {
        pair = null
      }
    }
    if (!pair || pair.format !== 1 || !Number.isSafeInteger(pair.generation) || pair.generation < 1)
      status = 'unreadable'
    else {
      generation = pair.generation
      if (parse(pair.head) !== null) {
        current = pair.head
        status = 'ready'
      } else if (parse(pair.previous) !== null) {
        current = pair.previous
        status = 'recovered'
      } else status = 'unreadable'
    }
  }
  // A returned snapshot is independent of subsequent changes by the caller.
  const snapshot = () => (current === null ? null : JSON.parse(current))
  function put(value) {
    if (['conflict', 'recovered', 'unreadable'].includes(status)) return Promise.resolve(status)
    const head = JSON.stringify(value)
    if (parse(head) === null) throw new TypeError('Checkpoint failed validation')
    const write = async () => {
      if (['conflict', 'recovered', 'unreadable'].includes(status)) return status
      if (generation >= Number.MAX_SAFE_INTEGER) throw new RangeError('Checkpoint counter exhausted')
      const next = JSON.stringify({ format: 1, generation: generation + 1, head, previous: current })
      if (!(await cell.swap(base, next))) {
        status = 'conflict'
        return status
      }
      generation++
      base = next
      current = head
      status = 'ready'
      return 'saved'
    }
    const result = tail.then(write)
    // Keep the last confirmed base after a failed write. Surface the error to
    // the original caller and let the next queued snapshot retry from there.
    tail = result.then(
      () => {},
      () => {},
    )
    return result
  }
  return {
    get status() {
      return status
    },
    get generation() {
      return generation
    },
    snapshot,
    put,
    // Call only after the player agrees to replace the damaged newer slot.
    acceptPrevious() {
      if (status !== 'recovered') return false
      status = 'ready'
      return true
    },
  }
}

/** A dedicated IndexedDB database. An individual get() success is not a commit.
 * Await the returned promise. Keep one database name per game, key per profile.
 */
export function indexedCell(name, key, backend = globalThis.indexedDB) {
  if (!backend || !name || !key || typeof name !== 'string' || typeof key !== 'string')
    throw new TypeError('IndexedDB cell unavailable')
  const open = () =>
    new Promise((resolve, reject) => {
      let abandoned = false
      const req = backend.open(name, 1)
      req.onupgradeneeded = () => {
        if (abandoned) req.transaction.abort()
        else req.result.createObjectStore('slots')
      }
      req.onblocked = () => {
        abandoned = true
        reject(new Error('Profile database is busy'))
      }
      req.onerror = () => reject(req.error)
      req.onsuccess = () => {
        if (abandoned) req.result.close()
        else resolve(req.result)
      }
    })
  async function access(writing, expected, next) {
    const db = await open()
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('slots', writing ? 'readwrite' : 'readonly')
        const store = tx.objectStore('slots')
        let result
        tx.oncomplete = () => resolve(result)
        tx.onabort = () => reject(tx.error ?? new Error('Save transaction aborted'))
        const get = store.get(key)
        get.onsuccess = () => {
          const value = get.result === undefined ? null : get.result
          if (!writing) {
            result = value
            return
          }
          result = value === expected
          if (result) store.put(next, key)
        }
      })
    } finally {
      db.close()
    }
  }
  return { read: () => access(false), swap: (expected, next) => access(true, expected, next) }
}
