// Recreate one labeled plate from the locked art and recorded exposures.
// Drawings and comparison pixels are generated directly in memory.
import { readFileSync,writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { shot,EYE,LOCK } from './shot.mjs'
import { light,byte,rgb } from './ink.mjs'
import { diff,render } from './bench.mjs'
import { png } from './png.mjs'

const here=new URL('./',import.meta.url)
const get=name=>readFileSync(new URL(name,here),'utf8').replaceAll('\r\n','\n')
const sha=v=>createHash('sha256').update(v).digest('hex')
const rows=get('fine.tsv').trim().split('\n').map(r=>r.split('\t'))
const example=m=>rows.find(r=>r.slice(0,4).join('/')==='paint/96/-1/'+m).slice(4,10).map(Number)
const W=1000,H=688, picture=Buffer.alloc(W*H*3)
const sand=0xffdc99,snow=0xf6e8d8,mist=0xb7c3cf,border=0x4c5064,accent=0xe98753
function rect(x,y,w,h,c) {
  for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) {
    const k=3*(j*W+i)
    picture[k]=c>>16; picture[k+1]=c>>8; picture[k+2]=c
  }
}
// Five-column hand-lettering.
const alphabet={
 A:'0e11111f111111', B:'1e11111e11111e', C:'0f10101010100f', D:'1e11111111111e',
 E:'1f10101e10101f', F:'1f10101e101010', G:'0f10101311110f', H:'1111111f111111',
 I:'0e04040404040e', J:'0702020212120c', K:'11121418141211', L:'1010101010101f',
 M:'111b1515111111', N:'11191915131311', O:'0e11111111110e', P:'1e11111e101010',
 Q:'0e11111115120d', R:'1e11111e141211', S:'0f10100e01011e', T:'1f040404040404',
 U:'1111111111110e', V:'11111111110a04', W:'1111111515150a', X:'11110a040a1111',
 Y:'11110a04040404', Z:'1f01020408101f', 0:'0e11131519110e', 1:'040c040404040e',
 2:'0e11010204081f', 3:'1e01010e01011e', 4:'02060a121f0202', 5:'1f10101e01011e',
 6:'0e10101e11110e', 7:'1f010204080808', 8:'0e11110e11110e', 9:'0e11110f01010e',
 '-':'0000001f000000','/':'01010204081010','.':'00000000000404',' ':'00000000000000'
}
function text(x,y,word,color=snow,center=false) {
  if(center) x-=word.length*6-1
  for(const letter of word) {
    const glyph=alphabet[letter]
    for(let j=0;j<7;j++) {
      const bits=parseInt(glyph.slice(j*2,j*2+2),16)
      for(let i=0;i<5;i++) if((bits>>(4-i))&1) rect(x+2*i,y+j*2,2,2,color)
    }
    x+=12
  }
}
function portrait(x0,y0,type,tick,sign,w) {
  const scene=shot(type,tick,sign),sum=new Float64Array(3*w),n=8
  const crop=render(scene,w)
  for(let y=0;y<w;y++) {
    sum.fill(0)
    for(let sy=0;sy<n;sy++) {
      scene.scan((y+(sy+.5)/n)*288/w)
      for(let sx=0;sx<w*n;sx++) {
        const p=scene.hit((sx+.5)*288/(w*n)),x=Math.floor(sx/n)
        const k=p.mask&EYE?p.mask&LOCK?scene.reveal:1:0
        for(let c=0;c<3;c++) {
          const offset=16-8*c
          const b=light[p.b>>offset&255],e=light[p.r>>offset&255]
          sum[3*x+c]+=b+(e-b)*k
        }
      }
    }
    for(let x=0;x<w;x++) {
      const p=3*x
      let color=rgb(byte(sum[p]/64),byte(sum[p+1]/64),byte(sum[p+2]/64))
      const tx=x-crop.left,ty=y-crop.top
      if(tx>=0&&tx<crop.width&&ty>=0&&ty<crop.height) {
        const target=crop.data.target[1][ty*crop.width+tx]
        assert.ok(diff(target,color)<=1)
        color=target
      }
      rect(x+x0,y+y0,1,1,color)
    }
  }
}
rect(0,0,W,H,0x171728)
text(28,20,'PAINTED 2D',snow)
text(246,20,'288 PX',mist)
text(500,20,'REVERSE TURN / 96 PX',sand,true)
text(684,20,'CURVED 3D',snow)
text(902,20,'288 PX',mist)
portrait(28,48,'paint',0,1,288)
portrait(684,48,'round',8,1,288)
for(let i=0;i<3;i++) {
  const x=341+111*i
  portrait(x,48,'paint',[2,5,9][i],-1,96)
  portrait(x,240,'round',[2,5,9][i],-1,96)
  text(x+48,169,['OPEN','BLINK','GLOVE'][i],snow,true)
  text(x+48,199,['02','05','09'][i],sand,true)
  rect(x+9,151,78,1,border)
  rect(x+9,229,78,1,border)
}
rect(28,357,944,1,border)
const keys=['ordinary','D1','G1','D2','target']
for(const [i,label] of ['OPAQUE','DUPLICATE','GROUP','DUPLICATE 2X','REFERENCE'].entries()) {
  text(112+194*i,374,label,i===3?sand:snow,true)
}
for(const [j,key] of ['G1','D1'].entries()) {
  const [frame,aim,total,px,py,miss]=example(key)
  assert.equal(aim,1)
  const f=render(shot('paint',frame,-1),96)
  const left=[20,14][j], top=38, y0=405+142*j
  const pin=(py-f.top)*f.width+px-f.left
  assert.equal(diff(f.data[key][aim][pin],f.data.target[aim][pin]),miss)
  for(let i=0;i<keys.length;i++) {
    const x0=24+194*i
    for(let y=0;y<11;y++) for(let x=0;x<22;x++) {
      const color=f.data[keys[i]][aim][(top+y-f.top)*f.width+left+x-f.left]
      rect(x0+8*x,y0+8*y,8,8,color)
    }
    const x=x0+8*(px-left),y=y0+8*(py-top)
    rect(x,y0-6,8,5,sand)
    rect(x0-6,y,5,8,sand)
  }
  for(let i=0;i<keys.length;i++) {
    const x=24+194*i, color=f.data[keys[i]][aim][pin]
    const error=diff(color,f.data.target[aim][pin])
    const label=i===0?'POSE 0'+frame:i===4?px+' / '+py:'ERROR '+error
    const tone=keys[i]===key?sand:mist
    rect(x,y0+99,37,24,border)
    rect(x+1,y0+100,35,22,color)
    text(x+51,y0+104,label,tone)
  }
}
const bytes=png(W,H,picture)
const ledger=JSON.stringify({width:W,height:H,
  files:{'plate.mjs':sha(get('plate.mjs')),'png.mjs':sha(get('png.mjs')),'lantern.png':sha(bytes)}},null,2)+'\n'
const option=process.argv[2]??'--check'
if(option==='--preview') console.log('png>>'+bytes.toString('base64'))
else {
  assert.ok(['--record','--check'].includes(option))
  for(const [name,data] of [['lantern.png',bytes],['plate.json',ledger]]) {
    if(option==='--record') writeFileSync(new URL(name,here),data)
    else assert.equal(sha(name==='plate.json'?get(name):readFileSync(new URL(name,here))),sha(data))
    console.log(option==='--record'?'Wrote':'Matched',name)
  }
}
