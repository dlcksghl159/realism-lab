import {mesh,around} from './shapes.mjs'
import {add,tau,axes,random} from './space.mjs'

export function coast(fraction=1){
 const {facet,lathe,ring,box,pole,finish}=mesh(fraction)
 const rng=random(427571)
 function stone(x,z,r,y,w=1){
  const faces=[],n=5+Math.floor(rng()*4)
  const shade=[0x413934,0x584940,0x373433,0x674e3c,0x423836][Math.floor(rng()*5)]
  const c=[shade,12]
  // Rings share the same cross section. The lean cuts a face into the light.
  const corners=Array.from({length:n},(_,i)=>[tau*(i+.4*rng())/n,r*(.55+.5*rng()),rng()])
  const lean=r*(rng()-.5)*.88
  const center=[x+lean,y,z]
  for(let j=0;j<3;j++){
   const layer=corners.map(([a,d,k])=>{
    const u=d*[1.12,1,.66][j]
    return [x+Math.sin(a)*u+j*.5*lean,[-.58,y*(k*.4+.26),y*(.82+.19*k)][j],z+w*Math.cos(a)*u]
   })
   faces.push(layer)
   for(let i=0;i<n;i++){
    const it=(i+1)%n
    if(j){
     const prev=faces[j-1]
     facet(prev[i],prev[it],layer[i],c)
     facet(prev[it],layer[it],layer[i],c)
    }
    if(j===2)facet(layer[i],layer[it],center,c)
   }
  }
 }
 const rock=(x,z,w,h,n)=>{
   stone(x,z,w*.89,h*.86,.61)
   for(let i=0;i<n*fraction;i++){
    const a=tau*rng(), d=rng()
    const r=w*(.033+.26*rng())*(1-.62*d)
    stone(x+Math.sin(a)*w*d,z+Math.cos(a)*w*.41*d,r,h*(.78+.30*rng())*(1.1-.98*d),.94)
   }
 }
 const x=3.44,z=-29.4
 rock(x,z,5.9,1.54,109)
 rock(x+5,z-1.48,3.45,1.16,50)
 rock(x-5.5,z,.91,.52,11)
 rock(-14.31,-28.1,3.64,.88,34)
 rock(-21.3,-32.4,6.47,2.35,50)
 rock(-30,-37,7.6,2.9,46)
 rock(22,-25,3.52,2.9,31)
 const white=[0xf8e1be,13], red=[0xcd432d,13], black=[0x203034,13], lamp=[0xffbe58,14],stonework=[0x79675b,13]
 const o=[x,0,z]
 lathe(o,[[0,.9],[.68,.91],[.66,1.52],[.5,1.63,white],[.405,2.38,red],[.37,2.88,white],[.33,3.33,black],[.445,3.42],[.445,3.49],[.31,3.50],[.26,3.54,lamp],[.26,3.91,black],[.38,3.94],[.23,4.02],[.053,4.15],[.05,4.27],[0,4.30]],stonework,26)
 ring([x,3.68,z],.416,.013,black,axes.y,25,5)
 for(let i=0;i<10;i++){
   const a=tau*i/10
   pole(add(o,around(a,.415,0)),.012,3.48,3.69,black,5)
   pole(add(o,around(a,.261,0)),.013,3.49,3.95,black,5)
 }
 for(let i=0;i<3;i++)box([x-.09,1.96+.56*i,z+.46-.044*i],[.09,.17,.05],black)
 function keeper(a,c,b,w){
  box([a,b+.09,c],[w,.75,.78],white)
  for(let side of [-1,1]){
   const d=.46*side, col=[0x5c3125,13]
   const A=[a-w*.57,b+.462,c+d],B=[a+w*.57,b+.462,c+d],C=[a+w*.57,b+.76,c],D=[a-w*.57,b+.76,c]
   facet(A,B,C,col)
   facet(A,C,D,col)
   facet(A,D,[a-.57*w,b+.456,c],white)
   facet(B,C,[a+.57*w,b+.456,c],white)
   box([a+w*.27*side,b+.137,c+.396],[.182,.19,.027],black)
   box([a+w*.27*side,b+.137,c+.416],[.137,.157,.021],lamp)
  }
  box([a,b+.018,c+.398],[.159,.35,.03],black)
  box([a+.3,b+.75,c-.14],[.105,.37,.117],stonework)
 }
 keeper(x+1.47,z+.11,1.39,1.47)
 keeper(x+2.82,z+.23,1.235,.91)
 keeper(x-1.26,z-.46,1.35,.92)
 return finish()
}

// A small migrating flock alternates glides and wing beats.
export function birds(time){
 const {facet,finish}=mesh(),c=[0x372d2a,13]
 for(let i=0;i<6;i++){
  const t=tau*time/8
  const phase=t+i*.47
  const p=[-10.2+2.61*Math.cos(phase)-i*.44,3.44+.43*Math.sin(phase*2)+.35*Math.cos(3.722*i),-17.3+2.13*Math.sin(phase)+i*.71]
  const k=.17+.034*Math.cos(6*i+1)
  for(const sign of [-1,1]){
    const flap=.36+.52*Math.sin(12*t+i*1.18)*Math.max(0,Math.sin(t+i))
    const root=add(p,[.02,0,.04])
    const elbow=add(p,[sign*k*.67,k*(.35+.6*flap),-.08])
    const tip=add(p,[sign*k*1.58,k*(flap-.04),-.01])
    const back=add(p,[sign*k*.6,k*(flap*.62+.16),.032])
    facet(root,elbow,back,c);facet(elbow,tip,back,c)
    facet(root,elbow,add(p,[0,-.04,-.05]),c)
  }
 }
 return finish()
}
