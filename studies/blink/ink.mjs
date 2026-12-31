// A tiny scanline painter. Paths are in the artist's local coordinates.
// Each scanline caches its crossings, then accepts any horizontal sample order.
export const clamp = a => Math.min(1,Math.max(0,a))
export const ramp = (a,b,x) => clamp((x-a)/(b-a))
export const light = Float64Array.from({length:256},(_,i) => {
  const c=i/255
  return c<=.04045 ? c/12.92 : ((c+.055)/1.055)**2.4
})
export function byte(v) {
  return Math.round(255*clamp(v<=.0031308 ? 12.92*v : 1.055*v**(1/2.4)-.055))
}
export function rgb(r,g,b) {
  return r<<16|g<<8|b
}

// These are palette ramps in the artwork. All layer compositing uses linear light.
export function tint(a,b,t) {
  t=clamp(t)
  const s=1-t
  return rgb(Math.round((a>>16)*s+(b>>16)*t),Math.round((a>>8&255)*s+(b>>8&255)*t),
    Math.round((a&255)*s+(b&255)*t))
}
const parse = p => typeof p==='string' ? parseInt(p,16) : p
export const grad = (a,b,y0,y1,k=0) => {
  a=parse(a); b=parse(b)
  return (x,y) => tint(a,b,(y-y0+k*(x-144))/(y1-y0))
}

function flatten(d) {
  const tokens=d.match(/[MLCQZ]|-?(?:\d+\.)?\d+/g)
  let i=0, op, paths=[], line, x,y
  const num=()=>Number(tokens[i++])
  while(i<tokens.length) {
    if (/[MLCQZ]/.test(tokens[i])) op=tokens[i++]
    if (op==='M') {
      paths.push(line=[])
      line.push([x=num(),y=num()])
      op='L'
    } else if(op==='L') line.push([x=num(),y=num()])
    else if(op==='Z') op=''
    else if(op==='Q'||op==='C') {
      const a=num(),b=num(),c=num(),e=num(), X=op==='C'?num():c, Y=op==='C'?num():e
      const n=Math.max(6,Math.min(36,Math.ceil((Math.abs(x-a)+Math.abs(y-b)+Math.abs(X-a)+Math.abs(Y-b))/6)))
      for(let j=1;j<=n;j++) {
        const t=j/n,s=1-t
        line.push(op==='Q' ? [s*s*x+2*s*t*a+t*t*X,s*s*y+2*s*t*b+t*t*Y] :
          [s*s*s*x+3*s*s*t*a+3*s*t*t*c+t*t*t*X,s*s*s*y+3*s*s*t*b+3*s*t*t*e+t*t*t*Y])
      }
      x=X; y=Y
    } else throw Error('Unknown command '+op+' in '+d)
  }
  for (const row of paths) if(row.flat().some(v=>!Number.isFinite(v))) throw Error('Bad path '+d)
  return paths
}

export class Sheet {
  constructor(build) {
    this.shapes=[]
    this.active=[]
    const polygon=(color,parts)=>{
      const edges=[]
      let top=Infinity,bottom=-Infinity
      for (const points of parts) {
        let [x,y]=points.at(-1)
        for(const [u,v] of points) {
          top=Math.min(top,v); bottom=Math.max(bottom,v)
          if(v!==y) edges.push([Math.min(y,v),Math.max(y,v),y<v?x:u,(u-x)/(v-y)])
          x=u; y=v
        }
      }
      this.shapes.push({top,bottom,edges,color:parse(color)})
    }
    const fill=(color,d)=>polygon(color,flatten(d))
    const oval=(color,x,y,a,b=a,deg=0)=>{
      const cs=Math.cos(deg*Math.PI/180),sn=Math.sin(deg*Math.PI/180)
      const n=Math.max(20,Math.ceil(Math.max(a,b)*1.1))
      polygon(color,[Array.from({length:n},(_,i)=>{
        const t=Math.PI*2*i/n,dx=a*Math.cos(t),dy=b*Math.sin(t)
        return [x+dx*cs-dy*sn,y+dy*cs+dx*sn]
      })])
    }
    const line=(color,w,d)=> {
      for(const points of flatten(d)) {
        const band=points.map(([x,y],i)=>{
          const [x0,y0]=points[i-1]||points[i],[x1,y1]=points[i+1]||points[i]
          const a=y1-y0,b=x0-x1,s=w*.5/(Math.hypot(a,b)||1)
          return [[x+s*a,y+s*b],[x-s*a,y-s*b]]
        })
        polygon(color,[[...band.map(p=>p[0]),...band.reverse().map(p=>p[1])]])
      }
    }
    build({fill,oval,line})
  }
  scan(y) {
    const active=this.active
    this.y=y
    active.length=0
    for (const s of this.shapes) {
      if (y<s.top||y>=s.bottom) continue
      const xs=[]
      for(const [lo,hi,x,k] of s.edges) if (y>=lo&&y<hi) xs.push(x+(y-lo)*k)
      if(xs.length%2) throw Error('Unpaired crossings at '+y)
      if(xs.length>2) xs.sort((a,b)=>a-b)
      if(xs.length===2&&xs[0]>xs[1])xs.reverse()
      for(let i=0;i<xs.length;i+=2) active.push([xs[i],xs[i+1],s.color])
    }
    return active.length>0
  }
  at(x) {
    const s=this.active
    for(let i=s.length-1;i>=0;i--) {
      const p=s[i]
      if(x>=p[0]&&x<p[1]) return typeof p[2]==='number' ? p[2] : p[2](x,this.y)
    }
    return -1
  }
}
