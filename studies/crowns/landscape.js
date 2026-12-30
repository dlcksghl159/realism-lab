// Copper Pass. All scenery is made here in metres. The crown vertices come
// from the replay. Ground shade stays fixed when the foliage tier changes.
function landscape (canvas, simple) {
  'use strict'
  const g = GROVE
  const gl = !simple && canvas.getContext('webgl2', {
    alpha: false, antialias: false, preserveDrawingBuffer: true
  })
  const add = (a, b) => a.map((v, i) => v + b[i])
  const sub = (a, b) => a.map((v, i) => v - b[i])
  const mul = (a, k) => a.map(v => v * k)
  const mix = (a, b, t) => a.map((v, i) => v + t * (b[i] - v))
  const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a]
  const unit = v => mul(v, 1 / (Math.hypot(...v) || 1))
  const sat = a => Math.max(0, Math.min(1, a))
  const palettes = [
    [[70, 34, 54], [173, 55, 31], [255, 151, 48]],
    [[97, 49, 44], [218, 111, 19], [255, 217, 86]],
    [[92, 24, 47], [215, 49, 19], [255, 135, 26]],
    [[53, 34, 56], [120, 53, 44], [227, 118, 50]],
    [[33, 49, 57], [85, 88, 56], [177, 164, 65]]
  ]
  const pigment = [0, 1, 2, 3, 1, 3, 4, 1, 4, 0, 1, 3]
  if (!gl) return preview()

  function shader (kind, source) {
    const s = gl.createShader(kind)
    gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    return s
  }
  const program = gl.createProgram()
  gl.attachShader(program, shader(gl.VERTEX_SHADER, `
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 colour;
    layout(location=2) in float kind;
    uniform vec4 lens;
    uniform float distanceM;
    uniform bool sky;
    out vec3 world;
    out vec3 rgb;
    flat out int material;
    void main() {
      world = position;
      rgb = colour / 255.;
      material = int(kind);
      if (sky) {
        vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
        gl_Position = vec4(p * 2. - 1., 0., 1.);
      } else {
        float z = position.z + distanceM;
        vec2 xy = vec2(position.x, position.y - lens.w) * lens.xy;
        gl_Position = vec4(xy.x, xy.y + z * lens.z, 1.0007 * z - 1., z);
      }
    }
  `))
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
    in vec3 world;
    in vec3 rgb;
    flat in int material;
    uniform vec2 size;
    uniform bool sky;
    uniform bool mask;
    out vec4 colour;
    float hash(vec2 p) {
      vec3 q = fract(p.xyx * vec3(.1031,.103,.0973));
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }
    float noise(vec2 xy) {
      vec2 p = floor(xy);
      vec2 u = fract(xy);
      u = u * u * (3. - 2. * u);
      return mix(mix(hash(p), hash(p + vec2(1,0)), u.x),
                 mix(hash(p + vec2(0,1)), hash(p + vec2(1)), u.x), u.y);
    }
    vec3 evening(vec2 p) {
      vec2 d = (p - vec2(.445,.337)) * vec2(1.77778,1.);
      float r = length(d);
      vec3 c = mix(vec3(.26,.50,.63), vec3(1.,.74,.56), smoothstep(-.09,.39,p.y));
      c = mix(c, vec3(1.,.90,.64), smoothstep(.35,.56,p.y));
      vec2 q = vec2(p.x * 6., p.y * 26. + sin(p.x * 3.1));
      float bank = .53 * noise(q) + .3 * noise(q * 2.5) + .17 * noise(q * 5.7);
      float wisps = smoothstep(.55,.73,bank) * (1. - smoothstep(.06,.42,p.y));
      c = mix(c, vec3(1.,.83,.65), wisps * .69);
      c += vec3(.39,.19,.059) * exp(-3.6 * r) + vec3(.21,.20,.15) * exp(-14. * r);
      return mix(c,vec3(1.,.992,.835),1. - smoothstep(.052,.054,r));
    }
    void main() {
      if (mask) {
        colour = vec4(.995,.91,.67,1.);
        return;
      }
      vec2 p = gl_FragCoord.xy / size;
      p.y = 1. - p.y;
      float z = 1. / gl_FragCoord.w;
      vec3 c = rgb;
      if (sky) c = evening(p);
      else {
        if (material == 0) {
          c = mix(c, vec3(.80,.59,.46), smoothstep(.45,.65,p.y) * .36);
        }
        if (material == 1) {
          float fog = smoothstep(.36,.66,p.y);
          float halo = length((p - vec2(.445,.337)) * vec2(1.78,1.));
          c = mix(c, vec3(.86,.64,.53), fog * .54);
          c += vec3(.34,.2,.12) * exp(-5. * halo);
        }
        if (material == 2 || material == 5) {
          vec2 q = world.xz * (material == 5 ? vec2(19.) : vec2(1.3,4.2));
          float fine = 1. - smoothstep(.35,1.9,max(fwidth(q.x), fwidth(q.y)));
          float gravel = hash(floor(q)) - .5;
          c *= 1. + fine * .33 * gravel;
          if (material == 2) {
            c *= .88 + .21 * noise(q * .45);
            c = mix(c, vec3(.16,.17,.22), (1. - smoothstep(7.,23.,z)) * .51);
          } else {
            c *= .8 + .45 * noise(world.xz * 5.);
            c = mix(c, vec3(.21,.22,.245), .31);
          }
        }
        if (material == 4) {
          vec2 leaf = vec2(world.x + world.z * .37, world.y + world.x * .24) * vec2(4.,6.);
          float rough = noise(leaf * .42);
          float fleck = noise(leaf + vec2(rough * 1.4, rough));
          float small = 1. - smoothstep(.55,1.3,max(fwidth(leaf.x),fwidth(leaf.y)));
          c *= .86 + rough * .24;
          c += (.135 * (fleck - .42) + .07 * step(.80,fleck)) * small * vec3(1.,.88,.48);
          c *= .77 + .27 * smoothstep(4.,9.,world.y);
        }
        if (material >= 2) {
          float mist = smoothstep(24.,108.,z) * .46 + smoothstep(62.,170.,z) * .42;
          c = mix(c, vec3(.84,.665,.52), mist);
          c += vec3(.06,.041,.012) * exp(-abs(world.y - .3)) * smoothstep(30.,100.,z);
        }
      }
      vec2 v = p - vec2(.47,.42);
      c *= 1. - .46 * dot(v,v);
      colour = vec4(c,1.);
    }
  `))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const loc = key => gl.getUniformLocation(program, key)
  const sky = loc('sky')
  const mask = loc('mask')
  const distance = loc('distanceM')
  gl.uniform2f(loc('size'), canvas.width, canvas.height)
  gl.uniform4f(loc('lens'), 2 * g.focus / g.width, 2 * g.focus / g.height,
    1 - 2 * g.horizon / g.height, g.eye / 1000)
  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.clearColor(0.082, 0.13, 0.165, 1)
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)

  function batch () {
    const vao = gl.createVertexArray()
    const buf = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    for (let i = 0; i < 3; i++) {
      gl.vertexAttribPointer(i, i === 2 ? 1 : 3, gl.FLOAT, false, 28, 12 * i)
      gl.enableVertexAttribArray(i)
    }
    let count = 0
    return {
      upload (values, dynamic = false) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW)
        count = values.length / 7
      },
      draw () {
        gl.bindVertexArray(vao)
        gl.drawArrays(gl.TRIANGLES, 0, count)
      }
    }
  }
  const valley = batch()
  const timber = batch()
  const foliage = batch()
  let triangles = []
  function triangle (a, b, c, colour, material = 3) {
    for (const p of [a, b, c]) triangles.push(...p, ...colour, material)
  }
  function quad (a, b, c, d, colour, material) {
    triangle(a, b, c, colour, material)
    triangle(c, d, a, colour, material)
  }
  function block (x0, y0, z0, x1, y1, z1, colour) {
    const a = [x0, y1, z0]
    const b = [x1, y1, z0]
    const c = [x1, y1, z1]
    const d = [x0, y1, z1]
    const front = mul(colour, .48)
    quad(a, b, c, d, colour)
    quad(a, b, [x1, y0, z0], [x0, y0, z0], front)
    quad(a, d, [x0, y0, z1], [x0, y0, z0], mul(colour, .72))
    quad(b, c, [x1, y0, z1], [x1, y0, z0], mul(colour, .38))
  }

  let seed = 12345
  function rand () {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const screen = (x, y, z) => [(x - 192) / 300 * (z + 52), 2.8 + (128 - y) / 300 * (z + 52), z]

  function backdrop () {
    const ridges = [
      [840, 47, 49, [173, 143, 147], [242, 183, 154]],
      [510, 66, 38, [123, 117, 143], [185, 143, 142]],
      [302, 83, 24, [76, 98, 124], [124, 123, 136]],
      [166, 98, 20, [32, 70, 88], [49, 80, 95]]
    ]
    ridges.forEach(([z, base, rise, blue, gold], layer) => {
      const peaks = []
      for (let x = -42; x <= 432; x += 4) {
        const valley = Math.exp(-((x - 182) ** 2) / 8700)
        const y = base + valley * rise + 5 * Math.sin(x * .065 + layer * 2.5) +
          3 * Math.sin(x * .17 + layer * 7) + 1.8 * Math.sin(x * .31 + layer) + rand() * 2
        peaks.push([x, y])
      }
      for (let j = 1; j < peaks.length; j++) {
        const [x, y] = peaks[j - 1]
        const [xx, yy] = peaks[j]
        const a = screen(x, y, z)
        const b = screen(xx, yy, z)
        const spread = u => u + 29 * Math.sin(u * .016 + layer * .7)
        const c = screen(spread(xx), 162, z)
        const d = screen(spread(x), 162, z)
        const light = sat((181 - x) * (y - yy) / 480 + .26)
        const paint = mix(blue, gold, light * (1 - layer * .16))
        triangle(a, b, c, paint, 1)
        triangle(a, c, d, mix(blue, paint, .64), 1)
        if (layer === 0 && y < 70) {
          triangle(a, b, screen(xx - rand() * 11, yy + 4 + 15 * rand(), z - 1),
            mix([202, 178, 181], [255, 225, 190], light), 1)
        }
        if (layer >= 2) {
          for (let i = 0; i < 7; i++) {
            const u = rand()
            const ax = x + (xx - x) * u
            const ay = y + (yy - y) * u + .6
            const h = (.7 + rand() * 2) * (layer - 1)
            triangle(screen(ax - h * .17, ay, z - 1), screen(ax, ay - h, z - 1),
              screen(ax + h * .17, ay, z - 1), mul(paint, .93), 1)
          }
        }
      }
    })
    for (let i = 0; i < 11; i++) {
      const x = 225 + i * 4.1 + rand() * 3
      const y = 42 - Math.sin(i * .36) * 5 + rand() * 4
      const s = .78 + rand() * 1.1
      for (const k of [-1, 1]) {
        triangle(screen(x, y, 720), screen(x + s * k * 1.52, y - s, 720),
          screen(x + s * k * .48, y - s * .73, 720), [53, 54, 64], 1)
      }
    }
  }

  function height (x, z) {
    const side = sat((Math.abs(x) - 2) * .27)
    return side * (.17 + 1.55 * sat(z * .05) +
      .18 * Math.sin(.65 * x + .22 * z) + .2 * Math.sin(.14 * z - x * .2))
  }

  function shade (x, z) {
    let amount = .08 + .085 * Math.sin(x * 1.4 - z * .32)
    for (const row of [0, 9.6, 19.2]) {
      for (const side of [-1, 1]) {
        const dz = z - row + 4.1
        const dx = x - side * (row === 9.6 ? 10 : 6.15) + .39 * dz - 1.8
        amount += Math.max(0, 1 - (dx * dx * .055 + dz * dz * .017)) * 1.38
        const outer = dx - side * 8.4
        amount += Math.max(0, 1 - (outer * outer * .056 + dz * dz * .028)) * 1.32
      }
    }
    return sat(amount)
  }

  function slopes () {
    for (const sign of [-1, 1]) {
      for (let z = -70; z < 135; z += 1.8) {
        for (let a = 1.6; a < 70; a += a < 20 ? 1.35 : 5) {
          const b = a + (a < 20 ? 1.35 : 5)
          const p = (u, v) => [sign * u, height(sign * u, v), v]
          const c = mix([199, 131, 49], [43, 48, 67], shade(a * sign, z))
          triangle(p(a, z), p(b, z), p(b, z + 1.8), mul(c, .86 + rand() * .12), 2)
          triangle(p(b, z + 1.8), p(a, z + 1.8), p(a, z), mul(c, .88 + rand() * .17), 2)
        }
      }
      for (let i = 0; i < 3300; i++) {
        const z = rand() * 105 - 70
        const x = sign * (1.85 + (rand() ** 1.8) * 19)
        const y = height(x, z) - .08
        const shadow = shade(x, z)
        const c = mix([232, 162, 61], [59, 55, 65], shadow)
        const lean = .07 + rand() * .22
        const h = .16 + .62 * rand() ** 2
        const w = .01 + .056 * rand()
        triangle([x - w, y, z], [x + w, y, z], [x + lean, y + h, z], mul(c, .65 + rand() * .55), 3)
        if (i % 3 === 0) {
          triangle([x, y, z], [x + w, y, z], [x - .08, y + h * .8, z + .03], mul(c, 1.07))
        }
      }
    }
  }

  function pasture () {
    // The adjoining meadow has an uneven split-rail fence, set back from the track.
    let last
    for (let z = -65; z < -4; z += 3.1) {
      const x = 4.7 - .5 * Math.sin(z * .15)
      const y = height(x, z)
      const post = [x, y + 1.07 + rand() * .15, z]
      block(x - .08, y - .3, z - .06, x + .08, post[1], z + .06, [114,78,59])
      if (last && rand() > .12) {
        for (const rise of [.24,.63]) {
          const a = add(post, [-.07, -rise, 0])
          const b = add(last, [-.07, -rise, 0])
          quad(a, b, add(b, [0, -.12, 0]), add(a, [0, -.12, 0]), [80,53,54])
          quad(a, b, add(b, [.085, 0, 0]), add(a, [.085, 0, 0]), [183,123,69])
        }
      }
      last = post
    }
    // A strip of grass on the far bank softens the junction with the mountains.
    for (let i = 0; i < 620; i++) {
      const x = (rand() - .5) * 192
      if (Math.abs(x) < 5) continue
      const z = 59 + 47 * rand()
      const h = 3.2 + (1 + Math.sin(x * .16)) * 2.7 + 4.3 * rand()
      const c = mix([33,52,67], [91,97,109], sat((z - 45) / 63))
      triangle([x - h * .21, 1, z], [x, h, z], [x + h * .21, 1, z], c, 0)
      for (const u of [.44,.61,.76]) {
        const w = h * .27 * (1 - u)
        triangle([x - w, u * h, z - .2], [x, h * (.1 + u) + 1, z - .2],
          [x + w, u * h, z - .2], c, 0)
      }
    }
  }

  function track () {
    quad([-1.85, .014, -70], [1.85, .014, -70], [1.85, .014, 136], [-1.85, .014, 136],
      [99, 82, 76], 5)
    for (let z = -70; z < 135; z += .7) {
      block(-1.22, .02, z, 1.22, .135, z + .22, mul([101, 78, 62], .68 + rand() * .42))
      for (const x of [-.72, .72]) {
        block(x - .135, .13, z, x + .135, .18, z + .22, [74, 64, 59])
      }
    }
    for (const x of [-.72, .72]) {
      block(x - .029, .115, -70, x + .029, .285, 135, [107, 81, 58])
      block(x - .049, .26, -70, x + .049, .306, 135, [249, 207, 150])
      block(x - .02, .305, -70, x + .008, .309, 135, [255, 250, 222])
    }
    for (let z = -60; z < 80; z += 13.5) {
      const x = -2.25
      block(x, 0, z, x + .13, .81, z + .15, [230, 212, 173])
      block(x - .01, .48, z - .01, x + .14, .65, z + .16, [48, 51, 55])
    }
    // A cut-metal railway marker below the canopy.
    block(-2.81, 0, 1, -2.68, 2.6, 1.2, [67, 57, 53])
    block(-3.12, 1.86, .85, -2.36, 2.51, 1, [199, 184, 150])
    quad([-3.12, 1.86, .84], [-2.36, 1.86, .84], [-2.36, 2.51, .84], [-3.12, 2.51, .84],
      [252, 222, 162])
    for (const d of [0, .25]) {
      quad([-3.12 + d, 1.86, .83], [-2.97 + d, 1.86, .83], [-2.61 + d, 2.51, .83],
        [-2.76 + d, 2.51, .83], [76, 46, 43])
    }
  }

  function bough (p, q, r0, r1) {
    const axis = unit(sub(q, p))
    const u = unit(cross(axis, [0, 0, 1]))
    const v = cross(axis, u)
    const pt = (k, root, r) => add(root, add(mul(u, Math.cos(k) * r), mul(v, Math.sin(k) * r)))
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3
      const b = a + Math.PI / 3
      quad(pt(a, p, r0), pt(b, p, r0), pt(b, q, r1), pt(a, q, r1),
        mix([53, 37, 48], [129, 80, 51], sat(Math.cos(a) * .67 + .21)))
    }
  }

  function plant (trees) {
    triangles = []
    trees.forEach((tree, i) => {
      const [x, y, z] = mul(tree.foot, .001)
      const bend = x + Math.sin(i * 71) * .33
      bough([x, y - .65, z], [bend, y + 2.94, z - .13], .36, .18)
      const join = [bend, y + 2.74, z - .13]
      bough(join, [bend, y + 3.8, z], .17, .14)
      tree.parts.forEach((p, k) => {
        const end = mul(add(p[2][6], p[2][7]), .0005)
        const origin = k === 0 ? join : mix(join, [bend, y + 3.75, z], k / 5)
        const split = add(mix(origin, end, .55), [.13 * (k - 2), -.48, -.17])
        bough(origin, split, .145, .092)
        bough(split, end, .092, .04)
      })
    })
    timber.upload(triangles)
  }

  function draw (state, only) {
    gl.uniform1f(distance, state.d / 1000)
    gl.uniform1i(mask, +only)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (!only) {
      gl.uniform1i(sky, 1)
      gl.bindVertexArray(null)
      gl.disable(gl.DEPTH_TEST)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.enable(gl.DEPTH_TEST)
      gl.uniform1i(sky, 0)
      valley.draw()
      timber.draw()
    }
    triangles = []
    state.trees.forEach((tree, i) => {
      const [dark, mid, light] = palettes[pigment[i]]
      const faces = tree.high ? g.fine : g.coarse
      tree.parts.forEach((points, k) => {
        for (const [a, b, c] of faces) {
          const p = points[a]
          const q = points[b]
          const r = points[c]
          const n = unit(cross(sub(q, p), sub(r, p)))
          const v = sat(.39 - n[0] * .22 + .53 * n[1] + .04 * n[2] + (k === 0 ? .055 : 0))
          const paint = v < .47 ? mix(dark, mid, v / .47) : mix(mid, light, (v - .47) / .53)
          triangle(p, q, r, paint, 4)
        }
      })
    })
    foliage.upload(triangles, true)
    foliage.draw()
  }

  backdrop()
  slopes()
  track()
  pasture()
  valley.upload(triangles)
  return { plant, draw }

  // Preserve the ride and silhouette test on a browser without WebGL 2.
  function preview () {
    const ctx = canvas.getContext('2d')
    const k = canvas.width / g.width
    ctx.scale(k, k)
    const sky = ctx.createLinearGradient(0, 0, 0, g.horizon)
    sky.addColorStop(0, '#507990')
    sky.addColorStop(.58, '#ffcb8f')
    sky.addColorStop(1, '#ffe49b')
    let foot
    function draw (state, only) {
      ctx.fillStyle = only ? '#15212a' : sky
      ctx.fillRect(0, 0, g.width, g.height)
      if (!only) {
        ctx.fillStyle = '#fffad6'
        ctx.beginPath()
        ctx.arc(171, 71, 11, 0, 2 * Math.PI)
        ctx.fill()
        for (let j = 0; j < 3; j++) {
          ctx.fillStyle = ['#b39093', '#706f82', '#475966'][j]
          ctx.beginPath()
          ctx.moveTo(0, g.horizon)
          for (let x = 0; x <= g.width; x += 4) {
            ctx.lineTo(x, 57 + 17 * j + (1 - Math.abs(x - 190) / 190) * 27 +
              6 * Math.sin(x / 19 + 2 * j) + 3 * Math.sin(x / 3 + j))
          }
          ctx.lineTo(g.width, g.horizon)
          ctx.fill()
        }
        ctx.fillStyle = '#b57a39'
        ctx.fillRect(0, g.horizon, g.width, g.height)
        ctx.fillStyle = '#4b4141'
        ctx.beginPath()
        ctx.moveTo(192, 128)
        ctx.lineTo(132, 216)
        ctx.lineTo(252, 216)
        ctx.fill()
        ctx.fillStyle = '#231b25'
        for (let i = -70; i < 135; i += .7) {
          const z = i + state.d / 1000
          if (z <= 8) continue
          const scale = g.focus / z
          ctx.fillRect(g.width / 2 - 1.22 * scale, g.horizon + 2.665 * scale, 2.44 * scale,
            Math.max(.4, .6 * scale / z))
        }
        ctx.strokeStyle = '#e4c69a'
        ctx.beginPath()
        for (const x of [167, 217]) {
          ctx.moveTo(g.width / 2, g.horizon)
          ctx.lineTo(x, g.height)
        }
        ctx.stroke()
        ctx.fillStyle = '#562e26'
        for (const [x, y, z] of foot) {
          const scale = g.focus / (state.d + z)
          ctx.fillRect(g.width / 2 + (x - 195) * scale, g.horizon - (y + 7200 - g.eye) * scale,
            390 * scale, 7200 * scale)
        }
      }
      for (let i = state.trees.length - 1; i >= 0; i--) {
        const tree = state.trees[i]
        ctx.fillStyle = only ? '#fde8ab' : 'rgb(' + palettes[pigment[i]][1].join(',') + ')'
        ctx.beginPath()
        for (const part of tree.parts) {
          const points = part.map(([x, y, z]) => [g.width / 2 + x * g.focus / (z + state.d / 1000),
            g.horizon - (y - g.eye / 1000) * g.focus / (z + state.d / 1000)])
          for (const [a, b, c] of tree.high ? g.fine : g.coarse) {
            const [p, q, r] = [points[a], points[b], points[c]]
            if ((q[0] - p[0]) * (r[1] - p[1]) <= (q[1] - p[1]) * (r[0] - p[0])) continue
            ctx.moveTo(...p)
            ctx.lineTo(...q)
            ctx.lineTo(...r)
            ctx.closePath()
          }
        }
        ctx.fill()
      }
    }
    return { simple: true, plant (trees) { foot = trees.map(t => t.foot) }, draw }
  }
}
