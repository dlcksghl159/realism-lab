import { TurnLog } from '../../skills/realism-lab/scripts/turns.mjs'
import { openJournal, indexedCell } from '../../skills/realism-lab/scripts/checkpoint.mjs'
import { valid, transfer, solved, describe, decode } from './yard.mjs'
import { jobs } from './jobs.mjs'

export const edition = 'orchard-v1'
export const keep = 128
const natural = (n) => Number.isSafeInteger(n) && n >= 0
const keys = (obj, fields) =>
  obj &&
  typeof obj === 'object' &&
  !Array.isArray(obj) &&
  Object.keys(obj).sort().join('/') === fields.split(' ').sort().join('/')
export function book(job) {
  const original = { rows: job.start, turns: 0 }
  return new TurnLog({
    rules: edition + '/' + job.id,
    initial: original,
    keep,
    valid: (s) =>
      keys(s, 'rows turns') &&
      natural(s.turns) &&
      valid(s.rows, job) &&
      (s.turns > 0 || s.rows.every((k, i) => k === job.start[i])),
    step: (s, m) => {
      if (m === 'restart') return s.turns ? original : null
      if (solved(s.rows, job)) return null
      const rows = transfer(s.rows, m)
      return rows ? { rows, turns: s.turns + 1 } : null
    },
  })
}
export function parse(packet) {
  if (
    !keys(packet, 'version active saved') ||
    packet.version !== edition ||
    !natural(packet.active) ||
    !jobs[packet.active] ||
    !Array.isArray(packet.saved) ||
    packet.saved.length !== jobs.length
  )
    throw Error('Unexpected campaign')
  const logs = Array.from(packet.saved, (record, i) => {
    const log = book(jobs[i])
    if (record === null) return log
    if (
      !keys(record, 'best turns') ||
      (record.best !== null && (!natural(record.best) || record.best < 1))
    )
      throw Error('Unexpected medal')
    log.restore(record.turns)
    if (solved(log.current.rows, jobs[i]) && (record.best === null || record.best > log.current.turns))
      throw Error('Inconsistent completion')
    return log
  })
  return { logs, bests: packet.saved.map((item) => item?.best ?? null), index: packet.active }
}
export function acceptable(packet) {
  try {
    parse(packet)
    return true
  } catch {
    return false
  }
}
export const openCampaign = () => openJournal(indexedCell('realism-lab-orchard', 'campaign'), acceptable)
export class Campaign {
  #logs
  #bests
  #index
  #revision = 0
  constructor(packet = null) {
    const { logs, index, bests } =
      packet === null
        ? { logs: jobs.map((job) => book(job)), index: 0, bests: jobs.map(() => null) }
        : parse(packet)
    this.#index = index
    this.#logs = logs
    this.#bests = bests
  }
  get revision() {
    return this.#revision
  }
  get index() {
    return this.#index
  }
  get log() {
    return this.#logs[this.#index]
  }
  get job() {
    return jobs[this.#index]
  }
  get best() {
    return this.#bests[this.#index]
  }
  get state() {
    return this.log.current
  }
  get won() {
    return solved(this.state.rows, this.job)
  }
  get completed() {
    return this.#bests.filter((v) => v !== null).length
  }
  record(i) {
    return this.#bests[i]
  }
  go(i, revision = this.revision) {
    if (revision !== this.revision || !natural(i) || !jobs[i] || i === this.index) return false
    this.#index = i
    this.#revision++
    return true
  }
  move(action, revision = this.revision) {
    if (revision !== this.revision) return null
    const before = this.state
    const ok =
      action === 'undo' ? this.log.undo() : action === 'redo' ? this.log.redo() : this.log.apply(action)
    if (!ok) return null
    this.#revision++
    const after = this.state
    if (this.won) this.#bests[this.index] = Math.min(this.best ?? Infinity, after.turns)
    return {
      action,
      before,
      after,
      revision: this.revision,
      travel: decode(action),
      sentence: decode(action) ? describe(before.rows, action) : action,
    }
  }
  capture() {
    return {
      version: edition,
      active: this.index,
      saved: this.#logs.map((log, i) => {
        const best = this.#bests[i]
        return log.undoCount || log.redoCount || best !== null ? { best, turns: log.capture() } : null
      }),
    }
  }
}
