/** Camera placement tests. Metres, Y up. The fixture generator knows no collision code. */
function sample(seed) {
  let x = seed
  return (lo, hi) => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return lo + (hi - lo) * ((x + 0.5) / 4294967296)
  }
}
const families = ['door', 'post', 'overhead', 'corner', 'aisle', 'clear']
const sizes = [9 / 16, 1, 16 / 9, 21 / 9]

export function* fixtures() {
  const random = sample(1847572)
  let id = 0
  for (const group of families)
    for (const aspect of sizes)
      for (const fov of [43, 65, 88])
        for (const near of [0.055, 0.14, 0.28])
          for (let i = 0; i < 32; i++) {
            const length = random(1.8, 4.8)
            const pitch = random(-0.14, 0.52),
              yaw = random(-0.7, 0.7)
            const a = Math.cos(yaw),
              b = Math.sin(yaw),
              c = Math.cos(pitch),
              d = Math.sin(pitch)
            const anchor = [random(-30, 30), random(0.7, 1.6), random(-30, 30)]
            const up = [-b * d, c, -a * d],
              right = [a, 0, -b],
              back = [b * c, d, a * c]
            const vFov = (fov * Math.PI) / 180
            const h = near * Math.tan(vFov / 2),
              w = h * aspect
            const at = (t, x = 0, y = 0) =>
              anchor.map((v, n) => v + t * back[n] + x * right[n] + y * up[n])
            const boxes = []
            const add = (center, half) =>
              boxes.push({
                min: center.map((k, n) => k - half[n]),
                max: center.map((k, n) => k + half[n]),
              })
            const sign = i % 2 === 0 ? 1 : -1
            const t = random(0.32, 1.05) * length
            if (group === 'door') {
              // A long slab with a real opening. The aim wanders close to either jamb.
              const [x, y, z] = at(t)
              const width = random(0.35, 0.89)
              const dx = sign * (width + random(-0.53, 0.14))
              const depth = random(0.03, 0.2)
              for (const side of [-1, 1])
                add([x - dx + side * (width + 1.65), y, z], [1.65, 1.25, depth])
              add([x - dx, y + 1.4, z], [width, 0.15, depth])
            } else if (group === 'post') {
              // Thin freestanding obstacles at offsets relative to the film gate.
              const r = random(0.009, 0.062)
              add(at(t, sign * w * random(0.19, 1.35), random(-1, 1) * h), [r, random(0.06, 0.84), r])
            } else if (group === 'overhead') {
              const [x, y, z] = at(t)
              add(
                [x, y + h * random(-0.25, 1.72) + 0.17, z],
                [random(0.25, 2), 0.17, random(0.022, 0.32)],
              )
            } else if (group === 'corner') {
              const [x, y, z] = at(t)
              const edge = x + sign * w * random(-0.25, 1.6)
              add([edge + sign * 0.11, y, z + 0.45], [0.11, 1.4, 0.56])
              add([edge + sign * 0.84, y, z], [0.84, 1.4, 0.1])
            } else if (group === 'aisle') {
              for (let k = 0; k < 12; k++) {
                const side = k % 2 ? 1 : -1
                add(at(random(0.1, 1.3) * length, side * random(0.27, 1.4), random(-0.45, 0.45)), [
                  random(0.04, 0.39),
                  random(0.025, 0.76),
                  random(0.03, 0.4),
                ])
              }
            } else {
              // Negative control beyond the farthest possible corner.
              add(at(length + near + Math.hypot(w, h) + 0.78), [0.2, 0.2, 0.2])
            }
            yield { id: id++, group, anchor, right, up, back, vFov, aspect, near, length, boxes }
          }
}
