import { DoubleSide, Mesh, ShaderMaterial } from 'three'
import { Fabric, V, TAU, clamp, rng, smooth, mix, tone, blend } from './form.mjs'
import { WATER } from './track.mjs'
import vertexShader from './marsh.vert.glsl'
import fs from './marsh.frag.glsl'
import noise from './noise.glsl'

function ground(x, z) {
  const d = -z - 2320 + 96 * Math.sin(x * 0.0041) + 173 * Math.sin(x * 0.00087)
  return (
    WATER +
    (0.18 + 0.045 * Math.cos(z * 0.002)) * d +
    16 * Math.sin(0.012 * z + 0.007 * x) +
    13 * Math.sin(0.013 * x) -
    19
  )
}
function bank(f) {
  f.surface(
    158,
    104,
    (u, v) => {
      const x = -7200 + 14400 * u,
        z = -1850 - 6750 * v
      return V(x, ground(x, z), z)
    },
    (u, v, p) => {
      const green = smooth(8, 130, p.y - WATER)
      return [blend(0x46351e, 0x39512b, green), u, v, 0, 0.05, 0, 0.85]
    },
  )
}
function tree(f, x, z, R, h, random) {
  const y = ground(x, z)
  const trunk = (start, end, r1, r2, depth) => {
    const path = [...Array(5)].map((_, j) => {
      const p = start.clone().lerp(end, j * 0.25)
      const curl = j > 0 && j < 4 ? 1 : 0
      p.x += curl * random(-r1 * 0.6, r1 * 0.6)
      p.z += curl * random(-r1 * 0.69, r1 * 0.69)
      return [...p.toArray(), mix(r1, r2, j * 0.25)]
    })
    f.tube(path, blend(0x36361f, 0x655a39, random()), 7, 6, 1, random())
    if (depth > 0)
      for (let j = 0; j < 3; j++) {
        const root = start.clone().lerp(end, random(0.31, 0.89))
        const q = root
          .clone()
          .add(V((random() > 0.5 ? -1 : 1) * random(6, 13) * r1, random(8, 19) * r1, random(-9, 9) * r1))
        trunk(root, q, r1 * 0.51, r1 * 0.17, depth - 1)
      }
  }
  trunk(V(x, y - 84, z), V(x + random(-410, 410), y + h, z + random(-255, 250)), R, R * 0.43, 2)
}
function leaf(f, c, along, across, color, seed, under, wind) {
  const n = across.clone().cross(along).normalize()
  if (n.z < 0) n.negate()
  const i = f.pos.length / 3
  f.put(c.clone().sub(along), n, tone(color, 0.78), 0.5, 0, 2, seed, wind, under)
  f.put(c.clone().add(across), n, color, 1, 0.48, 2, seed, wind, under)
  f.put(c.clone().add(along), n, tone(color, 1.14), 0.5, 1, 2, seed, wind, under)
  f.put(c.clone().sub(across), n, color, 0, 0.52, 2, seed, wind, under)
  f.idx.push(i, i + 1, i + 2, i, i + 2, i + 3)
}
function canopy(f, at, radius, count, random) {
  const sun = 0.5 + 0.5 * Math.sin(at.x * 0.007 + at.z * 0.0024 + at.y * 0.002)
  const color = blend(0x1e452d, 0x768f36, clamp(sun * 0.57 + random(-0.25, 0.3)))
  for (let j = 0; j < count; j++) {
    const distance = Math.sqrt(random())
    const q = random(0, TAU),
      h = radius * random(-0.83, 0.83)
    const p = at.clone().add(V(distance * radius * Math.cos(q), h, distance * radius * Math.sin(q)))
    const len = radius * 0.108 * random(0.39, 1.44)
    const axis = V(random(-0.97, 0.97), random(-1, 1), random(-0.52, 0.52))
      .normalize()
      .multiplyScalar(len)
    const side = V(-axis.y, axis.x, len * random(-0.65, 0.65)).multiplyScalar(random(0.28, 0.65))
    const k = clamp((h / radius) * 0.6 + 0.52)
    leaf(f, p, axis, side, tone(color, random(0.59, 1.3)), random(), 0.52 + 0.48 * k, 1)
  }
}
function hillside(f, rand, detail) {
  bank(f)
  for (let i = 0; i < 37; i++) {
    const x = rand(-7815, 7900),
      z = rand(-7350, -3980),
      r = rand(43, 221)
    tree(f, x, z, r, rand(2300, 7800), rand)
  }
  for (let j = 0; j < 238 * detail; j++) {
    const x = rand(-5690, 5900),
      z = rand(-7520, -3430)
    const h = ground(x, z) + rand(32, 2650)
    canopy(f, V(x, h, z), rand(189, 583), rand(65, 144), rand)
  }
  for (let j = 0; j < 97 * detail; j++) {
    const x = rand(-3780, 4000),
      z = rand(-4940, -2520)
    const h = ground(x, z) + rand(32, 400)
    canopy(f, V(x, h, z), rand(129, 398), rand(47, 132), rand)
  }
}

// Tapered ribbon, surface normals kept along the crease. Growth is in mm.
function blade(f, root, heading, dx, dz, height, width, color, seed, segments, lush = 1) {
  const side = V(Math.cos(heading), 0, Math.sin(heading))
  const k = Math.sin(TAU * seed)
  const wind = Math.min(32, height * 0.062)
  let prev, crown, forward, right
  f.grid(lush ? 2 : 1, segments, (u, t, i) => {
    if (!i) {
      const curl = t * t + 0.19 * k * Math.sin(t * Math.PI)
      crown = root.clone().add(V(dx * curl, height * (t + 0.105 * k * t * t), dz * curl))
      forward = V(dx * 2 * t, height * (1 + 0.21 * k * t), dz * 2 * t).normalize()
      right = side
        .clone()
        .addScaledVector(forward, -forward.dot(side))
        .normalize()
        .applyAxisAngle(forward, k * t)
    }
    const a = 2 * u - 1,
      r = width * (1 - Math.pow(t, 1.7) * 0.987) * (0.68 + 0.54 * Math.sin(2.55 * t))
    const n = right.clone().cross(forward).normalize()
    const p = crown
      .clone()
      .addScaledVector(right, r * a)
      .addScaledVector(n, 0.24 * r * a * a)
    n.addScaledVector(right, -0.41 * a).normalize()
    f.put(p, n, tone(color, 0.68 + 0.42 * t), u, t, 3, seed, t * t * wind, 0.54 + 0.46 * t)
  })
}
function tuft(f, root, maxH, n, rand, near = false) {
  const warm = rand()
  const color = blend(0x365838, 0x90903e, warm)
  for (let j = 0; j < n; j++) {
    const p = root.clone().add(V(rand(-52, 54), -rand(0, 55), rand(-49, 56)))
    const ang = rand(0, TAU),
      height = maxH * rand(0.39, 1.18),
      width = rand(2.26, 7.2)
    const a = rand(0.11, 0.65) * height
    const dry = rand() < 0.089
    blade(
      f,
      p,
      ang,
      Math.sin(ang) * a,
      -Math.cos(ang) * a,
      height,
      width,
      tone(dry ? 0xb69755 : color, rand(0.61, 1.23)),
      rand(),
      near ? 14 : 5,
      near ? 1 : 0,
    )
  }
}
function rush(f, p, dx, height, random) {
  const tip = V(p.x + dx, p.y + height, p.z - 54)
  const root = p.clone()
  const rise = root.clone().lerp(tip, 0.71)
  rise.x -= dx * 0.195
  const seed = random()
  const color = blend(0x694123, 0x8b572b, seed)
  f.tube(
    [
      [...root.toArray(), 2.6],
      [...rise.toArray(), 1.63],
      [...tip.toArray(), 0.9],
    ],
    0x626327,
    7,
    12,
    4,
    seed,
  )
  const axis = tip.clone().sub(rise).normalize()
  const rows = [
    [-78, 1.5],
    [-71, 7.8],
    [-51, 9.1],
    [31, 8.4],
    [43, 6.4],
    [47, 0.47],
  ]
  f.tube(
    rows.map(([t, r]) => [...tip.clone().addScaledVector(axis, t).toArray(), r]),
    color,
    14,
    18,
    5,
    seed,
  )
}
export function reeds(uniforms, detail = 1) {
  const shore = new Fabric(),
    front = new Fabric(),
    rand = rng(263377),
    near = rng(701355)
  hillside(shore, rand, detail)
  for (let i = 0; i < 310 * detail; i++) {
    const x = rand(-4280, 4290),
      z = rand(-3500, -2350)
    tuft(shore, V(x, ground(x, z), z), rand(170, 640), rand(9, 24), rand)
  }
  for (let j = 0; j < 90 * detail; j++) {
    const x = rand(-2670, 2670),
      z = rand(-2320, -1370)
    tuft(shore, V(x, WATER - 52, z), rand(100, 501), rand(6, 17), rand, true)
    if (rand() < 0.28) rush(shore, V(x, WATER - 51, z), rand(-73, 87), rand(435, 647), rand)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 17; i++) {
      const x = s * (s < 0 ? near(433, 978) : near(349, 886)),
        z = near(104, 941)
      tuft(front, V(x, WATER - 19, z), near(165, 452), 17, near, true)
      if (near() < 0.22) rush(front, V(x, WATER - 33, z), near(-121, 102), near(322, 505), near)
    }
  }
  for (const [x, z, h] of [
    [-109, 644, 242],
    [136, 715, 258],
    [-162, 483, 227],
    [198, 780, 363],
  ]) {
    tuft(front, V(x, WATER - 31, z), h, 9, near, true)
  }
  function mesh(f, name) {
    const shader = new ShaderMaterial({
      vertexShader,
      fragmentShader: fs.replace('/* noise */', noise),
      uniforms: { ...uniforms },
      vertexColors: true,
      side: DoubleSide,
    })
    const m = new Mesh(f.finish(), shader)
    m.name = name
    return m
  }
  return { shore: mesh(shore, 'Alder bank'), front: mesh(front, 'Near reeds') }
}
