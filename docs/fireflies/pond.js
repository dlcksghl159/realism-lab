// Original meshes and materials, MIT. All distances in metres, Y up.
function makePond(canvas) {
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, depth: true, preserveDrawingBuffer: true})
  if (!gl) throw new Error('WebGL 2 is unavailable')
  const hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
  const {sin, cos, PI, pow, hypot} = Math
  const tau = 2 * PI
  const {halfWidth: W, halfLength: L, halfStone: B, top: H} = pond

  // One static triangle buffer. Per-light quads use an extra pair of camera-space offsets.
  const vertices = []
  const count = () => vertices.length / 8
  function vertex(p, color, u = 0, v = 0) {
    vertices.push(...p, ...color, u, v)
  }
  function mesh(build) {
    const start = count()
    build()
    return [start, count() - start]
  }
  const rgb = hex => [16, 8, 0].map(bit => pow(((hex >> bit) & 255) / 255, 2.2))
  const tint = (c, k) => c.map(x => x * k)
  const add = (p, v) => p.map((x, i) => x + v[i])
  const mix = (p, q, k) => p.map((x, i) => x + (q[i] - x) * k)
  const at = (p, r, a, y = 0) => [p[0] + r * cos(a), p[1] + y, p[2] + r * sin(a)]
  function tri(a, b, c, ca, cb = ca, cc = ca) {
    vertex(a, ca)
    vertex(b, cb)
    vertex(c, cc)
  }
  function quad(a, b, c, d, ca, cb = ca, cc = ca, cd = ca) {
    tri(a, b, c, ca, cb, cc)
    tri(c, d, a, cc, cd, ca)
  }
  function plane(w, l, y) {
    quad([-w, y, -l], [-w, y, l], [w, y, l], [w, y, -l], [0, 0, 0])
  }
  let seed = 777
  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function ring(p, r, thickness, color, n = 32) {
    for (let i = 0; i < n; ++i) {
      const a = i / n * tau, b = (i + 1) / n * tau
      quad(at(p, r, a), at(p, r, b), at(p, r + thickness, b), at(p, r + thickness, a), color)
    }
  }
  // A pad has a cleft, a raised rim and fine radial ribs.
  function pad(x, z, r, y, shade) {
    const p = [x, y, z], angle = rnd() * tau
    const edge = a => at(p, r * (1 + 0.065 * sin(3 * a)), a, r * (0.07 + 0.065 * cos(a + 0.7)))
    const base = mix(rgb(0x103337), rgb(0x399978), shade)
    if (r > 0.29 && rnd() > 0.45) ring([x, -0.789, z], 1.42 * r, 0.009, rgb(0x3e718a))
    for (let i = 0; i < 26; ++i) {
      const a = angle + 6 * i / 26, b = a + 6 / 26
      const l = edge(a), m = edge(b), k = 0.98 + 0.32 * cos(a + 1)
      tri(p, l, m, tint(base, 0.36), tint(base, k), tint(base, k + 0.1))
      const rim = mix(tint(base, k), rgb(0x8cc3a3), (k - 0.55) * 0.62)
      quad(l, m, mix(m, p, 0.045), mix(l, p, 0.045), rim)
      const low = [0, -0.094, 0]
      quad(l, m, add(mix(m,p,.35), low), add(mix(l,p,.35), low), tint(base, .29), tint(base,.29), tint(base,.05), tint(base,.05))
      if (i % 3 === 0) {
        tri(add(p, [0, 0.003, 0]), add(mix(p, l, 0.88), [0, 0.003, 0]),
          add(mix(p, mix(l, m, 0.11), 0.87), [0, 0.003, 0]), tint(base, 1.45))
      }
    }
  }
  // Folded petals in three whorls, with an uneven silhouette.
  function lotus(x, z, r, ivory) {
    const root = [x, -0.672, z], angle = rnd() * tau
    const mid = rgb(ivory ? 0xd6906e : 0xe15365)
    const rim = tint(rgb(ivory ? 0xffeda2 : 0xffcfb0), 1.42)
    const rose = rgb(0x781e53)
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 8 - j; ++i) {
        const a = i / (8 - j) * tau + angle + 0.45 * j
        const ctr = at(root, (0.63 - j * 0.19) * r, a, (0.08 + j * 0.21) * r)
        const tip = at(root, (1 - j * 0.3) * r, a, (0.35 + j * 0.28 + 0.19 * rnd()) * r)
        const low = at(root, 0.12 * r, a, -0.1 * r)
        for (const side of [-1, 1]) {
          const lip = at(ctr, (0.25 - j * 0.04) * r, a + side * PI / 2, r * 0.14)
          const cream = tint(rim, 0.56 + 0.44 * rnd())
          tri(low, ctr, lip, rose, mid, cream)
          tri(ctr, lip, tip, mid, cream, rim)
          const highlight = tint(rim, 1.34)
          tri(lip, tip, mix(lip, ctr, 0.11), highlight)
        }
      }
    }
  }

  function reeds(x, z, size) {
    for (let i = 0; i < 26; ++i) {
      const a = tau * rnd(), d = (0.45 + rnd() * 0.72) * size
      const p = at([x, -0.8, z], rnd() * size * 0.48, a)
      const t = at(p, d * (0.28 + 0.51 * rnd()), a, d * (0.46 + 0.72 * rnd()))
      const m = at(mix(p, t, 0.46), -d * 0.13, a, d * 0.22)
      const c = mix(rgb(0x0a2435), rgb(0x287465), rnd())
      for (const sign of [-1, 1]) {
        const q = at(m, 0.055 * d, a + sign * PI / 2, -0.024 * d)
        tri(p, m, q, tint(c, 0.12), tint(c, sign > 0 ? 1.3 : 0.8), c)
        tri(m, q, t, tint(c, sign > 0 ? 1.3 : 0.8), c, mix(c, rgb(0x81ab78), rnd() * 0.55))
      }
    }
  }
  function drum(p, r0, r1, h, color, n = 8) {
    for (let i = 0; i < n; ++i) {
      const a = tau * (i - 0.5) / n, b = a + tau / n
      const s = 0.7 + 0.43 * cos(a + 1.25)
      quad(at(p, r0, a), at(p, r0, b), at(p, r1, b, h), at(p, r1, a, h),
        tint(color, s * 0.65), tint(color, s * 0.65), tint(color, s), tint(color, s))
      tri(at(p, r1, b, h), add(p, [0, h, 0]), at(p, r1, a, h), tint(color, 1.52))
    }
  }
  const brass = rgb(0xd2954b), slate = rgb(0x365461), wood = rgb(0x3c3037)
  function bollard(x, z) {
    drum([x, -0.8, z], 0.21, 0.16, 1.01, slate)
    ring([x, -0.794, z], 0.27, 0.013, rgb(0x487180), 27)
    ring([x, -0.791, z], 0.32, 0.006, rgb(0x2a5d67), 29)
    drum([x, 0.2, z], 0.177, 0.17, 0.065, brass)
    drum([x, 0.26, z], 0.152, 0.14, 0.16, wood)
    drum([x, 0.41, z], 0.186, 0.16, 0.055, brass)
    drum([x, 0.46, z], 0.15, 0.066, 0.12, slate)
    drum([x, 0.57, z], 0.046, 0.009, 0.067, brass)
  }
  function edging(x, y, width, depth, top, face) {
    const a = [x - width, y, -L], b = [x + width, y, -L], c = [x + width, y, L], d = [x - width, y, L]
    quad(a, b, c, d, top)
    for (const [e, f] of [[a, b], [b, c], [c, d], [d, a]]) {
      quad(e, f, add(f, [0, -depth, 0]), add(e, [0, -depth, 0]), face, face, tint(face, 0.22), tint(face, 0.22))
    }
  }
  // A dorsal view of four fish, stylized as relief on the water. A curving spine drives the fins.
  function koi(x, z, angle, size, pale) {
    const ink = rgb(0x112840)
    const red = rgb(pale ? 0xcc4c2d : 0xe87939)
    const cream = rgb(pale ? 0xecc89e : 0xf8b361)
    const shadow = rgb(0x20516c)
    const pt = (s, v, y = 0) => at(at([x, -0.772 + y, z], s * size, angle),
      (0.094 * sin(4.6 * s) + v) * size, angle + PI/2)
    for (const sign of [-1, 1]) {
      const fin = tint(cream, 0.53)
      tri(pt(-0.34, 0), pt(-0.45, sign*0.22), pt(-0.10, 0), red, fin, shadow)
      tri(pt(0.31, 0), pt(0.13, sign*0.23), pt(-0.10, 0), red, fin, shadow)
      tri(pt(-0.46, 0), pt(-0.78, sign*0.15), pt(-0.69, 0), red, fin, shadow)
      const wide = [0.018, 0.045, 0.07, 0.091, 0.125, 0.128, 0.122, 0.115, 0.088, 0.045, 0.0]
      for (let i = 0; i < 10; i++) {
        const l = i/10-0.5, r = l+0.1
        const c = i === 2 || i === 8 || (i === 5 && sign > 0) ? red : i === 4 ? ink : cream
        quad(pt(l, 0, 0.035), pt(l, wide[i]*sign, 0.004), pt(r, wide[i+1]*sign, 0.004), pt(r, 0, 0.035),
          c, mix(c, shadow, 0.78), mix(c, shadow, 0.74), tint(c, 1.21))
      }
    }
  }
  const water = mesh(() => plane(64, 64, -0.8))
  const garden = mesh(() => {
    koi(2.91, -0.64, .9, 1.26, true)
    koi(3.69, -.31, .64, 0.78, false)
    koi(-2.91, .64, 4.04, 1.26, true)
    koi(-3.69, .31, 3.78, 0.78, false)
    for (const side of [-1, 1]) {
      edging(side * (W + 0.082), -0.008, 0.083, 0.28, slate, wood)
      edging(side * (W + 0.057), 0.003, 0.014, 0.012, brass, wood)
      edging(side * (W + 0.167), -0.098, 0.009, 0.025, brass, brass)
      for (let z = -6; z <= 6; z += 3) bollard(side * (W + 0.126), z)
      for (let i = 0; i < 25; i++) {
        const x = side * (3.03 + 6.6 * rnd()), z = i * 0.83 - 10
        const n = 4 + 7 * rnd()
        for (let j = 0; j < n; ++j) {
          const q = at([x, 0, z], 1.13 * rnd(), rnd() * tau)
          pad(q[0], q[2], 0.09 + 0.34 * rnd(), -0.777 + 0.05 * rnd(), rnd())
        }
        if (i % 3 === 1) lotus(x, z, 0.17 + 0.26 * rnd(), i % 2)
        if (i % 3 === 0) reeds(x, z, 0.6 + rnd())
      }
      for (let j = 0; j < 38; ++j) {
        const x = (rnd() - 0.5) * 6, z = side * (7.8 + 4.6 * rnd())
        pad(x, z, 0.15 + rnd() * 0.48, -0.775 + 0.026 * rnd(), rnd())
        if (j % 9 === 0) reeds(x, z, 1.3)
      }
    }
    for (const [x, z, r, ivory] of [[3.15, 1.68, 0.39, 0], [3.65, 1.45, 0.21, 0], [-3.21, -1.17, 0.35, 0],
      [-3.65, -0.56, 0.2, 0], [3.65, -1.62, 0.3, 1], [-3.24, 2.86, 0.24, 1]]) {
      pad(x, z, 1.28 * r, -0.711, 0.57)
      lotus(x, z, r, ivory)
    }
  })
  const petals = mesh(() => {
    for (let i = 0; i < 155; i++) {
      const x = (2.1+rnd()*4) * (rnd() > 0.5 ? -1 : 1), z = rnd()*15-7.5
      const p = [x,-.784,z], a = rnd()*tau, r = .024+.044*rnd()
      const tip = at(p,r,a,.017), root = at(p,-r,a)
      const hue = mix(rgb(0xbe4967), rgb(0xffd8a0), rnd())
      const low = tint(hue, 0.21)
      tri(root, at(p,r*.35,a-PI/2),tip,low,hue,hue)
      tri(root, at(p,r*.44,a+PI/2),tip,low,low,hue)
    }
  })
  const stone = mesh(() => {
    const a = [-B, 0, -B], b = [B, 0, -B], c = [B, 0, B], d = [-B, 0, B]
    const above = p => add(p, [0, H, 0])
    for (const [e, f, n] of [[a, b, [0, 0, -1]], [b, c, [1, 0, 0]], [c, d, [0, 0, 1]], [d, a, [-1, 0, 0]]]) {
      quad(e, f, above(f), above(e), n)
    }
    quad(above(a), above(b), above(c), above(d), [0, 1, 0])
  })
  const glass = mesh(() => plane(W, L, 0))
  const swarms = pond.lights.map((lights, i) => mesh(() => {
    for (const [x, y, z, radius] of lights) {
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
        vertex([x, y, z], [radius, y, i], u, v)
      }
    }
  }))

  const vert = `#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 data;
    layout(location=2) in vec2 tex;
    uniform vec3 eye, right, up, dir;
    uniform float ratio, focal, post, lower;
    uniform vec2 size;
    uniform int kind;
    out vec3 p, info;
    flat out vec3 disk;
    flat out vec2 cut;
    void main(){
      info = data;
      p = position;
      if (kind == 2) p.x += post;
      if (kind == 4) p.y -= lower;
      vec3 v = p-eye;
      float depth = dot(v,dir);
      gl_Position = vec4(dot(v,right)*focal/ratio, dot(v,up)*focal, 1.002002*depth-0.2002002, depth);
      // Reconstruct the profile from the pixel center, independent of snapped quad edges.
      if (kind == 4) {
        disk = vec3((gl_Position.xy/depth+1.)*0.5*size, data.x*size.y*focal/(2.*depth));
        cut = vec2(p.y,data.x*up.y);
        gl_Position.xy += tex*(disk.z+0.125)*2.*depth/size;
      }
    }`
  const frag = `#version 300 es
    precision highp float;
    precision highp int;
    in vec3 p, info;
    flat in vec3 disk;
    flat in vec2 cut;
    out vec4 outColor;
    uniform int kind, side;
    uniform bool perCenter, measure, amber;
    uniform float post, lower, opacity, w, b, top;
    uniform vec3 eye, right;
    const float pi = 3.14159265;
    const vec3 copper = vec3(0.72, 0.37, 0.113);
    float hash(vec2 q) {
      vec3 t = fract(q.xyx * vec3(.1031,.1030,.0973));
      t += dot(t, t.yzx+33.33);
      return fract((t.x+t.y)*t.z);
    }
    float noise(vec2 q) {
      vec2 i = floor(q), v = fract(q);
      v = v*v*(3.-2.*v);
      return mix(mix(hash(i),hash(i+vec2(1,0)),v.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),v.x),v.y);
    }
    float line(float v, float r) {
      float s = max(0.0001,0.62*fwidth(v));
      return 1.-smoothstep(r-s,r+s,abs(v));
    }
    float repeatAt(float x, float period) {
      return abs(fract(x/period+0.5)-0.5)*period;
    }
    float circle(vec2 q, float r, float thickness) {
      return line(length(q)-r, thickness);
    }
    float petals(vec2 p, float scale) {
      vec2 q = p/scale;
      float t = atan(q.y,q.x);
      float r = length(q);
      float flower = line(r-0.42-0.24*cos(6.*t),0.023);
      return max(flower,circle(q,0.8,0.018));
    }
    vec3 pool() {
      vec2 q = p.xz;
      vec2 xy = vec2(dot(q, right.xz), dot(q,vec2(-right.z,right.x)));
      float n = noise(q*0.55)+0.44*noise(q*1.74);
      float ripple = noise(xy*vec2(1.6,17.) + n*5.);
      float glint = noise(xy*vec2(2.1,44.) + n*13.);
      float shine = pow(smoothstep(0.32,0.94,ripple)*glint,2.);
      float streak = exp(-0.68*pow(abs(xy.x+2.75+n-0.7),2.));
      float bank = smoothstep(1.9,3.3,abs(q.x));
      vec3 base = mix(vec3(.002,.004,.013),vec3(.017,.046,.114),n*.72);
      base += vec3(.013,.116,.219)*(.19+.81*ripple)*(.11+.93*streak);
      base += shine*vec3(.18,.34,.42)*(.29+1.25*streak);
      base += smoothstep(.65,.74,ripple*glint)*vec3(.35,.74,.62)*(.18+.92*streak);
      // Reflect the coping and the rows of short piles in the pond.
      vec3 ray = (p-eye)/(eye.y-p.y);
      vec2 crossAt = q + ray.xz*(.64+.12*ripple);
      float beam = abs(crossAt.x) - w;
      float frame = smoothstep(-.05,.05,beam)*(1.-smoothstep(.12,.21,beam));
      vec2 pile = vec2(abs(q.x)-w-.13,repeatAt(q.y,3.));
      vec2 axis = ray.xz * vec2(sign(q.x),sign(fract(q.y/3.+.5)-.5));
      float t = clamp(-dot(pile,axis)/dot(axis,axis),0.,1.36);
      float stem = 1.-smoothstep(.11,.24,length(pile+axis*t)+.11*(glint-.5));
      float zone = step(abs(q.y),7.4);
      base *= 1.-zone*(.29*frame+.38*stem);
      base += copper*.14*stem*line(t-.98,.055)*zone;
      return base * (0.28+0.72*bank);
    }
    vec3 basalt() {
      vec3 u = p-vec3(post,0,0);
      float x = info.z != 0. ? u.x : u.z;
      vec2 plane = info.y > .5 ? u.xz : vec2(x,u.y);
      float mineral = noise(plane*7.)*0.43 + noise(plane*29.)*0.37 + noise(plane*97.)*0.2;
      float edge = b-abs(x);
      float g = min(u.y,top-u.y);
      float light = 0.76+dot(info,vec3(-0.33,0.94,0.48));
      vec3 rock = mix(vec3(.005,.011,.024),vec3(.065,.108,.135), mineral*min(1.,0.4+u.y*0.41));
      float trim, stamp;
      if (info.y>.5) {
        edge = b-max(abs(u.x),abs(u.z));
        trim = line(edge-.032,.014);
        stamp = petals(plane,0.27);
      } else {
        float rim = line(min(edge,g)-0.014,.012);
        rock *= 1.+0.62*rim;
        float band = line(g-.1,.035)+line(g-.17,.006);
        float frame = line(min(edge,g-.19)-.043,.004);
        trim = max(band,0.3*frame);
        vec2 q = vec2(x,u.y-1.39);
        float hoop = circle(q,.181,.007);
        float moon = 1.-smoothstep(.109,.118,length(q));
        moon *= smoothstep(.104,.111,length(q-vec2(.057,.043)));
        float trace = line(x,.005)*step(.54,u.y)*step(u.y,1.21);
        float jewel = line(abs(x)+abs(u.y-.471),.059);
        stamp = max(max(hoop,moon),max(trace,jewel));
        rock *= 0.47 + 0.53*smoothstep(.0,.72,u.y);
      }
      vec3 foil = copper*(0.61+0.73*mineral);
      return mix(rock,foil,clamp(max(trim,stamp),0.,1.))*light;
    }
    vec3 walkway() {
      vec2 q = p.xz;
      float e = w-abs(q.x);
      float panel = repeatAt(q.y,1.5);
      float grain = noise(q*0.81) + noise(q*4.9)*0.24 + noise(q*17.)*0.05;
      float fade = smoothstep(.1,.9,e);
      vec3 face = mix(vec3(.004,.139,.162),vec3(.002,.017,.052),fade);
      if (amber) face = mix(vec3(.34,.127,.027),vec3(.083,.034,.031),fade);
      face *= .57+.62*grain;
      float seam = line(panel,.015);
      float bevel = line(panel-.028,.008);
      vec3 cool = amber ? vec3(.8,.33,.076) : vec3(.073,.49,.46);
      face = mix(face,vec3(.004,.014,.029),seam*.90);
      face += cool*(.16*bevel + .49*line(e-.02,.018));
      // Etch a thin current into each verge, leaving a quiet middle for the swarms.
      float twist = sin(q.y*4.18879);
      float swirls = line(e-.235-.089*twist,.006)+line(e-.235+.089*twist,.005);
      float braid = line(e-.12,.008)+line(e-.37,.005)+line(e-.39,.003);
      float inlay = max(0.31*braid,0.38*swirls);
      vec2 rivet = vec2(e-.235,panel);
      inlay = max(inlay,max(circle(rivet,.068,.007),line(length(rivet),.035))*.97);
      vec2 bud = vec2(e-.235, panel-.75);
      inlay = max(inlay,petals(bud,.084)*.84);
      float stipple = noise(q*vec2(36.,7.)+grain);
      face = mix(face,copper*(.45+.68*stipple),min(1.,inlay));
      for (int j=0; j<4; j++) {
        float r = length(vec2(q.x-.23,q.y-5.85));
        face += cool*.16*line(r-1.15-float(j)*.064,.006);
      }
      vec2 m = q-vec2(post,0.);
      vec2 shade = m - vec2(.4,-.84)*clamp(dot(m,vec2(.4,-.84)),0.,1.);
      float edge = max(abs(m.x),abs(m.y)) - b;
      float shadow = (1.-.58*exp(-dot(shade,shade)*6.))*(1.-.89*exp(-max(0.,edge)*13.));
      float link = petals(m,.842)+circle(m,.74,.006);
      float gleam = noise(q*vec2(2.,1.) - grain*.2);
      face += cool*(link*.12+.04*smoothstep(.78,1.,gleam));
      // Project the stone into the sheet. The path stays dark where the foot touches.
      vec2 slope = (p.xz-eye.xz)/eye.y;
      slope = mix(slope,vec2(1e-5),lessThan(abs(slope),vec2(1e-5)));
      vec2 a = (-b-m)/slope, d = (b-m)/slope;
      float lo = max(min(a,d).x,min(a,d).y);
      float hi = min(max(a,d).x,max(a,d).y);
      float mirror = smoothstep(-.035,.035,hi-lo)*smoothstep(0.,.11,lo)*(1.-smoothstep(0.,2.2,lo));
      face = mix(face,vec3(.005,.011,.024) + copper*.11*line(lo-.09,.012),mirror*.56);
      face *= smoothstep(-.02,.011,edge);
      float v = 1.-smoothstep(.12,.61,length(vec2(e+.105,repeatAt(q.y,3.))));
      return face*shadow*(1.-.57*v);
    }
    void main(){
      if (kind == 4) {
        vec2 uv = (gl_FragCoord.xy-disk.xy)/disk.z;
        float r2 = dot(uv,uv);
        if (r2 >= 1.) discard;
        float y = cut.x + (perCenter ? 0. : uv.y*cut.y);
        if ((side < 0 && y >= 0.) || (side > 0 && y < 0.)) discard;
        if (measure) {
          outColor = vec4((info.z < 0.5 ? vec3(8,0,0) : vec3(0,8,0))/255.,0.);
          return;
        }
        vec3 core = vec3(1.,.72,.06)*2.3*exp(-45.*r2);
        core.gb += vec2(.9,1.32)*exp(-170.*r2);
        vec3 halo = vec3(1.,.31,.019)*.32*pow(1.-r2,3.);
        outColor = vec4(core+halo,0.);
      } else if (measure) {
        outColor = vec4(0,0,0,kind == 3 ? opacity : 1.);
      } else if (kind == 3) {
        outColor = vec4(walkway(),opacity);
      } else if (kind == 2) {
        outColor = vec4(basalt(),1.);
      } else {
        vec3 c = kind == 0 ? pool() : info;
        if (kind == 1) {
          float side = smoothstep(.03,.8,abs(p.x)-2.34);
          c *= mix(.21+.79*side,1.,smoothstep(-.75,-.02,p.y));
          c *= mix(.54+.32*noise(p.xz*1.7),1.,smoothstep(-.76,-.41,p.y));
          if (p.y<-.738) c = mix(c,vec3(.019,.052,.112),.14);
          c *= .63+.36*noise(p.xz*.83);
        }
        float haze = smoothstep(12.,26.,length(p-eye))*.43;
        outColor = vec4(mix(c,vec3(.044,.092,.174),haze),1.);
      }
    }`
  const screenVert = `#version 300 es
    out vec2 q;
    void main() {
      q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(q*2.-1.,0.,1.);
    }`
  const screenFrag = `#version 300 es
    precision highp float;
    in vec2 q;
    out vec4 color;
    uniform sampler2D surface;
    void main() {
      vec3 c = texture(surface,q).rgb;
      float falloff = 1.04-.88*dot(q-.5,q-.5);
      c = 1.-exp(-c*falloff*1.16);
      c = mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
      float grain = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      color = vec4(c+(.5-grain)*.013,1.);
    }`

  function program(a, b) {
    const p = gl.createProgram()
    for (const [src, type] of [[a, gl.VERTEX_SHADER], [b, gl.FRAGMENT_SHADER]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
      gl.attachShader(p, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    return p
  }
  const scene = program(vert, frag), finish = program(screenVert, screenFrag)
  const names = 'eye right up dir post focal ratio lower kind side perCenter measure amber w top b opacity size'.split(' ')
  const u = Object.fromEntries(names.map(name => [name, gl.getUniformLocation(scene, name)]))
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW)
  for (const [i, size, offset] of [[0, 3, 0], [1, 3, 12], [2, 2, 24]]) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, 32, offset)
  }
  vertices.length = 0

  const frame = gl.createFramebuffer(), texture = gl.createTexture(), depth = gl.createRenderbuffer()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  let sizes = ''
  function target(w, h, floating) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    if (sizes === [w, h, floating].join()) return
    gl.texImage2D(gl.TEXTURE_2D, 0, floating ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA,
      floating ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null)
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Render target unavailable')
    sizes = [w, h, floating].join()
  }
  function send(batch, kind) {
    gl.uniform1i(u.kind, kind)
    gl.drawArrays(gl.TRIANGLES, ...batch)
  }
  function draw({angle = 30, post = 0, mode = 'range', drop = 0, amber = false, measure = false, scale = 1} = {}) {
    const width = measure ? 320 : canvas.width * scale
    const height = measure ? 180 : canvas.height * scale
    target(width, height, hdr && !measure)
    gl.viewport(0, 0, width, height)
    gl.disable(gl.DITHER)
    gl.disable(gl.BLEND)
    gl.enable(gl.DEPTH_TEST)
    gl.depthMask(true)
    gl.depthFunc(gl.LESS)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const a = angle * PI / 180, s = sin(a), c = cos(a)
    const eye = [pond.orbit * s, pond.eye, pond.orbit * c]
    const pitch = Math.atan2(pond.eye - pond.aim, pond.orbit)
    const h = cos(pitch), v = sin(pitch)
    gl.useProgram(scene)
    gl.uniform3fv(u.eye, eye)
    gl.uniform3f(u.right, c, 0, -s)
    gl.uniform3f(u.up, -s * v, h, -c * v)
    gl.uniform3f(u.dir, -s * h, -v, -c * h)
    gl.uniform1f(u.focal, 1 / Math.tan(pond.fov * PI / 360))
    gl.uniform1f(u.ratio, width / height)
    gl.uniform2f(u.size, width, height)
    gl.uniform1f(u.post, post)
    gl.uniform1f(u.lower, drop)
    gl.uniform1f(u.opacity, pond.opacity)
    gl.uniform1f(u.w, W)
    gl.uniform1f(u.b, B)
    gl.uniform1f(u.top, H)
    gl.uniform1i(u.measure, +measure)
    gl.uniform1i(u.amber, +amber)
    gl.uniform1i(u.perCenter, +(mode === 'center'))
    if (!measure) {
      send(water, 0)
      send(garden, 1)
      send(petals, 1)
    }
    send(stone, 2)
    gl.enable(gl.BLEND)
    gl.depthMask(false)

    function drawGlass() {
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.depthMask(mode === 'write')
      send(glass, 3)
      gl.depthMask(false)
    }
    function lights(side, index) {
      gl.uniform1i(u.side, side)
      gl.blendFunc(gl.ONE, gl.ONE)
      if (mode === 'overlay') gl.disable(gl.DEPTH_TEST)
      if (index === undefined) {
        for (const swarm of swarms) send(swarm, 4)
      } else send(swarms[index], 4)
      gl.enable(gl.DEPTH_TEST)
    }
    if (mode === 'range') {
      const order = pond.pivots.map(([x, y, z], i) =>
        [hypot(eye[0]-x, eye[1]-y+drop, eye[2]-z), i])
      order.push([hypot(...eye), -1])
      order.sort((a, b) => b[0] - a[0])
      for (const [, part] of order) {
        if (part < 0) drawGlass()
        else lights(0, part)
      }
    } else if (mode === 'clip' || mode === 'center') {
      lights(-1)
      drawGlass()
      lights(1)
    } else {
      drawGlass()
      lights(0)
    }
    gl.disable(gl.BLEND)
    gl.disable(gl.DEPTH_TEST)
    if (measure) {
      const bytes = new Uint8Array(width * height * 4)
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
      return bytes
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(finish)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  return {draw, hdr, gl}
}
