// Run with Node 22 using node studies/repairs/variants.mjs.
// Each wrapper makes a single behavioral change to the corresponding reference.
// All observations come from the case's own judge.

import assert from 'node:assert/strict'

const incorrect = {
  B1: ref => ({
    placeCel(page, cel, pose) {
      const out = ref.placeCel(page, cel, pose)
      cel.trim[0] = 0 // Discard the horizontal trim after using it.
      return out
    }
  }),

  B2: ref => ({
    chase(entry, keys) {
      // Infer subsequent tangents from the chord between adjacent stations.
      return ref.chase(entry, keys.map((key, i) => i === 0 ? key : {
        ...key, tangent: key.center.map((x, j) => x - keys[i - 1].center[j])
      }))
    }
  }),

  B3: ref => ({
    createWake(origin, gap, life) {
      return { wake: ref.createWake(origin, gap, life), x: origin.x, y: origin.y }
    },
    advance(state, moves) {
      const batch = []
      for (const move of moves) {
        batch.push(move)
        // Restart spacing after a pause while keeping its elapsed time.
        if (!move.cut && move.x === state.x && move.y === state.y) {
          batch.push({ x: move.x, y: move.y, ms: 0, cut: true })
        }
        state.x = move.x
        state.y = move.y
      }
      ref.advance(state.wake, batch)
    },
    draw: state => ref.draw(state.wake)
  }),

  C1: ref => ({
    createChart(options) {
      const chart = ref.createChart(options)
      let order = []
      function sweep(tick, cells, ships) {
        chart.sweep(tick, cells, ships)
        const known = new Set(chart.pins().map(p => p.id))
        order = order.filter(id => known.has(id))
        for (const { id } of ships) {
          if (known.has(id) && !order.includes(id)) order.push(id)
        }
      }
      // Draw memories in insertion order and pick in the same order.
      function pins() {
        return chart.pins().sort((a, b) => a.live - b.live ||
          (a.live ? a.id - b.id : order.indexOf(a.id) - order.indexOf(b.id)))
      }
      function orderAt(x, y) {
        const p = pins().findLast(p => Math.hypot(p.x - x, p.y - y) <= 8)
        if (!p || p.live) return chart.orderAt(x, y)
        const col = Math.floor(p.x / options.pitch)
        const row = Math.floor(p.y / options.pitch)
        return { type: 'search', col, row }
      }
      return { sweep, pins, orderAt }
    }
  }),

  C2: ref => ({
    overlay(camera, beacons) {
      // Keep the arrows in input order, leaving the dots in their sorted slots.
      const { marks: sorted } = ref.overlay(camera, beacons)
      const rank = new Map(beacons.map((b, i) => [b.id, i]))
      const arrows = sorted.filter(m => m.mode === 'arrow')
        .sort((a, b) => rank.get(a.id) - rank.get(b.id))
      let i = 0
      const marks = sorted.map(m => m.mode === 'arrow' ? arrows[i++] : m)
      const tagAt = (x, y) =>
        marks.findLast(m => Math.hypot(m.x - x, m.y - y) <= m.radius)?.id ?? null
      return { marks, tagAt }
    }
  }),

  C3: ref => ({
    createShop(capacity) {
      // Use both price and ID as the identity for cursor retention.
      const shop = ref.createShop(capacity)
      const encode = row => ({ ...row, id: JSON.stringify([row.id, row.cost]) })
      const decode = row => ({ ...row, id: JSON.parse(row.id)[0] })
      return {
        ...shop,
        refresh: offers => shop.refresh(offers.map(encode)),
        view() {
          const { first, rows } = shop.view()
          return { first, rows: rows.map(decode) }
        },
        up() {
          const purchase = shop.up()
          return purchase && decode(purchase)
        }
      }
    }
  })
}

// The public contracts allow either winding and equivalent arrow angles.
const equivalent = {
  B1: ref => ({
    placeCel(page, cel, pose) {
      // The promised crop must contain the wick, even on a turned page.
      const [, , w, h] = cel.tile
      const size = cel.turned ? [h, w] : [w, h]
      assert(cel.wick.every((v, i) => cel.trim[i] <= v && v <= cel.trim[i] + size[i]))
      const { fan, glow } = ref.placeCel(page, cel, pose)
      return { fan: [fan[2], fan[1], fan[0], fan[3]], glow }
    }
  }),
  C2: ref => ({
    overlay(camera, beacons) {
      const hud = ref.overlay(camera, beacons)
      for (const m of hud.marks) if (m.mode === 'arrow') m.angle += 2 * Math.PI
      return hud
    }
  })
}

function rejected(groups) {
  return Object.entries(groups).flatMap(([group, checks]) =>
    Object.keys(checks).filter(name => checks[name] === false).map(name => group + '.' + name))
}

for (const [id, vary] of Object.entries(incorrect)) {
  const { evaluate } = await import('./cases/' + id + '/judge.mjs')
  const reference = await import('./cases/' + id + '/reference.mjs')
  const starter = await import('./cases/' + id + '/game.mjs')
  const baseline = evaluate(starter)
  assert(Object.values(baseline.symptom).includes(false), id + ' starter passed every symptom check')
  assert(Object.values(baseline.preserve).every(Boolean), id + ' starter lost preserved behavior')
  assert.deepEqual(rejected(evaluate(reference)), [], id + ' reference failed')
  if (equivalent[id]) {
    assert.deepEqual(rejected(evaluate(equivalent[id](reference))), [], id + ' equivalent failed')
  }
  const failures = rejected(evaluate(vary(reference)))
  assert(failures.length > 0, id + ' incorrect variation passed all checks')
  console.log(id, 'rejected by', failures.join(', '))
}
