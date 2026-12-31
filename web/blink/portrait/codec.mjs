// One exact 96 px picture per head and angle plus sparse crop differences.
// Use the same walk in the packer and player. Arguments named known only
// supply the original colors when packing. Nothing here draws new pixels.
export const modes=['ordinary','D1','G1','D2','G2','target','alarm']
export const area=96*96, tile=48*15
export const id=(art,sign,pose)=>(art==='paint'?12:37)+pose*sign

// Adaptive binary arithmetic coding with a small per-context binary tree.
// Keep arithmetic in 24 bits so multiplication and division are exact enough
// in all ECMAScript runtimes. Shift only after a renormalization step.
export function range(source) {
  const all=1<<24, half=all>>1, cut=half>>1
  const counts=new Uint16Array(256*512).fill(1)
  let lo=0,hi=all,value=0,bytes=[],next=0,deferred=0,bitAt=0
  function input() {
    const t=bitAt++
    return (source[t>>3]>>(7-(t&7)))&1
  }
  function output(bit) {
    next=(next<<1)|bit
    if((++bitAt&7)===0) { bytes.push(next); next=0 }
  }
  function emit(bit) {
    output(bit)
    for(;deferred;deferred--) output(1-bit)
  }
  if(source) for(let i=0;i<24;i++) value=value*2+input()
  function word(ctx,n,x) {
    let tree=1
    for(let b=n-1;b>=0;b--) {
      const i=(ctx<<9)+(tree<<1), a=counts[i], sum=a+counts[i+1]
      const mid=lo+Math.floor((hi-lo)*a/sum)
      const one=source?(value>=mid?1:0):(x>>b)&1
      if(one) lo=mid
      else hi=mid
      counts[i+one]++
      if(sum>=32768) {
        counts[i]=(counts[i]+1)>>1
        counts[i+1]=(counts[i+1]+1)>>1
      }
      tree=tree*2+one
      for(;;) {
        let shift
        if(hi<=half) {shift=0; if(!source) emit(0)}
        else if(lo>=half) {shift=half; if(!source) emit(1)}
        else if(lo>=cut&&hi<=3*cut) {shift=cut; if(!source)deferred++}
        else break
        lo=(lo-shift)*2
        hi=(hi-shift)*2
        if(source) value=(value-shift)*2+input()
      }
    }
    return tree-(1<<n)
  }
  return {word,bytes() {
    deferred++
    emit(lo<cut?0:1)
    while(bitAt&7) output(0)
    return new Uint8Array(bytes)
  }}
}

function span(a,b) {
  return Math.abs((a>>16)-(b>>16))+Math.abs((a>>8&255)-(b>>8&255))+Math.abs((a&255)-(b&255))
}
function band(v) {return 32-Math.clz32(Math.abs(v))}

// Store green and residuals against it. Byte arithmetic wraps, preserving RGB.
function delta(word,ctx,pixel,pred) {
  const g=word(ctx,8,(pixel>>8)-(pred>>8))
  const delta=(g<<24)>>24
  const b=word(ctx+12,8,pixel-pred-delta)
  const r=word(ctx+24,8,(pixel>>16)-(pred>>16)-delta)
  return ((((pred>>16)+delta+r)&255)<<16)|((((pred>>8)+delta)&255)<<8)|((pred+delta+b)&255)
}
export function atlas() {
  return {body:new Uint32Array(area*50),crops:new Uint32Array(tile*14*50),
    focus:new Uint8Array(100)}
}

export function one(a,frame,word,pack=false) {
  const x=a.body,start=frame*area
  const copies=new Uint32Array(16)
  for(let i=start;i<start+area;i++) {
    const l=x[i-1]||0,t=x[i-96]||0,p=x[i-area]||0,pl=x[i-area-1]||0,pt=x[i-area-96]||0
    const flag=(l===pl)|((t===pt)<<1)|((l===p)<<2)|((t===p)<<3)|((l===t)<<4)
    const c=x[i]
    if(!word(flag,1,c!==p)) { x[i]=p; continue }
    copies[0]=l; copies[1]=t; copies[2]=x[i-95]; copies[3]=x[i-97]
    copies[4]=pl; copies[5]=pt; copies[6]=x[i-area+1]; copies[7]=x[i-area-95]
    copies[8]=x[i-area+96]; copies[9]=x[i-25*area]; copies[10]=x[i-2*area]
    copies[11]=x[i-2*area+1]; copies[12]=x[i-area-2]; copies[13]=x[i-area-3]
    copies[14]=x[i-2]; copies[15]=x[i-192]
    const hit=word(32+flag,5,pack?copies.indexOf(c)+1:0)
    if(hit) {x[i]=copies[hit-1];continue}
    let best=16,loss=span(c,p)
    if(pack) for(let j=0;j<16;j++) {
      const d=span(c,copies[j])
      if(d<loss) {best=j;loss=d}
    }
    const key=word(64+flag,5,best)
    const pred=key===16?p:copies[key]
    const g=word(96+band(span(l,t)+span(t,p)),8,(c>>8)-(pred>>8))
    const v=(g<<24)>>24, b=word(112+band(v),8,c-pred-v)
    const r=word(128+band(v),8,(c>>16)-(pred>>16)-v)
    x[i]=((((pred>>16)+v+r)&255)<<16)|((((pred>>8)+v)&255)<<8)|((pred+v+b)&255)
  }
  const crop=a.crops, ref=start+96*36+14
  for(let mode=0;mode<14;mode++) {
    const offset=(frame*14+mode)*tile
    let prev=0
    for(let j=0;j<tile;j++) {
      const i=offset+j, b=x[ref+96*Math.floor(j/48)+j%48]
      const above=j>=48&&crop[i-48]!==x[ref+96*(Math.floor(j/48)-1)+j%48]
      prev=word(144+mode*4+prev+2*above,1,crop[i]!==b)
      crop[i]=prev ? delta(word,201+(mode>>1),crop[i],b) : b
    }
  }
  for(let k=2*frame;k<=2*frame+1;k++) a.focus[k]=word(249,8,a.focus[k])
}
