import { fabrics } from './cloth.mjs'
import { shears } from './shears.mjs'
import { notions } from './notions.mjs'
import { border } from './border.mjs'

export function dress(m) {
  fabrics(m)
  shears(m)
  notions(m)
  border(m)
}
