import {sub,add,dot,unit,cross,mul,xyz,axes,frame,tau} from './space.mjs'

// Each mesh stores position, normal, pigment, material selector and a pair
// of local coordinates. All dimensions are in metres, including small fittings.
export function mesh(fraction=1){
 const reduced=n=>Math.min(n,Math.max(4,Math.round(n*fraction)))
 const values=[],triangles=[]
 function point(p,n,paint,u=0,v=0){
  const index=values.length/12
  const [c,m]=paint
  values.push(...p,...n,(c>>16)/255,((c>>8)&255)/255,(c&255)/255,m,u,v)
  return index
 }
 function quad(a,b,c,d){triangles.push(a,b,c,a,c,d)}
 function facet(a,b,c,paint){
  const n=unit(cross(sub(b,a),sub(c,a)))
  triangles.push(point(a,n,paint),point(b,n,paint),point(c,n,paint))
 }
 function tile(a,b,c,d,paint){
  const n=unit(cross(sub(b,a),sub(c,a)))
  quad(point(a,n,paint,0,0),point(b,n,paint,1,0),point(c,n,paint,1,1),point(d,n,paint,0,1))
 }
 function place(origin,axis=axes.y){
  return axis===axes.y?{...axes,p:origin}:frame(origin,axis,Math.abs(axis[2])>.9?axes.x:axes.z)
 }
 // Profile rows are [radius, height, optional paint on the outward segment].
 function lathe(o,rows,paint,count=52,axis=axes.y,start=0,end=tau){
  count=reduced(count)
  const base=place(o,axis)
  const dirs=Array.from({length:count+1},(_,j)=>{
    const angle=start+(end-start)*j/count
    return add(mul(base.x,Math.sin(angle)),mul(base.z,Math.cos(angle)))
  })
  for(let i=0;i<rows.length-1;i++){
   const [r,y,material=paint]=rows[i], [r1,y1]=rows[i+1]
   const a=xyz(base,[0,y,0]), b=xyz(base,[0,y1,0])
   if(Math.abs(r1-r)+Math.abs(y1-y)<.000001)continue
   for(let j=0;j<=count;j++){
     const d=dirs[j]
     const n=unit(add(mul(d,y1-y),mul(base.y,r-r1)))
     const k=point(add(a,mul(d,r)),n,material,j/count,y)
     point(add(b,mul(d,r1)),n,material,j/count,y1)
     if(j)quad(k-2,k,k+1,k-1)
   }
  }
 }
 function pole(o,r,from,to,paint,count=48,axis=axes.y){
   lathe(o,[[0,from],[r,from],[r,to],[0,to]],paint,count,axis)
 }
 function ball(o,r,paint,slices=12,ringCount=6){
   lathe(o,Array.from({length:ringCount+1},(_,i)=>{
     const a=Math.PI*(i/ringCount-.5)
     return [Math.cos(a)*r,Math.sin(a)*r]
   }),paint,slices)
 }
 function rod(a,b,r,paint,count=8){
   const d=sub(b,a)
   pole(a,r,0,Math.hypot(...d),paint,count,unit(d))
 }
 function box(o,size,paint,rotation=0){
   const cs=Math.cos(rotation),sn=Math.sin(rotation)
   const vectors=[[cs,0,-sn],axes.y,[sn,0,cs]].map((v,i)=>mul(v,size[i]*.5))
   for(let j=0;j<3;j++)for(const f of [-1,1]){
     const face=add(o,mul(vectors[j],f))
     const a=vectors[(j+1)%3], b=mul(vectors[(j+2)%3],f)
     tile(sub(sub(face,a),b),sub(add(face,a),b),add(add(face,a),b),add(sub(face,a),b),paint)
   }
 }
 function ring(o,r,wire,paint,axis=axes.y,steps=48,sides=8,start=0,end=tau){
   steps=reduced(steps);sides=reduced(sides)
   const p=place(o,axis)
   for(let i=0;i<=steps;i++){
    const a=start+(end-start)*i/steps
    const d=add(mul(p.x,Math.sin(a)),mul(p.z,Math.cos(a)))
    const center=add(p.p,mul(d,r))
    for(let j=0;j<=sides;j++){
      const b=tau*j/sides
      const n=add(mul(d,Math.cos(b)),mul(p.y,Math.sin(b)))
      const k=point(add(center,mul(n,wire)),n,paint,i/steps,j/sides)
      if(i&&j)quad(k-sides-2,k-1,k,k-sides-1)
    }
   }
 }
 // Carry the previous normal along each short bend. Avoid a singular twist
 // when a cable passes through the fixed up direction.
 function cable(path,r,paint,count=9){
   count=reduced(count)
   let normal=axes.z
   for(let i=0;i<path.length;i++){
    const tangent=unit(sub(path[Math.min(i+1,path.length-1)],path[Math.max(i-1,0)]))
    if(Math.abs(dot(tangent,normal))>.999)normal=Math.abs(tangent[0])<.7?axes.x:axes.y
    const side=unit(cross(normal,tangent))
    normal=cross(tangent,side)
    for(let j=0;j<=count;j++){
     const angle=tau*j/count
     const n=add(mul(side,Math.cos(angle)),mul(normal,Math.sin(angle)))
     const v=point(add(path[i],mul(n,r)),n,paint,i/(path.length-1),j/count)
     if(j&&i)quad(v-count-2,v-count-1,v,v-1)
    }
   }
 }
 function finish(){return {vertices:new Float32Array(values),indices:new Uint32Array(triangles)}}
 return {point,quad,facet,tile,lathe,pole,rod,ring,box,ball,cable,finish}
}

export const around=(a,r,y)=>[r*Math.sin(a),y,r*Math.cos(a)]
export const sweep=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
