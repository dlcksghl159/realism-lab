import {grip} from './perch.mjs'
import {Float32BufferAttribute,Group,Mesh} from 'three'
import {Fabric,V,rng,clamp,sample,loft,TAU,mix,blend,tone,smooth} from './form.mjs'

// Height, front and back x, lateral radius. The two volumes overlap at the collar.
const torso=loft([
 [-7,18.8,19.1,.14],[-4,12,24.7,6.9],[0,4.2,27.4,11.6],[5,-5.4,30.1,16.1],
 [12,-11.5,32.3,19],[23,-16.1,33.1,21.5],[34,-18.9,31,21.7],[44,-18.7,27.5,20.6],
 [53,-16.6,23.4,18.6],[59,-16.8,19,17.3],[65,-17.8,15.6,16.5],
 [71,-13,9.1,9.8],[73,-6.3,-5.8,.35]
])
const skull=loft([
 [55.5,-4.4,-4,.21],[57,-12,5,9.4],[60,-18.3,10.8,13.4],
 [64,-21.1,13.4,16.6],[68,-22.3,14.5,18.2],[72,-25.2,14.2,18.6],
 [75,-28.8,13.5,18.45],[78,-27.9,12.5,17.7],[81,-25.5,10.8,16.4],
 [84,-22.1,8.6,14.4],[87,-16.9,4.5,10.6],[88.8,-11.3,-.9,5.8],[89.6,-6.2,-5.8,.25]
])

const blueTop=0x12576a, dark=0x132138
function plumage(p,head) {
  const {x,y}=p, z=Math.abs(p.z)
  if(!head){
    const mask=x-(.6-.29*(y-40))
    const chin=(y-59)-.81*z
    if(mask>0){
      const k=Math.abs(z)/18
      return [blend(0x0cbccb,0x104a60,smooth(.26,1,k)),.82]
    }
    if(chin>0 && x< -10)return [0xfaede0,0]
    const pale=clamp((27-y)*.021+.27*smooth(8,19,z))
    return [blend(blend(0xb7570c,0xdf6916,clamp((y-13)*.026)),0xffd586,pale),.03]
  }
  const eye=Math.hypot((x+15.25)*.69,y-77.27)
  const band=75.82-.29*(x+15)
  const e=eye<3.58&&z>10
  if(e)return [blend(0x0b1317,0x29272b,(eye-2)/2),.08]
  const stripe= y-band
  if(x< -15 && stripe>-1.7 && stripe<1.85 && z>4.3 && z<16)
    return [x< -23?0x422222:z<12.5?0xcb6a2a:0xffdec8,.04]
  if(stripe>1.5 || x>6&&z<10){
    const k=clamp((y-66)*.04)
    return [blend(0x033846,blueTop,k),.76]
  }
  if(stripe>=-4.28&&x> -16.5&&x<-1.97&&z>11){
    const bottom=clamp((stripe+3.6)/5)
    return [blend(0xf99419,0xca4f17,bottom),.06]
  }
  if(stripe>=-5.48&&stripe<1.45&&x> -4.2&&x<13.9&&z>4.75)
    return [0xfff4e1,.03]
  if(x< -10.7 && y<71.75-z*.69 && z<10.8&&y>60.3)return [0xfff6df,0]
  if(x< -21 && z<9.4 && y<73)return [0xfff6db,.03]
  if(y<62.4&&x< -3)return [0xc36b25,.05]
  return [blend(0x008baf,0x07576a,clamp((x+15)/20)),.86]
}

function coverage(f,shape,head,random,detail){
  // The dense continuous undercoat keeps the silhouette closed between vanes.
  const span=shape.top-shape.bottom
  f.grid(72,60,(u,v)=>{
    const {p,n}=shape(u*TAU,shape.bottom+span*v)
    const [c,b]=plumage(p,head)
    f.put(p,n,tone(c,.82),u,v,0,head?.6:.3,b,.85)
  })
  const count=(head?3650:3920)*detail
  for(let k=0;k<count;k++){
    let h=random(shape.bottom+.4,shape.top-.2),a=random(0,TAU)
    const at=shape(a,h)
    const side= a<=Math.PI?1:-1
    let {p:q}=at
    const width=shape(Math.PI*.5,h).p.z
    if(width<1||random()>(width+2)/16){k--;continue}
    const [c,b]=plumage(q,head)
    const eye=Math.hypot((q.x+15.25)*.82,q.y-77.27)
    if(head&&eye<3.58&&Math.abs(q.z)>11)continue
    const crown=head&&(q.y>78.12-.25*(q.x+18))&&b>.6
    const az=side*a
    const lon=Math.sin(az)
    const tilt=head?clamp(.4+.45*lon+(h-78)*.012,.17,.95):clamp(lon*.39+.13+(h-32)*.005,0,.70)
    const along=(head?random(2.6,5.1):random(4.2,8.3))*(.78+.4*detail)
    const ca=clamp(tilt+random(-.19,.19),-.25,1)*side
    const ha=-Math.sqrt(1-ca*ca)
    const rad0=Math.max(width,4), dh=along*ha*clamp(Math.hypot(at.n.x,at.n.z),.16,1)
    const da=along*ca/(rad0*1.09)
    const off=(head?random(.53,1.04):random(.61,1.17))*(1.15-.15*detail)
    const seed=random()
    const grey=random(.878,1.087)
    const tint=tone(c,grey)
    const lift=random(.26,1.05)*(head?.77:1)
    // Roots sit below the skin. Tips lift toward the tail.
    const type=crown?5:1
    const update=(v)=>{
      const d=v-.49
      const sh=shape(a+d*da,clamp(h+d*dh,shape.bottom+.05,shape.top-.06),
        (v-.2)*lift+.12+Math.sin(v*3)*.06)
      const tangent=V(Math.sin(a+d*da)*ca,ha,Math.cos(a+d*da)*ca)
      if(head&&h>80)tangent.x+=smooth(80,89,h)
      const across=sh.n.clone().cross(tangent).normalize()
      return {...sh,across}
    }
    let loc
    f.grid(2,3,(u,v,i)=>{
      if(i===0)loc=update(v)
      const w=(u*2-1)*mix(.74,1,Math.sin(v*2.3))
      const pos=loc.p.clone().addScaledVector(loc.across,off*w)
      pos.addScaledVector(loc.n,-.105*w*w)
      const norm=loc.n.clone().addScaledVector(loc.across,.14*w+.06*(seed-.5)).normalize()
      const ao=mix(.69,1.0,smooth(.08,.82,v))
      f.put(pos,norm,tint,u,v,type,seed,b,ao)
    },true)
  }
  // Small loose filaments follow the groom and break up broad silhouette arcs.
  const fuzz=(head?8550:18300)*detail
  for(let k=0;k<fuzz;k++){
    const h=random(shape.bottom+.3,shape.top-.16),a=random(0,TAU)
    const {p,n}=shape(a,h,random(.36,1.37))
    const [c,b]=plumage(p,head)
    const eye=Math.hypot((p.x+15.25)*.82,p.y-77.27)
    if(head&&eye<4.9&&Math.abs(p.z)>10)continue
    const axis=V((head?1.65:.31)+random(-.24,.25),head?-.52:-1.38,random(-.34,.34))
    axis.addScaledVector(n,-n.dot(axis)+random(.023,.18)).normalize()
    const across=axis.clone().cross(n).normalize()
    const tip=p.clone().addScaledVector(axis,random(1.4,head?3.48:6))
    const off=random(.021,.079),s=random()
    const shade=tone(c,random(.66,1.43))
    const first=f.pos.length/3
    f.put(p.clone().addScaledVector(across,-off),n,shade,0,0,2,s,b,.87)
    f.put(p.clone().addScaledVector(across,off),n,shade,1,0,2,s,b,.87)
    f.put(tip,n,shade,.5,1,2,s,b,1)
    f.idx.push(first,first+1,first+2)
  }
}
function face(f){
  const base=-26.8
  const line=t=>74.55-1.0*t+.26*Math.sin(t*3.7)
  for(const lower of [false,true]){
    f.surface(32,44,(u,t)=>{
      const a=u*TAU
      const width=sample([[0,6.1],[.15,4.27],[.36,3.05],[.7,1.8],[.95,.48],[1,.045]],t)[0]
      const x=base+5.5-42.95*t
      const ridge=Math.sin(a)
      const height = (lower?2.87:4.42)*Math.pow(1-t*.998,.72)
      const y=line(t)+(lower?-1:1)*(.19*(1-t)+height*(ridge<0?.1:1)*ridge)
      const z=width*Math.cos(a)*(1-.34*Math.max(0,ridge))
      return V(x,y,z)
    },(u,t,p,n)=>{
      const a=u*TAU
      const v=Math.sin(a)
      const black=blend(lower?0x171723:0x252632,0x505461,clamp(v*.7+.15*t))
      const border=(v<.01&&v>-.65)
      const color=border?blend(0xb37059,0x1e202e,smooth(.09,.43,t)):v<0?0x371b1d:black
      return [color,u,t,6,lower?.2:.77,.03,1]
    },lower)
  }
  f.tube([[-22,74.75,0,2.75],[-29,74.43,0,2.16],[-45,74.04,0,1.3],[-62,73.46,0,.05]],0x20161d,12,14,6)
  for(const side of [-1,1]){
    f.sphere(V(-30.42,76.49,side*3.45),V(1.67,.56,.45),0x100c0e,6)
    const x=-15.25,y=77.27
    const center=V(x,y,side*16.55)
    const outward=V(-.384,.135,side*.903).normalize()
    const along=V(0,1,0).cross(outward).normalize().multiplyScalar(side)
    const vertical=outward.clone().cross(along).normalize().multiplyScalar(side)
    const spot=(a,r,depth)=>{
      const j=Math.cos(a)
      const p=center.clone().addScaledVector(along,j*r*3.44)
        .addScaledVector(vertical,r*(Math.sin(a)*2.63*(1.-.27*j*j)-.11*j))
        .addScaledVector(outward,depth)
      const n=outward.clone().addScaledVector(along,j*.80*r).addScaledVector(vertical,Math.sin(a)*r*.74).normalize()
      return {p,n}
    }
    f.grid(64,14,(u,v)=>{
      const t=u*TAU,r=Math.max(.001,v)
      const {p,n}=spot(t,r,2.12-1.35*r*r)
      f.put(p,n,0x150d08,u,v,8,side<0?.12:.52,0,1)
    },side>0)
    f.grid(64,12,(u,v)=>{
      const a=u*TAU
      const lid=.14*Math.sin(a*2)+.034*Math.sin(a*29)
      const d=.8+lid+.28*Math.sin(v*8)-2.2*v*v
      const {p,n}=spot(a,.963+v*.67,d+.11)
      const ring=Math.sin(a)>0?0x503c33:0x654c30
      const c=v<.25?blend(0x241a18,ring,Math.sin(v*9)):0x152229
      f.put(p,n,c,u,v,6,.64,0,1)
    },side>0)
    // Narrow warm margin between the gape and the feathered cheek.
    f.tube([[-24.5,73.4,side*7.2,.33],[-22.5,73.38,side*10,.48],[-19,73.8,side*13.5,.14]],0x955335,7,13,6)
  }
}

function tail(f,random){
  for(let i=0;i<12;i++){
    const t=(i-5.5)/5.5,a=Math.abs(t)
    const color=blend(0x027ebc,0x102661,a*.85)
    const seed=random(),tone0=tone(color,random(.91,1.13))
    f.grid(4,11,(u,v)=>{
      const d=u*2-1
      const lateral=t*(6.5+5*v)+d*(2.37+Math.sin(v*3)*.68)
      const x=25.4+10*v+Math.sin(Math.PI*v)*1.8-a*2.7-.5*d*d
      const y=14-(43.5-3*a)*v
      const p=V(x,y,lateral),n=V(1,.27,t*.25+d*.32).normalize()
      f.put(p,n,tone0,u,v,3,seed,.91,mix(.62,.98,v))
    })
  }
}

// Long flight feathers first. The smaller coverts conceal the roots.
function folded(u,v,side) {
  const [mid,w,h,z,edge] = sample([
    [-.18,2.5,5,60.5,14.0,3.1],
    [0,4.5,9.6,52.6,20.4,3.7],
    [.18,7.35,13.82,42.6,24.11,3.91],
    [.44,12.45,13.23,25,24.05,4.46],
    [.67,19.6,11.45,10.2,21.56,4.05],
    [.90,27.5,7.4,-4.7,15.35,3.72],
    [1.1,33.88,3.9,-16.9,10,1.7],
  ],v)
  const a=u*2-1
  return V(mid+w*a,h-(4.5+1.6*a)*a*a*(1-v),side*(z-edge*a*a-.68*a))
}
function wing(f,side,random) {
  const place=(a,b,v0,v1,wide,layer,kind,color)=>{
    const seed=random(),c=tone(color,random(.88,1.09))
    const w=kind===3?4:2,h=kind===3?10:4
    f.grid(w,h,(u,t)=>{
      const v=mix(v0,v1,t),d=2*u-1
      const offset=d*wide*(.63+.37*Math.sin(Math.PI*t*.65))
      const center=mix(a,b,t)+.016*Math.sin(Math.PI*t)
      const eu=center+offset
      const p=folded(eu,v,side)
      const dx=folded(eu+.002,v,side).sub(folded(eu-.002,v,side))
      const dy=folded(eu,v+.002,side).sub(folded(eu,v-.002,side))
      const n=dy.cross(dx).normalize().multiplyScalar(side)
      p.addScaledVector(n,layer-.18*d*d+t*.63-.39)
      n.x+=d*.22
      n.y+=.1*(seed-.5)
      f.put(p,n.normalize(),c,u,t,kind,seed,.83,mix(.60,1.,smooth(.06,.82,t)))
    },side>0)
  }
  for(let i=0;i<11;i++){
    const t=i/10
    place(.20+.60*t,.22+.5*t,.20+.11*t,.97-.18*t+.049*Math.sin(t*TAU*.82),.151,.08+.33*t,3,blend(0x252837,0x103450,t))
  }
  for(let i=0;i<11;i++){
    const t=i/10
    place(.135+.689*t,.071+.846*t,.17+.036*t,.722+.121*Math.sin(3.6*t+.11),.093,.78+.23*t,3,blend(0x0ab8c5,0x1499af,t))
  }
  for(let j=0;j<5;j++){
    const n=10-j%3
    for(let i=0;i<n;i++){
      const t=(i+random(.17,.79))/n
      const v1=.525-.104*j+.067*Math.sin(t*3.6)+random(-.024,.024)
      const color=blend(0x118294,0x134a5c,t*.71)
      place(.45+(t-.5)*.86,t*.945+.015,Math.max(-.15,v1-.259),v1,.09+random(.0,.015),1.15+.185*j+random(0,.25),j===0||j===1?4:1,color)
    }
  }
}

function part(name,g,material,offset=V()){
  const mesh=new Mesh(g.finish().translate(-offset.x,-offset.y,-offset.z),material)
  mesh.position.copy(offset)
  mesh.name=name
  mesh.castShadow=mesh.receiveShadow=true
  mesh.layers.enable(1)
  return mesh
}

export function bird(mat,detail=1){
  const model=new Group()
  model.name='Alcedo'
  const body=new Fabric(),head=new Fabric(),left=new Fabric(),right=new Fabric(),rectrices=new Fabric(),legs=new Fabric()
  coverage(body,torso,false,rng(721866),detail)
  coverage(head,skull,true,rng(179096),detail)
  face(head)
  grip(legs)
  tail(rectrices,rng(385006))
  wing(left,1,rng(411302))
  wing(right,-1,rng(452566))
  const pose={
    head:part('Head',head,mat,V(-3,63,0)),
    body:part('Breast',body,mat),
    left:part('Left wing',left,mat,V(-2,49,16)),
    right:part('Right wing',right,mat,V(-2,49,-16)),
    tail:part('Tail',rectrices,mat,V(26,9,0)),
    legs:part('Feet',legs,mat),
  }
  const points=pose.body.geometry.getAttribute('position')
  const contact=new Float32Array(points.count)
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i),z=Math.abs(points.getZ(i))
    const shoulder=-6+.009*(y-41)*(y-41)+Math.max(0,41-y)*.11
    const diff=Math.hypot(Math.max(0,shoulder-x),Math.max(0,y-46),Math.max(0,5-y),Math.max(0,x-27))
    const under=.76*(1-smooth(.25,4.2,diff))*smooth(11,17,z)*(1-smooth(14,25,x-(44-y)*.18))
    const throat=.46*smooth(51,60,y)*(1-smooth(-6,8,x))
    contact[i]=Math.max(under,throat)
  }
  pose.body.geometry.setAttribute('contact',new Float32BufferAttribute(contact,1))
  model.add(...Object.values(pose))
  return {model,pose}
}
