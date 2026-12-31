// World units span a 288-unit square portrait. X runs right and Y down.
// Z increases towards an orthographic camera. The origin of X is the centre.
import { clamp, ramp, tint } from './ink.mjs'
import { quay, mantle, cap, glove } from './wardrobe.mjs'
import { waves, ear, features, part, lock, side as temple } from './portrait.mjs'

const widths = [[41,0,0],[64,70,68],[105,81,72],[126,80,71],[143,77,70],
  [160,74,69],[174,67,65],[191,54,61],[206,36,56],[218,17,44],[222,6,37],[223,0,0]]
function section(y) {
  for(let i=1;i<widths.length;i++) {
    const [y0,w0,d0]=widths[i-1], [y1,w1,d1]=widths[i]
    if (y>=y0&&y<y1) {
      const p=(y-y0)/(y1-y0)
      return [w0+(w1-w0)*p,d0+(d1-d0)*p]
    }
  }
  return [0,0]
}

class Shell {
  constructor(c,s,r,d,z) {
    const a=(r*c)**2+(d*s)**2
    this.rx=Math.sqrt(a)
    this.cx=s*z
    this.cz=c*z
    this.b=s*c*(d*d-r*r)/a
    this.rd=r*d/a
    this.s=s
    this.c=c
  }
  hit(u) {
    const dx=u-this.cx
    const k=this.rx*this.rx-dx*dx
    if(k<=0) return false
    // Near intersection of the camera ray with a yawed elliptical section.
    const dz=dx*this.b+this.rd*Math.sqrt(k)
    this.x=144+this.c*dx-this.s*dz
    this.z=this.cz+dz
    return true
  }
}

function faceInk(x,y,normal,lit) {
  const z=Math.sqrt(Math.max(0,1-normal*normal))
  const n=normal*.78+z*.52
  const veil=clamp((101-y)/24)+clamp((y-203)/30)*.25
  const cheek=Math.max(0,1-((Math.abs(x-144)-48)/34)**2-((y-155)/17)**2)
  let a=lit ? tint(0x8a4552,0xffda9f,n*.72+.48) : n<-.085 ? 0xd47a61 : 0xffbd83
  a=tint(a,0xe16760,cheek*cheek*.37)
  if(lit) a=tint(a,0xea815d,clamp((163-y)/54)*.20)
  const edge=ramp(.84,1,Math.abs(normal))
  a=tint(a,normal>0?0xffdf8f:0x824050,edge)
  return tint(a,0x79324b,veil*.58 + (y<94 - 6*normal ? .21:0))
}

function globe(x,y) {
  const r=Math.sqrt(x*x+y*y)
  if(r>1) return tint(0xfdf0d7,0xba9aaa,ramp(-.2,-.72,y))
  if(r>.88) return 0x1a1934
  if((x-.42)**2+(y+.38)**2<.024) return 0xfff8dd
  if(((x-.30)/.18)**2+((y+.40)/.115)**2<1) return 0xfffae4
  if((x+.45)**2+(y-.36)**2<.009) return 0xffd87b
  if((x+.43)**2+(y+.34)**2<.015) return 0x65c1c7
  if(r<.44) return 0x13102b
  if(r>.8&&y<0) return 0x24203b
  const glint=r>.46&&r<.82&&y>.53&&(x>0?x<.46:x>-.34)
  const a=tint(0x202547,0x45b69d,(y+.4)*.92)
  return glint ? tint(a,0xf6c375,.83) : a
}
export const LOCK=1, LASH=2, GLOVE=4, EYE=8

function eye(out,dx,dy,lid,other) {
  // Positive t points towards the nose on both sides.
  const t=(other?-dx:dx)/23.5
  if(t < -1.3 || t>1.03) return
  const a=Math.max(0,1-t*t), q=2.4*t
  const lower=q+(3.6+5.2*lid)*Math.sqrt(a)
  const upper=q+(3.6-15*lid)*Math.sqrt(a)
  const wing=t<-1 && dy<q && dy>q+31*(1+t)-1.8 && dy<q+13*(1+t)+2
  const inner=t>=-1&&t<1
  const lash=wing || inner&&((dy<=upper+1 && dy>upper-(2.2-1.7*t))||
    (t<-.27&&dy>=lower-.65&&dy<lower+.6)||
    (t<-.58&&dy<upper+1&&dy>upper-5.8&&((t+.7)*18+dy*.55)%2>1.1))
  if(!lash && (!inner || dy<upper || dy>lower || !lid)) return
  const yy=(dy+1)/11.8
  if(lash) {
    out.mask|=LASH
    out.l=out.r=t<-.85?0x29162b:0x1a1023
    // Only used in the deliberate alarm drawing.
    if(!lid && !other) {
      out.fakeL=globe((dx+4)/10,yy)
      out.fakeR=globe((dx-4)/10,yy)
    }
  } else {
    out.l = globe((dx+(other?-1.5:4))/10,yy)
    out.r = other ? out.l : globe((dx-4)/10,yy)
  }
  out.mask|=EYE
}

export function shot(kind,tick,sign=1,clear=false) {
  if(!['paint','round'].includes(kind) || Math.abs(sign)!==1 || !Number.isInteger(tick)||tick<0||tick>12)
    throw Error('Unknown drawing')
  const angle=sign*tick*Math.PI/60,c=Math.cos(angle),s=Math.sin(angle)
  const volumetric=kind==='round'
  const lid=[1,1,1,.5,0,0,.5,.75,1,1,1,1,1][tick]
  const reveal=.4-tick/60
  const dock=quay(),body=mantle(),behind=waves(),shell=cap(),skin=features(),tress=lock(),hair=part(),temples=temple()
  const front=glove(),left=ear(-1),right=ear(1)
  const hand=tick>=9&&tick<=11
  const target=144-40*c+(volumetric?65:55)*s
  const fall=hand ? [21,-4,12][tick-9] : 0
  const offset=hand ? target-120+[-11,1,13][tick-9] : 0
  const sides=c*.55+.45, rightEar=144+81*c+4*s, leftEar=144-81*c+4*s
  const cx=144+(volumetric?70:55)*s
  const bob=7+3*Math.sin(tick*.62)
  let y,fw,fd,fs,eyeShell,fringe,bangs,base,templeShell,hasTemple,hasHat,hasHand,hasLock,hasSide,hasFeatures
  function scan(height) {
    y=height
    ;[fw,fd]=section(y)
    fs=volumetric&&fw ? new Shell(c,s,fw,fd,0) : null
    eyeShell=volumetric&&y>109&&y<153 ? new Shell(c,s,81.5,73.4,0) : null
    fringe=volumetric ? new Shell(c,s,100,91,0) : null
    bangs=volumetric ? new Shell(c,s,118,97,0) : null
    templeShell=volumetric ? new Shell(c,s,89,86,0) : null
    hasTemple=temples.scan(y)
    base=144+(10+22*ramp(173,223,y))*s
    dock.scan(y); body.scan(y); behind.scan(y); left.scan(y); right.scan(y)
    hasFeatures=skin.scan(y)
    hasHat=shell.scan(y)
    hasHand=hand && front.scan(y-fall)
    hasLock=!clear&&tress.scan(y)
    hasSide=hair.scan(y)
  }
  const sample={b:0,l:-1,r:-1,mask:0,fakeL:-1,fakeR:-1}
  function hit(x) {
    const p=sample, u=x-144
    p.mask=0; p.l=p.r=p.fakeL=p.fakeR=-1
    let a,z=-999,b
    if(hasHand && (a=front.at(x-offset))!==-1) {
      p.b=a; p.mask=GLOVE
      return p
    }
    if(hasHat && (a=shell.at((x-144-40*s)/(1-.11*Math.abs(s))+144))!==-1) {
      p.b=volumetric?tint(a,0xffc066,.09*clamp((u+45)/132)):a
      return p
    }

    const disk=volumetric ? fs&&fs.hit(u) : Math.abs(x-base)<fw
    if(disk) {
      z=volumetric ? fs.z : 57
      const normal=volumetric ? (u-fs.cx)/fs.rx : (x-base)/fw
      const tx=volumetric ? fs.x : (x-cx)/sides+144
      b=faceInk(tx,y,normal,volumetric)
      if(hasFeatures&&(a=skin.at(tx-(volumetric?5*s*clamp((y-127)/29)*clamp((178-y)/14):0)))!==-1) b=a
      if(Math.abs(normal)>1-1.7/fw) b=0x311b2b
    } else {
      b=behind.at(x-14*s)
      if(b<0) {
        b=body.at(x)
        if(volumetric&&b>=0) b=tint(b,0x0c1037,.39*clamp(1-(x-25)/204))
      }
      if(b<0) b=dock.at(x)
    }
    for(const side of [-1,1]) {
      const ex=side<0?leftEar:rightEar, depth=-side*81*s+4*c
      if(Math.abs(x-ex)>22 || depth<z) continue
      a=(side<0?left:right).at(x-ex+(side<0?63:225))
      if(a>=0) {b=a; z=depth}
    }
    if(disk && y>109 && y<153) {
      const other=x>cx
      let dx
      if(volumetric) {
        if(eyeShell.hit(u) && eyeShell.z>z) dx=eyeShell.x-(other?184:104)
      } else {
        const scale=sides+(other?-1:1)*.32*s
        dx=(x-cx-(other?40:-40)*c)/scale
      }
      if(dx!==undefined) {
        eye(p,dx,y-132,lid,other)
        if(p.mask&EYE) z=volumetric?eyeShell.z:75
        if(other&&p.mask&EYE) { b=p.l; p.mask=0 }
      }
    }
    if(hasTemple) {
      const tx=volumetric?(templeShell.hit(u)&&templeShell.z>z?templeShell.x:-500):(x-144-27*s)/sides+144
      a=temples.at(tx)
      if(a!==-1) { z=volumetric?templeShell.z:81; b=volumetric?tint(a,0x19203a,.23):a; p.mask=0 }
    }
    if(hasSide) {
      const tx=volumetric?(bangs.hit(u)&&bangs.z>z?bangs.x:-500):(x-144-76*s)/sides+144
      a=hair.at(tx)
      if(a!==-1) {
        z=volumetric?bangs.z:83; b=a
        p.mask=0
      }
    }
    if(hasLock) {
      const tx=volumetric?(fringe.hit(u)&&fringe.z>z?fringe.x:-500):(x-144-66*s)/sides+144
      a=tress.at(tx-bob)
      if(a!==-1) { b=a; p.mask|=LOCK }
    }
    if(volumetric && b>=0 && Math.abs(u)>57) {
      const k=clamp((Math.abs(u)-57)/43)*clamp((134-Math.abs(u))/39)*ramp(246,195,y)
      b=u<0 ? tint(b,0x587fb8,k*.31):tint(b,0xff9135,k*.35)
    }
    p.b=b
    return p
  }
  return {kind,tick,sign,lid,reveal,scan,hit,target}
}
