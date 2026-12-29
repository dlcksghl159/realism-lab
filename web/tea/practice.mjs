import catalog from './catalog.json' with { type: 'json' }
import { drawFamily } from '../../skills/realism-lab/scripts/variety.mjs'
import { shuffle } from './orders.mjs'

export const families = Object.keys(catalog)
export function previous(keys) {
  return Array.isArray(keys) &&
    new Set(keys).size === keys.length &&
    keys.every((k) => families.includes(k))
    ? keys
    : []
}
export function practice(recent, random = Math.random) {
  const { key, history } = drawFamily(families, recent, random())
  const group = catalog[key]
  const table = group[Math.floor(random() * group.length)]
  return { ...shuffle(table), history }
}
