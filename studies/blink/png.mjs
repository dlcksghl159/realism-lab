// Lossless RGB illustration. No external image or font assets.
import { deflateSync } from 'node:zlib'

function block(type,data) {
  const b=Buffer.alloc(12+data.length)
  b.writeUInt32BE(data.length)
  b.write(type,4)
  data.copy(b,8)
  let c=0xffffffff
  for (let i=4;i<b.length-4;i++) {
    c^=b[i]
    for(let k=0;k<8;k++) c=(c&1?(c>>>1)^0xedb88320:(c>>>1))
  }
  b.writeUInt32BE((~c)>>>0,b.length-4)
  return b
}

export function png(width,height,pixels) {
  const h=Buffer.alloc(13)
  h.writeUInt32BE(width); h.writeUInt32BE(height,4); h[8]=8; h[9]=2
  const row=width*3,bytes=Buffer.alloc((row+1)*height)
  for(let y=0;y<height;y++) {
    const i=y*(row+1)
    bytes[i]=1
    for(let j=0;j<row;j++) bytes[i+1+j]=pixels[y*row+j]-(j>=3?pixels[y*row+j-3]:0)
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),block('IHDR',h),
    block('IDAT',deflateSync(bytes,{level:9})),block('IEND',Buffer.alloc(0))])
}
