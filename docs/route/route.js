/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) | Meshoptimizer (../play/MESHOPT-LICENSE.txt) */
var _r=class{constructor(e=120,t=60){if(![e,t].every(n=>Number.isSafeInteger(n)&&n>0))throw RangeError("Positive integer rate and batch size required");this.hz=e,this.maxSteps=t,this.tick=0,this.now=0,this.late=0,this.pending=[]}queue(e,t){if(!Number.isFinite(e)||e<0)throw RangeError("Invalid event time");let n=Math.ceil(e*this.hz/1e3-1e-9);if(!Number.isSafeInteger(n))throw RangeError("Input falls outside the supported tick range");n<this.tick&&this.late++;let s=Math.max(this.tick,n),r=this.pending.length;for(;r>0&&this.pending[r-1].at>s;)r--;return this.pending.splice(r,0,{at:s,value:t}),s}advance(e,t){if(!Number.isFinite(e)||e<this.now||typeof t!="function")throw RangeError("Expected ordered time and a tick callback");let n=e*this.hz/1e3,s=Math.floor(n+1e-9);if(!Number.isSafeInteger(s))throw RangeError("Time outside the supported tick range");this.now=e;let r=0;for(;this.tick<s&&r<this.maxSteps;){let a=[];for(;this.pending.length&&this.pending[0].at<=this.tick;)a.push(this.pending.shift().value);t(1/this.hz,a,this.tick),this.tick++,r++}return{count:r,backlog:s-this.tick,alpha:Math.max(0,Math.min(1,n-this.tick))}}},vr=class{constructor(e=12,t=10){if(![e,t].every(n=>Number.isSafeInteger(n)&&n>=0))throw RangeError("Use nonnegative whole ticks");this.buffer=e,this.grace=t,this.reset()}reset(){this.pending=-1/0,this.ground=-1/0,this.locked=!1,this.last=-1}step(e,t,n){if(!Number.isSafeInteger(e)||e<=this.last)throw RangeError("Expected one update per increasing tick");return this.last=e,t||(this.locked=!1),n&&(this.pending=e),t&&!this.locked&&(this.ground=e),this.locked||e-this.ground>this.grace||e-this.pending>this.buffer?!1:(this.pending=this.ground=-1/0,this.locked=!0,!0)}};function Ou(i,e,t){if(!(t>0&&Number.isFinite(i)&&Number.isFinite(e)&&Number.isFinite(t)))throw RangeError("Expected a positive radius and finite coordinates")}function ku(i){let{min:e,max:t}=i;if(!(e&&t&&[e[0],e[2],t[0],t[2]].every(Number.isFinite)&&e[0]<=t[0]&&e[2]<=t[2]))throw RangeError("Expected ordered XZ bounds")}var Xc=(i,e,t)=>Math.max(e,Math.min(t,i));function Bu(i,e,t,n){let{min:s,max:r}=n,a=i-Xc(i,s[0],r[0]),o=e-Xc(e,s[2],r[2]),l=Math.hypot(a,o);if(l>=t)return null;if(l>1e-13)return{x:a/l,z:o/l,depth:t-l};let c=[i-s[0],r[0]-i,e-s[2],r[2]-e],h=Math.min(...c),d=c.indexOf(h);return{x:[-1,1,0,0][d],z:[0,0,-1,1][d],depth:t+h}}function zu(i,e,t,n,s,r){let{min:a,max:o}=r,l=a[0],c=o[0],h=a[2],d=o[2];if(Math.max(i,i+t)<l-s||Math.min(i,i+t)>c+s||Math.max(e,e+n)<h-s||Math.min(e,e+n)>d+s)return null;let f=1/0,p=0,g=0;if(t!==0){let m=((t>0?l-s:c+s)-i)/t,u=e+m*n;m>=-1e-12&&m<=1&&u>=h&&u<=d&&(f=m,p=t>0?-1:1)}if(n!==0){let m=((n>0?h-s:d+s)-e)/n,u=i+m*t;m>=-1e-12&&m<=1&&m<f&&u>=l&&u<=c&&(f=m,p=0,g=n>0?-1:1)}let b=t*t+n*n;for(let m of[-1,1])for(let u of[-1,1]){let S=i-(m<0?l:c),M=e-(u<0?h:d),x=S*t+M*n;if(x>=0)continue;let E=S*S+M*M-s*s,R=x*x-b*E;if(R<=0)continue;let C=Math.max(0,E/(-x+Math.sqrt(R)));if(C>1||C>=f)continue;let A=S+C*t,_=M+C*n;if(A*m<0||_*u<0)continue;let v=Math.hypot(A,_);v&&(f=C,p=A/v,g=_/v)}return f===1/0?null:{time:Math.max(0,f),x:p,z:g}}function Yc(i,e,t,n,s,r,{skin:a=1e-5,iterations:o=6}={}){if(Ou(i,e,s),!Number.isFinite(t)||!Number.isFinite(n)||!Number.isFinite(a)||a<0||!Number.isSafeInteger(o)||o<1||o>64)throw RangeError("Invalid move parameters");let l=[],c=Math.max(1e-12,s*1e-10);for(let f of r)ku(f);let h=i,d=e;for(let f=0;f<=o;f++){let p=null;for(let g of r){let b=Bu(i,e,s,g);b&&b.depth>c&&(!p||b.depth>p.depth)&&(p=b)}if(!p)break;if(f===o)return{x:h,z:d,hits:l,blocked:!0,exhausted:!0};i+=p.x*(p.depth+a),e+=p.z*(p.depth+a)}for(let f=0;f<o&&Math.hypot(t,n)>c;f++){let p=null;for(let m=0;m<r.length;m++){let u=zu(i,e,t,n,s,r[m]);u&&(!p||u.time<p.time)&&(p={...u,index:m})}if(!p){i+=t,e+=n,t=n=0;break}l.push(p);let g=p.x*t+p.z*n,b=Math.max(0,p.time-a/Math.max(-g,c));i+=t*b,e+=n*b,t-=p.x*g,n-=p.z*g,t*=1-b,n*=1-b}return{x:i,z:e,hits:l,blocked:!1,exhausted:Math.hypot(t,n)>c}}var Vo={x:.55,z:11.5},an={x:-2.77,z:7.8},tn={x:3.66,z:-15.1},At=[{x:.15,z:3.55,half:1.05,height:2.38},{x:-2.2,z:-9.25,half:.99,height:2.35}],Vt={front:-3.62,back:-5.57,side:3.05},Hu=[[-6.32,12.21,.94,1.13,1.88],[-4.44,12.05,.86,1.26,1.03],[4.44,9.8,1.2,1.08,1.33],[6.39,10.08,.69,1.44,2.21],[5.83,5.25,1.42,.97,1.58],[-5.91,5.29,1.32,.9,1.17],[-6.14,.88,1.12,.95,1.22],[-4.34,.4,.64,1.5,1.93],[-6.27,-1.42,.99,1.19,1.77],[6.44,1.2,.82,1.37,1.65],[6.96,-7.15,.84,1.27,.89],[-5.6,-7.73,1.63,.84,1.83],[-6.11,-12.54,1.02,2.43,1.32],[5.9,-11.56,1.39,1.35,1.81],[-5.19,-17.82,2.08,.78,1.31],[.95,-17.98,1.27,.73,.81],[-1.49,-17.64,.91,1.04,1.98]],Vu=[[-7.69,-2.35,-3.31],[1.9,3.18,-3.31],[-7.69,-2.35,-5.9],[1.9,3.18,-5.9]],jc=[];for(let i of[-7.53,7.53])for(let e of[-17,-13,-9,-5,-1,3,7,11,14])jc.push([i,e]);function je(i,e,t,n,s,r,a){return{label:i,min:[e-s*.5,t-r*.5,n-a*.5],max:[e+s*.5,t+r*.5,n+a*.5]}}var Ho=(i,e,t,n,s)=>je(i,.5*(e+t),-.31,.5*(n+s),t-e,.62,s-n),Gu=[Ho("concrete",-8,8,Vt.front,15),Ho("concrete",-8,8,-19,Vt.back),Ho("bridge",Vt.side,8,Vt.back,Vt.front)],Wu=[je("east wall",8.18,3,0,.36,9,42),je("west wall",-8.18,3,0,.36,9,42),je("front wall",0,3,15.16,18,8,.32),je("rear wall",0,3,-19.16,18,8,.32),...jc.map(([i,e])=>je("upright",i,3.5,e,.66,7,.544)),...[-1,1].flatMap(i=>{let e=i===1?15:-19;return[je("dock",0,1.63,e-i*.26,4.782,3.26,.58),...[-7.57,-2.524,2.524,7.57].map(t=>je("upright",t,3.5,e-i*.446,.55,7,.83))]})],Is=[];for(let{x:i,z:e,half:t,height:n}of At){let s=i-t,r=i+t;Is.push(je("divider",(-8+s)/2,3.5,e,8+s,7,.83)),Is.push(je("divider",(8+r)/2,3.5,e,8-r,7,.83)),Is.push(je("header",i,(n+7)/2,e,t*2,7-n,.938));for(let a of[-1,1])Is.push(je("jamb",i+a*(t+.108),n*.5,e,.216,n,.972))}var qu=[[2.95,4.661],[-5,14.256],[5.695,14.29],[3.329,-18.485],[-6.751,-3.014]],Xu=[...qu.map(([i,e])=>je("bollards",i,.371,e,.73,.742,.25)),...Hu.map(([i,e,t,n,s])=>je("pallet",i,s*.5,e,2*t,s,2*n)),...Vu.map(([i,e,t])=>je("guard rail",(i+e)*.5,.505,t,e-i,1.01,.122)),je("jump board",-3.111,1.211,-3.218,1.435,.644,.187),je("level board",2.563,1.211,-3.218,1.39,.644,.187),je("bypass rail",3.17,.505,-4.605,.12,1.01,2.68),je("infeed",(-8+an.x+.2)/2,.393,an.z,8+an.x+.2,.786,1.26),je("outfeed",(8+tn.x-.2)/2,.393,tn.z,8-tn.x+.2,.786,1.26),...[[-1,an],[1,tn]].flatMap(([i,e])=>[je("terminal",i*7.337,1.594,e.z,1.37,3.188,2.693),je("incoming parcels",e.x+i*1.587,1.034,e.z,2.472,.55,.948),...[-1,1].map(t=>je("overhead panel",e.x+i*2.522,2.536,e.z+t*1.007,3.078,.915,.251))])],yr=[...Wu,...Is,...Xu],Yu=[...yr,...Gu,je("ceiling",0,7.15,0,17,.38,41)],ju=[[-3.93,3.99,1],[4.336,3.99,1],[5.244,3.11,-1],[-6.264,-8.81,1],[3.352,-9.69,-1],[-3.776,14.88,-1]],Ku=[[-5.457,4.071],[2.865,-8.719],[4.91,3.032],[-5.71,-9.786]],Ju=[...ju.flatMap(([i,e,t])=>[je("switch box",i,1.737,e+.077*t,.618,1.001,.29),je("switch leads",i-.223*t,.742,e+.029*t,.853,1.449,.155)]),...At.flatMap(({x:i,z:e,half:t,height:n})=>[...[-1,1].map(s=>je("gate trim",i+s*(t+.197),n*.5,e,.484,n,1.063)),je("upper sheet",0,4.749,e,16,4.77,1.206)]),...Ku.map(([i,e])=>je("vent",i,4.648,e,1.561,1.561,.823))],Zu=[[-1,an],[1,tn]].flatMap(([i,e])=>[-1,1].flatMap(t=>[-1,1].map(n=>je("panel hanger",e.x+i*2.522+n*1.289,4.499,e.z+t*1.007,.054,3.325,.054)))),Ps=[...Yu,...Ju,...Zu];function Mr(i){let e=At[0];return je("shutter",e.x,e.height/2+i*2.53,e.z,e.half*2,e.height,.12)}function Kc(i,e){return e<=Vt.back||e>=Vt.front||i>=Vt.side}var Hi=120,et=1/Hi,Qu=.485,Jc=1.65,{min:gn,max:pi,atan2:Go,hypot:Ds,abs:$u,cos:wr,sin:Er,PI:x2}=Math,Zc=(i,e,t)=>pi(e,gn(i,t)),Qc=(i,e)=>Ds(i.x-e.x,i.z-e.z),$c=i=>Go(Er(i),wr(i)),Sr=i=>i*i*(3-2*i);function mi(i,e,t=.14,n=.95){let s=Ds(i,e);if(s<=t)return[0,0];let r=gn(1,(s-t)/(n-t));return[i*r/s,e*r/s]}function el(i,e,t){let[n,s]=mi(i,e,0,1);return[n*wr(t)+s*Er(t),s*wr(t)-n*Er(t)]}function Fs(i,e,t={}){return{x:i,z:e,jump:!1,action:!1,...t}}var Ls=class{constructor(){this.reset()}reset(){Object.assign(this,{...Vo,y:0,vx:0,vz:0,vy:0,body:0,turn:0,speed:0,wheel:0,tick:0,phase:"pickup",stageTick:0,pick:0,gate:0,misses:0,started:!1,steps:0,clear:!1,far:!1,grounded:!0,land:0,pitch:0,roll:0,bump:0,blink:0,checkpoint:{...Vo},events:[],boosts:0,shortcut:!1,cross:null,wait:0}),this.window=new vr(12,10)}get seconds(){return this.steps/Hi}get busy(){return["loading","sending","done","reset"].includes(this.phase)}get near(){return this.phase==="pickup"?Qc(this,an)<=Jc:this.phase==="deliver"&&Qc(this,tn)<=Jc}get carrying(){return this.phase==="deliver"||this.phase==="reset"}get goal(){return this.phase==="pickup"||this.phase==="loading"?{...an,kind:"Collect",key:"01"}:this.z>At[0].z-.28?{...At[0],kind:"Pass through",key:"A"}:this.z>Vt.back&&!this.far||this.x>2.55&&this.z>Vt.back-1.06?{x:this.x>2.5?4.73:0,z:-6.92,kind:this.x>2.5?"Take the bridge":"Cross the belt",key:"B"}:this.z>At[1].z+.04?{...At[1],kind:"Pass through",key:"C"}:{...tn,kind:"Dispatch",key:"02"}}change(e){this.phase=e,this.stageTick=this.tick,this.events.push(e)}get elapsed(){return(this.tick-this.stageTick)*et}get cargo(){return this.phase==="loading"?Sr(gn(1,this.elapsed/.61)):this.carrying?1:this.phase==="sending"?1-Sr(gn(1,this.elapsed/.68)):0}recover(){this.misses++,this.change("reset"),this.vx=this.vz=this.speed=0}spawn(){Object.assign(this,this.checkpoint,{y:0,vy:0,vx:0,vz:0,pitch:0,roll:0,body:0,grounded:!0,bump:0,land:0,wait:0}),this.window.reset(),this.change(this.pick?"deliver":"pickup"),this.events.push("respawn")}step(e={}){this.tick++,this.events.length=0;let{x:t=0,z:n=0,jump:s=!1,action:r=!1}=e;if(this.phase==="done")return;if((t||n||s||r)&&(this.started=!0),this.started&&this.phase!=="sending"&&this.steps++,this.wait=pi(0,this.wait-et),this.bump*=Math.exp(-et*9),this.land*=Math.exp(-et*12),this.blink*=Math.exp(-et*3),this.phase==="reset"){this.vy-=17.2*et,this.y=pi(-1.4,this.y+this.vy*et),this.elapsed>=.62&&this.spawn();return}if(r&&!this.busy&&(this.near&&this.grounded?(this.vx=this.vz=this.speed=0,this.window.reset(),this.change(this.phase==="pickup"?"loading":"sending"),this.pick=1):(this.events.push("away"),this.blink=1)),this.pick&&(this.gate=gn(1,this.gate+et/.94)),this.phase==="loading"&&this.elapsed>=.65&&this.change("deliver"),this.phase==="sending"&&this.elapsed>=1.04){this.change("done");return}if(this.busy){let L=this.phase==="loading"?an:tn,z=Go(this.x-L.x,this.z-L.z);this.body+=$c(z-this.body)*(1-Math.exp(-12*et)),this.pitch*=.91,this.roll*=.91;return}let a=this.vx,o=this.vz,l=Ds(t,n),c=this.pick?4.68:4.88,h=t*c/pi(1,l),d=n*c/pi(1,l),f=gn(1,(this.grounded?l>0?18.4:26:11.2)*et/pi(1e-6,Ds(h-this.vx,d-this.vz)));this.vx+=(h-this.vx)*f,this.vz+=(d-this.vz)*f,this.window.step(this.tick,this.grounded,s)&&(this.events.push("jump"),this.vy=5.75,this.grounded=!1,this.boosts++);let g=this.pick?1.235:.84,b=this.y,m=this.y+this.vy*et-8.6*et*et,u=gn(b,m),S=pi(b,m)+g,x=(this.gate===1?yr:[...yr,Mr(Sr(this.gate))]).filter(L=>L.min[1]<S&&(L.max[1]>u||L.min[1]<=.001)),E=Yc(this.x,this.z,this.vx*et,this.vz*et,Qu,x);if(E.blocked){this.recover();return}let R=E.x-this.x,C=E.z-this.z;this.x=E.x,this.z=E.z;for(let L of E.hits){let z=gn(0,L.x*this.vx+L.z*this.vz);this.vx-=z*L.x,this.vz-=z*L.z,z<-1.45&&this.bump<.25&&(this.bump=gn(1,-z/4),this.events.push("bump"))}let A=Kc(this.x,this.z);if(this.vy-=17.2*et,this.y=m,A&&m<=0&&b>=-.027&&this.vy<0?(!this.grounded&&this.vy<-1.2&&(this.events.push("land"),this.land=gn(1,-this.vy/6)),this.grounded=!0,this.y=this.vy=0):this.grounded=!1,this.y<-.26){this.recover();return}this.grounded&&this.pick&&(this.z>-.95&&this.z<1.75&&$u(this.x)<2.7&&(this.clear=!0,this.far=!1,this.checkpoint={x:.15,z:.45}),!this.far&&this.z<=Vt.back&&(this.far=!0,this.cross=this.x>Vt.side?"bridge":"jump",this.shortcut=this.cross==="jump",this.events.push("across"),this.checkpoint={x:this.x>Vt.side?4.57:-.5,z:-7.05})),this.speed=Ds(this.vx,this.vz);let _=this.speed>.04?Go(-this.vx,-this.vz):this.body;this.turn=$c(_-this.body),this.body+=this.turn*(1-Math.exp(-14*et));let v=Er(this.body),I=wr(this.body);this.wheel-=(R*-v+C*-I)/.165;let T=(this.vx-a)/et,F=(this.vz-o)/et;this.pitch+=(Zc((T*v+F*I)*.004,-.13,.13)-this.pitch)*(1-Math.exp(-14*et)),this.roll+=(Zc((T*I-F*v)*.004,-.13,.13)-this.roll)*(1-Math.exp(-11*et))}};function gi(i){return Sr(i.gate)}function Tr(i){let{x:e,y:t,z:n,body:s,wheel:r,pitch:a,roll:o,bump:l,land:c,speed:h,gate:d}=i;return{x:e,y:t,z:n,body:s,wheel:r,pitch:a,roll:o,bump:l,land:c,speed:h,gate:d}}function tl(i,e,t){if(!i||e.events.includes("respawn"))return Tr(e);let n={};for(let s in i)n[s]=i[s]+(e[s]-i[s])*t;return n}function Ar(i){let e=Math.floor(i*1e3+1e-7);return String(Math.floor(e/6e4)).padStart(2,"0")+":"+String(Math.floor(e/1e3)%60).padStart(2,"0")+"."+String(e%1e3).padStart(3,"0")}var An=(i,e,t,n=1)=>{let s=e-i.x,r=t-i.z,a=Math.max(.01,Math.hypot(s,r));return Fs(s/a*n,r/a*n)};function nl(i="jump"){if(!["bridge","jump","recover"].includes(i))throw RangeError(i);let e=0,t=!1;return n=>{if(n.phase==="pickup")return n.near?Fs(0,0,{action:!0}):An(n,-2.04,7.78);if(n.busy)return Fs(0,0);if(n.near)return Fs(0,0,{action:!0});if(n.events.includes("respawn")&&(e=2,t=!1),e===0&&n.z>4.65)return An(n,.15,5);if(e===0&&e++,e===1&&n.z>1.41)return An(n,.15,1);if(e===1&&e++,e===2&&i==="bridge"){if(n.x<4.24&&n.z>-2.5)return An(n,4.7,-1.75);e=3}if(e===3&&n.z>-6.72)return An(n,4.65,-7.48);if(e===3&&(e=4),e===2&&n.z>-6.38){let s=An(n,-.36,-7.31);return n.z<=-3.12&&!t&&(i!=="recover"||n.misses>0)&&(s.jump=!0,t=!0),s}return e===2&&(e=4),e===4&&(n.x>-1.87||n.z>-7.58)?An(n,-2.2,-7.85):(e===4&&(e=5),e===5&&n.z>-10.86?An(n,-2.2,-11.25):(e=6,An(n,3.17,-15.1)))}}var qo=[[1,0,0],[0,1,0],[0,0,1]],Wo=(i,e)=>i[0]*e[0]+i[1]*e[1]+i[2]*e[2],Xo=(i,e)=>[i[1]*e[2]-i[2]*e[1],i[2]*e[0]-i[0]*e[2],i[0]*e[1]-i[1]*e[0]],Us=(i,e,t)=>[i[0]+e[0]*t,i[1]+e[1]*t,i[2]+e[2]*t];function Ns(i){if(!i||i.length!==3||!Number.isFinite(i[0])||!Number.isFinite(i[1])||!Number.isFinite(i[2]))throw TypeError("Use finite XYZ vectors")}function Yo(i){let e=Math.hypot(...i);if(!(e>1e-12&&Number.isFinite(e)))throw RangeError("The camera basis is degenerate");return[i[0]/e,i[1]/e,i[2]/e]}function ed({back:i,up:e=qo[1],aspect:t,vFov:n,near:s}){if(Ns(i),Ns(e),![t,n,s].every(Number.isFinite)||t<=0||s<=0||n<=0||n>=Math.PI)throw RangeError("Invalid perspective parameters");let r=Yo(i),a=Yo(Xo(e,r)),o=Xo(r,a),l=Math.tan(n*.5)*s,c=l*t;if(!Number.isFinite(c)||!Number.isFinite(l)||Math.min(l,c)<=0)throw RangeError("Invalid gate dimensions");return{back:r,up:o,right:a,w:c,h:l,near:s}}function td(i,e){let{back:t,right:n,up:s,w:r,h:a,near:o}=i,l=[...qo,t],c=[n,s];if(e)l.push(n,s),c.push(t);else for(let h of[-1,1]){l.push(Us(n,t,h*r/o),Us(s,t,h*a/o));for(let d of[-1,1])c.push(Us(Us(t,n,h*r/o),s,d*a/o))}for(let h of c)for(let d of qo){let f=Xo(h,d);Math.hypot(...f)>1e-12&&l.push(f)}return l.map(h=>{let d=Yo(h),f=Wo(d,t),p=r*Math.abs(Wo(d,n))+a*Math.abs(Wo(d,s)),g=o*f,b=e?-p+Math.min(0,g):Math.min(-p,g),m=e?p+Math.max(0,g):Math.max(p,g);return{x:d[0],y:d[1],z:d[2],lo:b,hi:m,speed:f}})}function nd(i,e,t,n){let{min:s,max:r}=t;Ns(s),Ns(r);let a=(r[0]-s[0])*.5,o=(r[1]-s[1])*.5,l=(r[2]-s[2])*.5;if(a<0||o<0||l<0)throw RangeError("Inverted obstacle bounds");let c=s[0]-i[0]+a,h=s[1]-i[1]+o,d=s[2]-i[2]+l,f=0,p=n;for(let g of e){let{x:b,y:m,z:u,speed:S,lo:M,hi:x}=g,E=b*c+m*h+u*d,R=Math.abs(b)*a+Math.abs(m)*o+Math.abs(u)*l,C=E-R-x,A=E+R-M;if(Math.abs(S)<1e-13){if(C>1e-12||A<-1e-12)return 1/0}else{let _=C/S,v=A/S;if(f=Math.max(f,Math.min(_,v)),p=Math.min(p,Math.max(_,v)),f>p+1e-12)return 1/0}}return f}function Os(i,e,{skin:t=0,shape:n="pyramid"}={}){let{anchor:s,length:r}=i;Ns(s);let a=ed(i);if(!Number.isFinite(r)||r<a.near||!Number.isFinite(t)||t<0)throw RangeError("Invalid arm length or skin");if(n!=="pyramid"&&n!=="box")throw RangeError("Unknown camera shape");let o=td(a,n==="box"),l=r-a.near,c=-1;for(let f=0;f<e.length;f++){let p=nd(s,o,e[f],l);if(p<=l&&(c=f,l=p,l===0))break}let h=c!==-1&&l<=1e-10,d=c===-1?r:a.near+Math.max(0,l-t);return{distance:d,hit:c,blocked:h,near:a.near,eye:h?null:Us(s,a.back,d)}}function jo(i,e,t,n){if(!(t>0&&t<=i.near&&Number.isFinite(t)))throw RangeError("Invalid near floor");let s=i.near;for(;;){let r=Os({...i,near:s},e,n);if(!r.blocked||s===t)return r;s=Math.max(t,s*.5)}}function Rr(i,e,t,n=.12){if(!Number.isFinite(t)||t<0||!(n>0)||!Number.isFinite(n))throw RangeError("Invalid time");if(e.blocked)return null;let s=e.distance;if(!Number.isFinite(s)||s<=0)throw RangeError("Invalid target distance");if(!i)return{distance:s,velocity:0};let{distance:r,velocity:a}=i;if(!Number.isFinite(r)||!Number.isFinite(a)||a<0||r<0)throw RangeError("Invalid spring state");if(r>=s)return{distance:s,velocity:0};if(r<e.near)return{distance:e.near,velocity:0};let o=1.6783469900166605/n,l=r-s;if(t===0)return{distance:r,velocity:a};if(o*t>80)return{distance:s,velocity:0};let c=Math.exp(-o*t),h=a+o*l,d=s+(l+t*h)*c;return d>=s?{distance:s,velocity:0}:{distance:Math.max(r,d),velocity:Math.max(0,(a-o*t*h)*c)}}var{min:Ko,max:rl,hypot:Jo,atan2:Qo,sin:Zo,cos:Cr}=Math,id=(i,e,t)=>rl(e,Ko(i,t)),sd=i=>Qo(Zo(i),Cr(i)),il=i=>Qo(i[0],i[2]),sl=i=>Qo(i[1],Jo(i[0],i[2]));function al(i,e,t,n,s,r,a={}){let{steps:o=12,interval:l=.025,allowance:c=3.2,speed:h=11,skin:d=.034}=a;if(!Number.isSafeInteger(o)||o<1||o>32||![l,c,h].every(A=>A>0&&Number.isFinite(A))||!(r>=0&&Number.isFinite(r)))throw RangeError("Invalid anticipation controls");if(t.blocked||!n||s==null||r<=0||r>.08)return t;let{anchor:f,back:p}=i,g=f.map((A,_)=>(A-n.anchor[_])/r),b=il(p),m=sl(p),u=sd(b-il(n.back))/r,S=(m-sl(n.back))/r;if(Jo(...g)>12||Math.max(Math.abs(u),Math.abs(S))>8)return t;let M={...i,near:t.near},x=i.length;for(let A=1;A<=o;A++){let _=A*l;if(c*_+t.near>=x)break;let v=b+u*_,I=id(m+S*_,-1.49,1.49);M.anchor=f.map((F,L)=>F+g[L]*_),M.back=[Zo(v)*Cr(I),Zo(I),Cr(v)*Cr(I)];let T=Os(M,e,{skin:d});if(T.blocked)break;x=Ko(x,T.distance+_*c)}let E=rl(s-r*h,x,t.near),R=Ko(t.distance,E),C=Jo(...i.back);return{...t,distance:R,eye:f.map((A,_)=>A+R*p[_]/C),limit:t.distance}}var{min:rd,max:Ir,sin:ol,cos:$o,PI:ad}=Math;function Pr(i,e,t={}){let{yaw:n=0,pitch:s=.33,comfort:r=!1}=t,a=Math.min(72,53+Math.max(0,1.5-e)*14),o=3.36+Ir(0,1.35-e)*1.12+(r?.27:0),l=r?.19:.42;return{anchor:[i.x,.91+Ir(-.08,i.y)*l,i.z],length:o,back:[ol(n)*$o(s),ol(s),$o(n)*$o(s)],near:.15,aspect:e,vFov:a*ad/180}}var bi=class{constructor(e=Ps){this.obstacles=e,this.reset()}reset(){this.spring=null,this.safe=null,this.previous=null}update(e,t,n,s={}){let r=e.gate<1?[...this.obstacles,Mr(gi(e))]:this.obstacles,a=Pr(e,t,s),o=jo(a,r,.024,{skin:.034});if(o.blocked&&(a.anchor[1]=Ir(.44,a.anchor[1]-.34),o=jo(a,r,.024,{skin:.034}),o.blocked))return this.safe?{...this.safe,held:!0}:null;let l=rd(.1,Ir(0,n)),c=s.forecast?al(a,r,o,this.previous,this.spring?.distance,l,s.forecast):o;this.previous=a,this.spring=Rr(this.spring,c,l,s.comfort?.17:.104);let h=this.spring.distance,d=a.anchor.map((f,p)=>f+a.back[p]*h);return this.safe={...a,near:o.near,distance:h,limit:o.distance,hit:o.hit,eye:d,held:!1},this.safe}};var n0=(i,e,t)=>Math.max(e,Math.min(t,i)),e0=i=>Math.atan2(Math.sin(i),Math.cos(i)),od=(i,e)=>Math.atan2(i.x-e.x,i.z-e.z),Dr={motion:!0,guide:!0,align:!0,auto:!1,sound:!0,volume:.36,quality:"auto",sensitivity:1,ghost:!1,clock:!0};function i0(i={}){let e={...Dr};for(let t in e)typeof i?.[t]==typeof e[t]&&(e[t]=i[t]);for(let[t,n,s]of[["sensitivity",.38,2.4],["volume",0,1]])e[t]=Number.isFinite(e[t])?n0(e[t],n,s):Dr[t];return["auto","full","lite"].includes(e.quality)||(e.quality="auto"),e}var cd=i=>[i.x,i.y,i.z,i.body,i.wheel,i.pitch,i.roll],t0=class{constructor(){this.rows=[],this.finished=!1}sample(e){!e.started||e.phase==="sending"||this.rows.length>=5400||(e.steps===1||e.steps%4===0)&&this.rows.push([e.steps,...cd(e),+e.carrying,e.misses])}get(e){if(!this.rows.length||e>this.rows.at(-1)[0]+4)return null;let t=Math.max(0,Math.floor(e/4)),n=this.rows[Math.min(t,this.rows.length-1)],s=this.rows[Math.min(t+1,this.rows.length-1)],r=n[9]===s[9]?n0((e-n[0])/Math.max(1,s[0]-n[0]),0,1):0,a=o=>n[o]+(s[o]-n[o])*r;return{x:a(1),y:a(2),z:a(3),body:a(4),wheel:a(5),carry:!!n[8]}}},Lr=class{constructor(e=i0(),t=!1){this.forecast=t,this.prefs=e,this.reset()}reset(e=null){this.queue=new _r(Hi,96),this.game=new Ls,this.chase=new bi,this.drive=e?nl(e):null,this.route=e,this.yaw=.475,this.pitch=.21,this.aspect=16/9,this.cooldown=0,this.facade="collect",this.alignTime=0,this.events=[],this.pose=Tr(this.game),this.previous=null,this.track=new t0,this.wipe()}wipe(){this.held=new Set,this.axis={pad:[0,0],touch:[0,0],orbit:[0,0]},this.queue.pending.length=0}put(e,t){return this.queue.queue(e,t)}center(e=!1){let t=this.game,n=t.goal;e&&this.chase.reset();let s=n;n.key==="A"&&t.z<5.8&&(s={x:.15,z:1.01}),n.key==="C"&&t.z<-7.76&&Math.abs(t.x+2.2)<1.62&&(s={x:-2.2,z:-11.13}),this.yaw=od(t,s),this.pitch=n.key==="01"||n.key==="02"?.225:.29,this.cooldown=1.34}tick(e){let t=this.game;if(t.phase==="done")return;let n=!1,s=!1,r=0,a=0;for(let m of e)m.key&&(m.down?this.held.add(m.key):this.held.delete(m.key)),m.axis&&(this.axis[m.axis]=m.vector),m.look&&(r+=m.look[0],a+=m.look[1]),m.tap==="jump"&&(s=!0),m.tap==="action"&&(n=!0),m.tap==="center"&&this.center();let o=(...m)=>Number(m.some(u=>this.held.has(u))),[l,c]=this.axis.orbit;r+=(o("KeyJ")-o("KeyL")-l)*2.62*et,a+=(o("KeyI")-o("KeyK")-c)*1.42*et,this.cooldown=Math.max(0,this.cooldown-et),(r||a)&&(this.yaw=e0(this.yaw+r*this.prefs.sensitivity),this.pitch=n0(this.pitch+a*this.prefs.sensitivity,-.063,1.098),this.cooldown=2.25);let h=(m,u,S)=>{this.yaw=e0(this.yaw+e0(m-this.yaw)*(1-Math.exp(-et*S))),this.pitch+=(u-this.pitch)*(1-Math.exp(-et*S))};if(this.drive){if(t.phase==="loading"&&h(0,.274,6.5),t.phase==="deliver"){let m=t.z<-10.66?-.912:this.route==="bridge"?t.z<-5.97&&t.x>-.59?.918:t.z>-1.43&&t.z<2.15?-.42:0:0;h(m,t.z<-11.2?.259:.305,3.7)}t.phase==="sending"&&h(-1.32,.192,2.6)}else this.prefs.align&&this.cooldown<=0&&(t.phase==="loading"&&h(0,.265,8.6),t.phase==="deliver"&&t.z<At[1].z-1.11&&this.facade!=="dispatch"&&(this.facade="dispatch",this.alignTime=.72),this.facade==="dispatch"&&this.alignTime>0&&(this.alignTime=Math.max(0,this.alignTime-et),t.z<At[1].z-.78&&this.prefs.motion&&h(-.757,.234,4.65)));let d=o("KeyD","ArrowRight")-o("KeyA","ArrowLeft"),f=o("KeyS","ArrowDown")-o("KeyW","ArrowUp");for(let m of[this.axis.touch,this.axis.pad])Math.hypot(...m)>Math.hypot(d,f)&&([d,f]=m);[d,f]=el(d,f,this.yaw),o("ShiftLeft","ShiftRight")&&(d*=.45,f*=.45);let p=this.prefs.auto&&t.near&&t.grounded,g=this.drive?this.drive(t):{x:d,z:f,action:n||p,jump:s},b=Tr(t);t.step(g),this.previous=t.events.includes("respawn")?null:b,t.events.includes("respawn")&&(this.cooldown=0,this.yaw=0,this.pitch=.304,this.facade="collect",this.chase.reset());for(let m of t.events)this.events.push([m,t.tick]);this.track.sample(t)}advance(e){this.events.length=0;let t=this.queue.advance(e,(n,s)=>this.tick(s));return this.pose=tl(this.previous,this.game,t.alpha),t}camera(e,t){return this.aspect=e,this.chase.update(this.pose,e,t,{yaw:this.yaw,pitch:this.pitch,comfort:!this.prefs.motion,forecast:this.forecast})}};function cl(i){for(let e=0;e<3;e++)if(!Number.isFinite(i.min[e])||!Number.isFinite(i.max[e])||i.max[e]<i.min[e])throw RangeError("Expected finite ordered world bounds")}function ld(i,e){for(let t=0;t<3;t++)i.min[t]=Math.min(i.min[t],e.min[t]),i.max[t]=Math.max(i.max[t],e.max[t])}function ll(i,e,t){return t.min[0]<=e[0]&&t.max[0]>=i[0]&&t.min[1]<=e[1]&&t.max[1]>=i[1]&&t.min[2]<=e[2]&&t.max[2]>=i[2]}function s0(i){let e={min:[1/0,1/0,1/0],max:[-1/0,-1/0,-1/0]};for(let t of i)ld(e,t);if(i.length<=6)e.items=i;else{let t=0;for(let s=1;s<3;s++)e.max[s]-e.min[s]>e.max[t]-e.min[t]&&(t=s);i.sort((s,r)=>s.min[t]+s.max[t]-r.min[t]-r.max[t]);let n=i.length>>1;e.left=s0(i.slice(0,n)),e.right=s0(i.slice(n))}return e}function r0(i,e,t,n){if(ll(e,t,i))if(i.items)for(let s of i.items)ll(e,t,s)&&n.push(s);else r0(i.left,e,t,n),r0(i.right,e,t,n)}function a0(i){let e=Array.from(i);for(let n of e)cl(n);let t=s0(e);return n=>{cl(n);let s=[];return r0(t,n.min,n.max,s),s}}var{sin:o0,cos:Ur,atan2:c0,hypot:Nr,min:hl,max:Fr,tan:hd}=Math,ul=i=>c0(i[0],i[2]),dl=i=>c0(i[1],Nr(i[0],i[2])),ud=i=>c0(o0(i),Ur(i)),fl=i=>i.map(e=>({min:e.slice(0,3).map(t=>t/1e4),max:e.slice(3).map(t=>t/1e4)}));function pl(i,e,t,n){let{anchor:s,near:r,aspect:a,length:o,back:l,vFov:c}=i,h=r*hd(c*.5)*Nr(1,a)+1e-6,d=[...s],f=[...s],p=Fr(.44,s[1]-.34),g=(b,m)=>{d[b]=hl(d[b],m),f[b]=Fr(f[b],m)};for(let b=0;b<3;b++)g(b,s[b]+o*l[b]);if(g(1,p),g(1,p+o*l[1]),n&&e&&t>0&&t<=.08){let{steps:b=12,interval:m=.025}=n,u=ul(l),S=dl(l),M=ud(u-ul(e.back))/t,x=(S-dl(e.back))/t,E=s.map((_,v)=>(_-e.anchor[v])/t),R=(p-e.anchor[1])/t,C=Nr(...E)<=12,A=Nr(E[0],R,E[2])<=12;if((C||A)&&Fr(Math.abs(M),Math.abs(x))<=8)for(let _=1;_<=b;_++){let v=_*m,I=u+M*v,T=hl(1.49,Fr(-1.49,S+x*v)),F=o*(o0(I)*Ur(T)),L=o*o0(T),z=o*(Ur(I)*Ur(T)),B=s[0]+E[0]*v,U=s[2]+E[2]*v;g(0,B),g(0,B+F),g(2,U),g(2,U+z),C&&(g(1,s[1]+E[1]*v),g(1,s[1]+E[1]*v+L)),A&&(g(1,p+R*v),g(1,p+R*v+L))}}return{min:d.map(b=>b-h),max:f.map(b=>b+h)}}function ml(i){let e=At[0];return je("moving shutter",e.x,1.19+2.53*i,e.z,2.1002,2.3802,.1442)}var gl=[[-8e4,1600,-193763,8e4,30400,-193762],[-8e4,60800,-193800,8e4,70400,-193799],[-8e4,72e3,-193800,8e4,73600,-193799],[-8e4,0,-193763,8e4,1600,-192e3],[-8e4,30400,-193763,8e4,32e3,-192e3],[-8e4,59200,-193800,8e4,60800,-192e3],[-8e4,73600,-193800,-78400,75200,153801],[-8e4,75200,-193800,-54400,76800,153801],[-78400,73600,-193800,8e4,75200,-193799],[-54401,75200,-193800,-44800,76732,-189637],[-44801,75200,-193800,-43200,76732,153801],[-43200,75200,-193800,-33600,76732,-189637],[-33600,75200,-193800,16e3,76800,153801],[16e3,75200,-193800,25600,76732,-189637],[25600,75200,-193800,28800,76732,153801],[28800,75200,-193800,36800,76732,-189637],[36800,75200,-193800,81600,76800,153801],[8e4,73600,-193800,81600,75200,153801],[65600,68800,-190401,67200,70400,-189599],[-83763,0,-19e4,-83200,31801,15e4],[-83801,60500,-19e4,-83200,70400,15e4],[-83801,72e3,-19e4,-83200,75200,15e4],[-83801,75200,-19e4,-8e4,76701,15e4],[-83200,73600,-19e4,-8e4,75200,-19e4],[-79950,33600,-190400,-78400,59200,-189118],[-8e4,68800,-19e4,-78400,70400,-19e4],[-8e4,72e3,-19e4,-57600,73600,-19e4],[-8e4,-11201,-19e4,8e4,-9600,-19e4],[-8e4,24393,-190400,-78400,33600,-97600],[-8e4,59200,-190400,-78400,62400,-97600],[-79900,64e3,-19e4,-78400,67169,-97600],[-8e4,0,-190101,-78400,20944,-96e3],[-8e4,-12800,-19e4,8e4,-11200,15e4],[-78400,24574,-19e4,-77100,30400,-188800],[-78400,64612,-19e4,-76818,66988,-188800],[-78400,0,-190088,-73600,3200,-188800],[-78400,30400,-190400,-73600,32e3,-188800],[-78400,3200,-190101,-22400,20944,-189418],[-78400,59200,-190400,-1600,62400,-188850],[-78400,68800,-19e4,-76800,70400,-186800],[-78400,73600,-19e4,-54400,75200,15e4],[-76800,68800,-19e4,-73600,70400,-182999],[-75e3,29731,-190400,-73600,30400,-188800],[-75200,33600,-190400,-75050,59200,-189118],[-75200,32e3,-190400,-57600,33600,-189118],[-73600,28937,-190400,-27200,32e3,-187462],[-73600,68800,-19e4,-72e3,70400,-186800],[-73600,0,-190088,-72e3,3200,-181856],[-72e3,0,-190088,-65600,1600,-189237],[-72e3,1600,-190088,-28800,3200,-189237],[-72e3,68800,-190313,-28800,70400,-189687],[-69913,52800,-190376,-68800,59200,-189624],[-70400,62400,-190313,-68800,68800,-189687],[-69626,52756,-190376,-57812,52800,-189624],[-68800,52800,-190376,-64e3,54401,-97600],[-68800,54400,-190313,-57600,57600,-97600],[-65600,0,-190088,-62400,1600,-185600],[-64e3,52800,-190376,-57587,54401,-189624],[-62400,0,-190088,-33600,1600,-189237],[-58213,57600,-190313,-57587,59200,-189687],[-59200,62400,-190313,-56e3,68800,-189687],[-57600,54400,-190219,-57587,57600,-189781],[-57600,32e3,-190400,-35200,33538,-187812],[-57600,72e3,-19e4,-54400,73600,15e4],[-57244,76800,-19e4,-55556,79088,15e4],[-54401,73600,-19e4,-44800,75200,-19e4],[-54401,72e3,-19e4,-33600,73600,-19e4],[-44801,73600,-19e4,-43200,75200,15e4],[-43200,73600,-19e4,-33600,75200,-19e4],[-35200,32e3,-190400,35200,33600,-189118],[-33600,0,-190088,-30400,1600,-185600],[-33600,72e3,-19e4,-30400,73600,15e4],[-32644,76800,-19e4,-30956,79088,15e4],[-33600,73600,-19e4,16e3,75200,15e4],[-30400,0,-190088,-28800,1600,-189237],[-30400,72e3,-19e4,12800,73600,-19e4],[-27450,33600,-190400,-27449,59200,-189118],[-28800,68800,-19e4,-27200,70400,-186800],[-28800,0,-190088,-27200,3200,-181856],[-27201,1600,-190088,-24e3,3200,-188800],[-27201,29731,-190400,-24e3,32e3,-188800],[-27201,0,-190088,-22400,1600,-188800],[-27201,68800,-19e4,-24e3,70400,-182999],[-23994,27756,-189700,-22400,28800,-189593],[-22551,35200,-190400,-22550,59200,-189118],[-24e3,28800,-190400,-22400,32e3,-187462],[-24e3,1600,-190088,-22400,3200,-185600],[-24e3,68800,-19e4,-22400,70400,-186800],[-23994,33600,-190400,23994,35200,-184500],[-22401,28800,-190400,22401,32e3,-188800],[-22401,68800,-19e4,22401,70400,-19e4],[-1600,59200,-190400,1600,62400,-185962],[1600,59200,-190400,78400,62400,-188850],[12800,72e3,-19e4,16e3,73600,15e4],[13956,76800,-19e4,15644,79088,15e4],[16e3,73600,-19e4,25600,75200,-19e4],[16e3,72e3,-19e4,36800,73600,-19e4],[22400,27756,-189700,23994,28800,-189543],[22550,35200,-190400,22551,59200,-189118],[22400,0,-190088,27201,1600,-188800],[22400,3200,-190101,78400,20944,-189418],[22400,28800,-190400,24e3,32e3,-187462],[22400,68800,-19e4,24e3,70400,-186800],[22400,1600,-190088,24e3,3200,-181856],[24e3,1600,-190088,27201,3200,-188800],[24e3,29731,-190400,27201,32e3,-188800],[24e3,68800,-19e4,27201,70400,-182999],[25600,73600,-19e4,28800,75200,15e4],[27449,33600,-190400,27450,59200,-189118],[27200,28937,-190400,73600,32e3,-187462],[27200,68800,-19e4,28800,70400,-186800],[27200,0,-190088,28800,3200,-181856],[28800,0,-190088,30400,1600,-189237],[28800,73600,-19e4,36800,75200,-19e4],[28800,68800,-19e4,65600,70400,-19e4],[28800,1600,-190088,72e3,3200,-189237],[30400,0,-190088,33600,1600,-185600],[33600,0,-190088,62400,1600,-189237],[35200,32e3,-190400,57600,33538,-187812],[36800,72e3,-19e4,4e4,73600,15e4],[38256,76800,-19e4,39944,79088,15e4],[36800,73600,-19e4,8e4,75200,15e4],[4e4,72e3,-19e4,8e4,73600,-19e4],[57600,32e3,-190400,75200,33600,-189118],[62400,0,-190088,65600,1600,-156800],[63018,49600,-190344,65600,54401,-97600],[62400,54400,-190400,70400,56001,-97600],[64e3,56e3,-190400,68800,57600,-97600],[64099,49037,-190344,69300,49600,-97600],[65600,49600,-189657,67200,51200,-189656],[66300,57600,-190400,67101,59200,-189599],[65600,62400,-190400,67200,68800,-189599],[65600,51200,-190400,68800,54401,-189599],[65600,0,-190088,72e3,1600,-189237],[67200,68800,-19e4,72e3,70400,-19e4],[67200,49600,-190344,70101,51200,-97600],[68800,56e3,-190344,69300,56119,-189656],[68800,51200,-190344,70382,54401,-97600],[72e3,68800,-19e4,73600,70400,-186800],[72e3,0,-190088,73600,3200,-181856],[73600,29731,-190400,75e3,30400,-188800],[75050,33600,-190400,75200,59200,-189118],[73600,0,-190088,78400,3200,-188800],[73600,30400,-190400,78400,32e3,-188800],[73600,68800,-19e4,76800,70400,-182999],[77100,24574,-19e4,78400,30400,-188800],[76818,64612,-19e4,78400,66988,-188800],[76800,68800,-19e4,78400,70400,-186800],[78400,33600,-190400,79950,59200,-189118],[78400,68800,-19e4,8e4,70400,-19e4],[78400,0,-190101,8e4,20944,-163200],[78400,24393,-19e4,8e4,30226,-163200],[78400,30881,-190400,8e4,33600,-97600],[78400,59200,-190400,8e4,62400,-97600],[78400,64e3,-19e4,79900,67169,-97600],[81600,73600,-19e4,83200,75200,-19e4],[81600,75200,-19e4,83801,76701,15e4],[83200,0,-19e4,84800,31801,15e4],[83200,60500,-19e4,83801,70400,15e4],[83200,72e3,-19e4,83801,75200,15e4],[-8701,46400,-187313,-8e3,52800,-183649],[-8407,44800,-187313,-6400,46400,-183649],[-8407,52800,-187313,-6400,54401,-183649],[-8e3,46400,-187313,-1600,52800,-187312],[-7538,43200,-187313,-4800,44801,-183649],[-7538,54400,-187313,-4800,56001,-183649],[-6400,44800,-187313,-1600,46400,-187312],[-6400,52800,-187313,-1600,54401,-187312],[-6151,41600,-187313,-3200,43200,-183649],[-6151,56e3,-188238,6151,57600,-183649],[-4800,43200,-187313,-1600,44801,-187312],[-4800,54400,-187313,-1600,56001,-187312],[-4351,4e4,-188238,4351,41600,-183649],[-3332,57600,-188238,3332,59200,-183649],[-3200,41600,-187313,-1600,43200,-187312],[-738,35200,-188238,738,4e4,-185962],[-738,62400,-188238,738,64413,-185962],[-1600,51200,-188238,1600,56001,-184062],[-1600,41600,-188238,1600,51200,-183143],[1600,41600,-187313,3200,43200,-187312],[1600,43200,-187313,4800,44801,-187312],[1600,54400,-187313,4800,56001,-187312],[1600,44800,-187313,6400,46400,-187312],[1600,52800,-187313,6400,54401,-187312],[1600,46400,-187313,8e3,52800,-187312],[3200,41600,-187313,6151,43200,-183649],[4800,43200,-187313,7538,44801,-183649],[4800,54400,-187313,7538,56001,-183649],[6400,44800,-187313,8407,46400,-183649],[6400,52800,-187313,8407,54401,-183649],[8e3,46400,-187313,8701,52800,-183649],[-78601,62400,-187069,-78400,63563,-177768],[-73244,3200,-185826,-72750,14269,-184918],[-73600,62037,-187069,-72800,63563,-177768],[-28138,62037,-187069,-27200,63563,-177768],[-24e3,62037,-187069,-22337,63563,-177768],[22318,62037,-187069,24e3,63563,-177768],[27674,3874,-185826,28169,14269,-184918],[27200,62037,-187069,28119,63563,-177768],[29187,18,-186638,30400,838,-183062],[30400,7281,-185638,31682,7438,-184062],[33987,18,-186638,36800,838,-185600],[35200,7281,-185638,36482,7438,-184062],[36800,18,-186300,37394,838,-183400],[72781,62037,-187069,73600,63563,-177768],[78400,62400,-187069,78582,63563,-177768],[-23732,32e3,-184501,23732,33600,-184500],[-20800,19200,-185600,-19200,19838,-166087],[-11201,19200,-185600,-9600,19838,-166087],[-8e3,51200,-184326,-6400,52800,-183649],[-8e3,46400,-184326,-1600,51200,-183612],[-6400,51200,-184313,-1600,52800,-184062],[-6400,52800,-184326,-4800,54401,-183649],[-6400,44800,-184326,-1600,46400,-183612],[-6400,19200,-185600,-5937,19807,-166137],[-4800,52800,-184313,-1600,54401,-184062],[-4800,43200,-184326,-3200,44801,-183649],[-4800,54400,-184326,-3200,56001,-183649],[-3200,43200,-184313,-1600,44801,-184062],[-3200,54400,-184313,-1600,56001,-184062],[-3200,41600,-184326,-1600,43200,-183649],[-332,8100,-185600,650,8101,-172893],[1600,43200,-184313,3200,44801,-184062],[1600,54400,-184313,3200,56001,-184062],[1600,44800,-184313,4800,46400,-184062],[1600,52800,-184313,4800,54401,-184062],[1600,46400,-184313,6400,48e3,-184062],[1600,51200,-184313,6400,52800,-184062],[1600,41600,-184326,3200,43200,-183649],[1600,48e3,-184313,4800,51200,-183468],[3200,43200,-184326,4800,44801,-183649],[3200,54400,-184326,4800,56001,-183649],[4800,48e3,-184313,6400,51200,-184062],[4800,44800,-184326,6400,46400,-183649],[4800,52800,-184326,6400,54401,-183649],[5631,8100,-185600,6576,8101,-172849],[6400,46400,-184326,8e3,52800,-183649],[22268,1600,-185600,22401,1763,-181856],[22268,0,-185600,24e3,1600,-181856],[22474,14168,-185213,23113,15851,-183768],[30099,7281,-185532,30400,7438,-184168],[34900,7281,-185532,35200,7438,-184168],[-77951,68800,-183601,-76800,70400,-182999],[-73600,68800,-183601,-73449,70400,-182999],[-27488,68800,-183601,-27200,70400,-182999],[-24e3,68800,-183601,-22987,70400,-182999],[22968,68800,-183601,24e3,70400,-182999],[27200,68800,-183601,27469,70400,-182999],[30400,0,-184001,33600,1600,-96e3],[33987,18,-184001,36800,838,-183062],[73431,68800,-183601,73600,70400,-182999],[76800,68800,-183601,77932,70400,-182999],[-78400,62037,-182401,-73600,63563,-177768],[-78400,24393,-182401,-76912,31388,-171200],[-78400,64431,-182401,-76800,67169,-171200],[-76738,22400,-181494,-74662,23e3,-181306],[-54401,75349,-181113,-44800,76732,-180387],[-43200,75349,-181113,-33600,76732,-180387],[-27201,62037,-182401,-24e3,63563,-177768],[-23863,19200,-182401,-22400,19807,-166137],[16e3,75349,-181113,25600,76732,-180387],[24181,22400,-181494,26263,23e3,-181306],[24e3,62037,-182401,27201,63563,-177768],[28800,75349,-181113,36800,76732,-180387],[73600,62037,-182401,78400,63563,-177768],[76912,24393,-182401,78400,31388,-171200],[76800,64431,-182401,78400,67169,-171200],[-76800,64956,-180682,-76631,66644,-179818],[76631,64956,-180682,76800,66644,-179818],[-78400,0,-175044,-72e3,1600,-171200],[-32e3,18,-175044,-24e3,19,-174956],[-6400,18,-175044,-3200,19,-174956],[22068,18,-175044,30400,19,-174956],[33600,18,-175044,62400,19,-174956],[65600,18,-175044,70400,19,-174956],[65600,49600,-174907,67200,51200,-174212],[66300,57600,-174963,67101,60800,-174162],[66300,64e3,-174963,67101,70400,-174162],[65600,51200,-174963,68800,54401,-174162],[65600,60800,-174963,67200,64e3,-168431],[68800,56e3,-174907,69300,56119,-174212],[70400,0,-175044,72e3,1600,-163200],[72e3,0,-175044,78400,1600,-171200],[-78400,1600,-172951,-72e3,3200,-171200],[-78400,62037,-172901,-72e3,63563,-171200],[-75844,3200,-172951,-75324,11201,-172512],[-75800,11200,-172951,-73868,14400,-172024],[-72e3,60800,-172901,-67200,64e3,-167099],[-44213,53262,-173076,-43200,56457,-166924],[-43200,54400,-174232,-36800,57600,-165768],[-43200,53262,-174350,-35512,54401,-165650],[-36800,54400,-172994,-35631,56457,-167006],[35631,54400,-172994,36800,56457,-167006],[35512,53262,-174350,43200,54401,-165650],[36800,54400,-174232,43200,57600,-165768],[43200,53262,-173076,44213,56457,-166924],[67200,60800,-172901,72e3,64e3,-167099],[71856,1600,-172951,72e3,1763,-167049],[72e3,1600,-172951,78400,3200,-171200],[72e3,62037,-172901,78400,63563,-171200],[73768,11200,-172951,75800,14400,-172106],[75324,3200,-172951,75844,11201,-172537],[-79900,62400,-171569,-78400,64e3,-168431],[-77400,68800,-172251,-72e3,70400,-167749],[-75213,14400,-172744,-73868,15913,-172024],[-72e3,18618,-171713,-71306,24182,-168287],[-67200,60800,-171569,-52800,64e3,-168431],[-54401,75349,-171863,-44800,76732,-171137],[-52800,62400,-171569,-51200,64e3,-167600],[-52800,60800,-171569,-49600,62400,-162987],[-51200,62400,-171569,51200,64e3,-168431],[-49600,60800,-171569,51200,62400,-168431],[-43200,75349,-171863,-33600,76732,-171137],[-41319,57600,-171463,-38400,59200,-168537],[-1600,0,-172800,1600,1600,-96e3],[16e3,75349,-171863,25600,76732,-171137],[28800,75349,-171863,36800,76732,-171137],[35174,37,-172438,37026,100,-171468],[38400,57600,-171463,41319,59200,-168537],[41149,49,-172326,43013,113,-171756],[51200,62400,-171569,52800,64e3,-167600],[51200,60800,-171569,54401,62400,-162987],[52800,62400,-171569,65600,64e3,-168431],[54400,60800,-171569,65600,62400,-168431],[71306,18618,-171713,72e3,24182,-168287],[72e3,68800,-172251,77400,70400,-167749],[73768,14400,-172744,75213,15851,-172106],[78400,62400,-171569,79900,64e3,-168431],[-76101,72e3,-170963,-73600,73600,-169037],[-72e3,54400,-170732,-68800,57600,-169268],[-72e3,57600,-170732,-57587,60800,-169268],[-72e3,64e3,-170963,72e3,70400,-169037],[-72e3,0,-171200,-71856,1763,-167049],[-69913,52800,-169994,-68800,54401,-169243],[-69626,52756,-169994,-57812,52800,-169243],[-64044,18,-170413,-63956,19,-148800],[-64e3,52800,-169994,-57587,54401,-169243],[-57600,54400,-169838,-57587,57600,-169400],[-54401,72e3,-170963,-51200,73632,-169037],[-40150,59200,-170288,-39568,60800,-169712],[-38400,57600,-170732,-38399,57913,-169268],[-33600,18,-170413,-30400,19,-97600],[-12800,72e3,-170963,-8e3,73600,-169037],[8e3,72e3,-170963,12800,73600,-169037],[30400,72e3,-170963,33600,73632,-169037],[38399,57600,-170732,38400,57913,-169268],[39568,59200,-170288,40150,60800,-169712],[51200,72e3,-170963,56001,73600,-169037],[60774,54968,-170732,62400,56001,-169268],[60774,56e3,-170732,64e3,57600,-169268],[60774,57600,-170732,72e3,60800,-169268],[68800,56e3,-170732,72e3,57600,-169268],[70400,54968,-170732,72e3,56001,-169268],[36800,18,-168094,4e4,163,-159087],[44800,18,-169051,48e3,413,-159087],[-78400,0,-168e3,-72e3,3200,-167049],[-77069,62037,-168e3,-72e3,63563,-167099],[-78400,24393,-168e3,-76912,31388,-131200],[-78400,64431,-168e3,-76800,67169,-131200],[-75844,3200,-167463,-75324,11201,-167049],[-75800,11200,-167894,-73768,15851,-167049],[-22401,19200,-166582,-20800,19807,-166149],[-19200,19200,-166582,-11200,19807,-166149],[-9600,19200,-167394,-6400,19807,-166149],[72e3,1600,-168e3,78400,3200,-167049],[72e3,62037,-168e3,77069,63563,-167099],[72e3,0,-168e3,73600,1600,-163200],[73868,11200,-167976,75800,15913,-167049],[73600,0,-167232,78400,1600,-167049],[75324,3200,-167488,75844,11201,-167049],[77100,24574,-168e3,78400,31388,-163200],[76800,64431,-168e3,78400,67169,-131200],[-51326,59949,-165500,-51200,60800,-162987],[-51200,59200,-165500,-50456,60800,-148143],[24e3,18,-166400,25600,19,-135600],[25600,18,-166400,27201,19,-161856],[35200,18,-165075,36800,19,-159087],[4e4,18,-165607,44801,163,-159087],[48e3,18,-165075,62400,19,-159087],[52674,59949,-165500,52800,60800,-162987],[52800,59200,-165500,53544,60800,-148143],[65600,18,-165075,67200,19,-159087],[67200,18,-165075,70400,19,-163200],[27200,18,-164444,28800,19,-159899],[68800,30400,-163832,72e3,33600,-138168],[-54401,75349,-162613,-44800,76732,-161887],[-43200,75349,-162613,-33600,76732,-161887],[16e3,75349,-162613,25600,76732,-161887],[28800,75349,-162613,36800,76732,-161887],[28800,18,-162488,30400,19,-159087],[33600,18,-162894,35200,19,-159087],[68381,31862,-162701,68800,32101,-139300],[-76800,64956,-161182,-76631,66644,-160318],[-51200,59099,-160607,-50556,59200,-155462],[52562,19200,-161538,67200,20800,-160562],[52800,59099,-160607,53444,59200,-155462],[54924,13068,-161538,67200,19200,-160562],[76631,64956,-161182,76800,66644,-160318],[65600,49600,-159463,67200,51200,-158774],[66300,57600,-159519,67101,70400,-158718],[65600,51200,-159519,68800,54401,-158718],[68800,56e3,-159463,69300,56119,-158774],[84800,18,-159932,87201,19,-159087],[-51326,59099,-158063,-51200,59200,-155462],[-51482,59200,-158063,-51200,60800,-148143],[34143,3700,-157388,35200,7988,-144612],[35200,4800,-157757,44719,6151,-157268],[35200,3200,-157882,67200,4800,-156800],[35200,6675,-157388,67200,8e3,-155200],[36812,8e3,-157488,40032,10119,-155806],[47274,4800,-157882,65876,6151,-157237],[50406,1743,-157882,58376,3200,-157237],[52674,59099,-158063,52800,59200,-155462],[52518,59200,-158063,52800,60800,-148143],[63937,22112,-157675,65200,22751,-144324],[55581,8e3,-155838,64338,12319,-155200],[11924,18,-154251,12800,19,-152406],[12800,18,-154251,14400,19,-151350],[-54401,75349,-153363,-44800,76732,-152637],[-51482,60800,-153057,-50987,62025,-148143],[-43200,75349,-153363,-33600,76732,-152637],[14400,18,-153194,15675,19,-151350],[16e3,75349,-153363,25600,76732,-152637],[28800,75349,-153363,36800,76732,-152637],[52518,60800,-153057,53013,62025,-148143],[71237,33600,-152582,74401,35200,-149418],[72e3,35200,-152013,73600,35863,-149987],[72e3,32837,-152582,74401,33600,-149418],[6125,18,-150551,9600,19,-147650],[71812,35200,-151875,72e3,35863,-150124],[73600,35200,-151875,73832,35863,-150124],[-71163,12800,-149563,-70400,13207,-133637],[-69913,52800,-149613,-68800,70400,-148862],[-69626,52756,-149613,-57812,52800,-148862],[-70400,12800,-149550,-68800,13207,-148306],[-68800,12800,-149550,-67200,13207,-149118],[-67200,12800,-149613,-65600,13238,-133587],[-65600,12800,-149550,-57600,13207,-149118],[-64e3,52800,-149613,-57587,54401,-148862],[-58213,57600,-149550,-57587,70400,-148931],[-57600,54400,-149457,-57587,57600,-149018],[-57600,12800,-149613,-54400,13238,-133587],[-54401,12800,-149550,-52800,13207,-149118],[-52800,12800,-149563,-51037,13207,-133637],[9600,18,-149494,9876,19,-147650],[1600,18,-146851,4800,19,-142956],[35200,6675,-146194,67200,8e3,-144612],[36812,8e3,-146194,40032,10119,-144512],[-54401,75349,-144113,-44800,76732,-143387],[-43200,75349,-144113,-33600,76732,-143387],[16e3,75349,-144113,25600,76732,-143387],[28800,75349,-144113,36800,76732,-143387],[35200,4800,-144732,44719,6151,-144243],[35200,3200,-145600,67200,4800,-144118],[47274,4800,-144763,65876,6151,-144118],[50406,1743,-144763,58376,3200,-144118],[62400,0,-145600,65600,738,-128443],[65600,49600,-144026,67200,51200,-143337],[66300,57600,-144082,67101,70400,-143281],[65600,51200,-144082,68800,54401,-143281],[68800,56e3,-144026,69300,56119,-143337],[-78400,18,-143044,-70400,19,-142956],[-51200,18,-143044,-33600,19,-142956],[-30400,18,-143044,-6400,19,-142956],[-6400,18,-143150,-4800,19,-141306],[-4800,18,-143150,-1600,19,-140249],[4800,18,-143044,24e3,19,-142956],[25600,18,-143044,27201,19,-142956],[27200,18,-143044,28800,19,-137556],[28800,18,-143044,30400,19,-139512],[33600,18,-143044,35200,19,-139106],[35200,18,-143044,62400,19,-136925],[65600,18,-143044,67200,19,-136925],[84800,18,-142913,87201,19,-142068],[-76800,64956,-141682,-76631,66644,-140818],[52562,19200,-141438,67200,20800,-140462],[54924,13068,-141438,67200,19200,-140462],[76631,64956,-141682,76800,66644,-140818],[-11276,18,-139450,-11200,19,-137606],[-11201,18,-139450,-8e3,19,-136549],[25600,18,-140144,27201,19,-135600],[-8e3,18,-138394,-7524,19,-136549],[12825,18,-139150,16576,19,-136250],[67200,18,-137600,72682,19,-136925],[77100,24574,-137600,78400,31388,-131200],[78400,24393,-137600,8e4,30226,-97600],[78400,0,-137600,8e4,20944,-96e3],[-70400,12800,-134894,-68800,13207,-133649],[-54401,75349,-134863,-44800,76732,-134137],[-51200,74,-135419,-49600,344,-129706],[-49600,37,-135419,-48324,163,-132068],[-43200,75349,-134863,-33600,76732,-134137],[-40538,62,-135444,-39974,126,-133618],[-17075,18,-135750,-13324,19,-132849],[7024,18,-135451,8e3,19,-133606],[8e3,18,-135451,9600,19,-132550],[16e3,75349,-134863,25600,76732,-134137],[28800,75349,-134863,36800,76732,-134137],[-78400,0,-132951,-72e3,1763,-131200],[-78400,62037,-132900,-72e3,63563,-131200],[-72e3,0,-134400,-70400,3200,-127049],[-72e3,60800,-132900,-67200,64e3,-127100],[-68800,12800,-134082,-67200,13207,-133649],[-65600,12800,-134082,-57600,13207,-133649],[-54401,12800,-134082,-52800,13207,-133649],[-44213,53262,-133075,-43200,56457,-126925],[-43200,54400,-134232,-36800,57600,-125768],[-43200,53262,-134351,-35512,54401,-125649],[-36800,54400,-132994,-35631,56457,-127006],[9600,18,-134394,10775,19,-132550],[35631,54400,-132994,36800,56457,-127006],[35512,53262,-134351,43200,54401,-125649],[36800,54400,-134232,43200,57600,-125768],[43200,53262,-133075,44213,56457,-126925],[67200,60800,-132900,72e3,64e3,-127100],[71856,0,-132951,72e3,1763,-128e3],[72e3,0,-132951,78400,1763,-131200],[72e3,62037,-132900,78400,63563,-131200],[-79900,62400,-131569,-78400,64e3,-128431],[-77400,68800,-132251,-72e3,70400,-127749],[-67200,60800,-131569,-52800,64e3,-128431],[-52800,62400,-131569,-51200,64e3,-127600],[-52800,60800,-131569,-49600,62400,-122987],[-51200,62400,-131569,51200,64e3,-128431],[-49600,60800,-131569,51200,62400,-128431],[-41319,57600,-131463,-38400,59200,-128537],[-22875,18,-132050,-22400,19,-130206],[-22401,18,-132050,-19200,19,-129149],[1600,18,-131751,4800,19,-128850],[38400,57600,-131463,41319,59200,-128537],[51200,62400,-131569,52800,64e3,-127600],[51200,60800,-131569,54401,62400,-122987],[52800,62400,-131569,65600,64e3,-128431],[54400,60800,-131569,65600,62400,-128431],[65600,60800,-131569,67200,64e3,-127837],[72e3,68800,-132251,77400,70400,-127749],[78400,62400,-131569,79900,64e3,-128431],[-76101,72e3,-130963,-73600,73600,-129037],[-72e3,54400,-130732,-68800,57600,-128549],[-72e3,57600,-130732,-60774,60800,-128549],[-72e3,64e3,-130963,65600,70400,-128549],[-54401,72e3,-130963,-51200,73632,-129037],[-42113,24,-129707,-4e4,113,-126862],[-40150,59200,-130288,-39568,60800,-129712],[-4e4,24,-129707,-39831,94,-129443],[-38400,57600,-130732,-38399,57913,-129268],[-19200,18,-130994,-19125,19,-129149],[-12800,72e3,-130963,-8e3,73600,-129037],[4800,18,-130694,4976,19,-128850],[8e3,72e3,-130963,12800,73600,-129037],[30400,72e3,-130963,33600,73632,-129037],[38399,57600,-130732,38400,57913,-129268],[39568,59200,-130288,40150,60800,-129712],[51200,72e3,-130963,56001,73600,-129037],[60774,54968,-130732,62400,56001,-129268],[60774,56e3,-130732,64e3,57600,-129268],[60774,57600,-130732,65600,60800,-129268],[65600,57600,-130732,67200,60800,-127837],[65600,64e3,-130819,67200,70400,-127837],[67200,57600,-130732,72e3,60800,-129268],[67200,64e3,-130819,72e3,70400,-129181],[68800,56e3,-130732,70400,57600,-127893],[70400,54968,-130732,72e3,57600,-129268],[-69913,52800,-129238,-68800,54401,-128487],[-69626,52756,-129238,-57812,52800,-128487],[-64e3,52800,-129238,-57587,54401,-128487],[-58213,57600,-129169,-57587,60800,-128549],[-57600,54400,-129082,-57587,57600,-128643],[-28676,18,-128351,-27200,19,-126506],[-27201,18,-128351,-25600,19,-125450],[-4576,18,-128051,-1600,19,-125150],[47743,17600,-128944,48125,18188,-115756],[55974,17600,-128944,56357,18188,-115756],[65600,49600,-128588,67200,51200,-127893],[65600,51200,-128638,68800,54401,-127837],[-78400,0,-128e3,-72e3,1763,-127049],[-77069,62037,-128e3,-72e3,63563,-127100],[-78400,24393,-128e3,-76912,31388,-97600],[-78400,64431,-128e3,-76800,67169,-97600],[-25600,18,-127294,-24925,19,-125450],[72e3,0,-128e3,78400,1763,-127049],[72e3,62037,-128e3,77069,63563,-127100],[76912,24393,-128e3,78400,31388,-97600],[76800,64431,-128e3,78400,67169,-97600],[-54401,75349,-125613,-44800,76732,-124887],[-51326,59949,-125501,-51200,60800,-122987],[-51200,59200,-125501,-50456,60800,-108143],[-43200,75349,-125613,-33600,76732,-124887],[16e3,75349,-125613,25600,76732,-124887],[28800,75349,-125613,36800,76732,-124887],[52674,59949,-125501,52800,60800,-122987],[52800,59200,-125501,53544,60800,-108143],[-10376,18,-124351,-9600,19,-122506],[-9600,18,-124351,-6625,19,-121450],[-76800,64956,-122182,-76631,66644,-121318],[76631,64956,-122182,76800,66644,-121318],[-51200,59099,-120607,-50556,59200,-115462],[-16175,18,-120650,-16e3,19,-118806],[-16e3,18,-120650,-12800,19,-117749],[52800,59099,-120607,53444,59200,-115462],[-12800,18,-119594,-12424,19,-117749],[-51326,59099,-118063,-51200,59200,-115462],[-51482,59200,-118063,-51200,60800,-108143],[-21975,18,-116950,-19200,19,-114049],[52674,59099,-118063,52800,59200,-115462],[52518,59200,-118063,52800,60800,-108143],[-54401,75349,-116363,-44800,76732,-115637],[-43200,75349,-116363,-33600,76732,-115637],[-19200,18,-115894,-18224,19,-114049],[16e3,75349,-116363,25600,76732,-115637],[28800,75349,-116363,36800,76732,-115637],[-51482,60800,-113057,-50987,62025,-108143],[-28800,18,-113250,-27200,19,-110956],[-27201,18,-113250,-24e3,19,-110349],[52518,60800,-113057,53013,62025,-108143],[65600,49600,-113144,67200,51200,-112456],[66300,57600,-113200,67101,70400,-112399],[65600,51200,-113200,68800,54401,-112399],[68800,56e3,-113144,69300,56119,-112456],[-78400,18,-111044,-70400,19,-110956],[-51200,18,-111044,-35200,19,-110956],[-35200,18,-111044,-33600,19,-97600],[-30400,18,-111044,-28800,19,-110956],[-24e3,18,-111044,-11200,19,-110956],[-11201,18,-111044,-9600,19,-97600],[-9600,18,-111044,-1600,19,-110956],[1600,18,-111044,30400,19,-110956],[33600,18,-111044,46400,19,-110956],[72e3,18,-111044,78400,19,-110956],[-69913,52800,-108857,-68800,54401,-108106],[-69626,52756,-108857,-57812,52800,-108106],[-64e3,52800,-108857,-57600,54401,-108106],[-69913,54400,-108788,-69287,70400,-108168],[-58213,57600,-108788,-57587,70400,-108168],[-57600,53118,-108700,-57587,57600,-108262],[-54401,75349,-107113,-44800,76732,-106387],[-43200,75349,-107113,-33600,76732,-106387],[16e3,75349,-107113,25600,76732,-106387],[28800,75349,-107113,36800,76732,-106387],[-76800,64956,-102682,-76631,66644,-101818],[76631,64956,-102682,76800,66644,-101818],[-65600,0,-102400,-62400,1600,-96e3],[62400,0,-102400,65600,1600,-96e3],[-54401,75349,-97863,-44800,76732,-97137],[-43200,75349,-97863,-33600,76732,-97137],[-36138,22400,-97632,-33600,24e3,-96e3],[-9600,22400,-97632,-8e3,23919,-97224],[16e3,75349,-97863,25600,76732,-97137],[28800,75349,-97863,36800,76732,-97137],[-78400,0,-96675,-65600,1600,-96674],[-78400,1600,-97294,-35200,3200,-96e3],[-62400,0,-97294,-35200,1600,-96e3],[-33600,22400,-97151,-32e3,24e3,-96e3],[-32e3,22400,-97151,-31562,24e3,-87849],[-12438,22400,-97151,-11200,24e3,-87849],[-11201,22400,-97294,-9600,24e3,-96e3],[-8e3,22400,-97294,-7862,23769,-96e3],[-8e3,0,-97294,-1600,1600,-96e3],[-8e3,1600,-97294,78400,3200,-96e3],[-5307,11637,-96863,15388,20363,-96599],[1600,0,-96675,30400,1600,-96674],[30593,14400,-97600,30594,20800,-96187],[31937,22400,-97432,35100,24e3,-96968],[30593,12849,-97600,36444,14400,-96187],[30593,20800,-97600,36444,22401,-96187],[33600,0,-96675,62400,1600,-96674],[36443,14400,-97600,36444,20800,-96187],[65600,0,-96675,78400,1600,-96674],[-30400,72e3,-95357,-12800,73600,-89600],[-12800,72e3,-95357,-11200,73600,-89037],[-54401,75349,-92863,-44800,76732,-92137],[-43200,75349,-92863,-33600,76732,-92137],[16e3,75349,-92863,25600,76732,-92137],[28800,75349,-92863,36800,76732,-92137],[-83200,73600,-92500,-8e4,75200,-92500],[81600,73600,-92500,83200,75200,-92500],[-76101,72e3,-90963,-73600,73600,-89037],[-54401,72e3,-90963,-51200,73632,-89037],[-11201,72e3,-90963,-8e3,73600,-89037],[8e3,72e3,-90963,12800,73600,-89037],[30400,72e3,-90963,33600,73632,-89037],[51200,72e3,-90963,56001,73600,-89037],[-8e4,0,-89601,-78400,20944,32e3],[-72e3,18618,-88438,-71931,24e3,-88287],[-72e3,0,-89601,-70400,2063,-87049],[-70400,0,-88326,-65600,1600,-88325],[-70400,1600,-89413,-35200,3200,-88e3],[-65563,14400,-88813,-65562,20800,-88e3],[-65563,12849,-88813,-59712,14400,-88e3],[-65563,20800,-88813,-60800,24e3,-87387],[-65600,0,-89275,-62400,1600,-84800],[-62400,0,-89413,-35200,1600,-88e3],[-60800,14400,-88813,-59712,21969,-88e3],[-36138,22400,-89601,-32e3,24e3,-87368],[-11201,22400,-89601,-9600,24e3,-87706],[-8e3,0,-89413,-1600,1600,-88e3],[-8e3,1600,-89413,70400,3200,-88e3],[-8e3,22400,-89413,-7862,23769,-87706],[-5307,11637,-88401,15388,20363,-88137],[-1600,0,-89275,1600,1600,-54800],[1600,0,-88326,30400,1600,-88325],[30400,0,-89275,33600,1600,-57800],[33600,0,-88326,62400,1600,-88325],[62400,0,-89275,65600,1600,-83681],[65600,0,-88326,70400,1600,-88325],[71931,18618,-88438,72e3,24e3,-88287],[70400,0,-89601,72e3,2063,-87049],[78400,0,-89601,8e4,20944,32e3],[-8e4,24393,-88e3,-78400,32719,30400],[-8e4,59581,-88e3,-78400,62400,30400],[-79900,64e3,-88e3,-78400,67169,30400],[-78400,0,-88e3,-72e3,3200,-87049],[-78400,24393,-88e3,-76912,31388,-51200],[-78400,64431,-88e3,-76800,67169,-51200],[-75844,3200,-87463,-75324,11201,-87049],[-75800,11200,-87894,-73768,15851,-87049],[-68800,52800,-88e3,-64e3,54401,30400],[-68800,54400,-88e3,-57600,57600,30400],[-35200,0,-88e3,-33600,1600,-77150],[-33600,0,-88e3,-30400,1125,-54800],[-11201,0,-88e3,-9600,1600,-77150],[-9600,22400,-87776,-8e3,23919,-87368],[63018,49600,-88e3,65600,54401,30400],[62400,54400,-88e3,70400,56001,30400],[64e3,56e3,-88e3,68800,57600,30400],[64099,49037,-88e3,69300,49600,30400],[67200,49600,-88e3,70101,51200,30400],[68800,51200,-88e3,70382,54401,30400],[72e3,0,-88e3,78400,3200,-87049],[73868,11200,-87975,75800,15913,-87049],[75324,3200,-87488,75844,11201,-87049],[76912,24393,-88e3,78400,31388,-51200],[76800,64e3,-88e3,78400,67169,-51200],[78400,24393,-88e3,8e4,32719,30400],[78400,59581,-88e3,8e4,62400,30400],[78400,64e3,-88e3,8e4,67169,30400],[-68551,18300,-85338,-67593,18301,-69337],[-60757,18300,-85350,-59718,18301,-69343],[-28713,74,-84863,-27606,138,-83050],[-76800,64956,-83788,-76631,66644,-82924],[-54401,75349,-83613,-44800,76732,-82887],[-43200,75349,-83613,-33600,76732,-82887],[-36213,49,-84244,-35200,126,-82356],[-30400,37,-83807,-29387,100,-82556],[16e3,75349,-83613,25600,76732,-82887],[28800,75349,-83613,36800,76732,-82887],[76631,64956,-83788,76800,66644,-82924],[-78400,18,-79044,-72e3,19,-78956],[-4e4,18,-79044,-38400,19,-78956],[-38400,18,-79607,-36800,413,-77100],[-36800,18,-79044,-35200,19,-78956],[-30400,18,-79044,-11200,19,-78956],[-9600,18,-79044,-3200,19,-78956],[-3200,18,-79044,-1600,19,-78e3],[1600,18,-79044,30400,19,-78e3],[33600,18,-79044,43200,19,-78e3],[43200,18,-79044,62400,19,-78956],[77243,18,-79044,78400,19,-78956],[65600,49600,-77407,67200,51200,-76712],[66300,57600,-77463,67101,70400,-76662],[65600,51200,-77463,68800,54401,-76662],[68800,56e3,-77407,69300,56119,-76712],[-54401,75349,-74363,-44800,76732,-73637],[-43200,75349,-74363,-33600,76732,-73637],[16e3,75349,-74363,25600,76732,-73637],[28800,75349,-74363,36800,76732,-73637],[-69913,52800,-72494,-68800,70400,-71743],[-69626,52756,-72494,-57812,52800,-71743],[-64e3,52800,-72494,-57587,54401,-71743],[-58213,57600,-72432,-57587,70400,-71812],[-57600,54400,-72338,-57587,57600,-71900],[-65600,0,-69688,-62400,1125,-54800],[-1950,18,-66600,-1600,19,-65799],[1600,18,-66600,30400,19,-65799],[33600,18,-66600,42351,19,-65799],[-76800,64956,-65501,-76631,66644,-64643],[-54401,75349,-65113,-44800,76732,-64387],[-43200,75349,-65113,-33600,76732,-64387],[16e3,75349,-65113,25600,76732,-64387],[28800,75349,-65113,36800,76732,-64387],[76631,64956,-65501,76800,66644,-64643],[65600,49600,-61963,67200,51200,-61275],[66300,57600,-62019,67101,70400,-61218],[65600,51200,-62019,68800,54401,-61218],[68800,56e3,-61963,69300,56119,-61275],[-76901,4493,-59613,-75200,5707,-58387],[-76901,8974,-59613,-75200,10188,-58387],[-78400,0,-59950,-75200,1600,-51200],[-67200,4493,-59613,-64e3,5707,-58387],[-67200,8974,-59613,-64e3,10188,-58387],[-67200,0,-59950,-65600,1125,-54800],[-57600,9600,-59613,-54400,10188,-58387],[-57600,0,-59950,-52800,1125,-54800],[-56001,4493,-59613,-54400,6400,-57800],[-56001,8e3,-59613,-54400,9600,-57800],[-46400,4493,-59613,-43200,6400,-57800],[-46400,8e3,-59613,-43200,10188,-57800],[-46400,0,-59950,-43200,1125,-54800],[-36800,0,-59950,-33600,1125,-54800],[-35200,4493,-59613,-33600,5707,-58387],[-35200,8974,-59613,-33600,10188,-58387],[-25600,4493,-59613,-23499,5707,-58387],[-25600,8974,-59613,-23499,10188,-58387],[-25600,0,-59950,-22400,1125,-54800],[18999,4493,-59613,20800,5707,-58387],[18999,8974,-59613,20800,10188,-58387],[17600,0,-59950,20800,1125,-54800],[28800,0,-59950,30400,1125,-54800],[30400,4493,-59613,32313,5707,-57600],[30400,8974,-59613,32313,10188,-57600],[-8e4,-14150,-57601,29701,-12800,-34400],[-8e4,-11201,-57601,30400,-9600,-34400],[-75200,0,-57832,-72e3,1600,-51200],[-72e3,0,-57832,-70400,1600,-47049],[-70400,0,-57832,-67200,363,-54800],[-62400,0,-57832,-57600,363,-54800],[-55200,6400,-58201,-44800,8e3,-57800],[-54401,4800,-59200,-46400,6400,-57800],[-54401,8e3,-59200,-46400,9600,-57800],[-52800,0,-57832,-46400,363,-54800],[-43200,0,-57832,-36800,363,-54800],[-30400,0,-57832,-25600,363,-54800],[-22401,0,-57832,-1600,363,-54800],[1600,0,-57832,17600,363,-54800],[20800,0,-57832,28800,363,-54800],[62400,0,-59200,65600,344,-1600],[-83750,-6201,-56e3,-83200,-5600,-55199],[-8e4,-8e3,-56e3,30400,-5600,-55199],[-79757,-1600,-56001,30157,0,-54800],[-8e4,-9600,-55701,28800,-8e3,-36199],[-76600,-1750,-55388,-73899,-1600,-55012],[-69188,-1750,-55388,-66487,-1600,-55012],[-61782,-1750,-55388,-59081,-1600,-55012],[-54369,-1750,-55388,-51668,-1600,-55012],[-54401,75349,-55863,-44800,76732,-55137],[-46963,-1750,-55388,-44262,-1600,-55012],[-43200,75349,-55863,-33600,76732,-55137],[-39550,-1750,-55388,-36849,-1600,-55012],[-32138,-1750,-55388,-29437,-1600,-55012],[-24732,-1750,-55388,-22031,-1600,-55012],[-17319,-1750,-55388,-14618,-1600,-55012],[-9913,-1750,-55388,-7212,-1600,-55012],[-2500,-1750,-55388,200,-1600,-55012],[4912,-1750,-55388,7613,-1600,-55012],[12318,-1750,-55388,15019,-1600,-55012],[16e3,75349,-55863,25600,76732,-55137],[19731,-1750,-55388,22432,-1600,-55012],[27137,-1750,-55388,29838,-1600,-55012],[28800,-9600,-55701,30400,-8e3,-55700],[28800,75349,-55863,36800,76732,-55137],[30400,-11201,-56e3,32e3,-49,-36199],[30400,0,-55851,33600,1600,32e3],[32e3,-11201,-56e3,8e4,-5600,-55199],[32e3,-50,-55851,8e4,0,-54400],[33600,0,-55851,35200,282,-5062],[35200,0,-55851,36800,213,-7149],[36800,0,-55851,56001,176,-36050],[56e3,0,-55851,57600,176,-5606],[57600,0,-55851,59200,176,-7112],[59200,0,-55851,62400,176,-36050],[65600,0,-55851,70400,282,-36050],[70400,0,-55701,72e3,1600,-46956],[72e3,0,-55701,78400,1600,-51200],[-78400,1600,-52951,-72e3,1763,-51200],[-78400,62037,-52900,-72e3,63563,-51200],[-72e3,1600,-52951,-71856,1763,-47049],[-72e3,60800,-52900,-67200,64e3,-47100],[-44213,53262,-53075,-43200,56457,-46925],[-43200,54400,-54232,-36800,57600,-45768],[-43200,53262,-54350,-35512,54401,-45650],[-36800,54400,-52994,-35631,56457,-47006],[35631,54400,-52994,36800,56457,-47006],[35512,53262,-54350,43200,54401,-45650],[36800,54400,-54232,43200,57600,-45768],[43200,53262,-53075,44213,56457,-46925],[67200,60800,-52900,72e3,64e3,-47100],[71856,1600,-52951,72e3,1763,-47049],[72e3,1600,-52951,78400,1763,-51200],[72e3,62037,-52900,78400,63563,-51200],[-79900,62400,-51569,-78400,64e3,-48431],[-77400,68800,-52250,-72e3,70400,-47750],[-69913,52800,-52113,-68800,54401,-51362],[-69626,52756,-52113,-57812,52800,-51362],[-70400,54400,-52050,-68800,60800,-49268],[-70400,64e3,-52050,-68800,70400,-49181],[-67200,60800,-52050,-52800,64e3,-48431],[-64e3,52800,-52113,-57587,54401,-51362],[-58213,57600,-52050,-57587,60800,-51431],[-59200,64e3,-52050,-56e3,70400,-49181],[-57600,54400,-51957,-57587,57600,-51518],[-52800,62400,-51569,-51200,64e3,-47600],[-52800,60800,-51569,-49600,62400,-42987],[-51200,62400,-51569,51200,64e3,-48431],[-49600,60800,-51569,51200,62400,-48431],[-41319,57600,-51463,-38400,59200,-48537],[38400,57600,-51463,41319,59200,-48537],[51200,62400,-51569,52800,64e3,-47600],[51200,60800,-51569,54401,62400,-42987],[52800,62400,-51569,65600,64e3,-48431],[54400,60800,-51569,65600,62400,-48431],[65600,60800,-51569,67200,64e3,-45781],[72e3,68800,-52250,77400,70400,-47750],[78400,62400,-51569,79900,64e3,-48431],[-76101,72e3,-50963,-73600,73600,-49037],[-72e3,54968,-50732,-70400,60800,-49268],[-72e3,64e3,-50819,-70400,70400,-49181],[-68800,57600,-50732,-60774,60800,-49268],[-68800,64e3,-50963,-59200,70400,-49037],[-56001,64e3,-50963,65600,70400,-49037],[-54401,72e3,-50963,-51200,73632,-49037],[-40150,59200,-50288,-39568,60800,-49712],[-38400,57600,-50732,-38399,57913,-49268],[-12800,72e3,-50963,-8e3,73600,-49037],[8e3,72e3,-50963,12800,73600,-49037],[30400,72e3,-50963,33600,73632,-49037],[38399,57600,-50732,38400,57913,-49268],[39568,59200,-50288,40150,60800,-49712],[51200,72e3,-50963,56001,73600,-49037],[60774,54968,-50732,62400,56001,-49268],[60774,56e3,-50732,64e3,57600,-49268],[60774,57600,-50732,65600,60800,-49268],[65600,57600,-50732,67200,60800,-45781],[65600,64e3,-50819,67200,70400,-45781],[67200,57600,-50732,72e3,60800,-49268],[67200,64e3,-50819,72e3,70400,-49181],[68800,56e3,-50732,70400,57600,-45837],[70400,54968,-50732,72e3,57600,-49268],[-78400,0,-48e3,-72e3,1763,-47049],[-77069,62037,-48e3,-72e3,63563,-47100],[-78400,24393,-48e3,-76912,31388,-11200],[-78400,64431,-48e3,-76800,67169,-11200],[-76800,64956,-47219,-76631,66644,-46356],[-54401,75349,-46613,-44800,76732,-45887],[-43200,75349,-46613,-33600,76732,-45887],[16e3,75349,-46613,25600,76732,-45887],[28800,75349,-46613,36800,76732,-45887],[31087,9600,-48e3,32313,10188,-44800],[65600,49600,-46526,67200,51200,-45837],[65600,51200,-46582,68800,54401,-45781],[72e3,0,-48e3,78400,1763,-46956],[72e3,62037,-48e3,77069,63563,-47100],[76631,64956,-47219,76800,66644,-46356],[76912,24393,-48e3,78400,31388,-11200],[76800,64431,-48e3,78400,67169,-11200],[-51326,59949,-45501,-51200,60800,-42987],[-51200,59200,-45501,-50456,60800,-28143],[31087,4493,-46400,32313,5707,-44800],[31087,8974,-46400,32313,9600,-44800],[52674,59949,-45501,52800,60800,-42987],[52800,59200,-45501,53544,60800,-28143],[-51200,59099,-40607,-50556,59200,-35462],[52800,59099,-40607,53444,59200,-35462],[-79757,-1600,-37101,30157,0,-35200],[-78400,0,-37101,-75200,1125,-32149],[-76600,-1750,-36888,-73899,-1600,-36512],[-75200,0,-37101,-67200,363,-34068],[-69188,-1750,-36888,-66487,-1600,-36512],[-67200,0,-37101,-65600,1125,-28350],[-65600,0,-37101,-62400,1125,-25600],[-61782,-1750,-36888,-59081,-1600,-36512],[-62400,0,-37101,-57600,363,-34068],[-57600,0,-37101,-52800,1125,-32149],[-54369,-1750,-36888,-51668,-1600,-36512],[-54401,75349,-37363,-44800,76732,-36637],[-51326,59099,-38063,-51200,59200,-35462],[-52800,0,-37101,-46400,363,-34068],[-51482,59200,-38063,-51200,60800,-28143],[-46963,-1750,-36888,-44262,-1600,-36512],[-46400,0,-37101,-43200,1125,-32149],[-43200,75349,-37363,-33600,76732,-36637],[-43200,0,-37101,-36800,363,-34068],[-39550,-1750,-36888,-36849,-1600,-36512],[-36800,0,-37101,-33600,1125,-32149],[-32138,-1750,-36888,-29437,-1600,-36512],[-33600,0,-37101,-30400,1600,32e3],[-30400,0,-37101,-25600,363,-34068],[-24732,-1750,-36888,-22031,-1600,-36512],[-25600,0,-37101,-22400,1125,-32149],[-22401,0,-37101,-1600,363,-34068],[-17319,-1750,-36888,-14618,-1600,-36512],[-9913,-1750,-36888,-7212,-1600,-36512],[-2500,-1750,-36888,200,-1600,-36512],[-1600,0,-37101,1600,363,145600],[1600,0,-37101,17600,363,-34068],[4912,-1750,-36888,7613,-1600,-36512],[12318,-1750,-36888,15019,-1600,-36512],[16e3,75349,-37363,25600,76732,-36637],[17600,0,-37101,20800,1125,-32149],[19731,-1750,-36888,22432,-1600,-36512],[20800,0,-37101,28800,363,-34068],[27137,-1750,-36888,29838,-1600,-36512],[28800,75349,-37363,36800,76732,-36637],[28800,0,-37101,30400,1125,-32149],[52674,59099,-38063,52800,59200,-35462],[52518,59200,-38063,52800,60800,-28143],[-8e4,-8e3,-36200,30400,-6e3,-36199],[28800,-9600,-36200,30400,-8e3,-36199],[32e3,-11201,-36200,8e4,-6e3,-36199],[32e3,-50,-36800,8e4,0,-36050],[70400,0,-36800,78400,0,-36199],[-76901,9600,-33713,-75200,10188,-32487],[-76800,4493,-33713,-75200,5707,-32487],[-76800,8974,-33713,-75200,9600,-32487],[-67200,4493,-33713,-64e3,5707,-32487],[-67200,8974,-33713,-64e3,10188,-32487],[-55200,6400,-34001,-44800,8e3,-33656],[-56001,4493,-34001,-54400,6400,-32487],[-56001,8e3,-34001,-54400,10188,-32487],[-54401,5393,-34001,-46400,6400,-33656],[-54401,8e3,-34001,-46400,8907,-33656],[-46400,4493,-34001,-43200,6400,-32487],[-46400,8e3,-34001,-43200,10188,-32487],[-37694,4468,-33719,-37187,4800,-33600],[-37694,6400,-33719,-37187,8e3,-33600],[-38400,8e3,-33850,-36800,14150,-32e3],[-38400,4800,-33850,-36800,6400,-31787],[-35082,8974,-33713,-34024,9600,-33600],[-35200,4493,-33713,-33600,5707,-32487],[-35200,9600,-33713,-33600,10188,-32662],[-25032,6400,-33719,-24531,8e3,-33600],[-25069,11200,-33850,-24487,14150,-32e3],[-25600,4468,-33719,-23499,4800,-32487],[-25600,8e3,-33850,-23499,11201,-32e3],[-25600,4800,-33850,-24e3,6400,-31787],[-24e3,4800,-33713,-23499,5707,-32487],[18999,9600,-33719,20800,11201,-33099],[19268,6400,-33719,19769,8e3,-33600],[19200,4468,-33719,20800,4800,-32487],[19200,8e3,-33850,20800,9600,-32e3],[19231,11200,-33850,19813,14150,-32e3],[19200,4800,-33850,20800,6400,-31787],[30400,4468,-35200,32e3,4800,-32487],[30400,8e3,-35200,32e3,14150,-32e3],[30400,4800,-35200,32e3,6400,-31787],[32e3,9600,-35200,32582,12800,-31775],[-76901,4612,-33538,-76800,5488,-32662],[-76901,8974,-33600,-76800,9600,-32568],[-57600,9600,-33538,-56e3,10188,-32662],[-51482,60800,-33057,-50987,62025,-28143],[18999,4612,-33538,19200,5488,-32662],[18999,8974,-33600,19200,9600,-33099],[32e3,4468,-33600,32313,4800,-32650],[32e3,8e3,-33600,32313,9600,-32e3],[32e3,4800,-33600,32313,6400,-31787],[32e3,12800,-33576,32582,15076,-31775],[52518,60800,-33057,53013,62025,-28143],[-70701,7281,-30932,-69118,7438,-29349],[-71613,18,-31932,-68206,838,-28350],[-69913,52800,-31738,-68800,70400,-30987],[-69626,52756,-31738,-57812,52800,-30987],[-65901,7281,-30932,-64318,7438,-29349],[-64e3,52800,-31738,-57587,54401,-30987],[-58213,57600,-31669,-57587,70400,-31050],[-57600,54400,-31582,-57587,57600,-31143],[10787,18,-31501,12013,19,-26500],[65600,49600,-31088,67200,51200,-30393],[66300,57600,-31138,67101,70400,-30337],[65600,51200,-31138,68800,54401,-30337],[68800,56e3,-31088,69300,56119,-30393],[-76800,64956,-28932,-76631,66644,-28068],[76631,64956,-28932,76800,66644,-28068],[-54401,75349,-28113,-44800,76732,-27387],[-43200,75349,-28113,-33600,76732,-27387],[16e3,75349,-28113,25600,76732,-27387],[28800,75349,-28113,36800,76732,-27387],[59450,93,-27919,60282,163,-26131],[-72463,17600,-25963,-72e3,19200,-11200],[-72e3,17600,-25951,-68800,17707,-25518],[-68800,17600,-26013,-67200,17738,-2387],[-67200,17600,-25951,-59200,17707,-25518],[-59200,17600,-26013,-56e3,17738,-2387],[-56001,17600,-25951,-54400,17707,-25518],[-54401,17600,-25963,-52937,17707,-2437],[-16e3,18,-24101,-12800,19,-11499],[61006,24,-24769,62400,413,-21124],[9600,18,-23901,12800,19,-11299],[65600,37,-22719,67457,100,-22149],[54400,74,-22082,54913,138,-20225],[-54401,75349,-18863,-44800,76732,-18137],[-43200,75349,-18863,-33600,76732,-18137],[16e3,75349,-18863,25600,76732,-18137],[28800,75349,-18863,36800,76732,-18137],[-78400,0,-15044,-72e3,1600,-12768],[-52800,18,-15044,-33600,19,-14956],[-30400,18,-15044,-16e3,19,-14956],[-12800,18,-15044,-1600,19,-14956],[1600,18,-15044,9600,19,-14956],[12800,18,-15044,30400,19,-14956],[36800,18,-15044,56001,19,-14956],[59200,18,-15044,62400,19,-14956],[65600,49600,-15644,67200,51200,-14956],[66300,57600,-15701,67101,70400,-14900],[65600,51200,-15701,68800,54401,-14900],[65600,18,-15044,70400,19,-14956],[68800,56e3,-15644,69300,56119,-14956],[70400,0,-15044,72e3,1600,-7049],[72e3,0,-15044,78400,1600,-11200],[-78400,1600,-12950,-72037,3200,-11200],[-78400,62037,-12900,-72e3,63563,-11200],[-75844,3200,-12950,-75324,11201,-12512],[-75800,11200,-12950,-73868,14400,-12024],[-72e3,60800,-12900,-67200,64e3,-7099],[-44213,53262,-13076,-43200,56457,-6924],[-43200,54400,-14232,-36800,57600,-5768],[-43200,53262,-14350,-35512,54401,-5649],[-36800,54400,-12994,-35631,56457,-7006],[35631,54400,-12994,36800,56457,-7006],[35512,53262,-14350,43200,54401,-5649],[36800,54400,-14232,43200,57600,-5768],[43200,53262,-13076,44213,56457,-6924],[67200,60800,-12900,72e3,64e3,-7099],[71856,1600,-12950,72e3,1763,-7049],[72e3,1600,-12950,78400,3200,-11200],[72e3,62037,-12900,78400,63563,-11200],[73768,11200,-12950,75800,14400,-12106],[75324,3200,-12950,75844,11201,-12537],[-79900,62400,-11569,-78400,64e3,-8431],[-77400,68800,-12251,-72e3,70400,-7749],[-75213,14400,-12744,-73868,15913,-12024],[-72e3,18618,-11713,-71306,24182,-8287],[-69913,52800,-11357,-68800,54401,-10606],[-69626,52756,-11357,-57812,52800,-10606],[-70400,54400,-11288,-68800,60800,-9268],[-70400,64e3,-11288,-68800,70400,-9181],[-67200,60800,-11569,-52800,64e3,-8431],[-64e3,52800,-11357,-57587,54401,-10606],[-58213,57600,-11288,-57587,60800,-10668],[-59200,64e3,-11288,-56e3,70400,-9181],[-57600,54400,-11201,-57587,57600,-10762],[-52800,62400,-11569,-51200,64e3,-7599],[-52800,60800,-11569,-49600,62400,-2987],[-51200,62400,-11569,51200,64e3,-8431],[-49600,60800,-11569,51200,62400,-8431],[-41319,57600,-11463,-38400,59200,-8537],[38400,57600,-11463,41319,59200,-8537],[51200,62400,-11569,52800,64e3,-7599],[51200,60800,-11569,54401,62400,-2987],[52800,62400,-11569,67200,64e3,-8431],[54400,60800,-11569,67200,62400,-8431],[71306,18618,-11713,72e3,24182,-8287],[72e3,68800,-12251,77400,70400,-7749],[73768,14400,-12744,75213,15851,-12106],[78400,62400,-11569,79900,64e3,-8431],[-76101,72e3,-10963,-73600,73600,-9037],[-72e3,54968,-10732,-70400,60800,-9268],[-72e3,64e3,-10819,-70400,70400,-9181],[-68800,57600,-10732,-60774,60800,-9268],[-68800,64e3,-10963,-59200,70400,-9037],[-56001,64e3,-10963,72e3,70400,-9037],[-54401,72e3,-10963,-51200,73632,-9037],[-54401,75349,-9613,-44800,76732,-8887],[-43200,75349,-9613,-33600,76732,-8887],[-40150,59200,-10288,-39568,60800,-9712],[-38400,57600,-10732,-38399,57913,-9268],[-12800,72e3,-10963,-8e3,73600,-9037],[8e3,72e3,-10963,12800,73600,-9037],[16e3,75349,-9613,25600,76732,-8887],[28800,75349,-9613,36800,76732,-8887],[30400,72e3,-10963,33600,73632,-9037],[38399,57600,-10732,38400,57913,-9268],[39568,59200,-10288,40150,60800,-9712],[51200,72e3,-10963,56001,73600,-9037],[54400,18,-9782,56001,19,-5606],[60774,54968,-10732,62400,56001,-9268],[60774,56e3,-10732,64e3,57600,-9268],[60774,57600,-10732,72e3,60800,-9268],[68800,56e3,-10732,72e3,57600,-9268],[70400,54968,-10732,72e3,56001,-9268],[-23019,24,-9369,-20800,100,-7524],[-20800,24,-9126,-19018,163,-3631],[-15113,18,-8900,-13887,19,-3899],[10787,18,-8701,12013,19,-3700],[52800,18,-8275,54401,19,-4106],[-78400,0,-8e3,-72037,3200,-7049],[-77069,62037,-8e3,-72e3,63563,-7099],[-78400,24393,-8e3,-76912,31388,28800],[-78400,64431,-8e3,-76800,67169,28800],[-75844,3200,-7463,-75324,11201,-7049],[-75800,11200,-7894,-73768,15851,-7049],[-72463,17600,-8e3,-72e3,17707,-2437],[-29319,74,-7844,-27518,138,-6712],[49600,18,-6769,52800,19,-2599],[72e3,0,-8e3,78400,3200,-7049],[72e3,62037,-8e3,77069,63563,-7099],[73868,11200,-7976,75800,15913,-7049],[75324,3200,-7488,75844,11201,-7049],[76912,24393,-8e3,78400,31388,28800],[76800,64431,-8e3,78400,67169,28800],[-51326,59949,-5501,-51200,60800,-2987],[-51200,59200,-5501,-50456,60800,11857],[28800,18,-6026,30400,19,-1850],[48e3,18,-5269,49600,19,-1093],[52674,59949,-5501,52800,60800,-2987],[52800,59200,-5501,53544,60800,11857],[-29544,87,-4288,-27568,413,-2275],[-24882,49,-4750,-23031,113,-3799],[27200,18,-4419,28800,19,-243],[46400,18,-3763,48e3,19,413],[-72e3,17600,-2882,-68800,17707,-2450],[-67200,17600,-2882,-59200,17707,-2450],[-64044,18,-2850,-63956,19,-68],[-56001,17600,-2882,-54400,17707,-2450],[25600,18,-2819,27201,19,1363],[43200,18,-2257,46400,19,1919],[-69150,12200,-269,-68150,12201,17850],[-61863,12200,-357,-60906,12201,5607],[-54688,12200,-325,-53618,12201,17876],[-54401,75349,-363,-44800,76732,363],[-51200,59099,-607,-50556,59200,4538],[-43200,75349,-363,-33600,76732,363],[-16e3,18,-1300,-12800,19,18900],[10787,18,-1100,12013,19,3900],[16e3,75349,-363,25600,76732,363],[22400,18,-1213,25600,19,2969],[28800,75349,-363,36800,76732,363],[41600,18,-751,43200,19,3419],[52800,59099,-607,53444,59200,4538],[59337,16e3,-1544,59719,16588,11844],[65600,49600,-207,67200,51200,488],[66300,57600,-263,67101,70400,538],[65600,51200,-263,68800,54401,538],[68800,56e3,-207,69300,56119,488],[69081,16e3,-1544,69463,16588,11844],[20800,18,393,22401,19,4569],[38400,18,756,41600,19,4926],[-51326,59099,1937,-51200,59200,4538],[-51482,59200,1937,-51200,60800,11857],[17600,18,2e3,19200,19,7782],[19200,18,2e3,20800,19,6176],[36800,18,2256,38400,19,6432],[52674,59099,1937,52800,59200,4538],[52518,59200,1937,52800,60800,11857],[16e3,18,3606,17600,19,7782],[35200,18,3762,36800,19,7938],[14843,18,5212,16e3,19,7782],[33600,18,5268,35200,19,9444],[-76800,64956,7643,-76631,66644,8501],[-51482,60800,6943,-50987,62025,11857],[52518,60800,6943,53013,62025,11857],[76631,64956,7643,76800,66644,8501],[-69913,52800,9024,-68800,70400,9776],[-69626,52756,9024,-57812,52800,9776],[-64e3,52800,9024,-57587,54401,9776],[-58213,57600,9087,-57587,70400,9713],[-57600,54400,9181,-57587,57600,9619],[-54401,75349,8887,-44800,76732,9613],[-43200,75349,8887,-33600,76732,9613],[16e3,75349,8887,25600,76732,9613],[27200,18,8281,30400,19,12451],[28800,75349,8887,36800,76732,9613],[25600,18,9781,27201,19,13957],[-61813,12200,11956,-60868,12201,17919],[20800,18,11287,25600,19,17044],[19200,18,14299,20800,19,18469],[16e3,18,15806,19200,19,19975],[65600,49600,15237,67200,51200,15925],[66300,57600,15181,67101,70400,15982],[65600,51200,15181,68800,54401,15982],[68800,56e3,15237,69300,56119,15925],[-78400,18,16956,-72e3,19,17044],[-51200,18,16956,-49656,19,17044],[-38400,18,16956,-33600,19,17044],[-30400,18,16956,-16e3,19,17044],[-12800,18,16956,-11200,19,17044],[-11201,18,16956,-9600,19,30400],[-9600,18,16956,-1600,19,17044],[1600,18,16956,11201,19,17044],[11200,18,16956,14400,19,30400],[14400,18,16956,16e3,19,21482],[25600,18,16956,30400,19,17044],[33600,18,16956,57600,19,17044],[72e3,18,16956,78400,19,17044],[-65600,0,17600,-62400,1600,32e3],[-54401,75349,18137,-44800,76732,18863],[-43200,75349,18137,-33600,76732,18863],[16e3,75349,18137,25600,76732,18863],[28800,75349,18137,36800,76732,18863],[-78400,0,27049,-72e3,1763,28800],[-78400,62037,27100,-72e3,63563,28800],[-76800,64956,25924,-76631,66644,26788],[-72e3,60800,27100,-67200,64e3,30400],[-72e3,0,27049,-70400,2063,32e3],[62400,0,25600,65600,1600,32e3],[67200,60800,27100,72e3,64e3,30400],[70400,0,27049,72e3,2063,32e3],[72e3,0,27049,78400,1763,28800],[72e3,62037,27100,78400,63563,28800],[76631,64956,25924,76800,66644,26788],[-79900,62400,28431,-78400,64e3,30400],[-77400,68800,27750,-72e3,70400,30400],[-67200,60800,28431,67200,64e3,30400],[-54401,75349,27387,-44800,76732,28113],[-43200,75349,27387,-33600,76732,28113],[16e3,75349,27387,25600,76732,28113],[28800,75349,27387,36800,76732,28113],[72e3,68800,27750,77400,70400,30400],[78400,62400,28431,79900,64e3,30400],[-76101,72e3,29037,-73600,73600,30963],[-72e3,54400,29268,-68800,57600,30400],[-72e3,57600,29268,-57600,60800,30400],[-72e3,64e3,29037,72e3,70400,30400],[-69913,52800,29406,-68800,54401,30157],[-69626,52756,29406,-57812,52800,30157],[-64e3,52800,29406,-57600,54401,30157],[-54401,72e3,29037,-51200,73632,30963],[-12800,22400,30368,-11200,24e3,32e3],[-12800,72e3,29037,-9600,73600,30963],[-9600,72e3,29037,-8e3,73600,38357],[8e3,72e3,29037,12800,73600,38357],[14400,22400,30368,16e3,23919,30776],[30400,72e3,29037,33600,73632,30963],[51200,72e3,29037,56001,73600,30963],[60774,54968,29268,62400,56001,30400],[60774,56e3,29268,64e3,57600,30400],[60774,57600,29268,72e3,60800,30400],[68800,56e3,29268,72e3,57600,30400],[70400,54968,29268,72e3,56001,30400],[-70400,0,31324,-65600,1600,31325],[-70400,1600,30706,-12800,3200,32e3],[-62400,0,31324,-33600,1600,31325],[-30400,0,30706,-12800,1600,32e3],[-13238,22400,30706,-12800,23919,32e3],[-11201,22400,30950,-9600,24e3,32e3],[-9600,22400,30950,-8662,24e3,40051],[11662,22400,30950,12800,24e3,40051],[12800,22400,30706,14400,24e3,32e3],[16e3,22400,30706,16238,23919,32e3],[16e3,0,30706,30400,1600,32e3],[16e3,1600,30706,70400,3200,32e3],[18793,11637,31137,39488,20363,31401],[33600,0,31324,62400,1600,31325],[49512,14400,30400,49513,20800,31813],[49512,12849,30400,55363,14400,31813],[49512,20800,30400,55363,22401,31813],[50862,22400,30568,54019,24e3,31032],[55362,14400,30400,55363,20800,31813],[65600,0,31324,70400,1600,31325],[-8e3,73093,32643,8e3,73600,38357],[-54401,75349,35137,-44800,76732,35863],[-43200,75349,35137,-33600,76732,35863],[16e3,75349,35137,25600,76732,35863],[28800,75349,35137,36800,76732,35863],[-83200,73600,35499,-8e4,75200,35500],[81600,73600,35499,83200,75200,35500],[-8e4,0,38400,-78400,20944,65600],[-78400,0,39674,-65600,1600,39675],[-78400,1600,38587,-12800,3200,4e4],[-65600,0,38837,-62400,1600,44394],[-62400,0,39674,-33600,1600,39675],[-42225,14400,39187,-41600,21969,4e4],[-42225,12849,39187,-36375,14400,4e4],[-41600,21493,39187,-36800,24e3,40613],[-36800,14400,39187,-36375,21969,4e4],[-33600,0,38837,-30400,1600,72e3],[-30400,0,38587,-12800,1600,4e4],[-13238,22400,38400,-9600,24e3,40632],[12800,22400,38400,14400,24e3,40294],[16e3,0,38587,30400,1600,4e4],[16e3,1600,38587,78400,3200,4e4],[16e3,22400,38587,16238,23919,40294],[18793,11637,39600,38400,14400,39863],[18793,14400,39187,40438,20800,4e4],[30400,0,38837,33600,1600,150088],[33600,0,39674,62400,1600,39675],[40437,20800,39187,41600,21969,4e4],[40437,12849,39187,46288,14400,4e4],[41600,20800,39187,46288,24e3,40613],[46287,14400,39187,46288,20800,4e4],[62400,0,38837,65600,1600,43200],[65600,0,39674,78400,1600,39675],[78400,0,38400,8e4,20944,150101],[-8e4,24393,4e4,-76912,30400,65600],[-8e4,30881,4e4,-78400,33600,150400],[-8e4,59200,4e4,-78400,62400,150400],[-79900,64e3,4e4,-78400,67169,15e4],[-78400,30400,4e4,-77462,31388,65600],[-78400,64431,4e4,-76800,67169,68800],[-68800,52800,4e4,-64e3,54401,15e4],[-68800,54400,4e4,-57600,57600,15e4],[-11201,18,4e4,-9600,19,55e3],[11200,0,4e4,14400,1600,55e3],[14400,22400,40225,16e3,23919,40632],[63018,49600,4e4,65600,54401,15e4],[62400,54400,4e4,70400,56001,15e4],[64e3,56e3,4e4,68800,57600,15e4],[64099,49037,4e4,69300,49600,15e4],[67200,49600,4e4,70101,51200,15e4],[68800,51200,4e4,70382,54401,15e4],[76912,24393,4e4,78400,31388,68800],[76800,64e3,4e4,78400,67169,68800],[78400,24393,4e4,8e4,33600,150400],[78400,59200,4e4,8e4,62400,150400],[78400,64e3,4e4,8e4,67169,15e4],[27200,18,42818,30400,838,49132],[34356,49,42718,36007,113,44163],[44237,14400,42937,44801,15807,62063],[44800,14400,42950,46400,15807,44194],[46400,14400,42887,48e3,15838,62113],[48e3,14793,42950,54401,15807,43382],[54400,14400,42887,56001,15838,62113],[56e3,14400,42950,57600,15807,44194],[57600,14400,42937,58163,15807,62063],[-76800,64956,44612,-76631,66644,45469],[-69794,11200,44056,-69412,11788,61744],[-61988,11200,44056,-61606,11788,61744],[-54401,75349,44387,-44800,76732,45113],[-43200,75349,44387,-33600,76732,45113],[16e3,75349,44387,25600,76732,45113],[28800,75349,44387,36800,76732,45113],[76631,64956,44612,76800,66644,45469],[-30400,18,45018,-28800,344,49538],[24e3,18,44818,27201,838,49132],[26312,7281,45818,27888,7438,47400],[31112,7281,45818,32688,7438,47400],[-27201,18,47587,-24e3,113,49044],[33600,18,47781,35200,344,50738],[-78400,18,48956,-72e3,19,49044],[-46400,18,48956,-36800,19,49044],[-36800,18,48956,-33600,163,50400],[-28800,18,48956,-27200,19,49044],[-24e3,18,48956,-11200,19,49044],[-9600,18,48956,-1600,19,49044],[1600,18,48956,11201,19,49044],[14400,18,48956,24e3,19,49044],[35200,18,48956,36800,344,50738],[36800,18,48956,44138,19,49044],[72e3,18,48956,78400,19,49044],[65600,49600,50593,67200,51200,51288],[66300,57600,50537,67101,70400,51338],[65600,51200,50537,68800,54401,51338],[68800,56e3,50593,69300,56119,51288],[-54401,75349,53637,-44800,76732,54363],[-43200,75349,53637,-33600,76732,54363],[16e3,75349,53637,25600,76732,54363],[28800,75349,53637,36800,76732,54363],[-69913,52800,55506,-68800,70400,56257],[-69626,52756,55506,-57812,52800,56257],[-64e3,52800,55506,-57587,54401,56257],[-58213,57600,55568,-57587,70400,56188],[-57600,54400,55662,-57587,57600,56101],[-65600,0,61068,-62400,738,72e3],[44800,14400,60806,46400,15807,62050],[48e3,14793,61618,54401,15807,62050],[56e3,14400,60806,57600,15807,62050],[62400,18,61068,65600,19,86400],[-76800,64956,63693,-76631,66644,64557],[-62400,18,63924,-33600,19,69913],[-54401,75349,62887,-44800,76732,63613],[-43200,75349,62887,-33600,76732,63613],[-30400,18,63924,-25600,19,69913],[-19200,18,62600,-17600,19,69100],[-17600,18,62600,-16e3,19,67144],[-16e3,18,62600,-14400,19,93401],[16e3,75349,62887,25600,76732,63613],[28800,75349,62887,36800,76732,63613],[76631,64956,63693,76800,66644,64557],[-72e3,30400,65168,-68800,33600,90832],[-20800,18,64556,-19200,19,69100],[-78400,62037,67100,-72e3,63563,68800],[-72e3,60800,67100,-67200,64e3,72900],[-68800,31862,66300,-68381,32101,89701],[-44213,53262,66925,-43200,56457,73075],[-43200,54400,65768,-36800,57600,74232],[-43200,53262,65650,-35512,54401,74350],[-36800,54400,67006,-35631,56457,72994],[-22401,18,66512,-20800,19,69913],[35631,54400,67006,36800,56457,72994],[35512,53262,65650,43200,54401,74350],[36800,54400,65768,43200,57600,74232],[43200,53262,66925,44213,56457,73075],[51200,24,65774,54169,413,72044],[65600,49600,66037,67200,51200,66726],[66300,57600,65981,67101,60800,66782],[66300,64e3,65981,67101,70400,66782],[65600,51200,65981,68800,54401,66782],[65600,60800,65981,67200,64e3,71569],[67200,60800,67100,72e3,64e3,72900],[68800,56e3,66037,69300,56119,66726],[71856,0,67049,72e3,1763,72951],[72e3,0,67049,78400,3200,68800],[72e3,62037,67100,78400,63563,68800],[73768,11200,67049,75800,14400,67894],[75324,3200,67049,75844,11201,67463],[-79900,62400,68431,-78400,64e3,71569],[-77400,68800,67750,-72e3,70400,72250],[-67200,13068,67462,-54924,19200,68438],[-67200,19200,67462,-43662,20800,68438],[-67200,60800,68431,-52800,64e3,71569],[-52800,62400,68431,-51200,64e3,72400],[-52800,60800,68431,-49600,62400,77013],[-51200,62400,68431,51200,64e3,71569],[-49600,60800,68431,51200,62400,71569],[-41319,57600,68537,-38400,59200,71463],[38400,57600,68537,41319,59200,71463],[51200,62400,68431,52800,64e3,72400],[51200,60800,68431,54401,62400,77013],[52800,62400,68431,65600,64e3,71569],[54400,60800,68431,65600,62400,71569],[58637,37,67224,60175,163,70719],[71306,18618,68287,72e3,24182,71713],[72e3,68800,67750,77400,70400,72250],[73768,14400,67256,75213,15851,67894],[78400,62400,68431,79900,64e3,71569],[-76101,72e3,69037,-73600,73600,70963],[-72e3,54968,69268,-68800,57600,70732],[-72e3,57600,69268,-60774,60800,70732],[-72e3,64e3,69037,72e3,70400,70963],[-67200,18,69068,-65600,19,69913],[-54401,72e3,69037,-51200,73632,70963],[-40150,59200,69712,-39568,60800,70288],[-38400,57600,69268,-38399,57913,70732],[-25600,18,69068,-22400,19,69913],[-12800,72e3,69037,-8e3,73600,70963],[8e3,72e3,69037,12800,73600,70963],[30400,72e3,69037,33600,73632,70963],[38399,57600,69268,38400,57913,70732],[39568,59200,69712,40150,60800,70288],[51200,72e3,69037,56001,73600,70963],[60774,54968,69268,62400,56001,70732],[60774,56e3,69268,64e3,57600,70732],[60774,57600,69268,72e3,60800,70732],[68800,56e3,69268,72e3,57600,70732],[70400,54968,69268,72e3,56001,70732],[-67200,3200,71118,-27200,4800,72e3],[-67200,6400,71612,-27200,8e3,73194],[-65538,4800,71243,-58175,6151,71732],[-65200,22112,71325,-63937,22751,84675],[-55044,5731,71512,-54681,6151,71732],[-51544,4800,71118,-40687,6151,71763],[-49476,1743,71118,-41506,3200,71763],[-37557,5731,71512,-37193,6151,71732],[-34057,5731,71512,-33693,6151,71732],[-30563,4800,71243,-27200,6400,71732],[-31132,8e3,71512,-27912,10119,73194],[-27201,3700,71243,-25600,7988,84757],[50706,74,70812,51200,75,72025],[-77069,62037,72e3,-72e3,63563,72900],[-78400,64431,72e3,-76800,67169,108801],[-54401,75349,72137,-44800,76732,72863],[-43200,75349,72137,-33600,76732,72863],[-25600,4381,72131,-25243,7719,83869],[16e3,75349,72137,25600,76732,72863],[28800,75349,72137,36800,76732,72863],[72e3,0,72e3,78400,3200,72951],[72e3,62037,72e3,77069,63563,72900],[73868,11200,72024,75800,15913,72951],[75324,3200,72512,75844,11201,72951],[76912,24393,72e3,78400,31388,108801],[76800,64431,72e3,78400,67169,108801],[-51326,59949,74499,-51200,60800,77013],[-51200,59200,74499,-50456,60800,91857],[52674,59949,74499,52800,60800,77013],[52800,59200,74499,53544,60800,91857],[-74401,32837,76418,-72e3,33600,79582],[-74401,33600,76418,-71237,35200,79582],[-69913,52800,75887,-68800,70400,76638],[-69626,52756,75887,-57812,52800,76638],[-64e3,52800,75887,-57587,54401,76638],[-58213,57600,75949,-57587,70400,76569],[-57600,54400,76043,-57587,57600,76482],[-73832,35200,76987,-71812,35863,79013],[-51200,59099,79393,-50556,59200,84538],[24e3,18,79825,27201,100,81044],[52800,59099,79393,53444,59200,84538],[-54401,75349,81387,-44800,76732,82113],[-43200,75349,81387,-33600,76732,82113],[-27201,18,80956,-16e3,19,81044],[-14400,18,80956,-1600,19,81044],[1600,18,80956,24e3,19,81044],[16e3,75349,81387,25600,76732,82113],[27200,18,80956,30400,19,81044],[28800,75349,81387,36800,76732,82113],[33600,18,80056,35200,138,81807],[35200,18,80956,62400,19,81044],[65600,18,80956,78400,19,81044],[65600,49600,81475,67200,51200,82163],[66300,57600,81418,67101,70400,82219],[65600,51200,81418,68800,54401,82219],[68800,56e3,81475,69300,56119,82163],[-76800,64956,82781,-76631,66644,83638],[-67200,6400,81600,-27200,8e3,84388],[-55438,8e3,81600,-46681,12319,82838],[-51326,59099,81937,-51200,59200,84538],[-51482,59200,81937,-51200,60800,91857],[-31132,8e3,82806,-27912,10119,84488],[52674,59099,81937,52800,59200,84538],[52518,59200,81937,52800,60800,91857],[76631,64956,82781,76800,66644,83638],[-67200,3700,83200,-49600,4800,84388],[-65538,4800,84268,-58175,6151,84757],[-65600,0,83200,-62400,738,111094],[-55044,5731,84268,-54681,6151,84488],[-51544,5731,84268,-51181,6151,84488],[-49600,1743,83200,-41600,6151,84882],[-41600,1743,84237,-41506,3200,84494],[-41600,4800,84237,-40687,6151,84494],[-41600,3200,83200,-27200,4800,84494],[-37557,5731,84268,-37193,6151,84488],[-34057,5731,84268,-33693,6151,84488],[-33600,0,83299,-30400,1600,150088],[-30563,4800,83200,-27200,6400,84757],[27200,49,83831,28619,113,85494],[-67200,18,86087,-65600,19,86932],[-62400,18,86087,-33600,19,92076],[-30400,18,86087,-25600,19,92076],[-25600,18,86087,-22400,19,86932],[-22401,18,86087,-20800,19,89488],[33600,24,85356,35200,163,88e3],[35200,93,85356,36963,163,85707],[-67200,13068,87562,-54924,19200,88538],[-67200,19200,87562,-43662,20800,88538],[-51482,60800,86943,-50987,62025,91857],[-20800,18,86899,-19200,19,91444],[-19200,18,86899,-17600,19,93401],[36137,13300,87637,37113,13301,94469],[43912,13300,87643,44925,13301,101469],[52518,60800,86943,53013,62025,91857],[51743,13300,87650,52707,13301,108363],[60149,22100,86850,61119,22101,100376],[66662,22100,86781,67669,22101,100444],[-17600,18,88856,-16e3,19,93401],[-54401,75349,90637,-44800,76732,91363],[-43200,75349,90637,-33600,76732,91363],[16e3,75349,90637,25600,76732,91363],[28800,75349,90637,36800,76732,91363],[-8e4,0,91200,-78400,20944,150101],[-8e4,24393,91200,-78400,30226,15e4],[-78400,24393,91200,-76912,31388,108801],[-11201,18,95799,-9600,19,144582],[11200,18,95799,14400,19,144582],[-69913,52800,96262,-68800,70400,97013],[-69626,52756,96262,-57812,52800,97013],[-64e3,52800,96262,-57587,54401,97013],[-58213,57600,96331,-57587,70400,96950],[-57600,54400,96418,-57587,57600,96857],[65600,49600,96912,67200,51200,97607],[66300,57600,96862,67101,70400,97663],[65600,51200,96862,68800,54401,97663],[68800,56e3,96912,69300,56119,97607],[-40782,87,98012,-4e4,413,99338],[-4e4,18,98012,-38400,344,106301],[-38400,18,98012,-36800,344,104382],[-54401,75349,99887,-44800,76732,100613],[-43200,75349,99887,-33600,76732,100613],[16e3,75349,99887,25600,76732,100613],[28800,75349,99887,36800,76732,100613],[-76800,64956,101862,-76631,66644,102719],[-35200,18,102387,-33600,163,104382],[36143,13300,101606,37094,13301,108438],[76631,64956,101862,76800,66644,102719],[-78400,0,103618,-72e3,1600,108801],[-72e3,0,103618,-70400,1600,112001],[-70400,18,103618,-65600,19,104382],[-62400,18,103618,-41600,19,104382],[-41600,18,103618,-4e4,126,106301],[-36800,18,103618,-35200,19,104382],[-30400,18,103618,-17549,138,104682],[16749,18,103618,30400,19,104382],[56e3,18,103618,57119,19,104382],[70400,0,103618,72e3,1600,113044],[72e3,0,103618,78400,1600,108801],[-78400,1600,107049,-72e3,1763,108801],[-78400,62037,107100,-72e3,63563,108801],[-72e3,1600,107049,-71856,1763,112001],[-72e3,60800,107100,-67200,64e3,112900],[-44213,53262,106925,-43200,56457,113075],[-43200,54400,105768,-36800,57600,114232],[-43200,53262,105649,-35512,54401,114351],[-36800,54400,107006,-35631,56457,112994],[35631,54400,107006,36800,56457,112994],[35512,53262,105649,43200,54401,114351],[36800,54400,105768,43200,57600,114232],[43200,53262,106925,44213,56457,113075],[67200,60800,107100,72e3,64e3,112900],[71856,1600,107049,72e3,1763,112951],[72e3,1600,107049,78400,1763,108801],[72e3,62037,107100,78400,63563,108801],[-79900,62400,108431,-78400,64e3,111569],[-77400,68800,107749,-72e3,70400,112251],[-67200,60800,108431,-52800,64e3,111569],[-52800,62400,108431,-51200,64e3,112400],[-52800,60800,108431,-49600,62400,117013],[-51200,62400,108431,51200,64e3,111569],[-49700,9600,108056,-49324,10388,132944],[-49600,60800,108431,51200,62400,111569],[-41319,57600,108537,-38400,59200,111463],[-39475,9600,108056,-39100,10388,132944],[38400,57600,108537,41319,59200,111463],[51200,62400,108431,52800,64e3,112400],[51200,60800,108431,54401,62400,117013],[52800,62400,108431,65600,64e3,111569],[54400,60800,108431,65600,62400,111569],[65600,60800,108431,67200,64e3,113101],[72e3,68800,107749,77400,70400,112251],[78400,62400,108431,79900,64e3,111569],[-76101,72e3,109037,-73600,73600,110963],[-72e3,54968,109268,-68800,57600,110732],[-72e3,57600,109268,-60774,60800,110732],[-72e3,64e3,109037,65600,70400,110963],[-54401,75349,109137,-44800,76732,109863],[-54401,72e3,109037,-51200,73632,110963],[-43200,75349,109137,-33600,76732,109863],[-40150,59200,109712,-39568,60800,110288],[-38400,57600,109268,-38399,57913,110732],[-12800,72e3,109037,-8e3,73600,110963],[8e3,72e3,109037,12800,73600,110963],[16e3,75349,109137,25600,76732,109863],[28800,75349,109137,36800,76732,109863],[30400,72e3,109037,33600,73632,110963],[38399,57600,109268,38400,57913,110732],[39568,59200,109712,40150,60800,110288],[51200,72e3,109037,56001,73600,110963],[60774,54968,109268,62400,56001,110732],[60774,56e3,109268,64e3,57600,110732],[60774,57600,109268,65600,60800,110732],[65600,57600,109268,67200,60800,113101],[65600,64e3,109181,67200,70400,113101],[67200,57600,109268,72e3,60800,110732],[67200,64e3,109181,72e3,70400,110819],[68800,56e3,109268,70400,57600,113044],[70400,54968,109268,72e3,57600,110732],[-72e3,17793,110950,-68800,18807,111382],[-68800,17600,110887,-67200,18838,133313],[-67200,17793,110950,-59200,18807,111382],[-59200,17600,110887,-57600,18838,133313],[-57600,17793,110950,-54400,18807,111382],[-54401,17793,110937,-53937,18807,133263],[-78400,0,112e3,-72e3,1763,113044],[-77069,62037,112e3,-72e3,63563,112900],[-78400,24393,112e3,-76912,31388,137600],[-78400,64431,112e3,-76800,67169,137600],[-72463,17793,112e3,-72e3,18807,133263],[-54401,18,112956,-52800,19,113044],[-35863,18,112956,-33600,19,113044],[-30400,18,112956,-11200,19,113044],[-9600,18,112956,-1600,19,113044],[1600,18,112956,11201,19,113044],[14400,18,112956,30400,19,113044],[33600,18,112956,57600,19,113044],[65600,49600,112356,67200,51200,113044],[65600,51200,112299,68800,54401,113101],[72e3,0,112e3,78400,1763,113044],[72e3,62037,112e3,77069,63563,112900],[76912,24393,112e3,78400,31388,137600],[76800,64431,112e3,78400,67169,137600],[-51326,59949,114499,-51200,60800,117013],[-51200,59200,114499,-50456,60800,131857],[52674,59949,114499,52800,60800,117013],[52800,59200,114499,53544,60800,131857],[-69913,52800,116643,-68800,70400,117394],[-69626,52756,116643,-57812,52800,117394],[-64e3,52800,116643,-57600,54401,117394],[-58213,57600,116712,-57600,70400,117332],[62400,0,115200,65600,1600,150088],[-57600,53118,116800,-57587,70400,117238],[-54401,75349,118387,-44800,76732,119113],[-43200,75349,118387,-33600,76732,119113],[16e3,75349,118387,25600,76732,119113],[28800,75349,118387,36800,76732,119113],[-51200,59099,119393,-50556,59200,124538],[52800,59099,119393,53444,59200,124538],[-76800,64956,120943,-76631,66644,121807],[76631,64956,120943,76800,66644,121807],[-51326,59099,121937,-51200,59200,124538],[-51482,59200,121937,-51200,60800,131857],[52674,59099,121937,52800,59200,124538],[52518,59200,121937,52800,60800,131857],[-54401,75349,127637,-44800,76732,128363],[-51482,60800,126943,-50987,62025,131857],[-43200,75349,127637,-33600,76732,128363],[16e3,75349,127637,25600,76732,128363],[28800,75349,127637,36800,76732,128363],[52518,60800,126943,53013,62025,131857],[65600,49600,127793,67200,51200,128488],[66300,57600,127737,67101,70400,128538],[65600,51200,127737,68800,54401,128538],[68800,56e3,127793,69300,56119,128488],[-78400,0,134218,-72e3,1600,137600],[-72e3,17793,132818,-68800,18807,133250],[-72e3,0,134218,-70400,1600,142951],[-70400,18,134218,-65600,19,134982],[-67200,17793,132818,-59200,18807,133250],[-65600,0,133325,-62400,1600,150088],[-62400,18,134218,-33600,19,134982],[-57600,17793,132818,-54400,18807,133250],[-30400,18,134218,-17549,19,134982],[16749,18,134218,30400,19,134982],[33600,18,134218,62400,19,134982],[65600,18,134218,70400,19,134982],[70400,0,134218,72e3,1600,142951],[72e3,0,134218,78400,1600,137600],[-43200,53262,135649,-35512,54401,144351],[-41600,54400,135768,-36800,57600,144232],[35512,53262,135649,43200,54401,144351],[36800,54400,135768,41600,57600,144232],[-78400,1600,137049,-72e3,3200,137600],[-77069,62037,137100,-72e3,63563,137600],[-75844,3200,137049,-75324,11201,137488],[-75800,11200,137049,-73868,15913,137600],[-72e3,1600,137049,-71856,1763,142951],[-72e3,60800,137087,-67200,64e3,142900],[-69913,52800,137025,-68800,54401,137776],[-69626,52756,137025,-57812,52800,137776],[-70400,54400,137087,-68800,60800,140732],[-70400,65600,137087,-68800,70400,140601],[-70400,64e3,137087,-68800,65600,140819],[-64e3,52800,137025,-57587,54401,137776],[-58213,57600,137087,-57587,60800,137713],[-59200,65600,137087,-56e3,70400,140601],[-59200,60800,137087,-56e3,65600,141569],[-57600,54400,137181,-57587,57600,137619],[-54401,75349,136887,-44800,76732,137613],[-44213,53262,136925,-43200,54401,143075],[-44088,54400,136093,-41600,56457,143907],[-43200,75349,136887,-33600,76732,137613],[-36800,54400,137006,-35631,56457,142994],[16e3,75349,136887,25600,76732,137613],[28800,75349,136887,36800,76732,137613],[35631,54400,137006,36800,56457,142994],[41600,54400,136093,44088,56457,143907],[43200,53262,136925,44213,54401,143075],[67200,60800,137100,72e3,64e3,142900],[71856,1600,137049,72e3,1763,142951],[72e3,1600,137049,78400,3200,137600],[72e3,62037,137100,77069,63563,137600],[73768,11200,137049,75800,15851,137600],[75324,3200,137049,75844,11201,137463],[-79900,62400,137768,-78400,64e3,147069],[-77932,68800,137749,-76800,70400,143600],[-76101,72e3,139037,-73600,73600,140963],[-76800,68800,137749,-73600,70400,15e4],[-73600,68800,137749,-72e3,70400,143600],[-72e3,18618,138287,-71306,24182,141713],[-72e3,64e3,139181,-70400,65600,140819],[-68800,64e3,139037,-59200,65600,140963],[-67200,60800,138431,-59200,64e3,141569],[-56001,62168,138431,-52800,62400,141569],[-56001,62400,138431,-28800,64e3,142400],[-56001,64e3,139037,65600,65600,140963],[-54401,72e3,139037,-52800,73600,139038],[-54401,73600,139037,-52281,73632,140963],[-52800,72e3,139037,-51200,73600,140963],[-52800,60800,138431,-49600,62400,147013],[-49600,60800,138431,-28800,62400,141569],[-41319,57600,138537,-38400,59200,141463],[-28800,62037,137768,-27200,64e3,147069],[-27201,62037,137768,-24e3,64e3,142400],[-24e3,62037,137768,-20800,64e3,147069],[-20800,62168,138431,20800,64e3,141569],[-12800,72e3,139037,-11200,73600,140963],[-11201,72e3,139037,-9600,73600,139038],[-9600,72e3,139037,-8e3,73600,140963],[8e3,72e3,139037,9600,73600,140963],[9600,72e3,139037,11201,73600,139038],[11200,72e3,139037,12800,73600,140963],[20800,62037,137768,24e3,64e3,147069],[24e3,62037,137768,27201,64e3,142400],[27200,62037,137768,28800,64e3,147069],[28800,60800,138431,51200,62400,141569],[28800,62400,138431,65600,64e3,142400],[30400,72e3,139037,33600,73632,140963],[38400,57600,138537,41319,59200,141463],[51200,72e3,139037,52800,73600,140963],[51200,60800,138431,54401,62400,147013],[52800,72e3,139037,54401,73600,139038],[54400,72e3,139037,56001,73600,140963],[54400,60800,138431,65600,62400,141569],[65600,60800,138431,67200,65600,143982],[67200,64e3,139181,72e3,65600,140819],[71306,18618,138287,72e3,24182,141713],[72e3,68800,137749,73600,70400,143600],[73600,68800,137749,76800,70400,15e4],[76800,68800,137749,77951,70400,143600],[78400,62400,137768,79900,64e3,147069],[-72e3,54968,139268,-70400,60800,140732],[-72e3,65600,139399,-70400,70400,140601],[-68800,57600,139268,-60774,60800,140732],[-68800,65600,139399,-59200,70400,140601],[-56001,65600,139399,72e3,70400,140601],[-54100,18,140768,-51200,838,144351],[-49300,18,140768,-46400,838,144351],[-40150,59200,139712,-39568,60800,140288],[-38400,57600,139268,-38399,57913,140732],[38399,57600,139268,38400,57913,140732],[39568,59200,139712,40150,60800,140288],[60774,54968,139268,62400,56001,140732],[60774,56e3,139268,64e3,57600,140732],[60774,57600,139268,72e3,60800,140732],[68800,56e3,139268,72e3,57600,140732],[70400,54968,139268,72e3,56001,140732],[-54401,72e3,140962,-52800,73600,140963],[-53188,7281,141768,-51612,7438,143351],[-51200,18,141112,-50700,838,144007],[-48388,7281,141768,-46812,7438,143351],[-46400,18,141112,-45900,838,144007],[-28800,0,141856,-27200,3200,150088],[-26263,22400,141306,-24181,23e3,141494],[-24e3,0,141856,-22268,1600,145600],[-24e3,1600,141856,-22400,3200,150088],[-22401,1600,141856,-22268,1763,145600],[-11201,72e3,140962,-9600,73600,140963],[9600,72e3,140962,11201,73600,140963],[22287,1600,141856,22401,1763,145600],[22287,0,141856,24e3,1600,145600],[22400,1600,141856,24e3,3200,150088],[27200,0,141856,28800,3200,150088],[52800,72e3,140962,54401,73600,140963],[53762,7281,142112,55338,7438,143688],[52849,18,141112,54401,838,144688],[54400,18,141112,59200,838,142400],[58562,7281,142112,60138,7438,143688],[59200,18,141112,61051,838,144688],[-73600,62037,142400,-72e3,63563,147069],[-73600,0,142400,-72e3,3200,150088],[-27469,68800,143e3,-27200,70400,143600],[-27201,68800,143e3,-24e3,70400,15e4],[-24e3,68800,143e3,-22968,70400,143600],[-23113,14168,143768,-22474,15851,145213],[-8701,46400,143649,-8e3,52800,147313],[-8407,44800,143649,-6400,46400,147313],[-8407,52800,143649,-6400,54401,147313],[-8e3,46400,143649,-6400,52800,144325],[-7538,43200,143649,-4800,44801,147313],[-7538,54400,143649,-4800,56001,147313],[-6400,44800,143649,-4800,46400,144325],[-6400,52800,143649,-4800,54401,144325],[-6151,41600,143649,-3200,43200,147313],[-6151,56e3,143649,6151,57600,148238],[-4800,43200,143649,-3200,44801,144325],[-4800,54400,143649,-3200,56001,144325],[-4800,48e3,143468,-1600,51200,144313],[-4351,4e4,143649,4351,41600,148238],[-3332,57600,143649,3332,59200,148238],[-3200,41600,143649,-1600,43200,144325],[-1600,41600,143143,1600,51200,148238],[1600,41600,143649,3200,43200,144325],[1600,44800,143612,6400,46400,144325],[1600,46400,143612,8e3,51200,144325],[3200,43200,143649,4800,44801,144325],[3200,54400,143649,4800,56001,144325],[3200,41600,143649,6151,43200,147313],[4800,52800,143649,6400,54401,144325],[4800,43200,143649,7538,44801,147313],[4800,54400,143649,7538,56001,147313],[6400,51200,143649,8e3,52800,144325],[6400,44800,143649,8407,46400,147313],[6400,52800,143649,8407,54401,147313],[8e3,46400,143649,8701,52800,147313],[22987,68800,143e3,24e3,70400,143600],[24e3,68800,143e3,27201,70400,15e4],[27200,68800,143e3,27488,70400,143600],[65600,49600,143237,67200,51200,143925],[66300,57600,143181,67101,60800,143982],[66300,65600,143181,67101,70400,143982],[65600,51200,143181,68800,54401,143982],[68800,56e3,143237,69300,56119,143925],[72e3,62037,142400,73600,63563,147069],[72e3,0,142400,73600,3200,150088],[-51326,59949,144499,-51200,60800,147013],[-51200,59200,144499,-49600,60800,150400],[-28169,3874,144918,-27674,14269,145826],[-23732,27756,144499,23732,33600,144607],[-23994,33600,144499,23994,35200,150400],[-6400,48e3,144062,-4800,51200,144313],[-6400,46400,144062,-1600,48e3,144313],[-6400,51200,144062,-1600,52800,144313],[-4800,44800,144062,-1600,46400,144313],[-4800,52800,144062,-1600,54401,144313],[-3200,43200,144062,-1600,44801,144313],[-3200,54400,144062,-1600,56001,144313],[-1600,51200,144062,1600,56001,148238],[1600,43200,144062,3200,44801,144313],[1600,54400,144062,3200,56001,144313],[1600,52800,144062,4800,54401,144313],[1600,51200,144062,6400,52800,144313],[52674,59949,144499,52800,60800,147013],[52800,59200,144499,54401,60800,150400],[54400,18,144e3,59200,838,144688],[72750,3200,144918,73244,14269,145826],[-78400,68800,146800,-76800,70400,15e4],[-73600,68800,146800,-72e3,70400,15e4],[-54401,75349,146137,-44800,76732,146863],[-43200,75349,146137,-33600,76732,146863],[-28800,68800,146800,-27200,70400,15e4],[-24e3,68800,146800,-22400,70400,15e4],[-738,35200,145962,738,4e4,148238],[-738,62400,145962,738,64413,148238],[-1600,59200,145962,1600,62400,150400],[16e3,75349,146137,25600,76732,146863],[22400,68800,146800,24e3,70400,15e4],[27200,68800,146800,28800,70400,15e4],[28800,75349,146137,36800,76732,146863],[72e3,68800,146800,73600,70400,15e4],[76800,68800,146800,78400,70400,15e4],[-73600,28937,147462,-27200,32e3,150400],[-57600,32e3,147812,-35200,33538,150400],[-39338,22400,148268,-36181,26825,148732],[-4e4,20800,148087,-35200,22401,150101],[-24e3,28800,147462,-22400,32e3,150400],[-8e3,46400,147312,-1600,52800,147313],[-6400,44800,147312,-1600,46400,147313],[-6400,52800,147312,-1600,54401,147313],[-4800,43200,147312,-1600,44801,147313],[-4800,54400,147312,-1600,56001,147313],[-3200,41600,147312,-1600,43200,147313],[1600,41600,147312,3200,43200,147313],[1600,43200,147312,4800,44801,147313],[1600,54400,147312,4800,56001,147313],[1600,44800,147312,6400,46400,147313],[1600,52800,147312,6400,54401,147313],[1600,46400,147312,8e3,52800,147313],[22400,28800,147462,24e3,32e3,150400],[27200,28937,147462,73600,32e3,150400],[35200,32e3,147812,57600,33538,150400],[-83200,73600,15e4,-8e4,75200,15e4],[-79950,33600,149118,-78400,59200,150400],[-8e4,68800,15e4,-78400,70400,15e4],[-8e4,72e3,15e4,-57600,73600,15e4],[-8e4,-11201,15e4,8e4,-9600,15e4],[-78400,24574,148800,-77100,30400,15e4],[-78400,64612,148800,-76818,66988,15e4],[-78400,0,148800,-73600,3200,150088],[-78400,30400,148800,-73600,32e3,150400],[-78400,59200,148850,-51200,60800,150400],[-78400,20800,148800,-4e4,21969,150101],[-78400,3200,148800,-22400,20800,150101],[-78400,60800,148850,-1600,61913,150400],[-75e3,29731,148800,-73600,30400,150400],[-75200,33600,149118,-75050,59200,150400],[-75200,32e3,149118,-57600,33600,150400],[-72e3,0,149237,-65600,1600,150088],[-72e3,1600,149237,-28800,3200,150088],[-72e3,68800,15e4,-28800,70400,15e4],[-62400,0,149237,-33600,1600,150088],[-54401,73600,15e4,-44800,75200,15e4],[-54401,72e3,15e4,-33600,73600,15e4],[-54401,75200,15e4,-44800,76701,153801],[-51144,59099,149393,-50556,59200,150400],[-49600,59200,148850,-1600,60800,150400],[-43200,73600,15e4,-33600,75200,15e4],[-43200,75200,15e4,-33600,76701,153801],[-35200,20800,148800,-22856,21969,150101],[-35200,32e3,149118,35200,33600,150400],[-30400,0,149237,-28800,1600,150088],[-30400,72e3,15e4,12800,73600,15e4],[-27450,33600,149118,-27449,59200,150400],[-27201,1600,148800,-24e3,3200,150088],[-27201,29731,148800,-24e3,32e3,150400],[-27201,0,148800,-22400,1600,150088],[-23994,27756,149543,-22400,28800,149701],[-22551,35200,149118,-22550,59200,150400],[-22401,28800,148800,22401,32e3,150400],[-22401,68800,15e4,22401,70400,15e4],[1600,59200,148850,52800,60800,150400],[1600,60800,148850,78400,61913,150400],[16e3,73600,15e4,25600,75200,15e4],[16e3,72e3,15e4,36800,73600,15e4],[16e3,75200,15e4,25600,76701,153801],[22400,27756,149593,23994,28800,149701],[22550,35200,149118,22551,59200,150400],[22400,0,148800,27201,1600,150088],[22400,3200,149418,78400,20944,150101],[24e3,1600,148800,27201,3200,150088],[24e3,29731,148800,27201,32e3,150400],[27449,33600,149118,27450,59200,150400],[28800,0,149237,30400,1600,150088],[28800,73600,15e4,36800,75200,15e4],[28800,1600,149237,72e3,3200,150088],[28800,68800,15e4,72e3,70400,15e4],[28800,75200,15e4,36800,76701,153801],[33600,0,149237,62400,1600,150088],[4e4,72e3,15e4,8e4,73600,15e4],[52856,59099,149393,53444,59200,150400],[54400,59200,148850,78400,60800,150400],[57600,32e3,149118,75200,33600,150400],[65600,0,149237,72e3,1600,150088],[73600,29731,148800,75e3,30400,150400],[75050,33600,149118,75200,59200,150400],[73600,0,148800,78400,3200,150088],[73600,30400,148800,78400,32e3,150400],[77100,24574,148800,78400,30400,15e4],[76818,64612,148800,78400,66988,15e4],[78400,33600,149118,79950,59200,150400],[78400,68800,15e4,8e4,70400,15e4],[81600,73600,15e4,83200,75200,15e4],[-8e4,59200,152e3,-52800,60800,153801],[-8e4,0,152e3,8e4,1600,153763],[-8e4,30400,152e3,8e4,32e3,153763],[-51326,59099,152e3,-50731,59200,154538],[-52800,59200,152e3,-49600,60800,161857],[-49600,59200,152e3,51200,60800,153801],[52674,59099,152e3,53269,59200,154538],[51200,59200,152e3,54401,60800,161857],[54400,59200,152e3,8e4,60800,153801],[-8e4,1600,153762,8e4,30400,153763],[-8e4,60800,153800,8e4,70400,153801],[-8e4,72e3,153800,8e4,73600,153801],[-78400,73600,153800,8e4,75200,153801],[-51482,60800,156943,-50987,62025,161857],[52518,60800,156943,53013,62025,161857]];var{min:Vi,max:Or,hypot:l0,atan2:u0,sin:h0,cos:kr,abs:bl}=Math,dd=i=>u0(h0(i),kr(i)),xl=i=>u0(i[0],i[2]),_l=i=>u0(i[1],l0(i[0],i[2])),fd=a0([...Ps,...fl(gl)]),pd=(i,e)=>({min:i.min.map(t=>t-e),max:i.max.map(t=>t+e)});function md(i,e,t,n,s,r){let{cap:a,growth:o,allowance:l=3.2,speed:c=11,step:h=.025,n:d=12,vertical:f=1,bias:p=0,slope:g=0,angular:b=0}=r;if(!t||!n||s<=0||s>.08)return i.limit;let m=i.anchor,u=m.map((A,_)=>(A-t.anchor[_])/s),S=xl(i.back),M=_l(i.back),x=dd(S-xl(t.back))/s,E=(M-_l(t.back))/s;if(l0(...u)>12||Or(bl(x),bl(E))>8)return i.limit;let R=i.length,C=e.map(()=>({min:[0,0,0],max:[0,0,0]}));for(let A=1;A<=d;A++){let _=A*h;if(l*_+i.near>=R)break;let v=S+x*_,I=Vi(1.49,Or(-1.49,M+E*_)),T=Vi(a,_*_*o+_*g)*(b?Vi(1,Or(0,(l0(x,E)-.3)/b)):1);for(let L=0;L<e.length;L++){let z=e[L],B=C[L];for(let U=0;U<3;U++){let O=U===1?T*f:T;B.min[U]=z.min[U]-O,B.max[U]=z.max[U]+O}}let F=Os({...i,anchor:m.map((L,z)=>L+_*u[z]),back:[h0(v)*kr(I),h0(I),kr(v)*kr(I)]},C,{skin:.034});if(F.blocked)break;R=Vi(R,F.distance+l*_+p*T)}return Vi(i.limit,Or(i.near,R,n.distance-s*c))}function vl(i){let{cap:e,step:t=.025,n=12}=i;return class extends bi{update(r,a,o,l={}){let c=this.previous,h=this.spring,d=Pr(r,a,l);this.obstacles=fd(pd(pl(d,c,o,{steps:n,interval:t}),e)),this.obstacles.push(ml(gi(r)));let f=super.update(r,a,o,{...l,forecast:!1});if(!f||f.held||!l.forecast)return f;let p=md(f,this.obstacles,c,h,o,i);return this.spring=Rr(h,{distance:p,near:f.near},Vi(o,.1),l.comfort?.17:.104),f.distance=this.spring.distance,f.eye=f.anchor.map((g,b)=>g+f.back[b]*f.distance),f}}}var gd=vl({growth:2.5,cap:.12,bias:2,angular:1.04}),Br=class extends Lr{constructor(e){super(e,!0)}reset(e=null){super.reset(e),this.chase=new gd}};var ks=class{#e;#n;#t;#s;constructor(e,t,n){if(this.#e=new Map(Object.entries(e)),this.#n=new Set(t),!this.#e.size||!this.#r(this.#e))throw new RangeError("Defaults must give each action one distinct, supported control");this.reset(),n!==void 0&&this.restore(n)}#r(e){let t=new Set;for(let[n,s]of e){if(!n||typeof s!="string"||!s||!this.#n.has(s)||t.has(s))return!1;t.add(s)}return!0}#i(e){this.#t=new Map(e),this.#s=new Map(Array.from(this.#t,([t,n])=>[n,t]))}reset(){this.#i(this.#e)}restore(e){if(!e||typeof e!="object"||Array.isArray(e))return!1;let t=new Map(Object.entries(e));if(this.#e.size!==t.size||!this.#r(t))return!1;for(let n of this.#e.keys())if(!t.has(n))return!1;return this.#i(t),!0}snapshot(){return Object.fromEntries(this.#t)}code(e){return this.#t.get(e)}action(e){return this.#s.get(e)}assign(e,t,n=void 0){if(!this.#t.has(e)||!this.#n.has(t)||!t||typeof t!="string")return{ok:!1,reason:"unsupported"};let s=this.action(t),r=this.code(e);if(t===r)return{ok:!0,changed:!1};if(s!==n)return{ok:!1,reason:s===void 0?"stale":"occupied",owner:s,previous:r};let a=new Map(this.#t);return s!==void 0&&a.set(s,r),a.set(e,t),this.#i(a),{ok:!0,changed:!0}}};var zl=0,q0=1,Hl=2;var X0=1,Ia=2,yn=3,Nn=0,Ot=1,Wt=2,Vn=0,Si=1,Y0=2,j0=3,K0=4,Vl=5,ei=100,Gl=101,Wl=102,ql=103,Xl=104,Yl=200,jl=201,Kl=202,Jl=203,ra=204,aa=205,Zl=206,Ql=207,$l=208,eh=209,th=210,nh=211,ih=212,sh=213,rh=214,Pa=0,Da=1,La=2,wi=3,Fa=4,Ua=5,Na=6,Oa=7,J0=0,ah=1,oh=2,Gn=0,ch=1,lh=2,hh=3,uh=4,dh=5,ka=6,fh=7;var Z0=300,Ri=301,Ci=302,ps=303,Ba=304,rr=306,ss=1e3,xn=1001,oa=1002,bt=1003,ph=1004;var ar=1005;var pt=1006,za=1007;var fn=1008;var kt=1009,Q0=1010,$0=1011,ms=1012,Ha=1013,sn=1014,qt=1015,Bt=1016,Va=1017,Ga=1018,gs=1020,ec=35902,tc=35899,nc=1021,ic=1022,Xt=1023,rs=1026,bs=1027,sc=1028,Wa=1029,rc=1030,qa=1031;var Xa=1033,or=33776,cr=33777,lr=33778,hr=33779,Ya=35840,ja=35841,Ka=35842,Ja=35843,Za=36196,Qa=37492,$a=37496,eo=37808,to=37809,no=37810,io=37811,so=37812,ro=37813,ao=37814,oo=37815,co=37816,lo=37817,ho=37818,uo=37819,fo=37820,po=37821,mo=36492,go=36494,bo=36495,xo=36283,_o=36284,vo=36285,yo=36286;var Ws=2300,ca=2301,sa=2302,N0=2400,O0=2401,k0=2402;var mh=3200,gh=3201;var ac=0,bh=1,Wn="",Ft="srgb",On="srgb-linear",qs="linear",tt="srgb";var Mi=7680;var B0=519,xh=512,_h=513,vh=514,oc=515,yh=516,Mh=517,Sh=518,wh=519,z0=35044;var cc="300 es",hn=2e3,Xs=2001;var kn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Rt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var d0=Math.PI/180,la=180/Math.PI;function ur(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Rt[i&255]+Rt[i>>8&255]+Rt[i>>16&255]+Rt[i>>24&255]+"-"+Rt[e&255]+Rt[e>>8&255]+"-"+Rt[e>>16&15|64]+Rt[e>>24&255]+"-"+Rt[t&63|128]+Rt[t>>8&255]+"-"+Rt[t>>16&255]+Rt[t>>24&255]+Rt[n&255]+Rt[n>>8&255]+Rt[n>>16&255]+Rt[n>>24&255]).toLowerCase()}function We(i,e,t){return Math.max(e,Math.min(t,i))}function bd(i,e){return(i%e+e)%e}function f0(i,e,t){return(1-t)*i+t*e}function Bs(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Gt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var qe=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Bn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],f=r[a+0],p=r[a+1],g=r[a+2],b=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d;return}if(o===1){e[t+0]=f,e[t+1]=p,e[t+2]=g,e[t+3]=b;return}if(d!==b||l!==f||c!==p||h!==g){let m=1-o,u=l*f+c*p+h*g+d*b,S=u>=0?1:-1,M=1-u*u;if(M>Number.EPSILON){let E=Math.sqrt(M),R=Math.atan2(E,u*S);m=Math.sin(m*R)/E,o=Math.sin(o*R)/E}let x=o*S;if(l=l*m+f*x,c=c*m+p*x,h=h*m+g*x,d=d*m+b*x,m===1-o){let E=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=E,c*=E,h*=E,d*=E}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],f=r[a+1],p=r[a+2],g=r[a+3];return e[t]=o*g+h*d+l*p-c*f,e[t+1]=l*g+h*f+c*d-o*p,e[t+2]=c*g+h*p+o*f-l*d,e[t+3]=h*g-o*d-l*f-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),f=l(n/2),p=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=f*h*d+c*p*g,this._y=c*p*d-f*h*g,this._z=c*h*g+f*p*d,this._w=c*h*d-f*p*g;break;case"YXZ":this._x=f*h*d+c*p*g,this._y=c*p*d-f*h*g,this._z=c*h*g-f*p*d,this._w=c*h*d+f*p*g;break;case"ZXY":this._x=f*h*d-c*p*g,this._y=c*p*d+f*h*g,this._z=c*h*g+f*p*d,this._w=c*h*d-f*p*g;break;case"ZYX":this._x=f*h*d-c*p*g,this._y=c*p*d+f*h*g,this._z=c*h*g-f*p*d,this._w=c*h*d+f*p*g;break;case"YZX":this._x=f*h*d+c*p*g,this._y=c*p*d+f*h*g,this._z=c*h*g-f*p*d,this._w=c*h*d-f*p*g;break;case"XZY":this._x=f*h*d-c*p*g,this._y=c*p*d-f*h*g,this._z=c*h*g+f*p*d,this._w=c*h*d+f*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],f=n+o+d;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>o&&n>d){let p=2*Math.sqrt(1+n-o-d);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>d){let p=2*Math.sqrt(1+o-n-d);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+d-n-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(We(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),d=Math.sin((1-t)*h)/c,f=Math.sin(t*h)/c;return this._w=a*d+this._w*f,this._x=n*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(yl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(yl.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),d=2*(r*n-a*t);return this.x=t+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return p0.copy(this).projectOnVector(e),this.sub(p0)}reflect(e){return this.sub(p0.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},p0=new G,yl=new Bn,Ue=class i{constructor(e,t,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],f=n[2],p=n[5],g=n[8],b=s[0],m=s[3],u=s[6],S=s[1],M=s[4],x=s[7],E=s[2],R=s[5],C=s[8];return r[0]=a*b+o*S+l*E,r[3]=a*m+o*M+l*R,r[6]=a*u+o*x+l*C,r[1]=c*b+h*S+d*E,r[4]=c*m+h*M+d*R,r[7]=c*u+h*x+d*C,r[2]=f*b+p*S+g*E,r[5]=f*m+p*M+g*R,r[8]=f*u+p*x+g*C,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,f=o*l-h*r,p=c*r-a*l,g=t*d+n*f+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let b=1/g;return e[0]=d*b,e[1]=(s*c-h*n)*b,e[2]=(o*n-s*a)*b,e[3]=f*b,e[4]=(h*t-s*l)*b,e[5]=(s*r-o*t)*b,e[6]=p*b,e[7]=(n*l-c*t)*b,e[8]=(a*t-n*r)*b,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(m0.makeScale(e,t)),this}rotate(e){return this.premultiply(m0.makeRotation(-e)),this}translate(e,t){return this.premultiply(m0.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},m0=new Ue;function lc(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function as(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Eh(){let i=as("canvas");return i.style.display="block",i}var Ml={};function os(i){i in Ml||(Ml[i]=!0,console.warn(i))}function Th(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Sl=new Ue().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),wl=new Ue().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function xd(){let i={enabled:!0,workingColorSpace:On,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===tt&&(s.r=Un(s.r),s.g=Un(s.g),s.b=Un(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===tt&&(s.r=ns(s.r),s.g=ns(s.g),s.b=ns(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Wn?qs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return os("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return os("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[On]:{primaries:e,whitePoint:n,transfer:qs,toXYZ:Sl,fromXYZ:wl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ft},outputColorSpaceConfig:{drawingBufferColorSpace:Ft}},[Ft]:{primaries:e,whitePoint:n,transfer:tt,toXYZ:Sl,fromXYZ:wl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ft}}}),i}var Ke=xd();function Un(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ns(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Gi,ha=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Gi===void 0&&(Gi=as("canvas")),Gi.width=e.width,Gi.height=e.height;let s=Gi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Gi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=as("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Un(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Un(t[n]/255)*255):t[n]=Un(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},_d=0,cs=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:_d++}),this.uuid=ur(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(g0(s[a].image)):r.push(g0(s[a]))}else r=g0(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function g0(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ha.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var vd=0,b0=new G,Ut=class i extends kn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=xn,s=xn,r=pt,a=fn,o=Xt,l=kt,c=i.DEFAULT_ANISOTROPY,h=Wn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vd++}),this.uuid=ur(),this.name="",this.source=new cs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new qe(0,0),this.repeat=new qe(1,1),this.center=new qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ue,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(b0).x}get height(){return this.source.getSize(b0).y}get depth(){return this.source.getSize(b0).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Z0)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ss:e.x=e.x-Math.floor(e.x);break;case xn:e.x=e.x<0?0:1;break;case oa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ss:e.y=e.y-Math.floor(e.y);break;case xn:e.y=e.y<0?0:1;break;case oa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ut.DEFAULT_IMAGE=null;Ut.DEFAULT_MAPPING=Z0;Ut.DEFAULT_ANISOTROPY=1;var ut=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],f=l[1],p=l[5],g=l[9],b=l[2],m=l[6],u=l[10];if(Math.abs(h-f)<.01&&Math.abs(d-b)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+b)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(c+1)/2,x=(p+1)/2,E=(u+1)/2,R=(h+f)/4,C=(d+b)/4,A=(g+m)/4;return M>x&&M>E?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=R/n,r=C/n):x>E?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=R/s,r=A/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=C/r,s=A/r),this.set(n,s,r,t),this}let S=Math.sqrt((m-g)*(m-g)+(d-b)*(d-b)+(f-h)*(f-h));return Math.abs(S)<.001&&(S=1),this.x=(m-g)/S,this.y=(d-b)/S,this.z=(f-h)/S,this.w=Math.acos((c+p+u-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this.w=We(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this.w=We(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ua=class extends kn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:pt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ut(0,0,e,t),this.scissorTest=!1,this.viewport=new ut(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new Ut(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:pt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new cs(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},St=class extends ua{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ys=class extends Ut{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=bt,this.minFilter=bt,this.wrapR=xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ls=class extends Ut{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=bt,this.minFilter=bt,this.wrapR=xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ti=class{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(on.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(on.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=on.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,on):on.fromBufferAttribute(r,a),on.applyMatrix4(e.matrixWorld),this.expandByPoint(on);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),zr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),zr.copy(n.boundingBox)),zr.applyMatrix4(e.matrixWorld),this.union(zr)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,on),on.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(zs),Hr.subVectors(this.max,zs),Wi.subVectors(e.a,zs),qi.subVectors(e.b,zs),Xi.subVectors(e.c,zs),Yn.subVectors(qi,Wi),jn.subVectors(Xi,qi),xi.subVectors(Wi,Xi);let t=[0,-Yn.z,Yn.y,0,-jn.z,jn.y,0,-xi.z,xi.y,Yn.z,0,-Yn.x,jn.z,0,-jn.x,xi.z,0,-xi.x,-Yn.y,Yn.x,0,-jn.y,jn.x,0,-xi.y,xi.x,0];return!x0(t,Wi,qi,Xi,Hr)||(t=[1,0,0,0,1,0,0,0,1],!x0(t,Wi,qi,Xi,Hr))?!1:(Vr.crossVectors(Yn,jn),t=[Vr.x,Vr.y,Vr.z],x0(t,Wi,qi,Xi,Hr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,on).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(on).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Rn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Rn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Rn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Rn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Rn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Rn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Rn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Rn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Rn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Rn=[new G,new G,new G,new G,new G,new G,new G,new G],on=new G,zr=new ti,Wi=new G,qi=new G,Xi=new G,Yn=new G,jn=new G,xi=new G,zs=new G,Hr=new G,Vr=new G,_i=new G;function x0(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){_i.fromArray(i,r);let o=s.x*Math.abs(_i.x)+s.y*Math.abs(_i.y)+s.z*Math.abs(_i.z),l=e.dot(_i),c=t.dot(_i),h=n.dot(_i);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var yd=new ti,Hs=new G,_0=new G,hs=class{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):yd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Hs.subVectors(e,this.center);let t=Hs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Hs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(_0.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Hs.copy(e.center).add(_0)),this.expandByPoint(Hs.copy(e.center).sub(_0))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Cn=new G,v0=new G,Gr=new G,Kn=new G,y0=new G,Wr=new G,M0=new G,da=class{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Cn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Cn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Cn.copy(this.origin).addScaledVector(this.direction,t),Cn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){v0.copy(e).add(t).multiplyScalar(.5),Gr.copy(t).sub(e).normalize(),Kn.copy(this.origin).sub(v0);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Gr),o=Kn.dot(this.direction),l=-Kn.dot(Gr),c=Kn.lengthSq(),h=Math.abs(1-a*a),d,f,p,g;if(h>0)if(d=a*l-o,f=a*o-l,g=r*h,d>=0)if(f>=-g)if(f<=g){let b=1/h;d*=b,f*=b,p=d*(d+a*f+2*o)+f*(a*d+f+2*l)+c}else f=r,d=Math.max(0,-(a*f+o)),p=-d*d+f*(f+2*l)+c;else f=-r,d=Math.max(0,-(a*f+o)),p=-d*d+f*(f+2*l)+c;else f<=-g?(d=Math.max(0,-(-a*r+o)),f=d>0?-r:Math.min(Math.max(-r,-l),r),p=-d*d+f*(f+2*l)+c):f<=g?(d=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(d=Math.max(0,-(a*r+o)),f=d>0?r:Math.min(Math.max(-r,-l),r),p=-d*d+f*(f+2*l)+c);else f=a>0?-r:r,d=Math.max(0,-(a*f+o)),p=-d*d+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(v0).addScaledVector(Gr,f),p}intersectSphere(e,t){Cn.subVectors(e.center,this.origin);let n=Cn.dot(this.direction),s=Cn.dot(Cn)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-f.z)*d,l=(e.max.z-f.z)*d):(o=(e.max.z-f.z)*d,l=(e.min.z-f.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Cn)!==null}intersectTriangle(e,t,n,s,r){y0.subVectors(t,e),Wr.subVectors(n,e),M0.crossVectors(y0,Wr);let a=this.direction.dot(M0),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Kn.subVectors(this.origin,e);let l=o*this.direction.dot(Wr.crossVectors(Kn,Wr));if(l<0)return null;let c=o*this.direction.dot(y0.cross(Kn));if(c<0||l+c>a)return null;let h=-o*Kn.dot(M0);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},$e=class i{constructor(e,t,n,s,r,a,o,l,c,h,d,f,p,g,b,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,d,f,p,g,b,m)}set(e,t,n,s,r,a,o,l,c,h,d,f,p,g,b,m){let u=this.elements;return u[0]=e,u[4]=t,u[8]=n,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=l,u[2]=c,u[6]=h,u[10]=d,u[14]=f,u[3]=p,u[7]=g,u[11]=b,u[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Yi.setFromMatrixColumn(e,0).length(),r=1/Yi.setFromMatrixColumn(e,1).length(),a=1/Yi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let f=a*h,p=a*d,g=o*h,b=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=p+g*c,t[5]=f-b*c,t[9]=-o*l,t[2]=b-f*c,t[6]=g+p*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,p=l*d,g=c*h,b=c*d;t[0]=f+b*o,t[4]=g*o-p,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=p*o-g,t[6]=b+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,p=l*d,g=c*h,b=c*d;t[0]=f-b*o,t[4]=-a*d,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*h,t[9]=b-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,p=a*d,g=o*h,b=o*d;t[0]=l*h,t[4]=g*c-p,t[8]=f*c+b,t[1]=l*d,t[5]=b*c+f,t[9]=p*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,p=a*c,g=o*l,b=o*c;t[0]=l*h,t[4]=b-f*d,t[8]=g*d+p,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=p*d+g,t[10]=f-b*d}else if(e.order==="XZY"){let f=a*l,p=a*c,g=o*l,b=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=f*d+b,t[5]=a*h,t[9]=p*d-g,t[2]=g*d-p,t[6]=o*h,t[10]=b*d+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Md,e,Sd)}lookAt(e,t,n){let s=this.elements;return Kt.subVectors(e,t),Kt.lengthSq()===0&&(Kt.z=1),Kt.normalize(),Jn.crossVectors(n,Kt),Jn.lengthSq()===0&&(Math.abs(n.z)===1?Kt.x+=1e-4:Kt.z+=1e-4,Kt.normalize(),Jn.crossVectors(n,Kt)),Jn.normalize(),qr.crossVectors(Kt,Jn),s[0]=Jn.x,s[4]=qr.x,s[8]=Kt.x,s[1]=Jn.y,s[5]=qr.y,s[9]=Kt.y,s[2]=Jn.z,s[6]=qr.z,s[10]=Kt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],f=n[9],p=n[13],g=n[2],b=n[6],m=n[10],u=n[14],S=n[3],M=n[7],x=n[11],E=n[15],R=s[0],C=s[4],A=s[8],_=s[12],v=s[1],I=s[5],T=s[9],F=s[13],L=s[2],z=s[6],B=s[10],U=s[14],O=s[3],K=s[7],Z=s[11],ce=s[15];return r[0]=a*R+o*v+l*L+c*O,r[4]=a*C+o*I+l*z+c*K,r[8]=a*A+o*T+l*B+c*Z,r[12]=a*_+o*F+l*U+c*ce,r[1]=h*R+d*v+f*L+p*O,r[5]=h*C+d*I+f*z+p*K,r[9]=h*A+d*T+f*B+p*Z,r[13]=h*_+d*F+f*U+p*ce,r[2]=g*R+b*v+m*L+u*O,r[6]=g*C+b*I+m*z+u*K,r[10]=g*A+b*T+m*B+u*Z,r[14]=g*_+b*F+m*U+u*ce,r[3]=S*R+M*v+x*L+E*O,r[7]=S*C+M*I+x*z+E*K,r[11]=S*A+M*T+x*B+E*Z,r[15]=S*_+M*F+x*U+E*ce,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],f=e[10],p=e[14],g=e[3],b=e[7],m=e[11],u=e[15];return g*(+r*l*d-s*c*d-r*o*f+n*c*f+s*o*p-n*l*p)+b*(+t*l*p-t*c*f+r*a*f-s*a*p+s*c*h-r*l*h)+m*(+t*c*d-t*o*p-r*a*d+n*a*p+r*o*h-n*c*h)+u*(-s*o*h-t*l*d+t*o*f+s*a*d-n*a*f+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],f=e[10],p=e[11],g=e[12],b=e[13],m=e[14],u=e[15],S=d*m*c-b*f*c+b*l*p-o*m*p-d*l*u+o*f*u,M=g*f*c-h*m*c-g*l*p+a*m*p+h*l*u-a*f*u,x=h*b*c-g*d*c+g*o*p-a*b*p-h*o*u+a*d*u,E=g*d*l-h*b*l-g*o*f+a*b*f+h*o*m-a*d*m,R=t*S+n*M+s*x+r*E;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/R;return e[0]=S*C,e[1]=(b*f*r-d*m*r-b*s*p+n*m*p+d*s*u-n*f*u)*C,e[2]=(o*m*r-b*l*r+b*s*c-n*m*c-o*s*u+n*l*u)*C,e[3]=(d*l*r-o*f*r-d*s*c+n*f*c+o*s*p-n*l*p)*C,e[4]=M*C,e[5]=(h*m*r-g*f*r+g*s*p-t*m*p-h*s*u+t*f*u)*C,e[6]=(g*l*r-a*m*r-g*s*c+t*m*c+a*s*u-t*l*u)*C,e[7]=(a*f*r-h*l*r+h*s*c-t*f*c-a*s*p+t*l*p)*C,e[8]=x*C,e[9]=(g*d*r-h*b*r-g*n*p+t*b*p+h*n*u-t*d*u)*C,e[10]=(a*b*r-g*o*r+g*n*c-t*b*c-a*n*u+t*o*u)*C,e[11]=(h*o*r-a*d*r-h*n*c+t*d*c+a*n*p-t*o*p)*C,e[12]=E*C,e[13]=(h*b*s-g*d*s+g*n*f-t*b*f-h*n*m+t*d*m)*C,e[14]=(g*o*s-a*b*s-g*n*l+t*b*l+a*n*m-t*o*m)*C,e[15]=(a*d*s-h*o*s+h*n*l-t*d*l-a*n*f+t*o*f)*C,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,d=o+o,f=r*c,p=r*h,g=r*d,b=a*h,m=a*d,u=o*d,S=l*c,M=l*h,x=l*d,E=n.x,R=n.y,C=n.z;return s[0]=(1-(b+u))*E,s[1]=(p+x)*E,s[2]=(g-M)*E,s[3]=0,s[4]=(p-x)*R,s[5]=(1-(f+u))*R,s[6]=(m+S)*R,s[7]=0,s[8]=(g+M)*C,s[9]=(m-S)*C,s[10]=(1-(f+b))*C,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Yi.set(s[0],s[1],s[2]).length(),a=Yi.set(s[4],s[5],s[6]).length(),o=Yi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],cn.copy(this);let c=1/r,h=1/a,d=1/o;return cn.elements[0]*=c,cn.elements[1]*=c,cn.elements[2]*=c,cn.elements[4]*=h,cn.elements[5]*=h,cn.elements[6]*=h,cn.elements[8]*=d,cn.elements[9]*=d,cn.elements[10]*=d,t.setFromRotationMatrix(cn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=hn,l=!1){let c=this.elements,h=2*r/(t-e),d=2*r/(n-s),f=(t+e)/(t-e),p=(n+s)/(n-s),g,b;if(l)g=r/(a-r),b=a*r/(a-r);else if(o===hn)g=-(a+r)/(a-r),b=-2*a*r/(a-r);else if(o===Xs)g=-a/(a-r),b=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=d,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=b,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=hn,l=!1){let c=this.elements,h=2/(t-e),d=2/(n-s),f=-(t+e)/(t-e),p=-(n+s)/(n-s),g,b;if(l)g=1/(a-r),b=a/(a-r);else if(o===hn)g=-2/(a-r),b=-(a+r)/(a-r);else if(o===Xs)g=-1/(a-r),b=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=d,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=b,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Yi=new G,cn=new $e,Md=new G(0,0,0),Sd=new G(1,1,1),Jn=new G,qr=new G,Kt=new G,El=new $e,Tl=new Bn,dn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],f=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(We(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-We(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(We(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-We(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(We(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-We(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return El.makeRotationFromQuaternion(e),this.setFromRotationMatrix(El,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Tl.setFromEuler(this),this.setFromQuaternion(Tl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};dn.DEFAULT_ORDER="XYZ";var js=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},wd=0,Al=new G,ji=new Bn,In=new $e,Xr=new G,Vs=new G,Ed=new G,Td=new Bn,Rl=new G(1,0,0),Cl=new G(0,1,0),Il=new G(0,0,1),Pl={type:"added"},Ad={type:"removed"},Ki={type:"childadded",child:null},S0={type:"childremoved",child:null},Nt=class i extends kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:wd++}),this.uuid=ur(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new G,t=new dn,n=new Bn,s=new G(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new $e},normalMatrix:{value:new Ue}}),this.matrix=new $e,this.matrixWorld=new $e,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new js,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ji.setFromAxisAngle(e,t),this.quaternion.multiply(ji),this}rotateOnWorldAxis(e,t){return ji.setFromAxisAngle(e,t),this.quaternion.premultiply(ji),this}rotateX(e){return this.rotateOnAxis(Rl,e)}rotateY(e){return this.rotateOnAxis(Cl,e)}rotateZ(e){return this.rotateOnAxis(Il,e)}translateOnAxis(e,t){return Al.copy(e).applyQuaternion(this.quaternion),this.position.add(Al.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Rl,e)}translateY(e){return this.translateOnAxis(Cl,e)}translateZ(e){return this.translateOnAxis(Il,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(In.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Xr.copy(e):Xr.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Vs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?In.lookAt(Vs,Xr,this.up):In.lookAt(Xr,Vs,this.up),this.quaternion.setFromRotationMatrix(In),s&&(In.extractRotation(s.matrixWorld),ji.setFromRotationMatrix(In),this.quaternion.premultiply(ji.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Pl),Ki.child=e,this.dispatchEvent(Ki),Ki.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ad),S0.child=e,this.dispatchEvent(S0),S0.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),In.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),In.multiply(e.parent.matrixWorld)),e.applyMatrix4(In),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Pl),Ki.child=e,this.dispatchEvent(Ki),Ki.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Vs,e,Ed),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Vs,Td,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),f=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Nt.DEFAULT_UP=new G(0,1,0);Nt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Nt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ln=new G,Pn=new G,w0=new G,Dn=new G,Ji=new G,Zi=new G,Dl=new G,E0=new G,T0=new G,A0=new G,R0=new ut,C0=new ut,I0=new ut,$n=class i{constructor(e=new G,t=new G,n=new G){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),ln.subVectors(e,t),s.cross(ln);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){ln.subVectors(s,t),Pn.subVectors(n,t),w0.subVectors(e,t);let a=ln.dot(ln),o=ln.dot(Pn),l=ln.dot(w0),c=Pn.dot(Pn),h=Pn.dot(w0),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let f=1/d,p=(c*l-o*h)*f,g=(a*h-o*l)*f;return r.set(1-p-g,g,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Dn)===null?!1:Dn.x>=0&&Dn.y>=0&&Dn.x+Dn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,Dn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Dn.x),l.addScaledVector(a,Dn.y),l.addScaledVector(o,Dn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return R0.setScalar(0),C0.setScalar(0),I0.setScalar(0),R0.fromBufferAttribute(e,t),C0.fromBufferAttribute(e,n),I0.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(R0,r.x),a.addScaledVector(C0,r.y),a.addScaledVector(I0,r.z),a}static isFrontFacing(e,t,n,s){return ln.subVectors(n,t),Pn.subVectors(e,t),ln.cross(Pn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ln.subVectors(this.c,this.b),Pn.subVectors(this.a,this.b),ln.cross(Pn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Ji.subVectors(s,n),Zi.subVectors(r,n),E0.subVectors(e,n);let l=Ji.dot(E0),c=Zi.dot(E0);if(l<=0&&c<=0)return t.copy(n);T0.subVectors(e,s);let h=Ji.dot(T0),d=Zi.dot(T0);if(h>=0&&d<=h)return t.copy(s);let f=l*d-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(Ji,a);A0.subVectors(e,r);let p=Ji.dot(A0),g=Zi.dot(A0);if(g>=0&&p<=g)return t.copy(r);let b=p*c-l*g;if(b<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(Zi,o);let m=h*g-p*d;if(m<=0&&d-h>=0&&p-g>=0)return Dl.subVectors(r,s),o=(d-h)/(d-h+(p-g)),t.copy(s).addScaledVector(Dl,o);let u=1/(m+b+f);return a=b*u,o=f*u,t.copy(n).addScaledVector(Ji,a).addScaledVector(Zi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Ah={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Zn={h:0,s:0,l:0},Yr={h:0,s:0,l:0};function P0(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var He=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ft){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ke.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ke.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ke.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ke.workingColorSpace){if(e=bd(e,1),t=We(t,0,1),n=We(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=P0(a,r,e+1/3),this.g=P0(a,r,e),this.b=P0(a,r,e-1/3)}return Ke.colorSpaceToWorking(this,s),this}setStyle(e,t=Ft){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ft){let n=Ah[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Un(e.r),this.g=Un(e.g),this.b=Un(e.b),this}copyLinearToSRGB(e){return this.r=ns(e.r),this.g=ns(e.g),this.b=ns(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ft){return Ke.workingToColorSpace(Ct.copy(this),e),Math.round(We(Ct.r*255,0,255))*65536+Math.round(We(Ct.g*255,0,255))*256+Math.round(We(Ct.b*255,0,255))}getHexString(e=Ft){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ke.workingColorSpace){Ke.workingToColorSpace(Ct.copy(this),t);let n=Ct.r,s=Ct.g,r=Ct.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Ke.workingColorSpace){return Ke.workingToColorSpace(Ct.copy(this),t),e.r=Ct.r,e.g=Ct.g,e.b=Ct.b,e}getStyle(e=Ft){Ke.workingToColorSpace(Ct.copy(this),e);let t=Ct.r,n=Ct.g,s=Ct.b;return e!==Ft?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Zn),this.setHSL(Zn.h+e,Zn.s+t,Zn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Zn),e.getHSL(Yr);let n=f0(Zn.h,Yr.h,t),s=f0(Zn.s,Yr.s,t),r=f0(Zn.l,Yr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ct=new He;He.NAMES=Ah;var Rd=0,ni=class extends kn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Rd++}),this.uuid=ur(),this.name="",this.type="Material",this.blending=Si,this.side=Nn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ra,this.blendDst=aa,this.blendEquation=ei,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new He(0,0,0),this.blendAlpha=0,this.depthFunc=wi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=B0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Mi,this.stencilZFail=Mi,this.stencilZPass=Mi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Si&&(n.blending=this.blending),this.side!==Nn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ra&&(n.blendSrc=this.blendSrc),this.blendDst!==aa&&(n.blendDst=this.blendDst),this.blendEquation!==ei&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==wi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==B0&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Mi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Mi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Mi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},ii=class extends ni{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.combine=J0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Fn=Cd();function Cd(){let i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:a,offsetTable:o}}function Id(i){Math.abs(i)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),i=We(i,-65504,65504),Fn.floatView[0]=i;let e=Fn.uint32View[0],t=e>>23&511;return Fn.baseTable[t]+((e&8388607)>>Fn.shiftTable[t])}function Pd(i){let e=i>>10;return Fn.uint32View[0]=Fn.mantissaTable[Fn.offsetTable[e]+(i&1023)]+Fn.exponentTable[e],Fn.floatView[0]}var si=class{static toHalfFloat(e){return Id(e)}static fromHalfFloat(e){return Pd(e)}},gt=new G,jr=new qe,Dd=0,mt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Dd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=z0,this.updateRanges=[],this.gpuType=qt,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)jr.fromBufferAttribute(this,t),jr.applyMatrix3(e),this.setXY(t,jr.x,jr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix3(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix4(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyNormalMatrix(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.transformDirection(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Bs(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Gt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Bs(t,this.array)),t}setX(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Bs(t,this.array)),t}setY(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Bs(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Bs(t,this.array)),t}setW(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array),s=Gt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array),s=Gt(s,this.array),r=Gt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==z0&&(e.usage=this.usage),e}};var Ks=class extends mt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Js=class extends mt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var _n=class extends mt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Ld=0,nn=new $e,D0=new Nt,Qi=new G,Jt=new ti,Gs=new ti,yt=new G,vn=class i extends kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ld++}),this.uuid=ur(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(lc(e)?Js:Ks)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ue().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return nn.makeRotationFromQuaternion(e),this.applyMatrix4(nn),this}rotateX(e){return nn.makeRotationX(e),this.applyMatrix4(nn),this}rotateY(e){return nn.makeRotationY(e),this.applyMatrix4(nn),this}rotateZ(e){return nn.makeRotationZ(e),this.applyMatrix4(nn),this}translate(e,t,n){return nn.makeTranslation(e,t,n),this.applyMatrix4(nn),this}scale(e,t,n){return nn.makeScale(e,t,n),this.applyMatrix4(nn),this}lookAt(e){return D0.lookAt(e),D0.updateMatrix(),this.applyMatrix4(D0.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qi).negate(),this.translate(Qi.x,Qi.y,Qi.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new _n(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ti);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Jt.setFromBufferAttribute(r),this.morphTargetsRelative?(yt.addVectors(this.boundingBox.min,Jt.min),this.boundingBox.expandByPoint(yt),yt.addVectors(this.boundingBox.max,Jt.max),this.boundingBox.expandByPoint(yt)):(this.boundingBox.expandByPoint(Jt.min),this.boundingBox.expandByPoint(Jt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new hs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(e){let n=this.boundingSphere.center;if(Jt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Gs.setFromBufferAttribute(o),this.morphTargetsRelative?(yt.addVectors(Jt.min,Gs.min),Jt.expandByPoint(yt),yt.addVectors(Jt.max,Gs.max),Jt.expandByPoint(yt)):(Jt.expandByPoint(Gs.min),Jt.expandByPoint(Gs.max))}Jt.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)yt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(yt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)yt.fromBufferAttribute(o,c),l&&(Qi.fromBufferAttribute(e,c),yt.add(Qi)),s=Math.max(s,n.distanceToSquared(yt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new mt(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let A=0;A<n.count;A++)o[A]=new G,l[A]=new G;let c=new G,h=new G,d=new G,f=new qe,p=new qe,g=new qe,b=new G,m=new G;function u(A,_,v){c.fromBufferAttribute(n,A),h.fromBufferAttribute(n,_),d.fromBufferAttribute(n,v),f.fromBufferAttribute(r,A),p.fromBufferAttribute(r,_),g.fromBufferAttribute(r,v),h.sub(c),d.sub(c),p.sub(f),g.sub(f);let I=1/(p.x*g.y-g.x*p.y);isFinite(I)&&(b.copy(h).multiplyScalar(g.y).addScaledVector(d,-p.y).multiplyScalar(I),m.copy(d).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(I),o[A].add(b),o[_].add(b),o[v].add(b),l[A].add(m),l[_].add(m),l[v].add(m))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let A=0,_=S.length;A<_;++A){let v=S[A],I=v.start,T=v.count;for(let F=I,L=I+T;F<L;F+=3)u(e.getX(F+0),e.getX(F+1),e.getX(F+2))}let M=new G,x=new G,E=new G,R=new G;function C(A){E.fromBufferAttribute(s,A),R.copy(E);let _=o[A];M.copy(_),M.sub(E.multiplyScalar(E.dot(_))).normalize(),x.crossVectors(R,_);let I=x.dot(l[A])<0?-1:1;a.setXYZW(A,M.x,M.y,M.z,I)}for(let A=0,_=S.length;A<_;++A){let v=S[A],I=v.start,T=v.count;for(let F=I,L=I+T;F<L;F+=3)C(e.getX(F+0)),C(e.getX(F+1)),C(e.getX(F+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new mt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);let s=new G,r=new G,a=new G,o=new G,l=new G,c=new G,h=new G,d=new G;if(e)for(let f=0,p=e.count;f<p;f+=3){let g=e.getX(f+0),b=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,b),a.fromBufferAttribute(t,m),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,b),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(b,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,p=t.count;f<p;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)yt.fromBufferAttribute(e,t),yt.normalize(),e.setXYZ(t,yt.x,yt.y,yt.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,d=o.normalized,f=new c.constructor(l.length*h),p=0,g=0;for(let b=0,m=l.length;b<m;b++){o.isInterleavedBufferAttribute?p=l[b]*o.data.stride+o.offset:p=l[b]*h;for(let u=0;u<h;u++)f[g++]=c[p++]}return new mt(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let f=c[h],p=e(f,n);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,f=c.length;d<f;d++){let p=c[d];h.push(p.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let f=0,p=d.length;f<p;f++)h.push(d[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ll=new $e,vi=new da,Kr=new hs,Fl=new G,Jr=new G,Zr=new G,Qr=new G,L0=new G,$r=new G,Ul=new G,ea=new G,It=class extends Nt{constructor(e=new vn,t=new ii){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){$r.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],d=r[l];h!==0&&(L0.fromBufferAttribute(d,e),a?$r.addScaledVector(L0,h):$r.addScaledVector(L0.sub(t),h))}t.add($r)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Kr.copy(n.boundingSphere),Kr.applyMatrix4(r),vi.copy(e.ray).recast(e.near),!(Kr.containsPoint(vi.origin)===!1&&(vi.intersectSphere(Kr,Fl)===null||vi.origin.distanceToSquared(Fl)>(e.far-e.near)**2))&&(Ll.copy(r).invert(),vi.copy(e.ray).applyMatrix4(Ll),!(n.boundingBox!==null&&vi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,vi)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,b=f.length;g<b;g++){let m=f[g],u=a[m.materialIndex],S=Math.max(m.start,p.start),M=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let x=S,E=M;x<E;x+=3){let R=o.getX(x),C=o.getX(x+1),A=o.getX(x+2);s=ta(this,u,e,n,c,h,d,R,C,A),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),b=Math.min(o.count,p.start+p.count);for(let m=g,u=b;m<u;m+=3){let S=o.getX(m),M=o.getX(m+1),x=o.getX(m+2);s=ta(this,a,e,n,c,h,d,S,M,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,b=f.length;g<b;g++){let m=f[g],u=a[m.materialIndex],S=Math.max(m.start,p.start),M=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let x=S,E=M;x<E;x+=3){let R=x,C=x+1,A=x+2;s=ta(this,u,e,n,c,h,d,R,C,A),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),b=Math.min(l.count,p.start+p.count);for(let m=g,u=b;m<u;m+=3){let S=m,M=m+1,x=m+2;s=ta(this,a,e,n,c,h,d,S,M,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function Fd(i,e,t,n,s,r,a,o){let l;if(e.side===Ot?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Nn,o),l===null)return null;ea.copy(o),ea.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(ea);return c<t.near||c>t.far?null:{distance:c,point:ea.clone(),object:i}}function ta(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,Jr),i.getVertexPosition(l,Zr),i.getVertexPosition(c,Qr);let h=Fd(i,e,t,n,Jr,Zr,Qr,Ul);if(h){let d=new G;$n.getBarycoord(Ul,Jr,Zr,Qr,d),s&&(h.uv=$n.getInterpolatedAttribute(s,o,l,c,d,new qe)),r&&(h.uv1=$n.getInterpolatedAttribute(r,o,l,c,d,new qe)),a&&(h.normal=$n.getInterpolatedAttribute(a,o,l,c,d,new G),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new G,materialIndex:0};$n.getNormal(Jr,Zr,Qr,f.normal),h.face=f,h.barycoord=d}return h}var us=class i extends vn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],f=0,p=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new _n(c,3)),this.setAttribute("normal",new _n(h,3)),this.setAttribute("uv",new _n(d,2));function g(b,m,u,S,M,x,E,R,C,A,_){let v=x/C,I=E/A,T=x/2,F=E/2,L=R/2,z=C+1,B=A+1,U=0,O=0,K=new G;for(let Z=0;Z<B;Z++){let ce=Z*I-F;for(let ye=0;ye<z;ye++){let ge=ye*v-T;K[b]=ge*S,K[m]=ce*M,K[u]=L,c.push(K.x,K.y,K.z),K[b]=0,K[m]=0,K[u]=R>0?1:-1,h.push(K.x,K.y,K.z),d.push(ye/C),d.push(1-Z/A),U+=1}}for(let Z=0;Z<A;Z++)for(let ce=0;ce<C;ce++){let ye=f+ce+z*Z,ge=f+ce+z*(Z+1),ze=f+(ce+1)+z*(Z+1),Ve=f+(ce+1)+z*Z;l.push(ye,ge,Ve),l.push(ge,ze,Ve),O+=6}o.addGroup(p,O,_),p+=O,f+=U}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ii(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Pt(i){let e={};for(let t=0;t<i.length;t++){let n=Ii(i[t]);for(let s in n)e[s]=n[s]}return e}function Ud(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function hc(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ke.workingColorSpace}var Rh={clone:Ii,merge:Pt},Nd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Od=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Zt=class extends ni{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Nd,this.fragmentShader=Od,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ii(e.uniforms),this.uniformsGroups=Ud(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Zs=class extends Nt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new $e,this.projectionMatrix=new $e,this.projectionMatrixInverse=new $e,this.coordinateSystem=hn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Qn=new G,Nl=new qe,Ol=new qe,Mt=class extends Zs{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=la*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(d0*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return la*2*Math.atan(Math.tan(d0*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Qn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Qn.x,Qn.y).multiplyScalar(-e/Qn.z),Qn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Qn.x,Qn.y).multiplyScalar(-e/Qn.z)}getViewSize(e,t){return this.getViewBounds(e,Nl,Ol),t.subVectors(Ol,Nl)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(d0*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},$i=-90,es=1,fa=class extends Nt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Mt($i,es,e,t);s.layers=this.layers,this.add(s);let r=new Mt($i,es,e,t);r.layers=this.layers,this.add(r);let a=new Mt($i,es,e,t);a.layers=this.layers,this.add(a);let o=new Mt($i,es,e,t);o.layers=this.layers,this.add(o);let l=new Mt($i,es,e,t);l.layers=this.layers,this.add(l);let c=new Mt($i,es,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===hn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Xs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let b=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=b,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(d,f,p),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Qs=class extends Ut{constructor(e=[],t=Ri,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},pa=class extends St{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Qs(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new us(5,5,5),r=new Zt({name:"CubemapFromEquirect",uniforms:Ii(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ot,blending:Vn});r.uniforms.tEquirect.value=t;let a=new It(s,r),o=t.minFilter;return t.minFilter===fn&&(t.minFilter=pt),new fa(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},un=class extends Nt{constructor(){super(),this.isGroup=!0,this.type="Group"}},kd={type:"move"},ds=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new un,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new un,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new un,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let b of e.hand.values()){let m=t.getJointPose(b,n),u=this._getHandJoint(c,b);m!==null&&(u.matrix.fromArray(m.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=m.radius),u.visible=m!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),p=.02,g=.005;c.inputState.pinching&&f>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(kd)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new un;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}};var Ei=class extends Nt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new dn,this.environmentIntensity=1,this.environmentRotation=new dn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var ma=class extends Ut{constructor(e=null,t=1,n=1,s,r,a,o,l,c=bt,h=bt,d,f){super(null,a,o,l,c,h,s,r,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var F0=new G,Bd=new G,zd=new Ue,bn=class{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=F0.subVectors(n,t).cross(Bd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(F0),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||zd.getNormalMatrix(e),s=this.coplanarPoint(F0).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},yi=new hs,Hd=new qe(.5,.5),na=new G,fs=class{constructor(e=new bn,t=new bn,n=new bn,s=new bn,r=new bn,a=new bn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=hn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],f=r[6],p=r[7],g=r[8],b=r[9],m=r[10],u=r[11],S=r[12],M=r[13],x=r[14],E=r[15];if(s[0].setComponents(c-a,p-h,u-g,E-S).normalize(),s[1].setComponents(c+a,p+h,u+g,E+S).normalize(),s[2].setComponents(c+o,p+d,u+b,E+M).normalize(),s[3].setComponents(c-o,p-d,u-b,E-M).normalize(),n)s[4].setComponents(l,f,m,x).normalize(),s[5].setComponents(c-l,p-f,u-m,E-x).normalize();else if(s[4].setComponents(c-l,p-f,u-m,E-x).normalize(),t===hn)s[5].setComponents(c+l,p+f,u+m,E+x).normalize();else if(t===Xs)s[5].setComponents(l,f,m,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),yi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),yi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(yi)}intersectsSprite(e){yi.center.set(0,0,0);let t=Hd.distanceTo(e.center);return yi.radius=.7071067811865476+t,yi.applyMatrix4(e.matrixWorld),this.intersectsSphere(yi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(na.x=s.normal.x>0?e.max.x:e.min.x,na.y=s.normal.y>0?e.max.y:e.min.y,na.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(na)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var zn=class extends Ut{constructor(e,t,n=sn,s,r,a,o=bt,l=bt,c,h=rs,d=1){if(h!==rs&&h!==bs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:d};super(f,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new cs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},$s=class extends Ut{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Ti=class i extends vn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=e/o,f=t/l,p=[],g=[],b=[],m=[];for(let u=0;u<h;u++){let S=u*f-a;for(let M=0;M<c;M++){let x=M*d-r;g.push(x,-S,0),b.push(0,0,1),m.push(M/o),m.push(1-u/l)}}for(let u=0;u<l;u++)for(let S=0;S<o;S++){let M=S+c*u,x=S+c*(u+1),E=S+1+c*(u+1),R=S+1+c*u;p.push(M,x,R),p.push(x,E,R)}this.setIndex(p),this.setAttribute("position",new _n(g,3)),this.setAttribute("normal",new _n(b,3)),this.setAttribute("uv",new _n(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var er=class extends ni{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new He(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ac,this.normalScale=new qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var ga=class extends ni{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=mh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ba=class extends ni{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ia(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Vd(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Ai=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},xa=class extends Ai{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:N0,endingEnd:N0}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case O0:r=e,o=2*t-n;break;case k0:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case O0:a=e,l=2*n-t;break;case k0:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,f=this._weightPrev,p=this._weightNext,g=(n-t)/(s-t),b=g*g,m=b*g,u=-f*m+2*f*b-f*g,S=(1+f)*m+(-1.5-2*f)*b+(-.5+f)*g+1,M=(-1-p)*m+(1.5+p)*b+.5*g,x=p*m-p*b;for(let E=0;E!==o;++E)r[E]=u*a[h+E]+S*a[c+E]+M*a[l+E]+x*a[d+E];return r}},_a=class extends Ai{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(s-t),d=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*d+a[l+f]*h;return r}},va=class extends Ai{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Qt=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ia(t,this.TimeBufferType),this.values=ia(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ia(e.times,Array),values:ia(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new va(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new _a(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new xa(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ws:t=this.InterpolantFactoryMethodDiscrete;break;case ca:t=this.InterpolantFactoryMethodLinear;break;case sa:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ws;case this.InterpolantFactoryMethodLinear:return ca;case this.InterpolantFactoryMethodSmooth:return sa}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Vd(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===sa,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let d=o*n,f=d-n,p=d+n;for(let g=0;g!==n;++g){let b=t[d+g];if(b!==t[f+g]||b!==t[p+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let d=o*n,f=a*n;for(let p=0;p!==n;++p)t[f+p]=t[d+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Qt.prototype.ValueTypeName="";Qt.prototype.TimeBufferType=Float32Array;Qt.prototype.ValueBufferType=Float32Array;Qt.prototype.DefaultInterpolation=ca;var ri=class extends Qt{constructor(e,t,n){super(e,t,n)}};ri.prototype.ValueTypeName="bool";ri.prototype.ValueBufferType=Array;ri.prototype.DefaultInterpolation=Ws;ri.prototype.InterpolantFactoryMethodLinear=void 0;ri.prototype.InterpolantFactoryMethodSmooth=void 0;var ya=class extends Qt{constructor(e,t,n,s){super(e,t,n,s)}};ya.prototype.ValueTypeName="color";var Ma=class extends Qt{constructor(e,t,n,s){super(e,t,n,s)}};Ma.prototype.ValueTypeName="number";var Sa=class extends Ai{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)Bn.slerpFlat(r,0,a,c-o,a,c,l);return r}},tr=class extends Qt{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Sa(this.times,this.values,this.getValueSize(),e)}};tr.prototype.ValueTypeName="quaternion";tr.prototype.InterpolantFactoryMethodSmooth=void 0;var ai=class extends Qt{constructor(e,t,n){super(e,t,n)}};ai.prototype.ValueTypeName="string";ai.prototype.ValueBufferType=Array;ai.prototype.DefaultInterpolation=Ws;ai.prototype.InterpolantFactoryMethodLinear=void 0;ai.prototype.InterpolantFactoryMethodSmooth=void 0;var wa=class extends Qt{constructor(e,t,n,s){super(e,t,n,s)}};wa.prototype.ValueTypeName="vector";var is={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},Ea=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,f=c.length;d<f;d+=2){let p=c[d],g=c[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Ch=new Ea,oi=class{constructor(e){this.manager=e!==void 0?e:Ch,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};oi.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ln={},H0=class extends Error{constructor(e,t){super(e),this.response=t}},Ta=class extends oi{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=is.get(`file:${e}`);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Ln[e]!==void 0){Ln[e].push({onLoad:t,onProgress:n,onError:s});return}Ln[e]=[],Ln[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Ln[e],d=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),p=f?parseInt(f):0,g=p!==0,b=0,m=new ReadableStream({start(u){S();function S(){d.read().then(({done:M,value:x})=>{if(M)u.close();else{b+=x.byteLength;let E=new ProgressEvent("progress",{lengthComputable:g,loaded:b,total:p});for(let R=0,C=h.length;R<C;R++){let A=h[R];A.onProgress&&A.onProgress(E)}u.enqueue(x),S()}},M=>{u.error(M)})}}});return new Response(m)}else throw new H0(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let d=/charset="?([^;"\s]*)"?/i.exec(o),f=d&&d[1]?d[1].toLowerCase():void 0,p=new TextDecoder(f);return c.arrayBuffer().then(g=>p.decode(g))}}}).then(c=>{is.add(`file:${e}`,c);let h=Ln[e];delete Ln[e];for(let d=0,f=h.length;d<f;d++){let p=h[d];p.onLoad&&p.onLoad(c)}}).catch(c=>{let h=Ln[e];if(h===void 0)throw this.manager.itemError(e),c;delete Ln[e];for(let d=0,f=h.length;d<f;d++){let p=h[d];p.onError&&p.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var ts=new WeakMap,Aa=class extends oi{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=is.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let d=ts.get(a);d===void 0&&(d=[],ts.set(a,d)),d.push({onLoad:t,onError:s})}return a}let o=as("img");function l(){h(),t&&t(this);let d=ts.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onLoad&&p.onLoad(this)}ts.delete(this),r.manager.itemEnd(e)}function c(d){h(),s&&s(d),is.remove(`image:${e}`);let f=ts.get(this)||[];for(let p=0;p<f.length;p++){let g=f[p];g.onError&&g.onError(d)}ts.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),is.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var nr=class extends oi{constructor(e){super(e)}load(e,t,n,s){let r=this,a=new ma,o=new Ta(this.manager);return o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(e,function(l){let c;try{c=r.parse(l)}catch(h){if(s!==void 0)s(h);else{console.error(h);return}}c.image!==void 0?a.image=c.image:c.data!==void 0&&(a.image.width=c.width,a.image.height=c.height,a.image.data=c.data),a.wrapS=c.wrapS!==void 0?c.wrapS:xn,a.wrapT=c.wrapT!==void 0?c.wrapT:xn,a.magFilter=c.magFilter!==void 0?c.magFilter:pt,a.minFilter=c.minFilter!==void 0?c.minFilter:pt,a.anisotropy=c.anisotropy!==void 0?c.anisotropy:1,c.colorSpace!==void 0&&(a.colorSpace=c.colorSpace),c.flipY!==void 0&&(a.flipY=c.flipY),c.format!==void 0&&(a.format=c.format),c.type!==void 0&&(a.type=c.type),c.mipmaps!==void 0&&(a.mipmaps=c.mipmaps,a.minFilter=fn),c.mipmapCount===1&&(a.minFilter=pt),c.generateMipmaps!==void 0&&(a.generateMipmaps=c.generateMipmaps),a.needsUpdate=!0,t&&t(a,c)},n,s),a}},ir=class extends oi{constructor(e){super(e)}load(e,t,n,s){let r=new Ut,a=new Aa(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Ra=class extends Nt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new He(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}};var U0=new $e,kl=new G,Bl=new G,V0=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new qe(512,512),this.mapType=kt,this.map=null,this.mapPass=null,this.matrix=new $e,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new fs,this._frameExtents=new qe(1,1),this._viewportCount=1,this._viewports=[new ut(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;kl.setFromMatrixPosition(e.matrixWorld),t.position.copy(kl),Bl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Bl),t.updateMatrixWorld(),U0.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(U0,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(U0)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Hn=class extends Zs{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},G0=class extends V0{constructor(){super(new Hn(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},sr=class extends Ra{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Nt.DEFAULT_UP),this.updateMatrix(),this.target=new Nt,this.shadow=new G0}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Ca=class extends Mt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var uc="\\[\\]\\.:\\/",Gd=new RegExp("["+uc+"]","g"),dc="[^"+uc+"]",Wd="[^"+uc.replace("\\.","")+"]",qd=/((?:WC+[\/:])*)/.source.replace("WC",dc),Xd=/(WCOD+)?/.source.replace("WCOD",Wd),Yd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",dc),jd=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",dc),Kd=new RegExp("^"+qd+Xd+Yd+jd+"$"),Jd=["material","materials","bones","map"],W0=class{constructor(e,t,n){let s=n||at.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},at=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Gd,"")}static parseTrackName(e){let t=Kd.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Jd.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};at.Composite=W0;at.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};at.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};at.prototype.GetterByBindingType=[at.prototype._getValue_direct,at.prototype._getValue_array,at.prototype._getValue_arrayElement,at.prototype._getValue_toArray];at.prototype.SetterByBindingTypeAndVersioning=[[at.prototype._setValue_direct,at.prototype._setValue_direct_setNeedsUpdate,at.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[at.prototype._setValue_array,at.prototype._setValue_array_setNeedsUpdate,at.prototype._setValue_array_setMatrixWorldNeedsUpdate],[at.prototype._setValue_arrayElement,at.prototype._setValue_arrayElement_setNeedsUpdate,at.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[at.prototype._setValue_fromArray,at.prototype._setValue_fromArray_setNeedsUpdate,at.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var n3=new Float32Array(1);function fc(i,e,t,n){let s=Zd(n);switch(t){case nc:return i*e;case sc:return i*e/s.components*s.byteLength;case Wa:return i*e/s.components*s.byteLength;case rc:return i*e*2/s.components*s.byteLength;case qa:return i*e*2/s.components*s.byteLength;case ic:return i*e*3/s.components*s.byteLength;case Xt:return i*e*4/s.components*s.byteLength;case Xa:return i*e*4/s.components*s.byteLength;case or:case cr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case lr:case hr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ja:case Ja:return Math.max(i,16)*Math.max(e,8)/4;case Ya:case Ka:return Math.max(i,8)*Math.max(e,8)/2;case Za:case Qa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case $a:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case eo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case to:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case no:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case io:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case so:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case ro:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case ao:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case oo:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case co:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case lo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ho:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case uo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case fo:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case po:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case mo:case go:case bo:return Math.ceil(i/4)*Math.ceil(e/4)*16;case xo:case _o:return Math.ceil(i/4)*Math.ceil(e/4)*8;case vo:case yo:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Zd(i){switch(i){case kt:case Q0:return{byteLength:1,components:1};case ms:case $0:case Bt:return{byteLength:2,components:1};case Va:case Ga:return{byteLength:2,components:4};case sn:case Ha:case qt:return{byteLength:4,components:1};case ec:case tc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function $h(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function $d(i){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,d=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),o.onUploadCallback();let p;if(c instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=i.SHORT;else if(c instanceof Uint32Array)p=i.UNSIGNED_INT;else if(c instanceof Int32Array)p=i.INT;else if(c instanceof Int8Array)p=i.BYTE;else if(c instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,l,c){let h=l.array,d=l.updateRanges;if(i.bindBuffer(c,o),d.length===0)i.bufferSubData(c,0,h);else{d.sort((p,g)=>p.start-g.start);let f=0;for(let p=1;p<d.length;p++){let g=d[f],b=d[p];b.start<=g.start+g.count+1?g.count=Math.max(g.count,b.start+b.count-g.start):(++f,d[f]=b)}d.length=f+1;for(let p=0,g=d.length;p<g;p++){let b=d[p];i.bufferSubData(c,b.start*h.BYTES_PER_ELEMENT,h,b.start,b.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var ef=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,tf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,nf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,sf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,rf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,af=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,of=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,cf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,lf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,hf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,uf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,df=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ff=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,pf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,mf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,gf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,bf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,xf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,_f=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,yf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Mf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Sf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,wf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Ef=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Tf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Af=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Rf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Cf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,If=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Pf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Df=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Lf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Ff=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Uf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Nf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Of=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,kf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Bf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,zf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Hf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Vf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Gf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Wf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,qf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Xf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Yf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,jf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Kf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Jf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Zf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Qf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,$f=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,ep=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,tp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,np=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ip=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,sp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ap=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,op=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,cp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,lp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,hp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,up=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,dp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,fp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,pp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,mp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,bp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,xp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,_p=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,vp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,yp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Mp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Sp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,wp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ep=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Tp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ap=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Rp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Cp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Ip=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Pp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Dp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Lp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Fp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Up=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Np=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Op=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,kp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Bp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,zp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Hp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Vp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Gp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Wp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,qp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Xp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Yp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,jp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Kp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Jp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Zp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Qp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,$p=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,e1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,t1=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,n1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,i1=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,s1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,r1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,a1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,o1=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,c1=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,l1=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,h1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,u1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,d1=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,f1=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,p1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,m1=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,g1=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,b1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,x1=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,_1=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,v1=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,y1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,M1=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,S1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,w1=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,E1=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,T1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,A1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,R1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,C1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,I1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,P1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,D1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,L1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Be={alphahash_fragment:ef,alphahash_pars_fragment:tf,alphamap_fragment:nf,alphamap_pars_fragment:sf,alphatest_fragment:rf,alphatest_pars_fragment:af,aomap_fragment:of,aomap_pars_fragment:cf,batching_pars_vertex:lf,batching_vertex:hf,begin_vertex:uf,beginnormal_vertex:df,bsdfs:ff,iridescence_fragment:pf,bumpmap_pars_fragment:mf,clipping_planes_fragment:gf,clipping_planes_pars_fragment:bf,clipping_planes_pars_vertex:xf,clipping_planes_vertex:_f,color_fragment:vf,color_pars_fragment:yf,color_pars_vertex:Mf,color_vertex:Sf,common:wf,cube_uv_reflection_fragment:Ef,defaultnormal_vertex:Tf,displacementmap_pars_vertex:Af,displacementmap_vertex:Rf,emissivemap_fragment:Cf,emissivemap_pars_fragment:If,colorspace_fragment:Pf,colorspace_pars_fragment:Df,envmap_fragment:Lf,envmap_common_pars_fragment:Ff,envmap_pars_fragment:Uf,envmap_pars_vertex:Nf,envmap_physical_pars_fragment:Yf,envmap_vertex:Of,fog_vertex:kf,fog_pars_vertex:Bf,fog_fragment:zf,fog_pars_fragment:Hf,gradientmap_pars_fragment:Vf,lightmap_pars_fragment:Gf,lights_lambert_fragment:Wf,lights_lambert_pars_fragment:qf,lights_pars_begin:Xf,lights_toon_fragment:jf,lights_toon_pars_fragment:Kf,lights_phong_fragment:Jf,lights_phong_pars_fragment:Zf,lights_physical_fragment:Qf,lights_physical_pars_fragment:$f,lights_fragment_begin:ep,lights_fragment_maps:tp,lights_fragment_end:np,logdepthbuf_fragment:ip,logdepthbuf_pars_fragment:sp,logdepthbuf_pars_vertex:rp,logdepthbuf_vertex:ap,map_fragment:op,map_pars_fragment:cp,map_particle_fragment:lp,map_particle_pars_fragment:hp,metalnessmap_fragment:up,metalnessmap_pars_fragment:dp,morphinstance_vertex:fp,morphcolor_vertex:pp,morphnormal_vertex:mp,morphtarget_pars_vertex:gp,morphtarget_vertex:bp,normal_fragment_begin:xp,normal_fragment_maps:_p,normal_pars_fragment:vp,normal_pars_vertex:yp,normal_vertex:Mp,normalmap_pars_fragment:Sp,clearcoat_normal_fragment_begin:wp,clearcoat_normal_fragment_maps:Ep,clearcoat_pars_fragment:Tp,iridescence_pars_fragment:Ap,opaque_fragment:Rp,packing:Cp,premultiplied_alpha_fragment:Ip,project_vertex:Pp,dithering_fragment:Dp,dithering_pars_fragment:Lp,roughnessmap_fragment:Fp,roughnessmap_pars_fragment:Up,shadowmap_pars_fragment:Np,shadowmap_pars_vertex:Op,shadowmap_vertex:kp,shadowmask_pars_fragment:Bp,skinbase_vertex:zp,skinning_pars_vertex:Hp,skinning_vertex:Vp,skinnormal_vertex:Gp,specularmap_fragment:Wp,specularmap_pars_fragment:qp,tonemapping_fragment:Xp,tonemapping_pars_fragment:Yp,transmission_fragment:jp,transmission_pars_fragment:Kp,uv_pars_fragment:Jp,uv_pars_vertex:Zp,uv_vertex:Qp,worldpos_vertex:$p,background_vert:e1,background_frag:t1,backgroundCube_vert:n1,backgroundCube_frag:i1,cube_vert:s1,cube_frag:r1,depth_vert:a1,depth_frag:o1,distanceRGBA_vert:c1,distanceRGBA_frag:l1,equirect_vert:h1,equirect_frag:u1,linedashed_vert:d1,linedashed_frag:f1,meshbasic_vert:p1,meshbasic_frag:m1,meshlambert_vert:g1,meshlambert_frag:b1,meshmatcap_vert:x1,meshmatcap_frag:_1,meshnormal_vert:v1,meshnormal_frag:y1,meshphong_vert:M1,meshphong_frag:S1,meshphysical_vert:w1,meshphysical_frag:E1,meshtoon_vert:T1,meshtoon_frag:A1,points_vert:R1,points_frag:C1,shadow_vert:I1,shadow_frag:P1,sprite_vert:D1,sprite_frag:L1},oe={common:{diffuse:{value:new He(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ue},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ue}},envmap:{envMap:{value:null},envMapRotation:{value:new Ue},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ue}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ue}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ue},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ue},normalScale:{value:new qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ue},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ue}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ue}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ue}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new He(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new He(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0},uvTransform:{value:new Ue}},sprite:{diffuse:{value:new He(16777215)},opacity:{value:1},center:{value:new qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ue},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0}}},Mn={basic:{uniforms:Pt([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.fog]),vertexShader:Be.meshbasic_vert,fragmentShader:Be.meshbasic_frag},lambert:{uniforms:Pt([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,oe.lights,{emissive:{value:new He(0)}}]),vertexShader:Be.meshlambert_vert,fragmentShader:Be.meshlambert_frag},phong:{uniforms:Pt([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,oe.lights,{emissive:{value:new He(0)},specular:{value:new He(1118481)},shininess:{value:30}}]),vertexShader:Be.meshphong_vert,fragmentShader:Be.meshphong_frag},standard:{uniforms:Pt([oe.common,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.roughnessmap,oe.metalnessmap,oe.fog,oe.lights,{emissive:{value:new He(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Be.meshphysical_vert,fragmentShader:Be.meshphysical_frag},toon:{uniforms:Pt([oe.common,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.gradientmap,oe.fog,oe.lights,{emissive:{value:new He(0)}}]),vertexShader:Be.meshtoon_vert,fragmentShader:Be.meshtoon_frag},matcap:{uniforms:Pt([oe.common,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,{matcap:{value:null}}]),vertexShader:Be.meshmatcap_vert,fragmentShader:Be.meshmatcap_frag},points:{uniforms:Pt([oe.points,oe.fog]),vertexShader:Be.points_vert,fragmentShader:Be.points_frag},dashed:{uniforms:Pt([oe.common,oe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Be.linedashed_vert,fragmentShader:Be.linedashed_frag},depth:{uniforms:Pt([oe.common,oe.displacementmap]),vertexShader:Be.depth_vert,fragmentShader:Be.depth_frag},normal:{uniforms:Pt([oe.common,oe.bumpmap,oe.normalmap,oe.displacementmap,{opacity:{value:1}}]),vertexShader:Be.meshnormal_vert,fragmentShader:Be.meshnormal_frag},sprite:{uniforms:Pt([oe.sprite,oe.fog]),vertexShader:Be.sprite_vert,fragmentShader:Be.sprite_frag},background:{uniforms:{uvTransform:{value:new Ue},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Be.background_vert,fragmentShader:Be.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ue}},vertexShader:Be.backgroundCube_vert,fragmentShader:Be.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Be.cube_vert,fragmentShader:Be.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Be.equirect_vert,fragmentShader:Be.equirect_frag},distanceRGBA:{uniforms:Pt([oe.common,oe.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Be.distanceRGBA_vert,fragmentShader:Be.distanceRGBA_frag},shadow:{uniforms:Pt([oe.lights,oe.fog,{color:{value:new He(0)},opacity:{value:1}}]),vertexShader:Be.shadow_vert,fragmentShader:Be.shadow_frag}};Mn.physical={uniforms:Pt([Mn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ue},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ue},clearcoatNormalScale:{value:new qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ue},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ue},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ue},sheen:{value:0},sheenColor:{value:new He(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ue},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ue},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ue},transmissionSamplerSize:{value:new qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ue},attenuationDistance:{value:0},attenuationColor:{value:new He(0)},specularColor:{value:new He(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ue},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ue},anisotropyVector:{value:new qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ue}}]),vertexShader:Be.meshphysical_vert,fragmentShader:Be.meshphysical_frag};var Mo={r:0,b:0,g:0},Pi=new dn,F1=new $e;function U1(i,e,t,n,s,r,a){let o=new He(0),l=r===!0?0:1,c,h,d=null,f=0,p=null;function g(M){let x=M.isScene===!0?M.background:null;return x&&x.isTexture&&(x=(M.backgroundBlurriness>0?t:e).get(x)),x}function b(M){let x=!1,E=g(M);E===null?u(o,l):E&&E.isColor&&(u(E,1),x=!0);let R=i.xr.getEnvironmentBlendMode();R==="additive"?n.buffers.color.setClear(0,0,0,1,a):R==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(M,x){let E=g(x);E&&(E.isCubeTexture||E.mapping===rr)?(h===void 0&&(h=new It(new us(1,1,1),new Zt({name:"BackgroundCubeMaterial",uniforms:Ii(Mn.backgroundCube.uniforms),vertexShader:Mn.backgroundCube.vertexShader,fragmentShader:Mn.backgroundCube.fragmentShader,side:Ot,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(R,C,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Pi.copy(x.backgroundRotation),Pi.x*=-1,Pi.y*=-1,Pi.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(Pi.y*=-1,Pi.z*=-1),h.material.uniforms.envMap.value=E,h.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(F1.makeRotationFromEuler(Pi)),h.material.toneMapped=Ke.getTransfer(E.colorSpace)!==tt,(d!==E||f!==E.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,d=E,f=E.version,p=i.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(c===void 0&&(c=new It(new Ti(2,2),new Zt({name:"BackgroundMaterial",uniforms:Ii(Mn.background.uniforms),vertexShader:Mn.background.vertexShader,fragmentShader:Mn.background.fragmentShader,side:Nn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=E,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=Ke.getTransfer(E.colorSpace)!==tt,E.matrixAutoUpdate===!0&&E.updateMatrix(),c.material.uniforms.uvTransform.value.copy(E.matrix),(d!==E||f!==E.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,d=E,f=E.version,p=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function u(M,x){M.getRGB(Mo,hc(i)),n.buffers.color.setClear(Mo.r,Mo.g,Mo.b,x,a)}function S(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(M,x=1){o.set(M),l=x,u(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,u(o,l)},render:b,addToRenderList:m,dispose:S}}function N1(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(v,I,T,F,L){let z=!1,B=d(F,T,I);r!==B&&(r=B,c(r.object)),z=p(v,F,T,L),z&&g(v,F,T,L),L!==null&&e.update(L,i.ELEMENT_ARRAY_BUFFER),(z||a)&&(a=!1,x(v,I,T,F),L!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(L).buffer))}function l(){return i.createVertexArray()}function c(v){return i.bindVertexArray(v)}function h(v){return i.deleteVertexArray(v)}function d(v,I,T){let F=T.wireframe===!0,L=n[v.id];L===void 0&&(L={},n[v.id]=L);let z=L[I.id];z===void 0&&(z={},L[I.id]=z);let B=z[F];return B===void 0&&(B=f(l()),z[F]=B),B}function f(v){let I=[],T=[],F=[];for(let L=0;L<t;L++)I[L]=0,T[L]=0,F[L]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:T,attributeDivisors:F,object:v,attributes:{},index:null}}function p(v,I,T,F){let L=r.attributes,z=I.attributes,B=0,U=T.getAttributes();for(let O in U)if(U[O].location>=0){let Z=L[O],ce=z[O];if(ce===void 0&&(O==="instanceMatrix"&&v.instanceMatrix&&(ce=v.instanceMatrix),O==="instanceColor"&&v.instanceColor&&(ce=v.instanceColor)),Z===void 0||Z.attribute!==ce||ce&&Z.data!==ce.data)return!0;B++}return r.attributesNum!==B||r.index!==F}function g(v,I,T,F){let L={},z=I.attributes,B=0,U=T.getAttributes();for(let O in U)if(U[O].location>=0){let Z=z[O];Z===void 0&&(O==="instanceMatrix"&&v.instanceMatrix&&(Z=v.instanceMatrix),O==="instanceColor"&&v.instanceColor&&(Z=v.instanceColor));let ce={};ce.attribute=Z,Z&&Z.data&&(ce.data=Z.data),L[O]=ce,B++}r.attributes=L,r.attributesNum=B,r.index=F}function b(){let v=r.newAttributes;for(let I=0,T=v.length;I<T;I++)v[I]=0}function m(v){u(v,0)}function u(v,I){let T=r.newAttributes,F=r.enabledAttributes,L=r.attributeDivisors;T[v]=1,F[v]===0&&(i.enableVertexAttribArray(v),F[v]=1),L[v]!==I&&(i.vertexAttribDivisor(v,I),L[v]=I)}function S(){let v=r.newAttributes,I=r.enabledAttributes;for(let T=0,F=I.length;T<F;T++)I[T]!==v[T]&&(i.disableVertexAttribArray(T),I[T]=0)}function M(v,I,T,F,L,z,B){B===!0?i.vertexAttribIPointer(v,I,T,L,z):i.vertexAttribPointer(v,I,T,F,L,z)}function x(v,I,T,F){b();let L=F.attributes,z=T.getAttributes(),B=I.defaultAttributeValues;for(let U in z){let O=z[U];if(O.location>=0){let K=L[U];if(K===void 0&&(U==="instanceMatrix"&&v.instanceMatrix&&(K=v.instanceMatrix),U==="instanceColor"&&v.instanceColor&&(K=v.instanceColor)),K!==void 0){let Z=K.normalized,ce=K.itemSize,ye=e.get(K);if(ye===void 0)continue;let ge=ye.buffer,ze=ye.type,Ve=ye.bytesPerElement,j=ze===i.INT||ze===i.UNSIGNED_INT||K.gpuType===Ha;if(K.isInterleavedBufferAttribute){let Q=K.data,pe=Q.stride,De=K.offset;if(Q.isInstancedInterleavedBuffer){for(let Ee=0;Ee<O.locationSize;Ee++)u(O.location+Ee,Q.meshPerAttribute);v.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let Ee=0;Ee<O.locationSize;Ee++)m(O.location+Ee);i.bindBuffer(i.ARRAY_BUFFER,ge);for(let Ee=0;Ee<O.locationSize;Ee++)M(O.location+Ee,ce/O.locationSize,ze,Z,pe*Ve,(De+ce/O.locationSize*Ee)*Ve,j)}else{if(K.isInstancedBufferAttribute){for(let Q=0;Q<O.locationSize;Q++)u(O.location+Q,K.meshPerAttribute);v.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let Q=0;Q<O.locationSize;Q++)m(O.location+Q);i.bindBuffer(i.ARRAY_BUFFER,ge);for(let Q=0;Q<O.locationSize;Q++)M(O.location+Q,ce/O.locationSize,ze,Z,ce*Ve,ce/O.locationSize*Q*Ve,j)}}else if(B!==void 0){let Z=B[U];if(Z!==void 0)switch(Z.length){case 2:i.vertexAttrib2fv(O.location,Z);break;case 3:i.vertexAttrib3fv(O.location,Z);break;case 4:i.vertexAttrib4fv(O.location,Z);break;default:i.vertexAttrib1fv(O.location,Z)}}}}S()}function E(){A();for(let v in n){let I=n[v];for(let T in I){let F=I[T];for(let L in F)h(F[L].object),delete F[L];delete I[T]}delete n[v]}}function R(v){if(n[v.id]===void 0)return;let I=n[v.id];for(let T in I){let F=I[T];for(let L in F)h(F[L].object),delete F[L];delete I[T]}delete n[v.id]}function C(v){for(let I in n){let T=n[I];if(T[v.id]===void 0)continue;let F=T[v.id];for(let L in F)h(F[L].object),delete F[L];delete T[v.id]}}function A(){_(),a=!0,r!==s&&(r=s,c(r.object))}function _(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:A,resetDefaultState:_,dispose:E,releaseStatesOfGeometry:R,releaseStatesOfProgram:C,initAttributes:b,enableAttribute:m,disableUnusedAttributes:S}}function O1(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function a(c,h,d){d!==0&&(i.drawArraysInstanced(n,c,h,d),t.update(h,n,d))}function o(c,h,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let p=0;for(let g=0;g<d;g++)p+=h[g];t.update(p,n,1)}function l(c,h,d,f){if(d===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)a(c[g],h[g],f[g]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,d);let g=0;for(let b=0;b<d;b++)g+=h[b]*f[b];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function k1(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let C=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(C){return!(C!==Xt&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){let A=C===Bt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(C!==kt&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==qt&&!A)}function l(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),u=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=g>0,R=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:b,maxCubemapSize:m,maxAttributes:u,maxVertexUniforms:S,maxVaryings:M,maxFragmentUniforms:x,vertexTextures:E,maxSamples:R}}function B1(i){let e=this,t=null,n=0,s=!1,r=!1,a=new bn,o=new Ue,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){let p=d.length!==0||f||n!==0||s;return s=f,n=d.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){t=h(d,f,0)},this.setState=function(d,f,p){let g=d.clippingPlanes,b=d.clipIntersection,m=d.clipShadows,u=i.get(d);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let S=r?0:n,M=S*4,x=u.clippingState||null;l.value=x,x=h(g,f,M,p);for(let E=0;E!==M;++E)x[E]=t[E];u.clippingState=x,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,f,p,g){let b=d!==null?d.length:0,m=null;if(b!==0){if(m=l.value,g!==!0||m===null){let u=p+b*4,S=f.matrixWorldInverse;o.getNormalMatrix(S),(m===null||m.length<u)&&(m=new Float32Array(u));for(let M=0,x=p;M!==b;++M,x+=4)a.copy(d[M]).applyMatrix4(S,o),a.normal.toArray(m,x),m[x+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=b,e.numIntersection=0,m}}function z1(i){let e=new WeakMap;function t(a,o){return o===ps?a.mapping=Ri:o===Ba&&(a.mapping=Ci),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===ps||o===Ba)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new pa(l.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var _s=4,Ih=[.125,.215,.35,.446,.526,.582],Fi=20,pc=new Hn,Ph=new He,mc=null,gc=0,bc=0,xc=!1,Li=(1+Math.sqrt(5))/2,xs=1/Li,Dh=[new G(-Li,xs,0),new G(Li,xs,0),new G(-xs,0,Li),new G(xs,0,Li),new G(0,Li,-xs),new G(0,Li,xs),new G(-1,1,-1),new G(1,1,-1),new G(-1,1,1),new G(1,1,1)],H1=new G,Eo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=H1}=r;mc=this._renderer.getRenderTarget(),gc=this._renderer.getActiveCubeFace(),bc=this._renderer.getActiveMipmapLevel(),xc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Uh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Fh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(mc,gc,bc),this._renderer.xr.enabled=xc,e.scissorTest=!1,So(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ri||e.mapping===Ci?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),mc=this._renderer.getRenderTarget(),gc=this._renderer.getActiveCubeFace(),bc=this._renderer.getActiveMipmapLevel(),xc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:pt,minFilter:pt,generateMipmaps:!1,type:Bt,format:Xt,colorSpace:On,depthBuffer:!1},s=Lh(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Lh(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=V1(r)),this._blurMaterial=G1(r,e,t)}return s}_compileMaterial(e){let t=new It(this._lodPlanes[0],e);this._renderer.compile(t,pc)}_sceneToCubeUV(e,t,n,s,r){let l=new Mt(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],d=this._renderer,f=d.autoClear,p=d.toneMapping;d.getClearColor(Ph),d.toneMapping=Gn,d.autoClear=!1,d.state.buffers.depth.getReversed()&&(d.setRenderTarget(s),d.clearDepth(),d.setRenderTarget(null));let b=new ii({name:"PMREM.Background",side:Ot,depthWrite:!1,depthTest:!1}),m=new It(new us,b),u=!1,S=e.background;S?S.isColor&&(b.color.copy(S),e.background=null,u=!0):(b.color.copy(Ph),u=!0);for(let M=0;M<6;M++){let x=M%3;x===0?(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[M],r.y,r.z)):x===1?(l.up.set(0,0,c[M]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[M],r.z)):(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[M]));let E=this._cubeSize;So(s,x*E,M>2?E:0,E,E),d.setRenderTarget(s),u&&d.render(m,l),d.render(e,l)}m.geometry.dispose(),m.material.dispose(),d.toneMapping=p,d.autoClear=f,e.background=S}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Ri||e.mapping===Ci;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Uh()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Fh());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new It(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;So(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,pc)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Dh[(s-r-1)%Dh.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,d=new It(this._lodPlanes[s],c),f=c.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Fi-1),b=r/g,m=isFinite(r)?1+Math.floor(h*b):Fi;m>Fi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Fi}`);let u=[],S=0;for(let C=0;C<Fi;++C){let A=C/b,_=Math.exp(-A*A/2);u.push(_),C===0?S+=_:C<m&&(S+=2*_)}for(let C=0;C<u.length;C++)u[C]=u[C]/S;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=u,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:M}=this;f.dTheta.value=g,f.mipInt.value=M-n;let x=this._sizeLods[s],E=3*x*(s>M-_s?s-M+_s:0),R=4*(this._cubeSize-x);So(t,E,R,3*x,2*x),l.setRenderTarget(t),l.render(d,pc)}};function V1(i){let e=[],t=[],n=[],s=i,r=i-_s+1+Ih.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let l=1/o;a>i-_s?l=Ih[a-i+_s-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,d=1+c,f=[h,h,d,h,d,d,h,h,d,d,h,d],p=6,g=6,b=3,m=2,u=1,S=new Float32Array(b*g*p),M=new Float32Array(m*g*p),x=new Float32Array(u*g*p);for(let R=0;R<p;R++){let C=R%3*2/3-1,A=R>2?0:-1,_=[C,A,0,C+2/3,A,0,C+2/3,A+1,0,C,A,0,C+2/3,A+1,0,C,A+1,0];S.set(_,b*g*R),M.set(f,m*g*R);let v=[R,R,R,R,R,R];x.set(v,u*g*R)}let E=new vn;E.setAttribute("position",new mt(S,b)),E.setAttribute("uv",new mt(M,m)),E.setAttribute("faceIndex",new mt(x,u)),e.push(E),s>_s&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Lh(i,e,t){let n=new St(i,e,t);return n.texture.mapping=rr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function So(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function G1(i,e,t){let n=new Float32Array(Fi),s=new G(0,1,0);return new Zt({name:"SphericalGaussianBlur",defines:{n:Fi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Rc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Vn,depthTest:!1,depthWrite:!1})}function Fh(){return new Zt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Rc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Vn,depthTest:!1,depthWrite:!1})}function Uh(){return new Zt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Rc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Vn,depthTest:!1,depthWrite:!1})}function Rc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function W1(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===ps||l===Ba,h=l===Ri||l===Ci;if(c||h){let d=e.get(o),f=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new Eo(i)),d=c?t.fromEquirectangular(o,d):t.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),d.texture;if(d!==void 0)return d.texture;{let p=o.image;return c&&p&&p.height>0||h&&p&&s(p)?(t===null&&(t=new Eo(i)),d=c?t.fromEquirectangular(o):t.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),o.addEventListener("dispose",r),d.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function q1(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&os("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function X1(i,e,t,n){let s={},r=new WeakMap;function a(d){let f=d.target;f.index!==null&&e.remove(f.index);for(let g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",a),delete s[f.id];let p=r.get(f);p&&(e.remove(p),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(d,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function l(d){let f=d.attributes;for(let p in f)e.update(f[p],i.ARRAY_BUFFER)}function c(d){let f=[],p=d.index,g=d.attributes.position,b=0;if(p!==null){let S=p.array;b=p.version;for(let M=0,x=S.length;M<x;M+=3){let E=S[M+0],R=S[M+1],C=S[M+2];f.push(E,R,R,C,C,E)}}else if(g!==void 0){let S=g.array;b=g.version;for(let M=0,x=S.length/3-1;M<x;M+=3){let E=M+0,R=M+1,C=M+2;f.push(E,R,R,C,C,E)}}else return;let m=new(lc(f)?Js:Ks)(f,1);m.version=b;let u=r.get(d);u&&e.remove(u),r.set(d,m)}function h(d){let f=r.get(d);if(f){let p=d.index;p!==null&&f.version<p.version&&c(d)}else c(d);return r.get(d)}return{get:o,update:l,getWireframeAttribute:h}}function Y1(i,e,t){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,p){i.drawElements(n,p,r,f*a),t.update(p,n,1)}function c(f,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,f*a,g),t.update(p,n,g))}function h(f,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,f,0,g);let m=0;for(let u=0;u<g;u++)m+=p[u];t.update(m,n,1)}function d(f,p,g,b){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let u=0;u<f.length;u++)c(f[u]/a,p[u],b[u]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,f,0,b,0,g);let u=0;for(let S=0;S<g;S++)u+=p[S]*b[S];t.update(u,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function j1(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function K1(i,e,t){let n=new WeakMap,s=new ut;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==d){let _=function(){C.dispose(),n.delete(o),o.removeEventListener("dispose",_)};f!==void 0&&f.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,b=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],S=o.morphAttributes.color||[],M=0;p===!0&&(M=1),g===!0&&(M=2),b===!0&&(M=3);let x=o.attributes.position.count*M,E=1;x>e.maxTextureSize&&(E=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let R=new Float32Array(x*E*4*d),C=new Ys(R,x,E,d);C.type=qt,C.needsUpdate=!0;let A=M*4;for(let v=0;v<d;v++){let I=m[v],T=u[v],F=S[v],L=x*E*4*v;for(let z=0;z<I.count;z++){let B=z*A;p===!0&&(s.fromBufferAttribute(I,z),R[L+B+0]=s.x,R[L+B+1]=s.y,R[L+B+2]=s.z,R[L+B+3]=0),g===!0&&(s.fromBufferAttribute(T,z),R[L+B+4]=s.x,R[L+B+5]=s.y,R[L+B+6]=s.z,R[L+B+7]=0),b===!0&&(s.fromBufferAttribute(F,z),R[L+B+8]=s.x,R[L+B+9]=s.y,R[L+B+10]=s.z,R[L+B+11]=F.itemSize===4?s.w:1)}}f={count:d,texture:C,size:new qe(x,E)},n.set(o,f),o.addEventListener("dispose",_)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let p=0;for(let b=0;b<c.length;b++)p+=c[b];let g=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function J1(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,d=e.get(l,h);if(s.get(d)!==c&&(e.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return d}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var eu=new Ut,Nh=new zn(1,1),tu=new Ys,nu=new ls,iu=new Qs,Oh=[],kh=[],Bh=new Float32Array(16),zh=new Float32Array(9),Hh=new Float32Array(4);function ys(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Oh[s];if(r===void 0&&(r=new Float32Array(s),Oh[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function xt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function _t(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Ao(i,e){let t=kh[e];t===void 0&&(t=new Int32Array(e),kh[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Z1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Q1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xt(t,e))return;i.uniform2fv(this.addr,e),_t(t,e)}}function $1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(xt(t,e))return;i.uniform3fv(this.addr,e),_t(t,e)}}function em(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xt(t,e))return;i.uniform4fv(this.addr,e),_t(t,e)}}function tm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(xt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),_t(t,e)}else{if(xt(t,n))return;Hh.set(n),i.uniformMatrix2fv(this.addr,!1,Hh),_t(t,n)}}function nm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(xt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),_t(t,e)}else{if(xt(t,n))return;zh.set(n),i.uniformMatrix3fv(this.addr,!1,zh),_t(t,n)}}function im(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(xt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),_t(t,e)}else{if(xt(t,n))return;Bh.set(n),i.uniformMatrix4fv(this.addr,!1,Bh),_t(t,n)}}function sm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function rm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xt(t,e))return;i.uniform2iv(this.addr,e),_t(t,e)}}function am(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(xt(t,e))return;i.uniform3iv(this.addr,e),_t(t,e)}}function om(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xt(t,e))return;i.uniform4iv(this.addr,e),_t(t,e)}}function cm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function lm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xt(t,e))return;i.uniform2uiv(this.addr,e),_t(t,e)}}function hm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(xt(t,e))return;i.uniform3uiv(this.addr,e),_t(t,e)}}function um(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xt(t,e))return;i.uniform4uiv(this.addr,e),_t(t,e)}}function dm(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Nh.compareFunction=oc,r=Nh):r=eu,t.setTexture2D(e||r,s)}function fm(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||nu,s)}function pm(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||iu,s)}function mm(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||tu,s)}function gm(i){switch(i){case 5126:return Z1;case 35664:return Q1;case 35665:return $1;case 35666:return em;case 35674:return tm;case 35675:return nm;case 35676:return im;case 5124:case 35670:return sm;case 35667:case 35671:return rm;case 35668:case 35672:return am;case 35669:case 35673:return om;case 5125:return cm;case 36294:return lm;case 36295:return hm;case 36296:return um;case 35678:case 36198:case 36298:case 36306:case 35682:return dm;case 35679:case 36299:case 36307:return fm;case 35680:case 36300:case 36308:case 36293:return pm;case 36289:case 36303:case 36311:case 36292:return mm}}function bm(i,e){i.uniform1fv(this.addr,e)}function xm(i,e){let t=ys(e,this.size,2);i.uniform2fv(this.addr,t)}function _m(i,e){let t=ys(e,this.size,3);i.uniform3fv(this.addr,t)}function vm(i,e){let t=ys(e,this.size,4);i.uniform4fv(this.addr,t)}function ym(i,e){let t=ys(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Mm(i,e){let t=ys(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Sm(i,e){let t=ys(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function wm(i,e){i.uniform1iv(this.addr,e)}function Em(i,e){i.uniform2iv(this.addr,e)}function Tm(i,e){i.uniform3iv(this.addr,e)}function Am(i,e){i.uniform4iv(this.addr,e)}function Rm(i,e){i.uniform1uiv(this.addr,e)}function Cm(i,e){i.uniform2uiv(this.addr,e)}function Im(i,e){i.uniform3uiv(this.addr,e)}function Pm(i,e){i.uniform4uiv(this.addr,e)}function Dm(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);xt(n,r)||(i.uniform1iv(this.addr,r),_t(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||eu,r[a])}function Lm(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);xt(n,r)||(i.uniform1iv(this.addr,r),_t(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||nu,r[a])}function Fm(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);xt(n,r)||(i.uniform1iv(this.addr,r),_t(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||iu,r[a])}function Um(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);xt(n,r)||(i.uniform1iv(this.addr,r),_t(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||tu,r[a])}function Nm(i){switch(i){case 5126:return bm;case 35664:return xm;case 35665:return _m;case 35666:return vm;case 35674:return ym;case 35675:return Mm;case 35676:return Sm;case 5124:case 35670:return wm;case 35667:case 35671:return Em;case 35668:case 35672:return Tm;case 35669:case 35673:return Am;case 5125:return Rm;case 36294:return Cm;case 36295:return Im;case 36296:return Pm;case 35678:case 36198:case 36298:case 36306:case 35682:return Dm;case 35679:case 36299:case 36307:return Lm;case 35680:case 36300:case 36308:case 36293:return Fm;case 36289:case 36303:case 36311:case 36292:return Um}}var vc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=gm(t.type)}},yc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Nm(t.type)}},Mc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},_c=/(\w+)(\])?(\[|\.)?/g;function Vh(i,e){i.seq.push(e),i.map[e.id]=e}function Om(i,e,t){let n=i.name,s=n.length;for(_c.lastIndex=0;;){let r=_c.exec(n),a=_c.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Vh(t,c===void 0?new vc(o,i,e):new yc(o,i,e));break}else{let d=t.map[o];d===void 0&&(d=new Mc(o),Vh(t,d)),t=d}}}var vs=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Om(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Gh(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var km=37297,Bm=0;function zm(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Wh=new Ue;function Hm(i){Ke._getMatrix(Wh,Ke.workingColorSpace,i);let e=`mat3( ${Wh.elements.map(t=>t.toFixed(4))} )`;switch(Ke.getTransfer(i)){case qs:return[e,"LinearTransferOETF"];case tt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function qh(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+zm(i.getShaderSource(e),o)}else return r}function Vm(i,e){let t=Hm(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Gm(i,e){let t;switch(e){case ch:t="Linear";break;case lh:t="Reinhard";break;case hh:t="Cineon";break;case uh:t="ACESFilmic";break;case ka:t="AgX";break;case fh:t="Neutral";break;case dh:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var wo=new G;function Wm(){Ke.getLuminanceCoefficients(wo);let i=wo.x.toFixed(4),e=wo.y.toFixed(4),t=wo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function qm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(dr).join(`
`)}function Xm(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Ym(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function dr(i){return i!==""}function Xh(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Yh(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var jm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Sc(i){return i.replace(jm,Jm)}var Km=new Map;function Jm(i,e){let t=Be[e];if(t===void 0){let n=Km.get(e);if(n!==void 0)t=Be[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Sc(t)}var Zm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function jh(i){return i.replace(Zm,Qm)}function Qm(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Kh(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function $m(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===X0?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Ia?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===yn&&(e="SHADOWMAP_TYPE_VSM"),e}function eg(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ri:case Ci:e="ENVMAP_TYPE_CUBE";break;case rr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function tg(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Ci&&(e="ENVMAP_MODE_REFRACTION"),e}function ng(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case J0:e="ENVMAP_BLENDING_MULTIPLY";break;case ah:e="ENVMAP_BLENDING_MIX";break;case oh:e="ENVMAP_BLENDING_ADD";break}return e}function ig(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function sg(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=$m(t),c=eg(t),h=tg(t),d=ng(t),f=ig(t),p=qm(t),g=Xm(r),b=s.createProgram(),m,u,S=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(dr).join(`
`),m.length>0&&(m+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(dr).join(`
`),u.length>0&&(u+=`
`)):(m=[Kh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(dr).join(`
`),u=[Kh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Gn?"#define TONE_MAPPING":"",t.toneMapping!==Gn?Be.tonemapping_pars_fragment:"",t.toneMapping!==Gn?Gm("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Be.colorspace_pars_fragment,Vm("linearToOutputTexel",t.outputColorSpace),Wm(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(dr).join(`
`)),a=Sc(a),a=Xh(a,t),a=Yh(a,t),o=Sc(o),o=Xh(o,t),o=Yh(o,t),a=jh(a),o=jh(o),t.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,u=["#define varying in",t.glslVersion===cc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===cc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let M=S+m+a,x=S+u+o,E=Gh(s,s.VERTEX_SHADER,M),R=Gh(s,s.FRAGMENT_SHADER,x);s.attachShader(b,E),s.attachShader(b,R),t.index0AttributeName!==void 0?s.bindAttribLocation(b,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(b,0,"position"),s.linkProgram(b);function C(I){if(i.debug.checkShaderErrors){let T=s.getProgramInfoLog(b)||"",F=s.getShaderInfoLog(E)||"",L=s.getShaderInfoLog(R)||"",z=T.trim(),B=F.trim(),U=L.trim(),O=!0,K=!0;if(s.getProgramParameter(b,s.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,b,E,R);else{let Z=qh(s,E,"vertex"),ce=qh(s,R,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(b,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+z+`
`+Z+`
`+ce)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(B===""||U==="")&&(K=!1);K&&(I.diagnostics={runnable:O,programLog:z,vertexShader:{log:B,prefix:m},fragmentShader:{log:U,prefix:u}})}s.deleteShader(E),s.deleteShader(R),A=new vs(s,b),_=Ym(s,b)}let A;this.getUniforms=function(){return A===void 0&&C(this),A};let _;this.getAttributes=function(){return _===void 0&&C(this),_};let v=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return v===!1&&(v=s.getProgramParameter(b,km)),v},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(b),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Bm++,this.cacheKey=e,this.usedTimes=1,this.program=b,this.vertexShader=E,this.fragmentShader=R,this}var rg=0,wc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Ec(e),t.set(e,n)),n}},Ec=class{constructor(e){this.id=rg++,this.code=e,this.usedTimes=0}};function ag(i,e,t,n,s,r,a){let o=new js,l=new wc,c=new Set,h=[],d=s.logarithmicDepthBuffer,f=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function b(_){return c.add(_),_===0?"uv":`uv${_}`}function m(_,v,I,T,F){let L=T.fog,z=F.geometry,B=_.isMeshStandardMaterial?T.environment:null,U=(_.isMeshStandardMaterial?t:e).get(_.envMap||B),O=U&&U.mapping===rr?U.image.height:null,K=g[_.type];_.precision!==null&&(p=s.getMaxPrecision(_.precision),p!==_.precision&&console.warn("THREE.WebGLProgram.getParameters:",_.precision,"not supported, using",p,"instead."));let Z=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,ce=Z!==void 0?Z.length:0,ye=0;z.morphAttributes.position!==void 0&&(ye=1),z.morphAttributes.normal!==void 0&&(ye=2),z.morphAttributes.color!==void 0&&(ye=3);let ge,ze,Ve,j;if(K){let Qe=Mn[K];ge=Qe.vertexShader,ze=Qe.fragmentShader}else ge=_.vertexShader,ze=_.fragmentShader,l.update(_),Ve=l.getVertexShaderID(_),j=l.getFragmentShaderID(_);let Q=i.getRenderTarget(),pe=i.state.buffers.depth.getReversed(),De=F.isInstancedMesh===!0,Ee=F.isBatchedMesh===!0,Ye=!!_.map,Tt=!!_.matcap,D=!!U,ot=!!_.aoMap,Fe=!!_.lightMap,Ie=!!_.bumpMap,xe=!!_.normalMap,ct=!!_.displacementMap,_e=!!_.emissiveMap,ke=!!_.metalnessMap,vt=!!_.roughnessMap,ft=_.anisotropy>0,P=_.clearcoat>0,y=_.dispersion>0,V=_.iridescence>0,Y=_.sheen>0,$=_.transmission>0,X=ft&&!!_.anisotropyMap,we=P&&!!_.clearcoatMap,re=P&&!!_.clearcoatNormalMap,ve=P&&!!_.clearcoatRoughnessMap,Me=V&&!!_.iridescenceMap,ne=V&&!!_.iridescenceThicknessMap,ue=Y&&!!_.sheenColorMap,Ce=Y&&!!_.sheenRoughnessMap,Se=!!_.specularMap,le=!!_.specularColorMap,Oe=!!_.specularIntensityMap,N=$&&!!_.transmissionMap,ie=$&&!!_.thicknessMap,ae=!!_.gradientMap,fe=!!_.alphaMap,ee=_.alphaTest>0,J=!!_.alphaHash,be=!!_.extensions,Le=Gn;_.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(Le=i.toneMapping);let st={shaderID:K,shaderType:_.type,shaderName:_.name,vertexShader:ge,fragmentShader:ze,defines:_.defines,customVertexShaderID:Ve,customFragmentShaderID:j,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:p,batching:Ee,batchingColor:Ee&&F._colorsTexture!==null,instancing:De,instancingColor:De&&F.instanceColor!==null,instancingMorph:De&&F.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:Q===null?i.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:On,alphaToCoverage:!!_.alphaToCoverage,map:Ye,matcap:Tt,envMap:D,envMapMode:D&&U.mapping,envMapCubeUVHeight:O,aoMap:ot,lightMap:Fe,bumpMap:Ie,normalMap:xe,displacementMap:f&&ct,emissiveMap:_e,normalMapObjectSpace:xe&&_.normalMapType===bh,normalMapTangentSpace:xe&&_.normalMapType===ac,metalnessMap:ke,roughnessMap:vt,anisotropy:ft,anisotropyMap:X,clearcoat:P,clearcoatMap:we,clearcoatNormalMap:re,clearcoatRoughnessMap:ve,dispersion:y,iridescence:V,iridescenceMap:Me,iridescenceThicknessMap:ne,sheen:Y,sheenColorMap:ue,sheenRoughnessMap:Ce,specularMap:Se,specularColorMap:le,specularIntensityMap:Oe,transmission:$,transmissionMap:N,thicknessMap:ie,gradientMap:ae,opaque:_.transparent===!1&&_.blending===Si&&_.alphaToCoverage===!1,alphaMap:fe,alphaTest:ee,alphaHash:J,combine:_.combine,mapUv:Ye&&b(_.map.channel),aoMapUv:ot&&b(_.aoMap.channel),lightMapUv:Fe&&b(_.lightMap.channel),bumpMapUv:Ie&&b(_.bumpMap.channel),normalMapUv:xe&&b(_.normalMap.channel),displacementMapUv:ct&&b(_.displacementMap.channel),emissiveMapUv:_e&&b(_.emissiveMap.channel),metalnessMapUv:ke&&b(_.metalnessMap.channel),roughnessMapUv:vt&&b(_.roughnessMap.channel),anisotropyMapUv:X&&b(_.anisotropyMap.channel),clearcoatMapUv:we&&b(_.clearcoatMap.channel),clearcoatNormalMapUv:re&&b(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ve&&b(_.clearcoatRoughnessMap.channel),iridescenceMapUv:Me&&b(_.iridescenceMap.channel),iridescenceThicknessMapUv:ne&&b(_.iridescenceThicknessMap.channel),sheenColorMapUv:ue&&b(_.sheenColorMap.channel),sheenRoughnessMapUv:Ce&&b(_.sheenRoughnessMap.channel),specularMapUv:Se&&b(_.specularMap.channel),specularColorMapUv:le&&b(_.specularColorMap.channel),specularIntensityMapUv:Oe&&b(_.specularIntensityMap.channel),transmissionMapUv:N&&b(_.transmissionMap.channel),thicknessMapUv:ie&&b(_.thicknessMap.channel),alphaMapUv:fe&&b(_.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(xe||ft),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!z.attributes.uv&&(Ye||fe),fog:!!L,useFog:_.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:_.flatShading===!0&&_.wireframe===!1,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:pe,skinning:F.isSkinnedMesh===!0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:ce,morphTextureStride:ye,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:Le,decodeVideoTexture:Ye&&_.map.isVideoTexture===!0&&Ke.getTransfer(_.map.colorSpace)===tt,decodeVideoTextureEmissive:_e&&_.emissiveMap.isVideoTexture===!0&&Ke.getTransfer(_.emissiveMap.colorSpace)===tt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Wt,flipSided:_.side===Ot,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:be&&_.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(be&&_.extensions.multiDraw===!0||Ee)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return st.vertexUv1s=c.has(1),st.vertexUv2s=c.has(2),st.vertexUv3s=c.has(3),c.clear(),st}function u(_){let v=[];if(_.shaderID?v.push(_.shaderID):(v.push(_.customVertexShaderID),v.push(_.customFragmentShaderID)),_.defines!==void 0)for(let I in _.defines)v.push(I),v.push(_.defines[I]);return _.isRawShaderMaterial===!1&&(S(v,_),M(v,_),v.push(i.outputColorSpace)),v.push(_.customProgramCacheKey),v.join()}function S(_,v){_.push(v.precision),_.push(v.outputColorSpace),_.push(v.envMapMode),_.push(v.envMapCubeUVHeight),_.push(v.mapUv),_.push(v.alphaMapUv),_.push(v.lightMapUv),_.push(v.aoMapUv),_.push(v.bumpMapUv),_.push(v.normalMapUv),_.push(v.displacementMapUv),_.push(v.emissiveMapUv),_.push(v.metalnessMapUv),_.push(v.roughnessMapUv),_.push(v.anisotropyMapUv),_.push(v.clearcoatMapUv),_.push(v.clearcoatNormalMapUv),_.push(v.clearcoatRoughnessMapUv),_.push(v.iridescenceMapUv),_.push(v.iridescenceThicknessMapUv),_.push(v.sheenColorMapUv),_.push(v.sheenRoughnessMapUv),_.push(v.specularMapUv),_.push(v.specularColorMapUv),_.push(v.specularIntensityMapUv),_.push(v.transmissionMapUv),_.push(v.thicknessMapUv),_.push(v.combine),_.push(v.fogExp2),_.push(v.sizeAttenuation),_.push(v.morphTargetsCount),_.push(v.morphAttributeCount),_.push(v.numDirLights),_.push(v.numPointLights),_.push(v.numSpotLights),_.push(v.numSpotLightMaps),_.push(v.numHemiLights),_.push(v.numRectAreaLights),_.push(v.numDirLightShadows),_.push(v.numPointLightShadows),_.push(v.numSpotLightShadows),_.push(v.numSpotLightShadowsWithMaps),_.push(v.numLightProbes),_.push(v.shadowMapType),_.push(v.toneMapping),_.push(v.numClippingPlanes),_.push(v.numClipIntersection),_.push(v.depthPacking)}function M(_,v){o.disableAll(),v.supportsVertexTextures&&o.enable(0),v.instancing&&o.enable(1),v.instancingColor&&o.enable(2),v.instancingMorph&&o.enable(3),v.matcap&&o.enable(4),v.envMap&&o.enable(5),v.normalMapObjectSpace&&o.enable(6),v.normalMapTangentSpace&&o.enable(7),v.clearcoat&&o.enable(8),v.iridescence&&o.enable(9),v.alphaTest&&o.enable(10),v.vertexColors&&o.enable(11),v.vertexAlphas&&o.enable(12),v.vertexUv1s&&o.enable(13),v.vertexUv2s&&o.enable(14),v.vertexUv3s&&o.enable(15),v.vertexTangents&&o.enable(16),v.anisotropy&&o.enable(17),v.alphaHash&&o.enable(18),v.batching&&o.enable(19),v.dispersion&&o.enable(20),v.batchingColor&&o.enable(21),v.gradientMap&&o.enable(22),_.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.reversedDepthBuffer&&o.enable(4),v.skinning&&o.enable(5),v.morphTargets&&o.enable(6),v.morphNormals&&o.enable(7),v.morphColors&&o.enable(8),v.premultipliedAlpha&&o.enable(9),v.shadowMapEnabled&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),v.decodeVideoTextureEmissive&&o.enable(20),v.alphaToCoverage&&o.enable(21),_.push(o.mask)}function x(_){let v=g[_.type],I;if(v){let T=Mn[v];I=Rh.clone(T.uniforms)}else I=_.uniforms;return I}function E(_,v){let I;for(let T=0,F=h.length;T<F;T++){let L=h[T];if(L.cacheKey===v){I=L,++I.usedTimes;break}}return I===void 0&&(I=new sg(i,v,_,r),h.push(I)),I}function R(_){if(--_.usedTimes===0){let v=h.indexOf(_);h[v]=h[h.length-1],h.pop(),_.destroy()}}function C(_){l.remove(_)}function A(){l.dispose()}return{getParameters:m,getProgramCacheKey:u,getUniforms:x,acquireProgram:E,releaseProgram:R,releaseShaderCache:C,programs:h,dispose:A}}function og(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function cg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Jh(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Zh(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(d,f,p,g,b,m){let u=i[e];return u===void 0?(u={id:d.id,object:d,geometry:f,material:p,groupOrder:g,renderOrder:d.renderOrder,z:b,group:m},i[e]=u):(u.id=d.id,u.object=d,u.geometry=f,u.material=p,u.groupOrder=g,u.renderOrder=d.renderOrder,u.z=b,u.group=m),e++,u}function o(d,f,p,g,b,m){let u=a(d,f,p,g,b,m);p.transmission>0?n.push(u):p.transparent===!0?s.push(u):t.push(u)}function l(d,f,p,g,b,m){let u=a(d,f,p,g,b,m);p.transmission>0?n.unshift(u):p.transparent===!0?s.unshift(u):t.unshift(u)}function c(d,f){t.length>1&&t.sort(d||cg),n.length>1&&n.sort(f||Jh),s.length>1&&s.sort(f||Jh)}function h(){for(let d=e,f=i.length;d<f;d++){let p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function lg(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new Zh,i.set(n,[a])):s>=r.length?(a=new Zh,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function hg(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new G,color:new He};break;case"SpotLight":t={position:new G,direction:new G,color:new He,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new G,color:new He,distance:0,decay:0};break;case"HemisphereLight":t={direction:new G,skyColor:new He,groundColor:new He};break;case"RectAreaLight":t={color:new He,position:new G,halfWidth:new G,halfHeight:new G};break}return i[e.id]=t,t}}}function ug(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var dg=0;function fg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function pg(i){let e=new hg,t=ug(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new G);let s=new G,r=new $e,a=new $e;function o(c){let h=0,d=0,f=0;for(let _=0;_<9;_++)n.probe[_].set(0,0,0);let p=0,g=0,b=0,m=0,u=0,S=0,M=0,x=0,E=0,R=0,C=0;c.sort(fg);for(let _=0,v=c.length;_<v;_++){let I=c[_],T=I.color,F=I.intensity,L=I.distance,z=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)h+=T.r*F,d+=T.g*F,f+=T.b*F;else if(I.isLightProbe){for(let B=0;B<9;B++)n.probe[B].addScaledVector(I.sh.coefficients[B],F);C++}else if(I.isDirectionalLight){let B=e.get(I);if(B.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let U=I.shadow,O=t.get(I);O.shadowIntensity=U.intensity,O.shadowBias=U.bias,O.shadowNormalBias=U.normalBias,O.shadowRadius=U.radius,O.shadowMapSize=U.mapSize,n.directionalShadow[p]=O,n.directionalShadowMap[p]=z,n.directionalShadowMatrix[p]=I.shadow.matrix,S++}n.directional[p]=B,p++}else if(I.isSpotLight){let B=e.get(I);B.position.setFromMatrixPosition(I.matrixWorld),B.color.copy(T).multiplyScalar(F),B.distance=L,B.coneCos=Math.cos(I.angle),B.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),B.decay=I.decay,n.spot[b]=B;let U=I.shadow;if(I.map&&(n.spotLightMap[E]=I.map,E++,U.updateMatrices(I),I.castShadow&&R++),n.spotLightMatrix[b]=U.matrix,I.castShadow){let O=t.get(I);O.shadowIntensity=U.intensity,O.shadowBias=U.bias,O.shadowNormalBias=U.normalBias,O.shadowRadius=U.radius,O.shadowMapSize=U.mapSize,n.spotShadow[b]=O,n.spotShadowMap[b]=z,x++}b++}else if(I.isRectAreaLight){let B=e.get(I);B.color.copy(T).multiplyScalar(F),B.halfWidth.set(I.width*.5,0,0),B.halfHeight.set(0,I.height*.5,0),n.rectArea[m]=B,m++}else if(I.isPointLight){let B=e.get(I);if(B.color.copy(I.color).multiplyScalar(I.intensity),B.distance=I.distance,B.decay=I.decay,I.castShadow){let U=I.shadow,O=t.get(I);O.shadowIntensity=U.intensity,O.shadowBias=U.bias,O.shadowNormalBias=U.normalBias,O.shadowRadius=U.radius,O.shadowMapSize=U.mapSize,O.shadowCameraNear=U.camera.near,O.shadowCameraFar=U.camera.far,n.pointShadow[g]=O,n.pointShadowMap[g]=z,n.pointShadowMatrix[g]=I.shadow.matrix,M++}n.point[g]=B,g++}else if(I.isHemisphereLight){let B=e.get(I);B.skyColor.copy(I.color).multiplyScalar(F),B.groundColor.copy(I.groundColor).multiplyScalar(F),n.hemi[u]=B,u++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=oe.LTC_FLOAT_1,n.rectAreaLTC2=oe.LTC_FLOAT_2):(n.rectAreaLTC1=oe.LTC_HALF_1,n.rectAreaLTC2=oe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=f;let A=n.hash;(A.directionalLength!==p||A.pointLength!==g||A.spotLength!==b||A.rectAreaLength!==m||A.hemiLength!==u||A.numDirectionalShadows!==S||A.numPointShadows!==M||A.numSpotShadows!==x||A.numSpotMaps!==E||A.numLightProbes!==C)&&(n.directional.length=p,n.spot.length=b,n.rectArea.length=m,n.point.length=g,n.hemi.length=u,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=S,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=x+E-R,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=R,n.numLightProbes=C,A.directionalLength=p,A.pointLength=g,A.spotLength=b,A.rectAreaLength=m,A.hemiLength=u,A.numDirectionalShadows=S,A.numPointShadows=M,A.numSpotShadows=x,A.numSpotMaps=E,A.numLightProbes=C,n.version=dg++)}function l(c,h){let d=0,f=0,p=0,g=0,b=0,m=h.matrixWorldInverse;for(let u=0,S=c.length;u<S;u++){let M=c[u];if(M.isDirectionalLight){let x=n.directional[d];x.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),d++}else if(M.isSpotLight){let x=n.spot[p];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),p++}else if(M.isRectAreaLight){let x=n.rectArea[g];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(m),a.identity(),r.copy(M.matrixWorld),r.premultiply(m),a.extractRotation(r),x.halfWidth.set(M.width*.5,0,0),x.halfHeight.set(0,M.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),g++}else if(M.isPointLight){let x=n.point[f];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(m),f++}else if(M.isHemisphereLight){let x=n.hemi[b];x.direction.setFromMatrixPosition(M.matrixWorld),x.direction.transformDirection(m),b++}}}return{setup:o,setupView:l,state:n}}function Qh(i){let e=new pg(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function a(h){n.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function mg(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Qh(i),e.set(s,[o])):r>=a.length?(o=new Qh(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var gg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,bg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function xg(i,e,t){let n=new fs,s=new qe,r=new qe,a=new ut,o=new ga({depthPacking:gh}),l=new ba,c={},h=t.maxTextureSize,d={[Nn]:Ot,[Ot]:Nn,[Wt]:Wt},f=new Zt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new qe},radius:{value:4}},vertexShader:gg,fragmentShader:bg}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let g=new vn;g.setAttribute("position",new mt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new It(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=X0;let u=this.type;this.render=function(R,C,A){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||R.length===0)return;let _=i.getRenderTarget(),v=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),T=i.state;T.setBlending(Vn),T.buffers.depth.getReversed()===!0?T.buffers.color.setClear(0,0,0,0):T.buffers.color.setClear(1,1,1,1),T.buffers.depth.setTest(!0),T.setScissorTest(!1);let F=u!==yn&&this.type===yn,L=u===yn&&this.type!==yn;for(let z=0,B=R.length;z<B;z++){let U=R[z],O=U.shadow;if(O===void 0){console.warn("THREE.WebGLShadowMap:",U,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let K=O.getFrameExtents();if(s.multiply(K),r.copy(O.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/K.x),s.x=r.x*K.x,O.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/K.y),s.y=r.y*K.y,O.mapSize.y=r.y)),O.map===null||F===!0||L===!0){let ce=this.type!==yn?{minFilter:bt,magFilter:bt}:{};O.map!==null&&O.map.dispose(),O.map=new St(s.x,s.y,ce),O.map.texture.name=U.name+".shadowMap",O.camera.updateProjectionMatrix()}i.setRenderTarget(O.map),i.clear();let Z=O.getViewportCount();for(let ce=0;ce<Z;ce++){let ye=O.getViewport(ce);a.set(r.x*ye.x,r.y*ye.y,r.x*ye.z,r.y*ye.w),T.viewport(a),O.updateMatrices(U,ce),n=O.getFrustum(),x(C,A,O.camera,U,this.type)}O.isPointLightShadow!==!0&&this.type===yn&&S(O,A),O.needsUpdate=!1}u=this.type,m.needsUpdate=!1,i.setRenderTarget(_,v,I)};function S(R,C){let A=e.update(b);f.defines.VSM_SAMPLES!==R.blurSamples&&(f.defines.VSM_SAMPLES=R.blurSamples,p.defines.VSM_SAMPLES=R.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),R.mapPass===null&&(R.mapPass=new St(s.x,s.y)),f.uniforms.shadow_pass.value=R.map.texture,f.uniforms.resolution.value=R.mapSize,f.uniforms.radius.value=R.radius,i.setRenderTarget(R.mapPass),i.clear(),i.renderBufferDirect(C,null,A,f,b,null),p.uniforms.shadow_pass.value=R.mapPass.texture,p.uniforms.resolution.value=R.mapSize,p.uniforms.radius.value=R.radius,i.setRenderTarget(R.map),i.clear(),i.renderBufferDirect(C,null,A,p,b,null)}function M(R,C,A,_){let v=null,I=A.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(I!==void 0)v=I;else if(v=A.isPointLight===!0?l:o,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let T=v.uuid,F=C.uuid,L=c[T];L===void 0&&(L={},c[T]=L);let z=L[F];z===void 0&&(z=v.clone(),L[F]=z,C.addEventListener("dispose",E)),v=z}if(v.visible=C.visible,v.wireframe=C.wireframe,_===yn?v.side=C.shadowSide!==null?C.shadowSide:C.side:v.side=C.shadowSide!==null?C.shadowSide:d[C.side],v.alphaMap=C.alphaMap,v.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,v.map=C.map,v.clipShadows=C.clipShadows,v.clippingPlanes=C.clippingPlanes,v.clipIntersection=C.clipIntersection,v.displacementMap=C.displacementMap,v.displacementScale=C.displacementScale,v.displacementBias=C.displacementBias,v.wireframeLinewidth=C.wireframeLinewidth,v.linewidth=C.linewidth,A.isPointLight===!0&&v.isMeshDistanceMaterial===!0){let T=i.properties.get(v);T.light=A}return v}function x(R,C,A,_,v){if(R.visible===!1)return;if(R.layers.test(C.layers)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&v===yn)&&(!R.frustumCulled||n.intersectsObject(R))){R.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,R.matrixWorld);let F=e.update(R),L=R.material;if(Array.isArray(L)){let z=F.groups;for(let B=0,U=z.length;B<U;B++){let O=z[B],K=L[O.materialIndex];if(K&&K.visible){let Z=M(R,K,_,v);R.onBeforeShadow(i,R,C,A,F,Z,O),i.renderBufferDirect(A,null,F,Z,R,O),R.onAfterShadow(i,R,C,A,F,Z,O)}}}else if(L.visible){let z=M(R,L,_,v);R.onBeforeShadow(i,R,C,A,F,z,null),i.renderBufferDirect(A,null,F,z,R,null),R.onAfterShadow(i,R,C,A,F,z,null)}}let T=R.children;for(let F=0,L=T.length;F<L;F++)x(T[F],C,A,_,v)}function E(R){R.target.removeEventListener("dispose",E);for(let A in c){let _=c[A],v=R.target.uuid;v in _&&(_[v].dispose(),delete _[v])}}}var _g={[Pa]:Da,[La]:Na,[Fa]:Oa,[wi]:Ua,[Da]:Pa,[Na]:La,[Oa]:Fa,[Ua]:wi};function vg(i,e){function t(){let N=!1,ie=new ut,ae=null,fe=new ut(0,0,0,0);return{setMask:function(ee){ae!==ee&&!N&&(i.colorMask(ee,ee,ee,ee),ae=ee)},setLocked:function(ee){N=ee},setClear:function(ee,J,be,Le,st){st===!0&&(ee*=Le,J*=Le,be*=Le),ie.set(ee,J,be,Le),fe.equals(ie)===!1&&(i.clearColor(ee,J,be,Le),fe.copy(ie))},reset:function(){N=!1,ae=null,fe.set(-1,0,0,0)}}}function n(){let N=!1,ie=!1,ae=null,fe=null,ee=null;return{setReversed:function(J){if(ie!==J){let be=e.get("EXT_clip_control");J?be.clipControlEXT(be.LOWER_LEFT_EXT,be.ZERO_TO_ONE_EXT):be.clipControlEXT(be.LOWER_LEFT_EXT,be.NEGATIVE_ONE_TO_ONE_EXT),ie=J;let Le=ee;ee=null,this.setClear(Le)}},getReversed:function(){return ie},setTest:function(J){J?Q(i.DEPTH_TEST):pe(i.DEPTH_TEST)},setMask:function(J){ae!==J&&!N&&(i.depthMask(J),ae=J)},setFunc:function(J){if(ie&&(J=_g[J]),fe!==J){switch(J){case Pa:i.depthFunc(i.NEVER);break;case Da:i.depthFunc(i.ALWAYS);break;case La:i.depthFunc(i.LESS);break;case wi:i.depthFunc(i.LEQUAL);break;case Fa:i.depthFunc(i.EQUAL);break;case Ua:i.depthFunc(i.GEQUAL);break;case Na:i.depthFunc(i.GREATER);break;case Oa:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}fe=J}},setLocked:function(J){N=J},setClear:function(J){ee!==J&&(ie&&(J=1-J),i.clearDepth(J),ee=J)},reset:function(){N=!1,ae=null,fe=null,ee=null,ie=!1}}}function s(){let N=!1,ie=null,ae=null,fe=null,ee=null,J=null,be=null,Le=null,st=null;return{setTest:function(Qe){N||(Qe?Q(i.STENCIL_TEST):pe(i.STENCIL_TEST))},setMask:function(Qe){ie!==Qe&&!N&&(i.stencilMask(Qe),ie=Qe)},setFunc:function(Qe,Tn,mn){(ae!==Qe||fe!==Tn||ee!==mn)&&(i.stencilFunc(Qe,Tn,mn),ae=Qe,fe=Tn,ee=mn)},setOp:function(Qe,Tn,mn){(J!==Qe||be!==Tn||Le!==mn)&&(i.stencilOp(Qe,Tn,mn),J=Qe,be=Tn,Le=mn)},setLocked:function(Qe){N=Qe},setClear:function(Qe){st!==Qe&&(i.clearStencil(Qe),st=Qe)},reset:function(){N=!1,ie=null,ae=null,fe=null,ee=null,J=null,be=null,Le=null,st=null}}}let r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap,h={},d={},f=new WeakMap,p=[],g=null,b=!1,m=null,u=null,S=null,M=null,x=null,E=null,R=null,C=new He(0,0,0),A=0,_=!1,v=null,I=null,T=null,F=null,L=null,z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,U=0,O=i.getParameter(i.VERSION);O.indexOf("WebGL")!==-1?(U=parseFloat(/^WebGL (\d)/.exec(O)[1]),B=U>=1):O.indexOf("OpenGL ES")!==-1&&(U=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),B=U>=2);let K=null,Z={},ce=i.getParameter(i.SCISSOR_BOX),ye=i.getParameter(i.VIEWPORT),ge=new ut().fromArray(ce),ze=new ut().fromArray(ye);function Ve(N,ie,ae,fe){let ee=new Uint8Array(4),J=i.createTexture();i.bindTexture(N,J),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let be=0;be<ae;be++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(ie,0,i.RGBA,1,1,fe,0,i.RGBA,i.UNSIGNED_BYTE,ee):i.texImage2D(ie+be,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ee);return J}let j={};j[i.TEXTURE_2D]=Ve(i.TEXTURE_2D,i.TEXTURE_2D,1),j[i.TEXTURE_CUBE_MAP]=Ve(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),j[i.TEXTURE_2D_ARRAY]=Ve(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),j[i.TEXTURE_3D]=Ve(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Q(i.DEPTH_TEST),a.setFunc(wi),Ie(!1),xe(q0),Q(i.CULL_FACE),ot(Vn);function Q(N){h[N]!==!0&&(i.enable(N),h[N]=!0)}function pe(N){h[N]!==!1&&(i.disable(N),h[N]=!1)}function De(N,ie){return d[N]!==ie?(i.bindFramebuffer(N,ie),d[N]=ie,N===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=ie),N===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=ie),!0):!1}function Ee(N,ie){let ae=p,fe=!1;if(N){ae=f.get(ie),ae===void 0&&(ae=[],f.set(ie,ae));let ee=N.textures;if(ae.length!==ee.length||ae[0]!==i.COLOR_ATTACHMENT0){for(let J=0,be=ee.length;J<be;J++)ae[J]=i.COLOR_ATTACHMENT0+J;ae.length=ee.length,fe=!0}}else ae[0]!==i.BACK&&(ae[0]=i.BACK,fe=!0);fe&&i.drawBuffers(ae)}function Ye(N){return g!==N?(i.useProgram(N),g=N,!0):!1}let Tt={[ei]:i.FUNC_ADD,[Gl]:i.FUNC_SUBTRACT,[Wl]:i.FUNC_REVERSE_SUBTRACT};Tt[ql]=i.MIN,Tt[Xl]=i.MAX;let D={[Yl]:i.ZERO,[jl]:i.ONE,[Kl]:i.SRC_COLOR,[ra]:i.SRC_ALPHA,[th]:i.SRC_ALPHA_SATURATE,[$l]:i.DST_COLOR,[Zl]:i.DST_ALPHA,[Jl]:i.ONE_MINUS_SRC_COLOR,[aa]:i.ONE_MINUS_SRC_ALPHA,[eh]:i.ONE_MINUS_DST_COLOR,[Ql]:i.ONE_MINUS_DST_ALPHA,[nh]:i.CONSTANT_COLOR,[ih]:i.ONE_MINUS_CONSTANT_COLOR,[sh]:i.CONSTANT_ALPHA,[rh]:i.ONE_MINUS_CONSTANT_ALPHA};function ot(N,ie,ae,fe,ee,J,be,Le,st,Qe){if(N===Vn){b===!0&&(pe(i.BLEND),b=!1);return}if(b===!1&&(Q(i.BLEND),b=!0),N!==Vl){if(N!==m||Qe!==_){if((u!==ei||x!==ei)&&(i.blendEquation(i.FUNC_ADD),u=ei,x=ei),Qe)switch(N){case Si:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Y0:i.blendFunc(i.ONE,i.ONE);break;case j0:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case K0:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case Si:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Y0:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case j0:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case K0:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}S=null,M=null,E=null,R=null,C.set(0,0,0),A=0,m=N,_=Qe}return}ee=ee||ie,J=J||ae,be=be||fe,(ie!==u||ee!==x)&&(i.blendEquationSeparate(Tt[ie],Tt[ee]),u=ie,x=ee),(ae!==S||fe!==M||J!==E||be!==R)&&(i.blendFuncSeparate(D[ae],D[fe],D[J],D[be]),S=ae,M=fe,E=J,R=be),(Le.equals(C)===!1||st!==A)&&(i.blendColor(Le.r,Le.g,Le.b,st),C.copy(Le),A=st),m=N,_=!1}function Fe(N,ie){N.side===Wt?pe(i.CULL_FACE):Q(i.CULL_FACE);let ae=N.side===Ot;ie&&(ae=!ae),Ie(ae),N.blending===Si&&N.transparent===!1?ot(Vn):ot(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);let fe=N.stencilWrite;o.setTest(fe),fe&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),_e(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?Q(i.SAMPLE_ALPHA_TO_COVERAGE):pe(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ie(N){v!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),v=N)}function xe(N){N!==zl?(Q(i.CULL_FACE),N!==I&&(N===q0?i.cullFace(i.BACK):N===Hl?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):pe(i.CULL_FACE),I=N}function ct(N){N!==T&&(B&&i.lineWidth(N),T=N)}function _e(N,ie,ae){N?(Q(i.POLYGON_OFFSET_FILL),(F!==ie||L!==ae)&&(i.polygonOffset(ie,ae),F=ie,L=ae)):pe(i.POLYGON_OFFSET_FILL)}function ke(N){N?Q(i.SCISSOR_TEST):pe(i.SCISSOR_TEST)}function vt(N){N===void 0&&(N=i.TEXTURE0+z-1),K!==N&&(i.activeTexture(N),K=N)}function ft(N,ie,ae){ae===void 0&&(K===null?ae=i.TEXTURE0+z-1:ae=K);let fe=Z[ae];fe===void 0&&(fe={type:void 0,texture:void 0},Z[ae]=fe),(fe.type!==N||fe.texture!==ie)&&(K!==ae&&(i.activeTexture(ae),K=ae),i.bindTexture(N,ie||j[N]),fe.type=N,fe.texture=ie)}function P(){let N=Z[K];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function y(){try{i.compressedTexImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function V(){try{i.compressedTexImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Y(){try{i.texSubImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function $(){try{i.texSubImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function X(){try{i.compressedTexSubImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function we(){try{i.compressedTexSubImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function re(){try{i.texStorage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ve(){try{i.texStorage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Me(){try{i.texImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ne(){try{i.texImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ue(N){ge.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),ge.copy(N))}function Ce(N){ze.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),ze.copy(N))}function Se(N,ie){let ae=c.get(ie);ae===void 0&&(ae=new WeakMap,c.set(ie,ae));let fe=ae.get(N);fe===void 0&&(fe=i.getUniformBlockIndex(ie,N.name),ae.set(N,fe))}function le(N,ie){let fe=c.get(ie).get(N);l.get(ie)!==fe&&(i.uniformBlockBinding(ie,fe,N.__bindingPointIndex),l.set(ie,fe))}function Oe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},K=null,Z={},d={},f=new WeakMap,p=[],g=null,b=!1,m=null,u=null,S=null,M=null,x=null,E=null,R=null,C=new He(0,0,0),A=0,_=!1,v=null,I=null,T=null,F=null,L=null,ge.set(0,0,i.canvas.width,i.canvas.height),ze.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Q,disable:pe,bindFramebuffer:De,drawBuffers:Ee,useProgram:Ye,setBlending:ot,setMaterial:Fe,setFlipSided:Ie,setCullFace:xe,setLineWidth:ct,setPolygonOffset:_e,setScissorTest:ke,activeTexture:vt,bindTexture:ft,unbindTexture:P,compressedTexImage2D:y,compressedTexImage3D:V,texImage2D:Me,texImage3D:ne,updateUBOMapping:Se,uniformBlockBinding:le,texStorage2D:re,texStorage3D:ve,texSubImage2D:Y,texSubImage3D:$,compressedTexSubImage2D:X,compressedTexSubImage3D:we,scissor:ue,viewport:Ce,reset:Oe}}function yg(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new qe,h=new WeakMap,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,y){return p?new OffscreenCanvas(P,y):as("canvas")}function b(P,y,V){let Y=1,$=ft(P);if(($.width>V||$.height>V)&&(Y=V/Math.max($.width,$.height)),Y<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let X=Math.floor(Y*$.width),we=Math.floor(Y*$.height);d===void 0&&(d=g(X,we));let re=y?g(X,we):d;return re.width=X,re.height=we,re.getContext("2d").drawImage(P,0,0,X,we),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+X+"x"+we+")."),re}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),P;return P}function m(P){return P.generateMipmaps}function u(P){i.generateMipmap(P)}function S(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(P,y,V,Y,$=!1){if(P!==null){if(i[P]!==void 0)return i[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let X=y;if(y===i.RED&&(V===i.FLOAT&&(X=i.R32F),V===i.HALF_FLOAT&&(X=i.R16F),V===i.UNSIGNED_BYTE&&(X=i.R8)),y===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(X=i.R8UI),V===i.UNSIGNED_SHORT&&(X=i.R16UI),V===i.UNSIGNED_INT&&(X=i.R32UI),V===i.BYTE&&(X=i.R8I),V===i.SHORT&&(X=i.R16I),V===i.INT&&(X=i.R32I)),y===i.RG&&(V===i.FLOAT&&(X=i.RG32F),V===i.HALF_FLOAT&&(X=i.RG16F),V===i.UNSIGNED_BYTE&&(X=i.RG8)),y===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(X=i.RG8UI),V===i.UNSIGNED_SHORT&&(X=i.RG16UI),V===i.UNSIGNED_INT&&(X=i.RG32UI),V===i.BYTE&&(X=i.RG8I),V===i.SHORT&&(X=i.RG16I),V===i.INT&&(X=i.RG32I)),y===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(X=i.RGB8UI),V===i.UNSIGNED_SHORT&&(X=i.RGB16UI),V===i.UNSIGNED_INT&&(X=i.RGB32UI),V===i.BYTE&&(X=i.RGB8I),V===i.SHORT&&(X=i.RGB16I),V===i.INT&&(X=i.RGB32I)),y===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(X=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(X=i.RGBA16UI),V===i.UNSIGNED_INT&&(X=i.RGBA32UI),V===i.BYTE&&(X=i.RGBA8I),V===i.SHORT&&(X=i.RGBA16I),V===i.INT&&(X=i.RGBA32I)),y===i.RGB&&(V===i.UNSIGNED_INT_5_9_9_9_REV&&(X=i.RGB9_E5),V===i.UNSIGNED_INT_10F_11F_11F_REV&&(X=i.R11F_G11F_B10F)),y===i.RGBA){let we=$?qs:Ke.getTransfer(Y);V===i.FLOAT&&(X=i.RGBA32F),V===i.HALF_FLOAT&&(X=i.RGBA16F),V===i.UNSIGNED_BYTE&&(X=we===tt?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&(X=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(X=i.RGB5_A1)}return(X===i.R16F||X===i.R32F||X===i.RG16F||X===i.RG32F||X===i.RGBA16F||X===i.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function x(P,y){let V;return P?y===null||y===sn||y===gs?V=i.DEPTH24_STENCIL8:y===qt?V=i.DEPTH32F_STENCIL8:y===ms&&(V=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===sn||y===gs?V=i.DEPTH_COMPONENT24:y===qt?V=i.DEPTH_COMPONENT32F:y===ms&&(V=i.DEPTH_COMPONENT16),V}function E(P,y){return m(P)===!0||P.isFramebufferTexture&&P.minFilter!==bt&&P.minFilter!==pt?Math.log2(Math.max(y.width,y.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?y.mipmaps.length:1}function R(P){let y=P.target;y.removeEventListener("dispose",R),A(y),y.isVideoTexture&&h.delete(y)}function C(P){let y=P.target;y.removeEventListener("dispose",C),v(y)}function A(P){let y=n.get(P);if(y.__webglInit===void 0)return;let V=P.source,Y=f.get(V);if(Y){let $=Y[y.__cacheKey];$.usedTimes--,$.usedTimes===0&&_(P),Object.keys(Y).length===0&&f.delete(V)}n.remove(P)}function _(P){let y=n.get(P);i.deleteTexture(y.__webglTexture);let V=P.source,Y=f.get(V);delete Y[y.__cacheKey],a.memory.textures--}function v(P){let y=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(y.__webglFramebuffer[Y]))for(let $=0;$<y.__webglFramebuffer[Y].length;$++)i.deleteFramebuffer(y.__webglFramebuffer[Y][$]);else i.deleteFramebuffer(y.__webglFramebuffer[Y]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[Y])}else{if(Array.isArray(y.__webglFramebuffer))for(let Y=0;Y<y.__webglFramebuffer.length;Y++)i.deleteFramebuffer(y.__webglFramebuffer[Y]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let Y=0;Y<y.__webglColorRenderbuffer.length;Y++)y.__webglColorRenderbuffer[Y]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[Y]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let V=P.textures;for(let Y=0,$=V.length;Y<$;Y++){let X=n.get(V[Y]);X.__webglTexture&&(i.deleteTexture(X.__webglTexture),a.memory.textures--),n.remove(V[Y])}n.remove(P)}let I=0;function T(){I=0}function F(){let P=I;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),I+=1,P}function L(P){let y=[];return y.push(P.wrapS),y.push(P.wrapT),y.push(P.wrapR||0),y.push(P.magFilter),y.push(P.minFilter),y.push(P.anisotropy),y.push(P.internalFormat),y.push(P.format),y.push(P.type),y.push(P.generateMipmaps),y.push(P.premultiplyAlpha),y.push(P.flipY),y.push(P.unpackAlignment),y.push(P.colorSpace),y.join()}function z(P,y){let V=n.get(P);if(P.isVideoTexture&&ke(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&V.__version!==P.version){let Y=P.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{j(V,P,y);return}}else P.isExternalTexture&&(V.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+y)}function B(P,y){let V=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&V.__version!==P.version){j(V,P,y);return}t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+y)}function U(P,y){let V=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&V.__version!==P.version){j(V,P,y);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+y)}function O(P,y){let V=n.get(P);if(P.version>0&&V.__version!==P.version){Q(V,P,y);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+y)}let K={[ss]:i.REPEAT,[xn]:i.CLAMP_TO_EDGE,[oa]:i.MIRRORED_REPEAT},Z={[bt]:i.NEAREST,[ph]:i.NEAREST_MIPMAP_NEAREST,[ar]:i.NEAREST_MIPMAP_LINEAR,[pt]:i.LINEAR,[za]:i.LINEAR_MIPMAP_NEAREST,[fn]:i.LINEAR_MIPMAP_LINEAR},ce={[xh]:i.NEVER,[wh]:i.ALWAYS,[_h]:i.LESS,[oc]:i.LEQUAL,[vh]:i.EQUAL,[Sh]:i.GEQUAL,[yh]:i.GREATER,[Mh]:i.NOTEQUAL};function ye(P,y){if(y.type===qt&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===pt||y.magFilter===za||y.magFilter===ar||y.magFilter===fn||y.minFilter===pt||y.minFilter===za||y.minFilter===ar||y.minFilter===fn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,K[y.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,K[y.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,K[y.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,Z[y.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,Z[y.minFilter]),y.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,ce[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===bt||y.minFilter!==ar&&y.minFilter!==fn||y.type===qt&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){let V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(P,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function ge(P,y){let V=!1;P.__webglInit===void 0&&(P.__webglInit=!0,y.addEventListener("dispose",R));let Y=y.source,$=f.get(Y);$===void 0&&($={},f.set(Y,$));let X=L(y);if(X!==P.__cacheKey){$[X]===void 0&&($[X]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),$[X].usedTimes++;let we=$[P.__cacheKey];we!==void 0&&($[P.__cacheKey].usedTimes--,we.usedTimes===0&&_(y)),P.__cacheKey=X,P.__webglTexture=$[X].texture}return V}function ze(P,y,V){return Math.floor(Math.floor(P/V)/y)}function Ve(P,y,V,Y){let X=P.updateRanges;if(X.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,y.width,y.height,V,Y,y.data);else{X.sort((ne,ue)=>ne.start-ue.start);let we=0;for(let ne=1;ne<X.length;ne++){let ue=X[we],Ce=X[ne],Se=ue.start+ue.count,le=ze(Ce.start,y.width,4),Oe=ze(ue.start,y.width,4);Ce.start<=Se+1&&le===Oe&&ze(Ce.start+Ce.count-1,y.width,4)===le?ue.count=Math.max(ue.count,Ce.start+Ce.count-ue.start):(++we,X[we]=Ce)}X.length=we+1;let re=i.getParameter(i.UNPACK_ROW_LENGTH),ve=i.getParameter(i.UNPACK_SKIP_PIXELS),Me=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,y.width);for(let ne=0,ue=X.length;ne<ue;ne++){let Ce=X[ne],Se=Math.floor(Ce.start/4),le=Math.ceil(Ce.count/4),Oe=Se%y.width,N=Math.floor(Se/y.width),ie=le,ae=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Oe),i.pixelStorei(i.UNPACK_SKIP_ROWS,N),t.texSubImage2D(i.TEXTURE_2D,0,Oe,N,ie,ae,V,Y,y.data)}P.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,re),i.pixelStorei(i.UNPACK_SKIP_PIXELS,ve),i.pixelStorei(i.UNPACK_SKIP_ROWS,Me)}}function j(P,y,V){let Y=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(Y=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(Y=i.TEXTURE_3D);let $=ge(P,y),X=y.source;t.bindTexture(Y,P.__webglTexture,i.TEXTURE0+V);let we=n.get(X);if(X.version!==we.__version||$===!0){t.activeTexture(i.TEXTURE0+V);let re=Ke.getPrimaries(Ke.workingColorSpace),ve=y.colorSpace===Wn?null:Ke.getPrimaries(y.colorSpace),Me=y.colorSpace===Wn||re===ve?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me);let ne=b(y.image,!1,s.maxTextureSize);ne=vt(y,ne);let ue=r.convert(y.format,y.colorSpace),Ce=r.convert(y.type),Se=M(y.internalFormat,ue,Ce,y.colorSpace,y.isVideoTexture);ye(Y,y);let le,Oe=y.mipmaps,N=y.isVideoTexture!==!0,ie=we.__version===void 0||$===!0,ae=X.dataReady,fe=E(y,ne);if(y.isDepthTexture)Se=x(y.format===bs,y.type),ie&&(N?t.texStorage2D(i.TEXTURE_2D,1,Se,ne.width,ne.height):t.texImage2D(i.TEXTURE_2D,0,Se,ne.width,ne.height,0,ue,Ce,null));else if(y.isDataTexture)if(Oe.length>0){N&&ie&&t.texStorage2D(i.TEXTURE_2D,fe,Se,Oe[0].width,Oe[0].height);for(let ee=0,J=Oe.length;ee<J;ee++)le=Oe[ee],N?ae&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,le.width,le.height,ue,Ce,le.data):t.texImage2D(i.TEXTURE_2D,ee,Se,le.width,le.height,0,ue,Ce,le.data);y.generateMipmaps=!1}else N?(ie&&t.texStorage2D(i.TEXTURE_2D,fe,Se,ne.width,ne.height),ae&&Ve(y,ne,ue,Ce)):t.texImage2D(i.TEXTURE_2D,0,Se,ne.width,ne.height,0,ue,Ce,ne.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){N&&ie&&t.texStorage3D(i.TEXTURE_2D_ARRAY,fe,Se,Oe[0].width,Oe[0].height,ne.depth);for(let ee=0,J=Oe.length;ee<J;ee++)if(le=Oe[ee],y.format!==Xt)if(ue!==null)if(N){if(ae)if(y.layerUpdates.size>0){let be=fc(le.width,le.height,y.format,y.type);for(let Le of y.layerUpdates){let st=le.data.subarray(Le*be/le.data.BYTES_PER_ELEMENT,(Le+1)*be/le.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,Le,le.width,le.height,1,ue,st)}y.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,0,le.width,le.height,ne.depth,ue,le.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ee,Se,le.width,le.height,ne.depth,0,le.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else N?ae&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,0,le.width,le.height,ne.depth,ue,Ce,le.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ee,Se,le.width,le.height,ne.depth,0,ue,Ce,le.data)}else{N&&ie&&t.texStorage2D(i.TEXTURE_2D,fe,Se,Oe[0].width,Oe[0].height);for(let ee=0,J=Oe.length;ee<J;ee++)le=Oe[ee],y.format!==Xt?ue!==null?N?ae&&t.compressedTexSubImage2D(i.TEXTURE_2D,ee,0,0,le.width,le.height,ue,le.data):t.compressedTexImage2D(i.TEXTURE_2D,ee,Se,le.width,le.height,0,le.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):N?ae&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,le.width,le.height,ue,Ce,le.data):t.texImage2D(i.TEXTURE_2D,ee,Se,le.width,le.height,0,ue,Ce,le.data)}else if(y.isDataArrayTexture)if(N){if(ie&&t.texStorage3D(i.TEXTURE_2D_ARRAY,fe,Se,ne.width,ne.height,ne.depth),ae)if(y.layerUpdates.size>0){let ee=fc(ne.width,ne.height,y.format,y.type);for(let J of y.layerUpdates){let be=ne.data.subarray(J*ee/ne.data.BYTES_PER_ELEMENT,(J+1)*ee/ne.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,J,ne.width,ne.height,1,ue,Ce,be)}y.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,ue,Ce,ne.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Se,ne.width,ne.height,ne.depth,0,ue,Ce,ne.data);else if(y.isData3DTexture)N?(ie&&t.texStorage3D(i.TEXTURE_3D,fe,Se,ne.width,ne.height,ne.depth),ae&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,ue,Ce,ne.data)):t.texImage3D(i.TEXTURE_3D,0,Se,ne.width,ne.height,ne.depth,0,ue,Ce,ne.data);else if(y.isFramebufferTexture){if(ie)if(N)t.texStorage2D(i.TEXTURE_2D,fe,Se,ne.width,ne.height);else{let ee=ne.width,J=ne.height;for(let be=0;be<fe;be++)t.texImage2D(i.TEXTURE_2D,be,Se,ee,J,0,ue,Ce,null),ee>>=1,J>>=1}}else if(Oe.length>0){if(N&&ie){let ee=ft(Oe[0]);t.texStorage2D(i.TEXTURE_2D,fe,Se,ee.width,ee.height)}for(let ee=0,J=Oe.length;ee<J;ee++)le=Oe[ee],N?ae&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,ue,Ce,le):t.texImage2D(i.TEXTURE_2D,ee,Se,ue,Ce,le);y.generateMipmaps=!1}else if(N){if(ie){let ee=ft(ne);t.texStorage2D(i.TEXTURE_2D,fe,Se,ee.width,ee.height)}ae&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ue,Ce,ne)}else t.texImage2D(i.TEXTURE_2D,0,Se,ue,Ce,ne);m(y)&&u(Y),we.__version=X.version,y.onUpdate&&y.onUpdate(y)}P.__version=y.version}function Q(P,y,V){if(y.image.length!==6)return;let Y=ge(P,y),$=y.source;t.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+V);let X=n.get($);if($.version!==X.__version||Y===!0){t.activeTexture(i.TEXTURE0+V);let we=Ke.getPrimaries(Ke.workingColorSpace),re=y.colorSpace===Wn?null:Ke.getPrimaries(y.colorSpace),ve=y.colorSpace===Wn||we===re?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ve);let Me=y.isCompressedTexture||y.image[0].isCompressedTexture,ne=y.image[0]&&y.image[0].isDataTexture,ue=[];for(let J=0;J<6;J++)!Me&&!ne?ue[J]=b(y.image[J],!0,s.maxCubemapSize):ue[J]=ne?y.image[J].image:y.image[J],ue[J]=vt(y,ue[J]);let Ce=ue[0],Se=r.convert(y.format,y.colorSpace),le=r.convert(y.type),Oe=M(y.internalFormat,Se,le,y.colorSpace),N=y.isVideoTexture!==!0,ie=X.__version===void 0||Y===!0,ae=$.dataReady,fe=E(y,Ce);ye(i.TEXTURE_CUBE_MAP,y);let ee;if(Me){N&&ie&&t.texStorage2D(i.TEXTURE_CUBE_MAP,fe,Oe,Ce.width,Ce.height);for(let J=0;J<6;J++){ee=ue[J].mipmaps;for(let be=0;be<ee.length;be++){let Le=ee[be];y.format!==Xt?Se!==null?N?ae&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be,0,0,Le.width,Le.height,Se,Le.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be,Oe,Le.width,Le.height,0,Le.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):N?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be,0,0,Le.width,Le.height,Se,le,Le.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be,Oe,Le.width,Le.height,0,Se,le,Le.data)}}}else{if(ee=y.mipmaps,N&&ie){ee.length>0&&fe++;let J=ft(ue[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,fe,Oe,J.width,J.height)}for(let J=0;J<6;J++)if(ne){N?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,ue[J].width,ue[J].height,Se,le,ue[J].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Oe,ue[J].width,ue[J].height,0,Se,le,ue[J].data);for(let be=0;be<ee.length;be++){let st=ee[be].image[J].image;N?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be+1,0,0,st.width,st.height,Se,le,st.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be+1,Oe,st.width,st.height,0,Se,le,st.data)}}else{N?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Se,le,ue[J]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Oe,Se,le,ue[J]);for(let be=0;be<ee.length;be++){let Le=ee[be];N?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be+1,0,0,Se,le,Le.image[J]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be+1,Oe,Se,le,Le.image[J])}}}m(y)&&u(i.TEXTURE_CUBE_MAP),X.__version=$.version,y.onUpdate&&y.onUpdate(y)}P.__version=y.version}function pe(P,y,V,Y,$,X){let we=r.convert(V.format,V.colorSpace),re=r.convert(V.type),ve=M(V.internalFormat,we,re,V.colorSpace),Me=n.get(y),ne=n.get(V);if(ne.__renderTarget=y,!Me.__hasExternalTextures){let ue=Math.max(1,y.width>>X),Ce=Math.max(1,y.height>>X);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?t.texImage3D($,X,ve,ue,Ce,y.depth,0,we,re,null):t.texImage2D($,X,ve,ue,Ce,0,we,re,null)}t.bindFramebuffer(i.FRAMEBUFFER,P),_e(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,$,ne.__webglTexture,0,ct(y)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Y,$,ne.__webglTexture,X),t.bindFramebuffer(i.FRAMEBUFFER,null)}function De(P,y,V){if(i.bindRenderbuffer(i.RENDERBUFFER,P),y.depthBuffer){let Y=y.depthTexture,$=Y&&Y.isDepthTexture?Y.type:null,X=x(y.stencilBuffer,$),we=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=ct(y);_e(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,re,X,y.width,y.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,re,X,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,X,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,we,i.RENDERBUFFER,P)}else{let Y=y.textures;for(let $=0;$<Y.length;$++){let X=Y[$],we=r.convert(X.format,X.colorSpace),re=r.convert(X.type),ve=M(X.internalFormat,we,re,X.colorSpace),Me=ct(y);V&&_e(y)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Me,ve,y.width,y.height):_e(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Me,ve,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,ve,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ee(P,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,P),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Y=n.get(y.depthTexture);Y.__renderTarget=y,(!Y.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),z(y.depthTexture,0);let $=Y.__webglTexture,X=ct(y);if(y.depthTexture.format===rs)_e(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,$,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,$,0);else if(y.depthTexture.format===bs)_e(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,$,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,$,0);else throw new Error("Unknown depthTexture format")}function Ye(P){let y=n.get(P),V=P.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==P.depthTexture){let Y=P.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),Y){let $=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,Y.removeEventListener("dispose",$)};Y.addEventListener("dispose",$),y.__depthDisposeCallback=$}y.__boundDepthTexture=Y}if(P.depthTexture&&!y.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");let Y=P.texture.mipmaps;Y&&Y.length>0?Ee(y.__webglFramebuffer[0],P):Ee(y.__webglFramebuffer,P)}else if(V){y.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[Y]),y.__webglDepthbuffer[Y]===void 0)y.__webglDepthbuffer[Y]=i.createRenderbuffer(),De(y.__webglDepthbuffer[Y],P,!1);else{let $=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=y.__webglDepthbuffer[Y];i.bindRenderbuffer(i.RENDERBUFFER,X),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,X)}}else{let Y=P.texture.mipmaps;if(Y&&Y.length>0?t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),De(y.__webglDepthbuffer,P,!1);else{let $=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,X),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,X)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Tt(P,y,V){let Y=n.get(P);y!==void 0&&pe(Y.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&Ye(P)}function D(P){let y=P.texture,V=n.get(P),Y=n.get(y);P.addEventListener("dispose",C);let $=P.textures,X=P.isWebGLCubeRenderTarget===!0,we=$.length>1;if(we||(Y.__webglTexture===void 0&&(Y.__webglTexture=i.createTexture()),Y.__version=y.version,a.memory.textures++),X){V.__webglFramebuffer=[];for(let re=0;re<6;re++)if(y.mipmaps&&y.mipmaps.length>0){V.__webglFramebuffer[re]=[];for(let ve=0;ve<y.mipmaps.length;ve++)V.__webglFramebuffer[re][ve]=i.createFramebuffer()}else V.__webglFramebuffer[re]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){V.__webglFramebuffer=[];for(let re=0;re<y.mipmaps.length;re++)V.__webglFramebuffer[re]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(we)for(let re=0,ve=$.length;re<ve;re++){let Me=n.get($[re]);Me.__webglTexture===void 0&&(Me.__webglTexture=i.createTexture(),a.memory.textures++)}if(P.samples>0&&_e(P)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let re=0;re<$.length;re++){let ve=$[re];V.__webglColorRenderbuffer[re]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[re]);let Me=r.convert(ve.format,ve.colorSpace),ne=r.convert(ve.type),ue=M(ve.internalFormat,Me,ne,ve.colorSpace,P.isXRRenderTarget===!0),Ce=ct(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ce,ue,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.RENDERBUFFER,V.__webglColorRenderbuffer[re])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),De(V.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(X){t.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture),ye(i.TEXTURE_CUBE_MAP,y);for(let re=0;re<6;re++)if(y.mipmaps&&y.mipmaps.length>0)for(let ve=0;ve<y.mipmaps.length;ve++)pe(V.__webglFramebuffer[re][ve],P,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+re,ve);else pe(V.__webglFramebuffer[re],P,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0);m(y)&&u(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(we){for(let re=0,ve=$.length;re<ve;re++){let Me=$[re],ne=n.get(Me),ue=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ue=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ue,ne.__webglTexture),ye(ue,Me),pe(V.__webglFramebuffer,P,Me,i.COLOR_ATTACHMENT0+re,ue,0),m(Me)&&u(ue)}t.unbindTexture()}else{let re=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(re=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(re,Y.__webglTexture),ye(re,y),y.mipmaps&&y.mipmaps.length>0)for(let ve=0;ve<y.mipmaps.length;ve++)pe(V.__webglFramebuffer[ve],P,y,i.COLOR_ATTACHMENT0,re,ve);else pe(V.__webglFramebuffer,P,y,i.COLOR_ATTACHMENT0,re,0);m(y)&&u(re),t.unbindTexture()}P.depthBuffer&&Ye(P)}function ot(P){let y=P.textures;for(let V=0,Y=y.length;V<Y;V++){let $=y[V];if(m($)){let X=S(P),we=n.get($).__webglTexture;t.bindTexture(X,we),u(X),t.unbindTexture()}}}let Fe=[],Ie=[];function xe(P){if(P.samples>0){if(_e(P)===!1){let y=P.textures,V=P.width,Y=P.height,$=i.COLOR_BUFFER_BIT,X=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,we=n.get(P),re=y.length>1;if(re)for(let Me=0;Me<y.length;Me++)t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,we.__webglMultisampledFramebuffer);let ve=P.texture.mipmaps;ve&&ve.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer);for(let Me=0;Me<y.length;Me++){if(P.resolveDepthBuffer&&(P.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),re){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,we.__webglColorRenderbuffer[Me]);let ne=n.get(y[Me]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ne,0)}i.blitFramebuffer(0,0,V,Y,0,0,V,Y,$,i.NEAREST),l===!0&&(Fe.length=0,Ie.length=0,Fe.push(i.COLOR_ATTACHMENT0+Me),P.depthBuffer&&P.resolveDepthBuffer===!1&&(Fe.push(X),Ie.push(X),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Ie)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Fe))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),re)for(let Me=0;Me<y.length;Me++){t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.RENDERBUFFER,we.__webglColorRenderbuffer[Me]);let ne=n.get(y[Me]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.TEXTURE_2D,ne,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&l){let y=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function ct(P){return Math.min(s.maxSamples,P.samples)}function _e(P){let y=n.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function ke(P){let y=a.render.frame;h.get(P)!==y&&(h.set(P,y),P.update())}function vt(P,y){let V=P.colorSpace,Y=P.format,$=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||V!==On&&V!==Wn&&(Ke.getTransfer(V)===tt?(Y!==Xt||$!==kt)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),y}function ft(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=F,this.resetTextureUnits=T,this.setTexture2D=z,this.setTexture2DArray=B,this.setTexture3D=U,this.setTextureCube=O,this.rebindTextures=Tt,this.setupRenderTarget=D,this.updateRenderTargetMipmap=ot,this.updateMultisampleRenderTarget=xe,this.setupDepthRenderbuffer=Ye,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=_e}function Mg(i,e){function t(n,s=Wn){let r,a=Ke.getTransfer(s);if(n===kt)return i.UNSIGNED_BYTE;if(n===Va)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ga)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ec)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===tc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Q0)return i.BYTE;if(n===$0)return i.SHORT;if(n===ms)return i.UNSIGNED_SHORT;if(n===Ha)return i.INT;if(n===sn)return i.UNSIGNED_INT;if(n===qt)return i.FLOAT;if(n===Bt)return i.HALF_FLOAT;if(n===nc)return i.ALPHA;if(n===ic)return i.RGB;if(n===Xt)return i.RGBA;if(n===rs)return i.DEPTH_COMPONENT;if(n===bs)return i.DEPTH_STENCIL;if(n===sc)return i.RED;if(n===Wa)return i.RED_INTEGER;if(n===rc)return i.RG;if(n===qa)return i.RG_INTEGER;if(n===Xa)return i.RGBA_INTEGER;if(n===or||n===cr||n===lr||n===hr)if(a===tt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===or)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===cr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===or)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===cr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===lr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===hr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ya||n===ja||n===Ka||n===Ja)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ya)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ja)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ka)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ja)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Za||n===Qa||n===$a)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Za||n===Qa)return a===tt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===$a)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===eo||n===to||n===no||n===io||n===so||n===ro||n===ao||n===oo||n===co||n===lo||n===ho||n===uo||n===fo||n===po)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===eo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===to)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===no)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===io)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===so)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ro)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ao)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===oo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===co)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===lo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ho)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===uo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===fo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===po)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===mo||n===go||n===bo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===mo)return a===tt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===go)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===bo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===xo||n===_o||n===vo||n===yo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===xo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===_o)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===vo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===yo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===gs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Sg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,wg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Tc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new $s(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Zt({vertexShader:Sg,fragmentShader:wg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new It(new Ti(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ac=class extends kn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,f=null,p=null,g=null,b=typeof XRWebGLBinding<"u",m=new Tc,u={},S=t.getContextAttributes(),M=null,x=null,E=[],R=[],C=new qe,A=null,_=new Mt;_.viewport=new ut;let v=new Mt;v.viewport=new ut;let I=[_,v],T=new Ca,F=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let Q=E[j];return Q===void 0&&(Q=new ds,E[j]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(j){let Q=E[j];return Q===void 0&&(Q=new ds,E[j]=Q),Q.getGripSpace()},this.getHand=function(j){let Q=E[j];return Q===void 0&&(Q=new ds,E[j]=Q),Q.getHandSpace()};function z(j){let Q=R.indexOf(j.inputSource);if(Q===-1)return;let pe=E[Q];pe!==void 0&&(pe.update(j.inputSource,j.frame,c||a),pe.dispatchEvent({type:j.type,data:j.inputSource}))}function B(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",U);for(let j=0;j<E.length;j++){let Q=R[j];Q!==null&&(R[j]=null,E[j].disconnect(Q))}F=null,L=null,m.reset();for(let j in u)delete u[j];e.setRenderTarget(M),p=null,f=null,d=null,s=null,x=null,Ve.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){o=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(j){c=j},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return d===null&&b&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(M=e.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",B),s.addEventListener("inputsourceschange",U),S.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(C),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let pe=null,De=null,Ee=null;S.depth&&(Ee=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,pe=S.stencil?bs:rs,De=S.stencil?gs:sn);let Ye={colorFormat:t.RGBA8,depthFormat:Ee,scaleFactor:r};d=this.getBinding(),f=d.createProjectionLayer(Ye),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),x=new St(f.textureWidth,f.textureHeight,{format:Xt,type:kt,depthTexture:new zn(f.textureWidth,f.textureHeight,De,void 0,void 0,void 0,void 0,void 0,void 0,pe),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let pe={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,pe),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),x=new St(p.framebufferWidth,p.framebufferHeight,{format:Xt,type:kt,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ve.setContext(s),Ve.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function U(j){for(let Q=0;Q<j.removed.length;Q++){let pe=j.removed[Q],De=R.indexOf(pe);De>=0&&(R[De]=null,E[De].disconnect(pe))}for(let Q=0;Q<j.added.length;Q++){let pe=j.added[Q],De=R.indexOf(pe);if(De===-1){for(let Ye=0;Ye<E.length;Ye++)if(Ye>=R.length){R.push(pe),De=Ye;break}else if(R[Ye]===null){R[Ye]=pe,De=Ye;break}if(De===-1)break}let Ee=E[De];Ee&&Ee.connect(pe)}}let O=new G,K=new G;function Z(j,Q,pe){O.setFromMatrixPosition(Q.matrixWorld),K.setFromMatrixPosition(pe.matrixWorld);let De=O.distanceTo(K),Ee=Q.projectionMatrix.elements,Ye=pe.projectionMatrix.elements,Tt=Ee[14]/(Ee[10]-1),D=Ee[14]/(Ee[10]+1),ot=(Ee[9]+1)/Ee[5],Fe=(Ee[9]-1)/Ee[5],Ie=(Ee[8]-1)/Ee[0],xe=(Ye[8]+1)/Ye[0],ct=Tt*Ie,_e=Tt*xe,ke=De/(-Ie+xe),vt=ke*-Ie;if(Q.matrixWorld.decompose(j.position,j.quaternion,j.scale),j.translateX(vt),j.translateZ(ke),j.matrixWorld.compose(j.position,j.quaternion,j.scale),j.matrixWorldInverse.copy(j.matrixWorld).invert(),Ee[10]===-1)j.projectionMatrix.copy(Q.projectionMatrix),j.projectionMatrixInverse.copy(Q.projectionMatrixInverse);else{let ft=Tt+ke,P=D+ke,y=ct-vt,V=_e+(De-vt),Y=ot*D/P*ft,$=Fe*D/P*ft;j.projectionMatrix.makePerspective(y,V,Y,$,ft,P),j.projectionMatrixInverse.copy(j.projectionMatrix).invert()}}function ce(j,Q){Q===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(Q.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let Q=j.near,pe=j.far;m.texture!==null&&(m.depthNear>0&&(Q=m.depthNear),m.depthFar>0&&(pe=m.depthFar)),T.near=v.near=_.near=Q,T.far=v.far=_.far=pe,(F!==T.near||L!==T.far)&&(s.updateRenderState({depthNear:T.near,depthFar:T.far}),F=T.near,L=T.far),T.layers.mask=j.layers.mask|6,_.layers.mask=T.layers.mask&3,v.layers.mask=T.layers.mask&5;let De=j.parent,Ee=T.cameras;ce(T,De);for(let Ye=0;Ye<Ee.length;Ye++)ce(Ee[Ye],De);Ee.length===2?Z(T,_,v):T.projectionMatrix.copy(_.projectionMatrix),ye(j,T,De)};function ye(j,Q,pe){pe===null?j.matrix.copy(Q.matrixWorld):(j.matrix.copy(pe.matrixWorld),j.matrix.invert(),j.matrix.multiply(Q.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(Q.projectionMatrix),j.projectionMatrixInverse.copy(Q.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=la*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return T},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(j){l=j,f!==null&&(f.fixedFoveation=j),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=j)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(T)},this.getCameraTexture=function(j){return u[j]};let ge=null;function ze(j,Q){if(h=Q.getViewerPose(c||a),g=Q,h!==null){let pe=h.views;p!==null&&(e.setRenderTargetFramebuffer(x,p.framebuffer),e.setRenderTarget(x));let De=!1;pe.length!==T.cameras.length&&(T.cameras.length=0,De=!0);for(let D=0;D<pe.length;D++){let ot=pe[D],Fe=null;if(p!==null)Fe=p.getViewport(ot);else{let xe=d.getViewSubImage(f,ot);Fe=xe.viewport,D===0&&(e.setRenderTargetTextures(x,xe.colorTexture,xe.depthStencilTexture),e.setRenderTarget(x))}let Ie=I[D];Ie===void 0&&(Ie=new Mt,Ie.layers.enable(D),Ie.viewport=new ut,I[D]=Ie),Ie.matrix.fromArray(ot.transform.matrix),Ie.matrix.decompose(Ie.position,Ie.quaternion,Ie.scale),Ie.projectionMatrix.fromArray(ot.projectionMatrix),Ie.projectionMatrixInverse.copy(Ie.projectionMatrix).invert(),Ie.viewport.set(Fe.x,Fe.y,Fe.width,Fe.height),D===0&&(T.matrix.copy(Ie.matrix),T.matrix.decompose(T.position,T.quaternion,T.scale)),De===!0&&T.cameras.push(Ie)}let Ee=s.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){d=n.getBinding();let D=d.getDepthInformation(pe[0]);D&&D.isValid&&D.texture&&m.init(D,s.renderState)}if(Ee&&Ee.includes("camera-access")&&b){e.state.unbindTexture(),d=n.getBinding();for(let D=0;D<pe.length;D++){let ot=pe[D].camera;if(ot){let Fe=u[ot];Fe||(Fe=new $s,u[ot]=Fe);let Ie=d.getCameraImage(ot);Fe.sourceTexture=Ie}}}}for(let pe=0;pe<E.length;pe++){let De=R[pe],Ee=E[pe];De!==null&&Ee!==void 0&&Ee.update(De,Q,c||a)}ge&&ge(j,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),g=null}let Ve=new $h;Ve.setAnimationLoop(ze),this.setAnimationLoop=function(j){ge=j},this.dispose=function(){}}},Di=new dn,Eg=new $e;function Tg(i,e){function t(m,u){m.matrixAutoUpdate===!0&&m.updateMatrix(),u.value.copy(m.matrix)}function n(m,u){u.color.getRGB(m.fogColor.value,hc(i)),u.isFog?(m.fogNear.value=u.near,m.fogFar.value=u.far):u.isFogExp2&&(m.fogDensity.value=u.density)}function s(m,u,S,M,x){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(m,u):u.isMeshToonMaterial?(r(m,u),d(m,u)):u.isMeshPhongMaterial?(r(m,u),h(m,u)):u.isMeshStandardMaterial?(r(m,u),f(m,u),u.isMeshPhysicalMaterial&&p(m,u,x)):u.isMeshMatcapMaterial?(r(m,u),g(m,u)):u.isMeshDepthMaterial?r(m,u):u.isMeshDistanceMaterial?(r(m,u),b(m,u)):u.isMeshNormalMaterial?r(m,u):u.isLineBasicMaterial?(a(m,u),u.isLineDashedMaterial&&o(m,u)):u.isPointsMaterial?l(m,u,S,M):u.isSpriteMaterial?c(m,u):u.isShadowMaterial?(m.color.value.copy(u.color),m.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(m,u){m.opacity.value=u.opacity,u.color&&m.diffuse.value.copy(u.color),u.emissive&&m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.bumpMap&&(m.bumpMap.value=u.bumpMap,t(u.bumpMap,m.bumpMapTransform),m.bumpScale.value=u.bumpScale,u.side===Ot&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,t(u.normalMap,m.normalMapTransform),m.normalScale.value.copy(u.normalScale),u.side===Ot&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,t(u.displacementMap,m.displacementMapTransform),m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,m.emissiveMapTransform)),u.specularMap&&(m.specularMap.value=u.specularMap,t(u.specularMap,m.specularMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest);let S=e.get(u),M=S.envMap,x=S.envMapRotation;M&&(m.envMap.value=M,Di.copy(x),Di.x*=-1,Di.y*=-1,Di.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(Di.y*=-1,Di.z*=-1),m.envMapRotation.value.setFromMatrix4(Eg.makeRotationFromEuler(Di)),m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=u.reflectivity,m.ior.value=u.ior,m.refractionRatio.value=u.refractionRatio),u.lightMap&&(m.lightMap.value=u.lightMap,m.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,m.lightMapTransform)),u.aoMap&&(m.aoMap.value=u.aoMap,m.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,m.aoMapTransform))}function a(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform))}function o(m,u){m.dashSize.value=u.dashSize,m.totalSize.value=u.dashSize+u.gapSize,m.scale.value=u.scale}function l(m,u,S,M){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.size.value=u.size*S,m.scale.value=M*.5,u.map&&(m.map.value=u.map,t(u.map,m.uvTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function c(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.rotation.value=u.rotation,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function h(m,u){m.specular.value.copy(u.specular),m.shininess.value=Math.max(u.shininess,1e-4)}function d(m,u){u.gradientMap&&(m.gradientMap.value=u.gradientMap)}function f(m,u){m.metalness.value=u.metalness,u.metalnessMap&&(m.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,m.metalnessMapTransform)),m.roughness.value=u.roughness,u.roughnessMap&&(m.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,m.roughnessMapTransform)),u.envMap&&(m.envMapIntensity.value=u.envMapIntensity)}function p(m,u,S){m.ior.value=u.ior,u.sheen>0&&(m.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),m.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(m.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,m.sheenColorMapTransform)),u.sheenRoughnessMap&&(m.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,m.sheenRoughnessMapTransform))),u.clearcoat>0&&(m.clearcoat.value=u.clearcoat,m.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(m.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,m.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(m.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Ot&&m.clearcoatNormalScale.value.negate())),u.dispersion>0&&(m.dispersion.value=u.dispersion),u.iridescence>0&&(m.iridescence.value=u.iridescence,m.iridescenceIOR.value=u.iridescenceIOR,m.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(m.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,m.iridescenceMapTransform)),u.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),u.transmission>0&&(m.transmission.value=u.transmission,m.transmissionSamplerMap.value=S.texture,m.transmissionSamplerSize.value.set(S.width,S.height),u.transmissionMap&&(m.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,m.transmissionMapTransform)),m.thickness.value=u.thickness,u.thicknessMap&&(m.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=u.attenuationDistance,m.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(m.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(m.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=u.specularIntensity,m.specularColor.value.copy(u.specularColor),u.specularColorMap&&(m.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,m.specularColorMapTransform)),u.specularIntensityMap&&(m.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,u){u.matcap&&(m.matcap.value=u.matcap)}function b(m,u){let S=e.get(u).light;m.referencePosition.value.setFromMatrixPosition(S.matrixWorld),m.nearDistance.value=S.shadow.camera.near,m.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Ag(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(S,M){let x=M.program;n.uniformBlockBinding(S,x)}function c(S,M){let x=s[S.id];x===void 0&&(g(S),x=h(S),s[S.id]=x,S.addEventListener("dispose",m));let E=M.program;n.updateUBOMapping(S,E);let R=e.render.frame;r[S.id]!==R&&(f(S),r[S.id]=R)}function h(S){let M=d();S.__bindingPointIndex=M;let x=i.createBuffer(),E=S.__size,R=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,E,R),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,x),x}function d(){for(let S=0;S<o;S++)if(a.indexOf(S)===-1)return a.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(S){let M=s[S.id],x=S.uniforms,E=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let R=0,C=x.length;R<C;R++){let A=Array.isArray(x[R])?x[R]:[x[R]];for(let _=0,v=A.length;_<v;_++){let I=A[_];if(p(I,R,_,E)===!0){let T=I.__offset,F=Array.isArray(I.value)?I.value:[I.value],L=0;for(let z=0;z<F.length;z++){let B=F[z],U=b(B);typeof B=="number"||typeof B=="boolean"?(I.__data[0]=B,i.bufferSubData(i.UNIFORM_BUFFER,T+L,I.__data)):B.isMatrix3?(I.__data[0]=B.elements[0],I.__data[1]=B.elements[1],I.__data[2]=B.elements[2],I.__data[3]=0,I.__data[4]=B.elements[3],I.__data[5]=B.elements[4],I.__data[6]=B.elements[5],I.__data[7]=0,I.__data[8]=B.elements[6],I.__data[9]=B.elements[7],I.__data[10]=B.elements[8],I.__data[11]=0):(B.toArray(I.__data,L),L+=U.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,T,I.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(S,M,x,E){let R=S.value,C=M+"_"+x;if(E[C]===void 0)return typeof R=="number"||typeof R=="boolean"?E[C]=R:E[C]=R.clone(),!0;{let A=E[C];if(typeof R=="number"||typeof R=="boolean"){if(A!==R)return E[C]=R,!0}else if(A.equals(R)===!1)return A.copy(R),!0}return!1}function g(S){let M=S.uniforms,x=0,E=16;for(let C=0,A=M.length;C<A;C++){let _=Array.isArray(M[C])?M[C]:[M[C]];for(let v=0,I=_.length;v<I;v++){let T=_[v],F=Array.isArray(T.value)?T.value:[T.value];for(let L=0,z=F.length;L<z;L++){let B=F[L],U=b(B),O=x%E,K=O%U.boundary,Z=O+K;x+=K,Z!==0&&E-Z<U.storage&&(x+=E-Z),T.__data=new Float32Array(U.storage/Float32Array.BYTES_PER_ELEMENT),T.__offset=x,x+=U.storage}}}let R=x%E;return R>0&&(x+=E-R),S.__size=x,S.__cache={},this}function b(S){let M={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(M.boundary=4,M.storage=4):S.isVector2?(M.boundary=8,M.storage=8):S.isVector3||S.isColor?(M.boundary=16,M.storage=12):S.isVector4?(M.boundary=16,M.storage=16):S.isMatrix3?(M.boundary=48,M.storage=48):S.isMatrix4?(M.boundary=64,M.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),M}function m(S){let M=S.target;M.removeEventListener("dispose",m);let x=a.indexOf(M.__bindingPointIndex);a.splice(x,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function u(){for(let S in s)i.deleteBuffer(s[S]);a=[],s={},r={}}return{bind:l,update:c,dispose:u}}var To=class{constructor(e={}){let{canvas:t=Eh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let g=new Uint32Array(4),b=new Int32Array(4),m=null,u=null,S=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Gn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let x=this,E=!1;this._outputColorSpace=Ft;let R=0,C=0,A=null,_=-1,v=null,I=new ut,T=new ut,F=null,L=new He(0),z=0,B=t.width,U=t.height,O=1,K=null,Z=null,ce=new ut(0,0,B,U),ye=new ut(0,0,B,U),ge=!1,ze=new fs,Ve=!1,j=!1,Q=new $e,pe=new G,De=new ut,Ee={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ye=!1;function Tt(){return A===null?O:1}let D=n;function ot(w,k){return t.getContext(w,k)}try{let w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",ae,!1),t.addEventListener("webglcontextrestored",fe,!1),t.addEventListener("webglcontextcreationerror",ee,!1),D===null){let k="webgl2";if(D=ot(k,w),D===null)throw ot(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let Fe,Ie,xe,ct,_e,ke,vt,ft,P,y,V,Y,$,X,we,re,ve,Me,ne,ue,Ce,Se,le,Oe;function N(){Fe=new q1(D),Fe.init(),Se=new Mg(D,Fe),Ie=new k1(D,Fe,e,Se),xe=new vg(D,Fe),Ie.reversedDepthBuffer&&f&&xe.buffers.depth.setReversed(!0),ct=new j1(D),_e=new og,ke=new yg(D,Fe,xe,_e,Ie,Se,ct),vt=new z1(x),ft=new W1(x),P=new $d(D),le=new N1(D,P),y=new X1(D,P,ct,le),V=new J1(D,y,P,ct),ne=new K1(D,Ie,ke),re=new B1(_e),Y=new ag(x,vt,ft,Fe,Ie,le,re),$=new Tg(x,_e),X=new lg,we=new mg(Fe),Me=new U1(x,vt,ft,xe,V,p,l),ve=new xg(x,V,Ie),Oe=new Ag(D,ct,Ie,xe),ue=new O1(D,Fe,ct),Ce=new Y1(D,Fe,ct),ct.programs=Y.programs,x.capabilities=Ie,x.extensions=Fe,x.properties=_e,x.renderLists=X,x.shadowMap=ve,x.state=xe,x.info=ct}N();let ie=new Ac(x,D);this.xr=ie,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let w=Fe.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=Fe.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return O},this.setPixelRatio=function(w){w!==void 0&&(O=w,this.setSize(B,U,!1))},this.getSize=function(w){return w.set(B,U)},this.setSize=function(w,k,W=!0){if(ie.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=w,U=k,t.width=Math.floor(w*O),t.height=Math.floor(k*O),W===!0&&(t.style.width=w+"px",t.style.height=k+"px"),this.setViewport(0,0,w,k)},this.getDrawingBufferSize=function(w){return w.set(B*O,U*O).floor()},this.setDrawingBufferSize=function(w,k,W){B=w,U=k,O=W,t.width=Math.floor(w*W),t.height=Math.floor(k*W),this.setViewport(0,0,w,k)},this.getCurrentViewport=function(w){return w.copy(I)},this.getViewport=function(w){return w.copy(ce)},this.setViewport=function(w,k,W,q){w.isVector4?ce.set(w.x,w.y,w.z,w.w):ce.set(w,k,W,q),xe.viewport(I.copy(ce).multiplyScalar(O).round())},this.getScissor=function(w){return w.copy(ye)},this.setScissor=function(w,k,W,q){w.isVector4?ye.set(w.x,w.y,w.z,w.w):ye.set(w,k,W,q),xe.scissor(T.copy(ye).multiplyScalar(O).round())},this.getScissorTest=function(){return ge},this.setScissorTest=function(w){xe.setScissorTest(ge=w)},this.setOpaqueSort=function(w){K=w},this.setTransparentSort=function(w){Z=w},this.getClearColor=function(w){return w.copy(Me.getClearColor())},this.setClearColor=function(){Me.setClearColor(...arguments)},this.getClearAlpha=function(){return Me.getClearAlpha()},this.setClearAlpha=function(){Me.setClearAlpha(...arguments)},this.clear=function(w=!0,k=!0,W=!0){let q=0;if(w){let H=!1;if(A!==null){let te=A.texture.format;H=te===Xa||te===qa||te===Wa}if(H){let te=A.texture.type,he=te===kt||te===sn||te===ms||te===gs||te===Va||te===Ga,me=Me.getClearColor(),de=Me.getClearAlpha(),Re=me.r,Pe=me.g,Te=me.b;he?(g[0]=Re,g[1]=Pe,g[2]=Te,g[3]=de,D.clearBufferuiv(D.COLOR,0,g)):(b[0]=Re,b[1]=Pe,b[2]=Te,b[3]=de,D.clearBufferiv(D.COLOR,0,b))}else q|=D.COLOR_BUFFER_BIT}k&&(q|=D.DEPTH_BUFFER_BIT),W&&(q|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ae,!1),t.removeEventListener("webglcontextrestored",fe,!1),t.removeEventListener("webglcontextcreationerror",ee,!1),Me.dispose(),X.dispose(),we.dispose(),_e.dispose(),vt.dispose(),ft.dispose(),V.dispose(),le.dispose(),Oe.dispose(),Y.dispose(),ie.dispose(),ie.removeEventListener("sessionstart",mn),ie.removeEventListener("sessionend",zc),di.stop()};function ae(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function fe(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let w=ct.autoReset,k=ve.enabled,W=ve.autoUpdate,q=ve.needsUpdate,H=ve.type;N(),ct.autoReset=w,ve.enabled=k,ve.autoUpdate=W,ve.needsUpdate=q,ve.type=H}function ee(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function J(w){let k=w.target;k.removeEventListener("dispose",J),be(k)}function be(w){Le(w),_e.remove(w)}function Le(w){let k=_e.get(w).programs;k!==void 0&&(k.forEach(function(W){Y.releaseProgram(W)}),w.isShaderMaterial&&Y.releaseShaderCache(w))}this.renderBufferDirect=function(w,k,W,q,H,te){k===null&&(k=Ee);let he=H.isMesh&&H.matrixWorld.determinant()<0,me=Pu(w,k,W,q,H);xe.setMaterial(q,he);let de=W.index,Re=1;if(q.wireframe===!0){if(de=y.getWireframeAttribute(W),de===void 0)return;Re=2}let Pe=W.drawRange,Te=W.attributes.position,Ge=Pe.start*Re,nt=(Pe.start+Pe.count)*Re;te!==null&&(Ge=Math.max(Ge,te.start*Re),nt=Math.min(nt,(te.start+te.count)*Re)),de!==null?(Ge=Math.max(Ge,0),nt=Math.min(nt,de.count)):Te!=null&&(Ge=Math.max(Ge,0),nt=Math.min(nt,Te.count));let dt=nt-Ge;if(dt<0||dt===1/0)return;le.setup(H,q,me,W,de);let rt,it=ue;if(de!==null&&(rt=P.get(de),it=Ce,it.setIndex(rt)),H.isMesh)q.wireframe===!0?(xe.setLineWidth(q.wireframeLinewidth*Tt()),it.setMode(D.LINES)):it.setMode(D.TRIANGLES);else if(H.isLine){let Ae=q.linewidth;Ae===void 0&&(Ae=1),xe.setLineWidth(Ae*Tt()),H.isLineSegments?it.setMode(D.LINES):H.isLineLoop?it.setMode(D.LINE_LOOP):it.setMode(D.LINE_STRIP)}else H.isPoints?it.setMode(D.POINTS):H.isSprite&&it.setMode(D.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)os("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),it.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(Fe.get("WEBGL_multi_draw"))it.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let Ae=H._multiDrawStarts,lt=H._multiDrawCounts,Je=H._multiDrawCount,Yt=de?P.get(de).bytesPerElement:1,zi=_e.get(q).currentProgram.getUniforms();for(let jt=0;jt<Je;jt++)zi.setValue(D,"_gl_DrawID",jt),it.render(Ae[jt]/Yt,lt[jt])}else if(H.isInstancedMesh)it.renderInstances(Ge,dt,H.count);else if(W.isInstancedBufferGeometry){let Ae=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,lt=Math.min(W.instanceCount,Ae);it.renderInstances(Ge,dt,lt)}else it.render(Ge,dt)};function st(w,k,W){w.transparent===!0&&w.side===Wt&&w.forceSinglePass===!1?(w.side=Ot,w.needsUpdate=!0,xr(w,k,W),w.side=Nn,w.needsUpdate=!0,xr(w,k,W),w.side=Wt):xr(w,k,W)}this.compile=function(w,k,W=null){W===null&&(W=w),u=we.get(W),u.init(k),M.push(u),W.traverseVisible(function(H){H.isLight&&H.layers.test(k.layers)&&(u.pushLight(H),H.castShadow&&u.pushShadow(H))}),w!==W&&w.traverseVisible(function(H){H.isLight&&H.layers.test(k.layers)&&(u.pushLight(H),H.castShadow&&u.pushShadow(H))}),u.setupLights();let q=new Set;return w.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let te=H.material;if(te)if(Array.isArray(te))for(let he=0;he<te.length;he++){let me=te[he];st(me,W,H),q.add(me)}else st(te,W,H),q.add(te)}),u=M.pop(),q},this.compileAsync=function(w,k,W=null){let q=this.compile(w,k,W);return new Promise(H=>{function te(){if(q.forEach(function(he){_e.get(he).currentProgram.isReady()&&q.delete(he)}),q.size===0){H(w);return}setTimeout(te,10)}Fe.get("KHR_parallel_shader_compile")!==null?te():setTimeout(te,10)})};let Qe=null;function Tn(w){Qe&&Qe(w)}function mn(){di.stop()}function zc(){di.start()}let di=new $h;di.setAnimationLoop(Tn),typeof self<"u"&&di.setContext(self),this.setAnimationLoop=function(w){Qe=w,ie.setAnimationLoop(w),w===null?di.stop():di.start()},ie.addEventListener("sessionstart",mn),ie.addEventListener("sessionend",zc),this.render=function(w,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),ie.enabled===!0&&ie.isPresenting===!0&&(ie.cameraAutoUpdate===!0&&ie.updateCamera(k),k=ie.getCamera()),w.isScene===!0&&w.onBeforeRender(x,w,k,A),u=we.get(w,M.length),u.init(k),M.push(u),Q.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),ze.setFromProjectionMatrix(Q,hn,k.reversedDepth),j=this.localClippingEnabled,Ve=re.init(this.clippingPlanes,j),m=X.get(w,S.length),m.init(),S.push(m),ie.enabled===!0&&ie.isPresenting===!0){let te=x.xr.getDepthSensingMesh();te!==null&&Bo(te,k,-1/0,x.sortObjects)}Bo(w,k,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(K,Z),Ye=ie.enabled===!1||ie.isPresenting===!1||ie.hasDepthSensing()===!1,Ye&&Me.addToRenderList(m,w),this.info.render.frame++,Ve===!0&&re.beginShadows();let W=u.state.shadowsArray;ve.render(W,w,k),Ve===!0&&re.endShadows(),this.info.autoReset===!0&&this.info.reset();let q=m.opaque,H=m.transmissive;if(u.setupLights(),k.isArrayCamera){let te=k.cameras;if(H.length>0)for(let he=0,me=te.length;he<me;he++){let de=te[he];Vc(q,H,w,de)}Ye&&Me.render(w);for(let he=0,me=te.length;he<me;he++){let de=te[he];Hc(m,w,de,de.viewport)}}else H.length>0&&Vc(q,H,w,k),Ye&&Me.render(w),Hc(m,w,k);A!==null&&C===0&&(ke.updateMultisampleRenderTarget(A),ke.updateRenderTargetMipmap(A)),w.isScene===!0&&w.onAfterRender(x,w,k),le.resetDefaultState(),_=-1,v=null,M.pop(),M.length>0?(u=M[M.length-1],Ve===!0&&re.setGlobalState(x.clippingPlanes,u.state.camera)):u=null,S.pop(),S.length>0?m=S[S.length-1]:m=null};function Bo(w,k,W,q){if(w.visible===!1)return;if(w.layers.test(k.layers)){if(w.isGroup)W=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(k);else if(w.isLight)u.pushLight(w),w.castShadow&&u.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||ze.intersectsSprite(w)){q&&De.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Q);let he=V.update(w),me=w.material;me.visible&&m.push(w,he,me,W,De.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||ze.intersectsObject(w))){let he=V.update(w),me=w.material;if(q&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),De.copy(w.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),De.copy(he.boundingSphere.center)),De.applyMatrix4(w.matrixWorld).applyMatrix4(Q)),Array.isArray(me)){let de=he.groups;for(let Re=0,Pe=de.length;Re<Pe;Re++){let Te=de[Re],Ge=me[Te.materialIndex];Ge&&Ge.visible&&m.push(w,he,Ge,W,De.z,Te)}}else me.visible&&m.push(w,he,me,W,De.z,null)}}let te=w.children;for(let he=0,me=te.length;he<me;he++)Bo(te[he],k,W,q)}function Hc(w,k,W,q){let H=w.opaque,te=w.transmissive,he=w.transparent;u.setupLightsView(W),Ve===!0&&re.setGlobalState(x.clippingPlanes,W),q&&xe.viewport(I.copy(q)),H.length>0&&br(H,k,W),te.length>0&&br(te,k,W),he.length>0&&br(he,k,W),xe.buffers.depth.setTest(!0),xe.buffers.depth.setMask(!0),xe.buffers.color.setMask(!0),xe.setPolygonOffset(!1)}function Vc(w,k,W,q){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[q.id]===void 0&&(u.state.transmissionRenderTarget[q.id]=new St(1,1,{generateMipmaps:!0,type:Fe.has("EXT_color_buffer_half_float")||Fe.has("EXT_color_buffer_float")?Bt:kt,minFilter:fn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ke.workingColorSpace}));let te=u.state.transmissionRenderTarget[q.id],he=q.viewport||I;te.setSize(he.z*x.transmissionResolutionScale,he.w*x.transmissionResolutionScale);let me=x.getRenderTarget(),de=x.getActiveCubeFace(),Re=x.getActiveMipmapLevel();x.setRenderTarget(te),x.getClearColor(L),z=x.getClearAlpha(),z<1&&x.setClearColor(16777215,.5),x.clear(),Ye&&Me.render(W);let Pe=x.toneMapping;x.toneMapping=Gn;let Te=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),u.setupLightsView(q),Ve===!0&&re.setGlobalState(x.clippingPlanes,q),br(w,W,q),ke.updateMultisampleRenderTarget(te),ke.updateRenderTargetMipmap(te),Fe.has("WEBGL_multisampled_render_to_texture")===!1){let Ge=!1;for(let nt=0,dt=k.length;nt<dt;nt++){let rt=k[nt],it=rt.object,Ae=rt.geometry,lt=rt.material,Je=rt.group;if(lt.side===Wt&&it.layers.test(q.layers)){let Yt=lt.side;lt.side=Ot,lt.needsUpdate=!0,Gc(it,W,q,Ae,lt,Je),lt.side=Yt,lt.needsUpdate=!0,Ge=!0}}Ge===!0&&(ke.updateMultisampleRenderTarget(te),ke.updateRenderTargetMipmap(te))}x.setRenderTarget(me,de,Re),x.setClearColor(L,z),Te!==void 0&&(q.viewport=Te),x.toneMapping=Pe}function br(w,k,W){let q=k.isScene===!0?k.overrideMaterial:null;for(let H=0,te=w.length;H<te;H++){let he=w[H],me=he.object,de=he.geometry,Re=he.group,Pe=he.material;Pe.allowOverride===!0&&q!==null&&(Pe=q),me.layers.test(W.layers)&&Gc(me,k,W,de,Pe,Re)}}function Gc(w,k,W,q,H,te){w.onBeforeRender(x,k,W,q,H,te),w.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),H.onBeforeRender(x,k,W,q,w,te),H.transparent===!0&&H.side===Wt&&H.forceSinglePass===!1?(H.side=Ot,H.needsUpdate=!0,x.renderBufferDirect(W,k,q,H,w,te),H.side=Nn,H.needsUpdate=!0,x.renderBufferDirect(W,k,q,H,w,te),H.side=Wt):x.renderBufferDirect(W,k,q,H,w,te),w.onAfterRender(x,k,W,q,H,te)}function xr(w,k,W){k.isScene!==!0&&(k=Ee);let q=_e.get(w),H=u.state.lights,te=u.state.shadowsArray,he=H.state.version,me=Y.getParameters(w,H.state,te,k,W),de=Y.getProgramCacheKey(me),Re=q.programs;q.environment=w.isMeshStandardMaterial?k.environment:null,q.fog=k.fog,q.envMap=(w.isMeshStandardMaterial?ft:vt).get(w.envMap||q.environment),q.envMapRotation=q.environment!==null&&w.envMap===null?k.environmentRotation:w.envMapRotation,Re===void 0&&(w.addEventListener("dispose",J),Re=new Map,q.programs=Re);let Pe=Re.get(de);if(Pe!==void 0){if(q.currentProgram===Pe&&q.lightsStateVersion===he)return qc(w,me),Pe}else me.uniforms=Y.getUniforms(w),w.onBeforeCompile(me,x),Pe=Y.acquireProgram(me,de),Re.set(de,Pe),q.uniforms=me.uniforms;let Te=q.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Te.clippingPlanes=re.uniform),qc(w,me),q.needsLights=Lu(w),q.lightsStateVersion=he,q.needsLights&&(Te.ambientLightColor.value=H.state.ambient,Te.lightProbe.value=H.state.probe,Te.directionalLights.value=H.state.directional,Te.directionalLightShadows.value=H.state.directionalShadow,Te.spotLights.value=H.state.spot,Te.spotLightShadows.value=H.state.spotShadow,Te.rectAreaLights.value=H.state.rectArea,Te.ltc_1.value=H.state.rectAreaLTC1,Te.ltc_2.value=H.state.rectAreaLTC2,Te.pointLights.value=H.state.point,Te.pointLightShadows.value=H.state.pointShadow,Te.hemisphereLights.value=H.state.hemi,Te.directionalShadowMap.value=H.state.directionalShadowMap,Te.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Te.spotShadowMap.value=H.state.spotShadowMap,Te.spotLightMatrix.value=H.state.spotLightMatrix,Te.spotLightMap.value=H.state.spotLightMap,Te.pointShadowMap.value=H.state.pointShadowMap,Te.pointShadowMatrix.value=H.state.pointShadowMatrix),q.currentProgram=Pe,q.uniformsList=null,Pe}function Wc(w){if(w.uniformsList===null){let k=w.currentProgram.getUniforms();w.uniformsList=vs.seqWithValue(k.seq,w.uniforms)}return w.uniformsList}function qc(w,k){let W=_e.get(w);W.outputColorSpace=k.outputColorSpace,W.batching=k.batching,W.batchingColor=k.batchingColor,W.instancing=k.instancing,W.instancingColor=k.instancingColor,W.instancingMorph=k.instancingMorph,W.skinning=k.skinning,W.morphTargets=k.morphTargets,W.morphNormals=k.morphNormals,W.morphColors=k.morphColors,W.morphTargetsCount=k.morphTargetsCount,W.numClippingPlanes=k.numClippingPlanes,W.numIntersection=k.numClipIntersection,W.vertexAlphas=k.vertexAlphas,W.vertexTangents=k.vertexTangents,W.toneMapping=k.toneMapping}function Pu(w,k,W,q,H){k.isScene!==!0&&(k=Ee),ke.resetTextureUnits();let te=k.fog,he=q.isMeshStandardMaterial?k.environment:null,me=A===null?x.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:On,de=(q.isMeshStandardMaterial?ft:vt).get(q.envMap||he),Re=q.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Pe=!!W.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Te=!!W.morphAttributes.position,Ge=!!W.morphAttributes.normal,nt=!!W.morphAttributes.color,dt=Gn;q.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(dt=x.toneMapping);let rt=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,it=rt!==void 0?rt.length:0,Ae=_e.get(q),lt=u.state.lights;if(Ve===!0&&(j===!0||w!==v)){let Lt=w===v&&q.id===_;re.setState(q,w,Lt)}let Je=!1;q.version===Ae.__version?(Ae.needsLights&&Ae.lightsStateVersion!==lt.state.version||Ae.outputColorSpace!==me||H.isBatchedMesh&&Ae.batching===!1||!H.isBatchedMesh&&Ae.batching===!0||H.isBatchedMesh&&Ae.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&Ae.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&Ae.instancing===!1||!H.isInstancedMesh&&Ae.instancing===!0||H.isSkinnedMesh&&Ae.skinning===!1||!H.isSkinnedMesh&&Ae.skinning===!0||H.isInstancedMesh&&Ae.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Ae.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Ae.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Ae.instancingMorph===!1&&H.morphTexture!==null||Ae.envMap!==de||q.fog===!0&&Ae.fog!==te||Ae.numClippingPlanes!==void 0&&(Ae.numClippingPlanes!==re.numPlanes||Ae.numIntersection!==re.numIntersection)||Ae.vertexAlphas!==Re||Ae.vertexTangents!==Pe||Ae.morphTargets!==Te||Ae.morphNormals!==Ge||Ae.morphColors!==nt||Ae.toneMapping!==dt||Ae.morphTargetsCount!==it)&&(Je=!0):(Je=!0,Ae.__version=q.version);let Yt=Ae.currentProgram;Je===!0&&(Yt=xr(q,k,H));let zi=!1,jt=!1,Cs=!1,ht=Yt.getUniforms(),$t=Ae.uniforms;if(xe.useProgram(Yt.program)&&(zi=!0,jt=!0,Cs=!0),q.id!==_&&(_=q.id,jt=!0),zi||v!==w){xe.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),ht.setValue(D,"projectionMatrix",w.projectionMatrix),ht.setValue(D,"viewMatrix",w.matrixWorldInverse);let Ht=ht.map.cameraPosition;Ht!==void 0&&Ht.setValue(D,pe.setFromMatrixPosition(w.matrixWorld)),Ie.logarithmicDepthBuffer&&ht.setValue(D,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&ht.setValue(D,"isOrthographic",w.isOrthographicCamera===!0),v!==w&&(v=w,jt=!0,Cs=!0)}if(H.isSkinnedMesh){ht.setOptional(D,H,"bindMatrix"),ht.setOptional(D,H,"bindMatrixInverse");let Lt=H.skeleton;Lt&&(Lt.boneTexture===null&&Lt.computeBoneTexture(),ht.setValue(D,"boneTexture",Lt.boneTexture,ke))}H.isBatchedMesh&&(ht.setOptional(D,H,"batchingTexture"),ht.setValue(D,"batchingTexture",H._matricesTexture,ke),ht.setOptional(D,H,"batchingIdTexture"),ht.setValue(D,"batchingIdTexture",H._indirectTexture,ke),ht.setOptional(D,H,"batchingColorTexture"),H._colorsTexture!==null&&ht.setValue(D,"batchingColorTexture",H._colorsTexture,ke));let en=W.morphAttributes;if((en.position!==void 0||en.normal!==void 0||en.color!==void 0)&&ne.update(H,W,Yt),(jt||Ae.receiveShadow!==H.receiveShadow)&&(Ae.receiveShadow=H.receiveShadow,ht.setValue(D,"receiveShadow",H.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&($t.envMap.value=de,$t.flipEnvMap.value=de.isCubeTexture&&de.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&k.environment!==null&&($t.envMapIntensity.value=k.environmentIntensity),jt&&(ht.setValue(D,"toneMappingExposure",x.toneMappingExposure),Ae.needsLights&&Du($t,Cs),te&&q.fog===!0&&$.refreshFogUniforms($t,te),$.refreshMaterialUniforms($t,q,O,U,u.state.transmissionRenderTarget[w.id]),vs.upload(D,Wc(Ae),$t,ke)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(vs.upload(D,Wc(Ae),$t,ke),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&ht.setValue(D,"center",H.center),ht.setValue(D,"modelViewMatrix",H.modelViewMatrix),ht.setValue(D,"normalMatrix",H.normalMatrix),ht.setValue(D,"modelMatrix",H.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let Lt=q.uniformsGroups;for(let Ht=0,zo=Lt.length;Ht<zo;Ht++){let fi=Lt[Ht];Oe.update(fi,Yt),Oe.bind(fi,Yt)}}return Yt}function Du(w,k){w.ambientLightColor.needsUpdate=k,w.lightProbe.needsUpdate=k,w.directionalLights.needsUpdate=k,w.directionalLightShadows.needsUpdate=k,w.pointLights.needsUpdate=k,w.pointLightShadows.needsUpdate=k,w.spotLights.needsUpdate=k,w.spotLightShadows.needsUpdate=k,w.rectAreaLights.needsUpdate=k,w.hemisphereLights.needsUpdate=k}function Lu(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(w,k,W){let q=_e.get(w);q.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),_e.get(w.texture).__webglTexture=k,_e.get(w.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:W,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,k){let W=_e.get(w);W.__webglFramebuffer=k,W.__useDefaultFramebuffer=k===void 0};let Fu=D.createFramebuffer();this.setRenderTarget=function(w,k=0,W=0){A=w,R=k,C=W;let q=!0,H=null,te=!1,he=!1;if(w){let de=_e.get(w);if(de.__useDefaultFramebuffer!==void 0)xe.bindFramebuffer(D.FRAMEBUFFER,null),q=!1;else if(de.__webglFramebuffer===void 0)ke.setupRenderTarget(w);else if(de.__hasExternalTextures)ke.rebindTextures(w,_e.get(w.texture).__webglTexture,_e.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Te=w.depthTexture;if(de.__boundDepthTexture!==Te){if(Te!==null&&_e.has(Te)&&(w.width!==Te.image.width||w.height!==Te.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");ke.setupDepthRenderbuffer(w)}}let Re=w.texture;(Re.isData3DTexture||Re.isDataArrayTexture||Re.isCompressedArrayTexture)&&(he=!0);let Pe=_e.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Pe[k])?H=Pe[k][W]:H=Pe[k],te=!0):w.samples>0&&ke.useMultisampledRTT(w)===!1?H=_e.get(w).__webglMultisampledFramebuffer:Array.isArray(Pe)?H=Pe[W]:H=Pe,I.copy(w.viewport),T.copy(w.scissor),F=w.scissorTest}else I.copy(ce).multiplyScalar(O).floor(),T.copy(ye).multiplyScalar(O).floor(),F=ge;if(W!==0&&(H=Fu),xe.bindFramebuffer(D.FRAMEBUFFER,H)&&q&&xe.drawBuffers(w,H),xe.viewport(I),xe.scissor(T),xe.setScissorTest(F),te){let de=_e.get(w.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+k,de.__webglTexture,W)}else if(he){let de=k;for(let Re=0;Re<w.textures.length;Re++){let Pe=_e.get(w.textures[Re]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+Re,Pe.__webglTexture,W,de)}}else if(w!==null&&W!==0){let de=_e.get(w.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,de.__webglTexture,W)}_=-1},this.readRenderTargetPixels=function(w,k,W,q,H,te,he,me=0){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let de=_e.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&he!==void 0&&(de=de[he]),de){xe.bindFramebuffer(D.FRAMEBUFFER,de);try{let Re=w.textures[me],Pe=Re.format,Te=Re.type;if(!Ie.textureFormatReadable(Pe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ie.textureTypeReadable(Te)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=w.width-q&&W>=0&&W<=w.height-H&&(w.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+me),D.readPixels(k,W,q,H,Se.convert(Pe),Se.convert(Te),te))}finally{let Re=A!==null?_e.get(A).__webglFramebuffer:null;xe.bindFramebuffer(D.FRAMEBUFFER,Re)}}},this.readRenderTargetPixelsAsync=async function(w,k,W,q,H,te,he,me=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let de=_e.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&he!==void 0&&(de=de[he]),de)if(k>=0&&k<=w.width-q&&W>=0&&W<=w.height-H){xe.bindFramebuffer(D.FRAMEBUFFER,de);let Re=w.textures[me],Pe=Re.format,Te=Re.type;if(!Ie.textureFormatReadable(Pe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ie.textureTypeReadable(Te))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ge=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Ge),D.bufferData(D.PIXEL_PACK_BUFFER,te.byteLength,D.STREAM_READ),w.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+me),D.readPixels(k,W,q,H,Se.convert(Pe),Se.convert(Te),0);let nt=A!==null?_e.get(A).__webglFramebuffer:null;xe.bindFramebuffer(D.FRAMEBUFFER,nt);let dt=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Th(D,dt,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Ge),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,te),D.deleteBuffer(Ge),D.deleteSync(dt),te}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,k=null,W=0){let q=Math.pow(2,-W),H=Math.floor(w.image.width*q),te=Math.floor(w.image.height*q),he=k!==null?k.x:0,me=k!==null?k.y:0;ke.setTexture2D(w,0),D.copyTexSubImage2D(D.TEXTURE_2D,W,0,0,he,me,H,te),xe.unbindTexture()};let Uu=D.createFramebuffer(),Nu=D.createFramebuffer();this.copyTextureToTexture=function(w,k,W=null,q=null,H=0,te=null){te===null&&(H!==0?(os("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),te=H,H=0):te=0);let he,me,de,Re,Pe,Te,Ge,nt,dt,rt=w.isCompressedTexture?w.mipmaps[te]:w.image;if(W!==null)he=W.max.x-W.min.x,me=W.max.y-W.min.y,de=W.isBox3?W.max.z-W.min.z:1,Re=W.min.x,Pe=W.min.y,Te=W.isBox3?W.min.z:0;else{let en=Math.pow(2,-H);he=Math.floor(rt.width*en),me=Math.floor(rt.height*en),w.isDataArrayTexture?de=rt.depth:w.isData3DTexture?de=Math.floor(rt.depth*en):de=1,Re=0,Pe=0,Te=0}q!==null?(Ge=q.x,nt=q.y,dt=q.z):(Ge=0,nt=0,dt=0);let it=Se.convert(k.format),Ae=Se.convert(k.type),lt;k.isData3DTexture?(ke.setTexture3D(k,0),lt=D.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(ke.setTexture2DArray(k,0),lt=D.TEXTURE_2D_ARRAY):(ke.setTexture2D(k,0),lt=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,k.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,k.unpackAlignment);let Je=D.getParameter(D.UNPACK_ROW_LENGTH),Yt=D.getParameter(D.UNPACK_IMAGE_HEIGHT),zi=D.getParameter(D.UNPACK_SKIP_PIXELS),jt=D.getParameter(D.UNPACK_SKIP_ROWS),Cs=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,rt.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,rt.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Re),D.pixelStorei(D.UNPACK_SKIP_ROWS,Pe),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Te);let ht=w.isDataArrayTexture||w.isData3DTexture,$t=k.isDataArrayTexture||k.isData3DTexture;if(w.isDepthTexture){let en=_e.get(w),Lt=_e.get(k),Ht=_e.get(en.__renderTarget),zo=_e.get(Lt.__renderTarget);xe.bindFramebuffer(D.READ_FRAMEBUFFER,Ht.__webglFramebuffer),xe.bindFramebuffer(D.DRAW_FRAMEBUFFER,zo.__webglFramebuffer);for(let fi=0;fi<de;fi++)ht&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,_e.get(w).__webglTexture,H,Te+fi),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,_e.get(k).__webglTexture,te,dt+fi)),D.blitFramebuffer(Re,Pe,he,me,Ge,nt,he,me,D.DEPTH_BUFFER_BIT,D.NEAREST);xe.bindFramebuffer(D.READ_FRAMEBUFFER,null),xe.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(H!==0||w.isRenderTargetTexture||_e.has(w)){let en=_e.get(w),Lt=_e.get(k);xe.bindFramebuffer(D.READ_FRAMEBUFFER,Uu),xe.bindFramebuffer(D.DRAW_FRAMEBUFFER,Nu);for(let Ht=0;Ht<de;Ht++)ht?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,en.__webglTexture,H,Te+Ht):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,en.__webglTexture,H),$t?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Lt.__webglTexture,te,dt+Ht):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Lt.__webglTexture,te),H!==0?D.blitFramebuffer(Re,Pe,he,me,Ge,nt,he,me,D.COLOR_BUFFER_BIT,D.NEAREST):$t?D.copyTexSubImage3D(lt,te,Ge,nt,dt+Ht,Re,Pe,he,me):D.copyTexSubImage2D(lt,te,Ge,nt,Re,Pe,he,me);xe.bindFramebuffer(D.READ_FRAMEBUFFER,null),xe.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else $t?w.isDataTexture||w.isData3DTexture?D.texSubImage3D(lt,te,Ge,nt,dt,he,me,de,it,Ae,rt.data):k.isCompressedArrayTexture?D.compressedTexSubImage3D(lt,te,Ge,nt,dt,he,me,de,it,rt.data):D.texSubImage3D(lt,te,Ge,nt,dt,he,me,de,it,Ae,rt):w.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,te,Ge,nt,he,me,it,Ae,rt.data):w.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,te,Ge,nt,rt.width,rt.height,it,rt.data):D.texSubImage2D(D.TEXTURE_2D,te,Ge,nt,he,me,it,Ae,rt);D.pixelStorei(D.UNPACK_ROW_LENGTH,Je),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Yt),D.pixelStorei(D.UNPACK_SKIP_PIXELS,zi),D.pixelStorei(D.UNPACK_SKIP_ROWS,jt),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Cs),te===0&&k.generateMipmaps&&D.generateMipmap(lt),xe.unbindTexture()},this.initRenderTarget=function(w){_e.get(w).__webglFramebuffer===void 0&&ke.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?ke.setTextureCube(w,0):w.isData3DTexture?ke.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?ke.setTexture2DArray(w,0):ke.setTexture2D(w,0),xe.unbindTexture()},this.resetState=function(){R=0,C=0,A=null,xe.reset(),le.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return hn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ke._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ke._getUnpackColorSpace()}};function su(i,e,t,n=[],s=null,r=0){function a(A){return Array.isArray(A)&&A.length===2&&Array.from(A).every(Number.isFinite)}let o=A=>Array.isArray(A)&&A.length===4&&Array.from(A).every(Number.isFinite)&&A[0]<=A[2]&&A[1]<=A[3];if(!o(i)||!a(e)||!a(t)||Math.min(...t)<=0||!Array.isArray(n)||!Array.from(n).every(o)||s!==null&&!a(s)||!Number.isFinite(r)||r<0)throw new RangeError("Expected finite bounds, positive half extents and nonnegative resistance");let[l,c]=t,h=Math.ceil(i[0]+l),d=Math.ceil(i[1]+c),f=Math.floor(i[2]-l),p=Math.floor(i[3]-c);if(f<h||p<d)return null;let g=s?r:0,[b,m]=e.map((A,_)=>s?A/(1+g)+s[_]*(g/(1+g)):A),u=Math.min(f,Math.max(h,Math.round(b))),S=Math.min(p,Math.max(d,Math.round(m))),M=(A,_)=>!n.some(([v,I,T,F])=>A>v-l&&A<T+l&&_>I-c&&_<F+c);if(M(u,S))return[u,S];let x=new Set([u]),E=new Set([S]);for(let[A,_,v,I]of n)x.add(Math.floor(A-l)).add(Math.ceil(v+l)),E.add(Math.floor(_-c)).add(Math.ceil(I+c));let R=null,C=1/0;for(let A of x)if(!(A<h||A>f))for(let _ of E){if(_<d||_>p)continue;let v=(A-b)**2+(_-m)**2;v<C&&M(A,_)&&(R=[A,_],C=v)}return R}function Rg(i,e,t,n){let{parts:s,camera:r}=i,a=new $e().multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),o=new $e,l=e,c=t,h=0,d=0;function f(b){if(!b.isMesh)return;let m=b.geometry;m.boundingBox||m.computeBoundingBox();let{min:u,max:S}=m.boundingBox,M=o.multiplyMatrices(a,b.matrixWorld).elements;for(let x=0;x<8;x++){let E=x&1?S.x:u.x,R=x&2?S.y:u.y,C=x&4?S.z:u.z,A=M[3]*E+M[7]*R+M[11]*C+M[15];if(A<r.near){l=c=0,h=e,d=t;return}let _=e*.5*(1+(M[0]*E+M[4]*R+M[8]*C+M[12])/A),v=t*.5*(1-(M[1]*E+M[5]*R+M[9]*C+M[13])/A);l=Math.min(l,_),c=Math.min(c,v),h=Math.max(h,_),d=Math.max(d,v)}}s.cart.traverseVisible(f);let p=[];function g(){h>l&&d>c&&p.push([l,c,h,d]),l=e,c=t,h=d=0}return n||g(),s.cargo.traverseVisible(f),g(),p}var Cg=["job","timer","tools","compare","stick","center","use","jump","shortcuts","toast","hint","prompt"],Ms=class{reset(){this.old=null,this.id=null,this.last=null}place(e,t,n,s,r){let a=[];for(let F of Cg){let{left:L,top:z,right:B,bottom:U}=document.getElementById(F).getBoundingClientRect();B>L&&U>z&&a.push([L,z,B,U])}a.push(...Rg(t,s,r,e.game.carrying));let o=e.game.goal,l=[o.key,o.kind,s,r].join("/");this.id!==l&&this.reset(),this.id=l;let c=[n.x,n.y],h=Math.min(s,r),d=this.old?Math.hypot(c[0]-this.old[0],c[1]-this.old[1])/h:0,f=Math.max(.16,1.15-1.87*d),p=h<680,g=p?[45,20]:[63,48],b=e.game.tick,m=Math.max(0,b-(this.last??b)),u=h*Math.min(1,Math.max(.009,4.5*m/120)),[S,M]=g,x=h*.36,E=[Math.max(0,c[0]-x-S),Math.max(0,c[1]-x-M),Math.min(s,c[0]+x+S),Math.min(r,c[1]+x+M)];this.old&&(E[0]=Math.max(E[0],this.old[0]-u-S),E[1]=Math.max(E[1],this.old[1]-u-M),E[2]=Math.min(E[2],this.old[0]+u+S),E[3]=Math.min(E[3],this.old[1]+u+M));let R=E[2]<E[0]||E[3]<E[1]?null:su(E,c,g,a,this.old,f);if(!R)return null;this.last=b,this.old=R;let[C,A]=R,[_,v,I]=t.project(o.x,o.key==="B"?.82:1.266,o.z),T=n.angle;if(I){let F=(_+1)*s*.5-C,L=(1-v)*r*.5-A;Math.hypot(F,L)>6&&(T=Math.atan2(-F,L))}return{...n,x:C,y:A,angle:T,edge:!0,compact:p}}};var se=i=>document.getElementById(i),Ne=(i,e)=>{i.textContent!==e&&(i.textContent=e)},ru=(i,e,t)=>Math.min(t,Math.max(e,i)),Ig={keyboard:[["WASD","Drive"],["Space","Jump"],["E","Handle parcel"],["Drag","Look"],["C","Face target"],["Arrows","Drive"],["J / L","Turn camera"],["I / K","Tilt camera"],["Shift","Drive slowly"],["P / Esc","Pause"],["R","Restart"],["B","Compare lighting"],["G","Race previous run"],["H","Toggle guide"],["F","Fullscreen"]],touch:[["Left stick","Drive"],["Up arrow","Jump"],["Box","Handle parcel"],["Drag scene","Look"],["Crosshair","Face target"],["Pause","Settings and retry"]],gamepad:[["Left stick","Drive"],["A","Jump"],["X","Handle parcel"],["Right stick","Look"],["RB","Face target"],["Menu","Pause"],["D-pad","Navigate settings"],["A / B","Select or close"]]},Cc={jump:"Jump",bridge:"Bridge"};function au(i){let e=Ig[i];for(let[t,n]of[["learn",4],["shortcuts",5],["controls",e.length]]){let s=document.createDocumentFragment();for(let[r,a]of e.slice(0,n)){let o=document.createElement(t==="controls"?"div":"span");if(t==="controls"){let l=document.createElement("dt"),c=document.createElement("dd");l.textContent=a,c.textContent=r,o.append(l,c)}else{let l=document.createElement("kbd");l.textContent=r,o.append(l,a)}s.appendChild(o)}se(t).replaceChildren(s)}se("prompt").firstElementChild.textContent=i==="gamepad"?"X":"E"}function ou(i,e,t,n){let s=i.game,r=s.cross,a=i.drive;se("receipt").hidden=!1,Ne(se("time"),Ar(s.seconds)),Ne(se("stamp"),a?"Demo complete":"Delivered"),Ne(se("record"),a?"Scripted example \xB7 no record saved":t?"New best on the "+Cc[r].toLowerCase()+" route":"Try the "+(r==="bridge"?"jump":"bridge")+" route next"),Ne(se("taken"),Cc[r]||"Direct"),Ne(se("jumps"),String(s.boosts)),Ne(se("falls"),String(s.misses));for(let[o,l]of[["fast","jump"],["easy","bridge"]])Ne(se(o),e[l]?Ar(e[l]/Hi):"\u2014");Ne(se("retry").firstElementChild,a?"Start run":"Drive again"),se("race").hidden=!n||!!a,Ne(se("announce"),(a?"Demo complete. ":"Delivered. ")+s.seconds.toFixed(2)+" seconds."),se("retry").focus({preventScroll:!0})}function Ic(i){if(i.phase==="reset")return["\u21BA","Recovery","Back to checkpoint"];if(i.phase==="loading")return["01","Arrivals","Loading parcel"];if(i.phase==="sending"||i.phase==="done")return["02","Dispatch","Parcel delivered"];switch(i.goal.key){case"01":return["01","Arrivals","Collect the parcel"];case"A":return["A","Sorting","Drive through A"];case"B":return["B","Transfer",i.x>2.5?"Cross the bridge":"Jump or take the bridge"];case"C":return["C","Sorting","Drive through C"];default:return["02","Dispatch","Deliver the parcel"]}}function Pg(i,e,t){let n=i.game,s=n.goal,r=Math.hypot(s.x-n.x,s.z-n.z),a=s.key==="B"?.82:1.266,[o,l,c]=e.project(s.x,a,s.z),h=t.w,d=t.h,f=o*h/2,p=-l*d/2;if(!c){let E=s.x-n.x,R=s.z-n.z;f=(E*Math.cos(i.yaw)-R*Math.sin(i.yaw))*h,p=(E*Math.sin(i.yaw)+R*Math.cos(i.yaw))*d*.63}(!Number.isFinite(f)||!Number.isFinite(p))&&(f=0,p=d);let g=Math.max(1,h*.5-t.inset),b=d/2-t.top,m=d/2-t.bottom,u=Math.max(1,Math.abs(f)/g,-p/Math.max(1,b),p/Math.max(1,m)),S=!c||u>1;if(S&&!c&&u===1){let E=Math.max(1,Math.abs(f)/g+Math.abs(p)/Math.max(1,m));f/=E,p=m}let M=ru(h/2+f/u,t.inset,h-t.inset),x=ru(d/2+p/u-(S?0:42),t.top,Math.max(t.top,d-t.bottom));return{x:M,y:x,edge:S,angle:S?Math.atan2(-f,p):0,distance:r}}var Dg=new Ms;function cu(i,e,t,n,s,r,a=Dg){let o=i.game,l=o.goal,[c,h,d]=Ic(o),f=!!i.drive,p=n==="touch",g=innerWidth<=780&&innerHeight>540,b=innerHeight<=540,m=!o.busy&&o.near&&o.grounded;se("prompt").hidden=!m||!!t.auto;let u=o.phase==="deliver",S=o.phase==="reset";se("use").classList.toggle("near",m),Ne(se("prompt").lastElementChild,u?"Deliver parcel":"Load parcel"),Ne(se("badge"),c),Ne(se("leg"),f?"Demo \xB7 "+Cc[i.route]:h),Ne(se("jobLabel"),d),document.body.toggleAttribute("data-cool",["C","02"].includes(c)||l.kind==="Take the bridge"),se("timer").hidden=!t.clock&&!f;let M=Ar(o.seconds);Ne(se("timer").firstChild,M.slice(0,-4)),Ne(se("timer").lastChild,M.slice(-4)),se("landing").style.opacity=t.motion?Math.max(o.land,o.bump*.62,o.blink*.206):0,se("recovery").hidden=!S,Ne(se("recovery"),o.pick?"Parcel safe \xB7 retrying":"Back to the start");let x=f||m||o.busy||!t.guide;se("guide").hidden=x;let E=!!t.guide&&!S&&!m,R="";if(E&&o.phase==="pickup"&&!o.started&&(R=p?"Drive with the left stick":n==="gamepad"?"Move the left stick to start":"Drive to the parcel to start"),E&&o.phase==="deliver"&&l.key==="B"&&o.grounded&&o.x<2.5){let C=p?"\u2191":n==="gamepad"?"A":"Space";R=o.z<-2.32?"Press "+C+" to jump":o.misses?"Try the blue bridge on the right":"Jump at the chevrons or take the blue bridge"}if(E&&o.phase==="deliver"&&l.key==="C"&&o.x>1.42&&(R="Turn left toward gate C"),o.phase==="loading"&&(R="Parcel secured"),o.phase==="sending"&&(R="Dispatching\u2026"),o.blink>.42&&!o.busy&&!m&&(R="Move closer to bay "+(u?"02":"01")),p&&b&&R.length>35&&(R="Jump \u2191 or take the bridge"),se("hint").hidden=!R,Ne(se("hint"),R),se("toast").hidden=r<o.tick,se("compare").setAttribute("aria-pressed",String(s)),Ne(se("compare").lastElementChild,s?"Flat fill":"Lighting"),(x||o.tick<2)&&a?.reset(),!x){let C=b?79:p||g?134:107,A=p&&!b?Math.min(243,innerHeight*.383):b?83:138,_=Pg(i,e,{w:innerWidth,h:innerHeight,top:C,bottom:A,inset:p&&b?89:72}),v=se("guide"),I=a?a.place(i,e,_,innerWidth,innerHeight):_;if(!I){v.hidden=!0;return}v.classList.toggle("compact",!!I.compact),v.style.left=Math.round(I.x)+"px",v.style.top=Math.round(I.y)+"px",v.style.setProperty("--angle",I.angle.toFixed(4)+"rad"),v.style.setProperty("--radius",I.edge?Math.round(28+22*Math.abs(Math.sin(I.angle)))+"px":"28px"),Ne(se("distance"),(I.distance<3?I.distance.toFixed(1):Math.round(I.distance))+" m")}}var Pc={KeyW:"Forward",KeyS:"Back",KeyA:"Left",KeyD:"Right",Space:"Jump",KeyE:"Handle parcel",KeyC:"Face target",ShiftLeft:"Drive slowly",KeyJ:"Turn left",KeyL:"Turn right",KeyI:"Tilt up",KeyK:"Tilt down",KeyP:"Pause",KeyR:"Restart",KeyB:"Compare lighting",KeyG:"Race previous run",KeyH:"Toggle guide",KeyF:"Fullscreen"},lu={jump:"Jump",action:"Handle parcel",center:"Face target"},Co=["A","B","X","Y","LB","RB","LT","RT",null,null,"LS","RS"],hu=Array.from({length:10},(i,e)=>String(e)),Lg=[...Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ",i=>"Key"+i),...hu.map(i=>"Digit"+i),...hu.map(i=>"Numpad"+i),"Space","ShiftLeft","Comma","Period","Slash","Semicolon","Quote","BracketLeft","BracketRight","Minus","Equal","Backslash","NumpadAdd","NumpadSubtract","NumpadMultiply","NumpadDivide"],Fg=["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Enter","ShiftRight","Escape"],Ug={Space:"Space",ShiftLeft:"L Shift",Comma:",",Period:".",Slash:"/",Semicolon:";",Quote:"'",BracketLeft:"[",BracketRight:"]",Minus:"-",Equal:"=",Backslash:"\\",NumpadAdd:"N+",NumpadSubtract:"N\u2212",NumpadMultiply:"N\xD7",NumpadDivide:"N\xF7"},Ng=i=>Ug[i]||i.replace(/^Numpad/,"N").replace(/^(Key|Digit)/,"");function wt(i,e="",t=""){let n=document.createElement(i);return t&&(n.id=t),e&&(n.textContent=e),n}function uu(i,e){let t=new ks(Object.fromEntries(Object.keys(Pc).map(U=>[U,U])),Lg,i?.keyboard),n=new ks({jump:"0",action:"2",center:"5"},Co.flatMap((U,O)=>U?[String(O)]:[]),i?.gamepad),s={invertX:i?.invertX===!0,invertY:i?.invertY===!0,sticks:i?.sticks===!0},r=()=>document.body.dataset.input,a=()=>({keyboard:t.snapshot(),gamepad:n.snapshot(),...s}),o=U=>Ng(t.code(U)),l=U=>Co[Number(n.code(U))],c=(U,O)=>U==="keyboard"?o(O):l(O);function h(U=r()){if(au(U),se("expandBtn").title=(document.fullscreenElement?"Exit":"Enter")+" fullscreen ("+o("KeyF")+")",se("pauseBtn").title="Pause ("+o("KeyP")+")",Ne(se("compare").firstElementChild,o("KeyB")),se("prompt").firstElementChild.removeAttribute("data-long"),U==="touch")return;let O=["KeyW","KeyA","KeyS","KeyD"].map(o),K=O.join(O.every(ce=>ce.length===1)?"":" "),Z=U==="gamepad"?[s.sticks?"Right stick":"Left stick",l("jump"),l("action"),s.sticks?"Left stick":"Right stick",l("center")]:[K,o("Space"),o("KeyE"),"Drag",o("KeyC"),"Arrows",o("KeyJ")+" / "+o("KeyL"),o("KeyI")+" / "+o("KeyK"),o("ShiftLeft")+" / R Shift",o("KeyP")+" / Esc",...["KeyR","KeyB","KeyG","KeyH","KeyF"].map(o)];for(let ce of["#learn kbd","#shortcuts kbd","#controls dd"])document.querySelectorAll(ce).forEach((ye,ge)=>{ge<Z.length&&(Ne(ye,Z[ge]),ye.toggleAttribute("data-long",ge===0&&U==="keyboard"&&K.length>6))});Ne(se("prompt").firstElementChild,Z[2]),se("prompt").firstElementChild.toggleAttribute("data-long",Z[2].length>2)}function d(){let U=se("hint");r()==="gamepad"&&(U.textContent==="Move the left stick to start"&&s.sticks&&Ne(U,"Move the right stick to start"),U.textContent==="Press A to jump"&&Ne(U,"Press "+l("jump")+" to jump")),r()==="keyboard"&&U.textContent==="Press Space to jump"&&Ne(U,"Press "+o("Space")+" to jump")}class f extends Ms{place(...O){return d(),super.place(...O)}}let p=null,g=se("settings"),b=g.querySelector(".help"),m=wt("div","","mapEditor"),u=wt("div","","bindings");u.hidden=!0;let S=wt("button","Change controls","mapOpen");S.setAttribute("aria-controls",u.id),S.setAttribute("aria-expanded","false");let M=wt("p","","bindMessage");M.setAttribute("role","status");let x=[],E=wt("p","Select an action, then press a key or controller button. Esc or Menu cancels. Keyboard labels show US key positions.");E.className="note",u.append(E);let R=wt("button","Reset controls","bindReset"),C=wt("div","","bindNotice");C.hidden=!0;let A=wt("p","","mapPrompt");A.setAttribute("role","status");let _=wt("button","Swap","mapSwap"),v=wt("button","Cancel","mapCancel");C.append(A,_,v);function I(){for(let U of x){let O=c(U.which,U.id);Ne(U.btn.lastChild,O),U.btn.setAttribute("aria-label",U.title+", "+O)}h()}function T(U="",O=!0){if(!p)return;let K=p.card;p=null,C.hidden=!0,K.btn.removeAttribute("aria-pressed"),K.btn.after(M),Ne(M,U),O&&g.open&&K.btn.focus({preventScroll:!0})}function F(U,O){let{card:K}=p,ce=(K.which==="keyboard"?t:n).assign(K.id,U,O);if(ce.ok)I(),ce.changed&&e(),T(K.title+" \xB7 "+c(K.which,K.id)+(O?" \xB7 Swapped":""));else if(ce.reason==="occupied"){let ye=K.which==="keyboard"?Pc[ce.owner]:lu[ce.owner];p.swap={code:U,owner:ce.owner},Ne(A,"Swap "+K.title+" and "+ye+"?"),_.hidden=!1,_.focus()}else Ne(A,"Reserved or unavailable. Choose another control.")}_.onclick=()=>{let U=p?.swap;U&&F(U.code,U.owner)},v.onclick=()=>T("Cancelled");function L(U){if(p?.card===U){T("Cancelled");return}T("",!1),p={card:U},Ne(M,""),U.btn.after(C),U.btn.setAttribute("aria-pressed","true"),_.hidden=!0,C.hidden=!1,Ne(A,U.which==="keyboard"?"Press a key. Esc cancels.":"Press a button. Menu cancels."),U.btn.focus({preventScroll:!0}),C.scrollIntoView({block:"nearest"})}for(let[U,O,K]of[["keyboard","Keyboard",Pc],["gamepad","Gamepad",lu]]){u.append(wt("h3",O));for(let[ye,ge]of Object.entries(K)){let ze=wt("button","","bind-"+ye);ze.className="bindKey",ze.append(wt("span",ge),wt("kbd"));let Ve={btn:ze,which:U,id:ye,title:ge};ze.onclick=()=>L(Ve),x.push(Ve),u.append(ze)}let ce=wt("p",U==="keyboard"?"Arrow keys, Enter, right Shift and Esc remain available for driving, handling, slow speed and pause.":"Standard layout. Menu pauses. Use the D-pad to navigate menus, A to select and B to go back.");ce.className="note",u.append(ce)}u.append(R),S.onclick=()=>{T("",!1),u.hidden=!u.hidden,S.setAttribute("aria-expanded",String(!u.hidden)),Ne(S,u.hidden?"Change controls":"Close controls"),u.hidden&&S.focus()},m.append(S,u);for(let[U,O]of[["invertX","Invert horizontal look"],["invertY","Invert vertical look"],["sticks","Swap gamepad sticks"]]){let K=wt("input","",U);K.type="checkbox",K.checked=s[U];let Z=wt("label",O);Z.append(K),m.append(Z),K.onchange=()=>{s[U]=K.checked,h(),e()}}R.onclick=()=>{T("",!1),t.reset(),n.reset();for(let U of Object.keys(s))s[U]=se(U).checked=!1;R.after(M),Ne(M,"Controls restored"),I(),e()},b.after(m),g.addEventListener("close",()=>T("",!1)),window.addEventListener("blur",()=>T("",!1)),document.addEventListener("pointerdown",U=>{p&&!C.contains(U.target)&&!p.card.btn.contains(U.target)&&T("",!1)}),document.addEventListener("focusin",U=>{p&&!C.contains(U.target)&&!p.card.btn.contains(U.target)&&T("",!1)});function z(U){return!p||!g.open?!1:U.code==="Tab"?(T("",!1),!1):U.metaKey||U.altKey||U.ctrlKey?(T("",!1),!0):(U.preventDefault(),U.repeat||U.isComposing?!0:U.code==="Escape"?(T("Cancelled"),!0):p.swap?((U.code==="Enter"||U.code==="Space")&&_.click(),!0):(p.card.which==="keyboard"&&F(U.code),!0))}function B(U){if(!p||!g.open)return!1;if(U(9))return T("Cancelled"),!0;if(p.swap)return U(0)?_.click():U(1)&&T("Cancelled"),!0;if(p.card.which==="gamepad"){for(let O=0;O<Co.length;O++)if(Co[O]&&U(O)){F(String(O));break}}else U(1)&&T("Cancelled");return!0}return I(),{snapshot:a,legend:h,capture:z,capturePad:B,axes:s,guide:new f,code(U){let O=Fg.includes(U)?U:t.action(U);return s.invertX&&["KeyJ","KeyL"].includes(O)?O==="KeyJ"?"KeyL":"KeyJ":s.invertY&&["KeyI","KeyK"].includes(O)?O==="KeyI"?"KeyK":"KeyI":O},button:U=>Number(n.code(U)),look:(U,O)=>[s.invertX?-U:U,s.invertY?-O:O]}}var Og=new Set(["KeyW","KeyS","KeyA","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyJ","KeyL","KeyI","KeyK","ShiftLeft","ShiftRight"]),du={Space:"jump",KeyE:"action",Enter:"action",KeyC:"center"},kg=i=>[...i.querySelectorAll("button,a,input,select")].filter(e=>!e.disabled&&e.offsetWidth),pn=i=>i.preventDefault();function fu(i){let{map:e,playing:t,send:n,toggle:s,kind:r,home:a,panel:o,halt:l}=i,c=new Set,h=T=>document.getElementById(T),d=h("stick"),f=h("nub"),p=h("canvas"),g=null,b=null,m=null,u=null,S=!1;function M(){c.clear(),g=null,b=null,m=null,f.style.transform="",p.classList.remove("looking")}function x(T){if(e.capture(T)||T.metaKey||T.altKey||T.ctrlKey||T.isComposing)return;if(o()){!T.repeat&&(T.code==="Escape"||e.code(T.code)==="KeyP"&&T.code!=="Space")&&(pn(T),s("pause"));return}let F=!t()&&["Space","Enter"].includes(T.code)?T.code:e.code(T.code);if(T.repeat||r("keyboard"),!((T.code==="Space"||T.code==="Enter")&&T.target.closest("button,a,input,select"))){if(F==="Escape"||F==="KeyP"){T.repeat||(pn(T),s("pause"));return}if(F==="KeyF"&&!T.repeat){pn(T),s("full");return}if(!t()){!o()&&a()&&(F==="Enter"||F==="Space")&&!T.repeat&&!T.target.closest("a,button,input,select")&&(pn(T),s("start"));return}Og.has(F)?(pn(T),!T.repeat&&!c.has(F)&&(c.add(F),n({key:F,down:!0},T))):du[F]?(pn(T),T.repeat||n({tap:du[F]},T)):!T.repeat&&["KeyR","KeyB","KeyG","KeyH"].includes(F)&&(pn(T),s({KeyR:"restart",KeyB:"lighting",KeyG:"ghost",KeyH:"guidance"}[F]))}}function E(T){let F=e.code(T.code);c.has(F)&&(c.delete(F),t()&&n({key:F,down:!1},T))}window.addEventListener("keydown",x),window.addEventListener("keyup",E),window.addEventListener("blur",()=>l("blur")),document.addEventListener("visibilitychange",()=>{document.hidden&&l("hidden")}),document.addEventListener("contextmenu",T=>{T.target===p&&t()&&pn(T)});function R(T){(T.pointerType==="touch"||T.pointerType==="pen")&&r("touch")}document.addEventListener("pointerdown",R,{passive:!0});function C(T){if(!g||g.id!==T.pointerId||!t())return;let F=(T.clientX-g.x)/g.r,L=(T.clientY-g.y)/g.r,[z,B]=mi(F,L,.068,.945);f.style.transform="translate("+z*g.r+"px,"+B*g.r+"px)",n({axis:"touch",vector:[z,B]},T)}d.addEventListener("pointerdown",T=>{if(!t()||g||T.button!==0)return;let F=d.getBoundingClientRect();g={x:F.left+F.width*.5,y:F.top+F.height*.5,r:F.width*.347,id:T.pointerId},d.setPointerCapture(T.pointerId),pn(T),C(T)}),d.addEventListener("pointermove",C);function A(T){g?.id===T.pointerId&&(g=null,f.style.transform="",t()&&n({axis:"touch",vector:[0,0]},T))}for(let T of["pointerup","pointercancel","lostpointercapture"])d.addEventListener(T,A);p.addEventListener("pointerdown",T=>{!t()||b||T.button!==0||(p.focus({preventScroll:!0}),p.setPointerCapture(T.pointerId),pn(T),b={x:T.clientX,y:T.clientY,id:T.pointerId},p.classList.add("looking"))}),p.addEventListener("pointermove",T=>{if(!t()||b?.id!==T.pointerId)return;let F=T.clientX-b.x,L=T.clientY-b.y;b.x=T.clientX,b.y=T.clientY;let z=2.866/Math.max(365,Math.min(innerWidth,innerHeight));n({look:e.look(F*z,-L*z*.82)},T)});function _(T){T.pointerId===b?.id&&(b=null,p.classList.remove("looking"))}for(let T of["pointerup","pointercancel","lostpointercapture"])p.addEventListener(T,_);for(let[T,F]of[[h("jump"),"jump"],[h("use"),"action"],[h("center"),"center"],[h("prompt"),"action"]])T.addEventListener("pointerdown",L=>{!t()||L.button!==0||(pn(L),n({tap:F},L))}),T.addEventListener("click",L=>{t()&&L.detail===0&&n({tap:F},L)});function v(T,F,L){let z=Array.isArray(F)?F:kg(F),B=document.activeElement,U=z.length;if(T(1)||T(9))return L();if(!U)return;if(T(0)){if(B?.matches("select")&&z.includes(B))return;z.includes(B)?B.click():z[0].click();return}let O=T(12)?-1:T(13)?1:0;if(O){let Z=z.indexOf(B);z[Z===-1?O>0?0:U-1:(Z+O+U)%U].focus()}let K=T(14)?-1:T(15)?1:0;K&&B?.matches("input[type=range],select")&&(B.tagName==="SELECT"?B.selectedIndex=Math.max(0,Math.min(B.length-1,B.selectedIndex+K)):B.stepUp(K),B.dispatchEvent(new Event("input",{bubbles:!0})),B.dispatchEvent(new Event("change",{bubbles:!0})))}function I(){let T;try{T=[...navigator.getGamepads?.()||[]].find(ge=>ge?.connected&&ge.mapping==="standard")}catch{}if(!T){S&&t()&&(n({axis:"pad",vector:[0,0]}),n({axis:"orbit",vector:[0,0]}),m==="pad"&&l("disconnect")),S=!1,u=null;return}let[F=0,L=0,z=0,B=0]=T.axes,U=e.axes.sticks?mi(z,B):mi(F,L),O=e.look(...e.axes.sticks?mi(F,L,.177):mi(z,B,.177)),K=T.buttons.map(ge=>ge.pressed),Z=ge=>!!K[ge]&&!u?.pressed?.[ge],ce=K.some((ge,ze)=>Z(ze)),ye=ce||U.some(Boolean)||O.some(Boolean);if(S=!0,ye&&(r("gamepad"),m="pad"),t()){for(let[ge,ze,Ve]of[["pad",U,u?.a],["orbit",O,u?.b]])(!u?.playing||!Ve||ze.some((j,Q)=>j!==Ve[Q]))&&n({axis:ge,vector:ze});for(let ge of["jump","action","center"])Z(e.button(ge))&&n({tap:ge});Z(9)&&s("pause")}else ce&&(o()?e.capturePad(Z)||v(Z,o(),()=>s("pause")):a()?Z(9)?s("start"):v(Z,[h("start"),h("demo"),h("prefs"),h("audio"),h("expandBtn")].filter(ge=>!ge.disabled&&ge.offsetWidth),()=>h("start").focus()):h("receipt").hidden?(Z(0)||Z(9)||Z(1))&&s("new"):v(Z,h("receipt"),()=>h("menu").click()));u={a:U,b:O,pressed:K,playing:t()}}return{release:M,poll:I}}var Io=class{constructor(e){this.prefs=e,this.quiet=!0}enable(){if(this.prefs.sound){if(!this.ctx){let e=window.AudioContext||window.webkitAudioContext;if(!e)return;try{let t=this.ctx=new e;this.bus=t.createGain(),this.bus.gain.value=0,this.bus.connect(t.destination),this.noise=t.createBuffer(1,t.sampleRate*2,t.sampleRate);let n=this.noise.getChannelData(0),s=3214;for(let h=0;h<n.length;h++)s=Math.imul(s,1664525)+1013904223>>>0,n[h]=s/2147483648-1;let r=t.createOscillator(),a=t.createGain(),o=t.createBiquadFilter();r.type="triangle",r.frequency.value=56,a.gain.value=0,r.connect(o).connect(a).connect(this.bus),r.start(),this.hum=r,this.drive=a,o.frequency.value=850;let l=t.createBufferSource();l.buffer=this.noise,l.loop=!0;let c=t.createBiquadFilter();c.frequency.value=1140,c.type="bandpass",this.roll=t.createGain(),this.roll.gain.value=0,l.connect(c).connect(this.roll).connect(this.bus),l.start()}catch{this.ctx=null;return}}this.ctx.resume().catch(()=>{}),this.quiet=!1,this.update()}}update(){this.ctx&&this.bus.gain.setTargetAtTime(this.quiet||!this.prefs.sound?0:this.prefs.volume,this.ctx.currentTime,.025)}mute(){this.quiet=!0,this.update()}motor(e){if(!this.ctx||this.quiet||!this.prefs.sound)return;let t=e.phase==="reset"?0:e.speed/4.88,n=this.ctx.currentTime;this.hum.frequency.setTargetAtTime(59+97*t+(e.grounded?0:36),n,.091),this.drive.gain.setTargetAtTime(e.phase==="done"?0:.011+.052*t,n,.131),this.roll.gain.setTargetAtTime(e.grounded?t*.131:0,n,.038)}impulse(e,t,n,s,r=0,a=!1){let o=this.ctx,l=a?o.createBufferSource():o.createOscillator(),c=o.currentTime+r,h=o.createGain(),d;if(a){l.buffer=this.noise;let f=o.createBiquadFilter();f.type="bandpass",f.Q.value=1.54,d=f.frequency,l.connect(f).connect(h)}else l.type="sine",d=l.frequency,l.connect(h);d.setValueAtTime(e,c),d.exponentialRampToValueAtTime(t,c+n),h.gain.setValueAtTime(0,c),h.gain.linearRampToValueAtTime(s,c+.009),h.gain.exponentialRampToValueAtTime(1e-4,c+n),h.connect(this.bus),l.start(c),l.stop(c+n+.012)}event(e){if(!this.ctx||this.quiet||!this.prefs.sound)return;let t=(...s)=>this.impulse(...s),n=(...s)=>this.impulse(...s,!0);e==="loading"||e==="sending"?(t(1043,1867,.141,.094),n(197,2720,.636,.309,.095),t(182,60,.271,.278,.53),n(2316,493,.311,.384,.56)):e==="jump"?(n(440,3501,.356,.434,0),t(129,525,.255,.16,.017)):e==="land"||e==="bump"?(t(167,44,.264,e==="land"?.38:.21),n(2568,489,.142,.414,.009),n(1039,722,.147,.246,.097)):e==="done"?(t(1417,1278,.326,.139),n(1878,466,.178,.112,.104)):e==="reset"?n(2602,157,.449,.497,0):e==="away"&&t(208,142,.178,.136)}};var Dc=(function(){var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q:Odkr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq;w8Wqdbk;esezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9Uc;WFbGgocjdaocjd6EhDaicefhocbhqdnindndndnaeaq9nmbaDaeaq9RaqaDfae6Egkcsfglcl4cifcd4hxalc9WGgmTmecbhPawcjdfhsaohzinaraz9Rax6mvarazaxfgo9RcK6mvczhlcbhHinalgic9WfgOawcj;cbffhldndndndndnazaOco4fRbbaHcoG4ciGPlbedibkal9cb83ibalcwf9cb83ibxikalaoRblaoRbbgOco4gAaAciSgAE86bbawcj;cbfaifglcGfaoclfaAfgARbbaOcl4ciGgCaCciSgCE86bbalcVfaAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc7faAaCfgARbbaOciGgOaOciSgOE86bbalctfaAaOfgARbbaoRbegOco4gCaCciSgCE86bbalc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbalc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc93faAaCfgARbbaOciGgOaOciSgOE86bbalc94faAaOfgARbbaoRbdgOco4gCaCciSgCE86bbalc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbalc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc97faAaCfgARbbaOciGgOaOciSgOE86bbalc98faAaOfgORbbaoRbigoco4gAaAciSgAE86bbalc99faOaAfgORbbaocl4ciGgAaAciSgAE86bbalc9:faOaAfgORbbaocd4ciGgAaAciSgAE86bbalcufaOaAfglRbbaociGgoaociSgoE86bbalaofhoxdkalaoRbwaoRbbgOcl4gAaAcsSgAE86bbawcj;cbfaifglcGfaocwfaAfgARbbaOcsGgOaOcsSgOE86bbalcVfaAaOfgORbbaoRbegAcl4gCaCcsSgCE86bbalc7faOaCfgORbbaAcsGgAaAcsSgAE86bbalctfaOaAfgORbbaoRbdgAcl4gCaCcsSgCE86bbalc91faOaCfgORbbaAcsGgAaAcsSgAE86bbalc4faOaAfgORbbaoRbigAcl4gCaCcsSgCE86bbalc93faOaCfgORbbaAcsGgAaAcsSgAE86bbalc94faOaAfgORbbaoRblgAcl4gCaCcsSgCE86bbalc95faOaCfgORbbaAcsGgAaAcsSgAE86bbalc96faOaAfgORbbaoRbvgAcl4gCaCcsSgCE86bbalc97faOaCfgORbbaAcsGgAaAcsSgAE86bbalc98faOaAfgORbbaoRbogAcl4gCaCcsSgCE86bbalc99faOaCfgORbbaAcsGgAaAcsSgAE86bbalc9:faOaAfgORbbaoRbrgocl4gAaAcsSgAE86bbalcufaOaAfglRbbaocsGgoaocsSgoE86bbalaofhoxekalao8Pbb83bbalcwfaocwf8Pbb83bbaoczfhokdnaiam9pmbaHcdfhHaiczfhlarao9RcL0mekkaiam6mvaoTmvdnakTmbawaPfRbbhHawcj;cbfhlashiakhOinaialRbbgzce4cbazceG9R7aHfgH86bbaiadfhialcefhlaOcufgOmbkkascefhsaohzaPcefgPad9hmbxikkcbc99arao9Radcaadca0ESEhoxlkaoaxad2fhCdnakmbadhlinaoTmlarao9Rax6mlaoaxfhoalcufglmbkaChoxekcbhmawcjdfhAinarao9Rax6miawamfRbbhHawcj;cbfhlaAhiakhOinaialRbbgzce4cbazceG9R7aHfgH86bbaiadfhialcefhlaOcufgOmbkaAcefhAaoaxfhoamcefgmad9hmbkaChokabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqaombkc9:hoxekc9:hokavcj;ebf8Kjjjjbaok;cseHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhDaicefgqarfhidnaeTmbcmcsawceSEhkcbhxcbhmcbhPcbhwcbhlindnaiaD9nmbc9:hoxikdndnaqRbbgoc;Ve0mbavc;abfalaocu7gscl4fcsGcitfgzydlhrazydbhzdnaocsGgHak9pmbavawasfcsGcdtfydbaxaHEhoaHThsdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkaxasfhxcdhHavawcdtfaoBdbawasfhwcehsalhOxdkdndnaHcsSmbaHc987aHamffcefhoxekaicefhoai8SbbgHcFeGhsdndnaHcu9mmbaohixekaicvfhiascFbGhscrhHdninao8SbbgOcFbGaHtasVhsaOcu9kmeaocefhoaHcrfgHc8J9hmbxdkkaocefhikasce4cbasceG9R7amfhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhHavawcdtfaoBdbcehsawcefhwalhOaohmxekdnaocpe0mbaxcefgHavawaDaocsGfRbbgocl49RcsGcdtfydbaocz6gzEhravawao9RcsGcdtfydbaHazfgAaocsGgHEhoaHThCdndnadcd9hmbabaPcetfgHax87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHaxBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfaxBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgOaxBdlaOarBdbavawazfgwcsGcdtfaoBdbalcefcsGhOawaCfhwaxhzaAaCfhxxekaxcbaiRbbgOEgzaoc;:eSgHfhraOcsGhCaOcl4hAdndnaOcs0mbarcefhoxekarhoavawaA9RcsGcdtfydbhrkdndnaCmbaocefhxxekaohxavawaO9RcsGcdtfydbhokdndnaHTmbaicefhHxekaicdfhHai8SbegscFeGhzdnascu9kmbaicofhXazcFbGhzcrhidninaH8SbbgscFbGaitazVhzascu9kmeaHcefhHaicrfgic8J9hmbkaXhHxekaHcefhHkazce4cbazceG9R7amfgmhzkdndnaAcsSmbaHhsxekaHcefhsaH8SbbgicFeGhrdnaicu9kmbaHcvfhXarcFbGhrcrhidninas8SbbgHcFbGaitarVhraHcu9kmeascefhsaicrfgic8J9hmbkaXhsxekascefhskarce4cbarceG9R7amfgmhrkdndnaCcsSmbashixekascefhias8SbbgocFeGhHdnaocu9kmbascvfhXaHcFbGhHcrhodninai8SbbgscFbGaotaHVhHascu9kmeaicefhiaocrfgoc8J9hmbkaXhixekaicefhikaHce4cbaHceG9R7amfgmhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfazBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgXazBdlaXarBdbavawaOcz6aAcsSVfgwcsGcdtfaoBdbawaCTaCcsSVfhwalcefcsGhOkaqcefhqavc;abfaOcitfgOarBdlaOaoBdbavc;abfalasfcsGcitfgraoBdlarazBdbawcsGhwalaHfcsGhlaPcifgPae6mbkkcbc99aiaDSEhokavc;aef8Kjjjjbaok:flevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;oiliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabaiavcefciGfcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:OhDxekcjjjj94hDkabaiavciGfgkcd7cetfaD87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:OhDxekcjjjj94hDkabaiavcufciGfcetfaD87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohvxekcjjjj94hvkabakcetfav87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklzNbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q:6dkr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq:p9sqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk:N8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhlaicefhodnaeTmbadTmbalc;WFbGglcjdalcjd6EhwcbhDinawaeaD9RaDawfae6Egqcsfglc9WGgkci2hxakcethmalcl4cifcd4hPabaDad2fhsakc;ab6hzcbhHincbhOaohAdndninaraA9RaP6meavcj;cbfaOak2fhCaAaPfhocbhidnazmbarao9Rc;Gb6mbcbhlinaCalfhidndndndndnaAalco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklbaoczfhokdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklzaoczfhokdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklaaoczfhokdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WaoclfaYpQbfaXc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WaocwfaYpQbfaXc:q:yjjbfRbbfhoxekaiaopbbbpkl8Waoczfhokalc;abfhialcjefak0meaihlarao9Rc;Fb0mbkkdnaiak9pmbaici4hlinarao9RcK6miaCaifhXdndndndndnaAaico4fRbbalcoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpkbbxikaXaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkbbaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaXaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkbbaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaXaopbbbpkbbaoczfhokalcdfhlaiczfgiak6mbkkaoTmeaohAaOcefgOclSmdxbkkc9:hoxlkdnakTmbavcjdfaHfhiavaHfpbdbhYcbhXinaiavcj;cbfaXfglpblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLalakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEalamfpblbg3cep9Ta3aQp9op9Hp9rg3alaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfhiaXczfgXak6mbkkaHclfgHad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfgDae6mbkkcbc99arao9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk::seHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhDaicefgqarfhidnaeTmbcmcsawceSEhkcbhxcbhmcbhPcbhwcbhlindnaiaD9nmbc9:hoxikdndnaqRbbgoc;Ve0mbavc;abfalaocu7gscl4fcsGcitfgzydlhrazydbhzdnaocsGgHak9pmbavawasfcsGcdtfydbaxaHEhoaHThsdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkaxasfhxcdhHavawcdtfaoBdbawasfhwcehsalhOxdkdndnaHcsSmbaHc987aHamffcefhoxekaicefhoai8SbbgHcFeGhsdndnaHcu9mmbaohixekaicvfhiascFbGhscrhHdninao8SbbgOcFbGaHtasVhsaOcu9kmeaocefhoaHcrfgHc8J9hmbxdkkaocefhikasce4cbasceG9R7amfhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhHavawcdtfaoBdbcehsawcefhwalhOaohmxekdnaocpe0mbaxcefgHavawaDaocsGfRbbgocl49RcsGcdtfydbaocz6gzEhravawao9RcsGcdtfydbaHazfgAaocsGgHEhoaHThCdndnadcd9hmbabaPcetfgHax87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHaxBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfaxBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgOaxBdlaOarBdbavawazfgwcsGcdtfaoBdbalcefcsGhOawaCfhwaxhzaAaCfhxxekaxcbaiRbbgOEgzaoc;:eSgHfhraOcsGhCaOcl4hAdndnaOcs0mbarcefhoxekarhoavawaA9RcsGcdtfydbhrkdndnaCmbaocefhxxekaohxavawaO9RcsGcdtfydbhokdndnaHTmbaicefhHxekaicdfhHai8SbegscFeGhzdnascu9kmbaicofhXazcFbGhzcrhidninaH8SbbgscFbGaitazVhzascu9kmeaHcefhHaicrfgic8J9hmbkaXhHxekaHcefhHkazce4cbazceG9R7amfgmhzkdndnaAcsSmbaHhsxekaHcefhsaH8SbbgicFeGhrdnaicu9kmbaHcvfhXarcFbGhrcrhidninas8SbbgHcFbGaitarVhraHcu9kmeascefhsaicrfgic8J9hmbkaXhsxekascefhskarce4cbarceG9R7amfgmhrkdndnaCcsSmbashixekascefhias8SbbgocFeGhHdnaocu9kmbascvfhXaHcFbGhHcrhodninai8SbbgscFbGaotaHVhHascu9kmeaicefhiaocrfgoc8J9hmbkaXhixekaicefhikaHce4cbaHceG9R7amfgmhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfazBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgXazBdlaXarBdbavawaOcz6aAcsSVfgwcsGcdtfaoBdbawaCTaCcsSVfhwalcefcsGhOkaqcefhqavc;abfaOcitfgOarBdlaOaoBdbavc;abfalasfcsGcitfgraoBdlarazBdbawcsGhwalaHfcsGhlaPcifgPae6mbkkcbc99aiaDSEhokavc;aef8Kjjjjbaok:flevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:wPliuo97eue978Jjjjjbca9Rhiaec98Ghldndnadcl9hmbdnalTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalaeSmeaipxbbbbbbbbbbbbbbbbgqpklbaiabalcdtfgdaeciGglcdtgv;8qbbdnalTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDaqp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkadaiav;8qbbskdnalTmbcbhvabhdinadczfgxaxpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;Meawaqawamp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oaoarpmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgval6mbkkalaeSmbaiaeciGgvcitgdfcbcaad9R;8kbaiabalcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;Meawaqawamp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oaoarpmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaDakp;Mearp;Keamp9oaqakp;Mearp;Keczp:Rep9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalaeSmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaDakp;Mearp;Keamp9oaqakp;Mearp;Keczp:Rep9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbheabhdinadadpbbbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbadczfhdaeclfgeav6mbkkdnavalSmbaialciGgecdtgdVcbc;abad9R;8kbaiabavcdtfgvad;8qbbdnaeTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepklbkavaiad;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz:Dbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var s=WebAssembly.validate(t)?o(e):o(i),r,a=WebAssembly.instantiate(s,{}).then(function(u){r=u.instance,r.exports.__wasm_call_ctors()});function o(u){for(var S=new Uint8Array(u.length),M=0;M<u.length;++M){var x=u.charCodeAt(M);S[M]=x>96?x-97:x>64?x-39:x+4}for(var E=0,M=0;M<u.length;++M)S[E++]=S[M]<60?n[S[M]]:(S[M]-60)*64+S[++M];return S.buffer.slice(0,E)}function l(u,S,M,x,E,R,C){var A=u.exports.sbrk,_=x+3&-4,v=A(_*E),I=A(R.length),T=new Uint8Array(u.exports.memory.buffer);T.set(R,I);var F=S(v,x,E,I,R.length);if(F==0&&C&&C(v,_,E),M.set(T.subarray(v,v+x*E)),A(v-A(0)),F!=0)throw new Error("Malformed buffer data: "+F)}var c={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},d=[],f=0;function p(u){var S={object:new Worker(u),pending:0,requests:{}};return S.object.onmessage=function(M){var x=M.data;S.pending-=x.count,S.requests[x.id][x.action](x.value),delete S.requests[x.id]},S}function g(u){for(var S="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(s)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+m.name+";"+l.toString()+m.toString(),M=new Blob([S],{type:"text/javascript"}),x=URL.createObjectURL(M),E=d.length;E<u;++E)d[E]=p(x);for(var E=u;E<d.length;++E)d[E].object.postMessage({});d.length=u,URL.revokeObjectURL(x)}function b(u,S,M,x,E){for(var R=d[0],C=1;C<d.length;++C)d[C].pending<R.pending&&(R=d[C]);return new Promise(function(A,_){var v=new Uint8Array(M),I=++f;R.pending+=u,R.requests[I]={resolve:A,reject:_},R.object.postMessage({id:I,count:u,size:S,source:v,mode:x,filter:E},[v.buffer])})}function m(u){var S=u.data;if(!S.id)return self.close();self.ready.then(function(M){try{var x=new Uint8Array(S.count*S.size);l(M,M.exports[S.mode],x,S.count,S.size,S.source,M.exports[S.filter]),self.postMessage({id:S.id,count:S.count,action:"resolve",value:x},[x.buffer])}catch(E){self.postMessage({id:S.id,count:S.count,action:"reject",value:E})}})}return{ready:a,supported:!0,useWorkers:function(u){g(u)},decodeVertexBuffer:function(u,S,M,x,E){l(r,r.exports.meshopt_decodeVertexBuffer,u,S,M,x,r.exports[c[E]])},decodeIndexBuffer:function(u,S,M,x){l(r,r.exports.meshopt_decodeIndexBuffer,u,S,M,x)},decodeIndexSequence:function(u,S,M,x){l(r,r.exports.meshopt_decodeIndexSequence,u,S,M,x)},decodeGltfBuffer:function(u,S,M,x,E,R){l(r,r.exports[h[E]],u,S,M,x,r.exports[c[R]])},decodeGltfBufferAsync:function(u,S,M,x,E){return d.length>0?b(u,S,M,h[x],c[E]):a.then(function(){var R=new Uint8Array(u*S);return l(r,r.exports[h[x]],R,u,S,M,r.exports[c[E]]),R})}}})();var Po=class extends nr{constructor(e){super(e),this.type=Bt}parse(e){let a=function(A,_){switch(A){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(_||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(_||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(_||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(_||""))}},d=function(A,_,v){_=_||1024;let T=A.pos,F=-1,L=0,z="",B=String.fromCharCode.apply(null,new Uint16Array(A.subarray(T,T+128)));for(;0>(F=B.indexOf(`
`))&&L<_&&T<A.byteLength;)z+=B,L+=B.length,T+=128,B+=String.fromCharCode.apply(null,new Uint16Array(A.subarray(T,T+128)));return-1<F?(v!==!1&&(A.pos+=L+F+1),z+B.slice(0,F)):!1},f=function(A){let _=/^#\?(\S+)/,v=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,I=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,T=/^\s*FORMAT=(\S+)\s*$/,F=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,L={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},z,B;for((A.pos>=A.byteLength||!(z=d(A)))&&a(1,"no header found"),(B=z.match(_))||a(3,"bad initial token"),L.valid|=1,L.programtype=B[1],L.string+=z+`
`;z=d(A),z!==!1;){if(L.string+=z+`
`,z.charAt(0)==="#"){L.comments+=z+`
`;continue}if((B=z.match(v))&&(L.gamma=parseFloat(B[1])),(B=z.match(I))&&(L.exposure=parseFloat(B[1])),(B=z.match(T))&&(L.valid|=2,L.format=B[1]),(B=z.match(F))&&(L.valid|=4,L.height=parseInt(B[1],10),L.width=parseInt(B[2],10)),L.valid&2&&L.valid&4)break}return L.valid&2||a(3,"missing format specifier"),L.valid&4||a(3,"missing image size specifier"),L},p=function(A,_,v){let I=_;if(I<8||I>32767||A[0]!==2||A[1]!==2||A[2]&128)return new Uint8Array(A);I!==(A[2]<<8|A[3])&&a(3,"wrong scanline width");let T=new Uint8Array(4*_*v);T.length||a(4,"unable to allocate buffer space");let F=0,L=0,z=4*I,B=new Uint8Array(4),U=new Uint8Array(z),O=v;for(;O>0&&L<A.byteLength;){L+4>A.byteLength&&a(1),B[0]=A[L++],B[1]=A[L++],B[2]=A[L++],B[3]=A[L++],(B[0]!=2||B[1]!=2||(B[2]<<8|B[3])!=I)&&a(3,"bad rgbe scanline format");let K=0,Z;for(;K<z&&L<A.byteLength;){Z=A[L++];let ye=Z>128;if(ye&&(Z-=128),(Z===0||K+Z>z)&&a(3,"bad scanline data"),ye){let ge=A[L++];for(let ze=0;ze<Z;ze++)U[K++]=ge}else U.set(A.subarray(L,L+Z),K),K+=Z,L+=Z}let ce=I;for(let ye=0;ye<ce;ye++){let ge=0;T[F]=U[ye+ge],ge+=I,T[F+1]=U[ye+ge],ge+=I,T[F+2]=U[ye+ge],ge+=I,T[F+3]=U[ye+ge],F+=4}O--}return T},g=function(A,_,v,I){let T=A[_+3],F=Math.pow(2,T-128)/255;v[I+0]=A[_+0]*F,v[I+1]=A[_+1]*F,v[I+2]=A[_+2]*F,v[I+3]=1},b=function(A,_,v,I){let T=A[_+3],F=Math.pow(2,T-128)/255;v[I+0]=si.toHalfFloat(Math.min(A[_+0]*F,65504)),v[I+1]=si.toHalfFloat(Math.min(A[_+1]*F,65504)),v[I+2]=si.toHalfFloat(Math.min(A[_+2]*F,65504)),v[I+3]=si.toHalfFloat(1)},m=new Uint8Array(e);m.pos=0;let u=f(m),S=u.width,M=u.height,x=p(m.subarray(m.pos),S,M),E,R,C;switch(this.type){case qt:C=x.length/4;let A=new Float32Array(C*4);for(let v=0;v<C;v++)g(x,v*4,A,v*4);E=A,R=qt;break;case Bt:C=x.length/4;let _=new Uint16Array(C*4);for(let v=0;v<C;v++)b(x,v*4,_,v*4);E=_,R=Bt;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:S,height:M,data:E,header:u.string,gamma:u.gamma,exposure:u.exposure,type:R}}setDataType(e){return this.type=e,this}load(e,t,n,s){function r(a,o){switch(a.type){case qt:case Bt:a.colorSpace=On,a.minFilter=pt,a.magFilter=pt,a.generateMipmaps=!1,a.flipY=!0;break}t&&t(a,o)}return super.load(e,r,n,s)}};var Lc=new URL("./hall/",import.meta.url),pu=["slab","cement","masonry","rib","siding","timber","diamond"];function Bg(i){let e=new DataView(i).getUint32(0,!0),t=JSON.parse(new TextDecoder().decode(new Uint8Array(i,4,e)));if(t.version!==1||t.stride!==24)throw Error("Unknown depot format");let n=4+e;function s(m,u,S,M="ATTRIBUTES"){let x=new Uint8Array(m*u);return Dc.decodeGltfBuffer(x,m,u,new Uint8Array(i,n,S),M),n+=S,x}let r=[];for(let m of t.groups){let u=s(m.n,24,m.bytes),S=s(m.m*3,4,m.idx,"TRIANGLES"),M=new Int16Array(u.buffer),x=new Int8Array(u.buffer),E=new Float32Array(m.n*3),R=new Int8Array(m.n*3),C=new Float32Array(m.n*2),A=new Uint8Array(m.n*4),_=new Uint8Array(m.n*2),v=new Uint8Array(m.n*4);for(let T=0;T<m.n;T++){let F=T*24;for(let L=0;L<3;L++)E[T*3+L]=M[T*12+L]/m.scale,R[T*3+L]=x[F+10+L],A[T*4+L]=u[F+14+L];for(let L=0;L<4;L++)v[T*4+L]=u[F+20+L];for(let L=0;L<2;L++)C[T*2+L]=M[T*12+3+L]/1536;A[T*4+3]=u[F+17],_[T*2]=u[F+13],_[T*2+1]=u[F+18]}let I=new vn;I.setAttribute("position",new mt(E,3)),I.setAttribute("normal",new mt(R,3,!0)),I.setAttribute("paint",new mt(A,4,!0)),I.setAttribute("coat",new mt(_,2,!0)),I.setAttribute("bounce",new mt(v,4,!0)),m.tex!=="plain"&&I.setAttribute("uv",new mt(C,2)),I.setIndex(new mt(new Uint32Array(S.buffer),1)),I.computeBoundingSphere(),r.push({...m,geometry:I})}let[a,o,[l,c,h]]=t.light.probes,d=l*c*h,f=s(d*6,4,t.sampling);if(n!==i.byteLength)throw Error("Depot length mismatch");let p=new Uint8Array(d*6*4);for(let m=0;m<d;m++)for(let u=0;u<6;u++)for(let S=0;S<4;S++)p[4*(u*d+m)+S]=f[m*24+u*4+S];let g=new ls(p,h,c,6*l);g.type=kt,g.format=Xt,g.minFilter=g.magFilter=pt,g.needsUpdate=!0;let b={lightVolume:{value:g},origin:{value:new G(...a)},spacing:{value:new G(...o)},counts:{value:new G(l,c,h)}};return{light:t.light,meshes:r,volume:b}}async function mu(i=()=>{}){let e=new ir,t={},n={},s=0,r=4+pu.length*2;async function a(p){let g=await p;return i(++s,r),g}async function o(p,g=!1){let b=await a(e.loadAsync(new URL(p+".webp",Lc).href));return b.anisotropy=4,b.wrapS=b.wrapT=ss,g&&(b.colorSpace=Ft),b}let l=fetch(new URL("depot.bin",Lc)).then(async p=>{if(!p.ok)throw Error("Could not load depot");let g=await p.arrayBuffer();return await Dc.ready,Bg(g)}),[c,h,d,f]=await Promise.all([a(l),a(new Po().loadAsync(new URL("window.hdr",Lc).href)),o("print",!0),o("patina"),...pu.map(async p=>{let[g,b]=await Promise.all([o(p+"-c",!0),o(p+"-n")]);t[p]=g,n[p]=b})]);return t.print=d,t.patina=f,h.mapping=ps,{...c,maps:t,pairs:n,hdr:h}}var Dt=i=>({value:i}),zg=`
 varying vec2 coord;
 void main(){
   coord=uv;
   gl_Position=vec4(position.xy,0.,1.);
 }
`,Hg=`
 varying vec2 coord;
 uniform sampler2D inputMap;
 uniform vec2 offset;
 uniform float knee;
 vec3 sampleCone(vec2 q){
   vec3 c=texture2D(inputMap,q).rgb;
   float level=dot(c,vec3(.23,.65,.12));
   float f=knee>0.?smoothstep(.48,1.84,level):1.;
   return min(vec3(8.),c)*f;
 }
 void main(){
   vec3 sum=sampleCone(coord)*.25;
   sum+=.1875*(sampleCone(coord+offset)+sampleCone(coord-offset));
   sum+=.1875*(sampleCone(coord+vec2(offset.x,-offset.y))+sampleCone(coord+vec2(-offset.x,offset.y)));
   gl_FragColor=vec4(sum,1.);
 }
`,Vg=`
 #include <common>
 #include <packing>
 varying vec2 coord;
 uniform mat4 toWorld;
 uniform mat4 toLight;
 uniform sampler2D zBuffer;
 uniform sampler2D sunMap;
 uniform vec2 px;
 uniform vec3 eye;
 vec3 site(vec2 q){
    float d=texture2D(zBuffer,q).r;
    vec4 p=toWorld*vec4(vec3(q,d)*2.-1.,1.);
    return p.xyz/p.w;
 }
 vec3 closer(vec3 a,vec3 b){
    return dot(a,a)<dot(b,b)?a:b;
 }
 void main(){
   vec3 P=site(coord);
   vec3 ray=P-eye;
   float dist=length(ray);
   float range=min(19.6,dist);
   vec3 v=ray/dist;
   vec3 from=(toLight*vec4(eye,1.)).xyz;
   vec3 lightStep=(toLight*vec4(v*range,0.)).xyz;
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   float sum=0.;
   for(int j=0;j<24;j++){
        float fraction=(float(j)+jitter)/24.;
        vec3 p=from+lightStep*fraction;
        float z=unpackRGBAToDepth(texture2D(sunMap,p.xy));
        float region=step(.001,min(min(p.x,p.y),min(1.-p.y,1.-p.x)));
        sum+=region*step(p.z-.000035,z)*(1.-.15*fraction);
   }
   float obscured=0.;
   if(dist<16.){
      vec3 dx=closer(site(coord+vec2(px.x,0.))-P,P-site(coord-vec2(px.x,0.)));
      vec3 dy=closer(site(coord+vec2(0.,px.y))-P,P-site(coord-vec2(0.,px.y)));
      vec3 normal=normalize(cross(dx,dy));
      float radius=min(35.,.224/(dist*px.y));
      float a=jitter*6.2831853;
      vec2 axis=vec2(cos(a),sin(a));
      for(int i=0;i<12;i++){
        float f=(.55+float(i))/12.;
        vec3 delta=site(coord+axis*px*(2.+radius*f*f))-P;
        float d=length(delta);
        float opening=dot(delta,normal)/max(.006,d);
        obscured+=max(0.,opening-.104)*(1.-smoothstep(.05,.36,d));
        axis=mat2(-.737369,.67549,-.67549,-.737369)*axis;
      }
   }
   gl_FragColor=vec4(sum/24.,obscured/12.,dist,1.);
 }
`,Gg=`
 #include <common>
 #include <packing>
 varying vec2 coord;
 uniform sampler2D sunMap;
 uniform sampler2D imageMap;
 uniform sampler2D zBuffer;
 uniform sampler2D glare;
 uniform sampler2D halo;
 uniform mat4 toWorld;
 uniform mat4 toLight;
 uniform vec3 eye;
 uniform vec3 lightDir;
 uniform float activeAir;
 uniform sampler2D airMap;
 uniform vec2 lowSize;

 float noise(vec2 p){
   return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
 }
 void main(){
   vec3 original=texture2D(imageMap,coord).rgb;
   float depth=texture2D(zBuffer,coord).x;
   vec4 pw=toWorld*vec4(vec3(coord,depth)*2.-1.,1.);
   vec3 ray=pw.xyz/pw.w-eye;
   float range=min(19.6,length(ray));
   vec3 viewRay=normalize(ray);
float jitter=noise(gl_FragCoord.xy);
   vec2 result=vec2(0.);
   float weight=.0008;
   if(activeAir>.5){
     vec2 f=coord*lowSize-.5;
     vec2 source=floor(f+.5);
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 q=source+vec2(float(i),float(j));
        vec3 info=texture2D(airMap,(q+.5)/lowSize).rgb;
        vec2 off=q-f;
        float k=exp2(-.857*dot(off,off)-min(20.,abs(info.z-length(ray))*11.));
        result+=k*info.rg;
        weight+=k;
     }
   }
   result/=weight;
   float sum=result.x;
   original*=clamp(1.-result.y*1.827,.33,1.);
   float facing=clamp(dot(viewRay,lightDir),0.,1.);
   float lift=1.08+1.17*pow(facing,5.);
   float base=1.-exp(-range*.0066*activeAir);
   vec3 glow=texture2D(glare,coord).rgb*.046+texture2D(halo,coord).rgb*.041;
   vec3 shafts=sum*range*lift*vec3(.0108,.00813,.0058);
   vec3 col=mix(original,vec3(.095,.136,.199),base)+shafts+glow*activeAir;
   // A fixed display transform. Leave the exposure unchanged for both views.
   vec2 p=coord-.5;
   col*=1.077-.61*dot(p,p);
   gl_FragColor=vec4(max(col,vec3(0.)),1.);
   #include <tonemapping_fragment>
   vec3 luma=vec3(dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722)));
   vec3 grade=mix(luma,gl_FragColor.rgb,1.312);
   grade=pow(max(grade,0.),vec3(1.092,1.082,1.091));
   grade+=vec3(.0017,.0027,.0032)*(1.-smoothstep(.002,.16,luma.x));
   gl_FragColor.rgb=grade;
   #include <colorspace_fragment>
   gl_FragColor.rgb+=.0035*(jitter-.5);
 }
`;function gu(i,e){let t=new Hn(-1,1,1,-1,0,1),n=new Ei,s=new zn(1,1,sn),r={type:Bt,depthBuffer:!1},a=new St(1,1,{...r,depthBuffer:!0,depthTexture:s,samples:Math.min(i.capabilities.maxSamples,4)}),o=new St(1,1,{...r,minFilter:bt,magFilter:bt}),l=Array.from({length:5},()=>new St(1,1,r)),c={inputMap:Dt(null),offset:Dt(new qe),knee:Dt(1)},h={airMap:Dt(o.texture),lowSize:Dt(new qe),px:Dt(new qe),sunMap:Dt(null),imageMap:Dt(a.texture),zBuffer:Dt(s),glare:Dt(l[2].texture),halo:Dt(l[4].texture),toWorld:Dt(new $e),toLight:Dt(new $e),eye:Dt(new G),lightDir:Dt(e),activeAir:Dt(1)};function d(S,M){return new Zt({uniforms:S,vertexShader:zg,fragmentShader:M,depthTest:!1,depthWrite:!1})}let f=d(c,Hg),p=d(h,Vg),g=d(h,Gg),b=new It(new Ti(2,2),f);b.frustumCulled=!1,n.add(b);function m(S,M){a.setSize(S,M),o.setSize(Math.max(1,Math.ceil(S*.5)),Math.max(1,Math.ceil(M*.5))),h.lowSize.value.set(o.width,o.height),h.px.value.set(1/S,1/M);for(let x=0;x<l.length;x++){let E=[2,4,5,9,16][x];l[x].setSize(Math.max(1,Math.round(S/E)),Math.max(1,Math.round(M/E)))}}function u(S,M,x,E){i.setRenderTarget(a),i.render(S,M),b.material=f;let R=a;for(let C=0;C<l.length&&E;C++){c.inputMap.value=R.texture,c.knee.value=C===0?1:0;let A=[.54,1.067,1.63,1.73,2.122][C];c.offset.value.set(A/R.width,A/R.height),i.setRenderTarget(l[C]),i.render(n,t),R=l[C]}h.toWorld.value.multiplyMatrices(M.matrixWorld,M.projectionMatrixInverse),h.toLight.value.copy(x.shadow.matrix),h.eye.value.copy(M.position),h.sunMap.value=x.shadow.map.texture,h.activeAir.value=E?1:0,E&&(b.material=p,i.setRenderTarget(o),i.render(n,t)),b.material=g,i.setRenderTarget(null),i.render(n,t)}return{draw:u,resize:m}}var Wg=`
attribute vec4 paint;
attribute vec2 coat;
attribute vec4 bounce;
varying vec3 vSite;
varying vec4 vPaint;
varying vec2 vCoat;
varying vec4 vLight;
varying vec3 vPattern;
vec3 unpackRadiance(vec3 v){
  vec3 s=v*v;
  return s/max(vec3(.003),1.-s);
}
#ifdef MOVING
  uniform highp sampler3D lightVolume;
  uniform vec3 origin, spacing, counts;
  vec4 gatherLight(vec3 uv, float f) {
    vec4 t=texture(lightVolume, vec3(uv.zy,(f+uv.x)*.16666667));
    return vec4(unpackRadiance(t.rgb),t.a);
  }
#endif
`,qg=`
vPaint=vec4(paint.rgb*paint.rgb,paint.a);
vCoat=vec2(coat.x,coat.y*coat.y*12.);
vSite=(modelMatrix*vec4(transformed,1.)).xyz;
vPattern=position.xyz;
#ifdef MOVING
  vec3 N=normalize(mat3(modelMatrix)*objectNormal);
  vec3 Q=(vSite+N*.066-origin)/spacing;
  vec3 uvw=(clamp(Q,vec3(0.),counts-1.)+.5)/counts;
  vec3 ws=N*N;
  vLight=gatherLight(uvw,N.x>0.?0.:3.)*ws.x+gatherLight(uvw,N.y>0.?1.:4.)*ws.y+gatherLight(uvw,N.z>0.?2.:5.)*ws.z;
#else
  vLight=vec4(unpackRadiance(bounce.rgb),bounce.a);
#endif
`,Xg=`
varying vec3 vSite;
varying vec4 vPaint;
varying vec2 vCoat;
varying vec4 vLight;
varying vec3 vPattern;
uniform float returning;
uniform float mirrorLevel;
uniform float measured;
uniform vec3 cart;
uniform vec3 luggage;
uniform vec3 keyDir;
uniform vec3 muzzle;
uniform vec3 fwdDir;
uniform float brake;
uniform mat4 sunProject;
uniform sampler2D localShadow;
uniform sampler2D grain;
uniform sampler2D patina;
#ifdef PAVEMENT
 uniform mat4 reflector;
 uniform sampler2D reflection;
#endif
float silhouette(vec3 n) {
  vec3 p=(sunProject*vec4(vSite+n*.005+keyDir*.002,1.)).xyz*.5+.5;
  if(any(lessThan(p,vec3(.001)))||any(greaterThan(p,vec3(.999))))return 1.;
  vec2 f=fract(p.xy*512.-.5);
  vec2 b=(floor(p.xy*512.-.5)+.5)/512.;
  float a=step(p.z-.00053,texture2D(localShadow,b).r);
  float c=step(p.z-.00053,texture2D(localShadow,b+vec2(1./512.,0.)).r);
  float d=step(p.z-.00053,texture2D(localShadow,b+vec2(0.,1./512.)).r);
  float e=step(p.z-.00053,texture2D(localShadow,b+vec2(1./512.)).r);
  return mix(mix(a,c,f.x),mix(d,e,f.x),f.y);
}
`,Yg=`
 if(returning>.5 && vSite.y<.047)discard;
 diffuseColor.rgb*=vPaint.rgb;
 totalEmissiveRadiance+=vPaint.rgb*vCoat.y;
 vec3 stableNormal=normalize(cross(dFdx(vSite),dFdy(vSite)));
 vec3 axis=abs(stableNormal);
 #ifdef PAVEMENT
   vec3 track=texture2D(patina,vec2((vSite.x+8.)/16.,(15.-vSite.z)/34.)).rgb;
   diffuseColor.rgb*=clamp(1.10-.792*track.r-.17*track.g+.08*(track.b-.5),.37,1.135);
 #endif
 #ifdef DETAIL
   vec2 plane=axis.y>max(axis.x,axis.z)?vPattern.xz:axis.x>axis.z?vPattern.zy:vPattern.xy;
   vec3 wear=texture2D(grain,plane*.923).rgb;
   float dust=clamp(dot(wear,vec3(.68,.69,.72))+.303,.6,1.4);
   float exposure=0.;
   #ifdef MOVING
     exposure=.194;
   #else
     exposure=.439;
     if(vSite.y<.044 && axis.y>.955) {
       exposure=.85;
       vec3 wearMap=texture2D(patina,vec2((vSite.x+8.)/16.,(15.-vSite.z)/34.)).rgb;
       diffuseColor.rgb*=max(.36,1.-wearMap.r*.73);
       if(wear.g+.129*wearMap.b-.137*wearMap.r<.192)discard;
     }
   #endif
   diffuseColor.rgb*=mix(1.,dust,exposure);
 #endif
`,jg=`
 float roughnessFactor=vPaint.a;
 float metalnessFactor=vCoat.x;
 #ifdef USE_NORMALMAP_TANGENTSPACE
    vec3 encoded=texture2D(normalMap,vNormalMapUv).xyz;
    roughnessFactor=clamp(roughnessFactor+(encoded.b-.665)*.554,.154,.925);
    #ifdef PAVEMENT
     roughnessFactor=clamp(roughnessFactor+.112*(track.r-.2)-.217*(track.g-.53),.141,.69);
    #endif
 #elif defined(DETAIL)
    roughnessFactor=clamp(roughnessFactor+.213*(dust-.89),.128,.92);
 #endif
`,Kg=`
 #ifdef USE_NORMALMAP_TANGENTSPACE
   vec2 slope=encoded.xy*2.-1.;
   vec3 mapN=vec3(slope*normalScale,sqrt(max(.006,1.-dot(slope,slope))));
   normal=normalize(tbn*mapN);
 #endif
`,Jg=`
 vec3 worldN=normalize(inverseTransformDirection(normal,viewMatrix));
 float block=silhouette(stableNormal);
 reflectedLight.directDiffuse*=block;
 reflectedLight.directSpecular*=block;
 float ao=clamp(vLight.a,.08,1.);
 vec3 bounceBase=mix(vec3(.23,.235,.24),vLight.rgb*1.37+vec3(.052,.065,.083)*ao,measured);
 #ifdef MOVING
   bounceBase+=vec3(.049,.056,.065);
 #endif
 reflectedLight.indirectDiffuse=bounceBase*material.diffuseColor;
 reflectedLight.indirectSpecular*=mix(1.,ao*.94+.06,measured);
 #ifndef MOVING
   float clearance=length(vSite.xz-cart.xz);
   float height=max(0.,cart.y);
   float shadow=(1.-smoothstep(.164,.66+height*.4,clearance))*exp(-2.77*height)*exp(-abs(vSite.y)*6.);
   float boxAO=(1.-smoothstep(.09,.549,length(vSite.xz-luggage.xz)))*exp(-abs(vSite.y-luggage.y)*8.3);
   vec3 toPoint=vSite-muzzle;
   float fore=dot(toPoint,fwdDir);
   float lat=abs(dot(toPoint.xz,vec2(fwdDir.z,-fwdDir.x)));
   float head=exp(-lat*lat/(.068+.081*fore*fore))*smoothstep(.025,.288,fore)*
     max(dot(worldN,-normalize(toPoint+vec3(.0001))),0.)/(.43+dot(toPoint,toPoint));
   float tail=exp(-lat*lat/(.048+.03*fore*fore))*smoothstep(.682,1.012,-fore)*
     exp(-1.62*length(toPoint+fwdDir*.864))*(.17+brake*.57);
   reflectedLight.indirectDiffuse+=measured*material.diffuseColor*(head*vec3(.793,.95,1.18)+tail*vec3(1.,.045,.018));
   reflectedLight.indirectDiffuse*=1.-measured*max(.89*shadow,.87*boxAO);
   reflectedLight.indirectSpecular*=1.-measured*max(.86*shadow,.66*boxAO);
 #endif
 #ifdef PAVEMENT
   if(mirrorLevel*measured>.5){
      vec4 proj=reflector*vec4(vSite,1.);
      vec2 q=proj.xy/proj.w*.5+.5;
      float edge=smoothstep(0.,.14,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));
      float fall=1.-clamp(dot(geometryViewDir,normal),0.,1.);
      float gloss=.024+.57*pow(fall,5.);
      vec3 mirror=textureLod(reflection,q+worldN.xz*.054,mix(.75,5.6,roughnessFactor)).rgb;
      reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,mirror*gloss*ao,edge*.84);
   }
 #endif
`,Ss=(i,e,t)=>{if(!i.includes(e))throw Error("Shader contract changed "+e);return i.replace(e,t)};function bu(i,e,t){let{tex:n,mutable:s}=i,{maps:r,pairs:a,volume:o}=e,l=new er({map:r[n]||null,normalMap:a[n]||null,envMapIntensity:s?.97:.636,alphaTest:n==="print"?.42:0,polygonOffset:n==="print",polygonOffsetFactor:0,polygonOffsetUnits:-1,shadowSide:Wt});return a[n]&&l.normalScale.setScalar(n==="slab"?.37:n==="cement"?.546:.875),(n==="plain"||n==="print")&&(l.defines.DETAIL=1),n==="slab"&&(l.defines.PAVEMENT=1),s&&(l.defines.MOVING=1),l.onBeforeCompile=c=>{Object.assign(c.uniforms,t,o),c.vertexShader=Wg+Ss(c.vertexShader,"#include <project_vertex>",qg+`
#include <project_vertex>`);let h=Xg+c.fragmentShader;h=Ss(h,"#include <map_fragment>",Yg+`
#include <map_fragment>`),h=Ss(h,"#include <roughnessmap_fragment>",Zg),h=Ss(h,"#include <metalnessmap_fragment>",""),h=Ss(h,"#include <normal_fragment_maps>",Kg),c.fragmentShader=Ss(h,"#include <aomap_fragment>",Jg)},l}var Zg=jg;var Sn=(...i)=>new G(...i),zt=i=>({value:i}),ws=Math.PI*.5;function Qg(i,e){let{sun:t,key:n}=e.light,s=Sn(...t),r=new sr(new He(...n),Math.PI);return r.target.position.set(0,2.83,-2.17),r.position.copy(r.target.position).addScaledVector(s,32),r.castShadow=!0,Object.assign(r.shadow.camera,{left:-20.2,right:20.2,bottom:-13.4,top:13.4,near:2,far:63}),r.shadow.camera.updateProjectionMatrix(),r.shadow.mapSize.set(4096,3072),r.shadow.bias=-134e-6,r.shadow.normalBias=.009,r.shadow.radius=2.1,r.shadow.autoUpdate=!1,r.shadow.needsUpdate=!0,i.add(r,r.target),{lamp:r,dir:s}}function $g(){let i=new zn(512,512,sn);i.minFilter=i.magFilter=bt;let e=new St(512,512,{depthTexture:i}),t=new Hn(-1.517,1.517,1.517,-1.517,.2,8),n=new ii({colorWrite:!1,side:Wt});t.layers.set(2);let s=new $e;function r(a,o,l,c){t.position.copy(c).addScaledVector(l,4),t.lookAt(c),t.updateMatrixWorld(),o.overrideMaterial=n,a.setRenderTarget(e),a.render(o,t),o.overrideMaterial=null,s.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),a.setRenderTarget(null)}return{render:r,depthTexture:i,projection:s}}function e2(i){let e=new Mt,t=new St(2,2,{type:i?Bt:kt,generateMipmaps:!0,minFilter:fn,magFilter:pt}),n=new $e;function s(r,a,o,l,c){e.position.copy(o.position),e.position.y*=-1,e.up.set(0,-1,0),e.aspect=o.aspect,e.near=o.near,e.far=o.far,e.fov=o.fov,e.lookAt(l.x,-l.y,l.z),e.updateProjectionMatrix(),e.updateMatrixWorld(),n.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),c.reflection.value=null,c.returning.value=1,c.mirrorLevel.value=0,r.setRenderTarget(t),r.render(a,e),r.setRenderTarget(null),c.reflection.value=t.texture,c.returning.value=0,c.mirrorLevel.value=1}return{draw:s,vp:n,resize:(r,a)=>t.setSize(Math.max(2,Math.ceil(r*.417)),Math.max(2,Math.ceil(a*.417)))}}function t2(i,e,t){let n={},s=new Map;for(let d of e.meshes){let{part:f,tex:p,mutable:g,geometry:b}=d;n[f]||(n[f]=new un,n[f].name=f,i.add(n[f]));let m=p+(g?"-moving":"");s.has(m)||s.set(m,bu(d,e,t));let u=new It(b,s.get(m));u.castShadow=!g&&p!=="print",u.receiveShadow=!0,u.name=f+" "+p,g&&f!=="shutter"&&p!=="print"&&u.layers.enable(2),n[f].add(u)}let r=new un;i.add(r),r.add(n.axle,n.shell,n.wheel);let a=[];for(let d of[-1,1])for(let f of[-1,1]){let p=a.length?n.wheel.clone():n.wheel;r.add(p),p.position.set(d*.303,.155,f*.169),a.push({wheel:p,x:d})}n.shutter.position.set(At[0].x,0,At[0].z);let o=new un,l=r.clone(),c=n.cargo.clone(),h=new ii({color:5761535,transparent:!0,opacity:.215,depthWrite:!1});return o.add(l,c),l.children.find(d=>d.name==="shell").position.y=.39,c.position.y=.794,o.traverse(d=>{d.isMesh&&(d.material=h,d.layers.set(0),d.receiveShadow=!1,d.castShadow=!1)}),o.visible=!1,i.add(o),{...n,cart:r,wheels:a,ghost:o,crate:c}}function n2(i,e,t,n,s,r,a){let{cart:o,wheels:l,shell:c,shutter:h,cargo:d}=i;for(let x=0;x<3;x++){let E=i["parcel"+x],R=((r?0:s)*1.56+x*3.873+6.254)%11.62-8.39;E.position.set(R,-.848,-4.614+(.429-x*.35)),E.rotation.y=x===2?-.06:.033}o.position.set(n.x,n.y,n.z),o.rotation.y=n.body;let p=(r?0:Math.sin(n.wheel*1.5)*.0037*n.speed/4.9+Math.cos(s*3.35)*.001)-n.land*(r?.013:.042)+.012*n.bump;c.position.y=.39+p,c.rotation.x=n.pitch*(r?.125:.45),c.rotation.z=-n.roll*(r?.18:.75);for(let{wheel:x,x:E}of l)x.rotation.set(n.wheel,E>0?0:Math.PI,0,"XYZ");h.position.y=gi(n)*2.53;let g=t.cargo,b=t.phase==="sending"||t.phase==="done"?tn:an,m=b===tn,u=m?Math.min(1,Math.max(0,t.elapsed-.68)/.55)**2*.677:0,S=Sn(b.x+(m?.124+u:-.112),.762,b.z),M=Sn(0,.404,0).applyQuaternion(c.quaternion).add(c.position);return M.applyQuaternion(o.quaternion).add(o.position),d.position.copy(S).lerp(M,g),d.position.y+=g*(1-g)*(r?.742:1.726),d.rotation.set(0,(m?-ws:ws)+Math.atan2(Math.sin(n.body+(m?ws:-ws)),Math.cos(n.body+(m?ws:-ws)))*g,0),g>=1&&d.quaternion.copy(o.quaternion).multiply(c.quaternion),o.visible=a>.68,d.visible=(o.visible||g<.69)&&t.phase!=="done",e.cart.value.copy(o.position),e.luggage.value.copy(d.position),e.fwdDir.value.set(0,0,-1).applyQuaternion(o.quaternion),e.muzzle.value.copy(o.position).addScaledVector(e.fwdDir.value,.39),e.muzzle.value.y+=.386,e.brake.value=1-Math.min(1,n.speed/1.8),Sn(n.x,n.y+.42,n.z)}async function xu(i,e){let t=new To({canvas:i,antialias:!0,alpha:!1,powerPreference:"high-performance"});t.shadowMap.enabled=!0,t.shadowMap.type=Ia,t.toneMapping=ka,t.toneMappingExposure=1.8,t.info.autoReset=!1;let n=new Ei,s=new Mt(53,1,.15,74),r=Sn(),a=await mu(e),{lamp:o,dir:l}=Qg(n,a);n.environment=a.hdr,n.background=new He(1.522,1.77,2.23);let c=$g(),h=t.extensions.has("EXT_color_buffer_float"),d=e2(h),f=h?gu(t,l):null,p={returning:zt(0),reflection:zt(null),reflector:zt(d.vp),mirrorLevel:zt(1),measured:zt(1),grain:zt(a.maps.cement),patina:zt(a.maps.patina),keyDir:zt(l),cart:zt(Sn()),luggage:zt(Sn()),muzzle:zt(Sn()),fwdDir:zt(Sn()),brake:zt(0),localShadow:zt(c.depthTexture),sunProject:zt(c.projection)},g=t2(n,a,p),b=0,m=0;function u(x,E){b===x&&m===E||(b=x,m=E,t.setSize(x,E,!1),d.resize(x,E),f&&f.resize(x,E))}function S(x,E,R,C={},A=x.tick/120){let{eye:_,anchor:v,near:I,vFov:T,aspect:F}=R;t.info.reset(),s.position.set(..._),r.set(...v),s.fov=T*180/Math.PI,s.aspect=F,s.near=I,s.updateProjectionMatrix(),s.lookAt(r),s.updateMatrixWorld();let L=n2(g,p,x,E,A,C.comfort,R.distance),z=C.ghost;g.ghost.visible=!!z&&Math.hypot(z.x-E.x,z.z-E.z)>.528,g.ghost.visible&&(g.ghost.position.set(z.x,z.y,z.z),g.ghost.rotation.y=z.body,g.crate.visible=!!z.carry),p.measured.value=C.base?0:1,c.render(t,n,l,L),!C.base&&!C.lite?d.draw(t,n,s,r,p):p.mirrorLevel.value=0,f&&!C.lite?f.draw(n,s,o,!C.base):t.render(n,s)}function M(x,E,R){let C=Sn(x,E,R).applyMatrix4(s.matrixWorldInverse),A=C.z<0;return C.applyMatrix4(s.projectionMatrix),[C.x*(A?1:-1),C.y*(A?1:-1),A]}return{resize:u,draw:S,project:M,renderer:t,camera:s,parts:g,lamp:o}}function _u(i,e=0,t=!1){let n=i<.94,s=t?0:.036*Math.sin(e*.47),r=n?[1.24,.63,14.002]:[1.416+s,.639,13.64-s],a=n?[.476,.843,11.487]:[.55-Math.min(1.235,i*.488),.444,11.502],o=Math.hypot(...a.map((l,c)=>l-r[c]));return{eye:r,anchor:a,aspect:i,distance:o,vFov:(n?53.4:42.35)*Math.PI/180,near:.092}}function vu(i){return{...i,body:2.934}}var yu="realism-lab.dispatch.v1";function i2(){try{return JSON.parse(localStorage.getItem(yu))||{}}catch{return{}}}var Uc=i2(),Ze=i0({...Dr,motion:!matchMedia("(prefers-reduced-motion: reduce)").matches,...Uc.preferences}),Ui={};for(let i of["jump","bridge"]){let e=Uc?.times?.[i];Number.isSafeInteger(e)&&e>0&&(Ui[i]=e)}function Oi(){try{localStorage.setItem(yu,JSON.stringify({preferences:Ze,times:Ui,mapping:gr.snapshot()}))}catch{}}var No=new URL(location.href).searchParams,Xe=new Br(Ze),wn=new Io(Ze),mr=se("canvas"),Et=se("settings"),As=()=>document.body.dataset.state,Oo=i=>document.body.dataset.state=i,fr=()=>As()==="home",Mu=()=>As()==="run"&&!Et.open&&!Xe.drive,En=()=>As()==="run"&&!Et.open,hi,ki=!1,Nc=No.has("manual"),Bi=null,Oc=-1,Ni=!1,kc=!1,Lo="",ui=!1,qn=0,ko=0,rn=!0,Do=0,Fc=0,pr=0,ci=null,gr=uu(Uc?.mapping,Oi);function Su(i){Lo!==i&&(Lo=i,document.body.dataset.input=i,gr.legend(i),rn=!0)}Su(matchMedia("(pointer:coarse)").matches?"touch":"keyboard");var wu={guidance:"guide",auto:"auto",align:"align",reduced:"motion",clock:"clock",ghost:"ghost",quality:"quality",speed:"sensitivity",sfx:"sound",volume:"volume"};function Bc(){let i=Ze.sound&&Ze.volume>0;se("audio").firstElementChild.firstElementChild.setAttribute("href",i?"#sound":"#mute");let e=i?"Mute effects":"Enable effects";se("audio").setAttribute("aria-label",e),se("audio").title=e}function Eu(){for(let[i,e]of Object.entries(wu)){let t=se(i);t.type==="checkbox"?t.checked=i==="reduced"?!Ze[e]:Ze[e]:t.type==="range"?t.value=Math.round(Ze[e]*100):t.value=Ze[e]}Bc()}for(let[i,e]of Object.entries(wu)){let t=se(i),n=()=>{t.type==="checkbox"?Ze[e]=i==="reduced"?!t.checked:t.checked:t.type==="range"?Ze[e]=Number(t.value)/100:Ze[e]=t.value,i==="quality"&&(kc=!1,Fc=Do=0),Oi(),Bc(),rn=!0};t.addEventListener("input",n),t.addEventListener("change",n)}Eu();function Xn(i,e=202){En()&&(Ne(se("toast"),i),Oc=Xe.game.tick+e)}function li(i=null){!hi||ki||(Et.open&&Et.close(),se("receipt").hidden=!0,se("inGame").removeAttribute("inert"),se("chrome").removeAttribute("inert"),document.body.toggleAttribute("data-watch",!!i),se("backToGame").hidden=!i,se("pauseBtn").hidden=!!i,se("shortcuts").hidden=!!i,Rs.release(),Xe.reset(i),Oo("run"),mr.focus({preventScroll:!0}),Oc=-1,ui=!1,rn=!0,qn=0,pr=0,ko=performance.now(),i==="bridge"&&(Xe.yaw=.479),wn.enable(),!i&&Ze.ghost&&Bi&&Xn("Cyan courier \xB7 your last run",171),Ne(se("announce"),i?"Scripted route preview":"Collect the parcel from 01."),Ts(0))}function Es(){Et.open&&Et.close(),Oo("home"),se("chrome").removeAttribute("inert"),document.body.removeAttribute("data-watch"),se("receipt").hidden=!0,Rs.release(),Xe.reset(),wn.mute(),ui=!1,qn=0,rn=!0,se("start").focus({preventScroll:!0})}function s2(){let i=Xe.game,e=!1;Xe.drive||((!Ui[i.cross]||Ui[i.cross]>i.steps)&&(Ui[i.cross]=i.steps,e=!0,Oi()),Bi=Xe.track.rows.length<5400?Xe.track:null),Oo("result"),se("inGame").setAttribute("inert",""),se("chrome").setAttribute("inert",""),Rs.release(),wn.motor(i),ou(Xe,Ui,e,Bi)}function Fo(){if(Et.open){Uo();return}if(As()!=="result"){if(Xe.drive){Es();return}Rs.release(),Xe.wipe(),wn.mute(),se("inPause").hidden=fr(),Ne(se("sheetTitle"),fr()?"Settings":"Paused"),Eu(),Et.showModal(),Et.querySelector(".scroll").scrollTop=0,se(fr()?"close":"resume").focus({preventScroll:!0})}}function Uo(){Et.open&&(Et.close(),En()?(ko=performance.now()-qn,pr=0,wn.enable(),mr.focus({preventScroll:!0})):se("prefs").focus({preventScroll:!0}),rn=!0)}function r2(){En()&&(Xe.drive?Es():Fo())}function Tu(){En()&&(ui=!ui,Xn(ui?"Flat fill \xB7 direct shadows kept":Ni?"Baked bounce restored":"Local light restored"),se("compare").blur(),rn=!0)}async function Au(){try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{Xn("Fullscreen unavailable")}}document.fullscreenEnabled||(se("expandBtn").hidden=!0);document.addEventListener("fullscreenchange",()=>{let i=document.fullscreenElement?"Exit fullscreen":"Enter fullscreen";se("expandBtn").setAttribute("aria-label",i),gr.legend(),rn=!0});function a2(i){switch(i){case"start":case"restart":return li();case"new":return Xe.drive?Es():li();case"pause":return Fo();case"full":return Au();case"lighting":return Tu();case"ghost":if(!Bi){Xn("Finish a run first");break}Ze.ghost=!Ze.ghost,Xn(Ze.ghost?"Racing your last run":"Previous run hidden"),Oi();break;case"guidance":Ze.guide=!Ze.guide,Xn(Ze.guide?"Route markers on":"Route markers off"),Oi();break}}function o2(i,e){if(!Mu())return;let t=!e||e.timeStamp>1e12?performance.now():e.timeStamp;Xe.put(Nc?qn:Math.max(0,t-ko),i)}var Rs=fu({map:gr,kind:Su,send:o2,playing:Mu,home:fr,panel:()=>Et.open?Et:null,halt:r2,toggle:a2});Et.addEventListener("cancel",i=>{i.preventDefault(),Uo()});for(let[i,e]of Object.entries({prefs:Fo,pauseBtn:Fo,close:Uo,resume:Uo,expandBtn:Au,compare:Tu,audio:()=>{Ze.volume<=0?(Ze.volume=.36,Ze.sound=!0):Ze.sound=!Ze.sound,En()&&wn.enable(),wn.update(),Oi(),Bc(),En()&&mr.focus({preventScroll:!0})},start:()=>li(),retry:()=>li(),restartBtn:()=>li(),quit:Es,menu:Es,demo:()=>li(No.get("demo")==="bridge"?"bridge":"jump"),backToGame:Es,race:()=>{Ze.ghost=!0,Oi(),li()}}))se(i).addEventListener("click",e);function c2(){for(let[i]of Xe.events)wn.event(i),i==="respawn"&&Xn("Checkpoint restored",106),i==="across"&&Xn(Xe.game.shortcut?"Belt cleared":"Bridge crossed",101),i==="bump"&&Xe.game.phase==="pickup"&&Xe.game.z<4.9&&Xn("Collect the parcel on the left",154),["loading","deliver","reset","respawn","sending","across"].includes(i)&&Ne(se("announce"),Ic(Xe.game)[2])}function l2(){let i=Math.max(1,innerWidth),e=Math.max(1,innerHeight),t=Ze.quality;Ni=No.has("lite")||t==="lite"||t==="auto"&&(kc||matchMedia("(pointer:coarse)").matches);let s=Math.min(devicePixelRatio||1,Math.sqrt((Ni?1036800:2177280)/(i*e)),Ni?1.17:1.67);return hi.resize(Math.round(i*s),Math.round(e*s)),i/e}function Ts(i){if(!hi||ki)return;let e=l2(),t=Xe.game,n=fr(),s=n?vu(Xe.pose):Xe.pose;if(ci=n?_u(e,0,!0):Xe.camera(e,i),!ci)throw Error("No usable camera anchor");let r=En()&&Ze.ghost&&Bi&&!Xe.drive?Bi.get(t.steps):null;hi.draw(t,s,ci,{base:ui,lite:Ni,comfort:!Ze.motion||n,ghost:r}),As()==="run"&&cu(Xe,hi,Ze,Lo,ui,Oc,gr.guide),rn=!1}function Ru(i){if(!En())return;let e=Math.max(0,i-qn);qn=Math.max(i,qn);let t=0;for(;;){let s=Xe.advance(qn);if(c2(),t+=s.count,s.backlog<=0||t>h2)break}let n=Xe.game;wn.motor(n),Ts(Math.min(.2,e/1e3)),n.phase==="done"&&s2()}var h2=1200;function Cu(){if(!(ki||!hi)){if(Nc)rn&&Ts(0);else{Rs.poll();let i=performance.now();if(En()){if(Ze.quality==="auto"&&!Ni&&pr&&!Xe.drive){let e=i-pr;e>43&&e<250&&Do++,++Fc>=58&&(Do>30&&(kc=!0),Fc=Do=0)}pr=i,Ru(Math.max(0,i-ko))}else rn&&Ts(0)}requestAnimationFrame(Cu)}}addEventListener("resize",()=>rn=!0);function Iu(i){ki=!0,wn.mute(),Et.open&&Et.close(),Oo("home"),se("receipt").hidden=!0,document.body.setAttribute("data-failed",""),se("loadtext").hidden=se("fallback").hidden=!1,Ne(se("loadtext"),"This 3D scene needs WebGL 2. Reload to retry or watch the film."),i&&console.warn("Last Dispatch",i.message||i)}mr.addEventListener("webglcontextlost",i=>{i.preventDefault(),Iu()});var u2=xu(mr,(i,e)=>{Ne(se("loadtext"),"Loading depot \xB7 "+Math.round(i*94/e)+"%")}).then(i=>(hi=i,ki?!1:(Ts(0),se("loadtext").hidden=!0,Ne(se("start").firstElementChild,"Start run"),se("start").disabled=se("demo").disabled=!1,document.body.dataset.ready="",No.get("run")==="1"&&li(),Cu(),!0))).catch(i=>(Iu(i),!1));window.advanceTime=async i=>{if(!Number.isFinite(i)||i<0||i>6e4)throw RangeError("Advance by 0 to 60000 ms");if(Nc=!0,!await u2)throw Error("WebGL 2 unavailable");Rs.poll(),En()?Ru(qn+i):rn&&Ts(0)};window.render_game_to_text=()=>{let i=Xe.game,{x:e,y:t,z:n,body:s,wheel:r}=Xe.pose;return JSON.stringify({ready:!!hi&&!ki,failed:ki,mode:Et.open?"pause":As(),route:Xe.route,phase:i.phase,axes:"Metres. +Y up, \u2212Z toward dispatch, +X to the right of the sorting gate.",x:e,y:t,z:n,heading:s,wheel:r,velocity:[i.vx,i.vy,i.vz],goal:i.goal,near:i.near,carried:i.carrying,ground:i.grounded,falls:i.misses,jumps:i.boosts,crossing:i.cross,gate:i.gate,tick:i.tick,late:Xe.queue.late,seconds:i.seconds,device:Lo,ghost:!!Bi&&Ze.ghost,camera:ci&&{eye:ci.eye,anchor:ci.anchor,yaw:Xe.yaw,pitch:Xe.pitch,distance:ci.distance,held:ci.held},light:ui?"flat":"local",quality:Ni?"light":"full",prefs:Ze,bests:Ui})};
