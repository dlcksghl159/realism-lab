// Rendering entry for the generator and for the embedded high-resolution worker.
// The 96 px atlas stores one plain copy of the target plus all 14 study crops.
import { shot,LOCK,EYE } from '../../../studies/blink/shot.mjs'
import { render } from '../../../studies/blink/bench.mjs'
import { byte,light,rgb } from '../../../studies/blink/ink.mjs'
import { modes } from './codec.mjs'

function overlap(f) {
  let count=0,cx=0,cy=0
  for(let j=0;j<f.flags.length;j++) if(f.flags[j]&LOCK) {
    count++
    cx+=j%f.width
    cy+=Math.floor(j/f.width)
  }
  if(!count) return [f.left+f.width/2,f.top+Math.floor(f.height/2)]
  cx/=count; cy/=count
  let d=Infinity,point
  for(let j=0;j<f.flags.length;j++) if(f.flags[j]&LOCK) {
    const x=j%f.width,y=Math.floor(j/f.width)
    const distance=(x-cx)**2+(y-cy)**2
    if(distance<d){d=distance;point=[x+f.left,y+f.top]}
  }
  return point
}
export function begin(art,sign,pose,w) {
  const scene=shot(art,pose,sign)
  const left=w*14/96,top=w*36/96,width=w/2,height=w*15/96
  const sum=new Float64Array(w*3)
  function eyes() {
    const f=render(scene,w)
    const crops=new Uint32Array(14*width*height)
    for(let mode=0;mode<14;mode++) crops.set(f.data[modes[mode>>1]][mode&1],mode*width*height)
    return {crops,focus:overlap(f)}
  }
  function rows(start,end) {
    const body=new Uint32Array((end-start)*w)
    for(let y=start;y<end;y++) {
      sum.fill(0)
      const inside=y>=top&&y<top+height
      for(let sy=0;sy<8;sy++) {
        scene.scan((y+(sy+.5)/8)*288/w)
        for(let x=0;x<w;x++) {
          if(inside&&x===left){x+=width-1;continue}
          const j=x*3
          for(let sx=0;sx<8;sx++) {
            const p=scene.hit((x*8+sx+.5)*288/(w*8))
            if(p.mask&EYE) throw Error('Changed eye outside the study crop')
            sum[j]+=light[p.b>>16]
            sum[j+1]+=light[p.b>>8&255]
            sum[j+2]+=light[p.b&255]
          }
        }
      }
      for(let x=0;x<w;x++) {
        const i=x*3
        body[(y-start)*w+x]=rgb(byte(sum[i]/64),byte(sum[i+1]/64),byte(sum[i+2]/64))
      }
    }
    return body
  }
  return {eyes,rows}
}
export function draw(art,sign,pose,w=96) {
  const brush=begin(art,sign,pose,w)
  const {crops,focus}=brush.eyes(),body=brush.rows(0,w)
  const left=w*14/96,top=w*36/96,width=w/2,height=w*15/96
  const offset=(modes.indexOf('target')*2+1)*width*height
  for(let y=0;y<height;y++) {
    body.set(crops.subarray(offset+y*width,offset+(y+1)*width),(top+y)*w+left)
  }
  return {body,crops,focus}
}
