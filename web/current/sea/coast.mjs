// Hand-drawn colour plates in a tangent plane. The headland has its own depth.
export const OFFSET=420, BASE=208, TOP=-192, SPAN=1800, RISE=400

export function randomSequence(seed) {
  let x=seed|0
  return ()=>{
    x^=x<<13
    x^=x>>>17
    x^=x<<5
    return (x>>>0)/4294967296
  }
}

export function sheet(width,height) {
  if (typeof document==="undefined") return new OffscreenCanvas(width,height)
  const image=document.createElement("canvas")
  image.width=width
  image.height=height
  return image
}

function brush(c,seed) {
  const random=randomSequence(seed)
  function fill(color,...xy) {
    c.beginPath()
    for(let i=0;i<xy.length;i+=2) c.lineTo(xy[i],xy[i+1])
    c.closePath()
    c.fillStyle=color
    c.fill()
  }
  function line(color,w,...xy) {
    c.beginPath()
    for(let i=0;i<xy.length;i+=2) c.lineTo(xy[i],xy[i+1])
    c.strokeStyle=color
    c.lineWidth=w
    c.stroke()
  }
  function box(color,x,y,w,h) {
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function disc(color,x,y,r,ry=r) {
    c.fillStyle=color
    c.beginPath()
    c.ellipse(x,y,r,ry,0,0,2*Math.PI)
    c.fill()
  }
  function gradient(y0,y1,...stops) {
    const g=c.createLinearGradient(0,y0,0,y1)
    for (const [t,color] of stops) g.addColorStop(t,color)
    return g
  }
  function glow(x,y,r,...stops) {
    const g=c.createRadialGradient(x,y,0,x,y,r)
    for (const [t,color] of stops) g.addColorStop(t,color)
    disc(g,x,y,r)
  }
  // Midpoint displacement gives the skyline a continuous rough edge.
  function broken(strength,xy) {
    const edge=[]
    function segment(x,y,X,Y,r) {
      const extent=Math.hypot(X-x,Y-y)
      if(extent<2||r<.26){edge.push(x,y);return}
      const mid=(x+X)/2, h=(y+Y)/2+(random()+random()-1)*r
      segment(x,y,mid,h,r*.61)
      segment(mid,h,X,Y,r*.61)
    }
    for(let i=2;i<xy.length;i+=2)
      segment(xy[i-2],xy[i-1],xy[i],xy[i+1],strength)
    edge.push(...xy.slice(-2))
    return edge
  }
  return {random,fill,line,box,disc,gradient,glow,broken}
}

function sky(c) {
  const {random,fill,box,gradient,glow,broken}=brush(c,714)
  box(gradient(TOP,BASE,[0,"#193952"],[.38,"#486d8b"],[.57,"#8793b2"],
    [.74,"#e6a19b"],[.88,"#f7bf93"],[1,"#fbe0b5"]),-OFFSET,TOP,SPAN,RISE)
  glow(570,137,402,[0,"#fff7c9"],[.22,"#ffdb92ee"],[.58,"#ffb47669"],[1,"#ffb47600"])
  glow(568,135,140,[0,"#fffbe1"],[.35,"#fff3bc9f"],[1,"#ffdca000"])

  function cloud(x,y,w,h,a) {
    c.globalAlpha=a
    const top=[0,.63,.09,.47,.13,.28,.18,.32,.23,.16,.28,.24,.35,.32,
      .38,.23,.43,.27,.48,.15,.52,.05,.61,0,.65,.08,.7,.32,.75,.37,.8,.33,
      .84,.48,.9,.53,.93,.69,1,.8]
    const skyEdge=broken(h*.12,top.map((v,i)=>i%2?y+h*v:x+w*v))
    const bottom=broken(h*.06,[x+w,y+.8*h,x+w*.83,y+h*.91,x+w*.55,y+h,
      x+w*.5,y+h*.9,x+w*.31,y+h*.81,x+w*.15,y+h*.85,x,y+h*.63])
    fill("#ffcd998c",...skyEdge,...bottom.map((v,i)=>i%2?v+1.4:v))
    fill(gradient(y,y+h,[0,"#596e8e"],[.66,"#936f82"],[1,"#f6a983"]),...skyEdge,...bottom)
    for(let i=0;i<13;i++){
      const u=x+random()*w*.72,v=y+h*(.57+random()*.56)
      fill(i%3?"#ffd19562":"#966e7d7a",u,v,u+w*random()*.14,v-h*.05,
        u+w*random()*.28,v+.7,u+w*.05,v+1.3)
    }
    c.globalAlpha=1
  }
  cloud(-130,-18,414,67,.67)
  cloud(-40,47,373,24,.49)
  cloud(260,68,183,13,.44)
  cloud(785,-8,373,61,.73)
  cloud(694,41,357,32,.49)
  cloud(625,93,147,11,.37)
  cloud(108,91,313,20,.38)
  cloud(-21,109,244,20,.46)
  for(let i=0;i<90;i++) {
    const x=-113+random()*1120, y=24+random()*132
    if (Math.abs(x-546)<70&&y>100) continue
    const w=9+random()*random()*109
    fill(i%5?"#ffe4ae4c":"#aa748489",x,y,x+w*.38,y-1.2,x+w,y-.5,x+w*.7,y+.3)
  }
  // A few small silhouettes just above the sunlit valley.
  function gull(x,y,s,r) {
    c.save()
    c.translate(x,y)
    c.rotate(r)
    c.scale(s,s)
    fill("#624d5ecc",-8,-2,-5,-2.8,-2,-2,-.1,-.3,3,-2.9,6,-4.2,9,-3.7,
        6,-3.6,4,-2.9,1,-.3,0,1,-2,-.6,-5,-2)
    c.restore()
  }
  gull(324,81,.96,.28)
  gull(343,87,.69,-.16)
  gull(356,67,.54,.08)
  glow(570,137,78,[0,"#fffffc"],[.28,"#fff9c8fc"],[.45,"#fff6ac7a"],[1,"#ffdd9600"])
}
function cape(c) {
  const {random,fill,line,box,disc,gradient,glow,broken}=brush(c,10734)
  function land(color,strength,edge) {
    fill(color,...broken(strength,edge),edge.at(-2),215,edge[0],215)
  }
  function pine(x,y,h,col) {
    const w=h*(.12+random()*.08)
    const p=[x,y-h]
    for (let i=0;i<6;i++) {
      const f=.14*(i+1)
      p.push(x+w*f*.35,y-h*(1-f),x+w*f,y-h*(.86-f))
    }
    p.push(x,y,x-w*.91,y-h*.06,x-w*.51,y-h*.15,x-w,y-h*.13,
      x-w*.56,y-h*.38,x-w*.68,y-h*.36,x-w*.36,y-h*.58,x-w*.58,y-h*.52)
    fill(col,...p)
  }
  function cottage(x,y,s) {
    c.save()
    c.translate(x,y)
    c.scale(s,s)
    fill("#c69069",0,0,0,-8,6,-13,10,-8,10,0)
    box("#654657",9,-9,15,9)
    box("#755662",17,-15,2.5,8)
    fill("#462f42",-2,-7,5,-14,21,-14,27,-7,10,-7,5,-12)
    line("#e79454",.8,0,-8,5,-13,20,-13)
    for (const u of [3,12,18]) {
      box("#402f3c",u-1,-6,4,5)
      box("#ffd389",u,-5,2.3,2.7)
    }
    c.restore()
  }

  // The far islands dissolve into the strip of light at sea level.
  land(gradient(86,211,[0,"#94849d"],[1,"#e4a394"]),6,
    [-500,85,-10,87,47,99,99,91,139,108,197,100,242,123,296,137,
     313,128,341,147,357,150,400,166,417,163,495,205,524,208])
  land(gradient(93,210,[0,"#8e7b99"],[1,"#e7a992"]),5,
    [601,209,656,187,680,168,703,175,727,156,765,143,830,92,858,91,
     886,64,915,80,936,74,975,85,1011,62,1399,67])
  land("#d79b8c",1.5,[380,209,414,192,457,193,489,199,555,209])
  land("#c99791",2.6,[545,209,603,197,630,198,676,194,714,206])
  land(gradient(109,211,[0,"#665f80"],[1,"#bb898a"]),5,
    [-501,106,82,115,135,125,180,128,196,141,212,133,243,142,252,149,265,137,
     284,154,309,162,334,170,368,178,394,204,457,208])
  land("#9b7480",3,[585,210,647,199,666,187,686,185,712,169,734,172,794,166,1111,132,1401,80])
  land("#806780",2,[140,210,198,177,259,172,281,181,330,187,375,205,410,208])

  // Trees on the nearer east headland catch the last rim of sky.
  const right=[625,210,669,192,688,186,696,165,714,157,732,155,741,145,
    763,141,797,144,809,139,837,141,867,129,897,131,931,119,995,113,1110,82,1401,39]
  const left=[-500,49,-44,71,-15,83,2,101,21,105,49,102,63,106,78,129,99,132,125,126,
    134,144,157,157,173,151,192,158,207,172,231,173,253,194,303,207,328,211]
  function wooded(edge,mute,skip) {
    const surface=broken(2.7,edge)
    for(let i=0;i<surface.length-2;i+=2) {
      const x=surface[i]
      if(x< -172||x>1106||skip(x)||random()<.24)continue
      const h=2+random()*random()*17
      pine(x,surface[i+1]+3,h,mute)
    }
    return surface
  }
  const a=wooded(left,"#484762",x=>x>230)
  const b=wooded(right,"#51485e",x=>x<725||x>734&&x<821)

  function cliff(edge,tint,shade,low,dir) {
    fill(gradient(92,213,[0,tint],[1,low]),...edge,edge.at(-2),213,edge[0],213)
    for(let i=0;i<edge.length-2;i+=2) {
      const x=edge[i], y=edge[i+1]+random()*3
      if(x< -168||x>1120||y>206) continue
      const w=random()*9+1,h=(209-y)*(.32+random()*.72)
      const dx=dir*(h*.2+random()*9)
      fill(random()>.66?shade:"#58465545",
        x,y,x+w*.41,y+3,x+dx+w*.8,y+h*.72,x+dx+w,y+h,x+dx-w*.33,y+h*.89,x+dx*.6-w*.5,y+h*.41)
      if (random()>.67)
        fill("#ed98685f",x,y,x-dir*2,y+3,x+dx*.48,y+h*.54,x+dx*.64,y+h*.57)
    }
    line("#df985c99",1.15,...edge)
  }
  cliff(a,"#373b56","#985e57a3","#735c6b",1)
  cliff(b,"#51405a","#c87958a3","#765763",-1)

  fill("#523f51",630,209,663,197,671,198,703,191,716,203,737,208)
  fill("#9e6056",693,188,696,166,717,158,708,176)
  function reef(edge,dir) {
    const slope=broken(3.8,edge)
    land("#37374d",1,slope)
    for(let i=0;i<slope.length-2;i+=2){
      const x=slope[i],y=slope[i+1]
      if(x< -141||x>1115||y>205) continue
      const h=(210-y)*(.41+.59*random())
      const w=3+random()**2*32
      const dx=dir*(random()*h*.38+1)
      const depth=y+h
      fill(i%4?"#272e4388":"#4e40539d",x,y,x+w*.33,y+h*.1,x+w+dx*.5,y+h*.68,
        x+w+dx,depth,x+dx*.5,depth+2,x-w*.2,y+h*.47)
      if(random()>.58)
        fill("#b672586b",x-dir*.45,y,x+dir*.48,y,x+dx*.69,y+h*.79,
          x+dx*.51,y+h*.54,x+dx*.72-w*.16,y+h*.24)
      if(random()>.74)
        line("#eb9a7355",.88,x,y,x+4,y+.3,x+7,y+1.5)
    }
    // Surges against the rock are the colour of the air.
    for(let i=0;i<27;i++) {
      const x=edge[0]+random()*(edge.at(-2)-edge[0])
      if(x< -121||x>1141)continue
      const y=205+random()*3
      const w=16*random()
      fill("#efb38766",x-w,y+1,x-w*.17,y,x,y-1.4,x+3,y-.3,x+w,y+.2)
    }
  }
  reef([681,208,711,198,716,192,732,191,736,184,752,179,776,179,785,190,
    794,186,814,173,853,172,865,158,885,154,904,142,942,128,983,137,1135,94,1400,105],-1)
  fill("#795058",726,200,738,181,770,183,758,193,740,190)
  fill("#785159",805,205,817,174,846,175,828,180,821,195)
  fill("#a46258",767,177,787,163,811,162,791,170,785,183)
  reef([-500,95,11,129,57,136,77,148,94,163,141,164,159,182,193,187,
    215,196,238,197,278,211],1)
  fill("#825253",102,164,129,161,139,168,156,185,128,181)
  fill("#624651",45,143,77,146,87,166,68,160)
  for(let j=0;j<69;j++) {
    const x=j%2?random()*278:654+random()*368,w=2+random()**2*22,y=203+random()*6
    fill(random()<.5?"#3c3c50":"#765767",x-w,y+4,x-w*.8,y,x,y-random()*4,x+w*.4,y,x+w,y+4)
  }

  for(const house of [[697,164,.48],[720,158,.7],[738,149,.58],[778,146,.66],
    [798,143,.8],[827,149,.62],[878,140,.95],[167,165,.51],[188,172,.37],[146,161,.53]])
    cottage(...house)

  // Lamp centre at (766,84), the world landmark returned by frame().
  fill("#eeb378",756,145,761,94,770,94,777,145)
  fill("#fbd8a3",757,141,761,94,766,94,765,141)
  fill("#72505b",766,94,771,94,777,145,766,143)
  fill("#b75342",760,106,772,106,773,116,759,116)
  fill("#703843",766,106,772,106,773,116,766,116)
  box("#3d2d3c",763,135,4,9)
  box("#4d4550",763,121,2.6,5)
  box("#f7c075",763.4,122,1.8,3)
  fill("#4a3744",755,91,777,91,771,96,761,96)
  box("#593746",759,77,14,14)
  box("#ffe3a0",760,79,12,10)
  for (const x of [761,765,770]) box("#724043",x,78,1,12)
  fill("#5d3945",756,78,759,75,766,69,773,75,776,78)
  fill("#e38351",756,78,766,69,762,77)
  line("#392e3f",1.3,766,74,766,64)
  disc("#5a3b43",766,64,1.55)
  for(const x of [755,758,774,777]) line("#473444",.85,x,91,x,85)
  line("#473444",.8,755,85,777,85)
  line("#eb9c5f",1,755,91,775,91)
  glow(766,84,22,[0,"#ffffec"],[.24,"#ffcb60ea"],[.6,"#ffac463f"],[1,"#ff8c4d00"])
  disc("#fffced",766,84,3.1)
  box(gradient(186,210,[0,"#ffc99f00"],[1,"#ffbc8961"]),-420,186,1800,24)
}

export function artwork() {
  function layer(draw) {
    const canvas=sheet(SPAN*2,RISE*2)
    // Keep these source plates on one raster path across context restoration.
    const c=canvas.getContext("2d",{willReadFrequently:true})
    c.setTransform(2,0,0,2,2*OFFSET,-2*TOP)
    c.lineJoin="round"
    draw(c)
    return canvas
  }
  return {sky:layer(sky),cape:layer(cape)}
}
