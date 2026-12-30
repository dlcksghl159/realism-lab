/**
 * A pending board can survive the next visit in this tab. Never use
 * it as the durable record or write it to the journal on the player's behalf.
 */
import { acceptable, edition } from './campaign.mjs'

const key = edition + '-refresh'
const limit = 65536
const storage = () => sessionStorage
const usable = (journal) => journal && ['ready', 'empty'].includes(journal.status)

export function clearBoard(area = storage) {
  try {
    area().removeItem(key)
  } catch {
    // A blocked cache cannot invalidate the persistent journal.
  }
}

// Stage only at a decision. A navigation may remove storage access before
// pagehide. Bind the proposal to the prior slot as well as the generation.
export function leaveBoard(journal, packet, area = storage) {
  if (!usable(journal)) return false
  try {
    const store = area()
    store.removeItem(key)
    const raw = JSON.stringify({
      generation: journal.generation,
      prior: journal.snapshot(),
      next: packet,
    })
    if (raw.length > limit) return false
    store.setItem(key, raw)
    return true
  } catch {
    return false
  }
}

export function interruptedBoard(journal, regularEntry, area = storage) {
  if (!usable(journal)) return null
  try {
    const store = area()
    const raw = store.getItem(key)
    if (raw === null) return null
    store.removeItem(key)
    if (!regularEntry || raw.length > limit) return null
    const { generation, prior, next } = JSON.parse(raw)
    const current = JSON.stringify(journal.snapshot())
    if (
      generation !== journal.generation ||
      JSON.stringify(prior) !== current ||
      JSON.stringify(next) === current
    )
      return null
    return acceptable(next) ? next : null
  } catch {
    return null
  }
}
