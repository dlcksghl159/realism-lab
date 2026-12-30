import { Group, Mesh } from 'three'
import {
  Mill,
  PI,
  HALF,
  TWO,
  PATINA,
  GOLD,
  WOOD,
  SKIN,
  LEAF,
  RUBBER,
  LIGHT,
  STEEL,
  CERAMIC,
  MARK,
  tint,
  dice,
  reverse,
  sunburst,
} from './mill.mjs'
import { angle } from './motion.mjs'
import { rolling } from '../../skills/realism-lab/scripts/rolling.mjs'
const gold = 0xc28935,
  zinc = 0xa8aa91,
  teal = 0x11645b,
  deep = 0x143b3b,
  coal = 0x161f22,
  cream = 0xffe2a4
const rust = 0xab5524,
  ochre = 0xe9a642
const side = [0, HALF, 0]
function wheel() {
  const b = new Mill()
  b.tube([-0.052, 0, 0], [0.052, 0, 0], 0.1715, coal, RUBBER, 32)
  for (let j = 0; j < 23; j++) {
    const a = (TWO * j) / 23
    b.box([0, 0.161 * Math.cos(a), 0.161 * Math.sin(a)], [0.113, 0.018, 0.032], 0x243338, RUBBER, 0, [
      a,
      0,
      0.06,
    ])
  }
  for (let s of [-1, 1]) {
    b.ring([s * 0.047, 0, 0], 0.143, 0.014, 0x303b3d, RUBBER, side)
    b.tube([s * 0.052, 0, 0], [s * 0.058, 0, 0], 0.11, deep, PATINA, 24)
    b.ring([s * 0.055, 0, 0], 0.108, 0.007, gold, GOLD, side)
    b.tube([0, 0, 0], [s * 0.073, 0, 0], 0.045, gold, GOLD, 16, 0.033)
    for (let i = 0; i < 8; i++) {
      const a = (TWO * i) / 8
      b.box(
        [s * 0.056, 0.066 * Math.cos(a), 0.066 * Math.sin(a)],
        [0.01, 0.066, 0.022],
        teal,
        PATINA,
        0,
        [a, 0, 0],
      )
    }
  }
  return b.geometry()
}
function chassis() {
  const b = new Mill()
  for (let z of [-0.235, 0.235]) {
    b.tube([-0.31, 0.174, z], [0.31, 0.174, z], 0.042, coal, STEEL, 12)
    b.tube([-0.2, 0.174, z], [0.2, 0.174, z], 0.058, deep, STEEL, 12)
    for (let s of [-1, 1]) {
      const x = s * 0.214
      b.tube([x, 0.162, z], [x, 0.32, z], 0.029, zinc, STEEL)
      b.tube([x, 0.175, z], [x, 0.27, z], 0.034, rust, GOLD)
      for (let j = 0; j < 5; j++)
        b.ring([x, 0.184 + j * 0.021, z], 0.037, 0.005, coal, STEEL, reverse, 12)
    }
  }
  b.box([0, 0.303, 0], [0.505, 0.154, 0.72], deep, STEEL, 0.028)
  b.box([0, 0.366, 0], [0.81, 0.073, 0.839], 0x113236, PATINA, 0.034)
  b.box([0, 0.404, 0], [0.8, 0.03, 0.832], gold, GOLD, 0.014)
  b.box([0, 0.51, 0], [0.724, 0.221, 0.756], 0xe6a032, PATINA, 0.066)
  b.box([0, 0.623, 0], [0.767, 0.04, 0.809], teal, PATINA, 0.018)
  b.box([0, 0.65, 0], [0.75, 0.021, 0.79], gold, GOLD, 0.009)
  b.box([0, 0.676, 0], [0.712, 0.04, 0.752], deep, PATINA, 0.015)
  for (let s of [-1, 1]) {
    const x = s * 0.273
    b.box([x, 0.508, 0.37], [0.113, 0.166, 0.045], deep, PATINA, 0.018)
    b.tube([x, 0.53, 0.39], [x, 0.53, 0.415], 0.054, gold, GOLD, 24)
    b.tube([x, 0.53, 0.405], [x, 0.53, 0.424], 0.041, 0x7b291a, PATINA, 18)
    b.ball([x, 0.53, 0.427], [0.034, 0.034, 0.012], 0xf44316, LIGHT, 16)
    b.ball([x - 0.008, 0.54, 0.438], [0.007, 0.005, 0.001], 0xffcc95, LIGHT, 8)
    b.box([x, 0.462, 0.394], [0.072, 0.011, 0.01], cream, CERAMIC, 0.004)
    b.box([s * 0.125, 0.287, 0.384], [0.1, 0.062, 0.044], 0x243439, STEEL, 0.012)
    b.tube([s * 0.32, 0.433, 0.343], [s * 0.32, 0.61, 0.343], 0.017, gold, GOLD, 10)
    for (let i = 0; i < 5; i++)
      b.box([s * 0.356, 0.514, (i - 2) * 0.071], [0.022, 0.113, 0.039], deep, STEEL, 0.009)
    b.curve(
      [
        [s * 0.149, 0.703, 0.17],
        [s * 0.217, 0.677, 0.268],
        [s * 0.248, 0.698, 0.315],
        [s * 0.25, 0.72, 0.27],
        [s * 0.212, 0.76, 0.161],
      ],
      0.012,
      0x342c23,
      RUBBER,
    )
  }
  // An enamel fleet plate, drawn as real raised strokes.
  b.box([0, 0.511, 0.387], [0.36, 0.14, 0.025], gold, GOLD, 0.014)
  b.box([0, 0.511, 0.401], [0.342, 0.125, 0.008], teal, PATINA, 0.004)
  sunburst(b, -0.087, 0.512, 0.405, 0.049, cream, 12)
  for (const x of [-0.155, 0.155]) b.ball([x, 0.511, 0.405], 0.005, zinc, STEEL, 8)
  for (const [x, y, w, h] of [
    [-0.003, 0.514, 0.012, 0.068],
    [0.054, 0.514, 0.012, 0.068],
    [0.025, 0.55, 0.058, 0.011],
    [0.025, 0.477, 0.058, 0.011],
    [0.101, 0.55, 0.057, 0.011],
  ]) {
    b.box([x, y, 0.408], [w, h, 0.006], cream, MARK)
  }
  b.box([0.103, 0.512, 0.408], [0.013, 0.081, 0.006], cream, MARK, 0, [0, 0, -0.44])
  b.tube([0, 0.692, 0], [0, 0.732, 0], 0.291, 0x263733, STEEL, 48)
  b.tube([0, 0.73, 0], [0, 0.758, 0], 0.273, gold, GOLD, 48)
  b.tube([0, 0.746, 0], [0, 0.818, 0], 0.195, teal, PATINA, 40)
  for (let i = 0; i < 28; i++) {
    const a = (TWO * i) / 28
    b.box([0.197 * Math.sin(a), 0.783, 0.197 * Math.cos(a)], [0.009, 0.052, 0.013], gold, GOLD, 0, [
      0,
      a,
      0,
    ])
  }
  return b
}
const rinds = [0xff8920, 0xe46a0f, 0xf9961e, 0xef8212, 0xffac23, 0xec5c07]
function citrus(b, x, y, z, r, random) {
  const col = rinds[Math.floor(random(0, rinds.length))]
  const angle = random(0, TWO),
    s = Math.sin(angle),
    c = Math.cos(angle)
  b.ball([x, y, z], [r, r * 0.96, r], tint(col, random(0.87, 1)), SKIN, 14)
  b.ball([x, y + r * 0.94, z], [0.011, 0.003, 0.011], 0x6d7427, LEAF, 8)
  if (random() < 0.57) {
    const len = random(0.021, 0.034)
    b.ball(
      [x + len * s, y + r * 1.013, z + len * c],
      [0.013, 0.003, len * 1.17],
      random() < 0.5 ? 0x416722 : 0x779e36,
      LEAF,
      9,
      [0, angle, 0.18],
    )
  }
}
function load() {
  const b = new Mill(),
    random = dice(930)
  b.box([0, 0.814, 0], [0.762, 0.037, 0.348], deep, STEEL, 0.016)
  b.box([0, 0.85, 0], [1.19, 0.038, 0.389], 0x694526, WOOD, 0.008)
  b.box([0, 0.915, 0], [1.149, 0.089, 0.342], 0xbb6c25, WOOD)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const y = 0.872 + i * 0.063
      const color = [0x95552a, 0xc17432, 0xd89748][i]
      b.box([0, y, s * 0.181], [1.19, 0.056, 0.025], color, WOOD, 0.004)
      b.box([s * 0.579, y, 0], [0.029, 0.056, 0.351], color, WOOD, 0.004)
    }
    b.box([0, 1.035, s * 0.182], [1.18, 0.017, 0.026], 0xefd17c, WOOD, 0.003)
    for (let i = -1; i <= 1; i += 2) {
      // The caps reach exactly x = ±.60 and z = ±.20.
      b.box([i * 0.569, 0.939, s * 0.163], [0.062, 0.225, 0.074], teal, PATINA)
      b.box([i * 0.569, 1.035, s * 0.163], [0.061, 0.022, 0.073], gold, GOLD, 0.004)
      for (const y of [0.867, 0.997])
        b.tube([i * 0.55, y, s * 0.196], [i * 0.55, y, s * 0.2], 0.0075, zinc, GOLD, 8)
    }
    b.box([s * 0.593, 0.949, 0], [0.01, 0.076, 0.222], deep, PATINA, 0.004)
    b.box([s * 0.597, 0.949, 0], [0.006, 0.042, 0.161], ochre, GOLD)
    for (let j of [-1, 1]) {
      b.box([j * 0.327, 0.938, s * 0.196], [0.033, 0.209, 0.008], teal, PATINA)
      b.box([j * 0.327, 1.044, s * 0.181], [0.033, 0.011, 0.038], gold, GOLD)
      b.box([j * 0.327, 0.827, s * 0.179], [0.033, 0.008, 0.038], gold, GOLD)
    }
  }
  // Hand-painted bands.
  b.box([0, 0.952, 0.194], [0.235, 0.148, 0.004], 0xf4d998, CERAMIC, 0.003)
  b.box([0, 0.952, 0.1966], [0.224, 0.137, 0.001], 0x165749, PATINA)
  sunburst(b, 0, 0.952, 0.1975, 0.062, cream)
  for (const x of [-0.086, 0.086])
    for (let i = -1; i <= 1; i++)
      b.box([x, 0.952 + i * 0.019, 0.1985], [0.029 - 0.007 * Math.abs(i), 0.004, 0.0007], cream, MARK)
  for (let i = 0; i < 10; i++)
    for (let j = -1; j <= 1; j++)
      citrus(
        b,
        (i - 4.5) * 0.106 + random(-0.002, 0.002),
        1.006 + random(-0.004, 0.006),
        j * 0.106,
        0.052,
        random,
      )
  for (let i = 0; i < 9; i++)
    for (let j = 0; j <= 1; j++) {
      if ((i === 0 && j === 1) || (i === 7 && !j)) continue
      citrus(
        b,
        (i - 4) * 0.106,
        1.08 + random(-0.002, 0.006),
        (j - 0.5) * 0.106,
        random(0.05, 0.054),
        random,
      )
    }
  return b
}
export function cart(material) {
  const root = new Group(),
    chassisBody = chassis().mesh(material),
    rack = load().mesh(material)
  const tire = wheel(),
    wheels = []
  const p = tire.attributes.position
  const section = Array.from({ length: p.count }, (_, i) => [p.getY(i), p.getZ(i)])
  const run = rolling(section)
  root.add(chassisBody, rack)
  for (const z of [-0.235, 0.235])
    for (const x of [-0.31, 0.31]) {
      const w = new Mesh(tire, material)
      w.position.set(x, 0.174, z)
      root.add(w)
      wheels.push(w)
    }
  return {
    root,
    animate(t, press) {
      root.position.z = -t
      rack.rotation.y = -angle(t, press)
      // Identical rigid lugs in phase. s is measured on the flat floor below the axles.
      const { height, rotation } = run.at(t + 2.5)
      root.position.y = height - 0.174
      for (const w of wheels) w.rotation.x = rotation
    },
  }
}
