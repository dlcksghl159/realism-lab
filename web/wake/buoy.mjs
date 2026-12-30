import {mesh,around,sweep} from './shapes.mjs'
import {add,sub,mul,unit,cross,norm,tau,axes} from './space.mjs'

const scarlet=[0xf24b2d,1], orange=[0xff6d25,1], red=[0xbe2d17,1], drum=[0xe44021,10]
const boot=[0x292a27,2], black=[0x151e1f,2], teal=[0x153b3a,1], green=[0x3b6359,3]
const brass=[0xb9894c,3], gold=[0xeac285,3], metal=[0x8e9890,4],iron=[0x43514e,4]
const white=[0xfff0c9,1],ivory=[0xe9dcba,1],glass=[0xfa9232,6],fire=[0xffab37,7]
const o=axes.p,base=y=>[0,y,0]
export function buoy(fraction=1){
 const {lathe,pole,ring,ball,rod,box,cable,finish}=mesh(fraction)
 const bolts=(n,r,y,radius=.012,paint=metal,phase=0)=>{
  for(let i=0;i<n;i++){
   const p=around((i+phase)*tau/n,r,y)
   pole(p,radius*1.4,0,.003,iron,10)
   pole(p,radius,.003,.003+.67*radius,paint,6)
  }
 }
 // Ballast, lower shell, and a replaceable rubber rubbing band.
 lathe(o,[[0,-.55],[.095,-.55],[.132,-.48],[.167,-.357],[.377,-.205,teal],[.436,-.076,boot],[.442,-.048],[.443,.025],[.451,.035],[.44,.069]],iron,64)
 lathe(o,[[.421,-.04],[.457,-.027],[.469,-.012],[.469,.048],[.456,.061],[.425,.066]],white,76)
 lathe(o,[[.446,.048],[.477,.053],[.49,.062],[.493,.069],[.493,.091],[.488,.1],[.469,.108],[.455,.108]],boot,80)
 ring(base(.068),.492,.0025,black,axes.y,78,5)
 ring(base(.092),.491,.0025,black,axes.y,78,5)
 // Bright hull over the black bumper. Raised retroreflective tape and seams.
 lathe(o,[[.38,.085],[.461,.1,red],[.468,.123,scarlet],[.461,.183,white],[.458,.221,scarlet],[.446,.259],[.431,.28],[.413,.287,red],[.4,.287],[.395,.278],[.35,.284],[0,.29]],scarlet,86)
 ring(base(.112),.467,.004,red,axes.y,82,6)
 ring(base(.279),.426,.005,orange,axes.y,76,7)
 for(let i=0;i<14;i++){
  const a=(i+.5)*tau/14
  const p=around(a,.463,.145)
  const axis=around(a,1,0)
  pole(p,.0105,0,.0045,red,10,axis)
  pole(p,.006,.004,.01,metal,6,axis)
  if(i%2===0){
   lathe(o,[[.463,.18],[.459,.222]],scarlet,3,axes.y,a-.031,a+.031)
   ring(around(a,.375,.294),.026,.0057,brass,axis,18,6)
  }
 }
 // Deck seams, cleats and lifting shackles.
 lathe(o,[[0,.272],[.326,.277],[.32,.302],[.307,.311],[.23,.311]],teal,62)
 bolts(18,.302,.311,.008,brass,.5)
 for(const side of [-1,1]){
  const x=side*.36
  box([x,.3,0],[.052,.026,.156],red)
  ring([x,.338,.004],.035,.0097,iron,axes.z,26)
  ring([x,.342,.004],.035,.0065,metal,axes.z,26)
  rod([x-.028,.316,.018],[x+.028,.316,.018],.01,brass)
  for(const s of [-1,1])pole([x,.312,s*.057],.008,0,.009,metal,6)
 }
 lathe(o,[[.288,.304],[.285,.318],[.268,.324],[.257,.333,drum],[.216,.619],[.22,.628],[.214,.659,ivory],[.202,.739],[.199,.759,scarlet],[.183,.771],[.154,.781],[.126,.781],[.125,.799],[.12,.82],[.12,.93],[.0,.93]],scarlet,82)
 ring(base(.344),.256,.004,red,axes.y,64,6)
 ring(base(.633),.218,.004,orange,axes.y,64,6)
 ring(base(.747),.202,.004,red,axes.y,64,6)
 ring(base(.799),.147,.011,brass,axes.y,52,8)
 // Service plates on the two sides.
 for(const side of [-1,1]){
   const a=side*1.57
   box(around(a,.25,.452),[.115,.104,.014],boot,a)
   box(around(a,.258,.452),[.105,.088,.005],metal,a)
   for(let i=0;i<6;i++)box([side*.262,.432+i*.008,.005],[.002,.003,.064],iron)
 }
 // The handrail frames a clear sector for the stencilled number.
 for(const a of [-1.27,1.27,Math.PI]){
   const p=r=>around(a,r[0],r[1])
   const path=[[.345,.289],[.345,.39],[.339,.45],[.27,.81],[.255,.87],[.22,.917],[.18,.939]].map(p)
   cable(path,.012,metal,12)
   pole(path[0],.025,-.01,.023,iron,14)
   pole(path[0],.021,.023,.035,brass,12)
   rod(p([.33,.502]),p([.228,.52]),.009,iron)
   rod(p([.274,.805]),p([.186,.723]),.009,brass)
   for (const r of [[.33,.5],[.277,.774]]){
     const mid=p(r)
     rod(add(mid,[0,-.011,0]),add(mid,[0,.011,0]),.0175,brass)
   }
 }
 ring(base(.841),.265,.01,metal,axes.y,56,8)
 ring(base(.838),.134,.015,iron)
 // A coiled feed cable secured to the far side of the support.
 cable(sweep(37,u=>around(3.15+u*tau*1.3,.16,.80+.109*u)),.006,black,7)
 lathe(o,[[0,.9],[.132,.9],[.146,.908],[.159,.921],[.2,.925],[.209,.933],[.208,.949],[.197,.956],[0,.956]],teal,68)
 ring(base(.934),.206,.0065,brass)
 bolts(12,.176,.956,.009,metal)
 // Lantern cap, translucent glass ridges and narrow retaining rods.
 lathe(o,[[0,.952],[.148,.954],[.157,.966],[.157,.998],[.148,1.008],[.131,1.015],[.125,1.04],[.106,1.046]],brass,56)
 ring(base(.99),.155,.004,green)
 lathe(o,[[.112,1.019],[.117,1.03],[.103,1.093,fire],[.104,1.178],[.111,1.23],[.119,1.253],[.115,1.272]],glass,50)
 for(let j=0;j<11;j++){
  const y=1.034+j*.02
  lathe(o,[[.11,y],[.128,y+.005],[.13,y+.01],[.109,y+.021]],glass,48)
 }
 for(let j=0;j<6;j++){
   const a=(j+.5)*tau/6
   rod(around(a,.145,1),around(a,.145,1.277),.006,metal,8)
   pole(around(a,.145,1.018),.009,-.014,.009,iron,7)
 }
 lathe(o,[[.1,1.255],[.143,1.255],[.159,1.267],[.169,1.274],[.169,1.285],[.154,1.296],[.111,1.324],[.068,1.334],[.062,1.344],[0,1.344]],teal,56)
 ring(base(1.29),.16,.005,gold)
 pole(o,.045,1.34,1.354,iron,32)
 pole(o,.018,1.35,1.438,brass,17)
 ball(base(1.437),.022,gold)
 rod([-.01,1.433,0],[.123,1.433,0],.007,brass)
 ring([.113,1.433,0],.016,.0039,metal,axes.z,16,6)
 // Two short tie-downs, hand splices and coir protection on the starboard eye.
 for(const side of [-1,1]){
   cable(sweep(21,f=>[side*(.36+.024*Math.sin(Math.PI*f)),.345-.01*f-.046*Math.sin(f*Math.PI),.004+.23*f]),.007,[0x8a653d,5])
   const path=sweep(38,u=>[side*(.36+.040*Math.cos(4*tau*u)),.342+.04*Math.sin(4*tau*u),.005+.056*u])
   cable(path,.006,[0xbf9256,5],6)
 }
 return finish()
}

// A sewn fabric strip follows the six simulated links. Short cubic segments
// smooth only the drawing. The last point of the strand still owns the tip.
export function pennant(path,time){
 const m=mesh()
 const n=path.length-1
 function sample(u){
  const j=Math.min(n-1,Math.floor(u*n)),f=u*n-j
  const a=path[Math.max(0,j-1)],b=path[j],c=path[j+1],d=path[Math.min(n,j+2)]
  return b.map((v,k)=>v+.5*f*(c[k]-a[k]+f*(2*a[k]-5*v+4*c[k]-d[k]+f*(3*(v-c[k])+d[k]-a[k]))))
 }
 let prev=axes.y
 const rings=48,cols=7
 for(let i=0;i<=rings;i++){
   const u=i/rings,v=sample(u)
   const t=unit(sub(sample(Math.min(1,u+.01)),sample(Math.max(0,u-.01))))
   let no=unit(cross(t,prev))
   if(norm(no)<.1)no=unit(cross(t,axes.z))
   prev=cross(no,t)
   const angle=.44*Math.sin(11*u-time*tau*.875)*u+.12
   const across=add(mul(prev,Math.cos(angle)),mul(no,Math.sin(angle)))
   no=cross(t,across)
   for(let j=0;j<=cols;j++){
    const f=j/cols*2-1
    const fold=Math.sin(8*f+17*u-time*tau*1.75)
    const p=add(v,add(mul(across,(.078-.037*u)*f),mul(no,(.002+.005*u)*fold)))
    const normal=unit(sub(no,mul(across,.42*Math.cos(8*f+17*u-time*tau*1.75))))
    const k=m.point(p,normal,[0xfa4726,9],u,(f+1)*.5)
    if(i&&j)m.quad(k-cols-2,k-1,k,k-cols-1)
   }
 }
 return m.finish()
}
