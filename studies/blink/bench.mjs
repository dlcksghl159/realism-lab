// Integrate premultiplied passes. One returned crop contains both aims.
// The changed eye stays inside x=[42,186), y=[108,153) in 288-unit space.
// Each of four quadrants in a pixel accumulates
//  0..3    eye, covered eye, lash and glove sample counts
//  4..9    base and overlapping hair RGB
// 10..21   eye RGB for L/R and the covered parts of those two eyes
// 22..39   independent target, unchanged and alarm RGB for both aims.
import assert from 'node:assert/strict'
import { byte, light, rgb } from './ink.mjs'
import { EYE, LOCK, LASH, GLOVE } from './shot.mjs'

const step=40
export const modes=['D1','G1','D2','G2']
const draws=['target','ordinary','alarm',...modes]
export function diff(a,b) {
  return Math.max(Math.abs((a>>16)-(b>>16)),Math.abs((a>>8&255)-(b>>8&255)),Math.abs((a&255)-(b&255)))
}
function add(q,i,p,r) {
  const eye=Boolean(p.mask&EYE), fringe=eye&&Boolean(p.mask&LOCK)
  if(eye) q[i]++
  if(fringe) q[i+1]++
  if(p.mask&LASH) q[i+2]++
  if(p.mask&GLOVE) q[i+3]++
  for(let c=0;c<3;c++) {
    const shift=16-8*c, b=light[p.b>>shift&255]
    q[i+4+c]+=b
    if(fringe) q[i+7+c]+=b
    for(let a=0;a<2;a++) {
      const slot=i+c+3*a
      // Independent visible-material choice at the current fine sample.
      let target=b, plain=b
      if(eye) {
        const e=light[(a?p.r:p.l)>>shift&255]
        if(fringe) target=b+r*(e-b)
        else plain=target=e
        // The two alternatives before resolve. Check per-sample order.
        const top=fringe?1-r:0
        const duplicate=b*top+e*(1-top)
        const opacity=fringe?r:1
        const group=e*opacity+b*(1-opacity)
        if(Math.abs(target-duplicate)>1e-12 || Math.abs(target-group)>1e-12)
          throw Error('Fine-sample order mismatch')
        q[slot+10]+=e
        if(fringe) q[slot+16]+=e
      }
      q[slot+22]+=target
      q[slot+28]+=plain
      let alarm=target
      if(eye&&p.fakeL>=0) {
        const bad=light[(a?p.fakeR:p.fakeL)>>shift&255]
        alarm=fringe?b+r*(bad-b):bad
      }
      q[slot+34]+=alarm
    }
  }
}
function over(q,k,c,aim,inv,h) {
  // Inputs have already been resolved to one cell. Each call returns two
  // linear-light values, the duplicate and the isolated eye group.
  const i=k+c, j=i+aim*3
  const base=q[i+4]*inv, eyeAlpha=q[k]*inv, eye=q[j+10]*inv
  const hairAlpha=q[k+1]*inv*h
  const hair=q[i+7]*inv*h
  const covered=q[j+16]*inv
  const complete=eye+(1-eyeAlpha)*base
  duplicate=hair+(1-hairAlpha)*complete
  group=(eye-h*covered)+(1-eyeAlpha+hairAlpha)*base
}
let duplicate,group // synchronous scratch values
function toPixel(q,k,aim,channel,inv) {
  const i=k+channel+aim*3
  return rgb(byte(q[i]*inv),byte(q[i+1]*inv),byte(q[i+2]*inv))
}
export function render(scene,size,n=8,witness=false) {
  assert.ok(size===288||size===96)
  assert.ok(n===8||n===16)
  const div=288/size, width=144/div,height=45/div,left=42/div,top=108/div
  const inv=1/(n*n), h=1-scene.reveal
  const data=Object.fromEntries(draws.map(key=>[key,[new Uint32Array(width*height),new Uint32Array(width*height)]]))
  const flags=new Uint8Array(width*height)
  const rows=new Float64Array(width*step*4), sum=new Float64Array(step), col=new Float64Array(12)
  const cells=witness?new Float64Array(height*rows.length):null
  for(let y=0;y<height;y++) {
    rows.fill(0)
    for(let dy=0;dy<n;dy++) {
      scene.scan((top+y+(dy+.5)/n)*div)
      const half=dy>=n/2?2:0
      for(let x=0;x<width;x++) for(let dx=0;dx<n;dx++) {
        const p=scene.hit((left+x+(dx+.5)/n)*div)
        if(p.b<0 || (p.mask&EYE)&&(p.l<0||p.r<0)) throw Error('Unpainted sample')
        const k=step*(x*4+half+(dx>=n/2?1:0))
        add(rows,k,p,scene.reveal)
      }
    }
    if(cells) cells.set(rows,y*rows.length)
    for(let x=0;x<width;x++) {
      const i=y*width+x, off=x*step*4
      for(let j=0;j<step;j++) {
        const k=off+j
        sum[j]=rows[k]+rows[k+step]+rows[k+2*step]+rows[k+3*step]
      }
      if(sum[1]) flags[i]|=LOCK
      if(sum[2]===n*n) flags[i]|=LASH
      if(sum[3]===n*n) flags[i]|=GLOVE
      if(sum[0]) {
        flags[i]|=EYE
        if(x===0||x===width-1||y===0||y===height-1) throw Error('The changed eye touches the crop')
      }
      for(let a=0;a<2;a++) {
        data.target[a][i]=toPixel(sum,0,a,22,inv)
        data.ordinary[a][i]=toPixel(sum,0,a,28,inv)
        data.alarm[a][i]=toPixel(sum,0,a,34,inv)
        col.fill(0)
        for(let c=0;c<3;c++) {
          over(sum,0,c,a,inv,h)
          col[c]=duplicate
          col[c+3]=group
          for(let b=0;b<4;b++) {
            over(rows,off+b*step,c,a,inv*4,h)
            col[c+6]+=duplicate*.25
            col[c+9]+=group*.25
          }
        }
        for(let m=0;m<4;m++) {
          const j=m*3
          data[modes[m]][a][i]=rgb(byte(col[j]),byte(col[j+1]),byte(col[j+2]))
        }
      }
    }
  }
  return {data,flags,left,top,width,height,cells}
}
export function measurements(f) {
  const {data,flags}=f, n=flags.length
  const check={eye:0,area:0,lashes:0,glove:0,alarm:0}
  const guard=Object.fromEntries(['target',...modes].map(k=>[k,{change:0,behind:0}]))
  const aims=[0,1].map(()=>Object.fromEntries(['ordinary',...modes].map(k=>[k,{total:0,peak:0,pixel:-1}])))
  for(let i=0;i<n;i++) {
    const flag=flags[i]
    if(flag&EYE) check.eye++
    if(flag&LASH) check.lashes++
    if(flag&GLOVE) check.glove++
    if(flag&LOCK) check.area++
    if(data.alarm[0][i]!==data.alarm[1][i]) check.alarm++
    for(const k in guard) {
      if(data[k][0][i]!==data[k][1][i]) {
        guard[k].change++
        if(flag&(LASH|GLOVE)) guard[k].behind++
      }
    }
    for(let a=0;a<2;a++) for(const key in aims[a]) {
      const delta=diff(data[key][a][i],data.target[a][i])
      if(!(flag&LOCK)) {
        if(key==='ordinary') assert.equal(delta,0)
        continue
      }
      const rec=aims[a][key]
      rec.total+=delta
      if(delta>rec.peak) {rec.peak=delta; rec.pixel=i}
    }
  }
  return {check,guard,aims}
}
export function screenXY(f,i) {
  return i===-1?[-1,-1]:[f.left+i%f.width,f.top+Math.floor(i/f.width)]
}
export function cellProof(f,i,a) {
  const proof=[]
  for(let j=0;j<4;j++) {
    const k=step*(i*4+j),q=f.cells
    const color=p=>[0,1,2].map(c=>+q[k+p+c].toFixed(10))
    proof.push([q[k],q[k+1],...color(4),...color(7),...color(10+a*3),...color(16+a*3)])
  }
  return proof
}
