// A trained citrus tree. Y is up. Dimensions are fractions of plant height.
// A shared skeleton carries both meshes. All colours are linear reflectance.
const { abs, cos, sin, sqrt, min, max, PI } = Math
const up = [0, 1, 0]
const clamp = (x, a = 0, b = 1) => max(a, min(b, x))
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0],
]
const delta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mul = (a, t) => [a[0] * t, a[1] * t, a[2] * t]
const add = (a, b, t = 1) => [a[0] + t * b[0], a[1] + t * b[1], a[2] + t * b[2]]
const mix = (a, b, t) => add(a, delta(b, a), t)
const norm = a => sqrt(dot(a, a))
const unit = a => mul(a, 1 / (norm(a) || 1))
const polar = (az, r = 1, y = 0) => [r * cos(az), y, r * sin(az)]
const ring = (a, b, t) => add(mul(a, cos(t)), b, sin(t))
const across = axis => unit(cross(axis, abs(axis[1]) > .96 ? [1, 0, 0] : up))

function randomizer(seed) {
  let word = Math.imul(seed | 0, 1597334677) ^ 0x459d85c3
  return (lo = 0, hi = 1) => {
    word = (Math.imul(word, 1664525) + 1013904223) >>> 0
    return lo + (hi - lo) * word / 4294967296
  }
}

function foot(point, a, b) {
  const ab = delta(b, a)
  return add(a, ab, clamp(dot(delta(point, a), ab) / dot(ab, ab)))
}

function sample(line, t) {
  const q = t * (line.length - 1)
  const i = min(line.length - 2, Math.floor(q))
  return mix(line[i], line[i + 1], q - i)
}

// Scaffold control points. The lower limbs sweep out. The last growth
// rises above them. Leaf sites and stems use the same piecewise shafts.
function skeleton(rnd, habit) {
  const stems = [], nodes = [], sites = []
  const phi = rnd(0, 2 * PI), handed = rnd() < .5 ? -1 : 1
  const twist = phi + rnd(-.45, .45)
  const near = polar(twist), far = polar(twist + PI / 2)
  const lean = polar(habit(0, 2 * PI), habit(.012, .066))
  const swayX = habit(.67, 1.22), swayZ = habit(.57, 1.54)
  const trunk = [
    [0, 0, 0], [0, .039, 0], [.014, .105, .006], [.034, .174, .019],
    [.031, .234, .023], [.005, .296, .019], [-.035, .363, .003],
    [-.055, .431, -.015], [-.052, .512, -.028], [-.029, .591, -.011],
    [.012, .692, .013],
  ].map(([x, y, z]) => {
    const p = add(add(mul(up, y), near, swayX * x), far, swayZ * z)
    const t = clamp((y - .04) / .55)
    return add(p, lean, t * t * (3 - 2 * t))
  })
  stems.push({
    points: trunk, widths: [.039, .028, .022, .019, .017, .015, .013, .011, .009, .007, .0048],
    tint: 0, phase: twist,
  })

  function shoot(base, a, reach, height, vigor, count, fruitNodes) {
    const points = [base], left = rnd(-.032, .032), sweep = rnd(.008, .039)
    for (let k = 1; k <= 3; k++) {
      const t = k / 3
      const rise = height * t + sin(PI * t) * sweep
      points.push(add(add(base, polar(a, reach * t, rise)), polar(a + PI / 2), left * sin(PI * t)))
    }
    const phase = rnd(-PI, PI)
    const stem = { points, widths: [.004, .0032, .0022, .00095], tint: 2, phase }
    stems.push(stem)
    const axis = unit(delta(points[3], points[0]))
    const x = across(axis), z = cross(axis, x)
    const step = rnd(2.25, 2.49) * (rnd() < .5 ? -1 : 1)
    const green = rnd()
    for (let j = 0; j < count; j++) {
      const t = (j + rnd(.68, 1)) / count
      const base = sample(points, t)
      const tangent = unit(delta(sample(points, min(t + .18, 1)), sample(points, max(t - .18, 0))))
      const radial = ring(x, z, phase + step * j + rnd(-.18, .18))
      const rank = count - j
      const shootLight = clamp((base[1] - .38) * 1.4 + norm([base[0], 0, base[2]]) - .05)
      const fresh = clamp(vigor * (.23 + t * t) + .12 * shootLight + .18 * green)
      const vector = add(add(radial, tangent, .37 + .57 * t), up, .12 + .16 * fresh)
      const az = Math.atan2(vector[2], vector[0])
      const pitch = clamp(unit(vector)[1] * .92 + rnd(-.19, .19), -.73, 1.12)
      const len = rnd(.096, .147) * (1 - .24 * (2 * t - 1) ** 2) * (1 - .23 * fresh)
      const node = {
        base, az, pitch, len, fresh, hue: rnd(), breadth: rnd(.169, .229),
        bank: rnd(-.65, .65), twist: rnd(-.66, .66), sway: rnd(-.09, .09),
        arch: rnd(.19, .49), droop: rnd(.11, .29) - .1 * fresh,
        fold: rnd(.11, .23) + .19 * shootLight, ripple: rnd(0, 2 * PI),
      }
      nodes.push(node)
      if (fruitNodes.includes(rank)) sites.push(node)
    }
  }

  // Each leader has its own sweep, two forks and occasional short regrowth.
  const spread = [.267, .229, .277, .204, .207, .161, .04]
  const rise = [.391, .455, .517, .586, .653, .718, .74]
  for (let i = 0; i < 7; i++) {
    const a = phi + handed * i * 2.37 + rnd(-.22, .22)
    const d = spread[i] * rnd(.86, 1.15), y = rise[i] + rnd(-.034, .034)
    const arm = [trunk[4 + i]]
    const bow = rnd(-.062, .062) * (i === 6 ? .4 : 1)
    const end = i === 6 ? add(arm[0], polar(a, d, max(.045, y - arm[0][1]))) : polar(a, d, y)
    for (let j = 1; j <= 4; j++) {
      const t = j / 4, f = sin(t * PI)
      const point = mix(arm[0], end, t)
      arm.push(add(point, polar(a + PI / 2, bow * f, (.04 - .004 * i) * f)))
    }
    const thickness = .0115 - i * .00108
    stems.push({
      points: arm, widths: [1, .84, .68, .52, .35].map(x => x * thickness), tint: 1, phase: a,
    })
    const first = nodes.length
    const bearing = i === 6 ? [] : i % 3 === 0 ? [3, 7] : [Math.floor(rnd(3, 7))]
    shoot(arm[4], a + rnd(-.35, .35), i === 6 ? .065 : rnd(.108, .166),
      i === 6 ? .194 : .021 + .019 * i + rnd(-.047, .042), i === 6 ? .76 : .12, 9, bearing)
    const side = (i % 2 ? -1 : 1) * handed
    shoot(arm[3], a + side * rnd(.79, 1.26), rnd(.104, .16), rnd(.031, .131),
      .13, 8, i === 6 ? [] : [Math.floor(rnd(3, 7))])
    shoot(arm[2], a - side * rnd(.55, 1.18), rnd(.11, .163), rnd(.062, .162),
      rnd(.2, .65), 7, [])
    if ([0, 2, 3, 5].includes(i)) {
      shoot(sample(arm, .61), a + side * rnd(1.3, 1.86), rnd(.056, .117), rnd(.082, .15),
        rnd(.49, .95), 6, [])
    }
    // Retain two older leaves at the forks beneath each fresh spray.
    for (let k = 0; k < 2; k++) {
      nodes.push({
        ...nodes[first + 2 + k],
        base: i === 6 ? sample(trunk, .86 + .09 * k) : arm[k + 2],
        az: a + side * (k ? -1 : 1) * habit(.91, 1.82),
        pitch: habit(-.47, .19), fresh: .06, hue: habit(.04, .53), len: habit(.1, .138),
      })
    }
  }
  return { stems, nodes, sites }
}

// Find room for the rind without detaching the stem from its leaf axil.
// Bound every fruit by a sphere during placement, then use a tighter
// ellipsoid when turning nearby leaves.
function setFruit(tree, rnd) {
  const crop = []
  for (const node of tree.sites) {
    const r = rnd(.027, .036)
    const h = r * rnd(1.12, 1.36)
    const tone = rnd(), phase = rnd(-PI, PI)
    const base = node.base
    const facing = Math.atan2(base[2], base[0])
    const a = facing + clamp(Math.atan2(sin(node.az - facing), cos(node.az - facing)), -1, 1) * .65
    let chosen
    for (const turn of [0, .55, -.55, 1.13, -1.13, 1.8, -1.8, PI]) {
      for (const tilt of [.29, .62, .86]) {
        const out = polar(a + turn)
        const axis = add(mul(up, cos(tilt)), out, -sin(tilt))
        const center = add(add(base, out, .011), axis, -h - .013)
        if (crop.some(f => norm(delta(center, f.center)) < h + f.h + .006)) continue
        const clear = tree.stems.every(({ points, widths }) => {
          for (let j = 1; j < points.length; j++) {
            const p = foot(center, points[j - 1], points[j])
            if (norm(delta(center, p)) < h + widths[j - 1] * 1.16 + .0015) return false
          }
          return true
        })
        if (clear) {
          chosen = { center, axis, r, h, tone, phase }
          break
        }
      }
      if (chosen) break
    }
    if (!chosen) continue
    const { center, axis } = chosen
    const tip = add(center, axis, h * .925)
    tree.stems.push({
      points: [base, add(mix(base, tip, .58), up, .003), tip],
      widths: [.00185, .0016, .0027], tint: 3, phase,
    })
    crop.push(chosen)
  }
  return crop
}

const stations = [0, .093, .168, .28, .43, .58, .72, .82, .93, 1]
const sparse = [0, 3, 5, 7, 9]

// A transverse section of a leaf is a curved rail. For a coordinate s
// from -1 to 1 it is center + s * edge + abs(s)^1.55 * cup.
function rails(node, turn, pitch, size) {
  const { base, arch, droop, bank, twist, sway, breadth, fold, ripple } = node
  const a = node.az + turn, b = clamp(node.pitch + pitch, -1.26, 1.32)
  const direction = polar(a, cos(b), sin(b)), side = polar(a + PI / 2)
  const len = node.len * size
  return stations.map(t => {
    const swing = t * (1 - t)
    const center = add(add(add(base, direction, len * t), up,
      len * (arch * swing - droop * t * t)), side, len * 4 * sway * swing)
    const along = unit(add(add(direction, up, arch * (1 - 2 * t) - 2 * droop * t),
      side, 4 * sway * (1 - 2 * t)))
    const normal = unit(cross(side, along))
    const lateral = ring(cross(along, normal), normal, bank + twist * (t - .5))
    const q = clamp((t - .104) / .896)
    const profile = t <= .093 ? (t ? .069 : 0) : t === 1 ? 0 :
      sin(PI * q) ** .69 * (1.16 - .34 * q) * (1 + .027 * sin(19 * t + ripple))
    const w = len * breadth * profile
    const edge = mul(lateral, w)
    const cup = mul(cross(lateral, along), (fold + .065 * sin(t * 14 + ripple)) * w)
    return { center, edge, cup }
  })
}

function clearance(shape, nearby) {
  let space = Infinity
  for (const fruit of nearby) {
    const { center, axis, r, h } = fruit
    for (let k = 1; k < sparse.length; k++) {
      const i = sparse[k - 1], end = sparse[k]
      const normal = unit(delta(foot(center, shape[i].center, shape[end].center), center))
      // The projection of an enclosing ellipsoid onto this axis.
      const rr = (1.09 * r) ** 2
      const support = sqrt(rr + (h * h - rr) * dot(normal, axis) ** 2)
      for (let j = i; j <= end; j++) {
        const rail = shape[j]
        const low = dot(delta(rail.center, center), normal) - abs(dot(rail.edge, normal)) +
          min(0, dot(rail.cup, normal))
        space = min(space, low - support)
      }
    }
  }
  return space
}

function orient(node, crop) {
  const nearby = crop.filter(f => norm(delta(node.base, f.center)) < 1.7 * node.len + f.h)
  let chosen, best = -Infinity
  // Each interval between low-detail stations shares a separating plane
  // across both meshes. Try a small turn before spending any leaf length.
  for (const size of [1, .78, .47, .19]) {
    for (const [turn, pitch] of [[0, 0], [0, .37], [.43, 0], [-.43, 0], [0, -.42],
      [.77, .35], [-.77, .35], [0, .92], [1.51, .14], [-1.51, .14], [PI, .43]]) {
      const shape = rails(node, turn, pitch, size)
      const gap = clearance(shape, nearby)
      if (gap > .0008) return shape
      if (gap > best) {
        best = gap
        chosen = shape
      }
    }
  }
  return chosen
}

function mesh() {
  return { position: [], normal: [], color: [], uv: [], index: [] }
}

function vertex(m, p, color, u, v, normal) {
  m.position.push(...p)
  m.color.push(...color)
  m.uv.push(u, v)
  if (normal) m.normal.push(...normal)
  return m.position.length / 3 - 1
}

function close(m, ring, cap, top) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length]
    if (top) m.index.push(a, b, cap)
    else m.index.push(b, a, cap)
  }
}

function join(m, a, b) {
  for (let j = 0; j < a.length; j++) {
    const k = (j + 1) % a.length
    m.index.push(a[j], a[k], b[j], b[j], a[k], b[k])
  }
}

// Carry the section frame along a curved, tapered piece of wood.
// Use a short radius transition at each fork. Children overlap the parent.
function branch(m, stem, high) {
  const { points, widths, phase, tint } = stem
  const sides = (high ? [16, 8, 5, 5] : [6, 4, 3, 3])[tint]
  const grain = [
    [.134, .066, .031], [.156, .087, .034], [.095, .145, .032], [.078, .123, .021],
  ][tint]
  let last, previous
  const steps = !high && tint === 3 ? 1 : (points.length - 1) * (high ? tint ? 2 : 3 : 1)
  function path(t) {
    const p = sample(points, t)
    if (!high || tint > 1) return p
    const u = t * (points.length - 1), i = min(points.length - 2, Math.floor(u)), q = u - i
    const direction = delta(points[i + 1], points[i])
    const before = i ? delta(points[i], points[i - 1]) : direction
    const after = i + 2 < points.length ? delta(points[i + 2], points[i + 1]) : direction
    const bend = mix(delta(before, direction), delta(direction, after), q)
    return add(p, bend, .45 * q * (1 - q))
  }
  for (let k = 0; k <= steps; k++) {
    const t = k / steps, u = (points.length - 1) * t
    const p = path(t)
    const d = !k && !tint ? up :
      unit(delta(path(min(1, t + .49 / steps)), path(max(0, t - .49 / steps))))
    const a = previous ? unit(add(previous, d, -dot(previous, d))) : across(d)
    const b = cross(d, a)
    previous = a
    const i = min(points.length - 2, Math.floor(u))
    const width = widths[i] + (widths[i + 1] - widths[i]) * (u - i)
    const row = []
    for (let j = 0; j < sides; j++) {
      const angle = 2 * PI * j / sides
      const stripe = cos(3 * angle + 2 * t + phase) + .48 * cos(7 * angle + 5 * t)
      const flare = tint ? 0 : .126 * cos(5 * angle + phase - t * 2) * (1 - t) ** 13
      const radius = width * (1 + stripe * (tint ? .036 : .059) + flare)
      const out = ring(a, b, angle)
      const pos = add(p, out, radius)
      const pigment = mul(grain, .9 + stripe * .15 + t * .15 + flare +
        (tint ? 0 : .082 * cos(61 * t + phase + 4 * angle)))
      // Smooth the radial normal across each ring. Let it turn into
      // the end cap without picking up the diagonal of a side quad.
      const normal = unit(add(out, d, k === 0 ? -.31 : k === steps ? .31 : 0))
      row.push(vertex(m, pos, pigment, j / sides, t, normal))
    }
    if (last) join(m, last, row)
    if (k === 0 || k === steps) {
      const cap = vertex(m, p, grain, .5, t, mul(d, k ? 1 : -1))
      close(m, row, cap, k > 0)
    }
    last = row
  }
}

const coarse = [-1, 1], plain = [-1, 0, 1], ribbed = [-1, -.57, -.072, 0, .072, .57, 1]

function leaf(m, node, shape, high) {
  const { hue, fresh } = node
  const base = mix([.009, .070, .027], [.044, .166, .027], hue)
  const green = mix(base, [.223, .377, .047], fresh ** 2)
  let last
  for (const k of high ? stations.keys() : sparse) {
    const v = stations[k], { center, edge, cup } = shape[k]
    const ends = k === 0 || k === 9
    const cols = ends ? [0] : high ? (k === 1 || k === 8 ? plain : ribbed) :
      (k === 5 ? plain : coarse)
    const row = []
    for (const s of cols) {
      const p = add(add(center, edge, s), cup, abs(s) ** 1.55)
      const vein = high && !s && !ends ? (1 - v * .72) : 0
      const tint = mul(green, .81 + .21 * v + .15 * abs(s) + .05 * s)
      const color = add(tint, [.096, .105, .021], vein)
      row.push(vertex(m, p, color, (s + 1) / 2, v))
    }
    // Connect unequal rows without degenerate triangles at the endpoints.
    if (last) {
      let i = 0, j = 0
      while (i + 1 < last.length || j + 1 < row.length) {
        const a = last[i], b = row[j]
        const l = last[i + 1], r = row[j + 1]
        if (r === undefined || (l !== undefined && m.uv[2 * l] <= m.uv[2 * r])) {
          m.index.push(a, l, b)
          i++
        } else {
          m.index.push(a, r, b)
          j++
        }
      }
    }
    last = row
  }
}

function calyx(m, fruit, x, z) {
  const { center, axis, h, r, phase } = fruit
  const low = [], high = []
  for (let j = 0; j < 10; j++) {
    const direction = ring(x, z, phase + j * PI / 5)
    const spread = j % 2 ? .164 : .37
    const p = add(center, direction, spread * r)
    const height = j % 2 ? .998 : .95
    low.push(vertex(m, add(p, axis, (height - .045) * h), [.031, .064, .012], j / 10, 0,
      unit(add(direction, axis, -.82))))
    high.push(vertex(m, add(p, axis, height * h), [.099, .18, .023], j / 10, 1,
      unit(add(direction, axis, .82))))
  }
  join(m, low, high)
  close(m, low, vertex(m, add(center, axis, .917 * h), [.062, .109, .017], .5, 0, mul(axis, -1)), false)
  close(m, high, vertex(m, add(center, axis, 1.012 * h), [.071, .096, .013], .5, 1, axis), true)
}

// Mirror the longitude at the back. Both halves use U from 0 to 1 and
// every triangle shares actual vertex indices across the seam.
function rind(m, wood, fruit, high) {
  const { center, axis, h, r, tone, phase } = fruit
  const x = across(axis), z = cross(axis, x)
  const sides = high ? 18 : 8
  const latitudes = high ?
    [.038, .09, .16, .24, .32, .41, .5, .59, .68, .76, .84, .925, .965] :
    [.15, .321, .5, .679, .85]
  const peel = mix([.844, .112, .006], [.983, .333, .009], tone)
  const bottom = add(center, axis, -.981 * h), top = add(center, axis, .944 * h)
  const blossom = vertex(m, bottom, high ? [.32, .092, .009] : peel, .5, 0)
  let last
  for (const v of latitudes) {
    const y = -cos(PI * v), w = sin(PI * v)
    const p = add(center, axis, h * y * (1 - (y < 0 ? .019 : .056) * Math.exp(-w * w * 49)))
    const row = []
    for (let i = 0; i < sides; i++) {
      const t = 2 * PI * i / sides
      const fluting = .013 * cos(5 * t + phase) + .006 * sin(3 * t + 4 * v)
      const radius = r * w * (1 - .059 * y + fluting)
      const warm = .028 * cos(t - phase) - .013 * sin(3 * t + phase) + .038 * y
      const pigment = [
        min(.99, peel[0] + warm * .52 - .037 * y * y),
        peel[1] + warm + .044 * y * y,
        peel[2] * (1.02 + warm * 2),
      ]
      row.push(vertex(m, add(p, ring(x, z, t), radius), pigment, 1 - abs(1 - 2 * i / sides), v))
    }
    if (last) join(m, last, row)
    else close(m, row, blossom, false)
    last = row
  }
  close(m, last, vertex(m, top, [.46, .181, .013], .5, 1), true)
  if (high) calyx(wood, fruit, x, z)
}

function finish(m, scale) {
  const { index, position: p, normal: n } = m
  for (let i = 0; i < p.length; i++) p[i] *= scale
  if (n.length) return
  n.length = p.length
  n.fill(0)
  for (let i = 0; i < index.length; i += 3) {
    const a = 3 * index[i], b = 3 * index[i + 1], c = 3 * index[i + 2]
    const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2]
    const ex = p[c] - p[a], ey = p[c + 1] - p[a + 1], ez = p[c + 2] - p[a + 2]
    const x = dy * ez - dz * ey, y = dz * ex - dx * ez, z = dx * ey - dy * ex
    const w = 1 / sqrt(x * x + y * y + z * z)
    for (let j = 0; j < 3; j++) {
      const k = 3 * index[i + j]
      n[k] += w * x
      n[k + 1] += w * y
      n[k + 2] += w * z
    }
  }
  for (let i = 0; i < n.length; i += 3) {
    const w = 1 / sqrt(n[i] ** 2 + n[i + 1] ** 2 + n[i + 2] ** 2)
    n[i] *= w
    n[i + 1] *= w
    n[i + 2] *= w
  }
}

export function specimen(seed = 1, detail = 1) {
  const rnd = randomizer(seed), high = detail > 0
  const tree = skeleton(rnd, randomizer(seed ^ 0x7f5735d1)), crop = setFruit(tree, rnd)
  const wood = mesh(), leaves = mesh(), fruit = mesh()
  let height = 0
  for (const stem of tree.stems) branch(wood, stem, high)
  for (const node of tree.nodes) {
    const shape = orient(node, crop)
    for (const { center, edge, cup } of shape) {
      height = max(height, center[1] + abs(edge[1]) + max(0, cup[1]))
    }
    leaf(leaves, node, shape, high)
  }
  for (const item of crop) rind(fruit, wood, item, high)
  for (const m of [wood, leaves, fruit]) finish(m, 1 / height)
  return { wood, leaves, fruit }
}
