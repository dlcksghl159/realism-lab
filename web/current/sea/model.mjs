const g=9.81, wave=(length,amplitude)=>{
  const k=2*Math.PI/length
  return {k,w:Math.sqrt(g*k),amplitude}
}
const long=wave(128,1), fast=wave(16,.5)
export const F=1.14, DIP=.103, EYE=7.2, CAPE=1231.2
export const BEACON=[572,248,CAPE]
export const POSTS=[[-12.5,32,1],[-67,45,.9],[69,47,.94]]
const sine=Math.sin(DIP), cosine=Math.cos(DIP)

function seaTerms(time,short,blur) {
  const scale=b=>b.amplitude*Math.exp(-.5*(b.k*blur)**2)
  return [long.k,short*fast.k,scale(long),scale(fast),-long.w*time,-fast.w*time]
}

export function evaluate(x,[k,q,a,b,t,s]) {
  const p=k*x+t, r=q*x+s
  return {
    height:a*Math.cos(p)+b*Math.cos(r),
    slope:-k*a*Math.sin(p)-q*b*Math.sin(r),
    rate:long.w*a*Math.sin(p)+fast.w*b*Math.sin(r)
  }
}

export function surface(x,{time=0,short=1,blur=0}={}) {
  return evaluate(x,seaTerms(time,short,blur))
}

export function frame({width=960,height=540,time=0,speed=0,cameraX=speed*(time-6),
                        short=1,blur=0,detail=true}={},section=false) {
  if (![width,height].every(x=>Number.isSafeInteger(x)&&x>0))
    throw new RangeError("Use positive integer backing dimensions")
  if (![time,speed,cameraX,blur].every(Number.isFinite)||blur<0||(short!==1&&short!==-1))
    throw new RangeError("Check time, travel, direction and blur")
  const lens=F*height
  const horizon=height/2-lens*Math.tan(DIP)
  const terms=seaTerms(time,short,blur)
  function project(x,y,z) {
    const depth=(EYE-y)*sine+z*cosine
    const u=width/2+lens*(x-cameraX)/depth
    const v=height/2-lens*((y-EYE)*cosine+z*sine)/depth
    return {x:u,y:v,depth,world:[x,y,z],visible:depth>.2&&u>=0&&u<width&&v>=0&&v<height}
  }
  const sample=x=>evaluate(x,terms)
  const posts=POSTS.map(([x,z,scale])=>{
    const water=sample(x)
    const radius=section?0:1.078*scale
    const faceX=x+radius*Math.sin(.35),faceZ=z-radius*Math.cos(.35)
    const gauge=project(faceX,sample(faceX).height,faceZ)
    return {...project(x,water.height,z),top:project(x,11.55*scale,z),water,
            gauge,lamp:project(x,9.5*scale,z)}
  })
  return {width,height,time,speed,cameraX,short,blur,detail,lens,horizon,terms,
          project,sample,spar:posts[0],posts,light:project(...BEACON)}
}
