// Canvas fallback. The leading edges of the ribbons are physical sections.
// Their painted interiors suggest depth between sections.
import {POSTS,CAPE,EYE} from "./model.mjs"
import {randomSequence,sheet} from "./coast.mjs"

function instrument(c,shot,i,glow) {
  const [x,z,size]=POSTS[i], base=shot.posts[i], tip=base.top
  if(base.x< -shot.height*.12||base.x>shot.width+shot.height*.12) return
  const foot=shot.project(x,0,z)
  const scale=(foot.y-tip.y)/11.55
  const lean=(tip.x-foot.x)/(tip.y-foot.y)
  const amber=i===1?"#faaf46":"#ce502e"
  const metal="#253144", shade="#281d3b77", cream="#f4d9a3"
  const deck=i?1.47:1.91
  c.save()
  c.setTransform(scale,0,scale*lean,scale,foot.x,foot.y)
  function box(color,x,y,w,h) {
    c.fillStyle=color
    c.fillRect(x,-y,w,h)
  }
  function bar(color,x,y,X,Y,r=.06) {
    c.beginPath()
    c.moveTo(x,-y)
    c.lineTo(X,-Y)
    c.strokeStyle=color
    c.lineWidth=r
    c.stroke()
  }
  box(metal,-.99,3.05,1.98,5.1)
  box("#48535a",-.93,2.9,1.28,5)
  box("#795049",-.97,2.68,1.96,.3)
  box("#202436",-.99,1.74,1.98,.21)
  box(cream,-.25,2.58,.43,4.5)
  for(let t=-7;t<=10;t++)
    box(metal,-.25,t*.25/size,t%4?.17:.34,.06)
  box(amber,-.69,6.9,1.38,3.87)
  box(cream,-.69,5.51,1.38,1.1)
  box(shade,-.69,6.9,.55,3.87)
  box("#ffb060",.56,6.9,.09,3.87)
  for(const side of [-1,1]){
    bar(metal,.52*side,5.9,(deck-.17)*side,6.87,.13)
    bar(metal,.42*side,6,(deck-.94)*side,6.91,.07)
  }
  box(metal,-deck,6.99,deck*2,.23)
  box(amber,-deck,7.16,deck*2,.17)
  for(let k=-2;k<=2;k++) box(metal,k*deck*.48-.025,8.26,.06,1.13)
  for(const h of [7.72,8.23]) box("#754041",-deck,h,deck*2,.085)
  if(!i){
    for(const a of [-1.27,-.88]) box("#b77549",a,7.84,.065,9.59)
    for(let k=0;k<23;k++) box(metal,-1.26,k*.4-1.4,.41,.06)
    bar(metal,-.88,7.15,-.88,10.78)
  }
  box(cream,-.68,9,1.36,1.84)
  box(shade,.18,9,.5,1.84)
  box(amber,-.69,8.91,1.38,.46)
  box(metal,-.79,9.08,1.58,.18)
  box("#fff1ae",-.55,9.96,1.10,.89)
  for(const x of [-.59,-.2,.15,.53])box("#753c2c",x,9.96,.07,.89)
  box(metal,-.78,10.09,1.56,.14)
  c.beginPath()
  c.moveTo(-.83,-10.1)
  c.lineTo(0,-10.69)
  c.lineTo(.83,-10.1)
  c.fillStyle=amber
  c.fill()
  box(metal,-.044,11.55,.088,1.16)
  box("#ab6a2a",-.11,11.34,.22,.16)
  c.drawImage(glow,-1.51,-11.03,3.02,3.02)
  c.restore()
}

function ribbon(c,s,z,ink) {
  const {width,height,lens,cameraX,sample,project}=s
  const depth=project(cameraX,0,z).depth
  const radius=(depth+.4)*width*.506/lens
  const step=Math.max(.32,2*radius/530)
  const line=new Path2D()
  const start=Math.floor((cameraX-radius)/step)
  const end=Math.ceil((cameraX+radius)/step)
  for(let i=start;i<=end;i++){
    const x=i*step, p=project(x,sample(x).height,z)
    line.lineTo(p.x,p.y)
  }
  const front=z===32
  if(z>47)c.globalAlpha=.64
  c.strokeStyle=front?"#f1ebbe":"#e1efda59"
  c.lineWidth=(front?3:1.1)*height/540
  c.stroke(line)
  c.globalAlpha=1
  line.lineTo(width,height)
  line.lineTo(0,height)
  line.closePath()
  const y=project(cameraX,.8,z).y
  const gradient=c.createLinearGradient(0,y,0,y+height*.26)
  gradient.addColorStop(0,ink)
  gradient.addColorStop(1,"#153752")
  c.fillStyle=gradient
  c.fill(line)
  // Diffuse highlights are centred on the short-wave slope in this band.
  const x=cameraX+90*z/615.6
  const h=sample(x)
  const centre=project(x+2*(EYE-h.height)*h.slope,h.height,z)
  const span=height*(.028+.048*Math.min(1,32/z))
  const glint=c.createLinearGradient(centre.x-span*3,0,centre.x+span*3,0)
  glint.addColorStop(0,"#ffcb7800")
  glint.addColorStop(.41,"#ffe69542")
  glint.addColorStop(.5,z>24?"#fff3bfa4":"#ffcf773c")
  glint.addColorStop(.59,"#ffe69542")
  glint.addColorStop(1,"#ffcb7800")
  c.fillStyle=glint
  c.fill(line)
  if(!s.detail)return
  const rng=randomSequence(51017+z)
  c.save()
  for(let i=0;i<64;i++){
    const base=x+span*depth/lens*(rng()+rng()-1)*2.3
    const u=project(base,sample(base).height,z)
    const w=span*(.04+rng()*.48)
    const glow=Math.max(0,1-Math.abs(u.x-centre.x)/span)
    const pulse=.5+.5*Math.sin(i*5.45+s.time*3.22)
    c.globalAlpha=glow*pulse*.95
    c.fillStyle="#fffada"
    c.fillRect(u.x-w*.5,u.y+.2*w+1+rng()*height*.09,w,(.7+rng())*height/540)
  }
  c.restore()
}

const bands=[
  [313,"#c49b93"],[173,"#b69ca2"],[108,"#9e9198"],[81,"#848794"],
  [61,"#778392"],[47,"#637d8b",2],[45,"#627d89",1],[38,"#537e89"],
  [32,"#38818b",0],[25,"#2a7483"],[20,"#28687a"],[16,"#245f73"],
  [13,"#1b516c"],[10,"#194860"]
]

export function section(c,plates) {
  const glow=sheet(96,96)
  const glass=glow.getContext("2d")
  const lamp=glass.createRadialGradient(48,48,4,48,48,48)
  lamp.addColorStop(0,"#fffde6")
  lamp.addColorStop(.35,"#ffcf648c")
  lamp.addColorStop(1,"#ffb43000")
  glass.fillStyle=lamp
  glass.fillRect(0,0,96,96)
  const mist=sheet(1000,1)
  const brush=mist.getContext("2d")
  const haze=brush.createLinearGradient(100,0,900,0)
  haze.addColorStop(0,"#a68289")
  haze.addColorStop(.42,"#e7aa90")
  haze.addColorStop(.62,"#ffdb97")
  haze.addColorStop(1,"#a7818d")
  brush.fillStyle=haze
  brush.fillRect(0,0,1000,1)
  function draw(s) {
    const {width:w,height:h,horizon,project,light,cameraX}=s
    c.drawImage(mist,0,0,w,h)
    const sun=project(cameraX+90,EYE+71,615.6)
    const scale=(sun.x-w*.5)/90
    c.drawImage(plates.sky,w*.5-900*scale,horizon-(horizon-sun.y)*400/71,
                scale*1800,(horizon-sun.y)*400/71+1)
    c.fillStyle="#ffffee"
    c.beginPath()
    c.arc(sun.x,sun.y,18.7*scale,0,Math.PI*2)
    c.fill()
    const bottom=project(0,0,CAPE)
    const landX=(light.x-bottom.x)/286,landY=(bottom.y-light.y)/124
    c.drawImage(plates.cape,bottom.x-landX*900,bottom.y-landY*400,
                landX*1800,landY*400)
    for(const [z,ink,index] of bands) {
      if(index!==undefined) instrument(c,s,index,glow)
      ribbon(c,s,z,ink)
    }
  }
  return {draw,dispose(){}}
}
