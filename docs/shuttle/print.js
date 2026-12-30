// A woodblock has a requested number of white dots (0…16), a moving flag
// and a label for each of the two pieces of paint measured in this study.
const Press = (() => {
  const W = 416, H = 240, cx = W / 2, cy = H / 2
  const rank = {
    bayer: [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
    twill: [0, 4, 8, 12, 13, 1, 5, 9, 10, 14, 2, 6, 7, 11, 15, 3],
  }
  const angle = 64 * Math.PI / 180
  const f = cx / Math.tan(angle / 2)
  const round = x => Math.floor(x + .5)

  class View {
    constructor(mode, speed, frame) {
      const t = frame - 20
      this.center = -20 + speed * t
      this.scroll = mode === 'flat' ? -t : 0
      this.yaw = mode === 'turn' ? angle * t / W : 0
      this.c = Math.cos(this.yaw)
      this.s = Math.sin(this.yaw)
      this.pan = this.scroll - round(W * this.yaw / angle)
      this.split = round(this.project(this.center + 49, 0)[0] - (cx + 29))
    }

    // In this world Z is measured in focal lengths. X and Y are in units
    // projecting to one pixel at Z = 1. A pan moves the whole 2D plate.
    project(x, y, z = 1) {
      const depth = this.s * x / f + this.c * z
      return [cx + (this.c * x - this.s * z * f) / depth + this.scroll, cy + y / depth]
    }

    // Ray intersection on the reference plane. All other front planes use
    // coordinates scaled by their depth. A pure turn shares their bearing.
    ray(x, y) {
      const u = x - cx - this.scroll
      const inv = 1 / (this.c - this.s * u / f)
      return [(u * this.c + this.s * f) * inv, (y - cy) * inv]
    }
  }

  class Block {
    constructor(view) {
      this.view = view
      this.paint = new Uint8Array(W * H)
      this.plane(1)
    }
    plane(depth, moving = false) {
      this.z = depth
      this.flag = moving ? 32 : 0
      this.offset = moving ? this.view.center : 0
    }
    point(x, y) {
      return this.view.project((x + this.offset) * this.z, y * this.z, this.z)
    }

    // Even-odd fill with half-open scan lines. Sample at pixel centers.
    fill(color, pts) {
      let first = H, last = 0
      for (const [, y] of pts) {
        first = Math.min(first, Math.ceil(y - .5))
        last = Math.max(last, Math.ceil(y - .5))
      }
      const buffer = this.paint, code = color | this.flag
      const hits = []
      for (let row = Math.max(0, first); row < Math.min(H, last); ++row) {
        const y = row + .5
        hits.length = 0
        let a = pts.at(-1)
        for (const b of pts) {
          if ((a[1] > y) !== (b[1] > y)) {
            hits.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]))
          }
          a = b
        }
        hits.sort((a, b) => a - b)
        for (let j = 0; j < hits.length; j += 2) {
          const start = Math.max(0, Math.ceil(hits[j] - .5))
          const end = Math.min(W, Math.ceil(hits[j + 1] - .5))
          if (end > start) buffer.fill(code, row * W + start, row * W + end)
        }
      }
    }
    poly(color, pts) {
      this.fill(color, pts.map(([x, y]) => this.point(x, y)))
    }
    world(color, pts) {
      this.fill(color, pts.map(([x, y, z]) => this.view.project(x, y, z)))
    }
    rect(color, a, b, x, y) {
      this.poly(color, [[a, b], [x, b], [x, y], [a, y]])
    }
    oval(color, x, y, w, h = w, n = 24) {
      const pts = []
      for (let j = 0; j < n; ++j) {
        const a = 2 * j * Math.PI / n
        pts.push(this.point(x + w * Math.cos(a), y + h * Math.sin(a)))
      }
      this.fill(color, pts)
    }
    diamond(color, x, y, a, b = a) {
      this.poly(color, [[x, y - b], [x + a, y], [x, y + b], [x - a, y]])
    }
    // Single-pixel engraved lines keep their weight as the camera turns.
    line(color, path) {
      this.stroke(color, path.map(([x, y]) => this.point(x, y)))
    }
    stroke(color, path) {
      let [x, y] = path[0].map(Math.floor)
      const code = color | this.flag
      for (let j = 1; j < path.length; ++j) {
        const [u, v] = path[j].map(Math.floor)
        const dx = Math.abs(u - x), dy = -Math.abs(v - y)
        let err = dx + dy
        for (;;) {
          if (x >= 0 && x < W && y >= 0 && y < H) this.paint[y * W + x] = code
          if (x === u && y === v) break
          const twice = 2 * err
          if (twice >= dy) { err += dy; x += x < u ? 1 : -1 }
          if (twice <= dx) { err += dx; y += y < v ? 1 : -1 }
        }
      }
    }
    print(tile, rule) {
      const grid = rank[tile], image = new Uint8Array(W * H)
      const fixed = rule === 'screen' ? 0 : this.view.pan
      const mobile = rule === 'split' ? this.view.split : fixed
      for (let i = 0; i < image.length; ++i) {
        const code = this.paint[i], shift = code & 32 ? mobile : fixed
        const k = ((i - shift) & 3) | (((i / W) & 3) << 2)
        image[i] = +(grid[k] < (code & 31))
      }
      return image
    }
  }

  function show(canvas, pixels, x = 0, y = 0, stride = W) {
    const { width, height } = canvas
    const ctx = canvas.getContext('2d', { alpha: false })
    const image = ctx.createImageData(width, height)
    for (let row = 0, k = 0; row < height; ++row) {
      for (let col = 0; col < width; ++col) {
        const value = pixels[(row + y) * stride + col + x] ? 255 : 0
        image.data[k++] = value
        image.data[k++] = value
        image.data[k++] = value
        image.data[k++] = 255
      }
    }
    ctx.putImageData(image, 0, 0)
  }
  return { W, H, cx, cy, View, Block, show, rank }
})()
