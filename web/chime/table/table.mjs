// A lacquer table for the two-edges exercise. The owner supplies every timestamp.
// Distances below use a 960 × 540 design space. Durations and offsets are seconds.
const chimeTable = (() => {
  const W = 960, H = 540, radius = 40, speed = 320, lead = radius / speed
  const model = Object.freeze({
    width: W, height: H, radius, speed, lead, maxOffset: .25,
    center: H/2, centers: Object.freeze([154,386])
  })
  const clamp = (v,a,b) => Math.min(b,Math.max(a,v))
  const saturate = v => clamp(v,0,1)
  const ease = v => {
    v = saturate(v)
    return v*v*(3-2*v)
  }
  const tau = 2*Math.PI

  function sample({
    time = 0, duration = 1.6, width = W, height = H, treatment = 'glaze',
    ground = treatment==='glaze', texture = treatment==='glaze',
    reflection = treatment==='glaze', lanes = [{},{}]
  } = {}) {
    if (![1.6,2].includes(duration) || !Number.isFinite(time)) throw new RangeError('Choose a 1.6 or 2 second clip and a finite time')
    if (![width,height].every(n => Number.isSafeInteger(n) && n>0)) throw new RangeError('Use positive pixel dimensions')
    if (!['glaze','flat'].includes(treatment)) throw new RangeError('Choose glaze or flat')
    if (typeof ground!=='boolean' || typeof texture!=='boolean') throw new RangeError('Use boolean ground and texture switches')
    if (typeof reflection==='boolean') reflection = +reflection
    if (!Number.isFinite(reflection) || reflection<0 || reflection>1) throw new RangeError('Use reflection from zero to one')
    if (!Array.isArray(lanes) || ![1,2].includes(lanes.length)) throw new RangeError('Provide one or two lanes')
    const scale = Math.min(width/W,height/H)
    const x0 = (width-W*scale)/2, y0 = (height-H*scale)/2
    time = clamp(time,0,duration)
    const rows = []
    for (const entry of lanes) {
      if (!entry || typeof entry!=='object' || Array.isArray(entry)) throw new RangeError('Provide a lane description')
      const {outcome = 'pass', marked = false, offset = 0} = entry
      if (outcome!=='return' && outcome!=='pass') throw new RangeError('Choose pass or return')
      if (typeof marked!=='boolean') throw new RangeError('Use a boolean mark switch')
      if (!Number.isFinite(offset) || Math.abs(offset)>model.maxOffset) throw new RangeError('Use offsets within a quarter second')
      const y = lanes.length===1 ? model.center : model.centers[rows.length]
      const overlap = duration/2 + offset, contact = overlap-lead, separation = overlap+lead
      const d = time===contact || time===separation ? radius : speed*Math.abs(time-overlap)
      const left = W/2-d, right = W/2+d
      const switched = outcome==='pass' && time>overlap
      const point = x => ({x,y,u:x0+scale*x,v:y0+scale*y})
      // The two geometric slots depend only on |time - overlap|. Reversing
      // identity at coincidence must not reveal an unmarked outcome.
      rows.push({offset,outcome,marked,y,radius,speed,contact,overlap,separation,left,right,
        gap:2*(d-radius), a:point(switched ? right : left), b:point(switched ? left : right)})
    }
    return {time,duration,width,height,scale,x0,y0,treatment,ground,texture,reflection,lanes:rows}
  }

  // The table is painted once per size, lane count and surface treatment.
  function tools(ctx) {
    function stops(g,inks) {
      for (let i=0; i<inks.length; i++) {
        const ink = inks[i]
        if (typeof ink==='string') g.addColorStop(i/(inks.length-1),ink)
        else g.addColorStop(...ink)
      }
      return g
    }
    const line = (x,y,u,v,...inks) => stops(ctx.createLinearGradient(x,y,u,v),inks)
    const light = (x,y,r,...inks) => stops(ctx.createRadialGradient(x,y,0,x,y,r),inks)
    function shape(path,fill,edge,weight=1) {
      const p = typeof path==='string' ? new Path2D(path) : path
      if (fill) {
        ctx.fillStyle = fill
        ctx.fill(p)
      }
      if (edge) {
        ctx.strokeStyle = edge
        ctx.lineWidth = weight
        ctx.stroke(p)
      }
      return p
    }
    function oval(x,y,rx,ry,ink,edge,w) {
      const p = new Path2D()
      p.ellipse(x,y,rx,ry,0,0,tau)
      return shape(p,ink,edge,w)
    }
    const box = (x,y,w,h,ink) => {
      ctx.fillStyle = ink
      ctx.fillRect(x,y,w,h)
    }
    const thread = (d,ink,w) => shape(d,null,ink,w)
    function place(x,y,angle,sx,sy,paint) {
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(angle)
      ctx.scale(sx,sy)
      paint()
      ctx.restore()
    }
    ctx.lineJoin = ctx.lineCap = 'round'
    return {ctx,line,light,shape,oval,box,thread,place}
  }

  function dice(seed) {
    return () => {
      seed = Math.imul(seed,1664525)+1013904223|0
      return (seed>>>0)/4294967296
    }
  }

  function brass(p) {
    return p.line(0,0,W,H,'#724c33',[.08,'#efc476'],[.19,'#80522c'],[.32,'#c39056'],
      [.49,'#72432a'],[.55,'#ba8043'],[.82,'#e8b672'],[.91,'#966030'],'#4b312b')
  }

  function outline(d) {
    const l=d, t=d, r=W-d, b=H-d
    const c = 19-.45*d
    return 'M'+(l+c)+' '+t+' H'+(r-c)+' Q'+r+' '+t+' '+r+' '+(t+c)+' V'+(b-c)+
      ' Q'+r+' '+b+' '+(r-c)+' '+b+' H'+(l+c)+' Q'+l+' '+b+' '+l+' '+(b-c)+
      ' V'+(t+c)+' Q'+l+' '+t+' '+(l+c)+' '+t+'Z'
  }

  function lacquer(p) {
    const {box,light,line,shape,thread} = p
    box(0,0,W,H,'#090f19')
    shape(outline(1),line(15,8,620,553,'#584236','#172a34','#111827','#46322b'),'#44332c',2)
    shape(outline(4),'#06121b',brass(p),2)
    thread(outline(7),'#37231c',3)
    shape(outline(9),line(83,-28,531,603,'#16434b','#112f40','#122538','#182437','#0a1c29'),'#a2744b',1.2)
    thread(outline(11),'#061524',2)
    thread(outline(13),'#7397a24d',.85)
    box(13,13,934,514,light(243,77,435,'#b3dfcd14','#9ddcd108','#63bed300'))
    box(13,13,934,514,light(876,523,506,'#e5976830','#cb8e4810','#b0732100'))
  }

  function well(p,y,rows) {
    const {box,line,shape,thread,light,ctx} = p
    const r = rows===1 ? 99 : 77
    const low = y+r, high = y-r
    const side = 27
    function rim(inset) {
      const a=side+inset, b=W-a, top=high+inset, bottom=low-inset
      const k = 45-inset, h=35-inset
      // Slipping shoulders at each end of the routed track.
      return 'M'+(a+k+9)+' '+top+'H'+(b-k-9)+'q7 0 12 6l'+(k-7)+' '+(h-11)+'q4 4 4 10'+
        'V'+(bottom-h-5)+'q0 6 -4 10l'+(7-k)+' '+(h-11)+'q-5 6 -12 6H'+(a+k+9)+
        'q-7 0 -12 -6l'+(7-k)+' '+(11-h)+'q-4 -4 -4 -10V'+(top+h+5)+
        'q0 -6 4 -10l'+(k-7)+' '+(11-h)+'q5 -6 12 -6Z'
    }
    const soft = line(0,high,W,low,'#79abaf20','#8b939138','#779c960d','#d4ab6538','#bb7c5d21')
    thread(rim(-6),'#050d17',2)
    thread(rim(-7),soft,1.2)
    thread(rim(-3),brass(p),1.4)
    thread(rim(-1),'#081624',1.5)
    const fill = line(0,high,0,low,'#05141e',[.08,'#0b202e'],[.28,'#102f3d'],
      [.68,'#102934'],[.95,'#0d202e'],'#2c4850')
    const path = shape(rim(1),fill,'#020f17',2.3)
    ctx.save()
    ctx.clip(path)
    box(0,high,W,2*r,line(0,0,W,0,'#010817b0','#04142700','#12334500','#0c213922','#0a0f1e9c'))
    box(0,high,W,2*r,light(221,high-46,522,'#a0d5d124','#6fafa408','#45889c00'))
    box(0,high,W,2*r,light(801,low+79,352,'#c8815032','#b16a340a','#c16e3100'))
    ctx.restore()
    thread(rim(3),'#7096a526',.95)
    thread(rim(6),soft,1)
    for (const a of [high-3,low+3]) {
      thread('M97 '+(a-1)+'H863',line(97,a,863,a,'#efdeb286','#2c1817aa','#f3bc803d','#28171180'),.75)
    }
    // Small edge keys kept well away from the meeting point.
    for (const flip of [1,-1]) p.place(flip>0?0:W,y,0,.78*flip,.84,() => {
      shape('M13 0L29 -12L45 0L29 12Z','#071623','#865337',1.6)
      shape('M16 0L29 -9L41 0L29 9Z',line(22,-8,31,10,'#f2c77d','#a36e43','#64402b','#a4744d'),'#2d1d1c')
      shape('M20 0L29 -6L38 0L29 6Z','#153341','#2c251e')
      shape('M24 0L29 -3L34 0L29 3Z',line(24,-3,32,5,'#e3dfb9','#78a99d','#3b7770'))
      for (const side of [-1,1]) {
        thread('M15 '+side*8+'L24 '+side*16+'V'+side*32,'#a57547',.85)
        thread('M19 '+side*16+'V'+side*28,'#6c5e48',.65)
      }
    })
  }

  function grain(buf,{width,height,scale,x0,y0}) {
    // Fine noise on the finish over long quiet grain in the wood.
    const strength = Math.min(1,Math.sqrt(scale))
    const bend = new Float32Array(width)
    for (let i=0; i<width; i++) {
      const x = (i+.5-x0)/scale
      bend[i] = Math.sin(x*.014)*.8+Math.sin(x*.036)*.27+Math.sin(x*.007)*1.6
    }
    for (let j=Math.ceil(y0); j<height-y0; j++) {
      const y = (j+.5-y0)/scale
      const twist = .6*Math.sin(y*.09)+.4*Math.cos(y*.15)
      for (let i=Math.ceil(x0); i<width-x0; i++) {
        const m = (i+.5-x0)/scale, k = 4*(j*width+i)
        const g = (y + twist*bend[i])*1.6
        const row = Math.floor(g), alpha = g-row
        const f = Math.floor(m*.041)
        const noise = hash(i,j)-.5
        const streak = hash(f,row)*(1-alpha)+hash(f,row+1)*alpha-.5
        const line = hash(17,row)*(1-alpha)+hash(17,row+1)*alpha-.5
        const d = (noise*5.8+streak*4.4+line*2.8)*strength
        buf[k] += d*.87
        buf[k+1] += d
        buf[k+2] += d*1.09
      }
    }
  }

  // Cut shell, beaten leaf and gilt veins, beneath the lip of the lacquer.
  function fan(p,x,y,angle,size,tone) {
    const {ctx,shape,thread,line,place} = p
    place(x,y,angle,size,size,() => {
      const inks = [
        ['#4c382c','#d59d4f','#80482a','#e9bf6d','#966443'],
        ['#284949','#79aaa3','#397475','#a2bdaa','#2d6168'],
        ['#5c4642','#c78c63','#864839','#dca977','#8f5549']
      ][tone]
      const outline = 'M0 0 Q-2 -8 -11 -13 Q-15 -15 -20 -22 Q-18 -25 -15 -25 '+
        'Q-14 -29 -10 -28 Q-7 -31 -3 -30 Q-1 -29 -1 -21 C2 -27 2 -31 6 -30 '+
        'Q9 -31 10 -28 Q15 -30 17 -26 Q20 -25 21 -21 Q15 -18 8 -11 Q2 -5 0 0Z'
      const body = line(-17,-27,14,-4,...inks)
      thread(outline,'#061a27',2)
      const leaf = shape(outline,body,'#d8aa61',.76)
      ctx.save()
      ctx.clip(leaf)
      for (let i=-10; i<=10; i++) {
        const u = i*2.8, k = Math.abs(i/10)
        const d = 'M0 1 Q'+i*.55+' '+(-17+4*k)+' '+u+' -33'
        thread(d, i%3===0 ? '#3b2d2ba4' : '#16182962',1.1)
        thread('M0 1 Q'+(i*.55+.45)+' '+(-17+4*k)+' '+(u+1)+' -33','#ffecaf85',.54)
      }
      shape('M-25 -32H23V-27Q6 -29 4 -26L-12 -24Z','#ffdda468')
      thread('M-18 -25 Q-14 -26 -11 -28 L-7 -29 M6 -30L9 -29','#edcea2',1.08)
      ctx.restore()
      thread('M0 0Q-2 -11 -1 -22','#322e2a',.8)
      thread('M-1 0Q-3 -8 -2 -19','#f1c277',.65)
    })
  }

  function leaf(p,x,y,a,wide,length,tone=0) {
    const {shape,line,thread,place} = p
    place(x,y,a,length,wide,() => {
      const d = 'M0 0C7 -8 26 -9 40 0C29 -2 15 10 0 0Z'
      const colors = tone ? ['#523532','#cf9954','#8a4d39','#d99567'] : ['#223d42','#739884','#225861','#75a69b']
      thread(d,'#031420',1.8)
      shape(d,line(2,-7,37,3,...colors),'#c7985c',.6)
      shape('M0 0 Q19 -5 40 0 C29 -2 15 10 0 0Z','#091e2b65')
      thread('M0 0Q18 -5 39 0','#eda764',.57)
      thread('M8 -4Q14 -6 21 -5','#adbc92',.76)
    })
  }

  function sprig(p) {
    const {shape,line,thread,oval} = p
    const bark = line(18,53,349,41,'#a15e39','#ddba73','#79503c','#b18356','#f2ba68')
    const stem = d => {
      thread(d,'#071a22',2.35)
      thread(d,bark,1.16)
    }
    // A repeatable sweep with uneven fork lengths and hand-cut outlines.
    const twig = 'M-1 81C50 29 147 42 202 45C261 49 300 20 379 29'+
      'Q318 26 284 39C213 66 151 30 71 55Q21 67 0 94Z'
    shape(twig,line(10,42,22,79,'#5d4037','#bc7741','#764431','#391f22'),'#071821',1.7)
    thread('M-1 81C50 29 147 42 202 45C261 49 300 20 379 29',bark,1.36)
    thread('M3 88Q35 55 91 51M102 49Q139 42 173 45','#573327',1.17)
    thread('M5 84Q40 52 92 49M220 47L248 45','#dda14c',.8)
    for (const d of [
      'M38 58Q46 34 84 30','M55 55Q59 57 90 56','M85 45Q98 45 108 38Q118 29 126 29',
      'M132 43Q146 42 161 36L193 31','M152 43Q177 54 207 57L220 56',
      'M200 46Q215 44 235 27','M223 46Q232 49 251 50L283 54',
      'M243 44Q263 34 267 24','M272 39Q299 47 329 45Q347 44 358 54',
      'M320 28Q341 36 356 33','M326 28Q342 25 346 20'
    ]) stem(d)
    for (const [x,y,a,w,k,t] of [
      [37,57,-2.12,.97,.93,0],[48,48,-1.44,.72,.84,1],[60,43,-.41,.91,1,0],
      [64,55,.21,.66,1.25,0],[108,38,-.65,.8,.7,0],[102,42,-2.38,.8,.66,1],
      [123,44,.55,.82,.95,1],[144,42,-.63,.97,.99,0],[157,37,-.22,.62,1.23,0],
      [189,57,.08,.89,.89,0],[208,45,-.78,.72,.87,1],[217,46,-.3,.75,1.06,0],
      [248,50,.17,.55,1.11,1],[257,36,-.65,.65,.85,0],[288,41,.54,.9,.87,0],
      [311,45,.2,.82,1.42,0],[335,32,.37,.57,.92,1],[359,29,-.21,.56,.9,0],
      [367,28,.41,.5,.84,0]
    ]) leaf(p,x,y,a,w,k,t)
    fan(p,46,57,-.48,1.18,0)
    fan(p,70,51,.37,1.1,1)
    fan(p,114,46,.86,.97,2)
    fan(p,159,46,.48,.91,0)
    fan(p,234,46,1.62,.78,1)
    fan(p,302,34,1.72,.65,0)
    // Small raised lacquer beads held in gold claws.
    for (const [x,y,r] of [[78,32,3],[80,39,2],[142,38,3.7],[145,30,2.5],[195,30,3],[228,27,2.9],[286,55,2.4],[360,54,2.8]]) {
      const shine = p.light(x-r*.4,y-r*.5,r*1.36,'#eec070','#cc653e','#843a32','#242329')
      oval(x,y,r,r,shine,'#d6a159',.72)
      oval(x-r*.32,y-r*.58,r*.26,r*.21,'#ffdfaa')
    }
  }

  function waves(p,x,y,length,height,opacity) {
    const {ctx,place,thread,line} = p
    place(x,y,0,length,height,() => {
      ctx.globalAlpha *= opacity
      for (let i=0; i<9; i++) {
        const j = i*2.1-8
        const pigment = i%3===0 ? '#ba945e' : '#55828a'
        const wash = line(5,0,465,0,pigment,[.4,pigment+'bc'],[.75,pigment+'36'],pigment+'00')
        const path = 'M0 '+j+'C48 '+(j+7)+' 85 '+(j-19)+' 174 '+(j-3)+
          'S270 '+(11-j*.25)+' 311 '+(4+j*.27)+'Q382 '+(j-9)+' 485 '+(j+2)
        thread(path,wash,i===0 || i===8?1.1:.62)
      }
    })
  }

  function flecks(p,n) {
    const rng = dice(45213), {ctx,shape,place} = p
    const inks = ['#c89048','#8d7761','#d4bc75','#86ac9e','#765945']
    const h = n===2 ? 55 : 130
    for (let j=0; j<330; j++) {
      let x = 19+rng()*438, y = 19+rng()*h
      if (j%4===0) x = 960-x
      if (j%2===1) { x=960-x; y=540-y }
      if (n===2 && j%5===1) y = 249+41*rng()
      const size = .37+rng()**3*1.8
      place(x,y,rng()*tau,size,size,() => {
        ctx.globalAlpha *= .2+.54*rng()
        shape('M-1 0L0 -1L1 .3L-.44 .7Z',inks[Math.floor(rng()*inks.length)])
      })
    }
  }

  function ornament(p,n) {
    const {ctx,place} = p
    ctx.save()
    ctx.clip(new Path2D(outline(14)))
    const single = n===1
    for (let i=0; i<2; i++) place(i*W,i*H,i*Math.PI,1,1,() => {
      waves(p,4,single?106:44,1.29,single?2.7:1.2,.39)
      waves(p,956,single?73:43,-1.07,single?2.3:1.18,.52)
      if (single) {
        waves(p,960,105,-.94,1.6,.23)
        place(-10,1,.03,1.61,1.61,() => sprig(p))
        place(964,171,0,-.9,-.9,() => sprig(p))
      } else {
        waves(p,0,271,.96,1.25,.63)
        place(0,0,0,1,1,() => sprig(p))
        place(964,81,0,-.62,-.62,() => sprig(p))
      }
    })
    flecks(p,n)
    ctx.restore()
  }

  function background(frame) {
    const {width,height,scale,x0,y0,ground,texture,lanes} = frame
    const canvas = typeof document==='undefined' ? new OffscreenCanvas(width,height) : document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d',{willReadFrequently:true})
    ctx.fillStyle = '#08131c'
    ctx.fillRect(0,0,width,height)
    ctx.setTransform(scale,0,0,scale,x0,y0)
    ctx.beginPath()
    ctx.rect(0,0,W,H)
    ctx.clip()
    const p = tools(ctx)
    if (ground) {
      lacquer(p)
      ornament(p,lanes.length)
      for (const row of lanes) well(p,row.y,lanes.length)
    } else p.box(0,0,W,H,'#132836')
    const base = ctx.getImageData(0,0,width,height).data
    if (texture) grain(base,frame)
    return base
  }

  // A pair of immutable glazed cabochons. The orthographic normal field
  // leaves the coverage of the projected circle entirely to the rasterizer.
  const side = 256, middle = 128, unit = 120, dyes = new Map()
  function hash(x,y) {
    let k = Math.imul(x,175971791) ^ Math.imul(y,-1774705609)
    k = Math.imul(k^(k>>>15),0x5c70638d)
    return ((k^(k>>>13))>>>0) / 4294967296
  }

  function crazing(x,y) {
    // Distance to a cell boundary, with the small distortions of fired glaze.
    const u = x*6.8+.047*Math.sin(51*y)+.118*Math.sin(17*y)
    const v = y*6.8+.034*Math.sin(63*x)+.093*Math.sin(19*x)
    const a = Math.floor(u), b = Math.floor(v)
    let one = 9, two = 9
    for (let i=a-1; i<=a+1; i++) for (let j=b-1; j<=b+1; j++) {
      const dx = i+.13+.74*hash(i+93,j)-u, dy = j+.13+.74*hash(j-29,i)-v
      const d = dx*dx+dy*dy
      if (d<one) { two = one; one = d }
      else if (d<two) two = d
    }
    return (1-ease((two-one)/.092))*(.5+one)
  }

  function sky(x,y,z) {
    // Reflection in a tall window, using its own right and up vectors.
    const u = 2*x*z, v = 2*y*z, w = 2*z*z-1
    const face = -.632*u-.711*v+.307*w
    if (face<=.25) return 0
    const across = (.747*u-.664*v)/face
    const up = (.204*u+.229*v+.952*w)/face
    const box = ease((.58-Math.abs(across))/.085)*ease((.365-Math.abs(up))/.065)
    const bars = .23+.77*ease((Math.abs(across-.095)-.025)/.02)*ease((Math.abs(up+.102)-.02)/.023)
    return .26*face**7 + .71*box*bars*(.82+.32*across-.24*up)
  }

  // Give every mode the same underglaze identity masks. A is a solid
  // five-lobed plum blossom. B has a generous clear hole through a red ring.
  function emblem(x,y,r) {
    let petal = r-.274
    if (r<.55) for (let i=0; i<5; i++) {
      const a = tau*i/5, u = x-.285*Math.sin(a), v = y+.285*Math.cos(a)
      petal = Math.min(petal,Math.sqrt(u*u+v*v)-.208)
    }
    return [1,petal,Math.max(r-.461,.259-r)]
  }

  function surfaceMaps(glaze,texture) {
    const off = [], on = []
    for (let i=0; i<3; i++) {
      off.push(new Uint8ClampedArray(side*side*3))
      on.push(new Uint8ClampedArray(side*side*3))
    }
    for (let j=0; j<side; j++) for (let i=0; i<side; i++) {
      let x = (i-middle)/unit, y = (j-middle)/unit
      const raw = Math.sqrt(x*x+y*y), r = Math.min(raw,.998)
      if (raw>r) { x *= r/raw; y *= r/raw }
      const z = Math.sqrt(1-r*r), a = Math.atan2(y,x)
      const key = saturate(-.405*x-.574*y+.711*z)
      const edge = ease((r-.34)/.622)
      const w = texture ? Math.sin(9*a-r*2)*.022+Math.sin(23*a+r*5)*.011 : 0
      const pigment = texture ? hash(i+703,j)-.5 : 0
      const fleck = texture ? hash(i>>1,j>>1)-.5 : 0
      const crack = texture && r<.94 ? crazing(x,y)*(.21+.79*edge) : 0
      const patina = 1-.29*crack+(pigment*.046+fleck*.035)+(fleck<-.496?-.19:0)
      const shine = sky(x,y,z)
      const rim = (1-z)**2
      const meridian = .5+.5*Math.cos(a+2.1)
      const bounce = (.38+.62*saturate(.3*x+.92*y))*ease((r-.65)*4)
      const windowLight = saturate(shine + .74*rim + .22*bounce)
      const color = glaze ? [245,242,214] : [207,226,204]
      if (glaze) {
        const pool = saturate(edge+w*edge*2.2)
        const direct = .65+.405*key
        for (let channel=0; channel<3; channel++) {
          color[channel] = (color[channel]*(1-pool)+[41,177,169][channel]*pool)*direct +
            [39,37,21][channel]*bounce + (channel===2 ? 16 : 4)*(1-key)
        }
        // Clear glaze over a narrow turned brass foot.
        if (r>.842) {
          const gold = ease((r-.855)*130)*(1-ease((r-.888)*140))
          const groove = ease((r-.84)*96)*(1-ease((r-.9)*95))
          const catchLight = (.5+.5*Math.cos(5*a+.7))**3
          const tone = .45+.52*meridian+.35*catchLight
          for (let channel=0; channel<3; channel++) {
            color[channel] = color[channel]*(1-gold)*(1-.45*groove) + gold*tone*[253,195,96][channel]
          }
        }
      }
      const cut = emblem(x,y,r), pos = 3*(j*side+i)
      for (let layer=0; layer<3; layer++) {
        const distance = cut[layer], ink = layer===1 ? [22,57,101] : [156,44,31]
        const gold = glaze ? 1-ease((Math.abs(distance)-.009)*110) : 0
        const paint = ease(.5-distance*75)
        const center = layer===1 && glaze ? ease((.06-r)*90) : 0
        for (let h=0; h<3; h++) {
          const blueRed = ink[h]*(glaze ? .66+.51*key : 1)
          const base = color[h]*(1-paint)+blueRed*paint
          const trim = Math.max(gold,center)
          const value = (base*(1-trim)+trim*[233,173,78][h]*(.69+.39*key))*patina
          const reflected = value*(1-windowLight)+[249,255,253][h]*windowLight
          const amber = bounce**4*[22,12,0][h]*.75
          off[layer][pos+h] = value
          on[layer][pos+h] = reflected+amber
        }
      }
    }
    return {off,on}
  }

  // A counter samples several glaze texels per output pixel at normal play
  // sizes. Average the footprint once to keep veins and hairlines from
  // sparkling as the center traverses fractional pixels. Edges stay analytic.
  function filter(src,n) {
    if (!n) return src
    const h = new Uint16Array(src.length), dst = new Uint8ClampedArray(src.length)
    const row = side*3, divisor = (n*2+1)**2
    for (let j=0; j<side; j++) for (let c=0; c<3; c++) {
      const start = j*row+c
      let sum = 0
      for (let i=-n; i<=n; i++) sum += src[start+3*Math.max(0,i)]
      for (let i=0; i<side; i++) {
        h[start+3*i] = sum
        sum += src[start+3*Math.min(side-1,i+n+1)]-src[start+3*Math.max(0,i-n)]
      }
    }
    for (let i=0; i<row; i++) {
      let sum = 0
      for (let j=-n; j<=n; j++) sum += h[i+row*Math.max(0,j)]
      for (let j=0; j<side; j++) {
        dst[i+j*row] = sum/divisor
        sum += h[i+row*Math.min(side-1,j+n+1)]-h[i+row*Math.max(0,j-n)]
      }
    }
    return dst
  }

  function material(frame) {
    const {treatment,texture,reflection} = frame
    const key = treatment + Number(texture)
    if (!dyes.has(key)) dyes.set(key,surfaceMaps(treatment==='glaze',texture))
    const {off,on} = dyes.get(key)
    const n = clamp(Math.round((unit/(radius*frame.scale)-1)*.5),0,7)
    return on.map((buf,i) => {
      if (reflection===0 || reflection===1) return filter(reflection ? buf : off[i],n)
      const out = new Uint8ClampedArray(buf.length)
      const dark = off[i]
      for (let k=0; k<buf.length; k++) out[k] = dark[k]+(buf[k]-dark[k])*reflection
      return filter(out,n)
    })
  }

  // Subpixel samples use a shared linear edge ramp in drawing-buffer pixels.
  function cover(sq,r,inside,outside) {
    return sq<=inside ? 1 : sq>=outside ? 0 : saturate(r+.5-Math.sqrt(sq))
  }

  function composite(data,k,map,tx,ty,a) {
    const px = clamp(middle+tx,0,side-1.001), py = clamp(middle+ty,0,side-1.001)
    const ix = px|0, iy = py|0, u = px-ix, v = py-iy
    const i = (ix+iy*side)*3, j = i+side*3
    for (let h=0; h<3; h++) {
      const top = map[i+h]*(1-u) + map[i+h+3]*u
      const bottom = map[j+h]*(1-u) + map[j+h+3]*u
      data[k+h] += ((1-v)*top+v*bottom-data[k+h])*a
    }
  }

  function penumbra(data,k,x,y,ground,reflection) {
    // x is the horizontal offset to the nearer footprint. Equal footprints
    // cast one shared pool of shade at coincidence, avoiding a dark flash.
    const r2 = x*x+y*y
    const occlusion = 1-ease((r2-1190)/1370)
    const soft = 1-ease((x*x+(y-10)**2-1180)/2370)
    const dark = ground ? 1-(.48*soft+.4*occlusion) : 1
    const light = reflection*ease((y-11)/22)*(1-ease((x*x+(y-19)**2-630)/1970))*.133
    data[k] = data[k]*dark + 101*light
    data[k+1] = data[k+1]*dark + 193*light
    data[k+2] = data[k+2]*dark + 161*light
  }

  function pieces(frame,row,maps,data) {
    const {width,height,x0,y0,scale,ground,reflection} = frame
    const r = radius*scale, zoom = unit/r, cast = ground || reflection>0
    const extra = cast ? 72*scale+1 : r+1
    const inside = Math.max(0,r-.5)**2, outside = (r+.5)**2
    // For an unmarked pair, the projected left slot always has priority.
    // With visible identities, A is in front throughout the passage.
    const a = row.marked ? row.a.u : x0+row.left*scale
    const b = row.marked ? row.b.u : x0+row.right*scale
    const top = y0+row.y*scale
    const near = maps[row.marked ? 1 : 0], far = maps[row.marked ? 2 : 0]
    const y1 = Math.max(0,Math.floor(top-extra)), y2 = Math.min(height,Math.ceil(top+extra))
    const left = Math.min(a,b), right = Math.max(a,b)
    function region(lo,hi) {
      const x1 = Math.max(0,Math.floor(lo)), x2 = Math.min(width,Math.ceil(hi))
      for (let j=y1; j<y2; j++) {
        const y = j+.5-top, yy = y*y
        for (let i=x1; i<x2; i++) {
          const x = i+.5, dx = x-a, other = x-b, k = 4*(j*width+i)
          const da = dx*dx+yy, db = other*other+yy
          const alpha = cover(da,r,inside,outside)
          if (alpha<1) {
            const back = cover(db,r,inside,outside)
            if (cast && back<1) penumbra(data,k,(da<db?dx:other)/scale,y/scale,ground,reflection)
            if (back>alpha) composite(data,k,far,other*zoom,y*zoom,(back-alpha)/(1-alpha))
          }
          if (alpha>0) composite(data,k,near,dx*zoom,y*zoom,alpha)
        }
      }
    }
    if (right-left>2*extra+2) {
      region(left-extra,left+extra)
      region(right-extra,right+extra)
    } else region(left-extra,right+extra)
  }

  function create(canvas) {
    const ctx = canvas.getContext('2d',{willReadFrequently:true})
    if (!ctx) throw new TypeError('Expected a 2D canvas')
    let base, image, maps, previous, closed = false
    function draw(options) {
      if (closed) throw new Error('Table has been disposed')
      const p = sample(options)
      const changed = !previous || p.width!==previous.width || p.height!==previous.height
      if (changed) image = ctx.createImageData(p.width,p.height)
      if (canvas.width!==p.width) canvas.width = p.width
      if (canvas.height!==p.height) canvas.height = p.height
      if (changed || p.ground!==previous.ground || p.texture!==previous.texture ||
          p.lanes.length!==previous.lanes.length) base = background(p)
      if (changed || p.treatment!==previous.treatment || p.texture!==previous.texture ||
          p.reflection!==previous.reflection) maps = material(p)
      image.data.set(base)
      for (const row of p.lanes) pieces(p,row,maps,image.data)
      ctx.putImageData(image,0,0)
      previous = { ...p, lanes:[...p.lanes] }
      return p
    }
    function dispose() {
      base = image = maps = previous = null
      closed = true
    }
    return Object.freeze({model,sample,draw,dispose})
  }
  return create
})()

/**
 * Draw or sample a caller-timed clip. Lane offsets and times are in seconds.
 * Each lane's A begins on the left. Return reverses at full coincidence.
 * u,v are pixel coordinates. x,y are 960 × 540 design coordinates.
 * Pre-draw the opening at the intended size and settings before playback.
 */
export function createTable(canvas) {
  return chimeTable(canvas)
}
