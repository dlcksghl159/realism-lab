import { POSTS } from "./model.mjs"

const tau=Math.PI*2
const iron=0x273644, dark=0x182339, oxide=0x99462b, copper=0xd68847
const cream=0xffe5b0, red=0xe55c29, gold=0xffae3b, teal=0x396361
const add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k)
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const norm=p=>p.map(x=>x/Math.hypot(...p))
const ring=(r,y,a)=>[r*Math.sin(a),y,-r*Math.cos(a)]

// A flanged iron tide staff with enamel bands, service ladder and caged light.
export function stationMesh() {
  const vertices=[]
  let center,scale
  function vertex(p,n,col,kind) {
    const [x,y,z]=add(center,p,scale)
    vertices.push(x,y,z,...n,(col>>16)/255,(col>>8&255)/255,(col&255)/255,kind)
  }
  function tube(a,b,r,s,col,steps=10,kind=0) {
    const v=add(b,a,-1), axis=norm(v)
    const right=norm(cross(axis,Math.abs(axis[2])<.9?[0,0,1]:[0,1,0]))
    const up=cross(right,axis)
    const slope=(r-s)/Math.hypot(...v)
    function edge(i) {
      const angle=tau*i/steps
      const d=add(right.map(x=>x*Math.cos(angle)),up,Math.sin(angle))
      return [add(a,d,r),add(b,d,s),norm(add(d,axis,slope))]
    }
    const reverse=axis.map(x=>-x)
    let [a0,b0,n0]=edge(0)
    for(let i=1;i<=steps;i++) {
      const [a1,b1,n1]=edge(i)
      vertex(a0,n0,col,kind); vertex(b0,n0,col,kind); vertex(b1,n1,col,kind)
      vertex(a0,n0,col,kind); vertex(b1,n1,col,kind); vertex(a1,n1,col,kind)
      if(r>.12){
        vertex(a,reverse,col,kind); vertex(a0,reverse,col,kind); vertex(a1,reverse,col,kind)
      }
      if(s>.12){
        vertex(b,axis,col,kind); vertex(b1,axis,col,kind); vertex(b0,axis,col,kind)
      }
      a0=a1; b0=b1; n0=n1
    }
  }
  const rod=(a,b,w,col=iron)=>tube(a,b,w,w,col,6)
  const shaft=(y,Y,r,s,col,kind=1)=>tube([0,y,0],[0,Y,0],r,s,col,28,kind)
  function rim(y,r,w,col,steps=16) {
    for(let i=0;i<steps;i++)
      rod(ring(r,y,tau*i/steps),ring(r,y,tau*(i+1)/steps),w,col)
  }
  function gauge(angle,base,top,radius,width) {
    const d=ring(1,0,angle), across=ring(1,0,angle+Math.PI/2)
    for(const [x,y] of [[0,base],[1,base],[1,top],[0,base],[1,top],[0,top]]) {
      vertex(add(ring(radius,y,angle),across,(x-.5)*width),d,cream,4+x)
    }
  }
  function pile(paint,full) {
    shaft(-3,2.57,.99,.9,teal)
    shaft(2.56,2.85,.93,.93,oxide)
    shaft(2.83,3.05,1,1,dark)
    shaft(3.04,3.21,.93,.72,copper)
    shaft(3.20,3.45,.73,.73,iron)
    shaft(3.4,4.5,.71,.69,paint)
    shaft(4.5,5.46,.69,.68,cream)
    shaft(5.46,6.88,.68,.63,paint)
    for(const [h,r] of [[1.66,1],[2.58,.94],[3.34,.78],[6.34,.74]])
      shaft(h,h+.09,r,r,iron)
    for(let i=0;i<12;i++) {
      const a=tau*i/12
      const rib=ring(1.01,-2.1,a)
      rod(rib,ring(.925,2.74,a),.045,i%2?oxide:iron)
      const stud=ring(.84,3.11,a)
      rod(stud,add(stud,[0,.12,0]),.054,dark)
    }
    gauge(.35,-1.95,2.62,1.078,.49)
    gauge(-.91,-1.95,2.62,1.078,.49)
    if(full){
      for(const h of [1.78,1.94,2.08])rim(h,.98,.075,0x805136,20)
      // Offset hand rails and individual rungs.
      for (const x of [-1.11,-.63]) {
        for(const y of [2.22,3.53,5.51,6.5])
          rod([x,y,-.79],[-.48,y,-.23],.046,oxide)
        rod([x,-1.74,-.79],[x,7.96,-.79],.048,copper)
      }
      for(let k=0;k<24;k++)
        rod([-1.11,-1.46+k*.39,-.79],[-.63,-1.46+k*.39,-.79],.038,iron)
    }
  }
  function deck(paint,full) {
    const radius=full?1.87:1.43
    for(let i=0;i<8;i++) {
      const a=i*tau/8
      rod(ring(.6,5.76,a),ring(radius-.13,6.88,a),.087,iron)
      rod(ring(radius-.07,7.05,a),ring(radius-.07,8.2,a),.039,paint)
      if(i%2===0) rod(ring(radius-.07,8.21,a),ring(radius-.07,8.31,a),.069,copper)
    }
    shaft(6.78,6.97,radius,radius,dark)
    shaft(6.96,7.12,radius+.05,radius+.05,paint)
    shaft(7.10,7.21,radius,radius,0x9d6d50)
    rim(7.67,radius-.07,.024,iron,8)
    rim(8.22,radius-.07,.052,paint,8)
    if (full) {
      rod([-.9,7.2,.61],[-.9,10.64,.61],.037,iron)
      rod([-.9,10.61,.61],[-.9,10.87,.61],.06,cream)
      rod([-.9,10.1,.61],[.05,8.32,.5],.016,dark)
      rod([.8,7.2,-.53],[1.28,8.75,-.6],.05,iron)
      rod([1.26,8.74,-.6],[1.26,9.12,-.6],.08,copper)
    }
  }
  for(const [i,[x,z,size]] of POSTS.entries()) {
    center=[x,0,z]
    scale=size
    const paint=i===1?gold:red
    pile(paint,!i)
    deck(paint,!i)
    shaft(7.2,8.45,.75,.54,cream)
    shaft(8.43,8.91,.56,.56,paint)
    shaft(8.9,9.07,.76,.76,dark)
    shaft(9.04,9.97,.505,.505,0xffc859,3)
    for(let j=0;j<8;j++)
      rod(ring(.59,9.04,j*tau/8),ring(.59,10,j*tau/8),.037,iron)
    shaft(9.94,10.05,.78,.78,oxide)
    shaft(10.04,10.47,.78,.23,paint)
    shaft(10.45,10.66,.24,.22,iron)
    rod([0,10.65,0],[0,11.55,0],.051,copper)
    shaft(11.2,11.36,.136,.105,gold)
  }
  return new Float32Array(vertices)
}
