import { START, LAST_EARLY } from '../../../web/glass/motion.mjs'

export function cases(hold = false) {
  const list = []
  for (const h of [180, 360]) {
    function add(group, offset, side, t, lens = 48, narrow = false, near = .25, dx = 0, dy = 0) {
      const w = h*(narrow ? 4/3 : 16/9)
      const name = (hold ? 'held-' : '') + group
      const ordinal = list.filter(r => r.group === name && r.h === h).length
      const id = name + '-' + h + '-' + String(ordinal).padStart(2, '0')
      list.push({id, group: name, w, h, offset, side, t, lens, narrow, near, dx, dy})
    }
    const times = hold ? [-1.55, -1.49, -1.4, -1] : [-1, -.85, -.82, -.78, -.7, LAST_EARLY, -.54, -.5]
    for (const side of [-1, 1]) for (const t of times) {
      if (hold) add('peek', -.55*side, side, t, 72, true, .10)
      else add('peek', -.35*side, side, t)
    }
    if (hold) {
      for (const near of [.10, .45]) add('near', -.55, -1, 2.32, 72, true, near)
    } else {
      for (const t of [2.10, 2.30, 2.40]) {
        for (const near of [.10, .25, .45]) add('near', .55, 1, t, 48, false, near)
      }
      for (const narrow of [false, true]) {
        for (const t of [-1, -.69, -.65, LAST_EARLY, .95]) add('frame', .55, -1, t, 48, narrow)
      }
    }
    const phase = hold ? [.125, .375, .625, .875] : [0, .25, .5, .75]
    for (const lens of hold ? [72] : [48, 72]) {
      for (const dy of phase) for (const dx of phase) {
        add('repeat', 0, 0, START, lens, hold, .25, dx, dy)
      }
    }
  }
  return list
}

export function colors(rows) {
  const selected = new Set(), groups = new Map()
  for (const row of rows) {
    const {group, id, t, near, lens, h} = row
    if (group.endsWith('repeat')) {
      const key = [group, lens, h].join('/')
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(row)
    }
    if (group.endsWith('peek') && (t === -.78 || t === -1.49) ||
        group.endsWith('near') && (t === 2.30 || t === 2.32) && near !== .25 ||
        group === 'frame' && t === -.65) selected.add(id)
  }
  for (const batch of groups.values()) {
    selected.add(batch[0].id)
    for (const sign of [-1, 1]) {
      selected.add(batch.reduce((a, b) => sign*a.gSeen >= sign*b.gSeen ? a : b).id)
    }
  }
  return rows.filter(r => selected.has(r.id))
}
