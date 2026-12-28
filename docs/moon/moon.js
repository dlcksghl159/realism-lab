/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) | Meshoptimizer (../play/MESHOPT-LICENSE.txt) */
var Or=[{name:"L1",phase:0,hip:[-1.166,.814,-1.223],foot:[-2.154,.118,-2.428],lengths:[1.116,1.432],heading:.42},{name:"R1",phase:1,hip:[1.166,.814,-1.223],foot:[2.154,.118,-2.428],lengths:[1.116,1.432],heading:-.42},{name:"L2",phase:1,hip:[-1.39,.667,0],foot:[-2.926,.118,-.16],lengths:[1.122,1.51],heading:1.31},{name:"R2",phase:0,hip:[1.39,.667,0],foot:[2.926,.118,-.16],lengths:[1.122,1.51],heading:-1.31},{name:"L3",phase:0,hip:[-1.465,.59,1.19],foot:[-2.465,.118,2.596],lengths:[1.21,1.535],heading:2.665},{name:"R3",phase:1,hip:[1.465,.59,1.19],foot:[2.465,.118,2.596],lengths:[1.21,1.535],heading:-2.665}];function eh(n){if(!Number.isSafeInteger(n)||n<0)throw new RangeError("Expected a nonnegative tick")}function Yf(n){if(typeof n!="string"||!n.trim())throw new TypeError("Expected a nonempty target ID")}var Br=class{#e=null;#s=-1;#n=0;#r;constructor(e=0){eh(e),this.#r=e}#t(e){if(eh(e),e<this.#s)throw new RangeError("Out-of-order interaction tick");this.#s=e}#i(e,t){let i=this.#e;return this.#e=null,{...i,tick:e,result:t}}step(e,{target:t,pressed:i=!1,ready:s=!1}){if(Yf(t),typeof i!="boolean"||typeof s!="boolean")throw new TypeError("Expected boolean flags");if(e===this.#s)throw new RangeError("Resolve only once per tick");this.#t(e);let r=[],a=this.#e;return a&&(a.target!==t?r.push(this.#i(e,"cancelled")):e-a.start>this.#r?r.push(this.#i(e,"rejected")):i&&r.push(this.#i(e,"replaced"))),i&&(this.#e={id:++this.#n,target:t,start:e}),this.#e&&s?r.push(this.#i(e,"accepted")):this.#e&&this.#r===0&&r.push(this.#i(e,"rejected")),r}interrupt(e){return this.#t(e),this.#e?[this.#i(e,"cancelled")]:[]}};var On=n=>Array.isArray(n)&&n.length===3&&n.every(Number.isFinite),Jf=(n,e)=>n[0]*e[0]+n[1]*e[1]+n[2]*e[2],si=(n,e)=>[e*n[0],e*n[1],e*n[2]],sh=(n,e)=>[n[0]-e[0],n[1]-e[1],n[2]-e[2]],zr=(n,e)=>[n[0]+e[0],n[1]+e[1],n[2]+e[2]],th=(n,e)=>sh(n,si(e,Jf(n,e))),nh=n=>Math.abs(n)<1e-4?1-n*n/6:Math.sin(n)/n;function Gs(n,e,t,i=[0,1,0]){if(!On(n)||!On(e)||!On(i)||!Array.isArray(t)||t.length!==2||!t.every(b=>Number.isFinite(b)&&b>0))throw RangeError("Finite XYZ vectors and two positive link lengths required");let[s,r]=t,a=sh(e,n),o=Math.hypot(...a),c=Math.min(s+r,Math.max(Math.abs(s-r),o)),l=o>0?si(a,1/o):[0,0,1],u=th(i,l);if(Math.hypot(...u)<1e-8*Math.max(1,Math.hypot(...i))){let b=[0,0,0];b[l.map(Math.abs).indexOf(Math.min(...l.map(Math.abs)))]=1,u=th(b,l)}u=si(u,1/Math.hypot(...u));let h=c===o?e.slice():zr(n,si(l,c)),f=c===0?0:((s-r)*(s+r)+c*c)/(2*c),p=Math.sqrt(Math.max(0,(s-f)*(s+f))),g=zr(zr(n,si(l,f)),si(u,p));if(!On(g)||!On(h))throw RangeError("Use a smaller numerical range");return{knee:g,foot:h,limited:o!==c,error:Math.abs(o-c)}}function rh(n,e,t){let i=Math.cos(t),s=Math.sin(t);return[i*n+s*e,i*e-s*n]}function Pi(n,e){if(!On(e)||![n.x,n.z,n.yaw].every(Number.isFinite))throw RangeError("Expected a planar root pose and an XYZ marker");let[t,i]=rh(e[0],e[2],n.yaw);return[t+n.x,e[1],i+n.z]}function Kf(n,e,t,i,s=!0){if(!Number.isFinite(i)||i<0)throw RangeError("Nonnegative finite horizon required");let r=Pi(n,t),a=Pi(e,t),o=e.yaw-n.yaw,c=s?Math.atan2(Math.sin(o),Math.cos(o))*.5:0,[l,u]=rh(a[0]-r[0],a[2]-r[2],(i+1)*c),h=i*nh(i*c)/nh(c),f=[a[0]+l*h,a[1],a[2]+u*h];if(!On(f))throw RangeError("Use a smaller numerical range");return f}function Zf(n,e,t,i){if(!On(n)||!On(e)||!Number.isFinite(t)||t<0||t>1||!Number.isFinite(i)||i<0)throw RangeError("Expected two XYZ points, normalized phase and nonnegative lift");let s=t*t*(3-2*t),r=zr(si(n,1-s),si(e,s));return r[1]+=i*16*t**2*(1-t)**2,r}function ah(n,e,t){if(![n,e].every(o=>Array.isArray(o)&&o.length===2&&o.every(Number.isFinite))||!Number.isFinite(t)||t<0)throw RangeError("Expected XZ vectors and nonnegative allowance");let i=e[0]-n[0],s=e[1]-n[1],r=Math.hypot(i,s);if(!Number.isFinite(r))throw RangeError("Use a smaller numerical range");if(r<=t)return e.slice();let a=t/r;return[n[0]+a*i,n[1]+a*s]}function ih(n){return Math.atan2(Math.sin(n),Math.cos(n))}var Vr=class{constructor(e,t,{swingTicks:i,historyTicks:s,lift:r,first:a=0}){if(![0,1].includes(a)||!Array.isArray(e)||!e.length||![0,1].every(o=>e.some(c=>c.phase===o))||!Number.isSafeInteger(i)||i<2||!Number.isSafeInteger(s)||s<1||s>2048||!Number.isFinite(r)||r<0)throw RangeError("Two sets, positive whole tick durations and a lift height required");this.rig=e.map(({hip:o,foot:c,lengths:l,phase:u})=>{if(![0,1].includes(u)||Gs(o,c,l).limited)throw RangeError("Every leg must start in reach and belong to set zero or one");return{hip:[...o],foot:[...c],lengths:[...l],phase:u}}),this.lift=r,this.swingTicks=i,this.historyTicks=s,this.first=a,this.reset(t)}reset(e){return this.history=[{x:e.x,z:e.z,yaw:e.yaw}],this.phase=this.first,this.elapsed=0,this.landed=-1,this.quiet=this.historyTicks,this.left=0,this.feet=this.rig.map(t=>{let i=Pi(e,t.hip),s=Pi(e,t.foot);return{hip:i,goal:s,start:s,planted:!0,startYaw:e.yaw,yaw:e.yaw,...Gs(i,s,t.lengths)}}),this.feet}step(e,{rise:t=0,continuous:i=!1,landing:s=null,path:r=null}={}){if(![e.x,e.z,e.yaw,t].every(Number.isFinite))throw RangeError("A finite root pose and height required");let{x:a,z:o,yaw:c}=e,l=this.history.at(-1),u=l.x===a&&l.z===o&&c===l.yaw;this.quiet=u?this.quiet+1:0,this.history.push({x:a,z:o,yaw:c}),this.history.length>this.historyTicks+1&&this.history.shift();let h=this.swingTicks;this.landed=-1;let f=this.history.length<=this.historyTicks?1:this.historyTicks,p=this.history.at(-f-1),g=i||!u||this.elapsed>0||this.left>0;u||(this.left=2),g&&this.elapsed++;let b=this.elapsed,m=b/h,d=m*m*(3-2*m),w=(1.5*h-b)/f;for(let v=0;v<this.feet.length;v++){let x=this.feet[v],E=this.rig[v],T=Pi(e,E.hip);T[1]+=t;let R=g&&E.phase===this.phase;if(x.planted=!R||b===h,R){b===1&&(x.start=x.goal,x.startYaw=x.yaw);let L=Kf(p,e,E.foot,w),y=s?s(L,v):L,M=c+ih(c-p.yaw)*w,P=Zf(x.start,y,m,this.lift);x.goal=r?r(P,v):P,x.yaw=x.startYaw+d*ih(M-x.startYaw)}x.hip=T,Object.assign(x,Gs(T,x.goal,E.lengths))}return b===h&&(this.elapsed=0,this.landed=this.phase,this.phase=1-this.phase,this.quiet>=this.historyTicks&&(this.left=Math.max(0,this.left-1))),this.feet}};function ch(n,e,t){if(!(t>0&&Number.isFinite(n)&&Number.isFinite(e)&&Number.isFinite(t)))throw RangeError("Expected a positive radius and finite coordinates")}function lh(n){let{min:e,max:t}=n;if(!(e&&t&&[e[0],e[2],t[0],t[2]].every(Number.isFinite)&&e[0]<=t[0]&&e[2]<=t[2]))throw RangeError("Expected ordered XZ bounds")}var oh=(n,e,t)=>Math.max(e,Math.min(t,n));function hh(n,e,t,i){let{min:s,max:r}=i,a=n-oh(n,s[0],r[0]),o=e-oh(e,s[2],r[2]),c=Math.hypot(a,o);if(c>=t)return null;if(c>1e-13)return{x:a/c,z:o/c,depth:t-c};let l=[n-s[0],r[0]-n,e-s[2],r[2]-e],u=Math.min(...l),h=l.indexOf(u);return{x:[-1,1,0,0][h],z:[0,0,-1,1][h],depth:t+u}}function uh(n,e,t,i,s,r){let{min:a,max:o}=r,c=a[0],l=o[0],u=a[2],h=o[2];if(Math.max(n,n+t)<c-s||Math.min(n,n+t)>l+s||Math.max(e,e+i)<u-s||Math.min(e,e+i)>h+s)return null;let f=1/0,p=0,g=0;if(t!==0){let m=((t>0?c-s:l+s)-n)/t,d=e+m*i;m>=-1e-12&&m<=1&&d>=u&&d<=h&&(f=m,p=t>0?-1:1)}if(i!==0){let m=((i>0?u-s:h+s)-e)/i,d=n+m*t;m>=-1e-12&&m<=1&&m<f&&d>=c&&d<=l&&(f=m,p=0,g=i>0?-1:1)}let b=t*t+i*i;for(let m of[-1,1])for(let d of[-1,1]){let w=n-(m<0?c:l),v=e-(d<0?u:h),x=w*t+v*i;if(x>=0)continue;let E=w*w+v*v-s*s,T=x*x-b*E;if(T<=0)continue;let R=Math.max(0,E/(-x+Math.sqrt(T)));if(R>1||R>=f)continue;let L=w+R*t,y=v+R*i;if(L*m<0||y*d<0)continue;let M=Math.hypot(L,y);M&&(f=R,p=L/M,g=y/M)}return f===1/0?null:{time:Math.max(0,f),x:p,z:g}}function dh(n,e,t,i,s,r){if(ch(n,e,s),lh(r),!Number.isFinite(t)||!Number.isFinite(i))throw RangeError("Non-finite displacement");let a=hh(n,e,s,r);return a?{...a,time:0}:uh(n,e,t,i,s,r)}function as(n,e,t,i,s,r,{skin:a=1e-5,iterations:o=6}={}){if(ch(n,e,s),!Number.isFinite(t)||!Number.isFinite(i)||!Number.isFinite(a)||a<0||!Number.isSafeInteger(o)||o<1||o>64)throw RangeError("Invalid move parameters");let c=[],l=Math.max(1e-12,s*1e-10);for(let f of r)lh(f);let u=n,h=e;for(let f=0;f<=o;f++){let p=null;for(let g of r){let b=hh(n,e,s,g);b&&b.depth>l&&(!p||b.depth>p.depth)&&(p=b)}if(!p)break;if(f===o)return{x:u,z:h,hits:c,blocked:!0,exhausted:!0};n+=p.x*(p.depth+a),e+=p.z*(p.depth+a)}for(let f=0;f<o&&Math.hypot(t,i)>l;f++){let p=null;for(let m=0;m<r.length;m++){let d=uh(n,e,t,i,s,r[m]);d&&(!p||d.time<p.time)&&(p={...d,index:m})}if(!p){n+=t,e+=i,t=i=0;break}c.push(p);let g=p.x*t+p.z*i,b=Math.max(0,p.time-a/Math.max(-g,l));n+=t*b,e+=i*b,t-=p.x*g,i-=p.z*g,t*=1-b,i*=1-b}return{x:n,z:e,hits:c,blocked:!1,exhausted:Math.hypot(t,i)>l}}function Hr(n,e,t){if(!Array.isArray(t)||!Number.isFinite(Math.hypot(n,e)))throw RangeError("Finite displacement and an array of normals required");let i=t.map(c=>{let l=Math.hypot(c.x,c.z);if(!Number.isFinite(l)||l<=0)throw RangeError("Nonzero finite outward normal required");return{x:c.x/l,z:c.z/l}}),s=1e-12*Math.hypot(n,e),r=(c,l)=>i.every(u=>u.x*c+u.z*l>=-s);if(r(n,e))return{x:n,z:e};let a=Math.hypot(n,e),o={x:0,z:0};for(let c of i){let l=n*c.x+e*c.z;if(l>=0||-l>a)continue;let u=n-c.x*l,h=e-c.z*l;r(u,h)&&-l<a&&(a=-l,o={x:u,z:h})}return o}function fh(n,e,t,i,s){let r=[];for(let a=0;a<i.length;a++){let{min:o,max:c}=i[a],l=n-Math.max(o[0],Math.min(c[0],n)),u=e-Math.max(o[2],Math.min(c[2],e)),h=Math.hypot(l,u);h<=t+s&&h>0&&r.push({index:a,x:l/h,z:u/h})}return r}function ph(n,e,t,i,s,r,{skin:a=1e-5,iterations:o=6}={}){if(!Number.isFinite(Math.hypot(t,i)))throw RangeError("Expected finite displacement");let c=as(n,e,0,0,s,r,{skin:a,iterations:o});if(c.blocked)return{...c,contacts:[]};n=c.x,e=c.z;let l=Math.max(1e-12,s*1e-10),u=a+l,h=[];for(let f=0;f<o&&Math.hypot(t,i)>l;f++){let p=null;for(let w=0;w<r.length;w++){let v=dh(n,e,t,i,s,r[w]);v===null||t*v.x+i*v.z>=-l||(!p||v.time<p.time)&&(p={...v,index:w})}if(!p){n+=t,e+=i,t=i=0;break}h.push(p);let g=-(p.x*t+p.z*i),b=Math.max(0,p.time-a/Math.max(l,g));n+=t*b,e+=i*b;let m=fh(n,e,s,r,u);m.some(w=>w.index===p.index)||m.push(p);let d=Hr(t*(1-b),i*(1-b),m);t=d.x,i=d.z}return{x:n,z:e,hits:h,blocked:!1,exhausted:Math.hypot(t,i)>l,contacts:fh(n,e,s,r,u)}}function mh(n,e,t){if(t.blocked||t.exhausted)return{x:0,z:0};for(let i of t.hits){let s=Math.min(0,i.x*n+i.z*e);n-=i.x*s,e-=i.z*s}return Hr(n,e,t.contacts)}function Ws(n){return Math.atan2(Math.sin(n),Math.cos(n))}function gh(n,e,{hz:t=120,first:i=0,tuck:s=0,cadence:r=15}={}){let a=n.map(o=>({...o,foot:o.foot.map((c,l)=>l===1?c:c+(o.hip[l]-c)*s)}));return new Vr(a,e,{swingTicks:t/r,historyTicks:t/30,lift:.28,first:i})}function bh(n,e,t,i,{radius:s=3.8,turn:r=5,brake:a=270,move:o=as,response:c="history"}={}){let l=e[0]!==0||e[1]!==0,u=l?270:a,h=u===1/0?e.slice():ah(n.v,e,u*t),f=n.x,p=n.z,g=o(f,p,h[0]*t,h[1]*t,s,i);if(l){let b=Math.atan2(-e[0],-e[1]),m=Ws(b-n.yaw);n.yaw+=Math.min(r*t,Math.max(-r*t,m))}if(n.x=g.x,n.z=g.z,g.blocked||g.exhausted)n.v=[0,0];else if(c==="combined"){let b=mh(h[0],h[1],g);n.v=[b.x,b.z]}else if(c==="terminal"){let b=Hr(h[0],h[1],g.contacts);n.v=[b.x,b.z]}else if(c==="travel")n.v=[(n.x-f)/t,(n.z-p)/t];else if(c==="history"){for(let b of g.hits){let m=Math.min(0,b.x*h[0]+b.z*h[1]);h[0]-=m*b.x,h[1]-=m*b.z}n.v=h}else throw Error("Unrecognized movement response");return g}var Bn=1/120,$f={radius:3.8,brake:1/0,turn:5,move:ph,response:"combined"};function Qf(n,e){return n.map(t=>{let i=t.foot.slice();return t.name.endsWith("1")&&(i[0]+=Math.sign(i[0])*e),{...t,foot:i}})}var ep={cadence:20,shift:.2,toe:.29879621679392954};function Gr(n,e,t,{cadence:i,shift:s,first:r=0,toe:a}=ep){let o=gh(Qf(n,s),e,{cadence:i,first:r}),c=0;function l(h){let f=as(h[0],h[2],0,0,a,t);return c+=Number(f.blocked||f.exhausted),[f.x,h[1],f.z]}function u(h){let f=bh(e,h,Bn,t,$f);return c=0,o.step(e,t.length?{path:l,landing:l}:{}),{move:f,failures:c}}return{root:e,rig:o,advance:u}}var kh=0,Wc=1,Oh=2;var qc=1,Bh=2,In=3,jn=0,Wt=1,gn=2,Kn=0,Ui=1,ur=2,Xc=3,jc=4,zh=5,fi=100,Vh=101,Hh=102,Gh=103,Wh=104,qh=200,Xh=201,jh=202,Yh=203,da=204,fa=205,Jh=206,Kh=207,Zh=208,$h=209,Qh=210,eu=211,tu=212,nu=213,iu=214,Fa=0,Na=1,Ua=2,ki=3,ka=4,Oa=5,Ba=6,za=7,Yc=0,su=1,ru=2,Zn=0,au=1,ou=2,cu=3,lu=4,hu=5,uu=6,du=7;var Jc=300,Wi=301,qi=302,Va=303,Ha=304,dr=306,_s=1e3,di=1001,pa=1002,Nt=1003,fu=1004;var fr=1005;var Rt=1006,Ga=1007;var bn=1008;var Ot=1009,Kc=1010,Zc=1011,Is=1012,Wa=1013,xn=1014,Dn=1015,Ln=1016,qa=1017,Xa=1018,Ds=1020,$c=35902,Qc=35899,el=1021,tl=1022,Ct=1023,Ms=1026,Ls=1027,nl=1028,ja=1029,il=1030,Ya=1031;var Ja=1033,pr=33776,mr=33777,gr=33778,br=33779,Ka=35840,Za=35841,$a=35842,Qa=35843,eo=36196,to=37492,no=37496,io=37808,so=37809,ro=37810,ao=37811,oo=37812,co=37813,lo=37814,ho=37815,uo=37816,fo=37817,po=37818,mo=37819,go=37820,bo=37821,xo=36492,vo=36494,yo=36495,_o=36283,Mo=36284,wo=36285,So=36286;var Ks=2300,ma=2301,ha=2302,kc=2400,Oc=2401,Bc=2402;var pu=3200,mu=3201;var gu=0,bu=1,$n="",rn="srgb",Oi="srgb-linear",Zs="linear",$e="srgb";var Ni=7680;var zc=519,xu=512,vu=513,yu=514,sl=515,_u=516,Mu=517,wu=518,Su=519,Vc=35044;var rl="300 es",wn=2e3,$s=2001;var Yn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Lt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var pc=Math.PI/180,ga=180/Math.PI;function xr(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Lt[n&255]+Lt[n>>8&255]+Lt[n>>16&255]+Lt[n>>24&255]+"-"+Lt[e&255]+Lt[e>>8&255]+"-"+Lt[e>>16&15|64]+Lt[e>>24&255]+"-"+Lt[t&63|128]+Lt[t>>8&255]+"-"+Lt[t>>16&255]+Lt[t>>24&255]+Lt[i&255]+Lt[i>>8&255]+Lt[i>>16&255]+Lt[i>>24&255]).toLowerCase()}function Ge(n,e,t){return Math.max(e,Math.min(t,n))}function tp(n,e){return(n%e+e)%e}function mc(n,e,t){return(1-t)*n+t*e}function qs(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Jt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var We=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Ge(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Ge(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Gt=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let c=i[s+0],l=i[s+1],u=i[s+2],h=i[s+3],f=r[a+0],p=r[a+1],g=r[a+2],b=r[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h;return}if(o===1){e[t+0]=f,e[t+1]=p,e[t+2]=g,e[t+3]=b;return}if(h!==b||c!==f||l!==p||u!==g){let m=1-o,d=c*f+l*p+u*g+h*b,w=d>=0?1:-1,v=1-d*d;if(v>Number.EPSILON){let E=Math.sqrt(v),T=Math.atan2(E,d*w);m=Math.sin(m*T)/E,o=Math.sin(o*T)/E}let x=o*w;if(c=c*m+f*x,l=l*m+p*x,u=u*m+g*x,h=h*m+b*x,m===1-o){let E=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=E,l*=E,u*=E,h*=E}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],c=i[s+1],l=i[s+2],u=i[s+3],h=r[a],f=r[a+1],p=r[a+2],g=r[a+3];return e[t]=o*g+u*h+c*p-l*f,e[t+1]=c*g+u*f+l*h-o*p,e[t+2]=l*g+u*p+o*f-c*h,e[t+3]=u*g-o*h-c*f-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(i/2),u=o(s/2),h=o(r/2),f=c(i/2),p=c(s/2),g=c(r/2);switch(a){case"XYZ":this._x=f*u*h+l*p*g,this._y=l*p*h-f*u*g,this._z=l*u*g+f*p*h,this._w=l*u*h-f*p*g;break;case"YXZ":this._x=f*u*h+l*p*g,this._y=l*p*h-f*u*g,this._z=l*u*g-f*p*h,this._w=l*u*h+f*p*g;break;case"ZXY":this._x=f*u*h-l*p*g,this._y=l*p*h+f*u*g,this._z=l*u*g+f*p*h,this._w=l*u*h-f*p*g;break;case"ZYX":this._x=f*u*h-l*p*g,this._y=l*p*h+f*u*g,this._z=l*u*g-f*p*h,this._w=l*u*h+f*p*g;break;case"YZX":this._x=f*u*h+l*p*g,this._y=l*p*h+f*u*g,this._z=l*u*g-f*p*h,this._w=l*u*h-f*p*g;break;case"XZY":this._x=f*u*h-l*p*g,this._y=l*p*h-f*u*g,this._z=l*u*g+f*p*h,this._w=l*u*h+f*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],u=t[6],h=t[10],f=i+o+h;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(u-c)*p,this._y=(r-l)*p,this._z=(a-s)*p}else if(i>o&&i>h){let p=2*Math.sqrt(1+i-o-h);this._w=(u-c)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+l)/p}else if(o>h){let p=2*Math.sqrt(1+o-i-h);this._w=(r-l)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(c+u)/p}else{let p=2*Math.sqrt(1+h-i-o);this._w=(a-s)/p,this._x=(r+l)/p,this._y=(c+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ge(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,u=t._w;return this._x=i*u+a*o+s*l-r*c,this._y=s*u+a*c+r*o-i*l,this._z=r*u+a*l+i*c-s*o,this._w=a*u-i*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let i=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+i*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=i,this._y=s,this._z=r,this;let c=1-o*o;if(c<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*i+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,o),h=Math.sin((1-t)*u)/l,f=Math.sin(t*u)/l;return this._w=a*h+this._w*f,this._x=i*h+this._x*f,this._y=s*h+this._y*f,this._z=r*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(xh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(xh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*i),u=2*(o*t-r*s),h=2*(r*i-a*t);return this.x=t+c*l+a*h-o*u,this.y=i+c*u+o*l-r*h,this.z=s+c*h+r*u-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this.z=Ge(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this.z=Ge(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Ge(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-i*c,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return gc.copy(this).projectOnVector(e),this.sub(gc)}reflect(e){return this.sub(gc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Ge(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},gc=new O,xh=new Gt,Le=class n{constructor(e,t,i,s,r,a,o,c,l){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,c,l)}set(e,t,i,s,r,a,o,c,l){let u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=c,u[6]=i,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],c=i[6],l=i[1],u=i[4],h=i[7],f=i[2],p=i[5],g=i[8],b=s[0],m=s[3],d=s[6],w=s[1],v=s[4],x=s[7],E=s[2],T=s[5],R=s[8];return r[0]=a*b+o*w+c*E,r[3]=a*m+o*v+c*T,r[6]=a*d+o*x+c*R,r[1]=l*b+u*w+h*E,r[4]=l*m+u*v+h*T,r[7]=l*d+u*x+h*R,r[2]=f*b+p*w+g*E,r[5]=f*m+p*v+g*T,r[8]=f*d+p*x+g*R,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8];return t*a*u-t*o*l-i*r*u+i*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=u*a-o*l,f=o*c-u*r,p=l*r-a*c,g=t*h+i*f+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let b=1/g;return e[0]=h*b,e[1]=(s*l-u*i)*b,e[2]=(o*i-s*a)*b,e[3]=f*b,e[4]=(u*t-s*c)*b,e[5]=(s*r-o*t)*b,e[6]=p*b,e[7]=(i*c-l*t)*b,e[8]=(a*t-i*r)*b,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(bc.makeScale(e,t)),this}rotate(e){return this.premultiply(bc.makeRotation(-e)),this}translate(e,t){return this.premultiply(bc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},bc=new Le;function al(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function ws(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Eu(){let n=ws("canvas");return n.style.display="block",n}var vh={};function Ss(n){n in vh||(vh[n]=!0,console.warn(n))}function Au(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var yh=new Le().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),_h=new Le().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function np(){let n={enabled:!0,workingColorSpace:Oi,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===$e&&(s.r=Xn(s.r),s.g=Xn(s.g),s.b=Xn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===$e&&(s.r=ys(s.r),s.g=ys(s.g),s.b=ys(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===$n?Zs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Ss("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Ss("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Oi]:{primaries:e,whitePoint:i,transfer:Zs,toXYZ:yh,fromXYZ:_h,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:rn},outputColorSpaceConfig:{drawingBufferColorSpace:rn}},[rn]:{primaries:e,whitePoint:i,transfer:$e,toXYZ:yh,fromXYZ:_h,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:rn}}}),n}var je=np();function Xn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ys(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var os,ba=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{os===void 0&&(os=ws("canvas")),os.width=e.width,os.height=e.height;let s=os.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=os}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ws("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Xn(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Xn(t[i]/255)*255):t[i]=Xn(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},ip=0,Es=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ip++}),this.uuid=xr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(xc(s[a].image)):r.push(xc(s[a]))}else r=xc(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function xc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?ba.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var sp=0,vc=new O,Kt=class n extends Yn{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=di,s=di,r=Rt,a=bn,o=Ct,c=Ot,l=n.DEFAULT_ANISOTROPY,u=$n){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:sp++}),this.uuid=xr(),this.name="",this.source=new Es(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new We(0,0),this.repeat=new We(1,1),this.center=new We(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Le,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(vc).x}get height(){return this.source.getSize(vc).y}get depth(){return this.source.getSize(vc).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Jc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case _s:e.x=e.x-Math.floor(e.x);break;case di:e.x=e.x<0?0:1;break;case pa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case _s:e.y=e.y-Math.floor(e.y);break;case di:e.y=e.y<0?0:1;break;case pa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Kt.DEFAULT_IMAGE=null;Kt.DEFAULT_MAPPING=Jc;Kt.DEFAULT_ANISOTROPY=1;var He=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,c=e.elements,l=c[0],u=c[4],h=c[8],f=c[1],p=c[5],g=c[9],b=c[2],m=c[6],d=c[10];if(Math.abs(u-f)<.01&&Math.abs(h-b)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+b)<.1&&Math.abs(g+m)<.1&&Math.abs(l+p+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(l+1)/2,x=(p+1)/2,E=(d+1)/2,T=(u+f)/4,R=(h+b)/4,L=(g+m)/4;return v>x&&v>E?v<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(v),s=T/i,r=R/i):x>E?x<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),i=T/s,r=L/s):E<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),i=R/r,s=L/r),this.set(i,s,r,t),this}let w=Math.sqrt((m-g)*(m-g)+(h-b)*(h-b)+(f-u)*(f-u));return Math.abs(w)<.001&&(w=1),this.x=(m-g)/w,this.y=(h-b)/w,this.z=(f-u)/w,this.w=Math.acos((l+p+d-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this.z=Ge(this.z,e.z,t.z),this.w=Ge(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this.z=Ge(this.z,e,t),this.w=Ge(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Ge(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},xa=class extends Yn{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Rt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new He(0,0,e,t),this.scissorTest=!1,this.viewport=new He(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new Kt(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:Rt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Es(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Pt=class extends xa{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Qs=class extends Kt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Nt,this.minFilter=Nt,this.wrapR=di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var va=class extends Kt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Nt,this.minFilter=Nt,this.wrapR=di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var pi=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(yn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(yn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=yn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,yn):yn.fromBufferAttribute(r,a),yn.applyMatrix4(e.matrixWorld),this.expandByPoint(yn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Wr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Wr.copy(i.boundingBox)),Wr.applyMatrix4(e.matrixWorld),this.union(Wr)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,yn),yn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Xs),qr.subVectors(this.max,Xs),cs.subVectors(e.a,Xs),ls.subVectors(e.b,Xs),hs.subVectors(e.c,Xs),ri.subVectors(ls,cs),ai.subVectors(hs,ls),Ii.subVectors(cs,hs);let t=[0,-ri.z,ri.y,0,-ai.z,ai.y,0,-Ii.z,Ii.y,ri.z,0,-ri.x,ai.z,0,-ai.x,Ii.z,0,-Ii.x,-ri.y,ri.x,0,-ai.y,ai.x,0,-Ii.y,Ii.x,0];return!yc(t,cs,ls,hs,qr)||(t=[1,0,0,0,1,0,0,0,1],!yc(t,cs,ls,hs,qr))?!1:(Xr.crossVectors(ri,ai),t=[Xr.x,Xr.y,Xr.z],yc(t,cs,ls,hs,qr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,yn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(yn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(zn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),zn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),zn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),zn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),zn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),zn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),zn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),zn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(zn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},zn=[new O,new O,new O,new O,new O,new O,new O,new O],yn=new O,Wr=new pi,cs=new O,ls=new O,hs=new O,ri=new O,ai=new O,Ii=new O,Xs=new O,qr=new O,Xr=new O,Di=new O;function yc(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Di.fromArray(n,r);let o=s.x*Math.abs(Di.x)+s.y*Math.abs(Di.y)+s.z*Math.abs(Di.z),c=e.dot(Di),l=t.dot(Di),u=i.dot(Di);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}var rp=new pi,js=new O,_c=new O,Bi=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):rp.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;js.subVectors(e,this.center);let t=js.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(js,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(_c.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(js.copy(e.center).add(_c)),this.expandByPoint(js.copy(e.center).sub(_c))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Vn=new O,Mc=new O,jr=new O,oi=new O,wc=new O,Yr=new O,Sc=new O,er=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Vn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Vn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Vn.copy(this.origin).addScaledVector(this.direction,t),Vn.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Mc.copy(e).add(t).multiplyScalar(.5),jr.copy(t).sub(e).normalize(),oi.copy(this.origin).sub(Mc);let r=e.distanceTo(t)*.5,a=-this.direction.dot(jr),o=oi.dot(this.direction),c=-oi.dot(jr),l=oi.lengthSq(),u=Math.abs(1-a*a),h,f,p,g;if(u>0)if(h=a*c-o,f=a*o-c,g=r*u,h>=0)if(f>=-g)if(f<=g){let b=1/u;h*=b,f*=b,p=h*(h+a*f+2*o)+f*(a*h+f+2*c)+l}else f=r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*c)+l;else f=-r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*c)+l;else f<=-g?(h=Math.max(0,-(-a*r+o)),f=h>0?-r:Math.min(Math.max(-r,-c),r),p=-h*h+f*(f+2*c)+l):f<=g?(h=0,f=Math.min(Math.max(-r,-c),r),p=f*(f+2*c)+l):(h=Math.max(0,-(a*r+o)),f=h>0?r:Math.min(Math.max(-r,-c),r),p=-h*h+f*(f+2*c)+l);else f=a>0?-r:r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Mc).addScaledVector(jr,f),p}intersectSphere(e,t){Vn.subVectors(e.center,this.origin);let i=Vn.dot(this.direction),s=Vn.dot(Vn)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,c=i+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(i=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(i=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),u>=0?(r=(e.min.y-f.y)*u,a=(e.max.y-f.y)*u):(r=(e.max.y-f.y)*u,a=(e.min.y-f.y)*u),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-f.z)*h,c=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,c=(e.min.z-f.z)*h),i>c||o>s)||((o>i||i!==i)&&(i=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Vn)!==null}intersectTriangle(e,t,i,s,r){wc.subVectors(t,e),Yr.subVectors(i,e),Sc.crossVectors(wc,Yr);let a=this.direction.dot(Sc),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;oi.subVectors(this.origin,e);let c=o*this.direction.dot(Yr.crossVectors(oi,Yr));if(c<0)return null;let l=o*this.direction.dot(wc.cross(oi));if(l<0||c+l>a)return null;let u=-o*oi.dot(Sc);return u<0?null:this.at(u/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},it=class n{constructor(e,t,i,s,r,a,o,c,l,u,h,f,p,g,b,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,c,l,u,h,f,p,g,b,m)}set(e,t,i,s,r,a,o,c,l,u,h,f,p,g,b,m){let d=this.elements;return d[0]=e,d[4]=t,d[8]=i,d[12]=s,d[1]=r,d[5]=a,d[9]=o,d[13]=c,d[2]=l,d[6]=u,d[10]=h,d[14]=f,d[3]=p,d[7]=g,d[11]=b,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,s=1/us.setFromMatrixColumn(e,0).length(),r=1/us.setFromMatrixColumn(e,1).length(),a=1/us.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let f=a*u,p=a*h,g=o*u,b=o*h;t[0]=c*u,t[4]=-c*h,t[8]=l,t[1]=p+g*l,t[5]=f-b*l,t[9]=-o*c,t[2]=b-f*l,t[6]=g+p*l,t[10]=a*c}else if(e.order==="YXZ"){let f=c*u,p=c*h,g=l*u,b=l*h;t[0]=f+b*o,t[4]=g*o-p,t[8]=a*l,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=p*o-g,t[6]=b+f*o,t[10]=a*c}else if(e.order==="ZXY"){let f=c*u,p=c*h,g=l*u,b=l*h;t[0]=f-b*o,t[4]=-a*h,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*u,t[9]=b-f*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let f=a*u,p=a*h,g=o*u,b=o*h;t[0]=c*u,t[4]=g*l-p,t[8]=f*l+b,t[1]=c*h,t[5]=b*l+f,t[9]=p*l-g,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let f=a*c,p=a*l,g=o*c,b=o*l;t[0]=c*u,t[4]=b-f*h,t[8]=g*h+p,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-l*u,t[6]=p*h+g,t[10]=f-b*h}else if(e.order==="XZY"){let f=a*c,p=a*l,g=o*c,b=o*l;t[0]=c*u,t[4]=-h,t[8]=l*u,t[1]=f*h+b,t[5]=a*u,t[9]=p*h-g,t[2]=g*h-p,t[6]=o*u,t[10]=b*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ap,e,op)}lookAt(e,t,i){let s=this.elements;return nn.subVectors(e,t),nn.lengthSq()===0&&(nn.z=1),nn.normalize(),ci.crossVectors(i,nn),ci.lengthSq()===0&&(Math.abs(i.z)===1?nn.x+=1e-4:nn.z+=1e-4,nn.normalize(),ci.crossVectors(i,nn)),ci.normalize(),Jr.crossVectors(nn,ci),s[0]=ci.x,s[4]=Jr.x,s[8]=nn.x,s[1]=ci.y,s[5]=Jr.y,s[9]=nn.y,s[2]=ci.z,s[6]=Jr.z,s[10]=nn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],c=i[8],l=i[12],u=i[1],h=i[5],f=i[9],p=i[13],g=i[2],b=i[6],m=i[10],d=i[14],w=i[3],v=i[7],x=i[11],E=i[15],T=s[0],R=s[4],L=s[8],y=s[12],M=s[1],P=s[5],z=s[9],V=s[13],W=s[2],D=s[6],k=s[10],q=s[14],F=s[3],ie=s[7],ne=s[11],pe=s[15];return r[0]=a*T+o*M+c*W+l*F,r[4]=a*R+o*P+c*D+l*ie,r[8]=a*L+o*z+c*k+l*ne,r[12]=a*y+o*V+c*q+l*pe,r[1]=u*T+h*M+f*W+p*F,r[5]=u*R+h*P+f*D+p*ie,r[9]=u*L+h*z+f*k+p*ne,r[13]=u*y+h*V+f*q+p*pe,r[2]=g*T+b*M+m*W+d*F,r[6]=g*R+b*P+m*D+d*ie,r[10]=g*L+b*z+m*k+d*ne,r[14]=g*y+b*V+m*q+d*pe,r[3]=w*T+v*M+x*W+E*F,r[7]=w*R+v*P+x*D+E*ie,r[11]=w*L+v*z+x*k+E*ne,r[15]=w*y+v*V+x*q+E*pe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],u=e[2],h=e[6],f=e[10],p=e[14],g=e[3],b=e[7],m=e[11],d=e[15];return g*(+r*c*h-s*l*h-r*o*f+i*l*f+s*o*p-i*c*p)+b*(+t*c*p-t*l*f+r*a*f-s*a*p+s*l*u-r*c*u)+m*(+t*l*h-t*o*p-r*a*h+i*a*p+r*o*u-i*l*u)+d*(-s*o*u-t*c*h+t*o*f+s*a*h-i*a*f+i*c*u)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=e[9],f=e[10],p=e[11],g=e[12],b=e[13],m=e[14],d=e[15],w=h*m*l-b*f*l+b*c*p-o*m*p-h*c*d+o*f*d,v=g*f*l-u*m*l-g*c*p+a*m*p+u*c*d-a*f*d,x=u*b*l-g*h*l+g*o*p-a*b*p-u*o*d+a*h*d,E=g*h*c-u*b*c-g*o*f+a*b*f+u*o*m-a*h*m,T=t*w+i*v+s*x+r*E;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/T;return e[0]=w*R,e[1]=(b*f*r-h*m*r-b*s*p+i*m*p+h*s*d-i*f*d)*R,e[2]=(o*m*r-b*c*r+b*s*l-i*m*l-o*s*d+i*c*d)*R,e[3]=(h*c*r-o*f*r-h*s*l+i*f*l+o*s*p-i*c*p)*R,e[4]=v*R,e[5]=(u*m*r-g*f*r+g*s*p-t*m*p-u*s*d+t*f*d)*R,e[6]=(g*c*r-a*m*r-g*s*l+t*m*l+a*s*d-t*c*d)*R,e[7]=(a*f*r-u*c*r+u*s*l-t*f*l-a*s*p+t*c*p)*R,e[8]=x*R,e[9]=(g*h*r-u*b*r-g*i*p+t*b*p+u*i*d-t*h*d)*R,e[10]=(a*b*r-g*o*r+g*i*l-t*b*l-a*i*d+t*o*d)*R,e[11]=(u*o*r-a*h*r-u*i*l+t*h*l+a*i*p-t*o*p)*R,e[12]=E*R,e[13]=(u*b*s-g*h*s+g*i*f-t*b*f-u*i*m+t*h*m)*R,e[14]=(g*o*s-a*b*s-g*i*c+t*b*c+a*i*m-t*o*m)*R,e[15]=(a*h*s-u*o*s+u*i*c-t*h*c-a*i*f+t*o*f)*R,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,c=e.z,l=r*a,u=r*o;return this.set(l*a+i,l*o-s*c,l*c+s*o,0,l*o+s*c,u*o+i,u*c-s*a,0,l*c-s*o,u*c+s*a,r*c*c+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,u=a+a,h=o+o,f=r*l,p=r*u,g=r*h,b=a*u,m=a*h,d=o*h,w=c*l,v=c*u,x=c*h,E=i.x,T=i.y,R=i.z;return s[0]=(1-(b+d))*E,s[1]=(p+x)*E,s[2]=(g-v)*E,s[3]=0,s[4]=(p-x)*T,s[5]=(1-(f+d))*T,s[6]=(m+w)*T,s[7]=0,s[8]=(g+v)*R,s[9]=(m-w)*R,s[10]=(1-(f+b))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements,r=us.set(s[0],s[1],s[2]).length(),a=us.set(s[4],s[5],s[6]).length(),o=us.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],_n.copy(this);let l=1/r,u=1/a,h=1/o;return _n.elements[0]*=l,_n.elements[1]*=l,_n.elements[2]*=l,_n.elements[4]*=u,_n.elements[5]*=u,_n.elements[6]*=u,_n.elements[8]*=h,_n.elements[9]*=h,_n.elements[10]*=h,t.setFromRotationMatrix(_n),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=wn,c=!1){let l=this.elements,u=2*r/(t-e),h=2*r/(i-s),f=(t+e)/(t-e),p=(i+s)/(i-s),g,b;if(c)g=r/(a-r),b=a*r/(a-r);else if(o===wn)g=-(a+r)/(a-r),b=-2*a*r/(a-r);else if(o===$s)g=-a/(a-r),b=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=h,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=b,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=wn,c=!1){let l=this.elements,u=2/(t-e),h=2/(i-s),f=-(t+e)/(t-e),p=-(i+s)/(i-s),g,b;if(c)g=1/(a-r),b=a/(a-r);else if(o===wn)g=-2/(a-r),b=-(a+r)/(a-r);else if(o===$s)g=-1/(a-r),b=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=h,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=g,l[14]=b,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},us=new O,_n=new it,ap=new O(0,0,0),op=new O(1,1,1),ci=new O,Jr=new O,nn=new O,Mh=new it,wh=new Gt,Pn=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],u=s[9],h=s[2],f=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(Ge(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ge(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ge(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ge(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Ge(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Ge(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Mh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Mh,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return wh.setFromEuler(this),this.setFromQuaternion(wh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Pn.DEFAULT_ORDER="XYZ";var tr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},cp=0,Sh=new O,ds=new Gt,Hn=new it,Kr=new O,Ys=new O,lp=new O,hp=new Gt,Eh=new O(1,0,0),Ah=new O(0,1,0),Th=new O(0,0,1),Rh={type:"added"},up={type:"removed"},fs={type:"childadded",child:null},Ec={type:"childremoved",child:null},Ut=class n extends Yn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cp++}),this.uuid=xr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new O,t=new Pn,i=new Gt,s=new O(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new it},normalMatrix:{value:new Le}}),this.matrix=new it,this.matrixWorld=new it,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new tr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ds.setFromAxisAngle(e,t),this.quaternion.multiply(ds),this}rotateOnWorldAxis(e,t){return ds.setFromAxisAngle(e,t),this.quaternion.premultiply(ds),this}rotateX(e){return this.rotateOnAxis(Eh,e)}rotateY(e){return this.rotateOnAxis(Ah,e)}rotateZ(e){return this.rotateOnAxis(Th,e)}translateOnAxis(e,t){return Sh.copy(e).applyQuaternion(this.quaternion),this.position.add(Sh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Eh,e)}translateY(e){return this.translateOnAxis(Ah,e)}translateZ(e){return this.translateOnAxis(Th,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Kr.copy(e):Kr.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Ys.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hn.lookAt(Ys,Kr,this.up):Hn.lookAt(Kr,Ys,this.up),this.quaternion.setFromRotationMatrix(Hn),s&&(Hn.extractRotation(s.matrixWorld),ds.setFromRotationMatrix(Hn),this.quaternion.premultiply(ds.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Rh),fs.child=e,this.dispatchEvent(fs),fs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(up),Ec.child=e,this.dispatchEvent(Ec),Ec.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Hn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Hn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Hn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Rh),fs.child=e,this.dispatchEvent(fs),fs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ys,e,lp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ys,hp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(e.shapes,h)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),u=a(e.images),h=a(e.shapes),f=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){let c=[];for(let l in o){let u=o[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Ut.DEFAULT_UP=new O(0,1,0);Ut.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ut.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Mn=new O,Gn=new O,Ac=new O,Wn=new O,ps=new O,ms=new O,Ch=new O,Tc=new O,Rc=new O,Cc=new O,Pc=new He,Ic=new He,Dc=new He,ui=class n{constructor(e=new O,t=new O,i=new O){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Mn.subVectors(e,t),s.cross(Mn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Mn.subVectors(s,t),Gn.subVectors(i,t),Ac.subVectors(e,t);let a=Mn.dot(Mn),o=Mn.dot(Gn),c=Mn.dot(Ac),l=Gn.dot(Gn),u=Gn.dot(Ac),h=a*l-o*o;if(h===0)return r.set(0,0,0),null;let f=1/h,p=(l*c-o*u)*f,g=(a*u-o*c)*f;return r.set(1-p-g,g,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Wn)===null?!1:Wn.x>=0&&Wn.y>=0&&Wn.x+Wn.y<=1}static getInterpolation(e,t,i,s,r,a,o,c){return this.getBarycoord(e,t,i,s,Wn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Wn.x),c.addScaledVector(a,Wn.y),c.addScaledVector(o,Wn.z),c)}static getInterpolatedAttribute(e,t,i,s,r,a){return Pc.setScalar(0),Ic.setScalar(0),Dc.setScalar(0),Pc.fromBufferAttribute(e,t),Ic.fromBufferAttribute(e,i),Dc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Pc,r.x),a.addScaledVector(Ic,r.y),a.addScaledVector(Dc,r.z),a}static isFrontFacing(e,t,i,s){return Mn.subVectors(i,t),Gn.subVectors(e,t),Mn.cross(Gn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Mn.subVectors(this.c,this.b),Gn.subVectors(this.a,this.b),Mn.cross(Gn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;ps.subVectors(s,i),ms.subVectors(r,i),Tc.subVectors(e,i);let c=ps.dot(Tc),l=ms.dot(Tc);if(c<=0&&l<=0)return t.copy(i);Rc.subVectors(e,s);let u=ps.dot(Rc),h=ms.dot(Rc);if(u>=0&&h<=u)return t.copy(s);let f=c*h-u*l;if(f<=0&&c>=0&&u<=0)return a=c/(c-u),t.copy(i).addScaledVector(ps,a);Cc.subVectors(e,r);let p=ps.dot(Cc),g=ms.dot(Cc);if(g>=0&&p<=g)return t.copy(r);let b=p*l-c*g;if(b<=0&&l>=0&&g<=0)return o=l/(l-g),t.copy(i).addScaledVector(ms,o);let m=u*g-p*h;if(m<=0&&h-u>=0&&p-g>=0)return Ch.subVectors(r,s),o=(h-u)/(h-u+(p-g)),t.copy(s).addScaledVector(Ch,o);let d=1/(m+b+f);return a=b*d,o=f*d,t.copy(i).addScaledVector(ps,a).addScaledVector(ms,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Tu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},Zr={h:0,s:0,l:0};function Lc(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var qe=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=rn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,je.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=je.workingColorSpace){return this.r=e,this.g=t,this.b=i,je.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=je.workingColorSpace){if(e=tp(e,1),t=Ge(t,0,1),i=Ge(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Lc(a,r,e+1/3),this.g=Lc(a,r,e),this.b=Lc(a,r,e-1/3)}return je.colorSpaceToWorking(this,s),this}setStyle(e,t=rn){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=rn){let i=Tu[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Xn(e.r),this.g=Xn(e.g),this.b=Xn(e.b),this}copyLinearToSRGB(e){return this.r=ys(e.r),this.g=ys(e.g),this.b=ys(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=rn){return je.workingToColorSpace(Ft.copy(this),e),Math.round(Ge(Ft.r*255,0,255))*65536+Math.round(Ge(Ft.g*255,0,255))*256+Math.round(Ge(Ft.b*255,0,255))}getHexString(e=rn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=je.workingColorSpace){je.workingToColorSpace(Ft.copy(this),t);let i=Ft.r,s=Ft.g,r=Ft.b,a=Math.max(i,s,r),o=Math.min(i,s,r),c,l,u=(o+a)/2;if(o===a)c=0,l=0;else{let h=a-o;switch(l=u<=.5?h/(a+o):h/(2-a-o),a){case i:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-i)/h+2;break;case r:c=(i-s)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=je.workingColorSpace){return je.workingToColorSpace(Ft.copy(this),t),e.r=Ft.r,e.g=Ft.g,e.b=Ft.b,e}getStyle(e=rn){je.workingToColorSpace(Ft.copy(this),e);let t=Ft.r,i=Ft.g,s=Ft.b;return e!==rn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(li),this.setHSL(li.h+e,li.s+t,li.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(li),e.getHSL(Zr);let i=mc(li.h,Zr.h,t),s=mc(li.s,Zr.s,t),r=mc(li.l,Zr.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ft=new qe;qe.NAMES=Tu;var dp=0,mi=class extends Yn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:dp++}),this.uuid=xr(),this.name="",this.type="Material",this.blending=Ui,this.side=jn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=da,this.blendDst=fa,this.blendEquation=fi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qe(0,0,0),this.blendAlpha=0,this.depthFunc=ki,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=zc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ni,this.stencilZFail=Ni,this.stencilZPass=Ni,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Ui&&(i.blending=this.blending),this.side!==jn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==da&&(i.blendSrc=this.blendSrc),this.blendDst!==fa&&(i.blendDst=this.blendDst),this.blendEquation!==fi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==ki&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==zc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ni&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Ni&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Ni&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},nr=class extends mi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Pn,this.combine=Yc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var vt=new O,$r=new We,fp=0,mt=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:fp++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Vc,this.updateRanges=[],this.gpuType=Dn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)$r.fromBufferAttribute(this,t),$r.applyMatrix3(e),this.setXY(t,$r.x,$r.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)vt.fromBufferAttribute(this,t),vt.applyMatrix3(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)vt.fromBufferAttribute(this,t),vt.applyMatrix4(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)vt.fromBufferAttribute(this,t),vt.applyNormalMatrix(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)vt.fromBufferAttribute(this,t),vt.transformDirection(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=qs(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Jt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=qs(t,this.array)),t}setX(e,t){return this.normalized&&(t=Jt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=qs(t,this.array)),t}setY(e,t){return this.normalized&&(t=Jt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=qs(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Jt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=qs(t,this.array)),t}setW(e,t){return this.normalized&&(t=Jt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Jt(t,this.array),i=Jt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Jt(t,this.array),i=Jt(i,this.array),s=Jt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Jt(t,this.array),i=Jt(i,this.array),s=Jt(s,this.array),r=Jt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Vc&&(e.usage=this.usage),e}};var ir=class extends mt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var sr=class extends mt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var an=class extends mt{constructor(e,t,i){super(new Float32Array(e),t,i)}},pp=0,mn=new it,Fc=new Ut,gs=new O,sn=new pi,Js=new pi,At=new O,on=class n extends Yn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pp++}),this.uuid=xr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(al(e)?sr:ir)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Le().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return mn.makeRotationFromQuaternion(e),this.applyMatrix4(mn),this}rotateX(e){return mn.makeRotationX(e),this.applyMatrix4(mn),this}rotateY(e){return mn.makeRotationY(e),this.applyMatrix4(mn),this}rotateZ(e){return mn.makeRotationZ(e),this.applyMatrix4(mn),this}translate(e,t,i){return mn.makeTranslation(e,t,i),this.applyMatrix4(mn),this}scale(e,t,i){return mn.makeScale(e,t,i),this.applyMatrix4(mn),this}lookAt(e){return Fc.lookAt(e),Fc.updateMatrix(),this.applyMatrix4(Fc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(gs).negate(),this.translate(gs.x,gs.y,gs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new an(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new pi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];sn.setFromBufferAttribute(r),this.morphTargetsRelative?(At.addVectors(this.boundingBox.min,sn.min),this.boundingBox.expandByPoint(At),At.addVectors(this.boundingBox.max,sn.max),this.boundingBox.expandByPoint(At)):(this.boundingBox.expandByPoint(sn.min),this.boundingBox.expandByPoint(sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Bi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let i=this.boundingSphere.center;if(sn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Js.setFromBufferAttribute(o),this.morphTargetsRelative?(At.addVectors(sn.min,Js.min),sn.expandByPoint(At),At.addVectors(sn.max,Js.max),sn.expandByPoint(At)):(sn.expandByPoint(Js.min),sn.expandByPoint(Js.max))}sn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)At.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(At));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)At.fromBufferAttribute(o,l),c&&(gs.fromBufferAttribute(e,l),At.add(gs)),s=Math.max(s,i.distanceToSquared(At))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new mt(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let L=0;L<i.count;L++)o[L]=new O,c[L]=new O;let l=new O,u=new O,h=new O,f=new We,p=new We,g=new We,b=new O,m=new O;function d(L,y,M){l.fromBufferAttribute(i,L),u.fromBufferAttribute(i,y),h.fromBufferAttribute(i,M),f.fromBufferAttribute(r,L),p.fromBufferAttribute(r,y),g.fromBufferAttribute(r,M),u.sub(l),h.sub(l),p.sub(f),g.sub(f);let P=1/(p.x*g.y-g.x*p.y);isFinite(P)&&(b.copy(u).multiplyScalar(g.y).addScaledVector(h,-p.y).multiplyScalar(P),m.copy(h).multiplyScalar(p.x).addScaledVector(u,-g.x).multiplyScalar(P),o[L].add(b),o[y].add(b),o[M].add(b),c[L].add(m),c[y].add(m),c[M].add(m))}let w=this.groups;w.length===0&&(w=[{start:0,count:e.count}]);for(let L=0,y=w.length;L<y;++L){let M=w[L],P=M.start,z=M.count;for(let V=P,W=P+z;V<W;V+=3)d(e.getX(V+0),e.getX(V+1),e.getX(V+2))}let v=new O,x=new O,E=new O,T=new O;function R(L){E.fromBufferAttribute(s,L),T.copy(E);let y=o[L];v.copy(y),v.sub(E.multiplyScalar(E.dot(y))).normalize(),x.crossVectors(T,y);let P=x.dot(c[L])<0?-1:1;a.setXYZW(L,v.x,v.y,v.z,P)}for(let L=0,y=w.length;L<y;++L){let M=w[L],P=M.start,z=M.count;for(let V=P,W=P+z;V<W;V+=3)R(e.getX(V+0)),R(e.getX(V+1)),R(e.getX(V+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new mt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);let s=new O,r=new O,a=new O,o=new O,c=new O,l=new O,u=new O,h=new O;if(e)for(let f=0,p=e.count;f<p;f+=3){let g=e.getX(f+0),b=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,b),a.fromBufferAttribute(t,m),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),o.fromBufferAttribute(i,g),c.fromBufferAttribute(i,b),l.fromBufferAttribute(i,m),o.add(u),c.add(u),l.add(u),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(b,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,p=t.count;f<p;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),i.setXYZ(f+0,u.x,u.y,u.z),i.setXYZ(f+1,u.x,u.y,u.z),i.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)At.fromBufferAttribute(e,t),At.normalize(),e.setXYZ(t,At.x,At.y,At.z)}toNonIndexed(){function e(o,c){let l=o.array,u=o.itemSize,h=o.normalized,f=new l.constructor(c.length*u),p=0,g=0;for(let b=0,m=c.length;b<m;b++){o.isInterleavedBufferAttribute?p=c[b]*o.data.stride+o.offset:p=c[b]*u;for(let d=0;d<u;d++)f[g++]=l[p++]}return new mt(f,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,i);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let u=0,h=l.length;u<h;u++){let f=l[u],p=e(f,i);c.push(p)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let c in i){let l=i[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,f=l.length;h<f;h++){let p=l[h];u.push(p.toJSON(e.data))}u.length>0&&(s[c]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(t))}let r=e.morphAttributes;for(let l in r){let u=[],h=r[l];for(let f=0,p=h.length;f<p;f++)u.push(h[f].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,u=a.length;l<u;l++){let h=a[l];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ph=new it,Li=new er,Qr=new Bi,Ih=new O,ea=new O,ta=new O,na=new O,Nc=new O,ia=new O,Dh=new O,sa=new O,kt=class extends Ut{constructor(e=new on,t=new nr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){ia.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=o[c],h=r[c];u!==0&&(Nc.fromBufferAttribute(h,e),a?ia.addScaledVector(Nc,u):ia.addScaledVector(Nc.sub(t),u))}t.add(ia)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Qr.copy(i.boundingSphere),Qr.applyMatrix4(r),Li.copy(e.ray).recast(e.near),!(Qr.containsPoint(Li.origin)===!1&&(Li.intersectSphere(Qr,Ih)===null||Li.origin.distanceToSquared(Ih)>(e.far-e.near)**2))&&(Ph.copy(r).invert(),Li.copy(e.ray).applyMatrix4(Ph),!(i.boundingBox!==null&&Li.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Li)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,b=f.length;g<b;g++){let m=f[g],d=a[m.materialIndex],w=Math.max(m.start,p.start),v=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let x=w,E=v;x<E;x+=3){let T=o.getX(x),R=o.getX(x+1),L=o.getX(x+2);s=ra(this,d,e,i,l,u,h,T,R,L),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),b=Math.min(o.count,p.start+p.count);for(let m=g,d=b;m<d;m+=3){let w=o.getX(m),v=o.getX(m+1),x=o.getX(m+2);s=ra(this,a,e,i,l,u,h,w,v,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,b=f.length;g<b;g++){let m=f[g],d=a[m.materialIndex],w=Math.max(m.start,p.start),v=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let x=w,E=v;x<E;x+=3){let T=x,R=x+1,L=x+2;s=ra(this,d,e,i,l,u,h,T,R,L),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),b=Math.min(c.count,p.start+p.count);for(let m=g,d=b;m<d;m+=3){let w=m,v=m+1,x=m+2;s=ra(this,a,e,i,l,u,h,w,v,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function mp(n,e,t,i,s,r,a,o){let c;if(e.side===Wt?c=i.intersectTriangle(a,r,s,!0,o):c=i.intersectTriangle(s,r,a,e.side===jn,o),c===null)return null;sa.copy(o),sa.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(sa);return l<t.near||l>t.far?null:{distance:l,point:sa.clone(),object:n}}function ra(n,e,t,i,s,r,a,o,c,l){n.getVertexPosition(o,ea),n.getVertexPosition(c,ta),n.getVertexPosition(l,na);let u=mp(n,e,t,i,ea,ta,na,Dh);if(u){let h=new O;ui.getBarycoord(Dh,ea,ta,na,h),s&&(u.uv=ui.getInterpolatedAttribute(s,o,c,l,h,new We)),r&&(u.uv1=ui.getInterpolatedAttribute(r,o,c,l,h,new We)),a&&(u.normal=ui.getInterpolatedAttribute(a,o,c,l,h,new O),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let f={a:o,b:c,c:l,normal:new O,materialIndex:0};ui.getNormal(ea,ta,na,f.normal),u.face=f,u.barycoord=h}return u}var As=class n extends on{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],u=[],h=[],f=0,p=0;g("z","y","x",-1,-1,i,t,e,a,r,0),g("z","y","x",1,-1,i,t,-e,a,r,1),g("x","z","y",1,1,e,i,t,s,a,2),g("x","z","y",1,-1,e,i,-t,s,a,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new an(l,3)),this.setAttribute("normal",new an(u,3)),this.setAttribute("uv",new an(h,2));function g(b,m,d,w,v,x,E,T,R,L,y){let M=x/R,P=E/L,z=x/2,V=E/2,W=T/2,D=R+1,k=L+1,q=0,F=0,ie=new O;for(let ne=0;ne<k;ne++){let pe=ne*P-V;for(let Ie=0;Ie<D;Ie++){let Ye=Ie*M-z;ie[b]=Ye*w,ie[m]=pe*v,ie[d]=W,l.push(ie.x,ie.y,ie.z),ie[b]=0,ie[m]=0,ie[d]=T>0?1:-1,u.push(ie.x,ie.y,ie.z),h.push(Ie/R),h.push(1-ne/L),q+=1}}for(let ne=0;ne<L;ne++)for(let pe=0;pe<R;pe++){let Ie=f+pe+D*ne,Ye=f+pe+D*(ne+1),Ke=f+(pe+1)+D*(ne+1),ze=f+(pe+1)+D*ne;c.push(Ie,Ye,ze),c.push(Ye,Ke,ze),F+=6}o.addGroup(p,F,y),p+=F,f+=q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Xi(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function Bt(n){let e={};for(let t=0;t<n.length;t++){let i=Xi(n[t]);for(let s in i)e[s]=i[s]}return e}function gp(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function ol(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:je.workingColorSpace}var Ru={clone:Xi,merge:Bt},bp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,xp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,It=class extends mi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bp,this.fragmentShader=xp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Xi(e.uniforms),this.uniformsGroups=gp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},zi=class extends Ut{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new it,this.projectionMatrix=new it,this.projectionMatrixInverse=new it,this.coordinateSystem=wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},hi=new O,Lh=new We,Fh=new We,Tt=class extends zi{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ga*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(pc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ga*2*Math.atan(Math.tan(pc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){hi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(hi.x,hi.y).multiplyScalar(-e/hi.z),hi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(hi.x,hi.y).multiplyScalar(-e/hi.z)}getViewSize(e,t){return this.getViewBounds(e,Lh,Fh),t.subVectors(Fh,Lh)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(pc*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*i/l,s*=a.width/c,i*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},bs=-90,xs=1,ya=class extends Ut{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Tt(bs,xs,e,t);s.layers=this.layers,this.add(s);let r=new Tt(bs,xs,e,t);r.layers=this.layers,this.add(r);let a=new Tt(bs,xs,e,t);a.layers=this.layers,this.add(a);let o=new Tt(bs,xs,e,t);o.layers=this.layers,this.add(o);let c=new Tt(bs,xs,e,t);c.layers=this.layers,this.add(c);let l=new Tt(bs,xs,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===wn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===$s)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,u]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let b=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,c),e.setRenderTarget(i,4,s),e.render(t,l),i.texture.generateMipmaps=b,e.setRenderTarget(i,5,s),e.render(t,u),e.setRenderTarget(h,f,p),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},rr=class extends Kt{constructor(e=[],t=Wi,i,s,r,a,o,c,l,u){super(e,t,i,s,r,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},_a=class extends Pt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new rr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new As(5,5,5),r=new It({name:"CubemapFromEquirect",uniforms:Xi(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Wt,blending:Kn});r.uniforms.tEquirect.value=t;let a=new kt(s,r),o=t.minFilter;return t.minFilter===bn&&(t.minFilter=Rt),new ya(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},qn=class extends Ut{constructor(){super(),this.isGroup=!0,this.type="Group"}},vp={type:"move"},Ts=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new qn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new qn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new qn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let b of e.hand.values()){let m=t.getJointPose(b,i),d=this._getHandJoint(l,b);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],f=u.position.distanceTo(h.position),p=.02,g=.005;l.inputState.pinching&&f>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(vp)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new qn;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var Vi=class extends Ut{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Pn,this.environmentIntensity=1,this.environmentRotation=new Pn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var Uc=new O,yp=new O,_p=new Le,Cn=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Uc.subVectors(i,t).cross(yp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(Uc),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||_p.getNormalMatrix(e),s=this.coplanarPoint(Uc).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Fi=new Bi,Mp=new We(.5,.5),aa=new O,ar=class{constructor(e=new Cn,t=new Cn,i=new Cn,s=new Cn,r=new Cn,a=new Cn){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=wn,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],u=r[4],h=r[5],f=r[6],p=r[7],g=r[8],b=r[9],m=r[10],d=r[11],w=r[12],v=r[13],x=r[14],E=r[15];if(s[0].setComponents(l-a,p-u,d-g,E-w).normalize(),s[1].setComponents(l+a,p+u,d+g,E+w).normalize(),s[2].setComponents(l+o,p+h,d+b,E+v).normalize(),s[3].setComponents(l-o,p-h,d-b,E-v).normalize(),i)s[4].setComponents(c,f,m,x).normalize(),s[5].setComponents(l-c,p-f,d-m,E-x).normalize();else if(s[4].setComponents(l-c,p-f,d-m,E-x).normalize(),t===wn)s[5].setComponents(l+c,p+f,d+m,E+x).normalize();else if(t===$s)s[5].setComponents(c,f,m,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Fi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Fi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Fi)}intersectsSprite(e){Fi.center.set(0,0,0);let t=Mp.distanceTo(e.center);return Fi.radius=.7071067811865476+t,Fi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Fi)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(aa.x=s.normal.x>0?e.max.x:e.min.x,aa.y=s.normal.y>0?e.max.y:e.min.y,aa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(aa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Ma=class extends mi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new qe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Nh=new it,Hc=new er,oa=new Bi,ca=new O,or=class extends Ut{constructor(e=new on,t=new Ma){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),oa.copy(i.boundingSphere),oa.applyMatrix4(s),oa.radius+=r,e.ray.intersectsSphere(oa)===!1)return;Nh.copy(s).invert(),Hc.copy(e.ray).applyMatrix4(Nh);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=i.index,h=i.attributes.position;if(l!==null){let f=Math.max(0,a.start),p=Math.min(l.count,a.start+a.count);for(let g=f,b=p;g<b;g++){let m=l.getX(g);ca.fromBufferAttribute(h,m),Uh(ca,m,c,s,e,t,this)}}else{let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let g=f,b=p;g<b;g++)ca.fromBufferAttribute(h,g),Uh(ca,g,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Uh(n,e,t,i,s,r,a){let o=Hc.distanceSqToPoint(n);if(o<t){let c=new O;Hc.closestPointToPoint(n,c),c.applyMatrix4(i);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Jn=class extends Kt{constructor(e,t,i=xn,s,r,a,o=Nt,c=Nt,l,u=Ms,h=1){if(u!==Ms&&u!==Ls)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:h};super(f,s,r,a,o,c,u,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Es(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},cr=class extends Kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Hi=class n extends on{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),c=Math.floor(s),l=o+1,u=c+1,h=e/o,f=t/c,p=[],g=[],b=[],m=[];for(let d=0;d<u;d++){let w=d*f-a;for(let v=0;v<l;v++){let x=v*h-r;g.push(x,-w,0),b.push(0,0,1),m.push(v/o),m.push(1-d/c)}}for(let d=0;d<c;d++)for(let w=0;w<o;w++){let v=w+l*d,x=w+l*(d+1),E=w+1+l*(d+1),T=w+1+l*d;p.push(v,x,T),p.push(x,E,T)}this.setIndex(p),this.setAttribute("position",new an(g,3)),this.setAttribute("normal",new an(b,3)),this.setAttribute("uv",new an(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var Rs=class extends mi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=pu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},wa=class extends mi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function la(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function wp(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Gi=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let c=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Sa=class extends Gi{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:kc,endingEnd:kc}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Oc:r=e,o=2*t-i;break;case Bc:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(c===void 0)switch(this.getSettings_().endingEnd){case Oc:a=e,c=2*i-t;break;case Bc:a=1,c=i+s[1]-s[0];break;default:a=e-1,c=t}let l=(i-t)*.5,u=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-i),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,p=this._weightNext,g=(i-t)/(s-t),b=g*g,m=b*g,d=-f*m+2*f*b-f*g,w=(1+f)*m+(-1.5-2*f)*b+(-.5+f)*g+1,v=(-1-p)*m+(1.5+p)*b+.5*g,x=p*m-p*b;for(let E=0;E!==o;++E)r[E]=d*a[u+E]+w*a[l+E]+v*a[c+E]+x*a[h+E];return r}},Ea=class extends Gi{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=(i-t)/(s-t),h=1-u;for(let f=0;f!==o;++f)r[f]=a[l+f]*h+a[c+f]*u;return r}},Aa=class extends Gi{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},cn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=la(t,this.TimeBufferType),this.values=la(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:la(e.times,Array),values:la(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Aa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ea(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Sa(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ks:t=this.InterpolantFactoryMethodDiscrete;break;case ma:t=this.InterpolantFactoryMethodLinear;break;case ha:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ks;case this.InterpolantFactoryMethodLinear:return ma;case this.InterpolantFactoryMethodSmooth:return ha}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=i[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&wp(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===ha,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],u=e[o+1];if(l!==u&&(o!==1||l!==e[0]))if(s)c=!0;else{let h=o*i,f=h-i,p=h+i;for(let g=0;g!==i;++g){let b=t[h+g];if(b!==t[f+g]||b!==t[p+g]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let h=o*i,f=a*i;for(let p=0;p!==i;++p)t[f+p]=t[h+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,c=a*i,l=0;l!==i;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};cn.prototype.ValueTypeName="";cn.prototype.TimeBufferType=Float32Array;cn.prototype.ValueBufferType=Float32Array;cn.prototype.DefaultInterpolation=ma;var gi=class extends cn{constructor(e,t,i){super(e,t,i)}};gi.prototype.ValueTypeName="bool";gi.prototype.ValueBufferType=Array;gi.prototype.DefaultInterpolation=Ks;gi.prototype.InterpolantFactoryMethodLinear=void 0;gi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ta=class extends cn{constructor(e,t,i,s){super(e,t,i,s)}};Ta.prototype.ValueTypeName="color";var Ra=class extends cn{constructor(e,t,i,s){super(e,t,i,s)}};Ra.prototype.ValueTypeName="number";var Ca=class extends Gi{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(i-t)/(s-t),l=e*o;for(let u=l+o;l!==u;l+=4)Gt.slerpFlat(r,0,a,l-o,a,l,c);return r}},lr=class extends cn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Ca(this.times,this.values,this.getValueSize(),e)}};lr.prototype.ValueTypeName="quaternion";lr.prototype.InterpolantFactoryMethodSmooth=void 0;var bi=class extends cn{constructor(e,t,i){super(e,t,i)}};bi.prototype.ValueTypeName="string";bi.prototype.ValueBufferType=Array;bi.prototype.DefaultInterpolation=Ks;bi.prototype.InterpolantFactoryMethodLinear=void 0;bi.prototype.InterpolantFactoryMethodSmooth=void 0;var Pa=class extends cn{constructor(e,t,i,s){super(e,t,i,s)}};Pa.prototype.ValueTypeName="vector";var ua={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(this.files[n]=e)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},Ia=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this.abortController=new AbortController,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=l.length;h<f;h+=2){let p=l[h],g=l[h+1];if(p.global&&(p.lastIndex=0),p.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Cu=new Ia,Cs=class{constructor(e){this.manager=e!==void 0?e:Cu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Cs.DEFAULT_MATERIAL_NAME="__DEFAULT";var vs=new WeakMap,Da=class extends Cs{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=ua.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=vs.get(a);h===void 0&&(h=[],vs.set(a,h)),h.push({onLoad:t,onError:s})}return a}let o=ws("img");function c(){u(),t&&t(this);let h=vs.get(this)||[];for(let f=0;f<h.length;f++){let p=h[f];p.onLoad&&p.onLoad(this)}vs.delete(this),r.manager.itemEnd(e)}function l(h){u(),s&&s(h),ua.remove(`image:${e}`);let f=vs.get(this)||[];for(let p=0;p<f.length;p++){let g=f[p];g.onError&&g.onError(h)}vs.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),ua.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var hr=class extends Cs{constructor(e){super(e)}load(e,t,i,s){let r=new Kt,a=new Da(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}};var Ps=class extends zi{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var La=class extends Tt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var cl="\\[\\]\\.:\\/",Sp=new RegExp("["+cl+"]","g"),ll="[^"+cl+"]",Ep="[^"+cl.replace("\\.","")+"]",Ap=/((?:WC+[\/:])*)/.source.replace("WC",ll),Tp=/(WCOD+)?/.source.replace("WCOD",Ep),Rp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ll),Cp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ll),Pp=new RegExp("^"+Ap+Tp+Rp+Cp+"$"),Ip=["material","materials","bones","map"],Gc=class{constructor(e,t,i){let s=i||rt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},rt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Sp,"")}static parseTrackName(e){let t=Pp.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Ip.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=i(o.children);if(c)return c}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=t.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};rt.Composite=Gc;rt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};rt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};rt.prototype.GetterByBindingType=[rt.prototype._getValue_direct,rt.prototype._getValue_array,rt.prototype._getValue_arrayElement,rt.prototype._getValue_toArray];rt.prototype.SetterByBindingTypeAndVersioning=[[rt.prototype._setValue_direct,rt.prototype._setValue_direct_setNeedsUpdate,rt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_array,rt.prototype._setValue_array_setNeedsUpdate,rt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_arrayElement,rt.prototype._setValue_arrayElement_setNeedsUpdate,rt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_fromArray,rt.prototype._setValue_fromArray_setNeedsUpdate,rt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Xv=new Float32Array(1);function hl(n,e,t,i){let s=Dp(i);switch(t){case el:return n*e;case nl:return n*e/s.components*s.byteLength;case ja:return n*e/s.components*s.byteLength;case il:return n*e*2/s.components*s.byteLength;case Ya:return n*e*2/s.components*s.byteLength;case tl:return n*e*3/s.components*s.byteLength;case Ct:return n*e*4/s.components*s.byteLength;case Ja:return n*e*4/s.components*s.byteLength;case pr:case mr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case gr:case br:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Za:case Qa:return Math.max(n,16)*Math.max(e,8)/4;case Ka:case $a:return Math.max(n,8)*Math.max(e,8)/2;case eo:case to:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case no:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case io:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case so:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case ro:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case ao:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case oo:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case co:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case lo:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case ho:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case uo:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case fo:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case po:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case mo:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case go:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case bo:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case xo:case vo:case yo:return Math.ceil(n/4)*Math.ceil(e/4)*16;case _o:case Mo:return Math.ceil(n/4)*Math.ceil(e/4)*8;case wo:case So:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Dp(n){switch(n){case Ot:case Kc:return{byteLength:1,components:1};case Is:case Zc:case Ln:return{byteLength:2,components:1};case qa:case Xa:return{byteLength:2,components:4};case xn:case Wa:case Dn:return{byteLength:4,components:1};case $c:case Qc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Qu(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function Fp(n){let e=new WeakMap;function t(o,c){let l=o.array,u=o.usage,h=l.byteLength,f=n.createBuffer();n.bindBuffer(c,f),n.bufferData(c,l,u),o.onUploadCallback();let p;if(l instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=n.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=n.SHORT;else if(l instanceof Uint32Array)p=n.UNSIGNED_INT;else if(l instanceof Int32Array)p=n.INT;else if(l instanceof Int8Array)p=n.BYTE;else if(l instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,c,l){let u=c.array,h=c.updateRanges;if(n.bindBuffer(l,o),h.length===0)n.bufferSubData(l,0,u);else{h.sort((p,g)=>p.start-g.start);let f=0;for(let p=1;p<h.length;p++){let g=h[f],b=h[p];b.start<=g.start+g.count+1?g.count=Math.max(g.count,b.start+b.count-g.start):(++f,h[f]=b)}h.length=f+1;for(let p=0,g=h.length;p<g;p++){let b=h[p];n.bufferSubData(l,b.start*u.BYTES_PER_ELEMENT,u,b.start,b.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(n.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Np=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Up=`#ifdef USE_ALPHAHASH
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
#endif`,kp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Op=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,zp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Vp=`#ifdef USE_AOMAP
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
#endif`,Hp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Gp=`#ifdef USE_BATCHING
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
#endif`,Wp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,qp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Xp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,jp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Yp=`#ifdef USE_IRIDESCENCE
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
#endif`,Jp=`#ifdef USE_BUMPMAP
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
#endif`,Kp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Zp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,$p=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Qp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,em=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,tm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,nm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,im=`#if defined( USE_COLOR_ALPHA )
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
#endif`,sm=`#define PI 3.141592653589793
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
} // validated`,rm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,am=`vec3 transformedNormal = objectNormal;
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
#endif`,om=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,cm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,lm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,hm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,um="gl_FragColor = linearToOutputTexel( gl_FragColor );",dm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,fm=`#ifdef USE_ENVMAP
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
#endif`,pm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,mm=`#ifdef USE_ENVMAP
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
#endif`,gm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,bm=`#ifdef USE_ENVMAP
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
#endif`,xm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,vm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ym=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,_m=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Mm=`#ifdef USE_GRADIENTMAP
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
}`,wm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Sm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Em=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Am=`uniform bool receiveShadow;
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
#endif`,Tm=`#ifdef USE_ENVMAP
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
#endif`,Rm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Cm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Pm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Im=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Dm=`PhysicalMaterial material;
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
#endif`,Lm=`struct PhysicalMaterial {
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
}`,Fm=`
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
#endif`,Nm=`#if defined( RE_IndirectDiffuse )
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
#endif`,Um=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,km=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Om=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Bm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Vm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Hm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Gm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Wm=`#if defined( USE_POINTS_UV )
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
#endif`,qm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Xm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,jm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ym=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Jm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Km=`#ifdef USE_MORPHTARGETS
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
#endif`,Zm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$m=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Qm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,eg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,tg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ng=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ig=`#ifdef USE_NORMALMAP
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
#endif`,sg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,rg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ag=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,og=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,cg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,lg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,hg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ug=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,fg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,pg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,mg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,gg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,bg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,xg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,vg=`float getShadowMask() {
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
}`,yg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,_g=`#ifdef USE_SKINNING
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
#endif`,Mg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,wg=`#ifdef USE_SKINNING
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
#endif`,Sg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Eg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ag=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Tg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Rg=`#ifdef USE_TRANSMISSION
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
#endif`,Cg=`#ifdef USE_TRANSMISSION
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
#endif`,Pg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ig=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Dg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Lg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Fg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ng=`uniform sampler2D t2D;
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
}`,Ug=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kg=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Og=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zg=`#include <common>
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
}`,Vg=`#if DEPTH_PACKING == 3200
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
}`,Hg=`#define DISTANCE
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
}`,Gg=`#define DISTANCE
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
}`,Wg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xg=`uniform float scale;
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
}`,jg=`uniform vec3 diffuse;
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
}`,Yg=`#include <common>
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
}`,Jg=`uniform vec3 diffuse;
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
}`,Kg=`#define LAMBERT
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
}`,Zg=`#define LAMBERT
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
}`,$g=`#define MATCAP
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
}`,Qg=`#define MATCAP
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
}`,e0=`#define NORMAL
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
}`,t0=`#define NORMAL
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
}`,n0=`#define PHONG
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
}`,i0=`#define PHONG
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
}`,s0=`#define STANDARD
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
}`,r0=`#define STANDARD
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
}`,a0=`#define TOON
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
}`,o0=`#define TOON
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
}`,c0=`uniform float size;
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
}`,l0=`uniform vec3 diffuse;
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
}`,h0=`#include <common>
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
}`,u0=`uniform vec3 color;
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
}`,d0=`uniform float rotation;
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
}`,f0=`uniform vec3 diffuse;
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
}`,Oe={alphahash_fragment:Np,alphahash_pars_fragment:Up,alphamap_fragment:kp,alphamap_pars_fragment:Op,alphatest_fragment:Bp,alphatest_pars_fragment:zp,aomap_fragment:Vp,aomap_pars_fragment:Hp,batching_pars_vertex:Gp,batching_vertex:Wp,begin_vertex:qp,beginnormal_vertex:Xp,bsdfs:jp,iridescence_fragment:Yp,bumpmap_pars_fragment:Jp,clipping_planes_fragment:Kp,clipping_planes_pars_fragment:Zp,clipping_planes_pars_vertex:$p,clipping_planes_vertex:Qp,color_fragment:em,color_pars_fragment:tm,color_pars_vertex:nm,color_vertex:im,common:sm,cube_uv_reflection_fragment:rm,defaultnormal_vertex:am,displacementmap_pars_vertex:om,displacementmap_vertex:cm,emissivemap_fragment:lm,emissivemap_pars_fragment:hm,colorspace_fragment:um,colorspace_pars_fragment:dm,envmap_fragment:fm,envmap_common_pars_fragment:pm,envmap_pars_fragment:mm,envmap_pars_vertex:gm,envmap_physical_pars_fragment:Tm,envmap_vertex:bm,fog_vertex:xm,fog_pars_vertex:vm,fog_fragment:ym,fog_pars_fragment:_m,gradientmap_pars_fragment:Mm,lightmap_pars_fragment:wm,lights_lambert_fragment:Sm,lights_lambert_pars_fragment:Em,lights_pars_begin:Am,lights_toon_fragment:Rm,lights_toon_pars_fragment:Cm,lights_phong_fragment:Pm,lights_phong_pars_fragment:Im,lights_physical_fragment:Dm,lights_physical_pars_fragment:Lm,lights_fragment_begin:Fm,lights_fragment_maps:Nm,lights_fragment_end:Um,logdepthbuf_fragment:km,logdepthbuf_pars_fragment:Om,logdepthbuf_pars_vertex:Bm,logdepthbuf_vertex:zm,map_fragment:Vm,map_pars_fragment:Hm,map_particle_fragment:Gm,map_particle_pars_fragment:Wm,metalnessmap_fragment:qm,metalnessmap_pars_fragment:Xm,morphinstance_vertex:jm,morphcolor_vertex:Ym,morphnormal_vertex:Jm,morphtarget_pars_vertex:Km,morphtarget_vertex:Zm,normal_fragment_begin:$m,normal_fragment_maps:Qm,normal_pars_fragment:eg,normal_pars_vertex:tg,normal_vertex:ng,normalmap_pars_fragment:ig,clearcoat_normal_fragment_begin:sg,clearcoat_normal_fragment_maps:rg,clearcoat_pars_fragment:ag,iridescence_pars_fragment:og,opaque_fragment:cg,packing:lg,premultiplied_alpha_fragment:hg,project_vertex:ug,dithering_fragment:dg,dithering_pars_fragment:fg,roughnessmap_fragment:pg,roughnessmap_pars_fragment:mg,shadowmap_pars_fragment:gg,shadowmap_pars_vertex:bg,shadowmap_vertex:xg,shadowmask_pars_fragment:vg,skinbase_vertex:yg,skinning_pars_vertex:_g,skinning_vertex:Mg,skinnormal_vertex:wg,specularmap_fragment:Sg,specularmap_pars_fragment:Eg,tonemapping_fragment:Ag,tonemapping_pars_fragment:Tg,transmission_fragment:Rg,transmission_pars_fragment:Cg,uv_pars_fragment:Pg,uv_pars_vertex:Ig,uv_vertex:Dg,worldpos_vertex:Lg,background_vert:Fg,background_frag:Ng,backgroundCube_vert:Ug,backgroundCube_frag:kg,cube_vert:Og,cube_frag:Bg,depth_vert:zg,depth_frag:Vg,distanceRGBA_vert:Hg,distanceRGBA_frag:Gg,equirect_vert:Wg,equirect_frag:qg,linedashed_vert:Xg,linedashed_frag:jg,meshbasic_vert:Yg,meshbasic_frag:Jg,meshlambert_vert:Kg,meshlambert_frag:Zg,meshmatcap_vert:$g,meshmatcap_frag:Qg,meshnormal_vert:e0,meshnormal_frag:t0,meshphong_vert:n0,meshphong_frag:i0,meshphysical_vert:s0,meshphysical_frag:r0,meshtoon_vert:a0,meshtoon_frag:o0,points_vert:c0,points_frag:l0,shadow_vert:h0,shadow_frag:u0,sprite_vert:d0,sprite_frag:f0},ae={common:{diffuse:{value:new qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Le},alphaMap:{value:null},alphaMapTransform:{value:new Le},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Le}},envmap:{envMap:{value:null},envMapRotation:{value:new Le},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Le}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Le}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Le},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Le},normalScale:{value:new We(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Le},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Le}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Le}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Le}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Le},alphaTest:{value:0},uvTransform:{value:new Le}},sprite:{diffuse:{value:new qe(16777215)},opacity:{value:1},center:{value:new We(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Le},alphaMap:{value:null},alphaMapTransform:{value:new Le},alphaTest:{value:0}}},Fn={basic:{uniforms:Bt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.fog]),vertexShader:Oe.meshbasic_vert,fragmentShader:Oe.meshbasic_frag},lambert:{uniforms:Bt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new qe(0)}}]),vertexShader:Oe.meshlambert_vert,fragmentShader:Oe.meshlambert_frag},phong:{uniforms:Bt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new qe(0)},specular:{value:new qe(1118481)},shininess:{value:30}}]),vertexShader:Oe.meshphong_vert,fragmentShader:Oe.meshphong_frag},standard:{uniforms:Bt([ae.common,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.roughnessmap,ae.metalnessmap,ae.fog,ae.lights,{emissive:{value:new qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Oe.meshphysical_vert,fragmentShader:Oe.meshphysical_frag},toon:{uniforms:Bt([ae.common,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.gradientmap,ae.fog,ae.lights,{emissive:{value:new qe(0)}}]),vertexShader:Oe.meshtoon_vert,fragmentShader:Oe.meshtoon_frag},matcap:{uniforms:Bt([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,{matcap:{value:null}}]),vertexShader:Oe.meshmatcap_vert,fragmentShader:Oe.meshmatcap_frag},points:{uniforms:Bt([ae.points,ae.fog]),vertexShader:Oe.points_vert,fragmentShader:Oe.points_frag},dashed:{uniforms:Bt([ae.common,ae.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Oe.linedashed_vert,fragmentShader:Oe.linedashed_frag},depth:{uniforms:Bt([ae.common,ae.displacementmap]),vertexShader:Oe.depth_vert,fragmentShader:Oe.depth_frag},normal:{uniforms:Bt([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,{opacity:{value:1}}]),vertexShader:Oe.meshnormal_vert,fragmentShader:Oe.meshnormal_frag},sprite:{uniforms:Bt([ae.sprite,ae.fog]),vertexShader:Oe.sprite_vert,fragmentShader:Oe.sprite_frag},background:{uniforms:{uvTransform:{value:new Le},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Oe.background_vert,fragmentShader:Oe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Le}},vertexShader:Oe.backgroundCube_vert,fragmentShader:Oe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Oe.cube_vert,fragmentShader:Oe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Oe.equirect_vert,fragmentShader:Oe.equirect_frag},distanceRGBA:{uniforms:Bt([ae.common,ae.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Oe.distanceRGBA_vert,fragmentShader:Oe.distanceRGBA_frag},shadow:{uniforms:Bt([ae.lights,ae.fog,{color:{value:new qe(0)},opacity:{value:1}}]),vertexShader:Oe.shadow_vert,fragmentShader:Oe.shadow_frag}};Fn.physical={uniforms:Bt([Fn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Le},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Le},clearcoatNormalScale:{value:new We(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Le},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Le},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Le},sheen:{value:0},sheenColor:{value:new qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Le},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Le},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Le},transmissionSamplerSize:{value:new We},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Le},attenuationDistance:{value:0},attenuationColor:{value:new qe(0)},specularColor:{value:new qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Le},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Le},anisotropyVector:{value:new We},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Le}}]),vertexShader:Oe.meshphysical_vert,fragmentShader:Oe.meshphysical_frag};var Eo={r:0,b:0,g:0},ji=new Pn,p0=new it;function m0(n,e,t,i,s,r,a){let o=new qe(0),c=r===!0?0:1,l,u,h=null,f=0,p=null;function g(v){let x=v.isScene===!0?v.background:null;return x&&x.isTexture&&(x=(v.backgroundBlurriness>0?t:e).get(x)),x}function b(v){let x=!1,E=g(v);E===null?d(o,c):E&&E.isColor&&(d(E,1),x=!0);let T=n.xr.getEnvironmentBlendMode();T==="additive"?i.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||x)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(v,x){let E=g(x);E&&(E.isCubeTexture||E.mapping===dr)?(u===void 0&&(u=new kt(new As(1,1,1),new It({name:"BackgroundCubeMaterial",uniforms:Xi(Fn.backgroundCube.uniforms),vertexShader:Fn.backgroundCube.vertexShader,fragmentShader:Fn.backgroundCube.fragmentShader,side:Wt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(T,R,L){this.matrixWorld.copyPosition(L.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),ji.copy(x.backgroundRotation),ji.x*=-1,ji.y*=-1,ji.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(ji.y*=-1,ji.z*=-1),u.material.uniforms.envMap.value=E,u.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(p0.makeRotationFromEuler(ji)),u.material.toneMapped=je.getTransfer(E.colorSpace)!==$e,(h!==E||f!==E.version||p!==n.toneMapping)&&(u.material.needsUpdate=!0,h=E,f=E.version,p=n.toneMapping),u.layers.enableAll(),v.unshift(u,u.geometry,u.material,0,0,null)):E&&E.isTexture&&(l===void 0&&(l=new kt(new Hi(2,2),new It({name:"BackgroundMaterial",uniforms:Xi(Fn.background.uniforms),vertexShader:Fn.background.vertexShader,fragmentShader:Fn.background.fragmentShader,side:jn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=E,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.toneMapped=je.getTransfer(E.colorSpace)!==$e,E.matrixAutoUpdate===!0&&E.updateMatrix(),l.material.uniforms.uvTransform.value.copy(E.matrix),(h!==E||f!==E.version||p!==n.toneMapping)&&(l.material.needsUpdate=!0,h=E,f=E.version,p=n.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function d(v,x){v.getRGB(Eo,ol(n)),i.buffers.color.setClear(Eo.r,Eo.g,Eo.b,x,a)}function w(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(v,x=1){o.set(v),c=x,d(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(v){c=v,d(o,c)},render:b,addToRenderList:m,dispose:w}}function g0(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(M,P,z,V,W){let D=!1,k=h(V,z,P);r!==k&&(r=k,l(r.object)),D=p(M,V,z,W),D&&g(M,V,z,W),W!==null&&e.update(W,n.ELEMENT_ARRAY_BUFFER),(D||a)&&(a=!1,x(M,P,z,V),W!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function c(){return n.createVertexArray()}function l(M){return n.bindVertexArray(M)}function u(M){return n.deleteVertexArray(M)}function h(M,P,z){let V=z.wireframe===!0,W=i[M.id];W===void 0&&(W={},i[M.id]=W);let D=W[P.id];D===void 0&&(D={},W[P.id]=D);let k=D[V];return k===void 0&&(k=f(c()),D[V]=k),k}function f(M){let P=[],z=[],V=[];for(let W=0;W<t;W++)P[W]=0,z[W]=0,V[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:z,attributeDivisors:V,object:M,attributes:{},index:null}}function p(M,P,z,V){let W=r.attributes,D=P.attributes,k=0,q=z.getAttributes();for(let F in q)if(q[F].location>=0){let ne=W[F],pe=D[F];if(pe===void 0&&(F==="instanceMatrix"&&M.instanceMatrix&&(pe=M.instanceMatrix),F==="instanceColor"&&M.instanceColor&&(pe=M.instanceColor)),ne===void 0||ne.attribute!==pe||pe&&ne.data!==pe.data)return!0;k++}return r.attributesNum!==k||r.index!==V}function g(M,P,z,V){let W={},D=P.attributes,k=0,q=z.getAttributes();for(let F in q)if(q[F].location>=0){let ne=D[F];ne===void 0&&(F==="instanceMatrix"&&M.instanceMatrix&&(ne=M.instanceMatrix),F==="instanceColor"&&M.instanceColor&&(ne=M.instanceColor));let pe={};pe.attribute=ne,ne&&ne.data&&(pe.data=ne.data),W[F]=pe,k++}r.attributes=W,r.attributesNum=k,r.index=V}function b(){let M=r.newAttributes;for(let P=0,z=M.length;P<z;P++)M[P]=0}function m(M){d(M,0)}function d(M,P){let z=r.newAttributes,V=r.enabledAttributes,W=r.attributeDivisors;z[M]=1,V[M]===0&&(n.enableVertexAttribArray(M),V[M]=1),W[M]!==P&&(n.vertexAttribDivisor(M,P),W[M]=P)}function w(){let M=r.newAttributes,P=r.enabledAttributes;for(let z=0,V=P.length;z<V;z++)P[z]!==M[z]&&(n.disableVertexAttribArray(z),P[z]=0)}function v(M,P,z,V,W,D,k){k===!0?n.vertexAttribIPointer(M,P,z,W,D):n.vertexAttribPointer(M,P,z,V,W,D)}function x(M,P,z,V){b();let W=V.attributes,D=z.getAttributes(),k=P.defaultAttributeValues;for(let q in D){let F=D[q];if(F.location>=0){let ie=W[q];if(ie===void 0&&(q==="instanceMatrix"&&M.instanceMatrix&&(ie=M.instanceMatrix),q==="instanceColor"&&M.instanceColor&&(ie=M.instanceColor)),ie!==void 0){let ne=ie.normalized,pe=ie.itemSize,Ie=e.get(ie);if(Ie===void 0)continue;let Ye=Ie.buffer,Ke=Ie.type,ze=Ie.bytesPerElement,Y=Ke===n.INT||Ke===n.UNSIGNED_INT||ie.gpuType===Wa;if(ie.isInterleavedBufferAttribute){let K=ie.data,he=K.stride,we=ie.offset;if(K.isInstancedInterleavedBuffer){for(let de=0;de<F.locationSize;de++)d(F.location+de,K.meshPerAttribute);M.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let de=0;de<F.locationSize;de++)m(F.location+de);n.bindBuffer(n.ARRAY_BUFFER,Ye);for(let de=0;de<F.locationSize;de++)v(F.location+de,pe/F.locationSize,Ke,ne,he*ze,(we+pe/F.locationSize*de)*ze,Y)}else{if(ie.isInstancedBufferAttribute){for(let K=0;K<F.locationSize;K++)d(F.location+K,ie.meshPerAttribute);M.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let K=0;K<F.locationSize;K++)m(F.location+K);n.bindBuffer(n.ARRAY_BUFFER,Ye);for(let K=0;K<F.locationSize;K++)v(F.location+K,pe/F.locationSize,Ke,ne,pe*ze,pe/F.locationSize*K*ze,Y)}}else if(k!==void 0){let ne=k[q];if(ne!==void 0)switch(ne.length){case 2:n.vertexAttrib2fv(F.location,ne);break;case 3:n.vertexAttrib3fv(F.location,ne);break;case 4:n.vertexAttrib4fv(F.location,ne);break;default:n.vertexAttrib1fv(F.location,ne)}}}}w()}function E(){L();for(let M in i){let P=i[M];for(let z in P){let V=P[z];for(let W in V)u(V[W].object),delete V[W];delete P[z]}delete i[M]}}function T(M){if(i[M.id]===void 0)return;let P=i[M.id];for(let z in P){let V=P[z];for(let W in V)u(V[W].object),delete V[W];delete P[z]}delete i[M.id]}function R(M){for(let P in i){let z=i[P];if(z[M.id]===void 0)continue;let V=z[M.id];for(let W in V)u(V[W].object),delete V[W];delete z[M.id]}}function L(){y(),a=!0,r!==s&&(r=s,l(r.object))}function y(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:L,resetDefaultState:y,dispose:E,releaseStatesOfGeometry:T,releaseStatesOfProgram:R,initAttributes:b,enableAttribute:m,disableUnusedAttributes:w}}function b0(n,e,t){let i;function s(l){i=l}function r(l,u){n.drawArrays(i,l,u),t.update(u,i,1)}function a(l,u,h){h!==0&&(n.drawArraysInstanced(i,l,u,h),t.update(u,i,h))}function o(l,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,u,0,h);let p=0;for(let g=0;g<h;g++)p+=u[g];t.update(p,i,1)}function c(l,u,h,f){if(h===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<l.length;g++)a(l[g],u[g],f[g]);else{p.multiDrawArraysInstancedWEBGL(i,l,0,u,0,f,0,h);let g=0;for(let b=0;b<h;b++)g+=u[b]*f[b];t.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function x0(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let R=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(R){return!(R!==Ct&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let L=R===Ln&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==Ot&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Dn&&!L)}function c(R){if(R==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),d=n.getParameter(n.MAX_VERTEX_ATTRIBS),w=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),v=n.getParameter(n.MAX_VARYING_VECTORS),x=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),E=g>0,T=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:b,maxCubemapSize:m,maxAttributes:d,maxVertexUniforms:w,maxVaryings:v,maxFragmentUniforms:x,vertexTextures:E,maxSamples:T}}function v0(n){let e=this,t=null,i=0,s=!1,r=!1,a=new Cn,o=new Le,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let p=h.length!==0||f||i!==0||s;return s=f,i=h.length,p},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){t=u(h,f,0)},this.setState=function(h,f,p){let g=h.clippingPlanes,b=h.clipIntersection,m=h.clipShadows,d=n.get(h);if(!s||g===null||g.length===0||r&&!m)r?u(null):l();else{let w=r?0:i,v=w*4,x=d.clippingState||null;c.value=x,x=u(g,f,v,p);for(let E=0;E!==v;++E)x[E]=t[E];d.clippingState=x,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=w}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(h,f,p,g){let b=h!==null?h.length:0,m=null;if(b!==0){if(m=c.value,g!==!0||m===null){let d=p+b*4,w=f.matrixWorldInverse;o.getNormalMatrix(w),(m===null||m.length<d)&&(m=new Float32Array(d));for(let v=0,x=p;v!==b;++v,x+=4)a.copy(h[v]).applyMatrix4(w,o),a.normal.toArray(m,x),m[x+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=b,e.numIntersection=0,m}}function y0(n){let e=new WeakMap;function t(a,o){return o===Va?a.mapping=Wi:o===Ha&&(a.mapping=qi),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===Va||o===Ha)if(e.has(a)){let c=e.get(a).texture;return t(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let l=new _a(c.height);return l.fromEquirectangularTexture(n,a),e.set(a,l),a.addEventListener("dispose",s),t(l.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var Ns=4,Pu=[.125,.215,.35,.446,.526,.582],Ki=20,ul=new Ps,Iu=new qe,dl=null,fl=0,pl=0,ml=!1,Ji=(1+Math.sqrt(5))/2,Fs=1/Ji,Du=[new O(-Ji,Fs,0),new O(Ji,Fs,0),new O(-Fs,0,Ji),new O(Fs,0,Ji),new O(0,Ji,-Fs),new O(0,Ji,Fs),new O(-1,1,-1),new O(1,1,-1),new O(-1,1,1),new O(1,1,1)],_0=new O,Ro=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=_0}=r;dl=this._renderer.getRenderTarget(),fl=this._renderer.getActiveCubeFace(),pl=this._renderer.getActiveMipmapLevel(),ml=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,i,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Nu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Fu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(dl,fl,pl),this._renderer.xr.enabled=ml,e.scissorTest=!1,Ao(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Wi||e.mapping===qi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),dl=this._renderer.getRenderTarget(),fl=this._renderer.getActiveCubeFace(),pl=this._renderer.getActiveMipmapLevel(),ml=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Rt,minFilter:Rt,generateMipmaps:!1,type:Ln,format:Ct,colorSpace:Oi,depthBuffer:!1},s=Lu(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Lu(e,t,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=M0(r)),this._blurMaterial=w0(r,e,t)}return s}_compileMaterial(e){let t=new kt(this._lodPlanes[0],e);this._renderer.compile(t,ul)}_sceneToCubeUV(e,t,i,s,r){let c=new Tt(90,1,t,i),l=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,p=h.toneMapping;h.getClearColor(Iu),h.toneMapping=Zn,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null));let b=new nr({name:"PMREM.Background",side:Wt,depthWrite:!1,depthTest:!1}),m=new kt(new As,b),d=!1,w=e.background;w?w.isColor&&(b.color.copy(w),e.background=null,d=!0):(b.color.copy(Iu),d=!0);for(let v=0;v<6;v++){let x=v%3;x===0?(c.up.set(0,l[v],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+u[v],r.y,r.z)):x===1?(c.up.set(0,0,l[v]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+u[v],r.z)):(c.up.set(0,l[v],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+u[v]));let E=this._cubeSize;Ao(s,x*E,v>2?E:0,E,E),h.setRenderTarget(s),d&&h.render(m,c),h.render(e,c)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=p,h.autoClear=f,e.background=w}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===Wi||e.mapping===qi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Nu()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Fu());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new kt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;Ao(t,0,0,3*c,2*c),i.setRenderTarget(t),i.render(a,ul)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Du[(s-r-1)%Du.length];this._blur(e,r-1,r,a,o)}t.autoClear=i}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new kt(this._lodPlanes[s],l),f=l.uniforms,p=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Ki-1),b=r/g,m=isFinite(r)?1+Math.floor(u*b):Ki;m>Ki&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ki}`);let d=[],w=0;for(let R=0;R<Ki;++R){let L=R/b,y=Math.exp(-L*L/2);d.push(y),R===0?w+=y:R<m&&(w+=2*y)}for(let R=0;R<d.length;R++)d[R]=d[R]/w;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=d,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:v}=this;f.dTheta.value=g,f.mipInt.value=v-i;let x=this._sizeLods[s],E=3*x*(s>v-Ns?s-v+Ns:0),T=4*(this._cubeSize-x);Ao(t,E,T,3*x,2*x),c.setRenderTarget(t),c.render(h,ul)}};function M0(n){let e=[],t=[],i=[],s=n,r=n-Ns+1+Pu.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let c=1/o;a>n-Ns?c=Pu[a-n+Ns-1]:a===0&&(c=0),i.push(c);let l=1/(o-2),u=-l,h=1+l,f=[u,u,h,u,h,h,u,u,h,h,u,h],p=6,g=6,b=3,m=2,d=1,w=new Float32Array(b*g*p),v=new Float32Array(m*g*p),x=new Float32Array(d*g*p);for(let T=0;T<p;T++){let R=T%3*2/3-1,L=T>2?0:-1,y=[R,L,0,R+2/3,L,0,R+2/3,L+1,0,R,L,0,R+2/3,L+1,0,R,L+1,0];w.set(y,b*g*T),v.set(f,m*g*T);let M=[T,T,T,T,T,T];x.set(M,d*g*T)}let E=new on;E.setAttribute("position",new mt(w,b)),E.setAttribute("uv",new mt(v,m)),E.setAttribute("faceIndex",new mt(x,d)),e.push(E),s>Ns&&s--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function Lu(n,e,t){let i=new Pt(n,e,t);return i.texture.mapping=dr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ao(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function w0(n,e,t){let i=new Float32Array(Ki),s=new O(0,1,0);return new It({name:"SphericalGaussianBlur",defines:{n:Ki,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:El(),fragmentShader:`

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
		`,blending:Kn,depthTest:!1,depthWrite:!1})}function Fu(){return new It({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:El(),fragmentShader:`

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
		`,blending:Kn,depthTest:!1,depthWrite:!1})}function Nu(){return new It({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:El(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Kn,depthTest:!1,depthWrite:!1})}function El(){return`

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
	`}function S0(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let c=o.mapping,l=c===Va||c===Ha,u=c===Wi||c===qi;if(l||u){let h=e.get(o),f=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new Ro(n)),h=l?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{let p=o.image;return l&&p&&p.height>0||u&&p&&s(p)?(t===null&&(t=new Ro(n)),h=l?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let c=0,l=6;for(let u=0;u<l;u++)o[u]!==void 0&&c++;return c===l}function r(o){let c=o.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function E0(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Ss("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function A0(n,e,t,i){let s={},r=new WeakMap;function a(h){let f=h.target;f.index!==null&&e.remove(f.index);for(let g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",a),delete s[f.id];let p=r.get(f);p&&(e.remove(p),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(h,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function c(h){let f=h.attributes;for(let p in f)e.update(f[p],n.ARRAY_BUFFER)}function l(h){let f=[],p=h.index,g=h.attributes.position,b=0;if(p!==null){let w=p.array;b=p.version;for(let v=0,x=w.length;v<x;v+=3){let E=w[v+0],T=w[v+1],R=w[v+2];f.push(E,T,T,R,R,E)}}else if(g!==void 0){let w=g.array;b=g.version;for(let v=0,x=w.length/3-1;v<x;v+=3){let E=v+0,T=v+1,R=v+2;f.push(E,T,T,R,R,E)}}else return;let m=new(al(f)?sr:ir)(f,1);m.version=b;let d=r.get(h);d&&e.remove(d),r.set(h,m)}function u(h){let f=r.get(h);if(f){let p=h.index;p!==null&&f.version<p.version&&l(h)}else l(h);return r.get(h)}return{get:o,update:c,getWireframeAttribute:u}}function T0(n,e,t){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function c(f,p){n.drawElements(i,p,r,f*a),t.update(p,i,1)}function l(f,p,g){g!==0&&(n.drawElementsInstanced(i,p,r,f*a,g),t.update(p,i,g))}function u(f,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,f,0,g);let m=0;for(let d=0;d<g;d++)m+=p[d];t.update(m,i,1)}function h(f,p,g,b){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<f.length;d++)l(f[d]/a,p[d],b[d]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,r,f,0,b,0,g);let d=0;for(let w=0;w<g;w++)d+=p[w]*b[w];t.update(d,i,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function R0(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function C0(n,e,t){let i=new WeakMap,s=new He;function r(a,o,c){let l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0,f=i.get(o);if(f===void 0||f.count!==h){let y=function(){R.dispose(),i.delete(o),o.removeEventListener("dispose",y)};f!==void 0&&f.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,b=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],d=o.morphAttributes.normal||[],w=o.morphAttributes.color||[],v=0;p===!0&&(v=1),g===!0&&(v=2),b===!0&&(v=3);let x=o.attributes.position.count*v,E=1;x>e.maxTextureSize&&(E=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let T=new Float32Array(x*E*4*h),R=new Qs(T,x,E,h);R.type=Dn,R.needsUpdate=!0;let L=v*4;for(let M=0;M<h;M++){let P=m[M],z=d[M],V=w[M],W=x*E*4*M;for(let D=0;D<P.count;D++){let k=D*L;p===!0&&(s.fromBufferAttribute(P,D),T[W+k+0]=s.x,T[W+k+1]=s.y,T[W+k+2]=s.z,T[W+k+3]=0),g===!0&&(s.fromBufferAttribute(z,D),T[W+k+4]=s.x,T[W+k+5]=s.y,T[W+k+6]=s.z,T[W+k+7]=0),b===!0&&(s.fromBufferAttribute(V,D),T[W+k+8]=s.x,T[W+k+9]=s.y,T[W+k+10]=s.z,T[W+k+11]=V.itemSize===4?s.w:1)}}f={count:h,texture:R,size:new We(x,E)},i.set(o,f),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let p=0;for(let b=0;b<l.length;b++)p+=l[b];let g=o.morphTargetsRelative?1:1-p;c.getUniforms().setValue(n,"morphTargetBaseInfluence",g),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function P0(n,e,t,i){let s=new WeakMap;function r(c){let l=i.render.frame,u=c.geometry,h=e.get(c,u);if(s.get(h)!==l&&(e.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return h}function a(){s=new WeakMap}function o(c){let l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:a}}var ed=new Kt,Uu=new Jn(1,1),td=new Qs,nd=new va,id=new rr,ku=[],Ou=[],Bu=new Float32Array(16),zu=new Float32Array(9),Vu=new Float32Array(4);function ks(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=ku[s];if(r===void 0&&(r=new Float32Array(s),ku[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function Mt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function wt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Po(n,e){let t=Ou[e];t===void 0&&(t=new Int32Array(e),Ou[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function I0(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function D0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2fv(this.addr,e),wt(t,e)}}function L0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Mt(t,e))return;n.uniform3fv(this.addr,e),wt(t,e)}}function F0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4fv(this.addr,e),wt(t,e)}}function N0(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),wt(t,e)}else{if(Mt(t,i))return;Vu.set(i),n.uniformMatrix2fv(this.addr,!1,Vu),wt(t,i)}}function U0(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),wt(t,e)}else{if(Mt(t,i))return;zu.set(i),n.uniformMatrix3fv(this.addr,!1,zu),wt(t,i)}}function k0(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),wt(t,e)}else{if(Mt(t,i))return;Bu.set(i),n.uniformMatrix4fv(this.addr,!1,Bu),wt(t,i)}}function O0(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function B0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2iv(this.addr,e),wt(t,e)}}function z0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;n.uniform3iv(this.addr,e),wt(t,e)}}function V0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4iv(this.addr,e),wt(t,e)}}function H0(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function G0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2uiv(this.addr,e),wt(t,e)}}function W0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;n.uniform3uiv(this.addr,e),wt(t,e)}}function q0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4uiv(this.addr,e),wt(t,e)}}function X0(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Uu.compareFunction=sl,r=Uu):r=ed,t.setTexture2D(e||r,s)}function j0(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||nd,s)}function Y0(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||id,s)}function J0(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||td,s)}function K0(n){switch(n){case 5126:return I0;case 35664:return D0;case 35665:return L0;case 35666:return F0;case 35674:return N0;case 35675:return U0;case 35676:return k0;case 5124:case 35670:return O0;case 35667:case 35671:return B0;case 35668:case 35672:return z0;case 35669:case 35673:return V0;case 5125:return H0;case 36294:return G0;case 36295:return W0;case 36296:return q0;case 35678:case 36198:case 36298:case 36306:case 35682:return X0;case 35679:case 36299:case 36307:return j0;case 35680:case 36300:case 36308:case 36293:return Y0;case 36289:case 36303:case 36311:case 36292:return J0}}function Z0(n,e){n.uniform1fv(this.addr,e)}function $0(n,e){let t=ks(e,this.size,2);n.uniform2fv(this.addr,t)}function Q0(n,e){let t=ks(e,this.size,3);n.uniform3fv(this.addr,t)}function eb(n,e){let t=ks(e,this.size,4);n.uniform4fv(this.addr,t)}function tb(n,e){let t=ks(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function nb(n,e){let t=ks(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function ib(n,e){let t=ks(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function sb(n,e){n.uniform1iv(this.addr,e)}function rb(n,e){n.uniform2iv(this.addr,e)}function ab(n,e){n.uniform3iv(this.addr,e)}function ob(n,e){n.uniform4iv(this.addr,e)}function cb(n,e){n.uniform1uiv(this.addr,e)}function lb(n,e){n.uniform2uiv(this.addr,e)}function hb(n,e){n.uniform3uiv(this.addr,e)}function ub(n,e){n.uniform4uiv(this.addr,e)}function db(n,e,t){let i=this.cache,s=e.length,r=Po(t,s);Mt(i,r)||(n.uniform1iv(this.addr,r),wt(i,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||ed,r[a])}function fb(n,e,t){let i=this.cache,s=e.length,r=Po(t,s);Mt(i,r)||(n.uniform1iv(this.addr,r),wt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||nd,r[a])}function pb(n,e,t){let i=this.cache,s=e.length,r=Po(t,s);Mt(i,r)||(n.uniform1iv(this.addr,r),wt(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||id,r[a])}function mb(n,e,t){let i=this.cache,s=e.length,r=Po(t,s);Mt(i,r)||(n.uniform1iv(this.addr,r),wt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||td,r[a])}function gb(n){switch(n){case 5126:return Z0;case 35664:return $0;case 35665:return Q0;case 35666:return eb;case 35674:return tb;case 35675:return nb;case 35676:return ib;case 5124:case 35670:return sb;case 35667:case 35671:return rb;case 35668:case 35672:return ab;case 35669:case 35673:return ob;case 5125:return cb;case 36294:return lb;case 36295:return hb;case 36296:return ub;case 35678:case 36198:case 36298:case 36306:case 35682:return db;case 35679:case 36299:case 36307:return fb;case 35680:case 36300:case 36308:case 36293:return pb;case 36289:case 36303:case 36311:case 36292:return mb}}var bl=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=K0(t.type)}},xl=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=gb(t.type)}},vl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},gl=/(\w+)(\])?(\[|\.)?/g;function Hu(n,e){n.seq.push(e),n.map[e.id]=e}function bb(n,e,t){let i=n.name,s=i.length;for(gl.lastIndex=0;;){let r=gl.exec(i),a=gl.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Hu(t,l===void 0?new bl(o,n,e):new xl(o,n,e));break}else{let h=t.map[o];h===void 0&&(h=new vl(o),Hu(t,h)),t=h}}}var Us=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);bb(r,a,this)}}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=i[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function Gu(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var xb=37297,vb=0;function yb(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var Wu=new Le;function _b(n){je._getMatrix(Wu,je.workingColorSpace,n);let e=`mat3( ${Wu.elements.map(t=>t.toFixed(4))} )`;switch(je.getTransfer(n)){case Zs:return[e,"LinearTransferOETF"];case $e:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function qu(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+yb(n.getShaderSource(e),o)}else return r}function Mb(n,e){let t=_b(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function wb(n,e){let t;switch(e){case au:t="Linear";break;case ou:t="Reinhard";break;case cu:t="Cineon";break;case lu:t="ACESFilmic";break;case uu:t="AgX";break;case du:t="Neutral";break;case hu:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var To=new O;function Sb(){je.getLuminanceCoefficients(To);let n=To.x.toFixed(4),e=To.y.toFixed(4),t=To.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Eb(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(vr).join(`
`)}function Ab(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Tb(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function vr(n){return n!==""}function Xu(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ju(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Rb=/^[ \t]*#include +<([\w\d./]+)>/gm;function yl(n){return n.replace(Rb,Pb)}var Cb=new Map;function Pb(n,e){let t=Oe[e];if(t===void 0){let i=Cb.get(e);if(i!==void 0)t=Oe[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return yl(t)}var Ib=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Yu(n){return n.replace(Ib,Db)}function Db(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ju(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Lb(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===qc?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===Bh?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===In&&(e="SHADOWMAP_TYPE_VSM"),e}function Fb(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Wi:case qi:e="ENVMAP_TYPE_CUBE";break;case dr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Nb(n){let e="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===qi&&(e="ENVMAP_MODE_REFRACTION"),e}function Ub(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Yc:e="ENVMAP_BLENDING_MULTIPLY";break;case su:e="ENVMAP_BLENDING_MIX";break;case ru:e="ENVMAP_BLENDING_ADD";break}return e}function kb(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Ob(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=Lb(t),l=Fb(t),u=Nb(t),h=Ub(t),f=kb(t),p=Eb(t),g=Ab(r),b=s.createProgram(),m,d,w=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(vr).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(vr).join(`
`),d.length>0&&(d+=`
`)):(m=[Ju(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(vr).join(`
`),d=[Ju(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Zn?"#define TONE_MAPPING":"",t.toneMapping!==Zn?Oe.tonemapping_pars_fragment:"",t.toneMapping!==Zn?wb("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Oe.colorspace_pars_fragment,Mb("linearToOutputTexel",t.outputColorSpace),Sb(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(vr).join(`
`)),a=yl(a),a=Xu(a,t),a=ju(a,t),o=yl(o),o=Xu(o,t),o=ju(o,t),a=Yu(a),o=Yu(o),t.isRawShaderMaterial!==!0&&(w=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",t.glslVersion===rl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===rl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let v=w+m+a,x=w+d+o,E=Gu(s,s.VERTEX_SHADER,v),T=Gu(s,s.FRAGMENT_SHADER,x);s.attachShader(b,E),s.attachShader(b,T),t.index0AttributeName!==void 0?s.bindAttribLocation(b,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(b,0,"position"),s.linkProgram(b);function R(P){if(n.debug.checkShaderErrors){let z=s.getProgramInfoLog(b)||"",V=s.getShaderInfoLog(E)||"",W=s.getShaderInfoLog(T)||"",D=z.trim(),k=V.trim(),q=W.trim(),F=!0,ie=!0;if(s.getProgramParameter(b,s.LINK_STATUS)===!1)if(F=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,b,E,T);else{let ne=qu(s,E,"vertex"),pe=qu(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(b,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+D+`
`+ne+`
`+pe)}else D!==""?console.warn("THREE.WebGLProgram: Program Info Log:",D):(k===""||q==="")&&(ie=!1);ie&&(P.diagnostics={runnable:F,programLog:D,vertexShader:{log:k,prefix:m},fragmentShader:{log:q,prefix:d}})}s.deleteShader(E),s.deleteShader(T),L=new Us(s,b),y=Tb(s,b)}let L;this.getUniforms=function(){return L===void 0&&R(this),L};let y;this.getAttributes=function(){return y===void 0&&R(this),y};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(b,xb)),M},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(b),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=vb++,this.cacheKey=e,this.usedTimes=1,this.program=b,this.vertexShader=E,this.fragmentShader=T,this}var Bb=0,_l=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Ml(e),t.set(e,i)),i}},Ml=class{constructor(e){this.id=Bb++,this.code=e,this.usedTimes=0}};function zb(n,e,t,i,s,r,a){let o=new tr,c=new _l,l=new Set,u=[],h=s.logarithmicDepthBuffer,f=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function b(y){return l.add(y),y===0?"uv":`uv${y}`}function m(y,M,P,z,V){let W=z.fog,D=V.geometry,k=y.isMeshStandardMaterial?z.environment:null,q=(y.isMeshStandardMaterial?t:e).get(y.envMap||k),F=q&&q.mapping===dr?q.image.height:null,ie=g[y.type];y.precision!==null&&(p=s.getMaxPrecision(y.precision),p!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",p,"instead."));let ne=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,pe=ne!==void 0?ne.length:0,Ie=0;D.morphAttributes.position!==void 0&&(Ie=1),D.morphAttributes.normal!==void 0&&(Ie=2),D.morphAttributes.color!==void 0&&(Ie=3);let Ye,Ke,ze,Y;if(ie){let Ze=Fn[ie];Ye=Ze.vertexShader,Ke=Ze.fragmentShader}else Ye=y.vertexShader,Ke=y.fragmentShader,c.update(y),ze=c.getVertexShaderID(y),Y=c.getFragmentShaderID(y);let K=n.getRenderTarget(),he=n.state.buffers.depth.getReversed(),we=V.isInstancedMesh===!0,de=V.isBatchedMesh===!0,De=!!y.map,xt=!!y.matcap,C=!!q,tt=!!y.aoMap,Ne=!!y.lightMap,Ce=!!y.bumpMap,be=!!y.normalMap,at=!!y.displacementMap,xe=!!y.emissiveMap,ke=!!y.metalnessMap,Et=!!y.roughnessMap,pt=y.anisotropy>0,A=y.clearcoat>0,_=y.dispersion>0,B=y.iridescence>0,j=y.sheen>0,Z=y.transmission>0,X=pt&&!!y.anisotropyMap,Me=A&&!!y.clearcoatMap,se=A&&!!y.clearcoatNormalMap,ve=A&&!!y.clearcoatRoughnessMap,ye=B&&!!y.iridescenceMap,ee=B&&!!y.iridescenceThicknessMap,le=j&&!!y.sheenColorMap,Re=j&&!!y.sheenRoughnessMap,_e=!!y.specularMap,oe=!!y.specularColorMap,Ue=!!y.specularIntensityMap,I=Z&&!!y.transmissionMap,te=Z&&!!y.thicknessMap,re=!!y.gradientMap,fe=!!y.alphaMap,$=y.alphaTest>0,J=!!y.alphaHash,ge=!!y.extensions,Fe=Zn;y.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Fe=n.toneMapping);let nt={shaderID:ie,shaderType:y.type,shaderName:y.name,vertexShader:Ye,fragmentShader:Ke,defines:y.defines,customVertexShaderID:ze,customFragmentShaderID:Y,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:p,batching:de,batchingColor:de&&V._colorsTexture!==null,instancing:we,instancingColor:we&&V.instanceColor!==null,instancingMorph:we&&V.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:K===null?n.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Oi,alphaToCoverage:!!y.alphaToCoverage,map:De,matcap:xt,envMap:C,envMapMode:C&&q.mapping,envMapCubeUVHeight:F,aoMap:tt,lightMap:Ne,bumpMap:Ce,normalMap:be,displacementMap:f&&at,emissiveMap:xe,normalMapObjectSpace:be&&y.normalMapType===bu,normalMapTangentSpace:be&&y.normalMapType===gu,metalnessMap:ke,roughnessMap:Et,anisotropy:pt,anisotropyMap:X,clearcoat:A,clearcoatMap:Me,clearcoatNormalMap:se,clearcoatRoughnessMap:ve,dispersion:_,iridescence:B,iridescenceMap:ye,iridescenceThicknessMap:ee,sheen:j,sheenColorMap:le,sheenRoughnessMap:Re,specularMap:_e,specularColorMap:oe,specularIntensityMap:Ue,transmission:Z,transmissionMap:I,thicknessMap:te,gradientMap:re,opaque:y.transparent===!1&&y.blending===Ui&&y.alphaToCoverage===!1,alphaMap:fe,alphaTest:$,alphaHash:J,combine:y.combine,mapUv:De&&b(y.map.channel),aoMapUv:tt&&b(y.aoMap.channel),lightMapUv:Ne&&b(y.lightMap.channel),bumpMapUv:Ce&&b(y.bumpMap.channel),normalMapUv:be&&b(y.normalMap.channel),displacementMapUv:at&&b(y.displacementMap.channel),emissiveMapUv:xe&&b(y.emissiveMap.channel),metalnessMapUv:ke&&b(y.metalnessMap.channel),roughnessMapUv:Et&&b(y.roughnessMap.channel),anisotropyMapUv:X&&b(y.anisotropyMap.channel),clearcoatMapUv:Me&&b(y.clearcoatMap.channel),clearcoatNormalMapUv:se&&b(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ve&&b(y.clearcoatRoughnessMap.channel),iridescenceMapUv:ye&&b(y.iridescenceMap.channel),iridescenceThicknessMapUv:ee&&b(y.iridescenceThicknessMap.channel),sheenColorMapUv:le&&b(y.sheenColorMap.channel),sheenRoughnessMapUv:Re&&b(y.sheenRoughnessMap.channel),specularMapUv:_e&&b(y.specularMap.channel),specularColorMapUv:oe&&b(y.specularColorMap.channel),specularIntensityMapUv:Ue&&b(y.specularIntensityMap.channel),transmissionMapUv:I&&b(y.transmissionMap.channel),thicknessMapUv:te&&b(y.thicknessMap.channel),alphaMapUv:fe&&b(y.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(be||pt),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:V.isPoints===!0&&!!D.attributes.uv&&(De||fe),fog:!!W,useFog:y.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:y.flatShading===!0&&y.wireframe===!1,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:he,skinning:V.isSkinnedMesh===!0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:pe,morphTextureStride:Ie,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:Fe,decodeVideoTexture:De&&y.map.isVideoTexture===!0&&je.getTransfer(y.map.colorSpace)===$e,decodeVideoTextureEmissive:xe&&y.emissiveMap.isVideoTexture===!0&&je.getTransfer(y.emissiveMap.colorSpace)===$e,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===gn,flipSided:y.side===Wt,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:ge&&y.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ge&&y.extensions.multiDraw===!0||de)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return nt.vertexUv1s=l.has(1),nt.vertexUv2s=l.has(2),nt.vertexUv3s=l.has(3),l.clear(),nt}function d(y){let M=[];if(y.shaderID?M.push(y.shaderID):(M.push(y.customVertexShaderID),M.push(y.customFragmentShaderID)),y.defines!==void 0)for(let P in y.defines)M.push(P),M.push(y.defines[P]);return y.isRawShaderMaterial===!1&&(w(M,y),v(M,y),M.push(n.outputColorSpace)),M.push(y.customProgramCacheKey),M.join()}function w(y,M){y.push(M.precision),y.push(M.outputColorSpace),y.push(M.envMapMode),y.push(M.envMapCubeUVHeight),y.push(M.mapUv),y.push(M.alphaMapUv),y.push(M.lightMapUv),y.push(M.aoMapUv),y.push(M.bumpMapUv),y.push(M.normalMapUv),y.push(M.displacementMapUv),y.push(M.emissiveMapUv),y.push(M.metalnessMapUv),y.push(M.roughnessMapUv),y.push(M.anisotropyMapUv),y.push(M.clearcoatMapUv),y.push(M.clearcoatNormalMapUv),y.push(M.clearcoatRoughnessMapUv),y.push(M.iridescenceMapUv),y.push(M.iridescenceThicknessMapUv),y.push(M.sheenColorMapUv),y.push(M.sheenRoughnessMapUv),y.push(M.specularMapUv),y.push(M.specularColorMapUv),y.push(M.specularIntensityMapUv),y.push(M.transmissionMapUv),y.push(M.thicknessMapUv),y.push(M.combine),y.push(M.fogExp2),y.push(M.sizeAttenuation),y.push(M.morphTargetsCount),y.push(M.morphAttributeCount),y.push(M.numDirLights),y.push(M.numPointLights),y.push(M.numSpotLights),y.push(M.numSpotLightMaps),y.push(M.numHemiLights),y.push(M.numRectAreaLights),y.push(M.numDirLightShadows),y.push(M.numPointLightShadows),y.push(M.numSpotLightShadows),y.push(M.numSpotLightShadowsWithMaps),y.push(M.numLightProbes),y.push(M.shadowMapType),y.push(M.toneMapping),y.push(M.numClippingPlanes),y.push(M.numClipIntersection),y.push(M.depthPacking)}function v(y,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),M.gradientMap&&o.enable(22),y.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),y.push(o.mask)}function x(y){let M=g[y.type],P;if(M){let z=Fn[M];P=Ru.clone(z.uniforms)}else P=y.uniforms;return P}function E(y,M){let P;for(let z=0,V=u.length;z<V;z++){let W=u[z];if(W.cacheKey===M){P=W,++P.usedTimes;break}}return P===void 0&&(P=new Ob(n,M,y,r),u.push(P)),P}function T(y){if(--y.usedTimes===0){let M=u.indexOf(y);u[M]=u[u.length-1],u.pop(),y.destroy()}}function R(y){c.remove(y)}function L(){c.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:x,acquireProgram:E,releaseProgram:T,releaseShaderCache:R,programs:u,dispose:L}}function Vb(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,c){n.get(a)[o]=c}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function Hb(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Ku(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Zu(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(h,f,p,g,b,m){let d=n[e];return d===void 0?(d={id:h.id,object:h,geometry:f,material:p,groupOrder:g,renderOrder:h.renderOrder,z:b,group:m},n[e]=d):(d.id=h.id,d.object=h,d.geometry=f,d.material=p,d.groupOrder=g,d.renderOrder=h.renderOrder,d.z=b,d.group=m),e++,d}function o(h,f,p,g,b,m){let d=a(h,f,p,g,b,m);p.transmission>0?i.push(d):p.transparent===!0?s.push(d):t.push(d)}function c(h,f,p,g,b,m){let d=a(h,f,p,g,b,m);p.transmission>0?i.unshift(d):p.transparent===!0?s.unshift(d):t.unshift(d)}function l(h,f){t.length>1&&t.sort(h||Hb),i.length>1&&i.sort(f||Ku),s.length>1&&s.sort(f||Ku)}function u(){for(let h=e,f=n.length;h<f;h++){let p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:c,finish:u,sort:l}}function Gb(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new Zu,n.set(i,[a])):s>=r.length?(a=new Zu,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function Wb(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new O,color:new qe};break;case"SpotLight":t={position:new O,direction:new O,color:new qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new qe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new qe,groundColor:new qe};break;case"RectAreaLight":t={color:new qe,position:new O,halfWidth:new O,halfHeight:new O};break}return n[e.id]=t,t}}}function qb(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var Xb=0;function jb(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Yb(n){let e=new Wb,t=qb(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new O);let s=new O,r=new it,a=new it;function o(l){let u=0,h=0,f=0;for(let y=0;y<9;y++)i.probe[y].set(0,0,0);let p=0,g=0,b=0,m=0,d=0,w=0,v=0,x=0,E=0,T=0,R=0;l.sort(jb);for(let y=0,M=l.length;y<M;y++){let P=l[y],z=P.color,V=P.intensity,W=P.distance,D=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)u+=z.r*V,h+=z.g*V,f+=z.b*V;else if(P.isLightProbe){for(let k=0;k<9;k++)i.probe[k].addScaledVector(P.sh.coefficients[k],V);R++}else if(P.isDirectionalLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let q=P.shadow,F=t.get(P);F.shadowIntensity=q.intensity,F.shadowBias=q.bias,F.shadowNormalBias=q.normalBias,F.shadowRadius=q.radius,F.shadowMapSize=q.mapSize,i.directionalShadow[p]=F,i.directionalShadowMap[p]=D,i.directionalShadowMatrix[p]=P.shadow.matrix,w++}i.directional[p]=k,p++}else if(P.isSpotLight){let k=e.get(P);k.position.setFromMatrixPosition(P.matrixWorld),k.color.copy(z).multiplyScalar(V),k.distance=W,k.coneCos=Math.cos(P.angle),k.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),k.decay=P.decay,i.spot[b]=k;let q=P.shadow;if(P.map&&(i.spotLightMap[E]=P.map,E++,q.updateMatrices(P),P.castShadow&&T++),i.spotLightMatrix[b]=q.matrix,P.castShadow){let F=t.get(P);F.shadowIntensity=q.intensity,F.shadowBias=q.bias,F.shadowNormalBias=q.normalBias,F.shadowRadius=q.radius,F.shadowMapSize=q.mapSize,i.spotShadow[b]=F,i.spotShadowMap[b]=D,x++}b++}else if(P.isRectAreaLight){let k=e.get(P);k.color.copy(z).multiplyScalar(V),k.halfWidth.set(P.width*.5,0,0),k.halfHeight.set(0,P.height*.5,0),i.rectArea[m]=k,m++}else if(P.isPointLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),k.distance=P.distance,k.decay=P.decay,P.castShadow){let q=P.shadow,F=t.get(P);F.shadowIntensity=q.intensity,F.shadowBias=q.bias,F.shadowNormalBias=q.normalBias,F.shadowRadius=q.radius,F.shadowMapSize=q.mapSize,F.shadowCameraNear=q.camera.near,F.shadowCameraFar=q.camera.far,i.pointShadow[g]=F,i.pointShadowMap[g]=D,i.pointShadowMatrix[g]=P.shadow.matrix,v++}i.point[g]=k,g++}else if(P.isHemisphereLight){let k=e.get(P);k.skyColor.copy(P.color).multiplyScalar(V),k.groundColor.copy(P.groundColor).multiplyScalar(V),i.hemi[d]=k,d++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ae.LTC_FLOAT_1,i.rectAreaLTC2=ae.LTC_FLOAT_2):(i.rectAreaLTC1=ae.LTC_HALF_1,i.rectAreaLTC2=ae.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=f;let L=i.hash;(L.directionalLength!==p||L.pointLength!==g||L.spotLength!==b||L.rectAreaLength!==m||L.hemiLength!==d||L.numDirectionalShadows!==w||L.numPointShadows!==v||L.numSpotShadows!==x||L.numSpotMaps!==E||L.numLightProbes!==R)&&(i.directional.length=p,i.spot.length=b,i.rectArea.length=m,i.point.length=g,i.hemi.length=d,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.pointShadow.length=v,i.pointShadowMap.length=v,i.spotShadow.length=x,i.spotShadowMap.length=x,i.directionalShadowMatrix.length=w,i.pointShadowMatrix.length=v,i.spotLightMatrix.length=x+E-T,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=R,L.directionalLength=p,L.pointLength=g,L.spotLength=b,L.rectAreaLength=m,L.hemiLength=d,L.numDirectionalShadows=w,L.numPointShadows=v,L.numSpotShadows=x,L.numSpotMaps=E,L.numLightProbes=R,i.version=Xb++)}function c(l,u){let h=0,f=0,p=0,g=0,b=0,m=u.matrixWorldInverse;for(let d=0,w=l.length;d<w;d++){let v=l[d];if(v.isDirectionalLight){let x=i.directional[h];x.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),h++}else if(v.isSpotLight){let x=i.spot[p];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),p++}else if(v.isRectAreaLight){let x=i.rectArea[g];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),a.identity(),r.copy(v.matrixWorld),r.premultiply(m),a.extractRotation(r),x.halfWidth.set(v.width*.5,0,0),x.halfHeight.set(0,v.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),g++}else if(v.isPointLight){let x=i.point[f];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),f++}else if(v.isHemisphereLight){let x=i.hemi[b];x.direction.setFromMatrixPosition(v.matrixWorld),x.direction.transformDirection(m),b++}}}return{setup:o,setupView:c,state:i}}function $u(n){let e=new Yb(n),t=[],i=[];function s(u){l.camera=u,t.length=0,i.length=0}function r(u){t.push(u)}function a(u){i.push(u)}function o(){e.setup(t)}function c(u){e.setupView(t,u)}let l={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function Jb(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new $u(n),e.set(s,[o])):r>=a.length?(o=new $u(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var Kb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Zb=`uniform sampler2D shadow_pass;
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
}`;function $b(n,e,t){let i=new ar,s=new We,r=new We,a=new He,o=new Rs({depthPacking:mu}),c=new wa,l={},u=t.maxTextureSize,h={[jn]:Wt,[Wt]:jn,[gn]:gn},f=new It({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new We},radius:{value:4}},vertexShader:Kb,fragmentShader:Zb}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let g=new on;g.setAttribute("position",new mt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new kt(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=qc;let d=this.type;this.render=function(T,R,L){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;let y=n.getRenderTarget(),M=n.getActiveCubeFace(),P=n.getActiveMipmapLevel(),z=n.state;z.setBlending(Kn),z.buffers.depth.getReversed()===!0?z.buffers.color.setClear(0,0,0,0):z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);let V=d!==In&&this.type===In,W=d===In&&this.type!==In;for(let D=0,k=T.length;D<k;D++){let q=T[D],F=q.shadow;if(F===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let ie=F.getFrameExtents();if(s.multiply(ie),r.copy(F.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/ie.x),s.x=r.x*ie.x,F.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/ie.y),s.y=r.y*ie.y,F.mapSize.y=r.y)),F.map===null||V===!0||W===!0){let pe=this.type!==In?{minFilter:Nt,magFilter:Nt}:{};F.map!==null&&F.map.dispose(),F.map=new Pt(s.x,s.y,pe),F.map.texture.name=q.name+".shadowMap",F.camera.updateProjectionMatrix()}n.setRenderTarget(F.map),n.clear();let ne=F.getViewportCount();for(let pe=0;pe<ne;pe++){let Ie=F.getViewport(pe);a.set(r.x*Ie.x,r.y*Ie.y,r.x*Ie.z,r.y*Ie.w),z.viewport(a),F.updateMatrices(q,pe),i=F.getFrustum(),x(R,L,F.camera,q,this.type)}F.isPointLightShadow!==!0&&this.type===In&&w(F,L),F.needsUpdate=!1}d=this.type,m.needsUpdate=!1,n.setRenderTarget(y,M,P)};function w(T,R){let L=e.update(b);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new Pt(s.x,s.y)),f.uniforms.shadow_pass.value=T.map.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(R,null,L,f,b,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value=T.mapSize,p.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(R,null,L,p,b,null)}function v(T,R,L,y){let M=null,P=L.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(P!==void 0)M=P;else if(M=L.isPointLight===!0?c:o,n.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let z=M.uuid,V=R.uuid,W=l[z];W===void 0&&(W={},l[z]=W);let D=W[V];D===void 0&&(D=M.clone(),W[V]=D,R.addEventListener("dispose",E)),M=D}if(M.visible=R.visible,M.wireframe=R.wireframe,y===In?M.side=R.shadowSide!==null?R.shadowSide:R.side:M.side=R.shadowSide!==null?R.shadowSide:h[R.side],M.alphaMap=R.alphaMap,M.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,M.map=R.map,M.clipShadows=R.clipShadows,M.clippingPlanes=R.clippingPlanes,M.clipIntersection=R.clipIntersection,M.displacementMap=R.displacementMap,M.displacementScale=R.displacementScale,M.displacementBias=R.displacementBias,M.wireframeLinewidth=R.wireframeLinewidth,M.linewidth=R.linewidth,L.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let z=n.properties.get(M);z.light=L}return M}function x(T,R,L,y,M){if(T.visible===!1)return;if(T.layers.test(R.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&M===In)&&(!T.frustumCulled||i.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,T.matrixWorld);let V=e.update(T),W=T.material;if(Array.isArray(W)){let D=V.groups;for(let k=0,q=D.length;k<q;k++){let F=D[k],ie=W[F.materialIndex];if(ie&&ie.visible){let ne=v(T,ie,y,M);T.onBeforeShadow(n,T,R,L,V,ne,F),n.renderBufferDirect(L,null,V,ne,T,F),T.onAfterShadow(n,T,R,L,V,ne,F)}}}else if(W.visible){let D=v(T,W,y,M);T.onBeforeShadow(n,T,R,L,V,D,null),n.renderBufferDirect(L,null,V,D,T,null),T.onAfterShadow(n,T,R,L,V,D,null)}}let z=T.children;for(let V=0,W=z.length;V<W;V++)x(z[V],R,L,y,M)}function E(T){T.target.removeEventListener("dispose",E);for(let L in l){let y=l[L],M=T.target.uuid;M in y&&(y[M].dispose(),delete y[M])}}}var Qb={[Fa]:Na,[Ua]:Ba,[ka]:za,[ki]:Oa,[Na]:Fa,[Ba]:Ua,[za]:ka,[Oa]:ki};function ex(n,e){function t(){let I=!1,te=new He,re=null,fe=new He(0,0,0,0);return{setMask:function($){re!==$&&!I&&(n.colorMask($,$,$,$),re=$)},setLocked:function($){I=$},setClear:function($,J,ge,Fe,nt){nt===!0&&($*=Fe,J*=Fe,ge*=Fe),te.set($,J,ge,Fe),fe.equals(te)===!1&&(n.clearColor($,J,ge,Fe),fe.copy(te))},reset:function(){I=!1,re=null,fe.set(-1,0,0,0)}}}function i(){let I=!1,te=!1,re=null,fe=null,$=null;return{setReversed:function(J){if(te!==J){let ge=e.get("EXT_clip_control");J?ge.clipControlEXT(ge.LOWER_LEFT_EXT,ge.ZERO_TO_ONE_EXT):ge.clipControlEXT(ge.LOWER_LEFT_EXT,ge.NEGATIVE_ONE_TO_ONE_EXT),te=J;let Fe=$;$=null,this.setClear(Fe)}},getReversed:function(){return te},setTest:function(J){J?K(n.DEPTH_TEST):he(n.DEPTH_TEST)},setMask:function(J){re!==J&&!I&&(n.depthMask(J),re=J)},setFunc:function(J){if(te&&(J=Qb[J]),fe!==J){switch(J){case Fa:n.depthFunc(n.NEVER);break;case Na:n.depthFunc(n.ALWAYS);break;case Ua:n.depthFunc(n.LESS);break;case ki:n.depthFunc(n.LEQUAL);break;case ka:n.depthFunc(n.EQUAL);break;case Oa:n.depthFunc(n.GEQUAL);break;case Ba:n.depthFunc(n.GREATER);break;case za:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}fe=J}},setLocked:function(J){I=J},setClear:function(J){$!==J&&(te&&(J=1-J),n.clearDepth(J),$=J)},reset:function(){I=!1,re=null,fe=null,$=null,te=!1}}}function s(){let I=!1,te=null,re=null,fe=null,$=null,J=null,ge=null,Fe=null,nt=null;return{setTest:function(Ze){I||(Ze?K(n.STENCIL_TEST):he(n.STENCIL_TEST))},setMask:function(Ze){te!==Ze&&!I&&(n.stencilMask(Ze),te=Ze)},setFunc:function(Ze,kn,Rn){(re!==Ze||fe!==kn||$!==Rn)&&(n.stencilFunc(Ze,kn,Rn),re=Ze,fe=kn,$=Rn)},setOp:function(Ze,kn,Rn){(J!==Ze||ge!==kn||Fe!==Rn)&&(n.stencilOp(Ze,kn,Rn),J=Ze,ge=kn,Fe=Rn)},setLocked:function(Ze){I=Ze},setClear:function(Ze){nt!==Ze&&(n.clearStencil(Ze),nt=Ze)},reset:function(){I=!1,te=null,re=null,fe=null,$=null,J=null,ge=null,Fe=null,nt=null}}}let r=new t,a=new i,o=new s,c=new WeakMap,l=new WeakMap,u={},h={},f=new WeakMap,p=[],g=null,b=!1,m=null,d=null,w=null,v=null,x=null,E=null,T=null,R=new qe(0,0,0),L=0,y=!1,M=null,P=null,z=null,V=null,W=null,D=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,q=0,F=n.getParameter(n.VERSION);F.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(F)[1]),k=q>=1):F.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),k=q>=2);let ie=null,ne={},pe=n.getParameter(n.SCISSOR_BOX),Ie=n.getParameter(n.VIEWPORT),Ye=new He().fromArray(pe),Ke=new He().fromArray(Ie);function ze(I,te,re,fe){let $=new Uint8Array(4),J=n.createTexture();n.bindTexture(I,J),n.texParameteri(I,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(I,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ge=0;ge<re;ge++)I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY?n.texImage3D(te,0,n.RGBA,1,1,fe,0,n.RGBA,n.UNSIGNED_BYTE,$):n.texImage2D(te+ge,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,$);return J}let Y={};Y[n.TEXTURE_2D]=ze(n.TEXTURE_2D,n.TEXTURE_2D,1),Y[n.TEXTURE_CUBE_MAP]=ze(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[n.TEXTURE_2D_ARRAY]=ze(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Y[n.TEXTURE_3D]=ze(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),K(n.DEPTH_TEST),a.setFunc(ki),Ce(!1),be(Wc),K(n.CULL_FACE),tt(Kn);function K(I){u[I]!==!0&&(n.enable(I),u[I]=!0)}function he(I){u[I]!==!1&&(n.disable(I),u[I]=!1)}function we(I,te){return h[I]!==te?(n.bindFramebuffer(I,te),h[I]=te,I===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=te),I===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=te),!0):!1}function de(I,te){let re=p,fe=!1;if(I){re=f.get(te),re===void 0&&(re=[],f.set(te,re));let $=I.textures;if(re.length!==$.length||re[0]!==n.COLOR_ATTACHMENT0){for(let J=0,ge=$.length;J<ge;J++)re[J]=n.COLOR_ATTACHMENT0+J;re.length=$.length,fe=!0}}else re[0]!==n.BACK&&(re[0]=n.BACK,fe=!0);fe&&n.drawBuffers(re)}function De(I){return g!==I?(n.useProgram(I),g=I,!0):!1}let xt={[fi]:n.FUNC_ADD,[Vh]:n.FUNC_SUBTRACT,[Hh]:n.FUNC_REVERSE_SUBTRACT};xt[Gh]=n.MIN,xt[Wh]=n.MAX;let C={[qh]:n.ZERO,[Xh]:n.ONE,[jh]:n.SRC_COLOR,[da]:n.SRC_ALPHA,[Qh]:n.SRC_ALPHA_SATURATE,[Zh]:n.DST_COLOR,[Jh]:n.DST_ALPHA,[Yh]:n.ONE_MINUS_SRC_COLOR,[fa]:n.ONE_MINUS_SRC_ALPHA,[$h]:n.ONE_MINUS_DST_COLOR,[Kh]:n.ONE_MINUS_DST_ALPHA,[eu]:n.CONSTANT_COLOR,[tu]:n.ONE_MINUS_CONSTANT_COLOR,[nu]:n.CONSTANT_ALPHA,[iu]:n.ONE_MINUS_CONSTANT_ALPHA};function tt(I,te,re,fe,$,J,ge,Fe,nt,Ze){if(I===Kn){b===!0&&(he(n.BLEND),b=!1);return}if(b===!1&&(K(n.BLEND),b=!0),I!==zh){if(I!==m||Ze!==y){if((d!==fi||x!==fi)&&(n.blendEquation(n.FUNC_ADD),d=fi,x=fi),Ze)switch(I){case Ui:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ur:n.blendFunc(n.ONE,n.ONE);break;case Xc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case jc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}else switch(I){case Ui:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ur:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Xc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case jc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}w=null,v=null,E=null,T=null,R.set(0,0,0),L=0,m=I,y=Ze}return}$=$||te,J=J||re,ge=ge||fe,(te!==d||$!==x)&&(n.blendEquationSeparate(xt[te],xt[$]),d=te,x=$),(re!==w||fe!==v||J!==E||ge!==T)&&(n.blendFuncSeparate(C[re],C[fe],C[J],C[ge]),w=re,v=fe,E=J,T=ge),(Fe.equals(R)===!1||nt!==L)&&(n.blendColor(Fe.r,Fe.g,Fe.b,nt),R.copy(Fe),L=nt),m=I,y=!1}function Ne(I,te){I.side===gn?he(n.CULL_FACE):K(n.CULL_FACE);let re=I.side===Wt;te&&(re=!re),Ce(re),I.blending===Ui&&I.transparent===!1?tt(Kn):tt(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);let fe=I.stencilWrite;o.setTest(fe),fe&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),xe(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?K(n.SAMPLE_ALPHA_TO_COVERAGE):he(n.SAMPLE_ALPHA_TO_COVERAGE)}function Ce(I){M!==I&&(I?n.frontFace(n.CW):n.frontFace(n.CCW),M=I)}function be(I){I!==kh?(K(n.CULL_FACE),I!==P&&(I===Wc?n.cullFace(n.BACK):I===Oh?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):he(n.CULL_FACE),P=I}function at(I){I!==z&&(k&&n.lineWidth(I),z=I)}function xe(I,te,re){I?(K(n.POLYGON_OFFSET_FILL),(V!==te||W!==re)&&(n.polygonOffset(te,re),V=te,W=re)):he(n.POLYGON_OFFSET_FILL)}function ke(I){I?K(n.SCISSOR_TEST):he(n.SCISSOR_TEST)}function Et(I){I===void 0&&(I=n.TEXTURE0+D-1),ie!==I&&(n.activeTexture(I),ie=I)}function pt(I,te,re){re===void 0&&(ie===null?re=n.TEXTURE0+D-1:re=ie);let fe=ne[re];fe===void 0&&(fe={type:void 0,texture:void 0},ne[re]=fe),(fe.type!==I||fe.texture!==te)&&(ie!==re&&(n.activeTexture(re),ie=re),n.bindTexture(I,te||Y[I]),fe.type=I,fe.texture=te)}function A(){let I=ne[ie];I!==void 0&&I.type!==void 0&&(n.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function _(){try{n.compressedTexImage2D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function B(){try{n.compressedTexImage3D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function j(){try{n.texSubImage2D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Z(){try{n.texSubImage3D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function X(){try{n.compressedTexSubImage2D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Me(){try{n.compressedTexSubImage3D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function se(){try{n.texStorage2D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ve(){try{n.texStorage3D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ye(){try{n.texImage2D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ee(){try{n.texImage3D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function le(I){Ye.equals(I)===!1&&(n.scissor(I.x,I.y,I.z,I.w),Ye.copy(I))}function Re(I){Ke.equals(I)===!1&&(n.viewport(I.x,I.y,I.z,I.w),Ke.copy(I))}function _e(I,te){let re=l.get(te);re===void 0&&(re=new WeakMap,l.set(te,re));let fe=re.get(I);fe===void 0&&(fe=n.getUniformBlockIndex(te,I.name),re.set(I,fe))}function oe(I,te){let fe=l.get(te).get(I);c.get(te)!==fe&&(n.uniformBlockBinding(te,fe,I.__bindingPointIndex),c.set(te,fe))}function Ue(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},ie=null,ne={},h={},f=new WeakMap,p=[],g=null,b=!1,m=null,d=null,w=null,v=null,x=null,E=null,T=null,R=new qe(0,0,0),L=0,y=!1,M=null,P=null,z=null,V=null,W=null,Ye.set(0,0,n.canvas.width,n.canvas.height),Ke.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:K,disable:he,bindFramebuffer:we,drawBuffers:de,useProgram:De,setBlending:tt,setMaterial:Ne,setFlipSided:Ce,setCullFace:be,setLineWidth:at,setPolygonOffset:xe,setScissorTest:ke,activeTexture:Et,bindTexture:pt,unbindTexture:A,compressedTexImage2D:_,compressedTexImage3D:B,texImage2D:ye,texImage3D:ee,updateUBOMapping:_e,uniformBlockBinding:oe,texStorage2D:se,texStorage3D:ve,texSubImage2D:j,texSubImage3D:Z,compressedTexSubImage2D:X,compressedTexSubImage3D:Me,scissor:le,viewport:Re,reset:Ue}}function tx(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new We,u=new WeakMap,h,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,_){return p?new OffscreenCanvas(A,_):ws("canvas")}function b(A,_,B){let j=1,Z=pt(A);if((Z.width>B||Z.height>B)&&(j=B/Math.max(Z.width,Z.height)),j<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let X=Math.floor(j*Z.width),Me=Math.floor(j*Z.height);h===void 0&&(h=g(X,Me));let se=_?g(X,Me):h;return se.width=X,se.height=Me,se.getContext("2d").drawImage(A,0,0,X,Me),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+X+"x"+Me+")."),se}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),A;return A}function m(A){return A.generateMipmaps}function d(A){n.generateMipmap(A)}function w(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function v(A,_,B,j,Z=!1){if(A!==null){if(n[A]!==void 0)return n[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let X=_;if(_===n.RED&&(B===n.FLOAT&&(X=n.R32F),B===n.HALF_FLOAT&&(X=n.R16F),B===n.UNSIGNED_BYTE&&(X=n.R8)),_===n.RED_INTEGER&&(B===n.UNSIGNED_BYTE&&(X=n.R8UI),B===n.UNSIGNED_SHORT&&(X=n.R16UI),B===n.UNSIGNED_INT&&(X=n.R32UI),B===n.BYTE&&(X=n.R8I),B===n.SHORT&&(X=n.R16I),B===n.INT&&(X=n.R32I)),_===n.RG&&(B===n.FLOAT&&(X=n.RG32F),B===n.HALF_FLOAT&&(X=n.RG16F),B===n.UNSIGNED_BYTE&&(X=n.RG8)),_===n.RG_INTEGER&&(B===n.UNSIGNED_BYTE&&(X=n.RG8UI),B===n.UNSIGNED_SHORT&&(X=n.RG16UI),B===n.UNSIGNED_INT&&(X=n.RG32UI),B===n.BYTE&&(X=n.RG8I),B===n.SHORT&&(X=n.RG16I),B===n.INT&&(X=n.RG32I)),_===n.RGB_INTEGER&&(B===n.UNSIGNED_BYTE&&(X=n.RGB8UI),B===n.UNSIGNED_SHORT&&(X=n.RGB16UI),B===n.UNSIGNED_INT&&(X=n.RGB32UI),B===n.BYTE&&(X=n.RGB8I),B===n.SHORT&&(X=n.RGB16I),B===n.INT&&(X=n.RGB32I)),_===n.RGBA_INTEGER&&(B===n.UNSIGNED_BYTE&&(X=n.RGBA8UI),B===n.UNSIGNED_SHORT&&(X=n.RGBA16UI),B===n.UNSIGNED_INT&&(X=n.RGBA32UI),B===n.BYTE&&(X=n.RGBA8I),B===n.SHORT&&(X=n.RGBA16I),B===n.INT&&(X=n.RGBA32I)),_===n.RGB&&(B===n.UNSIGNED_INT_5_9_9_9_REV&&(X=n.RGB9_E5),B===n.UNSIGNED_INT_10F_11F_11F_REV&&(X=n.R11F_G11F_B10F)),_===n.RGBA){let Me=Z?Zs:je.getTransfer(j);B===n.FLOAT&&(X=n.RGBA32F),B===n.HALF_FLOAT&&(X=n.RGBA16F),B===n.UNSIGNED_BYTE&&(X=Me===$e?n.SRGB8_ALPHA8:n.RGBA8),B===n.UNSIGNED_SHORT_4_4_4_4&&(X=n.RGBA4),B===n.UNSIGNED_SHORT_5_5_5_1&&(X=n.RGB5_A1)}return(X===n.R16F||X===n.R32F||X===n.RG16F||X===n.RG32F||X===n.RGBA16F||X===n.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function x(A,_){let B;return A?_===null||_===xn||_===Ds?B=n.DEPTH24_STENCIL8:_===Dn?B=n.DEPTH32F_STENCIL8:_===Is&&(B=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===xn||_===Ds?B=n.DEPTH_COMPONENT24:_===Dn?B=n.DEPTH_COMPONENT32F:_===Is&&(B=n.DEPTH_COMPONENT16),B}function E(A,_){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==Nt&&A.minFilter!==Rt?Math.log2(Math.max(_.width,_.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?_.mipmaps.length:1}function T(A){let _=A.target;_.removeEventListener("dispose",T),L(_),_.isVideoTexture&&u.delete(_)}function R(A){let _=A.target;_.removeEventListener("dispose",R),M(_)}function L(A){let _=i.get(A);if(_.__webglInit===void 0)return;let B=A.source,j=f.get(B);if(j){let Z=j[_.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&y(A),Object.keys(j).length===0&&f.delete(B)}i.remove(A)}function y(A){let _=i.get(A);n.deleteTexture(_.__webglTexture);let B=A.source,j=f.get(B);delete j[_.__cacheKey],a.memory.textures--}function M(A){let _=i.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),i.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(_.__webglFramebuffer[j]))for(let Z=0;Z<_.__webglFramebuffer[j].length;Z++)n.deleteFramebuffer(_.__webglFramebuffer[j][Z]);else n.deleteFramebuffer(_.__webglFramebuffer[j]);_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer[j])}else{if(Array.isArray(_.__webglFramebuffer))for(let j=0;j<_.__webglFramebuffer.length;j++)n.deleteFramebuffer(_.__webglFramebuffer[j]);else n.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&n.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let j=0;j<_.__webglColorRenderbuffer.length;j++)_.__webglColorRenderbuffer[j]&&n.deleteRenderbuffer(_.__webglColorRenderbuffer[j]);_.__webglDepthRenderbuffer&&n.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let B=A.textures;for(let j=0,Z=B.length;j<Z;j++){let X=i.get(B[j]);X.__webglTexture&&(n.deleteTexture(X.__webglTexture),a.memory.textures--),i.remove(B[j])}i.remove(A)}let P=0;function z(){P=0}function V(){let A=P;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),P+=1,A}function W(A){let _=[];return _.push(A.wrapS),_.push(A.wrapT),_.push(A.wrapR||0),_.push(A.magFilter),_.push(A.minFilter),_.push(A.anisotropy),_.push(A.internalFormat),_.push(A.format),_.push(A.type),_.push(A.generateMipmaps),_.push(A.premultiplyAlpha),_.push(A.flipY),_.push(A.unpackAlignment),_.push(A.colorSpace),_.join()}function D(A,_){let B=i.get(A);if(A.isVideoTexture&&ke(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&B.__version!==A.version){let j=A.image;if(j===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(j.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(B,A,_);return}}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,B.__webglTexture,n.TEXTURE0+_)}function k(A,_){let B=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){Y(B,A,_);return}t.bindTexture(n.TEXTURE_2D_ARRAY,B.__webglTexture,n.TEXTURE0+_)}function q(A,_){let B=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){Y(B,A,_);return}t.bindTexture(n.TEXTURE_3D,B.__webglTexture,n.TEXTURE0+_)}function F(A,_){let B=i.get(A);if(A.version>0&&B.__version!==A.version){K(B,A,_);return}t.bindTexture(n.TEXTURE_CUBE_MAP,B.__webglTexture,n.TEXTURE0+_)}let ie={[_s]:n.REPEAT,[di]:n.CLAMP_TO_EDGE,[pa]:n.MIRRORED_REPEAT},ne={[Nt]:n.NEAREST,[fu]:n.NEAREST_MIPMAP_NEAREST,[fr]:n.NEAREST_MIPMAP_LINEAR,[Rt]:n.LINEAR,[Ga]:n.LINEAR_MIPMAP_NEAREST,[bn]:n.LINEAR_MIPMAP_LINEAR},pe={[xu]:n.NEVER,[Su]:n.ALWAYS,[vu]:n.LESS,[sl]:n.LEQUAL,[yu]:n.EQUAL,[wu]:n.GEQUAL,[_u]:n.GREATER,[Mu]:n.NOTEQUAL};function Ie(A,_){if(_.type===Dn&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===Rt||_.magFilter===Ga||_.magFilter===fr||_.magFilter===bn||_.minFilter===Rt||_.minFilter===Ga||_.minFilter===fr||_.minFilter===bn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,ie[_.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,ie[_.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,ie[_.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,ne[_.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,ne[_.minFilter]),_.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,pe[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===Nt||_.minFilter!==fr&&_.minFilter!==bn||_.type===Dn&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||i.get(_).__currentAnisotropy){let B=e.get("EXT_texture_filter_anisotropic");n.texParameterf(A,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,s.getMaxAnisotropy())),i.get(_).__currentAnisotropy=_.anisotropy}}}function Ye(A,_){let B=!1;A.__webglInit===void 0&&(A.__webglInit=!0,_.addEventListener("dispose",T));let j=_.source,Z=f.get(j);Z===void 0&&(Z={},f.set(j,Z));let X=W(_);if(X!==A.__cacheKey){Z[X]===void 0&&(Z[X]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,B=!0),Z[X].usedTimes++;let Me=Z[A.__cacheKey];Me!==void 0&&(Z[A.__cacheKey].usedTimes--,Me.usedTimes===0&&y(_)),A.__cacheKey=X,A.__webglTexture=Z[X].texture}return B}function Ke(A,_,B){return Math.floor(Math.floor(A/B)/_)}function ze(A,_,B,j){let X=A.updateRanges;if(X.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,_.width,_.height,B,j,_.data);else{X.sort((ee,le)=>ee.start-le.start);let Me=0;for(let ee=1;ee<X.length;ee++){let le=X[Me],Re=X[ee],_e=le.start+le.count,oe=Ke(Re.start,_.width,4),Ue=Ke(le.start,_.width,4);Re.start<=_e+1&&oe===Ue&&Ke(Re.start+Re.count-1,_.width,4)===oe?le.count=Math.max(le.count,Re.start+Re.count-le.start):(++Me,X[Me]=Re)}X.length=Me+1;let se=n.getParameter(n.UNPACK_ROW_LENGTH),ve=n.getParameter(n.UNPACK_SKIP_PIXELS),ye=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,_.width);for(let ee=0,le=X.length;ee<le;ee++){let Re=X[ee],_e=Math.floor(Re.start/4),oe=Math.ceil(Re.count/4),Ue=_e%_.width,I=Math.floor(_e/_.width),te=oe,re=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Ue),n.pixelStorei(n.UNPACK_SKIP_ROWS,I),t.texSubImage2D(n.TEXTURE_2D,0,Ue,I,te,re,B,j,_.data)}A.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,se),n.pixelStorei(n.UNPACK_SKIP_PIXELS,ve),n.pixelStorei(n.UNPACK_SKIP_ROWS,ye)}}function Y(A,_,B){let j=n.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(j=n.TEXTURE_2D_ARRAY),_.isData3DTexture&&(j=n.TEXTURE_3D);let Z=Ye(A,_),X=_.source;t.bindTexture(j,A.__webglTexture,n.TEXTURE0+B);let Me=i.get(X);if(X.version!==Me.__version||Z===!0){t.activeTexture(n.TEXTURE0+B);let se=je.getPrimaries(je.workingColorSpace),ve=_.colorSpace===$n?null:je.getPrimaries(_.colorSpace),ye=_.colorSpace===$n||se===ve?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ye);let ee=b(_.image,!1,s.maxTextureSize);ee=Et(_,ee);let le=r.convert(_.format,_.colorSpace),Re=r.convert(_.type),_e=v(_.internalFormat,le,Re,_.colorSpace,_.isVideoTexture);Ie(j,_);let oe,Ue=_.mipmaps,I=_.isVideoTexture!==!0,te=Me.__version===void 0||Z===!0,re=X.dataReady,fe=E(_,ee);if(_.isDepthTexture)_e=x(_.format===Ls,_.type),te&&(I?t.texStorage2D(n.TEXTURE_2D,1,_e,ee.width,ee.height):t.texImage2D(n.TEXTURE_2D,0,_e,ee.width,ee.height,0,le,Re,null));else if(_.isDataTexture)if(Ue.length>0){I&&te&&t.texStorage2D(n.TEXTURE_2D,fe,_e,Ue[0].width,Ue[0].height);for(let $=0,J=Ue.length;$<J;$++)oe=Ue[$],I?re&&t.texSubImage2D(n.TEXTURE_2D,$,0,0,oe.width,oe.height,le,Re,oe.data):t.texImage2D(n.TEXTURE_2D,$,_e,oe.width,oe.height,0,le,Re,oe.data);_.generateMipmaps=!1}else I?(te&&t.texStorage2D(n.TEXTURE_2D,fe,_e,ee.width,ee.height),re&&ze(_,ee,le,Re)):t.texImage2D(n.TEXTURE_2D,0,_e,ee.width,ee.height,0,le,Re,ee.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){I&&te&&t.texStorage3D(n.TEXTURE_2D_ARRAY,fe,_e,Ue[0].width,Ue[0].height,ee.depth);for(let $=0,J=Ue.length;$<J;$++)if(oe=Ue[$],_.format!==Ct)if(le!==null)if(I){if(re)if(_.layerUpdates.size>0){let ge=hl(oe.width,oe.height,_.format,_.type);for(let Fe of _.layerUpdates){let nt=oe.data.subarray(Fe*ge/oe.data.BYTES_PER_ELEMENT,(Fe+1)*ge/oe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,$,0,0,Fe,oe.width,oe.height,1,le,nt)}_.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,$,0,0,0,oe.width,oe.height,ee.depth,le,oe.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,$,_e,oe.width,oe.height,ee.depth,0,oe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else I?re&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,$,0,0,0,oe.width,oe.height,ee.depth,le,Re,oe.data):t.texImage3D(n.TEXTURE_2D_ARRAY,$,_e,oe.width,oe.height,ee.depth,0,le,Re,oe.data)}else{I&&te&&t.texStorage2D(n.TEXTURE_2D,fe,_e,Ue[0].width,Ue[0].height);for(let $=0,J=Ue.length;$<J;$++)oe=Ue[$],_.format!==Ct?le!==null?I?re&&t.compressedTexSubImage2D(n.TEXTURE_2D,$,0,0,oe.width,oe.height,le,oe.data):t.compressedTexImage2D(n.TEXTURE_2D,$,_e,oe.width,oe.height,0,oe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):I?re&&t.texSubImage2D(n.TEXTURE_2D,$,0,0,oe.width,oe.height,le,Re,oe.data):t.texImage2D(n.TEXTURE_2D,$,_e,oe.width,oe.height,0,le,Re,oe.data)}else if(_.isDataArrayTexture)if(I){if(te&&t.texStorage3D(n.TEXTURE_2D_ARRAY,fe,_e,ee.width,ee.height,ee.depth),re)if(_.layerUpdates.size>0){let $=hl(ee.width,ee.height,_.format,_.type);for(let J of _.layerUpdates){let ge=ee.data.subarray(J*$/ee.data.BYTES_PER_ELEMENT,(J+1)*$/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,J,ee.width,ee.height,1,le,Re,ge)}_.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,le,Re,ee.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,_e,ee.width,ee.height,ee.depth,0,le,Re,ee.data);else if(_.isData3DTexture)I?(te&&t.texStorage3D(n.TEXTURE_3D,fe,_e,ee.width,ee.height,ee.depth),re&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,le,Re,ee.data)):t.texImage3D(n.TEXTURE_3D,0,_e,ee.width,ee.height,ee.depth,0,le,Re,ee.data);else if(_.isFramebufferTexture){if(te)if(I)t.texStorage2D(n.TEXTURE_2D,fe,_e,ee.width,ee.height);else{let $=ee.width,J=ee.height;for(let ge=0;ge<fe;ge++)t.texImage2D(n.TEXTURE_2D,ge,_e,$,J,0,le,Re,null),$>>=1,J>>=1}}else if(Ue.length>0){if(I&&te){let $=pt(Ue[0]);t.texStorage2D(n.TEXTURE_2D,fe,_e,$.width,$.height)}for(let $=0,J=Ue.length;$<J;$++)oe=Ue[$],I?re&&t.texSubImage2D(n.TEXTURE_2D,$,0,0,le,Re,oe):t.texImage2D(n.TEXTURE_2D,$,_e,le,Re,oe);_.generateMipmaps=!1}else if(I){if(te){let $=pt(ee);t.texStorage2D(n.TEXTURE_2D,fe,_e,$.width,$.height)}re&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,le,Re,ee)}else t.texImage2D(n.TEXTURE_2D,0,_e,le,Re,ee);m(_)&&d(j),Me.__version=X.version,_.onUpdate&&_.onUpdate(_)}A.__version=_.version}function K(A,_,B){if(_.image.length!==6)return;let j=Ye(A,_),Z=_.source;t.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+B);let X=i.get(Z);if(Z.version!==X.__version||j===!0){t.activeTexture(n.TEXTURE0+B);let Me=je.getPrimaries(je.workingColorSpace),se=_.colorSpace===$n?null:je.getPrimaries(_.colorSpace),ve=_.colorSpace===$n||Me===se?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ve);let ye=_.isCompressedTexture||_.image[0].isCompressedTexture,ee=_.image[0]&&_.image[0].isDataTexture,le=[];for(let J=0;J<6;J++)!ye&&!ee?le[J]=b(_.image[J],!0,s.maxCubemapSize):le[J]=ee?_.image[J].image:_.image[J],le[J]=Et(_,le[J]);let Re=le[0],_e=r.convert(_.format,_.colorSpace),oe=r.convert(_.type),Ue=v(_.internalFormat,_e,oe,_.colorSpace),I=_.isVideoTexture!==!0,te=X.__version===void 0||j===!0,re=Z.dataReady,fe=E(_,Re);Ie(n.TEXTURE_CUBE_MAP,_);let $;if(ye){I&&te&&t.texStorage2D(n.TEXTURE_CUBE_MAP,fe,Ue,Re.width,Re.height);for(let J=0;J<6;J++){$=le[J].mipmaps;for(let ge=0;ge<$.length;ge++){let Fe=$[ge];_.format!==Ct?_e!==null?I?re&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ge,0,0,Fe.width,Fe.height,_e,Fe.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ge,Ue,Fe.width,Fe.height,0,Fe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):I?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ge,0,0,Fe.width,Fe.height,_e,oe,Fe.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ge,Ue,Fe.width,Fe.height,0,_e,oe,Fe.data)}}}else{if($=_.mipmaps,I&&te){$.length>0&&fe++;let J=pt(le[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,fe,Ue,J.width,J.height)}for(let J=0;J<6;J++)if(ee){I?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,le[J].width,le[J].height,_e,oe,le[J].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Ue,le[J].width,le[J].height,0,_e,oe,le[J].data);for(let ge=0;ge<$.length;ge++){let nt=$[ge].image[J].image;I?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ge+1,0,0,nt.width,nt.height,_e,oe,nt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ge+1,Ue,nt.width,nt.height,0,_e,oe,nt.data)}}else{I?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,_e,oe,le[J]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Ue,_e,oe,le[J]);for(let ge=0;ge<$.length;ge++){let Fe=$[ge];I?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ge+1,0,0,_e,oe,Fe.image[J]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ge+1,Ue,_e,oe,Fe.image[J])}}}m(_)&&d(n.TEXTURE_CUBE_MAP),X.__version=Z.version,_.onUpdate&&_.onUpdate(_)}A.__version=_.version}function he(A,_,B,j,Z,X){let Me=r.convert(B.format,B.colorSpace),se=r.convert(B.type),ve=v(B.internalFormat,Me,se,B.colorSpace),ye=i.get(_),ee=i.get(B);if(ee.__renderTarget=_,!ye.__hasExternalTextures){let le=Math.max(1,_.width>>X),Re=Math.max(1,_.height>>X);Z===n.TEXTURE_3D||Z===n.TEXTURE_2D_ARRAY?t.texImage3D(Z,X,ve,le,Re,_.depth,0,Me,se,null):t.texImage2D(Z,X,ve,le,Re,0,Me,se,null)}t.bindFramebuffer(n.FRAMEBUFFER,A),xe(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,j,Z,ee.__webglTexture,0,at(_)):(Z===n.TEXTURE_2D||Z>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,j,Z,ee.__webglTexture,X),t.bindFramebuffer(n.FRAMEBUFFER,null)}function we(A,_,B){if(n.bindRenderbuffer(n.RENDERBUFFER,A),_.depthBuffer){let j=_.depthTexture,Z=j&&j.isDepthTexture?j.type:null,X=x(_.stencilBuffer,Z),Me=_.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,se=at(_);xe(_)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,se,X,_.width,_.height):B?n.renderbufferStorageMultisample(n.RENDERBUFFER,se,X,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,X,_.width,_.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Me,n.RENDERBUFFER,A)}else{let j=_.textures;for(let Z=0;Z<j.length;Z++){let X=j[Z],Me=r.convert(X.format,X.colorSpace),se=r.convert(X.type),ve=v(X.internalFormat,Me,se,X.colorSpace),ye=at(_);B&&xe(_)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,ye,ve,_.width,_.height):xe(_)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ye,ve,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,ve,_.width,_.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function de(A,_){if(_&&_.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,A),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let j=i.get(_.depthTexture);j.__renderTarget=_,(!j.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),D(_.depthTexture,0);let Z=j.__webglTexture,X=at(_);if(_.depthTexture.format===Ms)xe(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Z,0,X):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Z,0);else if(_.depthTexture.format===Ls)xe(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Z,0,X):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function De(A){let _=i.get(A),B=A.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==A.depthTexture){let j=A.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),j){let Z=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,j.removeEventListener("dispose",Z)};j.addEventListener("dispose",Z),_.__depthDisposeCallback=Z}_.__boundDepthTexture=j}if(A.depthTexture&&!_.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");let j=A.texture.mipmaps;j&&j.length>0?de(_.__webglFramebuffer[0],A):de(_.__webglFramebuffer,A)}else if(B){_.__webglDepthbuffer=[];for(let j=0;j<6;j++)if(t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[j]),_.__webglDepthbuffer[j]===void 0)_.__webglDepthbuffer[j]=n.createRenderbuffer(),we(_.__webglDepthbuffer[j],A,!1);else{let Z=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,X=_.__webglDepthbuffer[j];n.bindRenderbuffer(n.RENDERBUFFER,X),n.framebufferRenderbuffer(n.FRAMEBUFFER,Z,n.RENDERBUFFER,X)}}else{let j=A.texture.mipmaps;if(j&&j.length>0?t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=n.createRenderbuffer(),we(_.__webglDepthbuffer,A,!1);else{let Z=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,X=_.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,X),n.framebufferRenderbuffer(n.FRAMEBUFFER,Z,n.RENDERBUFFER,X)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function xt(A,_,B){let j=i.get(A);_!==void 0&&he(j.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),B!==void 0&&De(A)}function C(A){let _=A.texture,B=i.get(A),j=i.get(_);A.addEventListener("dispose",R);let Z=A.textures,X=A.isWebGLCubeRenderTarget===!0,Me=Z.length>1;if(Me||(j.__webglTexture===void 0&&(j.__webglTexture=n.createTexture()),j.__version=_.version,a.memory.textures++),X){B.__webglFramebuffer=[];for(let se=0;se<6;se++)if(_.mipmaps&&_.mipmaps.length>0){B.__webglFramebuffer[se]=[];for(let ve=0;ve<_.mipmaps.length;ve++)B.__webglFramebuffer[se][ve]=n.createFramebuffer()}else B.__webglFramebuffer[se]=n.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){B.__webglFramebuffer=[];for(let se=0;se<_.mipmaps.length;se++)B.__webglFramebuffer[se]=n.createFramebuffer()}else B.__webglFramebuffer=n.createFramebuffer();if(Me)for(let se=0,ve=Z.length;se<ve;se++){let ye=i.get(Z[se]);ye.__webglTexture===void 0&&(ye.__webglTexture=n.createTexture(),a.memory.textures++)}if(A.samples>0&&xe(A)===!1){B.__webglMultisampledFramebuffer=n.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let se=0;se<Z.length;se++){let ve=Z[se];B.__webglColorRenderbuffer[se]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,B.__webglColorRenderbuffer[se]);let ye=r.convert(ve.format,ve.colorSpace),ee=r.convert(ve.type),le=v(ve.internalFormat,ye,ee,ve.colorSpace,A.isXRRenderTarget===!0),Re=at(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,Re,le,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+se,n.RENDERBUFFER,B.__webglColorRenderbuffer[se])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(B.__webglDepthRenderbuffer=n.createRenderbuffer(),we(B.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(X){t.bindTexture(n.TEXTURE_CUBE_MAP,j.__webglTexture),Ie(n.TEXTURE_CUBE_MAP,_);for(let se=0;se<6;se++)if(_.mipmaps&&_.mipmaps.length>0)for(let ve=0;ve<_.mipmaps.length;ve++)he(B.__webglFramebuffer[se][ve],A,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+se,ve);else he(B.__webglFramebuffer[se],A,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0);m(_)&&d(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Me){for(let se=0,ve=Z.length;se<ve;se++){let ye=Z[se],ee=i.get(ye),le=n.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(le=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(le,ee.__webglTexture),Ie(le,ye),he(B.__webglFramebuffer,A,ye,n.COLOR_ATTACHMENT0+se,le,0),m(ye)&&d(le)}t.unbindTexture()}else{let se=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(se=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(se,j.__webglTexture),Ie(se,_),_.mipmaps&&_.mipmaps.length>0)for(let ve=0;ve<_.mipmaps.length;ve++)he(B.__webglFramebuffer[ve],A,_,n.COLOR_ATTACHMENT0,se,ve);else he(B.__webglFramebuffer,A,_,n.COLOR_ATTACHMENT0,se,0);m(_)&&d(se),t.unbindTexture()}A.depthBuffer&&De(A)}function tt(A){let _=A.textures;for(let B=0,j=_.length;B<j;B++){let Z=_[B];if(m(Z)){let X=w(A),Me=i.get(Z).__webglTexture;t.bindTexture(X,Me),d(X),t.unbindTexture()}}}let Ne=[],Ce=[];function be(A){if(A.samples>0){if(xe(A)===!1){let _=A.textures,B=A.width,j=A.height,Z=n.COLOR_BUFFER_BIT,X=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Me=i.get(A),se=_.length>1;if(se)for(let ye=0;ye<_.length;ye++)t.bindFramebuffer(n.FRAMEBUFFER,Me.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ye,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Me.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ye,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Me.__webglMultisampledFramebuffer);let ve=A.texture.mipmaps;ve&&ve.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Me.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Me.__webglFramebuffer);for(let ye=0;ye<_.length;ye++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Z|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Z|=n.STENCIL_BUFFER_BIT)),se){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Me.__webglColorRenderbuffer[ye]);let ee=i.get(_[ye]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ee,0)}n.blitFramebuffer(0,0,B,j,0,0,B,j,Z,n.NEAREST),c===!0&&(Ne.length=0,Ce.length=0,Ne.push(n.COLOR_ATTACHMENT0+ye),A.depthBuffer&&A.resolveDepthBuffer===!1&&(Ne.push(X),Ce.push(X),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Ce)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Ne))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),se)for(let ye=0;ye<_.length;ye++){t.bindFramebuffer(n.FRAMEBUFFER,Me.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ye,n.RENDERBUFFER,Me.__webglColorRenderbuffer[ye]);let ee=i.get(_[ye]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Me.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ye,n.TEXTURE_2D,ee,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Me.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&c){let _=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[_])}}}function at(A){return Math.min(s.maxSamples,A.samples)}function xe(A){let _=i.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function ke(A){let _=a.render.frame;u.get(A)!==_&&(u.set(A,_),A.update())}function Et(A,_){let B=A.colorSpace,j=A.format,Z=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||B!==Oi&&B!==$n&&(je.getTransfer(B)===$e?(j!==Ct||Z!==Ot)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),_}function pt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(l.width=A.naturalWidth||A.width,l.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(l.width=A.displayWidth,l.height=A.displayHeight):(l.width=A.width,l.height=A.height),l}this.allocateTextureUnit=V,this.resetTextureUnits=z,this.setTexture2D=D,this.setTexture2DArray=k,this.setTexture3D=q,this.setTextureCube=F,this.rebindTextures=xt,this.setupRenderTarget=C,this.updateRenderTargetMipmap=tt,this.updateMultisampleRenderTarget=be,this.setupDepthRenderbuffer=De,this.setupFrameBufferTexture=he,this.useMultisampledRTT=xe}function nx(n,e){function t(i,s=$n){let r,a=je.getTransfer(s);if(i===Ot)return n.UNSIGNED_BYTE;if(i===qa)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Xa)return n.UNSIGNED_SHORT_5_5_5_1;if(i===$c)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Qc)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Kc)return n.BYTE;if(i===Zc)return n.SHORT;if(i===Is)return n.UNSIGNED_SHORT;if(i===Wa)return n.INT;if(i===xn)return n.UNSIGNED_INT;if(i===Dn)return n.FLOAT;if(i===Ln)return n.HALF_FLOAT;if(i===el)return n.ALPHA;if(i===tl)return n.RGB;if(i===Ct)return n.RGBA;if(i===Ms)return n.DEPTH_COMPONENT;if(i===Ls)return n.DEPTH_STENCIL;if(i===nl)return n.RED;if(i===ja)return n.RED_INTEGER;if(i===il)return n.RG;if(i===Ya)return n.RG_INTEGER;if(i===Ja)return n.RGBA_INTEGER;if(i===pr||i===mr||i===gr||i===br)if(a===$e)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===pr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===mr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===pr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===mr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===gr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===br)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ka||i===Za||i===$a||i===Qa)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ka)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Za)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===$a)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Qa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===eo||i===to||i===no)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===eo||i===to)return a===$e?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===no)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===io||i===so||i===ro||i===ao||i===oo||i===co||i===lo||i===ho||i===uo||i===fo||i===po||i===mo||i===go||i===bo)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===io)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===so)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ro)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ao)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===oo)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===co)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===lo)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===ho)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===uo)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===fo)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===po)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===mo)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===go)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===bo)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===xo||i===vo||i===yo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===xo)return a===$e?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===vo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===yo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===_o||i===Mo||i===wo||i===So)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===_o)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Mo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===wo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===So)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ds?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var ix=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sx=`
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

}`,wl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new cr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new It({vertexShader:ix,fragmentShader:sx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new kt(new Hi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Sl=class extends Yn{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,u=null,h=null,f=null,p=null,g=null,b=typeof XRWebGLBinding<"u",m=new wl,d={},w=t.getContextAttributes(),v=null,x=null,E=[],T=[],R=new We,L=null,y=new Tt;y.viewport=new He;let M=new Tt;M.viewport=new He;let P=[y,M],z=new La,V=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let K=E[Y];return K===void 0&&(K=new Ts,E[Y]=K),K.getTargetRaySpace()},this.getControllerGrip=function(Y){let K=E[Y];return K===void 0&&(K=new Ts,E[Y]=K),K.getGripSpace()},this.getHand=function(Y){let K=E[Y];return K===void 0&&(K=new Ts,E[Y]=K),K.getHandSpace()};function D(Y){let K=T.indexOf(Y.inputSource);if(K===-1)return;let he=E[K];he!==void 0&&(he.update(Y.inputSource,Y.frame,l||a),he.dispatchEvent({type:Y.type,data:Y.inputSource}))}function k(){s.removeEventListener("select",D),s.removeEventListener("selectstart",D),s.removeEventListener("selectend",D),s.removeEventListener("squeeze",D),s.removeEventListener("squeezestart",D),s.removeEventListener("squeezeend",D),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",q);for(let Y=0;Y<E.length;Y++){let K=T[Y];K!==null&&(T[Y]=null,E[Y].disconnect(K))}V=null,W=null,m.reset();for(let Y in d)delete d[Y];e.setRenderTarget(v),p=null,f=null,h=null,s=null,x=null,ze.stop(),i.isPresenting=!1,e.setPixelRatio(L),e.setSize(R.width,R.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return h===null&&b&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(v=e.getRenderTarget(),s.addEventListener("select",D),s.addEventListener("selectstart",D),s.addEventListener("selectend",D),s.addEventListener("squeeze",D),s.addEventListener("squeezestart",D),s.addEventListener("squeezeend",D),s.addEventListener("end",k),s.addEventListener("inputsourceschange",q),w.xrCompatible!==!0&&await t.makeXRCompatible(),L=e.getPixelRatio(),e.getSize(R),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let he=null,we=null,de=null;w.depth&&(de=w.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,he=w.stencil?Ls:Ms,we=w.stencil?Ds:xn);let De={colorFormat:t.RGBA8,depthFormat:de,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(De),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),x=new Pt(f.textureWidth,f.textureHeight,{format:Ct,type:Ot,depthTexture:new Jn(f.textureWidth,f.textureHeight,we,void 0,void 0,void 0,void 0,void 0,void 0,he),stencilBuffer:w.stencil,colorSpace:e.outputColorSpace,samples:w.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let he={antialias:w.antialias,alpha:!0,depth:w.depth,stencil:w.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,he),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),x=new Pt(p.framebufferWidth,p.framebufferHeight,{format:Ct,type:Ot,colorSpace:e.outputColorSpace,stencilBuffer:w.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),ze.setContext(s),ze.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function q(Y){for(let K=0;K<Y.removed.length;K++){let he=Y.removed[K],we=T.indexOf(he);we>=0&&(T[we]=null,E[we].disconnect(he))}for(let K=0;K<Y.added.length;K++){let he=Y.added[K],we=T.indexOf(he);if(we===-1){for(let De=0;De<E.length;De++)if(De>=T.length){T.push(he),we=De;break}else if(T[De]===null){T[De]=he,we=De;break}if(we===-1)break}let de=E[we];de&&de.connect(he)}}let F=new O,ie=new O;function ne(Y,K,he){F.setFromMatrixPosition(K.matrixWorld),ie.setFromMatrixPosition(he.matrixWorld);let we=F.distanceTo(ie),de=K.projectionMatrix.elements,De=he.projectionMatrix.elements,xt=de[14]/(de[10]-1),C=de[14]/(de[10]+1),tt=(de[9]+1)/de[5],Ne=(de[9]-1)/de[5],Ce=(de[8]-1)/de[0],be=(De[8]+1)/De[0],at=xt*Ce,xe=xt*be,ke=we/(-Ce+be),Et=ke*-Ce;if(K.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(Et),Y.translateZ(ke),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),de[10]===-1)Y.projectionMatrix.copy(K.projectionMatrix),Y.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{let pt=xt+ke,A=C+ke,_=at-Et,B=xe+(we-Et),j=tt*C/A*pt,Z=Ne*C/A*pt;Y.projectionMatrix.makePerspective(_,B,j,Z,pt,A),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function pe(Y,K){K===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(K.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let K=Y.near,he=Y.far;m.texture!==null&&(m.depthNear>0&&(K=m.depthNear),m.depthFar>0&&(he=m.depthFar)),z.near=M.near=y.near=K,z.far=M.far=y.far=he,(V!==z.near||W!==z.far)&&(s.updateRenderState({depthNear:z.near,depthFar:z.far}),V=z.near,W=z.far),z.layers.mask=Y.layers.mask|6,y.layers.mask=z.layers.mask&3,M.layers.mask=z.layers.mask&5;let we=Y.parent,de=z.cameras;pe(z,we);for(let De=0;De<de.length;De++)pe(de[De],we);de.length===2?ne(z,y,M):z.projectionMatrix.copy(y.projectionMatrix),Ie(Y,z,we)};function Ie(Y,K,he){he===null?Y.matrix.copy(K.matrixWorld):(Y.matrix.copy(he.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(K.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(K.projectionMatrix),Y.projectionMatrixInverse.copy(K.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=ga*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return z},this.getFoveation=function(){if(!(f===null&&p===null))return c},this.setFoveation=function(Y){c=Y,f!==null&&(f.fixedFoveation=Y),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Y)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(z)},this.getCameraTexture=function(Y){return d[Y]};let Ye=null;function Ke(Y,K){if(u=K.getViewerPose(l||a),g=K,u!==null){let he=u.views;p!==null&&(e.setRenderTargetFramebuffer(x,p.framebuffer),e.setRenderTarget(x));let we=!1;he.length!==z.cameras.length&&(z.cameras.length=0,we=!0);for(let C=0;C<he.length;C++){let tt=he[C],Ne=null;if(p!==null)Ne=p.getViewport(tt);else{let be=h.getViewSubImage(f,tt);Ne=be.viewport,C===0&&(e.setRenderTargetTextures(x,be.colorTexture,be.depthStencilTexture),e.setRenderTarget(x))}let Ce=P[C];Ce===void 0&&(Ce=new Tt,Ce.layers.enable(C),Ce.viewport=new He,P[C]=Ce),Ce.matrix.fromArray(tt.transform.matrix),Ce.matrix.decompose(Ce.position,Ce.quaternion,Ce.scale),Ce.projectionMatrix.fromArray(tt.projectionMatrix),Ce.projectionMatrixInverse.copy(Ce.projectionMatrix).invert(),Ce.viewport.set(Ne.x,Ne.y,Ne.width,Ne.height),C===0&&(z.matrix.copy(Ce.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale)),we===!0&&z.cameras.push(Ce)}let de=s.enabledFeatures;if(de&&de.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){h=i.getBinding();let C=h.getDepthInformation(he[0]);C&&C.isValid&&C.texture&&m.init(C,s.renderState)}if(de&&de.includes("camera-access")&&b){e.state.unbindTexture(),h=i.getBinding();for(let C=0;C<he.length;C++){let tt=he[C].camera;if(tt){let Ne=d[tt];Ne||(Ne=new cr,d[tt]=Ne);let Ce=h.getCameraImage(tt);Ne.sourceTexture=Ce}}}}for(let he=0;he<E.length;he++){let we=T[he],de=E[he];we!==null&&de!==void 0&&de.update(we,K,l||a)}Ye&&Ye(Y,K),K.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:K}),g=null}let ze=new Qu;ze.setAnimationLoop(Ke),this.setAnimationLoop=function(Y){Ye=Y},this.dispose=function(){}}},Yi=new Pn,rx=new it;function ax(n,e){function t(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function i(m,d){d.color.getRGB(m.fogColor.value,ol(n)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function s(m,d,w,v,x){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(m,d):d.isMeshToonMaterial?(r(m,d),h(m,d)):d.isMeshPhongMaterial?(r(m,d),u(m,d)):d.isMeshStandardMaterial?(r(m,d),f(m,d),d.isMeshPhysicalMaterial&&p(m,d,x)):d.isMeshMatcapMaterial?(r(m,d),g(m,d)):d.isMeshDepthMaterial?r(m,d):d.isMeshDistanceMaterial?(r(m,d),b(m,d)):d.isMeshNormalMaterial?r(m,d):d.isLineBasicMaterial?(a(m,d),d.isLineDashedMaterial&&o(m,d)):d.isPointsMaterial?c(m,d,w,v):d.isSpriteMaterial?l(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,t(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===Wt&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,t(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===Wt&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,t(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,t(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);let w=e.get(d),v=w.envMap,x=w.envMapRotation;v&&(m.envMap.value=v,Yi.copy(x),Yi.x*=-1,Yi.y*=-1,Yi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Yi.y*=-1,Yi.z*=-1),m.envMapRotation.value.setFromMatrix4(rx.makeRotationFromEuler(Yi)),m.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap&&(m.lightMap.value=d.lightMap,m.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,m.lightMapTransform)),d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,m.aoMapTransform))}function a(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform))}function o(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function c(m,d,w,v){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*w,m.scale.value=v*.5,d.map&&(m.map.value=d.map,t(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function l(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function u(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function h(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function f(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,m.roughnessMapTransform)),d.envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function p(m,d,w){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Wt&&m.clearcoatNormalScale.value.negate())),d.dispersion>0&&(m.dispersion.value=d.dispersion),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=w.texture,m.transmissionSamplerSize.value.set(w.width,w.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,d){d.matcap&&(m.matcap.value=d.matcap)}function b(m,d){let w=e.get(d).light;m.referencePosition.value.setFromMatrixPosition(w.matrixWorld),m.nearDistance.value=w.shadow.camera.near,m.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function ox(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(w,v){let x=v.program;i.uniformBlockBinding(w,x)}function l(w,v){let x=s[w.id];x===void 0&&(g(w),x=u(w),s[w.id]=x,w.addEventListener("dispose",m));let E=v.program;i.updateUBOMapping(w,E);let T=e.render.frame;r[w.id]!==T&&(f(w),r[w.id]=T)}function u(w){let v=h();w.__bindingPointIndex=v;let x=n.createBuffer(),E=w.__size,T=w.usage;return n.bindBuffer(n.UNIFORM_BUFFER,x),n.bufferData(n.UNIFORM_BUFFER,E,T),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,v,x),x}function h(){for(let w=0;w<o;w++)if(a.indexOf(w)===-1)return a.push(w),w;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(w){let v=s[w.id],x=w.uniforms,E=w.__cache;n.bindBuffer(n.UNIFORM_BUFFER,v);for(let T=0,R=x.length;T<R;T++){let L=Array.isArray(x[T])?x[T]:[x[T]];for(let y=0,M=L.length;y<M;y++){let P=L[y];if(p(P,T,y,E)===!0){let z=P.__offset,V=Array.isArray(P.value)?P.value:[P.value],W=0;for(let D=0;D<V.length;D++){let k=V[D],q=b(k);typeof k=="number"||typeof k=="boolean"?(P.__data[0]=k,n.bufferSubData(n.UNIFORM_BUFFER,z+W,P.__data)):k.isMatrix3?(P.__data[0]=k.elements[0],P.__data[1]=k.elements[1],P.__data[2]=k.elements[2],P.__data[3]=0,P.__data[4]=k.elements[3],P.__data[5]=k.elements[4],P.__data[6]=k.elements[5],P.__data[7]=0,P.__data[8]=k.elements[6],P.__data[9]=k.elements[7],P.__data[10]=k.elements[8],P.__data[11]=0):(k.toArray(P.__data,W),W+=q.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,z,P.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(w,v,x,E){let T=w.value,R=v+"_"+x;if(E[R]===void 0)return typeof T=="number"||typeof T=="boolean"?E[R]=T:E[R]=T.clone(),!0;{let L=E[R];if(typeof T=="number"||typeof T=="boolean"){if(L!==T)return E[R]=T,!0}else if(L.equals(T)===!1)return L.copy(T),!0}return!1}function g(w){let v=w.uniforms,x=0,E=16;for(let R=0,L=v.length;R<L;R++){let y=Array.isArray(v[R])?v[R]:[v[R]];for(let M=0,P=y.length;M<P;M++){let z=y[M],V=Array.isArray(z.value)?z.value:[z.value];for(let W=0,D=V.length;W<D;W++){let k=V[W],q=b(k),F=x%E,ie=F%q.boundary,ne=F+ie;x+=ie,ne!==0&&E-ne<q.storage&&(x+=E-ne),z.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=x,x+=q.storage}}}let T=x%E;return T>0&&(x+=E-T),w.__size=x,w.__cache={},this}function b(w){let v={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(v.boundary=4,v.storage=4):w.isVector2?(v.boundary=8,v.storage=8):w.isVector3||w.isColor?(v.boundary=16,v.storage=12):w.isVector4?(v.boundary=16,v.storage=16):w.isMatrix3?(v.boundary=48,v.storage=48):w.isMatrix4?(v.boundary=64,v.storage=64):w.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",w),v}function m(w){let v=w.target;v.removeEventListener("dispose",m);let x=a.indexOf(v.__bindingPointIndex);a.splice(x,1),n.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function d(){for(let w in s)n.deleteBuffer(s[w]);a=[],s={},r={}}return{bind:c,update:l,dispose:d}}var Co=class{constructor(e={}){let{canvas:t=Eu(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;let g=new Uint32Array(4),b=new Int32Array(4),m=null,d=null,w=[],v=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Zn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let x=this,E=!1;this._outputColorSpace=rn;let T=0,R=0,L=null,y=-1,M=null,P=new He,z=new He,V=null,W=new qe(0),D=0,k=t.width,q=t.height,F=1,ie=null,ne=null,pe=new He(0,0,k,q),Ie=new He(0,0,k,q),Ye=!1,Ke=new ar,ze=!1,Y=!1,K=new it,he=new O,we=new He,de={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},De=!1;function xt(){return L===null?F:1}let C=i;function tt(S,N){return t.getContext(S,N)}try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",re,!1),t.addEventListener("webglcontextrestored",fe,!1),t.addEventListener("webglcontextcreationerror",$,!1),C===null){let N="webgl2";if(C=tt(N,S),C===null)throw tt(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Ne,Ce,be,at,xe,ke,Et,pt,A,_,B,j,Z,X,Me,se,ve,ye,ee,le,Re,_e,oe,Ue;function I(){Ne=new E0(C),Ne.init(),_e=new nx(C,Ne),Ce=new x0(C,Ne,e,_e),be=new ex(C,Ne),Ce.reversedDepthBuffer&&f&&be.buffers.depth.setReversed(!0),at=new R0(C),xe=new Vb,ke=new tx(C,Ne,be,xe,Ce,_e,at),Et=new y0(x),pt=new S0(x),A=new Fp(C),oe=new g0(C,A),_=new A0(C,A,at,oe),B=new P0(C,_,A,at),ee=new C0(C,Ce,ke),se=new v0(xe),j=new zb(x,Et,pt,Ne,Ce,oe,se),Z=new ax(x,xe),X=new Gb,Me=new Jb(Ne),ye=new m0(x,Et,pt,be,B,p,c),ve=new $b(x,B,Ce),Ue=new ox(C,at,Ce,be),le=new b0(C,Ne,at),Re=new T0(C,Ne,at),at.programs=j.programs,x.capabilities=Ce,x.extensions=Ne,x.properties=xe,x.renderLists=X,x.shadowMap=ve,x.state=be,x.info=at}I();let te=new Sl(x,C);this.xr=te,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){let S=Ne.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Ne.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return F},this.setPixelRatio=function(S){S!==void 0&&(F=S,this.setSize(k,q,!1))},this.getSize=function(S){return S.set(k,q)},this.setSize=function(S,N,H=!0){if(te.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=S,q=N,t.width=Math.floor(S*F),t.height=Math.floor(N*F),H===!0&&(t.style.width=S+"px",t.style.height=N+"px"),this.setViewport(0,0,S,N)},this.getDrawingBufferSize=function(S){return S.set(k*F,q*F).floor()},this.setDrawingBufferSize=function(S,N,H){k=S,q=N,F=H,t.width=Math.floor(S*H),t.height=Math.floor(N*H),this.setViewport(0,0,S,N)},this.getCurrentViewport=function(S){return S.copy(P)},this.getViewport=function(S){return S.copy(pe)},this.setViewport=function(S,N,H,G){S.isVector4?pe.set(S.x,S.y,S.z,S.w):pe.set(S,N,H,G),be.viewport(P.copy(pe).multiplyScalar(F).round())},this.getScissor=function(S){return S.copy(Ie)},this.setScissor=function(S,N,H,G){S.isVector4?Ie.set(S.x,S.y,S.z,S.w):Ie.set(S,N,H,G),be.scissor(z.copy(Ie).multiplyScalar(F).round())},this.getScissorTest=function(){return Ye},this.setScissorTest=function(S){be.setScissorTest(Ye=S)},this.setOpaqueSort=function(S){ie=S},this.setTransparentSort=function(S){ne=S},this.getClearColor=function(S){return S.copy(ye.getClearColor())},this.setClearColor=function(){ye.setClearColor(...arguments)},this.getClearAlpha=function(){return ye.getClearAlpha()},this.setClearAlpha=function(){ye.setClearAlpha(...arguments)},this.clear=function(S=!0,N=!0,H=!0){let G=0;if(S){let U=!1;if(L!==null){let Q=L.texture.format;U=Q===Ja||Q===Ya||Q===ja}if(U){let Q=L.texture.type,ce=Q===Ot||Q===xn||Q===Is||Q===Ds||Q===qa||Q===Xa,me=ye.getClearColor(),ue=ye.getClearAlpha(),Te=me.r,Pe=me.g,Se=me.b;ce?(g[0]=Te,g[1]=Pe,g[2]=Se,g[3]=ue,C.clearBufferuiv(C.COLOR,0,g)):(b[0]=Te,b[1]=Pe,b[2]=Se,b[3]=ue,C.clearBufferiv(C.COLOR,0,b))}else G|=C.COLOR_BUFFER_BIT}N&&(G|=C.DEPTH_BUFFER_BIT),H&&(G|=C.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),C.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",re,!1),t.removeEventListener("webglcontextrestored",fe,!1),t.removeEventListener("webglcontextcreationerror",$,!1),ye.dispose(),X.dispose(),Me.dispose(),xe.dispose(),Et.dispose(),pt.dispose(),B.dispose(),oe.dispose(),Ue.dispose(),j.dispose(),te.dispose(),te.removeEventListener("sessionstart",Rn),te.removeEventListener("sessionend",Yl),Ri.stop()};function re(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function fe(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let S=at.autoReset,N=ve.enabled,H=ve.autoUpdate,G=ve.needsUpdate,U=ve.type;I(),at.autoReset=S,ve.enabled=N,ve.autoUpdate=H,ve.needsUpdate=G,ve.type=U}function $(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function J(S){let N=S.target;N.removeEventListener("dispose",J),ge(N)}function ge(S){Fe(S),xe.remove(S)}function Fe(S){let N=xe.get(S).programs;N!==void 0&&(N.forEach(function(H){j.releaseProgram(H)}),S.isShaderMaterial&&j.releaseShaderCache(S))}this.renderBufferDirect=function(S,N,H,G,U,Q){N===null&&(N=de);let ce=U.isMesh&&U.matrixWorld.determinant()<0,me=Vf(S,N,H,G,U);be.setMaterial(G,ce);let ue=H.index,Te=1;if(G.wireframe===!0){if(ue=_.getWireframeAttribute(H),ue===void 0)return;Te=2}let Pe=H.drawRange,Se=H.attributes.position,Ve=Pe.start*Te,Qe=(Pe.start+Pe.count)*Te;Q!==null&&(Ve=Math.max(Ve,Q.start*Te),Qe=Math.min(Qe,(Q.start+Q.count)*Te)),ue!==null?(Ve=Math.max(Ve,0),Qe=Math.min(Qe,ue.count)):Se!=null&&(Ve=Math.max(Ve,0),Qe=Math.min(Qe,Se.count));let dt=Qe-Ve;if(dt<0||dt===1/0)return;oe.setup(U,G,me,H,ue);let st,et=le;if(ue!==null&&(st=A.get(ue),et=Re,et.setIndex(st)),U.isMesh)G.wireframe===!0?(be.setLineWidth(G.wireframeLinewidth*xt()),et.setMode(C.LINES)):et.setMode(C.TRIANGLES);else if(U.isLine){let Ee=G.linewidth;Ee===void 0&&(Ee=1),be.setLineWidth(Ee*xt()),U.isLineSegments?et.setMode(C.LINES):U.isLineLoop?et.setMode(C.LINE_LOOP):et.setMode(C.LINE_STRIP)}else U.isPoints?et.setMode(C.POINTS):U.isSprite&&et.setMode(C.TRIANGLES);if(U.isBatchedMesh)if(U._multiDrawInstances!==null)Ss("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),et.renderMultiDrawInstances(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount,U._multiDrawInstances);else if(Ne.get("WEBGL_multi_draw"))et.renderMultiDraw(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount);else{let Ee=U._multiDrawStarts,ct=U._multiDrawCounts,Je=U._multiDrawCount,en=ue?A.get(ue).bytesPerElement:1,rs=xe.get(G).currentProgram.getUniforms();for(let tn=0;tn<Je;tn++)rs.setValue(C,"_gl_DrawID",tn),et.render(Ee[tn]/en,ct[tn])}else if(U.isInstancedMesh)et.renderInstances(Ve,dt,U.count);else if(H.isInstancedBufferGeometry){let Ee=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,ct=Math.min(H.instanceCount,Ee);et.renderInstances(Ve,dt,ct)}else et.render(Ve,dt)};function nt(S,N,H){S.transparent===!0&&S.side===gn&&S.forceSinglePass===!1?(S.side=Wt,S.needsUpdate=!0,kr(S,N,H),S.side=jn,S.needsUpdate=!0,kr(S,N,H),S.side=gn):kr(S,N,H)}this.compile=function(S,N,H=null){H===null&&(H=S),d=Me.get(H),d.init(N),v.push(d),H.traverseVisible(function(U){U.isLight&&U.layers.test(N.layers)&&(d.pushLight(U),U.castShadow&&d.pushShadow(U))}),S!==H&&S.traverseVisible(function(U){U.isLight&&U.layers.test(N.layers)&&(d.pushLight(U),U.castShadow&&d.pushShadow(U))}),d.setupLights();let G=new Set;return S.traverse(function(U){if(!(U.isMesh||U.isPoints||U.isLine||U.isSprite))return;let Q=U.material;if(Q)if(Array.isArray(Q))for(let ce=0;ce<Q.length;ce++){let me=Q[ce];nt(me,H,U),G.add(me)}else nt(Q,H,U),G.add(Q)}),d=v.pop(),G},this.compileAsync=function(S,N,H=null){let G=this.compile(S,N,H);return new Promise(U=>{function Q(){if(G.forEach(function(ce){xe.get(ce).currentProgram.isReady()&&G.delete(ce)}),G.size===0){U(S);return}setTimeout(Q,10)}Ne.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let Ze=null;function kn(S){Ze&&Ze(S)}function Rn(){Ri.stop()}function Yl(){Ri.start()}let Ri=new Qu;Ri.setAnimationLoop(kn),typeof self<"u"&&Ri.setContext(self),this.setAnimationLoop=function(S){Ze=S,te.setAnimationLoop(S),S===null?Ri.stop():Ri.start()},te.addEventListener("sessionstart",Rn),te.addEventListener("sessionend",Yl),this.render=function(S,N){if(N!==void 0&&N.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),te.enabled===!0&&te.isPresenting===!0&&(te.cameraAutoUpdate===!0&&te.updateCamera(N),N=te.getCamera()),S.isScene===!0&&S.onBeforeRender(x,S,N,L),d=Me.get(S,v.length),d.init(N),v.push(d),K.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),Ke.setFromProjectionMatrix(K,wn,N.reversedDepth),Y=this.localClippingEnabled,ze=se.init(this.clippingPlanes,Y),m=X.get(S,w.length),m.init(),w.push(m),te.enabled===!0&&te.isPresenting===!0){let Q=x.xr.getDepthSensingMesh();Q!==null&&dc(Q,N,-1/0,x.sortObjects)}dc(S,N,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(ie,ne),De=te.enabled===!1||te.isPresenting===!1||te.hasDepthSensing()===!1,De&&ye.addToRenderList(m,S),this.info.render.frame++,ze===!0&&se.beginShadows();let H=d.state.shadowsArray;ve.render(H,S,N),ze===!0&&se.endShadows(),this.info.autoReset===!0&&this.info.reset();let G=m.opaque,U=m.transmissive;if(d.setupLights(),N.isArrayCamera){let Q=N.cameras;if(U.length>0)for(let ce=0,me=Q.length;ce<me;ce++){let ue=Q[ce];Kl(G,U,S,ue)}De&&ye.render(S);for(let ce=0,me=Q.length;ce<me;ce++){let ue=Q[ce];Jl(m,S,ue,ue.viewport)}}else U.length>0&&Kl(G,U,S,N),De&&ye.render(S),Jl(m,S,N);L!==null&&R===0&&(ke.updateMultisampleRenderTarget(L),ke.updateRenderTargetMipmap(L)),S.isScene===!0&&S.onAfterRender(x,S,N),oe.resetDefaultState(),y=-1,M=null,v.pop(),v.length>0?(d=v[v.length-1],ze===!0&&se.setGlobalState(x.clippingPlanes,d.state.camera)):d=null,w.pop(),w.length>0?m=w[w.length-1]:m=null};function dc(S,N,H,G){if(S.visible===!1)return;if(S.layers.test(N.layers)){if(S.isGroup)H=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(N);else if(S.isLight)d.pushLight(S),S.castShadow&&d.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||Ke.intersectsSprite(S)){G&&we.setFromMatrixPosition(S.matrixWorld).applyMatrix4(K);let ce=B.update(S),me=S.material;me.visible&&m.push(S,ce,me,H,we.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||Ke.intersectsObject(S))){let ce=B.update(S),me=S.material;if(G&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),we.copy(S.boundingSphere.center)):(ce.boundingSphere===null&&ce.computeBoundingSphere(),we.copy(ce.boundingSphere.center)),we.applyMatrix4(S.matrixWorld).applyMatrix4(K)),Array.isArray(me)){let ue=ce.groups;for(let Te=0,Pe=ue.length;Te<Pe;Te++){let Se=ue[Te],Ve=me[Se.materialIndex];Ve&&Ve.visible&&m.push(S,ce,Ve,H,we.z,Se)}}else me.visible&&m.push(S,ce,me,H,we.z,null)}}let Q=S.children;for(let ce=0,me=Q.length;ce<me;ce++)dc(Q[ce],N,H,G)}function Jl(S,N,H,G){let U=S.opaque,Q=S.transmissive,ce=S.transparent;d.setupLightsView(H),ze===!0&&se.setGlobalState(x.clippingPlanes,H),G&&be.viewport(P.copy(G)),U.length>0&&Ur(U,N,H),Q.length>0&&Ur(Q,N,H),ce.length>0&&Ur(ce,N,H),be.buffers.depth.setTest(!0),be.buffers.depth.setMask(!0),be.buffers.color.setMask(!0),be.setPolygonOffset(!1)}function Kl(S,N,H,G){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[G.id]===void 0&&(d.state.transmissionRenderTarget[G.id]=new Pt(1,1,{generateMipmaps:!0,type:Ne.has("EXT_color_buffer_half_float")||Ne.has("EXT_color_buffer_float")?Ln:Ot,minFilter:bn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:je.workingColorSpace}));let Q=d.state.transmissionRenderTarget[G.id],ce=G.viewport||P;Q.setSize(ce.z*x.transmissionResolutionScale,ce.w*x.transmissionResolutionScale);let me=x.getRenderTarget(),ue=x.getActiveCubeFace(),Te=x.getActiveMipmapLevel();x.setRenderTarget(Q),x.getClearColor(W),D=x.getClearAlpha(),D<1&&x.setClearColor(16777215,.5),x.clear(),De&&ye.render(H);let Pe=x.toneMapping;x.toneMapping=Zn;let Se=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),d.setupLightsView(G),ze===!0&&se.setGlobalState(x.clippingPlanes,G),Ur(S,H,G),ke.updateMultisampleRenderTarget(Q),ke.updateRenderTargetMipmap(Q),Ne.has("WEBGL_multisampled_render_to_texture")===!1){let Ve=!1;for(let Qe=0,dt=N.length;Qe<dt;Qe++){let st=N[Qe],et=st.object,Ee=st.geometry,ct=st.material,Je=st.group;if(ct.side===gn&&et.layers.test(G.layers)){let en=ct.side;ct.side=Wt,ct.needsUpdate=!0,Zl(et,H,G,Ee,ct,Je),ct.side=en,ct.needsUpdate=!0,Ve=!0}}Ve===!0&&(ke.updateMultisampleRenderTarget(Q),ke.updateRenderTargetMipmap(Q))}x.setRenderTarget(me,ue,Te),x.setClearColor(W,D),Se!==void 0&&(G.viewport=Se),x.toneMapping=Pe}function Ur(S,N,H){let G=N.isScene===!0?N.overrideMaterial:null;for(let U=0,Q=S.length;U<Q;U++){let ce=S[U],me=ce.object,ue=ce.geometry,Te=ce.group,Pe=ce.material;Pe.allowOverride===!0&&G!==null&&(Pe=G),me.layers.test(H.layers)&&Zl(me,N,H,ue,Pe,Te)}}function Zl(S,N,H,G,U,Q){S.onBeforeRender(x,N,H,G,U,Q),S.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),U.onBeforeRender(x,N,H,G,S,Q),U.transparent===!0&&U.side===gn&&U.forceSinglePass===!1?(U.side=Wt,U.needsUpdate=!0,x.renderBufferDirect(H,N,G,U,S,Q),U.side=jn,U.needsUpdate=!0,x.renderBufferDirect(H,N,G,U,S,Q),U.side=gn):x.renderBufferDirect(H,N,G,U,S,Q),S.onAfterRender(x,N,H,G,U,Q)}function kr(S,N,H){N.isScene!==!0&&(N=de);let G=xe.get(S),U=d.state.lights,Q=d.state.shadowsArray,ce=U.state.version,me=j.getParameters(S,U.state,Q,N,H),ue=j.getProgramCacheKey(me),Te=G.programs;G.environment=S.isMeshStandardMaterial?N.environment:null,G.fog=N.fog,G.envMap=(S.isMeshStandardMaterial?pt:Et).get(S.envMap||G.environment),G.envMapRotation=G.environment!==null&&S.envMap===null?N.environmentRotation:S.envMapRotation,Te===void 0&&(S.addEventListener("dispose",J),Te=new Map,G.programs=Te);let Pe=Te.get(ue);if(Pe!==void 0){if(G.currentProgram===Pe&&G.lightsStateVersion===ce)return Ql(S,me),Pe}else me.uniforms=j.getUniforms(S),S.onBeforeCompile(me,x),Pe=j.acquireProgram(me,ue),Te.set(ue,Pe),G.uniforms=me.uniforms;let Se=G.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Se.clippingPlanes=se.uniform),Ql(S,me),G.needsLights=Gf(S),G.lightsStateVersion=ce,G.needsLights&&(Se.ambientLightColor.value=U.state.ambient,Se.lightProbe.value=U.state.probe,Se.directionalLights.value=U.state.directional,Se.directionalLightShadows.value=U.state.directionalShadow,Se.spotLights.value=U.state.spot,Se.spotLightShadows.value=U.state.spotShadow,Se.rectAreaLights.value=U.state.rectArea,Se.ltc_1.value=U.state.rectAreaLTC1,Se.ltc_2.value=U.state.rectAreaLTC2,Se.pointLights.value=U.state.point,Se.pointLightShadows.value=U.state.pointShadow,Se.hemisphereLights.value=U.state.hemi,Se.directionalShadowMap.value=U.state.directionalShadowMap,Se.directionalShadowMatrix.value=U.state.directionalShadowMatrix,Se.spotShadowMap.value=U.state.spotShadowMap,Se.spotLightMatrix.value=U.state.spotLightMatrix,Se.spotLightMap.value=U.state.spotLightMap,Se.pointShadowMap.value=U.state.pointShadowMap,Se.pointShadowMatrix.value=U.state.pointShadowMatrix),G.currentProgram=Pe,G.uniformsList=null,Pe}function $l(S){if(S.uniformsList===null){let N=S.currentProgram.getUniforms();S.uniformsList=Us.seqWithValue(N.seq,S.uniforms)}return S.uniformsList}function Ql(S,N){let H=xe.get(S);H.outputColorSpace=N.outputColorSpace,H.batching=N.batching,H.batchingColor=N.batchingColor,H.instancing=N.instancing,H.instancingColor=N.instancingColor,H.instancingMorph=N.instancingMorph,H.skinning=N.skinning,H.morphTargets=N.morphTargets,H.morphNormals=N.morphNormals,H.morphColors=N.morphColors,H.morphTargetsCount=N.morphTargetsCount,H.numClippingPlanes=N.numClippingPlanes,H.numIntersection=N.numClipIntersection,H.vertexAlphas=N.vertexAlphas,H.vertexTangents=N.vertexTangents,H.toneMapping=N.toneMapping}function Vf(S,N,H,G,U){N.isScene!==!0&&(N=de),ke.resetTextureUnits();let Q=N.fog,ce=G.isMeshStandardMaterial?N.environment:null,me=L===null?x.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:Oi,ue=(G.isMeshStandardMaterial?pt:Et).get(G.envMap||ce),Te=G.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Pe=!!H.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Se=!!H.morphAttributes.position,Ve=!!H.morphAttributes.normal,Qe=!!H.morphAttributes.color,dt=Zn;G.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(dt=x.toneMapping);let st=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,et=st!==void 0?st.length:0,Ee=xe.get(G),ct=d.state.lights;if(ze===!0&&(Y===!0||S!==M)){let Ht=S===M&&G.id===y;se.setState(G,S,Ht)}let Je=!1;G.version===Ee.__version?(Ee.needsLights&&Ee.lightsStateVersion!==ct.state.version||Ee.outputColorSpace!==me||U.isBatchedMesh&&Ee.batching===!1||!U.isBatchedMesh&&Ee.batching===!0||U.isBatchedMesh&&Ee.batchingColor===!0&&U.colorTexture===null||U.isBatchedMesh&&Ee.batchingColor===!1&&U.colorTexture!==null||U.isInstancedMesh&&Ee.instancing===!1||!U.isInstancedMesh&&Ee.instancing===!0||U.isSkinnedMesh&&Ee.skinning===!1||!U.isSkinnedMesh&&Ee.skinning===!0||U.isInstancedMesh&&Ee.instancingColor===!0&&U.instanceColor===null||U.isInstancedMesh&&Ee.instancingColor===!1&&U.instanceColor!==null||U.isInstancedMesh&&Ee.instancingMorph===!0&&U.morphTexture===null||U.isInstancedMesh&&Ee.instancingMorph===!1&&U.morphTexture!==null||Ee.envMap!==ue||G.fog===!0&&Ee.fog!==Q||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==se.numPlanes||Ee.numIntersection!==se.numIntersection)||Ee.vertexAlphas!==Te||Ee.vertexTangents!==Pe||Ee.morphTargets!==Se||Ee.morphNormals!==Ve||Ee.morphColors!==Qe||Ee.toneMapping!==dt||Ee.morphTargetsCount!==et)&&(Je=!0):(Je=!0,Ee.__version=G.version);let en=Ee.currentProgram;Je===!0&&(en=kr(G,N,U));let rs=!1,tn=!1,Hs=!1,lt=en.getUniforms(),fn=Ee.uniforms;if(be.useProgram(en.program)&&(rs=!0,tn=!0,Hs=!0),G.id!==y&&(y=G.id,tn=!0),rs||M!==S){be.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),lt.setValue(C,"projectionMatrix",S.projectionMatrix),lt.setValue(C,"viewMatrix",S.matrixWorldInverse);let Yt=lt.map.cameraPosition;Yt!==void 0&&Yt.setValue(C,he.setFromMatrixPosition(S.matrixWorld)),Ce.logarithmicDepthBuffer&&lt.setValue(C,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&lt.setValue(C,"isOrthographic",S.isOrthographicCamera===!0),M!==S&&(M=S,tn=!0,Hs=!0)}if(U.isSkinnedMesh){lt.setOptional(C,U,"bindMatrix"),lt.setOptional(C,U,"bindMatrixInverse");let Ht=U.skeleton;Ht&&(Ht.boneTexture===null&&Ht.computeBoneTexture(),lt.setValue(C,"boneTexture",Ht.boneTexture,ke))}U.isBatchedMesh&&(lt.setOptional(C,U,"batchingTexture"),lt.setValue(C,"batchingTexture",U._matricesTexture,ke),lt.setOptional(C,U,"batchingIdTexture"),lt.setValue(C,"batchingIdTexture",U._indirectTexture,ke),lt.setOptional(C,U,"batchingColorTexture"),U._colorsTexture!==null&&lt.setValue(C,"batchingColorTexture",U._colorsTexture,ke));let pn=H.morphAttributes;if((pn.position!==void 0||pn.normal!==void 0||pn.color!==void 0)&&ee.update(U,H,en),(tn||Ee.receiveShadow!==U.receiveShadow)&&(Ee.receiveShadow=U.receiveShadow,lt.setValue(C,"receiveShadow",U.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(fn.envMap.value=ue,fn.flipEnvMap.value=ue.isCubeTexture&&ue.isRenderTargetTexture===!1?-1:1),G.isMeshStandardMaterial&&G.envMap===null&&N.environment!==null&&(fn.envMapIntensity.value=N.environmentIntensity),tn&&(lt.setValue(C,"toneMappingExposure",x.toneMappingExposure),Ee.needsLights&&Hf(fn,Hs),Q&&G.fog===!0&&Z.refreshFogUniforms(fn,Q),Z.refreshMaterialUniforms(fn,G,F,q,d.state.transmissionRenderTarget[S.id]),Us.upload(C,$l(Ee),fn,ke)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Us.upload(C,$l(Ee),fn,ke),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&lt.setValue(C,"center",U.center),lt.setValue(C,"modelViewMatrix",U.modelViewMatrix),lt.setValue(C,"normalMatrix",U.normalMatrix),lt.setValue(C,"modelMatrix",U.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){let Ht=G.uniformsGroups;for(let Yt=0,fc=Ht.length;Yt<fc;Yt++){let Ci=Ht[Yt];Ue.update(Ci,en),Ue.bind(Ci,en)}}return en}function Hf(S,N){S.ambientLightColor.needsUpdate=N,S.lightProbe.needsUpdate=N,S.directionalLights.needsUpdate=N,S.directionalLightShadows.needsUpdate=N,S.pointLights.needsUpdate=N,S.pointLightShadows.needsUpdate=N,S.spotLights.needsUpdate=N,S.spotLightShadows.needsUpdate=N,S.rectAreaLights.needsUpdate=N,S.hemisphereLights.needsUpdate=N}function Gf(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return L},this.setRenderTargetTextures=function(S,N,H){let G=xe.get(S);G.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),xe.get(S.texture).__webglTexture=N,xe.get(S.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:H,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,N){let H=xe.get(S);H.__webglFramebuffer=N,H.__useDefaultFramebuffer=N===void 0};let Wf=C.createFramebuffer();this.setRenderTarget=function(S,N=0,H=0){L=S,T=N,R=H;let G=!0,U=null,Q=!1,ce=!1;if(S){let ue=xe.get(S);if(ue.__useDefaultFramebuffer!==void 0)be.bindFramebuffer(C.FRAMEBUFFER,null),G=!1;else if(ue.__webglFramebuffer===void 0)ke.setupRenderTarget(S);else if(ue.__hasExternalTextures)ke.rebindTextures(S,xe.get(S.texture).__webglTexture,xe.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Se=S.depthTexture;if(ue.__boundDepthTexture!==Se){if(Se!==null&&xe.has(Se)&&(S.width!==Se.image.width||S.height!==Se.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");ke.setupDepthRenderbuffer(S)}}let Te=S.texture;(Te.isData3DTexture||Te.isDataArrayTexture||Te.isCompressedArrayTexture)&&(ce=!0);let Pe=xe.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Pe[N])?U=Pe[N][H]:U=Pe[N],Q=!0):S.samples>0&&ke.useMultisampledRTT(S)===!1?U=xe.get(S).__webglMultisampledFramebuffer:Array.isArray(Pe)?U=Pe[H]:U=Pe,P.copy(S.viewport),z.copy(S.scissor),V=S.scissorTest}else P.copy(pe).multiplyScalar(F).floor(),z.copy(Ie).multiplyScalar(F).floor(),V=Ye;if(H!==0&&(U=Wf),be.bindFramebuffer(C.FRAMEBUFFER,U)&&G&&be.drawBuffers(S,U),be.viewport(P),be.scissor(z),be.setScissorTest(V),Q){let ue=xe.get(S.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+N,ue.__webglTexture,H)}else if(ce){let ue=N;for(let Te=0;Te<S.textures.length;Te++){let Pe=xe.get(S.textures[Te]);C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0+Te,Pe.__webglTexture,H,ue)}}else if(S!==null&&H!==0){let ue=xe.get(S.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,ue.__webglTexture,H)}y=-1},this.readRenderTargetPixels=function(S,N,H,G,U,Q,ce,me=0){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ue=xe.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ce!==void 0&&(ue=ue[ce]),ue){be.bindFramebuffer(C.FRAMEBUFFER,ue);try{let Te=S.textures[me],Pe=Te.format,Se=Te.type;if(!Ce.textureFormatReadable(Pe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ce.textureTypeReadable(Se)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=S.width-G&&H>=0&&H<=S.height-U&&(S.textures.length>1&&C.readBuffer(C.COLOR_ATTACHMENT0+me),C.readPixels(N,H,G,U,_e.convert(Pe),_e.convert(Se),Q))}finally{let Te=L!==null?xe.get(L).__webglFramebuffer:null;be.bindFramebuffer(C.FRAMEBUFFER,Te)}}},this.readRenderTargetPixelsAsync=async function(S,N,H,G,U,Q,ce,me=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ue=xe.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ce!==void 0&&(ue=ue[ce]),ue)if(N>=0&&N<=S.width-G&&H>=0&&H<=S.height-U){be.bindFramebuffer(C.FRAMEBUFFER,ue);let Te=S.textures[me],Pe=Te.format,Se=Te.type;if(!Ce.textureFormatReadable(Pe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ce.textureTypeReadable(Se))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ve=C.createBuffer();C.bindBuffer(C.PIXEL_PACK_BUFFER,Ve),C.bufferData(C.PIXEL_PACK_BUFFER,Q.byteLength,C.STREAM_READ),S.textures.length>1&&C.readBuffer(C.COLOR_ATTACHMENT0+me),C.readPixels(N,H,G,U,_e.convert(Pe),_e.convert(Se),0);let Qe=L!==null?xe.get(L).__webglFramebuffer:null;be.bindFramebuffer(C.FRAMEBUFFER,Qe);let dt=C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE,0);return C.flush(),await Au(C,dt,4),C.bindBuffer(C.PIXEL_PACK_BUFFER,Ve),C.getBufferSubData(C.PIXEL_PACK_BUFFER,0,Q),C.deleteBuffer(Ve),C.deleteSync(dt),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,N=null,H=0){let G=Math.pow(2,-H),U=Math.floor(S.image.width*G),Q=Math.floor(S.image.height*G),ce=N!==null?N.x:0,me=N!==null?N.y:0;ke.setTexture2D(S,0),C.copyTexSubImage2D(C.TEXTURE_2D,H,0,0,ce,me,U,Q),be.unbindTexture()};let qf=C.createFramebuffer(),Xf=C.createFramebuffer();this.copyTextureToTexture=function(S,N,H=null,G=null,U=0,Q=null){Q===null&&(U!==0?(Ss("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=U,U=0):Q=0);let ce,me,ue,Te,Pe,Se,Ve,Qe,dt,st=S.isCompressedTexture?S.mipmaps[Q]:S.image;if(H!==null)ce=H.max.x-H.min.x,me=H.max.y-H.min.y,ue=H.isBox3?H.max.z-H.min.z:1,Te=H.min.x,Pe=H.min.y,Se=H.isBox3?H.min.z:0;else{let pn=Math.pow(2,-U);ce=Math.floor(st.width*pn),me=Math.floor(st.height*pn),S.isDataArrayTexture?ue=st.depth:S.isData3DTexture?ue=Math.floor(st.depth*pn):ue=1,Te=0,Pe=0,Se=0}G!==null?(Ve=G.x,Qe=G.y,dt=G.z):(Ve=0,Qe=0,dt=0);let et=_e.convert(N.format),Ee=_e.convert(N.type),ct;N.isData3DTexture?(ke.setTexture3D(N,0),ct=C.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(ke.setTexture2DArray(N,0),ct=C.TEXTURE_2D_ARRAY):(ke.setTexture2D(N,0),ct=C.TEXTURE_2D),C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,N.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,N.unpackAlignment);let Je=C.getParameter(C.UNPACK_ROW_LENGTH),en=C.getParameter(C.UNPACK_IMAGE_HEIGHT),rs=C.getParameter(C.UNPACK_SKIP_PIXELS),tn=C.getParameter(C.UNPACK_SKIP_ROWS),Hs=C.getParameter(C.UNPACK_SKIP_IMAGES);C.pixelStorei(C.UNPACK_ROW_LENGTH,st.width),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,st.height),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Te),C.pixelStorei(C.UNPACK_SKIP_ROWS,Pe),C.pixelStorei(C.UNPACK_SKIP_IMAGES,Se);let lt=S.isDataArrayTexture||S.isData3DTexture,fn=N.isDataArrayTexture||N.isData3DTexture;if(S.isDepthTexture){let pn=xe.get(S),Ht=xe.get(N),Yt=xe.get(pn.__renderTarget),fc=xe.get(Ht.__renderTarget);be.bindFramebuffer(C.READ_FRAMEBUFFER,Yt.__webglFramebuffer),be.bindFramebuffer(C.DRAW_FRAMEBUFFER,fc.__webglFramebuffer);for(let Ci=0;Ci<ue;Ci++)lt&&(C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,xe.get(S).__webglTexture,U,Se+Ci),C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,xe.get(N).__webglTexture,Q,dt+Ci)),C.blitFramebuffer(Te,Pe,ce,me,Ve,Qe,ce,me,C.DEPTH_BUFFER_BIT,C.NEAREST);be.bindFramebuffer(C.READ_FRAMEBUFFER,null),be.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else if(U!==0||S.isRenderTargetTexture||xe.has(S)){let pn=xe.get(S),Ht=xe.get(N);be.bindFramebuffer(C.READ_FRAMEBUFFER,qf),be.bindFramebuffer(C.DRAW_FRAMEBUFFER,Xf);for(let Yt=0;Yt<ue;Yt++)lt?C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,pn.__webglTexture,U,Se+Yt):C.framebufferTexture2D(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,pn.__webglTexture,U),fn?C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,Ht.__webglTexture,Q,dt+Yt):C.framebufferTexture2D(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,Ht.__webglTexture,Q),U!==0?C.blitFramebuffer(Te,Pe,ce,me,Ve,Qe,ce,me,C.COLOR_BUFFER_BIT,C.NEAREST):fn?C.copyTexSubImage3D(ct,Q,Ve,Qe,dt+Yt,Te,Pe,ce,me):C.copyTexSubImage2D(ct,Q,Ve,Qe,Te,Pe,ce,me);be.bindFramebuffer(C.READ_FRAMEBUFFER,null),be.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else fn?S.isDataTexture||S.isData3DTexture?C.texSubImage3D(ct,Q,Ve,Qe,dt,ce,me,ue,et,Ee,st.data):N.isCompressedArrayTexture?C.compressedTexSubImage3D(ct,Q,Ve,Qe,dt,ce,me,ue,et,st.data):C.texSubImage3D(ct,Q,Ve,Qe,dt,ce,me,ue,et,Ee,st):S.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,Q,Ve,Qe,ce,me,et,Ee,st.data):S.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,Q,Ve,Qe,st.width,st.height,et,st.data):C.texSubImage2D(C.TEXTURE_2D,Q,Ve,Qe,ce,me,et,Ee,st);C.pixelStorei(C.UNPACK_ROW_LENGTH,Je),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,en),C.pixelStorei(C.UNPACK_SKIP_PIXELS,rs),C.pixelStorei(C.UNPACK_SKIP_ROWS,tn),C.pixelStorei(C.UNPACK_SKIP_IMAGES,Hs),Q===0&&N.generateMipmaps&&C.generateMipmap(ct),be.unbindTexture()},this.initRenderTarget=function(S){xe.get(S).__webglFramebuffer===void 0&&ke.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?ke.setTextureCube(S,0):S.isData3DTexture?ke.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?ke.setTexture2DArray(S,0):ke.setTexture2D(S,0),be.unbindTexture()},this.resetState=function(){T=0,R=0,L=null,be.reset(),oe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=je._getDrawingBufferColorSpace(e),t.unpackColorSpace=je._getUnpackColorSpace()}};var Do=new O(0,1,0),cx=new O(0,0,1),sd=new O(0,Math.cos(.211),-Math.sin(.211)),Io=(n,e,t)=>n+t*(e-n),rd=(n,e,t)=>n+t*Ws(e-n),lx=Math.PI/180,ad=n=>n<=0?0:n>=1?1:n*n*(3-2*n);function od(n,e,t){let i=e.clone().sub(n).normalize(),s=i.clone().cross(t).normalize();if(s.lengthSq()<.5)throw Error("A rigid link needs a hinge plane");let r=new it().makeBasis(s,i,t);return new Gt().setFromRotationMatrix(r).normalize()}function cd(n,e,t){let i=t.clone().sub(n).cross(Do).normalize();return[od(n,e,i),od(e,t,i)]}function _r(n,e){return{x:n.x,z:n.z,yaw:n.yaw,rise:n.rise||0,feet:e.map(t=>({hip:t.hip.slice(),knee:t.knee.slice(),foot:t.foot.slice(),goal:t.goal.slice(),planted:t.planted,yaw:t.yaw,limited:t.limited}))}}function ld(n,e,t,i){if(!e||i>=1||e===t)return t;if(i<=0)return e;let s={x:Io(e.x,t.x,i),z:Io(e.z,t.z,i),yaw:rd(e.yaw,t.yaw,i),rise:Io(e.rise,t.rise,i)};return s.feet=n.map((r,a)=>{let o=e.feet[a],c=t.feet[a],l=Pi(s,r.hip);l[1]+=s.rise;let u=o.goal.map((h,f)=>Io(h,c.goal[f],i));return{hip:l,goal:u,planted:o.planted&&c.planted,yaw:rd(o.yaw,c.yaw,i),...Gs(l,u,r.lengths)}}),s}var Lo=class{constructor(e,t,i={},s=new Ut){this.root=s,this.parts=i,this.legs=t,this.pivots=e;for(let[r,a]of Object.entries(e)){let o=i[r]??(i[r]=new Ut);o.name=r,o.position.fromArray(a),o.quaternion.identity(),o.parent!==s&&s.add(o)}this.joints=t.map(({name:r})=>{let a=i["Femur"+r],o=i["Shin"+r],c=i["Foot"+r],[l,u]=cd(a.position,o.position,c.position);return{upper:a,lower:o,toe:c,ub:l.invert(),lb:u.invert()}})}pose(e,{open:t=0,wind:i=0,time:s=0,feel:r=0}={}){let{root:a,parts:o,pivots:c}=this;a.position.set(e.x,e.rise||0,e.z),a.quaternion.setFromAxisAngle(Do,e.yaw);let l=a.quaternion.clone().invert();for(let f=0;f<this.legs.length;f++){let{upper:p,lower:g,toe:b,ub:m,lb:d}=this.joints[f],{hip:w,knee:v,foot:x,yaw:E}=e.feet[f];p.position.fromArray(w).sub(a.position).applyQuaternion(l),g.position.fromArray(v).sub(a.position).applyQuaternion(l),b.position.fromArray(x).sub(a.position).applyQuaternion(l);let[T,R]=cd(p.position,g.position,b.position);p.quaternion.copy(T).multiply(m).normalize(),g.quaternion.copy(R).multiply(d).normalize(),b.quaternion.setFromAxisAngle(Do,E-e.yaw)}let u=.72*ad(t/.36),h=lx*ad((t-.36)/.64);o.Lift.position.y=c.Lift[1]+u;for(let f of[-1,1]){let p=f<0?"L":"R",g=o["Wing"+p];g.position.y=c["Wing"+p][1]+u,g.quaternion.setFromAxisAngle(Do,f*48*h).multiply(new Gt().setFromAxisAngle(cx,f*32*h)),o["Feel"+p].rotation.set(r*.064*Math.sin(2.7*s+f),r*.092*Math.sin(4.2*s+f*1.2),0,"YXZ")}return o.Minute.quaternion.setFromAxisAngle(sd,-s*.125),o.Hour.quaternion.setFromAxisAngle(sd,-s*.125/12),o.Spring.rotation.y=i,o.Idler.rotation.y=-i*22/13,o.Escape.rotation.y=i*22/21,a}};var ht={rim:[-48,-34,48,34],home:{name:"The sky clock",x:0,z:22.5,mark:"sky",radius:9.1},phases:[{name:"Crescent",x:-35,z:14,mark:"wax",radius:6.3},{name:"Half moon",x:0,z:-23,mark:"half",radius:6.3},{name:"Full moon",x:36,z:1,mark:"full",radius:6.3}],eyes:[{name:"West",x:-18,z:2,side:5.6,angle:-65,rate:37,reach:26,spread:16},{name:"East",x:17,z:-5,side:5.6,angle:90,rate:-42,reach:27,spread:16}],covers:{almanac:[-31,-15.8,-13,-10.8],trays:[12.5,8,25,13],box:[-4,-3.5,1.6,7.5],lamp:[-48,-34,-32,-27],shelf:[13,-34,25,-19],ink:[37,-34,48,-16],case:[-26,24,-13,34],calipers:[36,21,48,34],seal:[-48,-5,-40,5]},brass:16.5,use:3.8};function Mr(n){let e=0;for(;n;)n&=n-1,e++;return e}function hd(n,e,t){let i=e&~n;for(let s=0;s<9;s++){if((n&1<<s)===0)continue;let r=t(s);if(typeof r!="boolean")throw new TypeError("Point checks must return a boolean");r&&(i|=1<<s)}return i}var Fo=511,No=class{#e;#s;#n;#r;#t;#i=0;#o=0;#a=!1;#c=0;constructor({fullTicks:e,period:t=1,phase:i=0,stagger:s=!1,confirm:r=!0}){if(!Number.isSafeInteger(e)||e<1||!Number.isSafeInteger(e*2048))throw new RangeError("Invalid charge duration");if(!Number.isSafeInteger(t)||t<1||!Number.isSafeInteger(i)||i<0||i>=t)throw new RangeError("Invalid sampling clock");if(typeof s!="boolean"||typeof r!="boolean")throw new TypeError("Expected boolean flags");if(s&&t!==1&&t%3!==0)throw new RangeError("Three groups need a period divisible by three");this.#e=t,this.#s=i,this.#n=s&&t>1,this.#r=r,this.#t=e*2048}reset(e=0){if(!Number.isSafeInteger(e)||e<0)throw new RangeError("Invalid first tick");this.#i=0,this.#o=0,this.#a=!1,this.#c=e}#l(e){let t=Math.round(1024*(3*(Mr(e)/9)-1));return Math.min(this.#t,Math.max(0,this.#o+t))}step(e,t,i=!1){if(typeof i!="boolean")throw new TypeError("Expected a boolean refresh flag");if(!Number.isSafeInteger(e)||e!==this.#c)throw new RangeError("Advance once per fixed tick");if(typeof t!="function")throw new TypeError("Expected a current visibility query");let s=(e-this.#s)%this.#e;s<0&&(s+=this.#e);let r=s===0?Fo:0;if(this.#n){let h=s/(this.#e/3);r=Number.isInteger(h)?73<<h:0}let a=i?Fo:r,o=hd(a,this.#i,t),c=this.#l(o),l=Mr(a^r);if(this.#r&&!this.#a&&c===this.#t&&a!==Fo){let h=Fo^a;o=hd(h,o,t),c=this.#l(o),l=Mr(h)}let u=!this.#a&&c===this.#t;return this.#a||=u,this.#i=o,this.#o=c,this.#c++,{level:c/this.#t,estimated:Mr(o)/9,detected:u,alert:this.#a,queries:Mr(r)+l,extra:l}}};function Zi(n,e){if(!Number.isSafeInteger(n)||n<0)throw new RangeError("Invalid "+e);return n}function ux(n,e){if(n?.kind!=="sight"&&n?.kind!=="noise")throw new TypeError("Expected sight or noise");let{id:t,round:i,at:s,point:r}=n;if(Zi(t,"report id"),Zi(i,"report round"),Zi(s,"observation time")>e)throw new RangeError("Future observation");if(!Array.isArray(r)||r.length!==2||!Number.isFinite(r[0])||!Number.isFinite(r[1]))throw new TypeError("Invalid XZ point");return{kind:n.kind,id:t,round:i,at:s,point:[r[0],r[1]]}}function dx(n,e){return!e||n.at!==e.at?!e||n.at>e.at:n.kind!==e.kind?n.kind==="sight":n.id>e.id}var Uo=class{#e=-1;#s=-1;#n=null;#r=null;#t;constructor({sight:e,noise:t}){if(!Zi(e,"sight duration")||!Zi(t,"noise duration"))throw new RangeError("Use positive durations");this.#t={sight:e,noise:t}}step(e,t,i=[]){if(Zi(e,"tick")<=this.#s||Zi(t,"round")<this.#e)throw new RangeError("Advance time and never rewind an encounter");if(!Array.isArray(i))throw new TypeError("Expected a list of observations");let s=t===this.#e?this.#n:null,r=s?this.#r:null;for(let o of i){let c=ux(o,e);if(c.round!==t||e-c.at>=this.#t[c.kind]||!dx(c,s))continue;let{kind:l,at:u,id:h}=c;s={kind:l,at:u,id:h},r=c.point}return s&&e-s.at>=this.#t[s.kind]&&(r=null),this.#s=e,this.#e=t,this.#n=s,this.#r=r,r?{mode:s.kind==="noise"?"investigate":s.at===e?"track":"search",goal:[...r],source:{...s,round:t}}:{mode:"idle",goal:null,source:null}}};function fd(n,e){if(!Array.isArray(n)||n.length!==e)throw new TypeError("Invalid dimensions");let t=[...n];if(!t.every(i=>Number.isSafeInteger(i)&&Math.abs(i)<=1e7))throw new RangeError("Use signed integer coordinates within 10 million units");return t}function ud(n){let e=fd(n,4);if(e[0]>=e[2]||e[1]>=e[3])throw new RangeError("Box needs positive area");return e}function dd([n,e],[t,i,s,r]){return n>t&&n<s&&e>i&&e<r}function ko(n,e){return Math.hypot(e[0]-n[0],e[1]-n[1])}function Oo([n,e],[t,i],s){let r=t-n,a=i-e;for(let[o,c,l,u]of s){if(Math.max(n,t)<=o||Math.min(n,t)>=l||Math.max(e,i)<=c||Math.min(e,i)>=u)continue;if(!r||!a)return!0;let h=Math.max((r>0?o-n:l-n)/r,(a>0?c-e:u-e)/a),f=Math.min((r>0?l-n:o-n)/r,(a>0?u-e:c-e)/a);if(h<f)return!0}return!1}function pd(n,e){let t=ud(n);if(!Array.isArray(e))throw new TypeError("Expected obstacles");let i=Array.from(e,ud),s=[];for(let c=0;c<i.length;c++){let[l,u,h,f]=i[c];if(l<t[0]||u<t[1]||h>t[2]||f>t[3])throw new RangeError("Obstacle outside floor");for(let p=0;p<c;p++){let[g,b,m,d]=i[p];if(l<=m&&g<=h&&u<=d&&b<=f)throw new RangeError("Merge touching solids or leave a gap")}for(let p of[[l,u],[l,f],[h,u],[h,f]])dd(p,t)&&s.push(p)}s.sort((c,l)=>c[0]-l[0]||c[1]-l[1]);let r=s.map(()=>[]);for(let c=0;c<s.length;c++)for(let l=0;l<c;l++){if(Oo(s[c],s[l],i))continue;let u=ko(s[c],s[l]);r[c].push([l,u]),r[l].push([c,u])}function a(c){let l=fd(c,2);if(!dd(l,t)||i.some(([u,h,f,p])=>l[0]>=u&&l[0]<=f&&l[1]>=h&&l[1]<=p))throw new RangeError("Point must be in free space");return l}function o(c){let l=a(c),u=s.map(b=>Oo(l,b,i)?1/0:ko(l,b)),h=s.map(()=>-1),f=s.map(()=>!1);for(;;){let b=-1,m=1/0;for(let d=0;d<s.length;d++)!f[d]&&u[d]<m&&(m=u[d],b=d);if(b<0)break;f[b]=!0;for(let[d,w]of r[b])!f[d]&&m+w<u[d]-1e-8&&(u[d]=m+w,h[d]=b)}function p(b){let m=a(b);if(!Oo(l,m,i))return{length:ko(l,m),points:[[...l],m]};let d=1/0,w=-1;for(let x=0;x<s.length;x++){if(u[x]>=d)continue;let E=u[x]+ko(s[x],m);E<d-1e-8&&!Oo(s[x],m,i)&&(d=E,w=x)}if(w===-1)return null;let v=[m];for(let x=w;x>=0;x=h[x])v.push([...s[x]]);v.push([...l]),v.reverse();for(let x=v.length-2;x>0;x--){let[E,T]=v[x-1],[R,L]=v[x],[y,M]=v[x+1];(R-E)*(M-L)===(L-T)*(y-R)&&v.splice(x,1)}return{length:d,points:v}}function g(b,m){if(!Number.isFinite(m)||m<0)throw new RangeError("Invalid path budget");let d=p(b);return!d||d.length>m+1e-8?null:{point:d.points[1],direct:d.points.length===2}}return{path:p,hear:g}}return{listen:o}}var ft=[...ht.phases,ht.home],Qn=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z),Dt=Math.PI/180,ln=n=>Math.round(n*100),Nn=Object.values(ht.covers),fx=pd(ht.rim.map(ln),Nn.map(n=>n.map(ln))),[Bo,zo,Vo,Ho]=ht.rim,px=ht.eyes.map(({x:n,z:e,side:t})=>[n-t/2,e-t/2,n+t/2,e+t/2]),Go=[...Nn,...px,[Bo-10,zo-10,Bo,Ho+10],[Vo,zo-10,Vo+10,Ho+10],[Bo-10,zo-10,Vo+10,zo],[Bo-10,Ho,Vo+10,Ho+10]].map(([n,e,t,i])=>({min:[n,0,e],max:[t,6,i]}));function md(n){return ht.eyes.some(e=>Qn(e,n)<ht.brass)}function mx(n,e,t,i,s=Nn){for(let[r,a,o,c]of s){if(Math.max(n,n+t)<=r||Math.min(n,n+t)>=o||Math.max(e,e+i)<=a||Math.min(e,e+i)>=c)continue;if(!t||!i)return!0;let l=Math.max((t>0?r-n:o-n)/t,(i>0?a-e:c-e)/i),u=Math.min((t>0?o-n:r-n)/t,(i>0?c-e:a-e)/i);if(l<u)return!0}return!1}function gx(n,e,t){let i=e-n.x,s=t-n.z,r=i*i+s*s;return r>n.reach*n.reach||n.fx*i+n.fz*s<n.cosine*Math.sqrt(r)?!1:!mx(n.x,n.z,i,s)}function gd(n,e){return n.angle=e,n.fx=Math.sin(e),n.fz=-Math.cos(e),n}function bd(n,e){return gd({...n,cosine:Math.cos(n.spread*Dt),meter:new No({fullTicks:e}),ear:fx.listen([ln(n.x),ln(n.z)]),track:new Uo({sight:74,noise:132}),focus:{mode:"idle",goal:null,source:null},level:0,fraction:0,alarm:!1,collected:null,blink:0,direction:n.rate*Dt},n.angle*Dt)}function bx(n,e,t,i){let{x:s,z:r,yaw:a}=t,o=Math.cos(a),c=Math.sin(a),l=0,u=0,h=0,f=n.meter.step(e,p=>{if(!i)return!1;let g=(p%3-1)*1.08,b=(Math.floor(p/3)-1)*1.45,m=s+o*g+c*b,d=r-c*g+o*b;return gx(n,m,d)?(l+=m,u+=d,h++,!0):!1});return n.level=f.level,n.fraction=f.estimated,n.alarm=f.alert,h>=4?[l/h,u/h]:null}function xd(n,e,t,i,s,r=null){let a=n.focus.goal,o=n.focus.mode==="investigate"?1.7:1.04,c=a?Ws(Math.atan2(a[0]-n.x,n.z-a[1])-n.angle):0,l=a?Math.max(-Bn*o,Math.min(Bn*o,c)):Bn*n.direction;gd(n,n.angle+l);let u=bx(n,e,t,i),h=[];if(n.collected=null,u&&h.push({id:2*e+1,at:e,round:0,point:u,kind:"sight"}),i&&(s||r)){let f=r&&n.ear.hear(r.from,r.budget),p=f||s&&n.ear.hear(s.from,s.budget);p&&(n.collected={point:p.point.map(g=>g/100),direct:p.direct,decoy:!!f},h.push({id:2*e,at:e,round:0,point:n.collected.point,kind:"noise"}))}n.focus=n.track.step(e,0,h),n.blink=i?Math.max(0,n.blink-1/36):Math.min(1,n.blink+1/24)}var Os={drift:{name:"Explore",full:162,catches:!1},play:{name:"Night watch",full:162,catches:!0},rush:{name:"Midnight",full:94,catches:!0}},vd=12,Sn=288,wr=Or,gt={delay:180,period:72,count:3,reuse:720,budget:3600},xx=(n,e)=>Qn(ft[n],e)<=ht.use,$i=class n{constructor(e="play",t=null){if(!Object.hasOwn(Os,e))throw RangeError("Unknown watch");this.mode=e,this.keys=t?.keys.slice()??[],this.start=this.keys.at(-1)??3,this.elapsed=t?.elapsed??0,this.caught=t?.caught??0,this.warnings=t?.warnings??0,this.noises=t?.noises??0,this.clock=0,this.events=[],this.action=new Br(19),this.eyes=ht.eyes.map(r=>bd(r,Os[e].full));let{x:i,z:s}=ft[this.start];this.root={x:i,z:s,v:[0,0],yaw:[-Math.PI/2,Math.PI,Math.PI/2,0][this.start]},this.actor=Gr(Or,this.root,Go),this.now=_r(this.root,this.actor.rig.feet),this.prev=this.now,this.watching=!0,this.earshot=null,this.remain=.62,this.stepCount=0,this.stopped=0,this.speed=0,this.spin=0,this.alert=0,this.lock=null,this.wind=0,this.finish=null,this.forceQuiet=!1,this.grace=t?180:0,this.graceSpan=180,this.bell=null,this.heardAt=null,this.cool=0,this.travel=0,this.walk=null,this.closest()}closest(){let e=1/0;for(let t of this.goals){let i=Qn(ft[t],this.root);i<e&&(this.next=t,e=i)}return this.reach=xx(this.next,this.root),this.next}get goals(){return this.keys.length===3?[3]:[0,1,2].filter(e=>!this.keys.includes(e))}get safe(){return this.lock!==null||this.grace>0}get cooldown(){return this.bell?Math.max(0,this.bell.at+gt.reuse-this.clock):0}ring(e,t){if(t&&this.lock===null)if(this.cooldown)this.push("pending",{ticks:this.cooldown});else{let{x:s,z:r}=this.root;this.bell={x:s,z:r,at:e,from:[ln(s),ln(r)],budget:gt.budget},this.push("leave",{x:s,z:r})}if(!this.bell)return null;let i=e-this.bell.at-gt.delay;return i<0||i%gt.period!==0||i>=gt.period*gt.count?null:(this.push("ring",{x:this.bell.x,z:this.bell.z,index:i/gt.period}),this.bell)}retry(){return new n(this.mode,{keys:this.keys,elapsed:this.elapsed,caught:this.caught,warnings:this.warnings,noises:this.noises})}push(e,t={}){this.events.push({type:e,at:this.clock,...t})}interrupt(){this.clock>0&&this.action.interrupt(this.clock-1)}pose(e=1){let t=ld(Or,this.prev,this.now,e),i=(this.wind+(this.wind&&this.wind<Sn?e-1:0))/Sn,s=Math.max(0,Math.min(3*i,1,this.lock===3?1:3*(1-i))),r=Math.max(0,this.clock+e-1)*Bn;return{body:t,open:s,wind:this.spin,time:r,feel:this.wind?Math.sin(Math.PI*i)**2:0}}step({x:e=0,z:t=0,quiet:i=!1,use:s=!1,bell:r=!1}={}){if(this.events.length=0,this.finish)return this.events;let{root:a,actor:o,clock:c}=this,l=this.lock!==null,u=Math.hypot(e,t),h=l?0:(i?vd/2:vd)/Math.max(1,u),f=a.x,p=a.z;this.prev=this.now,this.walk=o.advance([e*h,t*h]),this.now=_r(a,o.rig.feet);let g=Math.hypot(a.x-f,a.z-p);this.travel+=g,this.speed=g/Bn,this.forceQuiet=i,this.spin+=g*.15,this.stopped=o.rig.left===0&&o.rig.elapsed===0?this.stopped+1:0;let b=md(a),m=null;this.cool>0&&this.cool--,g>1e-6?(this.remain-=g,this.remain<=0&&(this.remain+=i?1.34:2.25,this.push("step",{brass:b,quiet:i}),this.stepCount++,!i&&!this.safe&&!this.cool&&this.speed>6.1&&(m={from:[ln(a.x),ln(a.z)],budget:ln(b?22:10)},this.cool=18))):this.remain=Math.min(this.remain,.62);let d=this.closest();for(let E of this.action.step(c,{target:ft[d].mark,pressed:!l&&!!s,ready:!l&&this.reach}))E.result==="accepted"?(this.lock=d,this.wind=0,this.push("lock",{index:d})):E.result==="rejected"&&this.push("miss",{index:d});let w=this.ring(c,r);this.watching=!this.safe,this.earshot=m;let v=this.alert;this.alert=0;let x=!1;for(let E of this.eyes)xd(E,c,a,this.watching,m,w),E.collected&&(x=!0,this.push("heard",{eye:E.name,...E.collected}),this.heardAt=c),this.alert=Math.max(this.alert,E.level),E.alarm&&!this.safe&&Os[this.mode].catches&&!this.finish&&(this.caught++,this.finish="caught",this.push("caught",{eye:E.name}));return x&&this.noises++,v===0&&this.alert>0&&(this.warnings++,this.push("warning")),this.grace>0&&this.travel>0&&this.grace--,this.lock!==null&&this.stopped>0&&(this.wind++,this.spin+=Bn*5,this.wind===Sn/2&&this.push("chime",{index:this.lock}),this.wind>=Sn&&(this.lock===3?(this.finish="won",this.push("won")):(this.keys.push(this.lock),this.push("phase",{index:this.lock}),this.wind=0,this.lock=null,this.graceSpan=this.grace=156,this.closest()))),this.clock++,this.elapsed++,this.events}};var yd={west:[[-22,18],0,[-38,11],[-38,-19],1,[8,-13],[31,-13],2,[30,16],[28,19],3],middle:[[-14,16],0,[-24,9],[-10,9],[-10,-4],[-5,-12],1,[7,-11],[26,-11],2,[31,17],3],east:[[30,17],2,[31,-13],[9,-13],1,[-38,-20],[-38,10],0,[-17,18],3],north:[[-8,15],[-9,4],[-9,-6],1,[-39,-21],[-38,9],0,[-19,19],[27,18],[30,15],2,[31,17],3]};function _d(n,e,t=!1){let i=0;return()=>{for(;i<e.length;){let s=e[i],r=Number.isInteger(s),{x:a,z:o}=r?ft[s]:{x:s[0],z:s[1]},c=a-n.root.x,l=o-n.root.z,u=Math.hypot(c,l);if(r?n.keys.includes(s)||n.finish==="won":u<.1){i++;continue}let h=Math.max(.02,u);return{x:c/h,z:l/h,use:r&&u<1&&n.lock===null,quiet:t}}return{}}}function Qi(n){return typeof n=="string"&&(n==="off"||/^(0|[1-9]\d{0,2})$/.test(n)&&Number(n)<353)?n:null}function Md(n){return n==="early"?0:n==="late"?90:Qi(n)&&n!=="off"?Number(n):-1}function Wo(n){return n==="early"?"Bell at start":n==="late"?"Bell at 0.75 s":Qi(n)&&n!=="off"?"Bell \xB7 tick "+n:"No bell"}var vx=new O(1,0,0),wd=new O(0,1,0),Sd=n=>n<=0?0:n>=1?1:n*n*(3-2*n),yx=Math.PI*2;function Ed(n,e=0){let t=Sd(n.wind/Sn),i=n.keys.length+(n.lock!==null&&n.lock!==3?t:0),s=n.lock===3?t:0;return{count:i,sky:s,finish:e}}function Ad(n,{count:e=0,sky:t=0,finish:i=0},s,r=!1){let a=e+t,o=r?0:s,c=Sd(i/5.4),l=r?0:Math.sin(o*.233)*.094,u=.326+a*.61+l+c*1.41,h=-.81-a*.51+Math.sin(o*.174)*.084-c*1.29,f=.866+a*.934+l+c*1.41;n.Axis0.quaternion.setFromAxisAngle(wd,u),n.Axis1.quaternion.copy(n.Axis0.quaternion).multiply(new Gt().setFromAxisAngle(vx,h)),n.Axis2.quaternion.copy(n.Axis1.quaternion).multiply(new Gt().setFromAxisAngle(wd,f)),n.Orb.rotation.y=.053+o*.021+c*.745;let p=(a*.434+.19*c)*yx+o*.078;n.Drive0.rotation.z=p,n.Drive1.rotation.z=-p*48/33,n.Drive2.rotation.z=p*48/20}var Al=(function(){var n="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q:Odkr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq;w8Wqdbk;esezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9Uc;WFbGgocjdaocjd6EhDaicefhocbhqdnindndndnaeaq9nmbaDaeaq9RaqaDfae6Egkcsfglcl4cifcd4hxalc9WGgmTmecbhPawcjdfhsaohzinaraz9Rax6mvarazaxfgo9RcK6mvczhlcbhHinalgic9WfgOawcj;cbffhldndndndndnazaOco4fRbbaHcoG4ciGPlbedibkal9cb83ibalcwf9cb83ibxikalaoRblaoRbbgOco4gAaAciSgAE86bbawcj;cbfaifglcGfaoclfaAfgARbbaOcl4ciGgCaCciSgCE86bbalcVfaAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc7faAaCfgARbbaOciGgOaOciSgOE86bbalctfaAaOfgARbbaoRbegOco4gCaCciSgCE86bbalc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbalc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc93faAaCfgARbbaOciGgOaOciSgOE86bbalc94faAaOfgARbbaoRbdgOco4gCaCciSgCE86bbalc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbalc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc97faAaCfgARbbaOciGgOaOciSgOE86bbalc98faAaOfgORbbaoRbigoco4gAaAciSgAE86bbalc99faOaAfgORbbaocl4ciGgAaAciSgAE86bbalc9:faOaAfgORbbaocd4ciGgAaAciSgAE86bbalcufaOaAfglRbbaociGgoaociSgoE86bbalaofhoxdkalaoRbwaoRbbgOcl4gAaAcsSgAE86bbawcj;cbfaifglcGfaocwfaAfgARbbaOcsGgOaOcsSgOE86bbalcVfaAaOfgORbbaoRbegAcl4gCaCcsSgCE86bbalc7faOaCfgORbbaAcsGgAaAcsSgAE86bbalctfaOaAfgORbbaoRbdgAcl4gCaCcsSgCE86bbalc91faOaCfgORbbaAcsGgAaAcsSgAE86bbalc4faOaAfgORbbaoRbigAcl4gCaCcsSgCE86bbalc93faOaCfgORbbaAcsGgAaAcsSgAE86bbalc94faOaAfgORbbaoRblgAcl4gCaCcsSgCE86bbalc95faOaCfgORbbaAcsGgAaAcsSgAE86bbalc96faOaAfgORbbaoRbvgAcl4gCaCcsSgCE86bbalc97faOaCfgORbbaAcsGgAaAcsSgAE86bbalc98faOaAfgORbbaoRbogAcl4gCaCcsSgCE86bbalc99faOaCfgORbbaAcsGgAaAcsSgAE86bbalc9:faOaAfgORbbaoRbrgocl4gAaAcsSgAE86bbalcufaOaAfglRbbaocsGgoaocsSgoE86bbalaofhoxekalao8Pbb83bbalcwfaocwf8Pbb83bbaoczfhokdnaiam9pmbaHcdfhHaiczfhlarao9RcL0mekkaiam6mvaoTmvdnakTmbawaPfRbbhHawcj;cbfhlashiakhOinaialRbbgzce4cbazceG9R7aHfgH86bbaiadfhialcefhlaOcufgOmbkkascefhsaohzaPcefgPad9hmbxikkcbc99arao9Radcaadca0ESEhoxlkaoaxad2fhCdnakmbadhlinaoTmlarao9Rax6mlaoaxfhoalcufglmbkaChoxekcbhmawcjdfhAinarao9Rax6miawamfRbbhHawcj;cbfhlaAhiakhOinaialRbbgzce4cbazceG9R7aHfgH86bbaiadfhialcefhlaOcufgOmbkaAcefhAaoaxfhoamcefgmad9hmbkaChokabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqaombkc9:hoxekc9:hokavcj;ebf8Kjjjjbaok;cseHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhDaicefgqarfhidnaeTmbcmcsawceSEhkcbhxcbhmcbhPcbhwcbhlindnaiaD9nmbc9:hoxikdndnaqRbbgoc;Ve0mbavc;abfalaocu7gscl4fcsGcitfgzydlhrazydbhzdnaocsGgHak9pmbavawasfcsGcdtfydbaxaHEhoaHThsdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkaxasfhxcdhHavawcdtfaoBdbawasfhwcehsalhOxdkdndnaHcsSmbaHc987aHamffcefhoxekaicefhoai8SbbgHcFeGhsdndnaHcu9mmbaohixekaicvfhiascFbGhscrhHdninao8SbbgOcFbGaHtasVhsaOcu9kmeaocefhoaHcrfgHc8J9hmbxdkkaocefhikasce4cbasceG9R7amfhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhHavawcdtfaoBdbcehsawcefhwalhOaohmxekdnaocpe0mbaxcefgHavawaDaocsGfRbbgocl49RcsGcdtfydbaocz6gzEhravawao9RcsGcdtfydbaHazfgAaocsGgHEhoaHThCdndnadcd9hmbabaPcetfgHax87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHaxBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfaxBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgOaxBdlaOarBdbavawazfgwcsGcdtfaoBdbalcefcsGhOawaCfhwaxhzaAaCfhxxekaxcbaiRbbgOEgzaoc;:eSgHfhraOcsGhCaOcl4hAdndnaOcs0mbarcefhoxekarhoavawaA9RcsGcdtfydbhrkdndnaCmbaocefhxxekaohxavawaO9RcsGcdtfydbhokdndnaHTmbaicefhHxekaicdfhHai8SbegscFeGhzdnascu9kmbaicofhXazcFbGhzcrhidninaH8SbbgscFbGaitazVhzascu9kmeaHcefhHaicrfgic8J9hmbkaXhHxekaHcefhHkazce4cbazceG9R7amfgmhzkdndnaAcsSmbaHhsxekaHcefhsaH8SbbgicFeGhrdnaicu9kmbaHcvfhXarcFbGhrcrhidninas8SbbgHcFbGaitarVhraHcu9kmeascefhsaicrfgic8J9hmbkaXhsxekascefhskarce4cbarceG9R7amfgmhrkdndnaCcsSmbashixekascefhias8SbbgocFeGhHdnaocu9kmbascvfhXaHcFbGhHcrhodninai8SbbgscFbGaotaHVhHascu9kmeaicefhiaocrfgoc8J9hmbkaXhixekaicefhikaHce4cbaHceG9R7amfgmhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfazBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgXazBdlaXarBdbavawaOcz6aAcsSVfgwcsGcdtfaoBdbawaCTaCcsSVfhwalcefcsGhOkaqcefhqavc;abfaOcitfgOarBdlaOaoBdbavc;abfalasfcsGcitfgraoBdlarazBdbawcsGhwalaHfcsGhlaPcifgPae6mbkkcbc99aiaDSEhokavc;aef8Kjjjjbaok:flevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;oiliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabaiavcefciGfcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:OhDxekcjjjj94hDkabaiavciGfgkcd7cetfaD87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:OhDxekcjjjj94hDkabaiavcufciGfcetfaD87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohvxekcjjjj94hvkabakcetfav87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklzNbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q:6dkr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq:p9sqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk:N8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhlaicefhodnaeTmbadTmbalc;WFbGglcjdalcjd6EhwcbhDinawaeaD9RaDawfae6Egqcsfglc9WGgkci2hxakcethmalcl4cifcd4hPabaDad2fhsakc;ab6hzcbhHincbhOaohAdndninaraA9RaP6meavcj;cbfaOak2fhCaAaPfhocbhidnazmbarao9Rc;Gb6mbcbhlinaCalfhidndndndndnaAalco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklbaoczfhokdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklzaoczfhokdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklaaoczfhokdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WaoclfaYpQbfaXc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WaocwfaYpQbfaXc:q:yjjbfRbbfhoxekaiaopbbbpkl8Waoczfhokalc;abfhialcjefak0meaihlarao9Rc;Fb0mbkkdnaiak9pmbaici4hlinarao9RcK6miaCaifhXdndndndndnaAaico4fRbbalcoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpkbbxikaXaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkbbaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaXaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkbbaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaXaopbbbpkbbaoczfhokalcdfhlaiczfgiak6mbkkaoTmeaohAaOcefgOclSmdxbkkc9:hoxlkdnakTmbavcjdfaHfhiavaHfpbdbhYcbhXinaiavcj;cbfaXfglpblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLalakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEalamfpblbg3cep9Ta3aQp9op9Hp9rg3alaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfhiaXczfgXak6mbkkaHclfgHad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfgDae6mbkkcbc99arao9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk::seHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhDaicefgqarfhidnaeTmbcmcsawceSEhkcbhxcbhmcbhPcbhwcbhlindnaiaD9nmbc9:hoxikdndnaqRbbgoc;Ve0mbavc;abfalaocu7gscl4fcsGcitfgzydlhrazydbhzdnaocsGgHak9pmbavawasfcsGcdtfydbaxaHEhoaHThsdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkaxasfhxcdhHavawcdtfaoBdbawasfhwcehsalhOxdkdndnaHcsSmbaHc987aHamffcefhoxekaicefhoai8SbbgHcFeGhsdndnaHcu9mmbaohixekaicvfhiascFbGhscrhHdninao8SbbgOcFbGaHtasVhsaOcu9kmeaocefhoaHcrfgHc8J9hmbxdkkaocefhikasce4cbasceG9R7amfhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhHavawcdtfaoBdbcehsawcefhwalhOaohmxekdnaocpe0mbaxcefgHavawaDaocsGfRbbgocl49RcsGcdtfydbaocz6gzEhravawao9RcsGcdtfydbaHazfgAaocsGgHEhoaHThCdndnadcd9hmbabaPcetfgHax87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHaxBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfaxBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgOaxBdlaOarBdbavawazfgwcsGcdtfaoBdbalcefcsGhOawaCfhwaxhzaAaCfhxxekaxcbaiRbbgOEgzaoc;:eSgHfhraOcsGhCaOcl4hAdndnaOcs0mbarcefhoxekarhoavawaA9RcsGcdtfydbhrkdndnaCmbaocefhxxekaohxavawaO9RcsGcdtfydbhokdndnaHTmbaicefhHxekaicdfhHai8SbegscFeGhzdnascu9kmbaicofhXazcFbGhzcrhidninaH8SbbgscFbGaitazVhzascu9kmeaHcefhHaicrfgic8J9hmbkaXhHxekaHcefhHkazce4cbazceG9R7amfgmhzkdndnaAcsSmbaHhsxekaHcefhsaH8SbbgicFeGhrdnaicu9kmbaHcvfhXarcFbGhrcrhidninas8SbbgHcFbGaitarVhraHcu9kmeascefhsaicrfgic8J9hmbkaXhsxekascefhskarce4cbarceG9R7amfgmhrkdndnaCcsSmbashixekascefhias8SbbgocFeGhHdnaocu9kmbascvfhXaHcFbGhHcrhodninai8SbbgscFbGaotaHVhHascu9kmeaicefhiaocrfgoc8J9hmbkaXhixekaicefhikaHce4cbaHceG9R7amfgmhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfazBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgXazBdlaXarBdbavawaOcz6aAcsSVfgwcsGcdtfaoBdbawaCTaCcsSVfhwalcefcsGhOkaqcefhqavc;abfaOcitfgOarBdlaOaoBdbavc;abfalasfcsGcitfgraoBdlarazBdbawcsGhwalaHfcsGhlaPcifgPae6mbkkcbc99aiaDSEhokavc;aef8Kjjjjbaok:flevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:wPliuo97eue978Jjjjjbca9Rhiaec98Ghldndnadcl9hmbdnalTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalaeSmeaipxbbbbbbbbbbbbbbbbgqpklbaiabalcdtfgdaeciGglcdtgv;8qbbdnalTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDaqp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkadaiav;8qbbskdnalTmbcbhvabhdinadczfgxaxpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;Meawaqawamp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oaoarpmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgval6mbkkalaeSmbaiaeciGgvcitgdfcbcaad9R;8kbaiabalcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;Meawaqawamp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oaoarpmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaDakp;Mearp;Keamp9oaqakp;Mearp;Keczp:Rep9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalaeSmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaDakp;Mearp;Keamp9oaqakp;Mearp;Keczp:Rep9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbheabhdinadadpbbbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbadczfhdaeclfgeav6mbkkdnavalSmbaialciGgecdtgdVcbc;abad9R;8kbaiabavcdtfgvad;8qbbdnaeTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepklbkavaiad;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz:Dbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),i=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var s=WebAssembly.validate(t)?o(e):o(n),r,a=WebAssembly.instantiate(s,{}).then(function(d){r=d.instance,r.exports.__wasm_call_ctors()});function o(d){for(var w=new Uint8Array(d.length),v=0;v<d.length;++v){var x=d.charCodeAt(v);w[v]=x>96?x-97:x>64?x-39:x+4}for(var E=0,v=0;v<d.length;++v)w[E++]=w[v]<60?i[w[v]]:(w[v]-60)*64+w[++v];return w.buffer.slice(0,E)}function c(d,w,v,x,E,T,R){var L=d.exports.sbrk,y=x+3&-4,M=L(y*E),P=L(T.length),z=new Uint8Array(d.exports.memory.buffer);z.set(T,P);var V=w(M,x,E,P,T.length);if(V==0&&R&&R(M,y,E),v.set(z.subarray(M,M+x*E)),L(M-L(0)),V!=0)throw new Error("Malformed buffer data: "+V)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},u={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},h=[],f=0;function p(d){var w={object:new Worker(d),pending:0,requests:{}};return w.object.onmessage=function(v){var x=v.data;w.pending-=x.count,w.requests[x.id][x.action](x.value),delete w.requests[x.id]},w}function g(d){for(var w="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(s)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+m.name+";"+c.toString()+m.toString(),v=new Blob([w],{type:"text/javascript"}),x=URL.createObjectURL(v),E=h.length;E<d;++E)h[E]=p(x);for(var E=d;E<h.length;++E)h[E].object.postMessage({});h.length=d,URL.revokeObjectURL(x)}function b(d,w,v,x,E){for(var T=h[0],R=1;R<h.length;++R)h[R].pending<T.pending&&(T=h[R]);return new Promise(function(L,y){var M=new Uint8Array(v),P=++f;T.pending+=d,T.requests[P]={resolve:L,reject:y},T.object.postMessage({id:P,count:d,size:w,source:M,mode:x,filter:E},[M.buffer])})}function m(d){var w=d.data;if(!w.id)return self.close();self.ready.then(function(v){try{var x=new Uint8Array(w.count*w.size);c(v,v.exports[w.mode],x,w.count,w.size,w.source,v.exports[w.filter]),self.postMessage({id:w.id,count:w.count,action:"resolve",value:x},[x.buffer])}catch(E){self.postMessage({id:w.id,count:w.count,action:"reject",value:E})}})}return{ready:a,supported:!0,useWorkers:function(d){g(d)},decodeVertexBuffer:function(d,w,v,x,E){c(r,r.exports.meshopt_decodeVertexBuffer,d,w,v,x,r.exports[l[E]])},decodeIndexBuffer:function(d,w,v,x){c(r,r.exports.meshopt_decodeIndexBuffer,d,w,v,x)},decodeIndexSequence:function(d,w,v,x){c(r,r.exports.meshopt_decodeIndexSequence,d,w,v,x)},decodeGltfBuffer:function(d,w,v,x,E,T){c(r,r.exports[u[E]],d,w,v,x,r.exports[l[T]])},decodeGltfBufferAsync:function(d,w,v,x,E){return h.length>0?b(d,w,v,u[x],l[E]):a.then(function(){var T=new Uint8Array(d*w);return c(r,r.exports[u[x]],T,d,w,v,r.exports[l[E]]),T})}}})();var Tl=n=>new URL("./workshop/"+n,import.meta.url).href;async function Td(n){let e=await fetch(Tl(n+".bin"));if(!e.ok)throw Error("Missing "+n);let t=await e.arrayBuffer();return await Al.ready,_x(t)}function _x(n){let e=new DataView(n).getUint32(0,!0),t=JSON.parse(new TextDecoder().decode(new Uint8Array(n,4,e)));if(t.version!==1||t.stride!==24)throw Error("Unknown model");let i=4+e;function s(o,c,l,u){let h=new Uint8Array(o*c);return Al.decodeGltfBuffer(h,o,c,new Uint8Array(n,i,l),u),i+=l,h}let r={},a={};for(let o of t.groups){let{count:c,tri:l,streams:u,pos:h,uv:f,key:p}=o,g=s(c,24,u[0],"ATTRIBUTES"),b=new Int16Array(g.buffer),m=s(l*3,4,u[1],"TRIANGLES"),d=new Float32Array(c*3),w=new Float32Array(c*3),v=new Float32Array(c*2),x=new Uint8Array(c*4),E=new Uint8Array(c*4),T=new Uint8Array(c*2);for(let y=0;y<c;y++){let M=y*24,P=y*12,z=b[P+5]/32767,V=b[P+6]/32767,W=1-Math.abs(z)-Math.abs(V),D=W<0?(1-Math.abs(V))*(z>=0?1:-1):z,k=W<0?(1-Math.abs(z))*(V>=0?1:-1):V,q=1/Math.sqrt(D*D+k*k+W*W);w[3*y]=D*q,w[3*y+1]=k*q,w[3*y+2]=W*q;for(let F=0;F<3;F++)d[3*y+F]=b[P+F]/h[F];for(let F=0;F<2;F++)v[2*y+F]=b[P+3+F]/f[F],T[2*y+F]=g[M+14+F];for(let F=0;F<4;F++)x[4*y+F]=g[M+16+F],E[4*y+F]=g[M+20+F]}let R=new on;R.setAttribute("position",new mt(d,3)),R.setAttribute("normal",new mt(w,3)),R.setAttribute("uv",new mt(v,2)),R.setAttribute("pigment",new mt(x,4,!0)),R.setAttribute("skin",new mt(T,2,!1)),R.setAttribute("rays",new mt(E,4,!0));let L=new Uint32Array(m.buffer);R.setIndex(new mt(c<65535?new Uint16Array(L):L,1)),R.computeBoundingSphere(),r[p]=R,a[p]=o.origin}if(i!==n.byteLength)throw Error("Truncated model");return{parts:r,pivots:a,sockets:t.sockets}}function Bs(n,e){let t={},i=new qn;for(let[s,r]of Object.entries(n.parts)){let a=new kt(r,typeof e=="function"?e(s):e);a.position.fromArray(n.pivots[s]),a.name=s,i.add(a),t[s]=a}return{root:i,pieces:t,pivots:n.pivots,sockets:n.sockets}}var Rl=`uniform sampler2D castA,castB;
uniform mat4 clipA,clipB;
uniform mat3 axisA,axisB;
uniform vec4 unitA,unitB;
uniform float shadow;

// Two deterministic area-uniform spirals. Radii use sqrt((i+.18)/count).
const vec2 probes[8]=vec2[](
 vec2(0.15000,0.00000),
 vec2(-0.28319,0.25943),
 vec2(0.04564,-0.52002),
 vec2(0.38361,0.50035),
 vec2(-0.71179,-0.12591),
 vec2(0.67895,-0.43189),
 vec2(-0.22817,0.84879),
 vec2(-0.43665,-0.84074));
const vec2 disk[22]=vec2[](
 vec2(0.09045,0.00000),
 vec2(-0.17077,0.15644),
 vec2(0.02752,-0.31358),
 vec2(0.23132,0.30172),
 vec2(-0.42923,-0.07592),
 vec2(0.40942,-0.26044),
 vec2(-0.13759,0.51184),
 vec2(-0.26331,-0.50698),
 vec2(0.57277,0.20917),
 vec2(-0.59710,0.24647),
 vec2(0.28832,-0.61612),
 vec2(0.21335,0.68019),
 vec2(-0.64378,-0.37308),
 vec2(0.75596,-0.16619),
 vec2(-0.46173,0.65677),
 vec2(-0.10675,-0.82377),
 vec2(0.65575,0.55267),
 vec2(-0.88294,0.03651),
 vec2(0.64436,-0.64122),
 vec2(-0.04313,0.93272),
 vec2(-0.61364,-0.73534),
 vec2(0.97242,0.13084));

// Convert a tap to light-view centimetres. Estimate the receiving plane
// at the chosen texel centre instead of shifting every tap equally.
float gapAt(sampler2D dep,vec3 ax,vec2 slope,vec2 offset,vec4 units) {
 vec2 uv=ax.xy+offset/units.x;
 vec2 tap=(floor(uv*units.w)+.5)/units.w;
 float h=textureLod(dep,tap,0.).r;
 return units.y*(ax.z-h)+dot(slope,(tap-ax.xy)*units.x);
}

float softShadow(sampler2D dep,mat4 clip,mat3 axis,vec4 units,vec3 p,vec3 n){
 float stepCm=units.x/units.w;
 vec3 ax=.5+.5*(clip*vec4(p+n*(.63*stepCm),1.)).xyz;
 vec2 border=abs(ax.xy-.5);
 if(max(border.x,border.y)>.48||ax.z<=0.||ax.z>=1.)return 1.;
 vec3 viewN=axis*n;
 if(viewN.z<.001)return 1.;
 vec2 slope=viewN.xy/max(viewN.z,.25);
 float width=.32*stepCm;
 float meanBlock=0.,w=0.;
 for(int i=0;i<8;i++){
   float dz=gapAt(dep,ax,slope,probes[i]*units.z*2.15,units);
   float weight=smoothstep(width,2.5*width,dz);
   meanBlock+=min(4.,max(dz,0.))*weight;
   w+=weight;
 }
 float r=max(1.02*stepCm,units.z*meanBlock/max(w,.01));
 float sum=0.;
 for(int i=0;i<22;i++){
   float dz=gapAt(dep,ax,slope,disk[i]*r,units);
   sum+=smoothstep(width,2.5*width,dz);
 }
 return 1.-sum/22.;
}

vec2 penumbra(vec3 p,vec3 n){
 vec2 d=p.xz-insect.xy;
 if(shadow<=0.||dot(d,d)>52.||p.y>3.8)return vec2(1.);
 return mix(vec2(1.),vec2(softShadow(castA,clipA,axisA,unitA,p,n),
                            softShadow(castB,clipB,axisB,unitB,p,n)),shadow);
}
`;function Rd(n,e){let s=new Ps(-7,7,7,-7,.1,28.1);s.layers.set(1);let r=new Pt(1,1,{type:Ot,format:Ct,minFilter:Nt,magFilter:Nt,depthTexture:new Jn(1,1,xn)});r.depthTexture.minFilter=r.depthTexture.magFilter=Nt,n["cast"+e]={value:r.depthTexture},n["clip"+e]={value:new it},n["axis"+e]={value:new Le},n["unit"+e]={value:new He(14,28,0,1)};function a(o,c,l,u,h,f){r.width!==f&&r.setSize(f,f),s.position.copy(l).addScaledVector(u,14),s.lookAt(l),s.updateMatrixWorld(),n["clip"+e].value.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n["axis"+e].value.setFromMatrix4(s.matrixWorldInverse),n["unit"+e].value.set(14,28,h,f),o.setRenderTarget(r),o.render(c,s)}return{target:r,draw:a}}var wx=new O(.49,.87,-.82).normalize(),qo=class{constructor(e){this.key=Rd(e,"A"),this.sky=Rd(e,"B"),this.depth=new Rs({side:gn,colorWrite:!1}),this.center=new O,this.axis=new O,this.n=512,this.mode=e.shadow={value:1}}draw(e,t,i){if(this.mode.value<=0)return;let s=t.overrideMaterial;t.overrideMaterial=this.depth,this.center.set(i.x,1,i.z);let r=this.axis.set(-17,28,10).sub(this.center).length();this.key.draw(e,t,this.center,this.axis.normalize(),4.8/r,this.n),this.sky.draw(e,t,this.center,wx,.115,this.n),t.overrideMaterial=s}};var zs=`#ifndef ACTOR
// Corner clipping on a horizontal receiver. Touching an edge does not enter the open box.
bool covered(vec2 at,vec2 ray) {
 vec2 end=at+ray;
 vec2 lo=min(at,end),hi=max(at,end);
 vec2 dir=vec2(abs(ray.x)<1.e-9?1.e-9:ray.x, abs(ray.y)<1.e-9?1.e-9:ray.y);
 vec2 inv=1./dir;
 for(int j=0;j<COVERS;j++) {
   vec4 box=obstacles[j];
   if(hi.x<=box.x||lo.x>=box.z||hi.y<=box.y||lo.y>=box.w)continue;
   vec2 t0=(box.xy-at)*inv;
   vec2 t1=(box.zw-at)*inv;
   vec2 start=min(t0,t1),finish=max(t0,t1);
   if(max(start.x,start.y)<min(finish.x,finish.y))return true;
 }
 return false;
}

float sector(vec2 point,vec4 bird,vec4 info,out vec2 local){
 vec2 d=point-bird.xy;
 local=vec2(dot(d,bird.zw),dot(d,vec2(-bird.w,bird.z)));
 float edge=local.x*sqrt(1.-info.y*info.y)-abs(local.y)*info.y;
 return min(edge,info.x-length(d));
}

vec3 warning(vec2 point,float pixel,out vec2 rule){
 vec3 lum=vec3(0.);
 rule=vec2(0.);
 for(int i=0;i<2;i++) {
   vec4 info=theatre[i];
   vec4 bird=birds[i];
   vec2 local;
   float dst=sector(point,bird,info,local);
   if(info.w<=0.||dst< -pixel||covered(bird.xy,point-bird.xy))continue;
   float amount=smoothstep(-pixel,pixel,dst);
   float range=length(local);
   rule[i]=step(0.,dst);
   float blink=1.+.085*sin(3.*seconds+float(i));
   vec3 hue=mix(vec3(1.,.327,.046),vec3(1.,.044,.02),smoothstep(0.,.65,info.z));
   float shape=1.-smoothstep(.0,info.x*1.11,range);
   float edge=lineAt(dst,.086,.053,pixel);
   float small=lineAt(dst,.31,.023,pixel)*.65;
   float lines=lineAt(info.x-range,.87,.074,pixel)*.45;
   float stripe=1.-smoothstep(.15,.8,abs(local.y));
   float fraction=local.y/max(local.x,.081);
   float front=lineAt(info.x-range,.402,.047,pixel);
   float notches=1.-smoothstep(.102,.22,abs(fract(.5+fraction*31.4)-.5));
   float ring=front*notches*1.62;
   float brush=.68+.32*cos(6.6*fraction+.31*sin(.7*range));
   float fog=amount*(.143+shape*.504+stripe*.051)*brush;
   float inner=lineAt(dst,.237,.32,pixel)*.084;
   lum+=hue*(fog+amount*(edge*1.76+inner+small+lines+ring))*blink;
 }
 return lum;
}
#endif
`;var Cd=`uniform sampler2D occlusion;
uniform float night;
uniform float localLight;

float crossbar(float u,float width,float split,float aa) {
 float q=abs(mod(u+width*.5,width)-.5*width);
 return 1.-smoothstep(split-aa,split+aa,q);
}

// Soft bars across the desk suggest a window outside the camera frustum.
float sash(vec3 p){
 vec2 q=p.xz-vec2(.49,-.82)*p.y/.87;
 q=mat2(.922,.387,-.387,.922)*q+vec2(8.9,2.4);
 float bars=max(crossbar(q.x,19.,1.13,1.78),crossbar(q.y,27.,1.94,1.94));
 float muntin=max(crossbar(q.x+2.31,9.5,.63,1.),crossbar(q.y+2.9,13.5,.56,1.));
 return 1.-bars*.76-muntin*(1.-bars)*.38;
}

vec3 closeLight(Pigment m,vec3 P,vec3 N,vec3 V,vec3 R,vec3 origin,float radius,vec3 power) {
 vec3 dir=origin-P;
 float mag2=max(1.,dot(dir,dir));
 return illuminate(m,N,V,R,dir*inversesqrt(mag2),min(.49,radius*inversesqrt(mag2)),power/(mag2+radius*radius));
}

vec3 lanterns(Pigment m,vec3 P,vec3 N,vec3 V,vec3 R){
 vec3 warm=vec3(1.,.438,.16);
 float flame=1.+.018*sin(4.8*seconds)+.007*sin(10.*seconds+.41);
 vec3 a=closeLight(m,P,N,V,R,vec3(-40.,13.,-30.),4.2,warm*470.*flame);
 vec3 b=closeLight(m,P,N,V,R,vec3(51.72,9.,16.),3.8,warm*316.);
 vec3 c=closeLight(m,P,N,V,R,vec3(0.,24.,-55.),5.3,mix(vec3(.32,.65,1.),vec3(1.,.81,.46),orb)*(148.+918.*orb));
 return (a+b+c)*localLight;
}
`;var Pd=`uniform sampler2D twist;
uniform vec2 yaw;
uniform float castTurn;

vec3 lossAt(vec2 d,float heading,float row) {
  float edge=max(abs(d.x),abs(d.y));
  if(edge>=16.||castTurn<=0.)return vec3(0.);
  // Wrap in units of a full revolution. Never let the sampler cross a tile.
  float phase=fract((castTurn<.5?0.:heading)*.15915494309189535)*8.;
  float a=floor(phase);
  float b=mod(a+1.,8.);
  vec2 q=clamp(d/32.+.5,vec2(.5/128.),vec2(127.5/128.));
  vec3 A=textureLod(twist,(q+vec2(a,row))/vec2(8.,2.),0.).rgb;
  vec3 B=textureLod(twist,(q+vec2(b,row))/vec2(8.,2.),0.).rgb;
  return mix(A,B,fract(phase))*(1.-smoothstep(14.75,16.,edge));
}
`;var Id=`#ifndef ACTOR
uniform sampler2D dials;
uniform vec3 home;
uniform vec4 moons[3];
uniform vec4 birds[2];
uniform vec4 theatre[2];
uniform float brass;
uniform float skyGlow;
uniform vec4 obstacles[COVERS];
uniform float guidance;

float lineAt(float x,float p,float halfWidth,float aa) {
 return 1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(x-p));
}
float diskAt(float x,float limit,float aa) {
 return 1.-smoothstep(limit-aa,limit+aa,x);
}

vec3 metalHue(float value){
 return mix(vec3(.34,.106,.032),vec3(.92,.64,.29),sat(value));
}

float printAt(vec2 q,vec2 origin,float side,vec2 dx,vec2 dy){
 vec2 wh=vec2(2048.,3072.);
 vec2 uv=(origin+side*(q*.5+.5))/wh;
 vec2 a=dx*.5*side/wh,b=dy*.5*side/wh;
 return textureGrad(dials,uv,a,b).r;
}

// A face is recessed into the walking surface. Rims, grooves, enamel and turned
// lines change the light response without adding an obstacle under the pads.
void face(vec2 delta,float scale,float number,float power,float brassEdge,
      vec3 dx,vec3 dy,vec3 wear,float pixel,inout vec3 color,inout vec3 N,
      inout float metal,inout float rough,inout float coat,inout vec3 emit) {
 vec2 q=delta/scale;
 float r=length(q);
 float aa=max(.0003,pixel/scale);
 bool sky=number<0.;
 bool trap=number>3.;
 vec2 radial=q/max(.002,r);
 vec2 dx2=dx.xz/scale,dy2=dy.xz/scale;
 float mask=printAt(q,sky?vec2(0.):vec2(trap?1024.:0.,2048.),sky?2048.:1024.,dx2,dy2);
 float u=atan(q.x,-q.y);
 float turned=sin(1320.*r)*exp(-560.*aa);
 vec2 groove=vec2(dot(q,q),u*.17);
 vec3 scuff=textureGrad(patina,groove,vec2(2.*dot(q,dx2),dot(radial.yx*vec2(-1.,1.),dx2)*.17/max(.03,r)),
     vec2(2.*dot(q,dy2),dot(radial.yx*vec2(-1.,1.),dy2)*.17/max(.03,r))).rgb;
 float casing=lineAt(r,.968,.024,aa)+lineAt(r,.889,.015,aa)+lineAt(r,.712,.008,aa);
 float brassBody=trap?1.:sky?lineAt(r,.525,.096,aa)*.48:lineAt(r,.888,.078,aa)*.79;
 float depth=trap?.49:sky?.7:.84;
 float bands=clamp(casing+brassBody,0.,1.);
 float rim=lineAt(r,.994,.009,aa)+lineAt(r,.943,.004,aa);
 float gleam=sat(.75+.29*(wear.r-.5)+.32*(scuff.g-.5));
 float polish=sat(bands+casing*.45);
 float pearl=0.;
 float line=mask;
 vec3 ground=vec3(.006,.023,.043);
 vec3 gold=metalHue(gleam);
 if(sky){
   ground=mix(vec3(.006,.016,.026),vec3(.013,.05,.073),.74+.25*cos(PI*r*11.));
   float arabesque=lineAt(r,.496,.066,aa);
   ground*=1.-arabesque*.62;
   bands*=1.-arabesque*.8;
   line*=1.-arabesque*.36;
   pearl=lineAt(r,.80,.069,aa)*.6;
   emit+=vec3(.36,1.,.91)*power*(.4*lineAt(r,.657,.006,aa)+mask)*2.7;
 } else if(trap){
   ground=vec3(.142,.048,.018);
   bands=clamp(.39+.53*casing-.19*lineAt(r,.662,.069,aa)+.06*cos(8.*u),.05,.8);
   line*=.76;
   rim+=lineAt(r,.918,.006,aa)+lineAt(r,.854,.006,aa);
 } else {
   ground=mix(vec3(.014,.042,.063),vec3(.002,.013,.018),diskAt(r,.54,aa));
   float inner=diskAt(r,.35,aa);
   if(number<.5)inner*=1.-diskAt(length(q+vec2(.161,.072)),.339,aa);
   else if(number<1.5)inner*=smoothstep(-aa,aa,q.x);
   pearl=inner;
   line=max(line,inner);
   float beacon=lineAt(r,.536,.011,aa)+lineAt(r,.962,.009,aa)*.59;
   vec3 hue=mix(vec3(.34,.925,1.),vec3(1.,.64,.22),sat(power));
   float lit=(.8+.2*sin(seconds*2.6+number*2.))*guidance;
   emit+=hue*(inner*(1.7+.9*lit)+beacon*(.42+lit)+.2*lineAt(r,.67,.09,aa)*mask)*(1.-sat(power)*.72);
   emit+=hue*inner*max(0.,power-1.)*3.2;
   // Brass has priority wherever the rim of a key overlaps an audible round.
   bands=max(bands,brassEdge*.39);
   rim+=lineAt(r,.81,.009,aa);
 }
 float specLine=sat(line+.72*casing);
 vec3 core=mix(ground,gold*.81,sat(bands*(trap?.74:1.)));
 core*=max(.2,1.+.29*(wear.r-.5)+.108*turned+.27*(scuff.r-.5));
 vec3 inlay=mix(metalHue(.91),vec3(.83,.86,.72),pearl);
 vec3 paint=mix(core,inlay,line*.91);
 paint*=1.-.8*sat(rim);
 float edge=diskAt(r,.999,aa);
 color=mix(color,paint,edge);
 rough=mix(rough,clamp(depth*.53+.041+.14*(scuff.r-.5)+.079*(wear.r-.5)+.1*wear.b-.087*specLine,.165,.68),edge);
 metal=mix(metal,sat((trap?.88:.3)+bands*.61+line*.72-.52*pearl),edge);
 coat=mix(coat,trap?.19:.66,edge);
 float bump=0.;
 float hinges[4]=float[](.986,.946,.884,.709);
 for(int k=0;k<4;k++){
   float h=r-hinges[k];
   bump+=clamp(h/.008,-1.,1.)*lineAt(h,0.,.008,aa);
 }
 vec2 slope=(bump*.5+turned*.021+(scuff.g-.5)*.045)*radial;
 N=normalize(mix(N,vec3(slope.x,1.,slope.y),edge));
}

void dial(vec3 dx,vec3 dy,vec3 wear,inout vec3 base, inout vec3 N,
            inout float metal,inout float rough, inout float coat, inout vec3 emit) {
 float pixel=max(.001,.55*(length(dx.xz)+length(dy.xz)));
 vec2 p=vP.xz;
 vec2 c=p-home.xy;
 if(length(c)<home.z+pixel){
   face(c,home.z,-1.,skyGlow,0.,dx,dy,wear,pixel,base,N,metal,rough,coat,emit);
   return;
 }
 float brassEdge=0.;
 for(int i=0;i<2;i++){
   c=p-birds[i].xy;
   float d=length(c);
   if(d<brass+pixel){
     face(c,brass,4.,0.,0.,dx,dy,wear,pixel,base,N,metal,rough,coat,emit);
     brassEdge=diskAt(d,brass,pixel);
   }
 }
 for(int i=0;i<3;i++){
   c=p-moons[i].xy;
   float r=moons[i].z;
   if(length(c)<r+pixel){
     face(c,r,float(i),moons[i].w,brassEdge,dx,dy,wear,pixel,base,N,metal,rough,coat,emit);
   }
 }
 for(int i=0;i<2;i++){
   float d=length(p-birds[i].xy);
   float rim=lineAt(d,brass-.064,.049,pixel);
   base=mix(base,vec3(.86,.54,.21),rim);
   emit+=vec3(.46,.26,.12)*rim*.34;
 }
}
#endif
`;var qt=n=>({value:n}),Rx=[0,1];function Dd(){let n=ht.home;return{home:qt(new O(n.x,n.z,n.radius)),brass:qt(ht.brass),skyGlow:qt(0),finale:qt(0),motion:qt(1),playerLight:qt(1),stillness:qt(new He),windSpot:qt(new He(0,0,-1,0)),soundAt:qt(new He(0,0,-1,0)),guidance:qt(1),watch:qt(1),moons:qt(ht.phases.map(t=>new He(t.x,t.z,t.radius,0))),birds:qt(ht.eyes.map(t=>new He(t.x,t.z,Math.sin(t.angle*Dt),-Math.cos(t.angle*Dt)))),theatre:qt(ht.eyes.map(t=>new He(t.reach,Math.cos(t.spread*Dt),0,0))),obstacles:qt(Nn.map(t=>new He(...t)))}}function Ld(n,e){let t=2*e.wind/Sn;n.stillness.value.set(e.alert,e.forceQuiet?1:0,e.safe?1:0,e.grace/e.graceSpan);let i=e.bell,s=i?e.clock-1-i.at:-120;n.soundAt.value.set(i?.x??0,i?.z??0,s/gt.delay,(s-gt.delay)/gt.period);let r=e.lock===null?null:e.lock===3?ht.home:ht.phases[e.lock];n.windSpot.value.set(r?.x??0,r?.z??0,r?e.wind/Sn:-1,r?.radius??0);for(let a=0;a<3;a++)n.moons.value[a].w=e.keys.includes(a)?1:e.lock===a?Math.min(t*1.6,2.3-t*.65):0;n.skyGlow.value=e.lock===3?Math.min(1,t):e.keys.length===3?.36:0;for(let a of Rx){let o=e.eyes[a];n.birds.value[a].set(o.x,o.z,o.fx,o.fz);let c=n.theatre.value[a];c.z=o.level,c.w=e.watching?1:0}}var Xo=n=>n<=0?0:n>=1?1:n*n*(3-2*n);function Cx(n,e,t=!1){let i=(n-gt.delay)/gt.period,s=gt.count-1,r=Xo((e-4.8)/1.8)*Xo((s+1.06-i)/.71),a=0;if(!t&&n>=0&&i>=-.24&&i<=s+.5){let o=(i-Math.round(i))*gt.period;a=o<0?Xo(1+o/15):Xo(1-o/24)}return{size:n<0?0:r,stroke:.151*a}}function Fd(n,e,t){let{root:i,pieces:s,pivots:r}=n,{x:a,y:o}=e.insect.value,c=e.soundAt.value,{size:l,stroke:u}=Cx(t,Math.hypot(c.x-a,c.y-o),!e.motion.value);e.bellSize.value=l,i.visible=l>.001,i.visible&&(i.position.set(c.x,0,c.y),i.scale.setScalar(l),s.Stem.position.y=r.Stem[1]-u)}var Nd=`
varying vec2 tx;
uniform vec2 pixels;
uniform vec4 optics;
uniform vec2 limit;
uniform sampler2D linearDepth;

float coc(vec2 at){
 float t=texture2D(linearDepth,at).r;
 float z=(optics.x*optics.y)/(optics.y+(optics.x-optics.y)*t);
 float delta=z-optics.z;
 float difference=sign(delta)*max(abs(delta)-limit.y,0.);
 return clamp(optics.w*difference/z,-limit.x,limit.x);
}
`,Ud=Nd+`
uniform sampler2D src;
void main(){
 vec2 d=.5/pixels;
 vec2 a=tx-d,b=tx+d,c=tx+vec2(d.x,-d.y),e=tx+vec2(-d.x,d.y);
 vec4 radii=vec4(coc(a),coc(b),coc(c),coc(e));
 float low=min(min(radii.x,radii.y),min(radii.z,radii.w));
 float high=max(max(radii.x,radii.y),max(radii.z,radii.w));
 // Never mix radiance from an in-focus wire into a distant bright background.
 float best=abs(low)>abs(high)?low:high;
 vec4 keep=1.-smoothstep(vec4(.37),vec4(1.4),abs(radii-best));
 vec3 sum=keep.x*texture2D(src,a).rgb+keep.y*texture2D(src,b).rgb+
          keep.z*texture2D(src,c).rgb+keep.w*texture2D(src,e).rgb;
 gl_FragColor=vec4(sum/dot(keep,vec4(1.)),best);
}`,kd=`
varying vec2 tx;
uniform sampler2D plate;
uniform vec2 pixels;
void main(){
 float nearest=0.;
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
   nearest=min(nearest,texture2D(plate,tx+vec2(float(i),float(j))*2./pixels).a);
 }
 gl_FragColor=vec4(-nearest,0.,0.,1.);
}`,Od=`
varying vec2 tx;
uniform sampler2D tiles;
uniform vec2 pixels;
uniform vec2 limit;
void main(){
 float maxRadius=0.;
 for(int i=-5;i<=5;i++)for(int j=-5;j<=5;j++){
   vec2 v=vec2(float(i),float(j));
   float r=texture2D(tiles,tx+v*8./pixels).r;
   float take=step(length(v)*4.-6.,r);
   maxRadius=max(maxRadius,take*r);
 }
 gl_FragColor=vec4(maxRadius,0.,0.,1.);
}`;function Cl(n){let e=Array.from({length:n},(t,i)=>{let s=(i+.5)*Math.PI*(3-Math.sqrt(5)),r=Math.sqrt((i+.5)/n);return"vec2("+(r*Math.cos(s)).toFixed(6)+","+(r*Math.sin(s)).toFixed(6)+")"});return"#define POINTS "+n+`
const vec2 offset[POINTS]=vec2[](`+e.join(",")+`);

varying vec2 tx;
uniform sampler2D plate;
uniform sampler2D spreadMap;
uniform vec2 pixels;
void main(){
 vec4 centre=texture2D(plate,tx);
 float foreground=texture2D(spreadMap,tx).r;
 float background=max(centre.a,0.);
 vec3 summation=centre.rgb;
 float nearAmount=0.;
 vec2 stride=2./pixels;
 if(background>.45) {
   // A sparse disc can turn bright details into a ring of copies.
   // Integrate a footprint comparable to the typical spacing between samples.
   float lod=max(0.,log2(1.45*background/sqrt(float(POINTS))));
   vec4 accum=vec4(.33*centre.rgb,.33);
   for(int i=0;i<POINTS;i++) {
     vec2 shift=offset[i]*background;
     vec4 s=textureLod(plate,tx+shift*stride,lod);
     float keep=smoothstep(-.6,.7,s.a-length(shift));
     keep*=1.-smoothstep(.14,.46,(background-s.a)/background);
     accum+=vec4(s.rgb,1.)*keep;
   }
   summation=accum.rgb/accum.a;
 }
 float radius=max(foreground,-centre.a);
 if(radius>.45) {
   vec4 accum=vec4(0.);
   for(int i=0;i<POINTS;i++){
     vec2 shift=offset[i]*radius;
     vec4 s=textureLod(plate,tx+shift*stride,0.);
     float keep=smoothstep(-.7,.7,-s.a-length(shift))*smoothstep(.16,.64,-s.a);
     // Each foreground point spreads across its own disk.
     float w=radius/max(1.25,-s.a);
     accum+=vec4(s.rgb,1.)*keep*min(w*w,6.);
   }
   if(accum.a>0.){
     nearAmount=min(1.,accum.a/float(POINTS)*1.14);
     nearAmount=max(nearAmount,smoothstep(.74,2.4,-centre.a));
     summation=mix(summation,accum.rgb/accum.a,nearAmount);
   }
 }
 gl_FragColor=vec4(summation,nearAmount);
}`}var Bd=`
varying vec2 tx;
uniform sampler2D previous;
uniform vec2 d;
// Gentle low-pass before reducing the resolution. Limit extreme isolated energy.
void main(){
 vec3 col=texture2D(previous,tx).rgb*4.;
 col+=2.*(texture2D(previous,tx+vec2(d.x,0.)).rgb+texture2D(previous,tx-vec2(d.x,0.)).rgb+
          texture2D(previous,tx+vec2(0.,d.y)).rgb+texture2D(previous,tx-vec2(0.,d.y)).rgb);
 col+=texture2D(previous,tx+d).rgb+texture2D(previous,tx-d).rgb+
      texture2D(previous,tx+vec2(d.x,-d.y)).rgb+texture2D(previous,tx+vec2(-d.x,d.y)).rgb;
 col*=.0625;
 gl_FragColor=vec4(col/(1.+max(col.r,max(col.g,col.b))*.018),1.);
}`,zd=Nd+`
#include <tonemapping_pars_fragment>
uniform float curve,saturation,contrast,exposure,grain,bloom,falloff;
uniform sampler2D src,soft,haze0,haze1,haze2,haze3,haze4;
uniform float inspect;
vec3 printColor(vec3 c){
 c=max(c,vec3(0.));
 if(curve<.5)c=ACESFilmicToneMapping(c);
 else if(curve<1.5)c=AgXToneMapping(c);
 else c=NeutralToneMapping(c);
 float y=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(y),c,saturation);
 c=pow(max(c,vec3(0.)),vec3(contrast));
 return linearToOutputTexel(vec4(c,1.)).rgb;
}
float noise(vec2 pos){return fract(52.982*fract(dot(pos,vec2(.06711,.005837))));}
void main(){
 vec3 col=texture2D(src,tx).rgb;
 if(optics.w>0.){
   vec4 blurred=texture2D(soft,tx);
   float radius=coc(tx);
   float strength=smoothstep(.37,1.42,abs(radius));
   col=mix(col,blurred.rgb,max(strength,blurred.a));
   if(inspect>0.)col=vec3(max(0.,-radius),1.-strength,max(0.,radius))*.35;
 }
 if(bloom>0.) {
   vec3 glow=texture2D(haze0,tx).rgb*.24+texture2D(haze1,tx).rgb*.22
            +texture2D(haze2,tx).rgb*.21+texture2D(haze3,tx).rgb*.18
            +texture2D(haze4,tx).rgb*.15;
   col=mix(col,glow*vec3(1.07,.956,.91),bloom);
 }
 vec2 q=tx-.5;
 float shade=1./(1.+falloff*dot(q,q));
 col=printColor(col*exposure*shade*shade);
 col+=(noise(tx*pixels)-.5)*grain;
 gl_FragColor=vec4(col,1.);
}`;var Px=`
varying vec2 tx;
void main(){
 tx=uv;
 gl_Position=vec4(position.xy,0.,1.);
}`,bt=n=>({value:n});function es(n,e){return new It({depthWrite:!1,depthTest:!1,toneMapped:!1,uniforms:e,vertexShader:Px,fragmentShader:n})}var jo=class{constructor(e){this.renderer=e,this.present=new Vi,this.cam=new zi,this.float=e.extensions.has("EXT_color_buffer_float");let t={type:this.float?Ln:Ot,format:Ct,minFilter:Rt,magFilter:Rt,samples:0};this.target=new Pt(1,1,{...t,depthTexture:new Jn(1,1,xn)});let i=()=>new Pt(1,1,{...t,depthBuffer:!1});this.plate=i(),this.plate.texture.generateMipmaps=!0,this.plate.texture.minFilter=bn,this.soft=i(),this.tiles=i(),this.spread=i(),this.haze=Array.from({length:5},i),this.aperture=0,this.depth=0,this.focus=12,this.high=!0;let s={src:bt(this.target.texture),linearDepth:bt(this.target.depthTexture),optics:bt(new He),limit:bt(new We),pixels:bt(new We(1,1)),plate:bt(this.plate.texture),tiles:bt(this.tiles.texture),spreadMap:bt(this.spread.texture)};this.display={...s,toneMappingExposure:bt(1),curve:bt(1),contrast:bt(1.05),saturation:bt(1.08),exposure:bt(1.42),grain:bt(.008),inspect:bt(0),falloff:bt(.58),bloom:bt(.103),soft:bt(this.soft.texture)},this.haze.forEach((r,a)=>this.display["haze"+a]=bt(r.texture)),this.negative=es(Ud,s),this.tile=es(kd,s),this.fatten=es(Od,s),this.full=es(Cl(44),s),this.fast=es(Cl(17),s),this.print=es(zd,this.display),this.flare=es(Bd,{previous:bt(null),d:bt(new We)}),this.quad=new kt(new Hi(2,2),this.print),this.quad.frustumCulled=!1,this.present.add(this.quad)}size(e,t,i=0){this.renderer.setSize(e,t,!1),this.display.pixels.value.set(e,t),this.target.samples!==i&&(this.target.dispose(),this.target.samples=i),this.target.setSize(e,t);let s=(r,a)=>r.setSize(Math.max(1,Math.ceil(e/a)),Math.max(1,Math.ceil(t/a)));this.haze.forEach((r,a)=>s(r,2**(a+1))),s(this.plate,2),s(this.soft,2),s(this.tiles,8),s(this.spread,8)}pass(e,t){this.quad.material=e,this.renderer.setRenderTarget(t),this.renderer.render(this.present,this.cam)}draw(e,t){let i=this.renderer,{width:s,height:r}=this.target,a=r*.5*t.projectionMatrix.elements[5],o=this.float&&this.focus>0?this.aperture*.5*a/this.focus:0;if(this.display.optics.value.set(t.near,t.far,this.focus,o),this.display.limit.value.set(Math.min(17,r/53),this.depth),i.setRenderTarget(this.target),i.render(e,t),o>0&&(this.pass(this.negative,this.plate),this.pass(this.tile,this.tiles),this.pass(this.fatten,this.spread),this.pass(this.high?this.full:this.fast,this.soft)),this.display.bloom.value>0){let c=this.target;for(let l of this.haze)this.flare.uniforms.previous.value=c.texture,this.flare.uniforms.d.value.set(1.18/c.width,1.18/c.height),this.pass(this.flare,l),c=l}this.pass(this.print,null)}};var Vd=`attribute vec2 skin;
attribute vec4 pigment;
attribute vec4 rays;

varying vec3 vP;
varying vec3 vN;
varying vec3 localPos;
varying vec3 localN;
varying vec2 vUV;
varying vec4 vPaint;
varying vec4 vRay;
varying vec2 vType;

void main() {
 vec4 p=modelMatrix*vec4(position,1.0);
 localPos=position;
 localN=normal;
 vN=mat3(modelMatrix)*normal;
 vP=p.xyz;
 vUV=uv;
 vPaint=pigment;
 vRay=rays;
 vType=vec2(skin.x,skin.y/255.);
 gl_Position=projectionMatrix*viewMatrix*p;
}
`;var Hd=`uniform sampler2D light;
uniform sampler2D silver;
uniform float orb;
uniform sampler2D grain;
uniform sampler2D walnut;
uniform sampler2D hide;
uniform sampler2D patina;
uniform float seconds;
uniform float wings;
uniform vec4 insect;
uniform vec3 pads[6];
uniform float normalFilter;
uniform float scratch;
uniform float lamp;
uniform float watch;
uniform float sun;
uniform float ambient;
uniform float vision;
uniform float accent;
uniform float bellSize;

varying vec3 vP;
varying vec3 vN;
varying vec3 localPos;
varying vec3 localN;
varying vec2 vUV;
varying vec4 vPaint;
varying vec4 vRay;
varying vec2 vType;

#include <movement_coat>
#include <movement_lacquer>
#include <movement_metal>
#include <movement_shadow>
#include <movement_dials>
#include <movement_warning>
#include <movement_evening>
#include <movement_turning>
#include <movement_air>
#include <movement_beam>
#include <movement_signals>
#ifdef ROOM
#include <movement_backdrop>
#endif

vec3 marks(vec3 n) {
 vec3 w=sqr(n.x)*vec3(1.,0.,0.)+vec3(0.,n.y*n.y,n.z*n.z);
 w*=w;
 w/=max(.001,w.x+w.y+w.z);
 vec3 a=texture2D(patina,localPos.zy*.106).rgb;
 vec3 b=texture2D(patina,localPos.xz*.106).rgb;
 vec3 c=texture2D(patina,localPos.xy*.106).rgb;
 return a*w.x+b*w.y+c*w.z;
}

float footShade(){
 vec2 d=vP.xz-insect.xy;
 float d2=dot(d,d);
 float shadow=1.;
 if(d2<36.){
    vec2 axis=vec2(insect.z,insect.w);
    vec2 q=vec2(dot(d,axis),dot(d,vec2(-axis.y,axis.x)));
    shadow-=.78*exp(-dot(q*q,vec2(.32,.218)));
    for(int i=0;i<6;i++){
      vec2 dp=vP.xz-pads[i].xz;
      float height=max(pads[i].y-.118,0.);
      float r=.031+height*.31;
      shadow*=1.-.84*exp(-dot(dp,dp)/r)/(1.+6.*height);
    }
 }
 return shadow;
}

void main(){
 vec3 P=vP;
 if(reversal>.5&&P.y<0.)discard;
 float store=reversal>.5?clamp(P.y/64.,0.,1.):1.;
 vec3 N=normalize(vN);
 vec3 geo=N;
 vec3 V=normalize(cameraPosition-P);
 float kind=floor(vType.x+.5);
 vec3 base=toLinear(vPaint.rgb);
 float rough=vType.y;
#ifdef ROOM
 gl_FragColor=vec4(max(vec3(0.),roomShade(P,V,N,kind,base,rough)+localAir(P,V)+searchAir(P,V)),store);
 #else
 float metal=0.;
 float coat=0.;
 float film=0.;
 vec3 emit=vec3(0.);
 vec3 dx=dFdx(P),dy=dFdy(P);
 vec3 local=normalize(localN);
 float curve=dot(dFdx(geo),dFdx(geo))+dot(dFdy(geo),dFdy(geo));
 vec3 speck=marks(local);
 float ao=vRay.x;
 vec2 clearance=vRay.zw;
 float low=0.;
 vec2 signals=vec2(0.);
 vec3 wash=vec3(0.);
#ifdef ACTOR
 ao=mix(ao,vRay.y,wings);
#endif
 ao=sat(ao*vPaint.a);
 if(kind==1.||kind==11.||kind==28.){
   metal=1.;
   float wear=dot(speck-vec3(.5,.5,.04),vec3(.26,.081,.43));
   rough+=wear*scratch;
   base*=1.-.31*wear*scratch;
   N=bumpSlope(N,(speck.gb-vec2(.5,.045))*.064*scratch,localPos.xy+localPos.z*vec2(.62,.3),dx,dy);
 }else if(kind==2.||kind==9.){
   coat=kind==2.?.96:.63;
   metal=kind==2.?.18:.41;
   base*=.94+.12*speck.r;
   rough+=(speck.r-.5)*.095*scratch+speck.b*.11*scratch;
 }else if(kind==3.){
   metal=.29;
   film=310.+45.*speck.r+16.*sin(37.*dot(localPos,vec3(.63,.096,.12)));
   coat=.6;
   base*=1.08+.19*speck.r;
 }else if(kind==4.){
   emit=base*(4.8*accent);
 }else if(kind==5.||kind==20.){
   vec2 u=vUV;
   vec3 g=texture2D(grain,u).rgb;
   vec3 a=texture2D(walnut,u*1.12).rgb;
   float band=texture2D(walnut,u*2.).b;
   base*=max(.21,.98+1.47*(a.r-.5)+.92*(band-.5));
   rough+=.27*(a.g-.5)+.19*(g.b-.5);
   N=bumpSlope(N,(g.rg-.5)*.65,u,dx,dy);
   coat=.38;
 }else if(kind==6.||kind==7.){
   vec2 u=vUV;
   vec3 h=texture2D(hide,u).rgb;
   base*=max(.3,.98+.52*(h.b-.5)+.28*(speck.r-.5)+.42*speck.b);
   N=bumpSlope(N,(h.rg-.5)*(kind==6.?1.1:.31),u,dx,dy);
   rough+=(h.b-.55)*.24;
 }else if(kind==8.){
   metal=.72;
   coat=1.;
 }else if(kind==10.){
   emit=base*3.*accent*(.7+.5*speck.r);
 }
 #ifndef ACTOR
 if(kind==26.){
   vec3 moon=texture2D(silver,vUV).rgb;
   N=bumpSlope(N,(moon.gb-.5)*.67,vUV,dx,dy);
   float exposure=orb*1.55-.73;
   vec3 litBy=normalize(vec3(.971-.81*orb,.41-.07*orb,exposure));
   float phase=smoothstep(-.085,.21,dot(N,litBy));
   float material=pow(.092+moon.r,1.57);
   emit+=mix(vec3(.43,.714,1.),vec3(1.,.835,.512),orb)*material*
         (.073+phase*(.52+1.77*orb)*(.33+.67*sat(dot(N,litBy))));
   base=vec3(.017,.036,.071)*material;
   coat=.124;
 }
 if(kind==27.){
   emit=base*(1.911+4.26*orb);
   coat=1.;
 }
 if(kind==23.){
   vec2 q=vUV*2.-1.;
   float celestial=printAt(q,vec2(0.),2048.,dFdx(q),dFdy(q));
   float radial=lineAt(length(q-vec2(.49,-.19)),.376,.005,.003);
   float orbit=lineAt(length(q+vec2(.21,.16)),.502,.005,.003);
   base=mix(base*vec3(1.16,1.23,1.22),vec3(.039,.016,.005),clamp(celestial+.7*radial+.67*orbit,0.,1.));
   rough=.77;
 }
 if(kind==21.||kind==22.){
   vec2 coords=vUV*2.-1.;
   float print=printAt(coords,kind==21.?vec2(0.):vec2(0.,2048.),kind==21.?2048.:1024.,
                        dFdx(coords),dFdy(coords));
   base=mix(base,kind==21.?vec3(.97,.666,.287):vec3(.814,.46,.147),print);
   metal=.34+.6*print;
   coat=.576;
 }
 #ifdef SENTINEL
 if(kind==24.||kind==25.) {
   vec4 heat=theatre[SENTINEL];
   emit=base*heat.w*mix(vec3(1.),vec3(1.,.15,.08),heat.z)*(kind==25.?8.:3.);
   base*=.136;
   coat=1.;
 }
 #endif
 if(kind==20.){
   vec3 lightMask=texture2D(occlusion,P.xz/vec2(96.,68.)+.5).rgb;
   low=1.;
   lightMask=max(vec3(0.),lightMask-lossAt(P.xz-birds[0].xy,yaw.x,0.)-lossAt(P.xz-birds[1].xy,yaw.y,1.));
   clearance=lightMask.gb;
   ao=lightMask.r;
   dial(dx,dy,speck,base,N,metal,rough,coat,emit);
   float edge=max(.005,(length(dx.xz)+length(dy.xz))*.42);
   wash=warning(P.xz,edge,signals);
   emit+=circleLight(P.xz,edge);
   coat*=mix(1.,.58,night);
   rough+=night*.115;
   base*=mix(vec3(1.),vec3(.61,.62,.69),night);
 }
 #endif
 #include <movement_decor>
 float floorAO=1.;
#ifndef ACTOR
 if(P.y<.18)floorAO=footShade();
 if(kind==20. && bellSize>.001){
   float dBell=length(P.xz-soundAt.xy)/bellSize;
   floorAO*=.13+.87*smoothstep(.52,.96,dBell);
   emit*=smoothstep(.69,.87,dBell);
 }
#endif
 float var=min(.035,curve*.026)*normalFilter;
 rough=clamp(rough,.105,.96);
 rough=pow(min(1.,sqr(sqr(rough))+var),.25);
 vec3 R=reflect(-V,N);
 Pigment m=Pigment(mix(vec3(.044),base,metal),base*(1.-metal),rough,coat,film);
 float grating=sash(P);
 #ifdef ACTOR
 float aNight=night*.36;
 #else
 float aNight=night*(.69+.31*low);
 #endif
 float beam=mix(1.,.66,low);
 float broad=mix(1.,.86-aNight*.59,night);
 vec3 bounce=indirect(m,N,V,R,ao,ambient*broad);
 float amber=mix(1.,.72-aNight*.533,night);
 float blue=mix(1.,(.82-aNight*.581)*(.31+.69*grating),night);
 vec2 mask=penumbra(P,geo);
 vec3 key=vec3(-17.,28.,10.)-P;
 float keyD=dot(key,key);
 vec3 lit=illuminate(m,N,V,R,normalize(key),min(.32,4.8/sqrt(keyD)),vec3(1.,.70,.43)*(4360./(128.+keyD))*lamp*amber*clearance.x*mask.x);
 vec3 sky=normalize(vec3(.49,.87,-.82));
 lit+=illuminate(m,N,V,R,sky,.115,vec3(.58,.78,1.)*(3.2*sun*blue*clearance.y*mask.y));
 vec3 rim=normalize(vec3(-.91,.4,-.84));
 lit+=illuminate(m,N,V,R,rim,.075,vec3(.41,.65,.91)*.85*sun*blue*mix(.32,1.,mask.y));
 lit+=lanterns(m,P,N,V,R)*night*beam;
 #ifdef ACTOR
 float height=smoothstep(.11,1.71,P.y);
 float halo=sqr(1.-sat(dot(geo,V)));
 float colored=.021+.094*stillness.x;
 vec3 tick=chargeHue()*playerLight;
 emit+=tick*(colored*height+.013)*(halo*1.22+.12);
 if(windSpot.z>=0.){
    vec3 point=vec3(insect.x,1.83,insect.y);
    lit+=closeLight(m,P,N,V,R,point,.851,vec3(1.,.682,.262)*7.13*sin(windSpot.z*PI));
 }
 #endif
 vec3 col=(lit*mix(.16,1.,ao)+bounce)*floorAO+emit+wash*watch;
 if(vision==6.)col=vec3(signals,0.);
 #include <movement_finish>
 if(vision==1.)col=vec3(mask.x);
 if(vision==2.)col=vec3(mask.y);
 if(vision==3.)col=vec3(ao);
 if(vision==4.)col=vec3(rough);
 if(vision==5.)col=vec3(floorAO);
 gl_FragColor=vec4(max(vec3(0.),col+localAir(P,V)+searchAir(P,V)),store);
#endif
}
`;var Gd=`const float PI=3.141592654;
float sat(float x){return clamp(x,0.,1.);}
float sqr(float x){return x*x;}
float fres(float cosv){
 float x=1.-sat(cosv);
 return x*x*x*x*x;
}
vec3 toLinear(vec3 c){
 return c*(c*(.305306*c+.682171)+.012523);
}

vec3 band(vec2 uv,float level) {
 float w=1024.*exp2(-level),h=w*.5;
 vec2 p=vec2(4.,4.+1024.-w+6.*level)+vec2(w,h)*uv;
 return (exp2(texture2D(light,p/vec2(1032.,1064.)).rgb*8.)-1.)*.25;
}
vec3 studio(vec3 R,float rough){
 vec2 uv=vec2(atan(R.x,-R.z)/(PI*2.)+.5,acos(clamp(R.y,-1.,1.))/PI);
 float q=clamp(rough/.15,0.,5.999);
 vec3 result=mix(band(uv,floor(q)),band(uv,floor(q)+1.),fract(q));
 return result;
}

vec3 bumpSlope(vec3 normal,vec2 slopes,vec2 coords,vec3 dx,vec3 dy){
 vec2 a=dFdx(coords);
 vec2 b=dFdy(coords);
 vec3 u=cross(dy,normal),v=cross(normal,dx);
 vec3 U=u*a.x+v*b.x;
 vec3 V=u*a.y+v*b.y;
 float s=inversesqrt(max(max(dot(U,U),dot(V,V)),1.e-20));
 return normalize(normal+(slopes.x*U+slopes.y*V)*s);
}

struct Pigment{
 vec3 f0;
 vec3 diffuse;
 float rough;
 float coat;
 float film;
};

vec3 surfaceF(vec3 f0,float cosine,float film) {
 // Three coarse wavelength samples. The sign of the modulation rotates with optical thickness.
 if(film>0.){
   float t=sqrt(.54+.46*cosine*cosine);
   vec3 phase=vec3(.0300,.0350,.0417)*film*t;
   vec3 wave=.5+.5*cos(phase);
   f0=mix(f0,vec3(.07,.13,.145)+wave*vec3(.55,.6,.66),.68);
 }
 return mix(f0,vec3(1.),fres(cosine));
}

float spec(float a,float nh,float nl,float nv) {
 float a2=a*a;
 float m=nh*nh*(a2-1.)+1.;
 float d=a2/max(PI*m*m,1.e-9);
 float gl=nv*sqrt(nl*nl*(1.-a2)+a2);
 float gv=nl*sqrt(nv*nv*(1.-a2)+a2);
 return d*.5/max(gl+gv,1.e-5);
}

// Sphere light with the highlight moved towards the closest point on the source.
// The projected radius also broadens and renormalizes the specular lobe.
vec3 illuminate(Pigment mat, vec3 N,vec3 V,vec3 R,vec3 axis,float spread,vec3 radiance) {
 float nv=max(dot(N,V),.002);
 float nl=sat(dot(N,axis));
 vec3 off=R*max(0.,dot(R,axis))-axis;
 vec3 aim=normalize(axis+off*min(spread/max(length(off),1.e-6),1.));
 float aimed=sat(dot(N,aim));
 vec3 H=normalize(aim+V);
 float nh=sat(dot(N,H)),vh=sat(dot(V,H));
 vec3 F=surfaceF(mat.f0,vh,mat.film);
 float a=mat.rough*mat.rough;
 float w=min(1.,a+.5*spread);
 float b=mix(.018,.067,mat.rough);
 float filmWeight=mat.coat*mix(.04,1.,fres(vh));
 vec3 result=(mat.diffuse*nl*(1.-F)/PI+aimed*spec(a,nh,aimed,nv)*F*sqr(a/w))*(1.-filmWeight);
 if(mat.coat>0.)result+=aimed*filmWeight*spec(b,nh,aimed,nv)*sqr(b/(b+.5*spread));
 return radiance*result;
}

vec3 indirect(Pigment mat,vec3 N,vec3 V,vec3 R,float occ,float envWeight){
 float nv=max(dot(N,V),.002);
 vec3 f=surfaceF(mat.f0,nv,mat.film);
 vec3 upper=mix(vec3(.12,.068,.046),vec3(.235,.292,.36),sat(N.y*.54+.5));
 vec3 env=studio(R,mat.rough);
 // An environment lobe loses contrast at high roughness and around a small cavity.
 vec3 reflection=env*f*(1.-.52*mat.rough);
 float co=mat.coat*mix(.04,1.,fres(nv));
 if(mat.coat>0.)reflection=reflection*(1.-co)+studio(R,.14)*co;
 reflection*=envWeight;
 #if !defined(ACTOR) && !defined(ROOM)
 if(polish>0.&&reversal==0.&&vision==0.&&abs(vType.x-20.)<.5&&cameraPosition.y>.11){
    vec3 reflected=floorGloss(vP,V,mat.rough);
    float finish=mix(.44,.93,mat.coat);
    vec3 hit=reflected*(f*(1.-.52*mat.rough)*(1.-co)+co);
    reflection=mix(reflection,hit,finish*polish);
 }
 #endif
 vec3 diffuse=upper*mat.diffuse*(1.-f)*envWeight;
 return diffuse*occ+reflection*mix(sqr(occ),occ,.44);
}
`;var ts=n=>({value:n}),Yo=class{constructor(e,t){this.u=e,this.view=new Tt,this.point=new O,this.resolution=.56,this.max=1120,this.target=new Pt(1,1,{type:t?Ln:Ot,format:Ct,minFilter:bn,magFilter:Rt,generateMipmaps:!0,depthBuffer:!0}),this.target.texture.generateMipmaps=!0,Object.assign(e,{lacquer:ts(null),reversal:ts(0),polish:ts(.92),blurModel:ts(3),glassSlope:ts(1),projected:ts(new it),raster:ts(new O)})}draw(e,t,i,s,r){let{u:a,target:o,view:c}=this;if(a.polish.value<=0||i.position.y<=.11||a.vision.value!==0)return;let l=Math.min(this.resolution,this.max/Math.max(r.width,r.height)),u=Math.max(1,Math.round(r.width*l)),h=Math.max(1,Math.round(r.height*l));o.setSize(u,h),i.updateMatrixWorld(),c.position.copy(i.position),c.position.y*=-1,c.up.setFromMatrixColumn(i.matrixWorld,1),c.up.y*=-1,i.getWorldDirection(this.point),this.point.y*=-1,c.lookAt(this.point.add(c.position)),c.projectionMatrix.copy(i.projectionMatrix),c.projectionMatrixInverse.copy(i.projectionMatrixInverse),c.updateMatrixWorld(),a.projected.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),a.raster.value.set(1/u,1/h,.5*h*c.projectionMatrix.elements[5]);let f=s.visible;try{a.lacquer.value=null,a.reversal.value=1,s.visible=!1,e.setRenderTarget(o),e.render(t,c)}finally{s.visible=f,a.reversal.value=0,a.lacquer.value=o.texture}}};var Wd=`uniform mat4 projected;
uniform vec3 raster;
uniform sampler2D lacquer;
uniform float reversal;
uniform float polish;
uniform float glassSlope;
uniform float blurModel;

vec3 floorGloss(vec3 P,vec3 V,float rough){
 vec4 clip=projected*vec4(P,1.);
 vec2 at=.5+.5*(clip.xy/clip.w);
 float ceiling=textureLod(lacquer,at,0.).a*64.;
 float slope=glassSlope*(.004+.028*rough*rough);
 vec4 vertical=projected[1];
 vec2 screen=(vertical.xy-vertical.w*clip.xy/clip.w)/raster.xy;
 vec2 principalAxis=screen/max(.001,length(screen));
 float blur=coatWidth(ceiling,cameraPosition.y,slope,raster.z);
 vec3 result=vec3(0.);
 if(blurModel<.5)result=coatMip(lacquer,at,0.);
 else if(blurModel<1.5)result=coatMip(lacquer,at,coatWidth(6.,cameraPosition.y,slope,raster.z));
 else if(blurModel<2.5)result=coatMip(lacquer,at,blur);
 else result=coatLine(lacquer,at,raster.xy,principalAxis,blur,V.y);
 return result;
}
`;var qd=`// Glossy reflection of a horizontal plane. See references/environment.md.
// invSize is the reciprocal of the reflection size in pixels. All heights
// share units. slope is an RMS slope on ONE axis. focalPx assumes square pixels.
float coatWidth(float height, float eyeHeight, float slope, float focalPx) {
  float h = max(0.,height);
  return 2.*max(0.,slope)*focalPx*h/max(eyeHeight+h,1.e-6);
}

vec3 coatMip(sampler2D source, vec2 at, float width) {
  // Box prefilter plus bilinear reconstruction. Width is a standard deviation.
  return textureLod(source,at,log2(max(1.,2.*width))).rgb;
}

vec3 coatLine(sampler2D source, vec2 at, vec2 invSize, vec2 major,
              float width, float viewCosine) {
  // major is a unit screen-space vector in the plane of incidence.
  float minor=width*clamp(viewCosine,0.,1.);
  vec2 stepUV=major*invSize*sqrt(max(0.,(width*width-minor*minor)/3.));
  vec3 center=coatMip(source,at-stepUV,minor)+coatMip(source,at+stepUV,minor);
  vec3 sides=coatMip(source,at-3.*stepUV,minor)+coatMip(source,at+3.*stepUV,minor);
  return (.375*center+.125*sides);
}
`;var Ux=zs.slice(zs.indexOf("bool covered"),zs.indexOf("float sector")),kx=`
attribute vec4 seed;
uniform float seconds,motion,finale,reversal,vision,orb,dustSize;
uniform vec4 windSpot,insect,soundAt;
uniform vec4 birds[2],theatre[2];
uniform vec4 moons[3];
uniform float guidance;
uniform vec4 obstacles[COVERS];
${Ux}
varying vec3 color;
varying float star;

vec3 heat(vec2 p,float y) {
 float sum=0.;
 for(int i=0;i<2;i++){
   vec2 a=p-birds[i].xy;
   float distance=length(a);
   float along=dot(a,birds[i].zw);
   float u=along-distance*theatre[i].y;
   if(u<=0.||covered(birds[i].xy,a))continue;
   sum+=smoothstep(0.,.235,u)*(1.-smoothstep(15.,26.,distance))*
     (1.-smoothstep(1.,2.6,abs(y-5.+.27*along)))*theatre[i].w;
 }
 return vec3(3.,1.32,.345)*sum;
}

void main() {
 vec3 pos=vec3(0.);
 float t=seconds*motion;
 float age=fract(t*.041+seed.x);
 float k=seed.w;
 float tau=6.28318531;
 float angle=tau*seed.z;
 float diameter=0.;
 color=vec3(0.);
 star=0.;
 vec3 gold=vec3(1.,.486,.122);
 vec3 ice=vec3(.37,.873,1.);
 float light=.35+.65*seed.y;
 if(k<.5){
   // Motes near the table and a lighter band of dust near the windows.
   pos=position+.71*vec3(sin(angle+t*.32),cos(angle+t*.52),sin(t*.41-angle));
   pos.x+=1.913*cos(age*tau+seed.y);
   float fleck=.68+.32*sin(t*(.622+seed.x)+angle);
   float lamp=clamp(1.-min(length(pos-vec3(-40.,13.,-30.)),length(pos-vec3(51.,9.,16.)))/29.,0.,1.);
   float windowHue=smoothstep(6.,44.,pos.y);
   float glaze=.033+lamp*lamp*.933+windowHue*.31;
   color=(mix(gold,ice,windowHue)*glaze+heat(pos.xz,pos.y))*fleck*light;
   diameter=(.036+.116*seed.w)*(1.+windowHue*.79);
 }else if(k<1.5){
   // A spiral falls into the watch. A second wave leaves with the winding key.
   float progress=windSpot.z;
   float cycle=clamp(progress*1.63-seed.x*.56,0.,1.);
   float s=cycle*cycle*(3.-2.*cycle);
   float up=smoothstep(.35,.96,cycle);
   float size=mix(windSpot.w*(.62+seed.y*.42),.52+seed.y*.42,s);
   float phase=angle+s*3.04+progress*2.27;
   vec2 at=mix(windSpot.xy,insect.xy,s)+size*vec2(cos(phase),sin(phase));
   float pulse=sin(tau*.5*cycle);
   pos=vec3(at.x,.41+up*1.75+pulse*(2.42+seed.y*2.76),at.y);
   color=mix(ice,gold,s)*light*(2.+5.*seed.z)*pulse;
   star=step(.827,seed.x);
   diameter=(.102+.189*seed.z)*smoothstep(.0,.23,pulse);
 }else if(k<2.5){
   float travel=clamp((finale-.66*seed.y)/3.58,0.,1.);
   float cycle=fract(travel+seed.x*.318);
   float height=7.+(41.+11.*seed.y)*cycle;
   float phi=angle+travel*3.65+.694*t*.23;
   float size=4.2+seed.x*16.+8.*travel;
   pos=vec3(size*cos(phi),height,-55.+size*sin(phi));
   float envelope=smoothstep(0.,.18,travel)*(1.-smoothstep(.69,1.,travel));
   color=mix(ice,gold,.784)*envelope*light*5.;
   diameter=(.51+.517*seed.z)*envelope;
   star=step(.51,seed.x);
 }else{
   float turns=fract(t*(.26+seed.x*.364)+seed.y);
   int channel=int(mod(position.x,3.));
   vec4 target=moons[channel];
   float size=target.z*(.74+.224*seed.y)*(1.-turns*.423);
   float phase=angle+turns*1.32;
   vec2 at=target.xy+size*vec2(cos(phase),sin(phase));
   pos=vec3(at.x,.09+turns*4.01,at.y);
   color=ice*light*guidance*sin(turns*3.14159265)*1.16*float(target.w==0.);
   diameter=.204;
   star=.312;
 }
 vec4 eye=modelViewMatrix*vec4(pos,1.);
 gl_Position=projectionMatrix*eye;
 float n=dustSize*projectionMatrix[1][1]*diameter/max(.13,-eye.z);
 gl_PointSize=clamp(n,1.051,18.);
 color*=min(1.,n*n)*smoothstep(2.4,8.,-eye.z);
 if(k<.5)color*=1.-smoothstep(8.,18.,n);
 if(motion<.5||reversal>.5||vision>0.||dot(color,color)<.0001)gl_Position=vec4(2.,2.,2.,1.);
}`,Ox=`
varying vec3 color;
varying float star;
void main() {
 vec2 uv=abs(gl_PointCoord-.5)*2.;
 float d=dot(uv,uv);
 float rim=1.-smoothstep(.2,1.,d);
 float glint=.78*star*exp(-min(uv.x,uv.y)*18.)*rim;
 gl_FragColor=vec4(color*(.076*rim+exp(-6.*d)+glint),1.);
}`;function Xd(n){let e=27163,t=()=>(e=Math.imul(1103515245,e)+12345>>>0)/4294967296,i=[],s=[];for(let c=0;c<1860;c++){let l=c<1480,u=c<1110,h=l?.465*t():c<1596?1:c<1812?2:3;i.push(...l?[124*t()-62,u?1.224+8.781*t():3.87+52*t(),u?88*t()-44:112*t()-84]:[c,0,0]),s.push(t(),t(),t(),h)}let r=new on;r.setAttribute("position",new an(i,3)),r.setAttribute("seed",new an(s,4)),n.dustSize={value:1};let a=new It({uniforms:n,defines:{COVERS:n.obstacles.value.length},vertexShader:kx,fragmentShader:Ox,blending:ur,transparent:!0,depthWrite:!1}),o=new or(r,a);return o.frustumCulled=!1,o}var jd=`uniform vec4 stillness;
uniform vec4 windSpot;
uniform vec4 soundAt;
uniform float motion;
uniform float playerLight;
uniform float finale;

vec3 chargeHue(){
 return mix(mix(vec3(.16,.95,1.),vec3(.057,.424,.65),stillness.y),vec3(1.,.102,.021),smoothstep(.0,.43,stillness.x));
}

#ifndef ACTOR
vec3 decoy(vec2 pixel,float aa) {
 if(soundAt.z<0.||soundAt.w>3.36)return vec3(0.);
 vec2 c=pixel-soundAt.xy;
 float r=length(c);
 if(r>10.)return vec3(0.);
 vec3 hue=vec3(.18,.591,1.36);
 float age=soundAt.z;
 float beats=soundAt.w;
 float watchFace=1.-smoothstep(2.14,3.34,beats);
 float phase=atan(c.x,-c.y);
 float pos=fract(phase/(PI*2.)+1.);
 float run=1.-smoothstep(age-.023,age+.013,pos);
 float face=lineAt(r,1.84,.056,aa)+.26*lineAt(r,2.0,.041,aa);
 float loading=lineAt(r,1.57,.141,aa)*run;
 float teeth=step(.5,fract(phase*16./PI))*lineAt(r,1.325,.06,aa);
 float mark=lineAt(r,.774+.19*cos(phase*4.),.091,aa);
 float pin=diskAt(r,.23,aa);
 float strength=.93*face+2.*loading+.5*teeth+1.41*mark+2.*pin+.18*diskAt(r,1.79,aa);
 vec3 result=hue*watchFace*(strength+1.3*lineAt(r,3.51,.080,aa)*run);
 if(beats>=0.){
   float cycle=fract(beats);
   float fade=1.-smoothstep(2.,3.,beats);
   float ripple=lineAt(r,1.681+7.*cycle,.105,aa);
   float drop=1.-smoothstep(0.,.79,cycle);
   result+=hue*fade*(ripple*(1.-cycle)*motion*1.8+drop*1.32*exp(-.12*r*r));
 }
 return result;
}

vec3 circleLight(vec2 p,float aa){
 vec2 delta=p-insect.xy;
 float r=length(delta);
 float danger=stillness.x;
 float quiet=stillness.y;
 float safe=stillness.z;
 vec3 hue=chargeHue();
 vec3 glow=vec3(0.);
 if(r<5.9&&playerLight>0.){
   vec2 axis=insect.zw;
   vec2 v=vec2(dot(delta,axis),dot(delta,vec2(axis.y,-axis.x)));
   float edge=1.-smoothstep(2.,3.52,length(v*vec2(1.12,1.)));
   float spread=exp(-dot(v*v,vec2(.42,.265)));
   float body=(spread*.57+.032*edge)*(.54+.55*danger);
   float phase=fract(atan(delta.x,-delta.y)/(PI*2.)+1.);
   float hot=lineAt(r,3.377,.147,aa)*step(.001,danger)*(1.-smoothstep(danger-.009,danger+.009,phase));
   float mask=0.;
   float arrow=abs(v.x)*.77+v.y-3.627;
   mask=lineAt(arrow,0.,.079,aa)*(1.-smoothstep(.448,.597,abs(v.x)));
   float curve=abs(dot(axis,delta)/max(.1,r));
   mask*=smoothstep(2.84,3.113,v.y);
   float arc=lineAt(r,3.358,.071,aa)*smoothstep(.13,.55,curve);
   vec3 bearing=mix(hue,vec3(.24,.872,.985),quiet);
   glow+=(body+hot*1.6)*hue*playerLight;
   glow+=(mask*2.8+arc*(.14+.17*quiet))*bearing*max(0.,playerLight-1.);
   if(safe>.5){
      float life=1.-smoothstep(stillness.w-.02,stillness.w+.028,phase);
      glow+=vec3(.322,.922,1.)*lineAt(r,3.663,.082,aa)*life;
   }
 }
 if(windSpot.z>=0.){
   vec2 d=p-windSpot.xy;
   float rad=length(d);
   float duration=windSpot.z;
   float point=fract(atan(d.x,-d.y)/(PI*2.)+1.);
   float progress=1.-smoothstep(duration-.014,duration+.004,point);
   float edge=windSpot.w*.944;
   float outer=lineAt(rad,edge,.161,aa)*progress;
   float after=exp(-sqr((rad-edge)*3.81));
   float a=.5+.5*cos(PI*2.*(point-duration));
   float track=after*smoothstep(.9971,.9997,a);
   float disk=1.-smoothstep(0.,edge*1.13,rad);
   float bright=sin(duration*PI);
   glow+=vec3(.514,.981,1.04)*(2.54*outer+1.9*track*bright+.195*disk*bright);
 }
 return glow+decoy(p,aa);
}
#endif
`;var Yd=`// Atmospheric cue only. The guard reads the sector on the board.
#ifndef ACTOR
void trimRay(inout vec2 interval,float at,float slope){
 if(abs(slope)<1.e-6){
   if(at<0.)interval.y=-1.;
 }else{
   float edge=-at/slope;
   if(slope>0.)interval.x=max(edge,interval.x);
   else interval.y=min(edge,interval.y);
 }
}

float beamPath(vec3 p,vec3 V,float far,vec4 station,vec4 sight){
 // Clip the eye segment against a truncated shaft envelope in lamp coordinates.
 vec2 u=station.zw,v=vec2(-u.y,u.x);
 vec2 d=p.xz-station.xy;
 vec3 P=vec3(dot(d,u)-1.8,p.y-5.17,dot(d,v));
 vec3 D=vec3(dot(V.xz,u),V.y,dot(V.xz,v));
 vec2 span=vec2(0.,far);
 float slope=sqrt(1.-sight.y*sight.y)/sight.y;
 trimRay(span,P.x,D.x);
 trimRay(span,sight.x-1.8-P.x,-D.x);
 trimRay(span,-P.y+.38-.194*P.x,-D.y-.194*D.x);
 trimRay(span,P.y+.38+.672*P.x,D.y+.672*D.x);
 trimRay(span,1.31+slope*P.x-P.z,slope*D.x-D.z);
 trimRay(span,1.31+slope*P.x+P.z,slope*D.x+D.z);
 trimRay(span,5.17+P.y,D.y);
 if(span.y<=span.x)return 0.;
 float total=0.;
 float extent=span.y-span.x;
 for(int k=0;k<3;k++){
   vec3 a=P+D*(span.x+(float(k)+.5)*(extent/3.));
   float iris=abs(abs(a.z)-1.01*max(0.,1.-a.x/11.));
   float width=.386+a.x*slope;
   float shape=1.-smoothstep(width*.57,width,iris);
   float line=-a.y-.194*a.x;
   float top=smoothstep(-.38,.062+a.x*.054,line);
   float bottom=1.-smoothstep(.12+.154*a.x,.38+.478*a.x,line);
   vec2 q=u*(a.x+1.8)+v*a.z;
   float end=1.-smoothstep(sight.x-4.,sight.x,length(q));
   float strength=shape*end*top*bottom;
   if(strength>0.&&!covered(station.xy,q)){
      float ring=1.-smoothstep(.013,.11,abs(iris/width-.74));
      total+=strength*(1.+.33*ring)/(.83+.116*a.x*a.x);
   }
 }
 return total*extent/3.;
}
#endif

vec3 searchAir(vec3 p,vec3 V) {
 vec3 col=vec3(0.);
 #ifndef ACTOR
 if(raysOn>0.&&watch>0.&&vision==0.&&min(p.y,cameraPosition.y)<5.56){
    float extent=length(p-cameraPosition);
    for(int i=0;i<2;i++){
       if(theatre[i].w<=0.)continue;
       float path=beamPath(p,V,extent,birds[i],theatre[i]);
       vec3 hue=mix(vec3(1.,.345,.071),vec3(1.,.053,.021),smoothstep(.0,.65,theatre[i].z));
       col+=path*hue*(.219+theatre[i].z*.045);
    }
 }
 #endif
 return col*raysOn*watch;
}
`;var Jd=`// Local scattering on the eye segment only. Radius and distance are in scene cm.
uniform float mist;
uniform float raysOn;
uniform float ember;
uniform float drifting;

float lanternAir(vec3 dir,float range,vec3 lightPos,float r) {
 vec3 to=lightPos-cameraPosition;
 float along=dot(to,dir);
 vec3 side=to-dir*along;
 float sq=dot(side,side),r2=r*r;
 float cutoff=32.*r2;
 if(sq>=cutoff)return 0.;
 float high=sqrt(max(0.,cutoff-sq));
 float a=max(-along,-high);
 float b=min(range-along,high);
 if(b<=a)return 0.;
 float h=sqrt(sq+r2);
 // Subtract the inverse square value at the boundary for a continuous join.
 return max(0.,r*((atan(b/h)-atan(a/h))/h-(b-a)/(cutoff+r2)));
}

vec3 localAir(vec3 p,vec3 V) {
 if(mist<=0.||vision>0.)return vec3(0.);
 float d=length(cameraPosition-p);
 float c=1.+drifting*(.043*sin(4.41*seconds)+.022*sin(13.78*seconds));
 float l=lanternAir(-V,d,vec3(-40.,12.75,-30.),3.9)*.203*c;
 l+=lanternAir(-V,d,vec3(51.72,9.,16.),2.78)*.146;
 l+=lanternAir(-V,d,vec3(-34.,10.43,-49.83),1.71)*c*.185;
 l+=lanternAir(-V,d,vec3(60.,17.,-51.8),5.4)*.174;
 float moonAir=lanternAir(-V,d,vec3(0.,24.,-55.),9.);
 vec3 lunar=mix(vec3(.061,.182,.341),vec3(1.,.673,.338),orb);
 return mist*(vec3(1.,.387,.077)*l*ember+moonAir*lunar*(.035+.12*orb));
}
`;var Kd=`uniform sampler2D settle;
uniform float roomLight;
uniform float paperLight;

float lattice(float p,float pitch,float pad,float spread){
 float q=abs(mod(p+pitch*.5,pitch)-.5*pitch);
 return 1.-smoothstep(pad,pad+spread,q);
}

vec3 roomShade(vec3 P,vec3 V,vec3 N,float kind,vec3 base,float rough){
 float cavity=vRay.x;
 float metal=kind==1.?1.:.0;
 float varnish=kind==2.||kind==8.||kind==9.?.84:.0;
 vec2 u=vec2(vUV.x,vUV.y);
 vec3 wood=texture2D(walnut,u).rgb;
 vec3 paper=texture2D(hide,vP.xy*.021+vP.z*.047).rgb;
 vec3 finish=texture2D(grain,u).rgb;
 vec2 h=P.xz;
 float cool=smoothstep(-15.,30.,P.y);
 float halo=exp(-length(P-vec3(33.,34.,-104.))*.014);
 vec3 luminous=vec3(0.);
 vec2 pattern=vUV*2.-1.;
 vec2 du=dFdx(pattern),dv=dFdy(pattern);
 vec3 gx=dFdx(P),gy=dFdy(P);
 vec3 boardN=bumpSlope(N,(finish.rg-.5)*.42,u,gx,gy);
 if(kind==30.){
   float along=abs(N.z)>.7?P.x:P.z;
   float crossbar=.49*lattice(along,4.58,.1,.8)+.29*lattice(P.y+12.,14.,.2,1.);
   float clouds=.83+.34*texture2D(patina,vec2(along*.006,P.y*.01)).g;
   float light=(.065+1.13*halo+cool*.144)*(.72+.45*paper.b)*clouds;
   luminous=base*vec3(.48,.753,1.)*light*(1.-crossbar)*.467*paperLight;
 }
 float a=cavity*cavity;
 if(kind==5.||kind==32.||kind==34.){
    base*=max(.121,.96+1.43*(wood.r-.5)+.56*(wood.b-.5));
    rough+=.23*(wood.g-.5)+.17*(finish.b-.5);
    N=boardN;
    varnish=kind==32.?.3:.52;
 }else if(kind==7.||kind==6.){
    base*=.777+paper.b*.362;
    rough=.71;
 }else if(kind==10.||kind==31.){
    float strobe=.91+.035*sin(seconds*4.05+P.z*.44);
    luminous=base*(kind==31.?12.:1.94+.62*paper.b)*strobe;
 }else if(kind==33.){
    vec2 chart=pattern*1.05+vec2(0.,.021);
    float border=max(abs(pattern.x),abs(pattern.y));
    float mark=printAt(chart*.99,vec2(0.,2048.),1024.,du,dv)*step(length(chart),.97);
    float piping=lineAt(border,.937,.006,.004)+lineAt(border,.963,.003,.004);
    float ripple=dot(N,normalize(vec3(.78,.11,.47)));
    base=mix(vec3(.012,.027,.073),vec3(.231,.09,.026),smoothstep(.931,.954,border));
    base*=.67+.47*paper.b;
    float thread=sat(mark*1.25+piping);
    metal=.37*thread;
    base=mix(base,vec3(.76,.346,.13),thread*.617);
    luminous=vec3(.003,.007,.024)*(.71+.44*ripple)+thread*vec3(.053,.026,.008)*(.49+.44*ripple);
 }else if(kind==35.){
    luminous=base*vec3(.091,.044,.062);
    rough=.77;
 }
 vec3 R=reflect(-V,N);
 Pigment m=Pigment(mix(vec3(.04),base,metal),base*(1.-metal),clamp(rough,.14,.82),varnish,0.);
 vec3 dir=normalize(vec3(.49,.87,-.82));
 vec3 blue=vec3(.42,.69,1.);
 vec3 lum=illuminate(m,N,V,R,dir,.12,blue*(.83*sun*vRay.w)*(.37+.63*sash(P)));
 float wall=exp(-abs(P.z+108.)*.018);
 vec3 reflection=studio(R,m.rough)*mix(vec3(.032),base,metal);
 vec3 edges=mix(vec3(.11,.089,.084),blue*.25,smoothstep(-.5,1.,N.y));
 lum+=mix(.53,.19,cool)*((1.-metal)*edges*base+reflection);
 lum+=closeLight(m,P,N,V,R,vec3(37.,63.,-105.),32.,blue*6100.*paperLight);
 lum+=closeLight(m,P,N,V,R,vec3(-34.,10.32,-49.83),3.,vec3(1.,.31,.071)*391.);
 lum+=closeLight(m,P,N,V,R,vec3(60.,17.,-51.8),6.,vec3(1.,.39,.126)*934.);
 lum+=lanterns(m,P,N,V,R);
 if(kind==34.&&P.y> -2.14 && N.y>.24){
   vec3 loss=texture2D(settle,(P.xz+vec2(0.,61.914))/vec2(185.,40.)+.5).rgb;
   a=pow(loss.r,1.78);
   lum*=vec3(.61+.39*loss.g,.78+.22*loss.b,.63+.37*loss.b);
 }
 float radial=smoothstep(39.,74.,length(h*vec2(1.,1.3)));
 float horizon=smoothstep(-35.,9.,P.y);
 float shade=mix(.177,.663,radial)*(.45+.55*horizon);
 lum*=mix(.16,1.,a)*shade;
 vec3 air=blue*.0071;
 float dist=length(P-cameraPosition);
 float fog=1.-exp(-.0037*max(dist-18.,0.));
 lum=mix(lum,air*(1.+3.31*wall),fog);
 if(kind==10.||kind==30.||kind==31.)lum=vec3(0.);
 return (lum+luminous)*roomLight;
}
`;var ot=n=>({value:n}),Gx={signals:jd,coat:qd,lacquer:Wd,beam:Yd,air:Jd,metal:Gd,evening:Cd,turning:Pd,warning:zs,dials:Id,shadow:Rl,decor:"",finish:"",backdrop:Kd},Wx=Hd.replace(/#include <movement_(\w+)>/g,(n,e)=>Gx[e]??n);async function qx(n=()=>{}){let e=new hr,t={};return await Promise.all(["light","grain","walnut","hide","patina","dials","occlusion","silver","twist","settle"].map(async i=>{let s=await e.loadAsync(Tl(i+".webp"));s.flipY=!1,i!=="light"&&i!=="twist"?(i!=="occlusion"&&i!=="dials"&&i!=="settle"&&(s.wrapS=s.wrapT=_s),s.anisotropy=4):(s.generateMipmaps=!1,s.minFilter=Rt),t[i]=ot(s),n(i)})),t}function Jo(n,e={}){return new It({uniforms:n,vertexShader:Vd,fragmentShader:Wx,defines:{COVERS:Nn.length,...e}})}var Ko=class n{constructor(e){this.renderer=new Co({canvas:e,powerPreference:"high-performance",antialias:!1,alpha:!1}),this.lens=new jo(this.renderer),this.scene=new Vi,this.scene.background=new qe(.011,.02,.032),this.cam=new Tt(33,1,.12,310),this.uniforms={orb:ot(0),bellSize:ot(0),yaw:ot(new We),castTurn:ot(1),night:ot(1),localLight:ot(1),seconds:ot(0),wings:ot(0),insect:ot(new He),pads:ot(wr.map(()=>new O)),normalFilter:ot(1),scratch:ot(1),lamp:ot(1),sun:ot(1),ambient:ot(1),vision:ot(0),accent:ot(1),mist:ot(.325),drifting:ot(1),ember:ot(1),raysOn:ot(1),roomLight:ot(1),paperLight:ot(1)}}static async load(e,t=()=>{}){let i=await Promise.all([qx(t),...["wings","stage","globe","room","chime"].map(async r=>{let a=await Td(r);return t(r),a})]),s=new n(e);return s.init(i),s}init([e,t,i,s,r,a]){let o=this.uniforms;Object.assign(o,e,Dd()),this.shadow=new qo(o),this.gloss=new Yo(o,this.lens.float);let c=Bs(t,Jo(o,{ACTOR:1}));this.clockwork=new Lo(c.pivots,wr,c.pieces,c.root),c.root.traverse(l=>l.layers.enable(1)),this.scene.add(c.root),this.actor=c,this.floor=Jo(o),this.watches=[0,1].map(l=>Jo(o,{SENTINEL:l})),this.stage=Bs(i,l=>l.startsWith("Warden")?this.watches[Number(l.at(-1))]:this.floor),this.scene.add(this.stage.root),this.chime=Bs(a,this.floor),this.chimeAge=-1,this.chime.root.visible=!1,this.scene.add(this.chime.root),this.globe=Bs(s,this.floor),this.scene.add(this.globe.root),this.room=Bs(r,Jo(o,{ROOM:1})),this.scene.add(this.room.root),this.cloud=Xd(o),this.scene.add(this.cloud)}size(e,t,i=0){this.lens.size(e,t,i),this.uniforms.dustSize.value=t*.5,this.cam.aspect=e/t,this.cam.updateProjectionMatrix()}sky(e,t,i=!1){Ad(this.globe.pieces,e,t,i),this.uniforms.orb.value=(e.count+e.sky)/4,this.uniforms.finale.value=e.finish??0}state(e){this.sky(Ed(e),e.clock/120),Ld(this.uniforms,e),this.chimeAge=e.bell?e.clock-1-e.bell.at:-1,this.uniforms.yaw.value.set(e.eyes[0].angle,e.eyes[1].angle);for(let t=0;t<2;t++)this.stage.pieces["Warden"+t].rotation.y=-e.eyes[t].angle}pose({body:e,open:t,wind:i,time:s,feel:r=0}){this.clockwork.pose(e,{open:t,wind:i,time:s,feel:r});let a=this.uniforms;a.seconds.value=s,a.wings.value=t,a.insect.value.set(e.x,e.z,Math.cos(e.yaw),-Math.sin(e.yaw)),e.feet.forEach((o,c)=>a.pads.value[c].fromArray(o.foot))}draw(){Fd(this.chime,this.uniforms,this.chimeAge),this.shadow.draw(this.renderer,this.scene,this.actor.root.position),this.gloss.draw(this.renderer,this.scene,this.cam,this.stage.pieces.Face,this.lens.target),this.lens.draw(this.scene,this.cam)}};async function Zd(n){let{renderer:e,scene:t,cam:i,lens:s}=n;if(!e.extensions.has("KHR_parallel_shader_compile"))return!1;let r=e.getRenderTarget();try{return e.setRenderTarget(s.target),await e.compileAsync(t,i),!0}finally{e.setRenderTarget(r)}}var Pl=Math.PI/180;function $d({width:n,height:e,fov:t,tilt:i,vertical:s,minimumWidth:r=0}){if(![n,e,t,i,s,r].every(Number.isFinite)||Math.min(n,e,s,t,i)<=0||r<0||t>=179||i>90)throw RangeError("Invalid lens");let a=Math.sin(i*Pl),o=Math.cos(i*Pl),c=n/e,l=Math.max(s,r/c),u=.5*l/Math.tan(t*Pl/2);if(!Number.isFinite(u+l*c)||u<=0||l*c<=0)throw RangeError("Invalid span");let h=a*u,f=o*u;return{rise:h,back:f,distance:u,span:l,across:l*c,project(p,g,b){let m=u-a*g-o*b;if(!Number.isFinite(p+g+b+m))throw RangeError("Non-finite point");if(m<=0)return null;let d=u/(l*m);return[.5+p*d/c,.5-(o*g-a*b)*d,m]}}}var Sr=n=>n<=0?0:n>=1?1:n*n*(3-2*n),Vs=(n,e,t)=>n+(e-n)*t;function Il(){let n=new $i("drift");return Object.assign(n.root,{x:4,z:24,yaw:2.28}),n.closest(),n.actor=Gr(wr,n.root,Go),n.now=_r(n.root,n.actor.rig.feet),n.prev=n.now,n}function Qd(n,{eye:e,aim:t,fov:i,span:s,centre:r=[.5,.5],aperture:a=0,focus:o,depth:c=0,exposure:l=1.31}){let{cam:u,lens:h}=n,{width:f,height:p}=h.target,g=Math.hypot(...e.map((b,m)=>b-t[m]));u.position.fromArray(e),u.lookAt(...t),u.fov=i??2*Math.atan(.5*s/g)/Dt,r[0]!==.5||r[1]!==.5?u.setViewOffset(f,p,(.5-r[0])*f,(.5-r[1])*p,f,p):u.clearViewOffset(),u.updateMatrixWorld(),Object.assign(h,{aperture:a,focus:o??g,depth:c}),h.display.exposure.value=l}function Xx(n,e,t,i,s,r){let a=r*Math.cos(s);return[n+Math.sin(i)*a,e+r*Math.sin(s),t+Math.cos(i)*a]}function jx(n,e=0){let t=n>=1.14,i=Math.sin(.213*e),s=-.36+i*.054,r=t?3.96+Math.sin(.275*e)*.54:5.27+i*.41,a=14.4,o=t?Vs(.72,.703,Sr((n-1.22)/.6)):.5,c=t?.554:.498,l=t?Vs(16.85,14.86,Sr((n-1.15)/.51)):8.94;return{eye:[4+Math.sin(s)*a,r,24+Math.cos(s)*a],aim:[4,1.32,24],span:Math.max(t?7.56:12.8,l/n),centre:[o,c],aperture:.283,focus:Math.hypot(a,r-1.32)-.72,depth:1.4,exposure:1.3}}function Yx({x:n,z:e},t,i){let s=$d({width:t,height:i,fov:37,tilt:62,vertical:27,minimumWidth:24});return{eye:[n,.75+s.rise,e+s.back],aim:[n,.75,e],fov:37}}function Jx(n,e){let t=Sr(e/5.6);return{eye:[Vs(-7,10,t),Vs(25,30,t),Vs(23,-2,t)],aim:[0,22,-55],span:Math.max(48,50/n)*Vs(1,.865,t),aperture:1.1,depth:6.4,exposure:1.34}}var Er={beetle:{name:"Moonwinder",angle:0,pitch:19,span:7.36,wide:8.49,d:14.4,depth:1.21,focus:-.91,aperture:.28},west:{name:"West owl",angle:0,pitch:15,span:11,wide:8.58,d:18,depth:1.63,focus:-.84,aperture:.31},east:{name:"East owl",angle:0,pitch:15,span:11,wide:8.58,d:18,depth:1.63,focus:-.84,aperture:.31},clock:{name:"Sky clock",angle:0,pitch:4,span:48,wide:54,d:64,depth:6.4,focus:0,aperture:1.1},bench:{name:"Workshop",angle:0,pitch:8,span:62,wide:105,d:105,depth:15,focus:-4,aperture:.59}};function Kx(n,e,t,i){let s=Er[t.subject],r=e.eyes[t.subject==="west"?0:1],{x:a,z:o,yaw:c}=e.root,l=t.subject==="beetle",[u,h,f,p]=l?[a,1.39,o,c-Math.PI+.48]:t.subject==="clock"?[0,22,-55,0]:t.subject==="bench"?[0,10,-7,.065]:[r.x,3.45,r.z,Math.PI-r.angle+.18],g=p+t.angle*Dt;Qd(n,{eye:Xx(u,h,f,g,t.pitch*Dt,s.d),aim:[u,h,f],span:Math.max(s.span,s.wide/i)/t.zoom,exposure:t.exposure,aperture:s.aperture*t.blur,focus:s.d+s.focus+s.d*t.focus,depth:s.depth})}function ef(n,e,{still:t=!1,page:i="play",t:s=0,alpha:r=1,photo:a=null,quality:o=2}){let{uniforms:c,lens:l,cloud:u}=n,{width:h,height:f}=l.target,p=h/f,g=e.pose(r),b=i==="title",m=i==="win",d=t?0:s;if(b){g.time=d,g.feel=t?0:.38;let R=(d+3.8)%13.6;g.open=t?0:Sr((R-7.9)/1.6)*Sr((13.1-R)/1.53),g.wind=d*.56}m&&(g.time+=d,g.wind+=d*.41),n.state(e),n.pose(g),b&&n.sky({count:3,sky:.38,finish:0},d,t),m&&n.sky({count:3,sky:1,finish:t?4.6:s},g.time,t),a?Kx(n,e,a,p):Qd(n,b?jx(p,d):m?Jx(p,t?4.6:s):Yx(g.body,h,f));let w=!b&&!m&&!a,v=a?.atmosphere??!0,x=w||a?.signals,E=a?.surface??!0,T=o>0||a;c.motion.value=c.drifting.value=t?0:1,c.playerLight.value=x?1.4:0,c.guidance.value=x?1:b?.36:0,c.watch.value=x?1:b?.32:0,c.mist.value=v&&T?.325:0,c.raysOn.value=x&&T?1:0,c.polish.value=T&&E?.92:0,c.shadow.value=E?1:0,c.castTurn.value=E?1:0,c.scratch.value=E?1:0,c.accent.value=E?1:0,u.visible=v&&!t&&!!T,l.display.bloom.value=v&&T?.103:0,l.high=o>=2||!!a,n.gloss.resolution=o>=2?.56:.34,n.shadow.n=o>=2?512:256,n.draw()}function tf(n,e,{pan:t,gain:i=.25,centered:s=!1,at:r=n.currentTime,bus:a=n.destination}){if(!e||e.numberOfChannels!==1)throw new TypeError("Use a mono buffer");if(!Number.isFinite(t)||Math.abs(t)>1)throw new RangeError("Invalid pan");if(typeof s!="boolean")throw new TypeError("Expected a boolean centered flag");if(!Number.isFinite(i)||i<0||i>1)throw new RangeError("Expected a gain from 0 to 1");if(!Number.isFinite(r)||r<0)throw new RangeError("Expected a nonnegative start time");if(!i)return null;let o=n.createBufferSource(),c=n.createGain(),l=n.createStereoPanner();return o.buffer=e,c.gain.value=i,l.pan.value=s?0:t,o.connect(c),c.connect(l),l.connect(a),o.onended=()=>{o.disconnect(),c.disconnect(),l.disconnect(),o.onended=null},o.start(r),o}var Zt=[[387,.029,.35],[1183,.032,.26],[2712,.059,.42],[5617,.022,.22]],xi=[[230,.045,.54],[477,.019,.38],[982,.023,.19],[1897,.01,.11]],nf=[[604,.055,.19],[1323,.22,.38],[2571,.088,.39],[3708,.17,.28],[4962,.112,.14]],sf=[[663,.133,.25],[1548,.232,.56],[1561,.273,.2],[2978,.196,.37],[4199,.084,.19]],rf=[[97,.201,.61],[198,.177,.45],[336,.068,.17],[531,.096,.21],[717,.114,.14]],af=[[195,.31,.58],[434,.429,.49],[667,.336,.22],[973,.371,.24],[1679,.52,.18],[1685,.459,.16],[3028,.227,.12]],Zx={tap:.23,wood:.28,brass:.42,lever:.28,ring:1.37,turn:.31,latch:1.15,notice:.56,close:.93,dawn:3};function $x(n,e=48e3){let t=new Float32Array(Math.ceil(Zx[n]*e)),i=17823,s=()=>(i=Math.imul(i,1664525)+1013904223>>>0)/2147483648-1;function r(o,c,l=1,u=1,h=.2){let f=Math.round(o*e),p=c.map(([m,d,w])=>{let v=2*Math.PI*m*u/e,x=Math.exp(-u/(e*d));return[2*Math.cos(v)*x,-x*x,w*Math.sin(v),0]}),g=Math.min(t.length-f,Math.ceil(e*5.8*Math.max(...c.map(m=>m[1]))/u)),b=0;for(let m=0;m<g;m++){b=.64*b+.36*s();let d=b*h*Math.exp(-m/(e*.012));for(let w of p){d+=w[2];let v=w[0]*w[2]+w[1]*w[3];w[3]=w[2],w[2]=v}t[m+f]+=l*d*Math.min(1,m/(e*82e-5),(g-m)/(e*.009))}}switch(n){case"wood":case"brass":{let o=n==="brass";r(0,o?Zt:xi,1,1.12,.97),r(.018,Zt,.39,1.22,.84),r(.043,o?Zt:xi,.34,.86);break}case"tap":r(0,Zt,1,1.06),r(.045,xi,.83);break;case"lever":r(0,Zt,1,.77,.61),r(.038,Zt,.52,1.36),r(.069,xi,1.6,.9);break;case"ring":r(0,sf),r(.013,Zt,.23),r(.076,sf,.28);break;case"turn":r(0,xi,.73,1.74,.71),r(.021,Zt,.85,.861,.39),r(.032,Zt,.49,.97,.54);break;case"latch":r(0,Zt,1,.77),r(.062,nf),r(.1,xi,.91);break;case"notice":for(let o=0;o<7;o++)r(.026*o+.0036*o*o,Zt,.58+o*.045,1-.05*o,.62);r(.15,xi,1.53,.716);break;case"close":r(0,Zt),r(.039,rf,1.5,.97,1.3),r(.093,xi,1.1,.63,.83),r(.126,Zt,.57,.61);break;case"dawn":r(0,rf,1.55,.94,.37),r(.038,Zt),r(.173,af),r(.244,nf,.61,.73),r(.289,af,.28);break;default:throw RangeError("Unknown sound")}let a=.001;for(let o=0;o<t.length;o++)a=Math.max(a,Math.abs(t[o]));for(let o=0;o<t.length;o++)t[o]/=a;return t}function of(n,e,t){let i=(s,r,a)=>{let o=a.x-n.root.x,c=a.z-n.root.z,l=Math.hypot(o,c);t(s,r/(1+.019*l),.96*o/Math.max(5,l))};for(let s of e)switch(s.type){case"step":t(s.brass?"brass":"wood",s.quiet?.046:s.brass?.257:.183,n.stepCount%2?.136:-.136);break;case"leave":t("lever",.28,0);break;case"ring":i("ring",.45,s);break;case"lock":t("lever",.34,0);break;case"chime":t("latch",.38,0);break;case"phase":t("lever",.46,0);break;case"warning":i("notice",.55,n.eyes[+(n.eyes[1].level>n.eyes[0].level)]);break;case"caught":i("close",.77,n.eyes.find(r=>r.name===s.eye));break;case"won":t("dawn",.55,0);break}n.wind>0&&n.wind%15===2&&t("turn",.163+.079*Math.sin(n.wind*Math.PI/288),n.wind%30===2?.13:-.13)}function cf(n){let e,t,i=new Map,s=!0;function r(){e&&t.gain.setTargetAtTime(s||!n.prefs.sound?0:.88,e.currentTime,.013)}function a(){if(!n.prefs.sound){r();return}if(!e)try{e=new AudioContext,t=e.createGain(),t.gain.value=0,t.connect(e.destination)}catch{return}s=!1,e.state==="suspended"&&e.resume().catch(()=>{}),r()}function o(c,l,u=0){if(!(!e||s||!n.prefs.sound||e.state!=="running")){if(!i.has(c)){let h=$x(c,e.sampleRate),f=e.createBuffer(1,h.length,e.sampleRate);f.copyToChannel(h,0),i.set(c,f)}tf(e,i.get(c),{gain:l,pan:u,bus:t})}}return{wake:a,play:o,sync:r,hush(){s=!0,r()}}}var Ar=class{#e;#s;#n;#r;constructor(e,t,i){if(this.#e=new Map(Object.entries(e)),this.#s=new Set(t),!this.#e.size||!this.#t(this.#e))throw new RangeError("Defaults must give each action one distinct, supported control");this.reset(),i!==void 0&&this.restore(i)}#t(e){let t=new Set;for(let[i,s]of e){if(!i||typeof s!="string"||!s||!this.#s.has(s)||t.has(s))return!1;t.add(s)}return!0}#i(e){this.#n=new Map(e),this.#r=new Map(Array.from(this.#n,([t,i])=>[i,t]))}reset(){this.#i(this.#e)}restore(e){if(!e||typeof e!="object"||Array.isArray(e))return!1;let t=new Map(Object.entries(e));if(this.#e.size!==t.size||!this.#t(t))return!1;for(let i of this.#e.keys())if(!t.has(i))return!1;return this.#i(t),!0}snapshot(){return Object.fromEntries(this.#n)}code(e){return this.#n.get(e)}action(e){return this.#r.get(e)}assign(e,t,i=void 0){if(!this.#n.has(e)||!this.#s.has(t)||!t||typeof t!="string")return{ok:!1,reason:"unsupported"};let s=this.action(t),r=this.code(e);if(t===r)return{ok:!0,changed:!1};if(s!==i)return{ok:!1,reason:s===void 0?"stale":"occupied",owner:s,previous:r};let a=new Map(this.#n);return s!==void 0&&a.set(s,r),a.set(e,t),this.#i(a),{ok:!0,changed:!0}}};var Rr={up:"Move up",left:"Move left",down:"Move down",right:"Move right",use:"Wind",quiet:"Walk quietly",bell:"Leave a bell",map:"Desk map",photo:"Photo mode"},Qx={up:"KeyW",left:"KeyA",down:"KeyS",right:"KeyD",use:"KeyE",quiet:"ShiftLeft",bell:"KeyQ",map:"KeyM",photo:"KeyP"},ev={use:"0",quiet:"4",bell:"2",map:"3",photo:"5"},tv=Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ",n=>"Key"+n),nv=Array.from("1234567890").flatMap(n=>["Digit"+n,"Numpad"+n]),lf={ShiftLeft:"Shift",ShiftRight:"R Shift",Comma:",",Period:".",Slash:"/",Semicolon:";",Quote:"'",BracketLeft:"[",BracketRight:"]",Minus:"\u2212",Equal:"=",Backslash:"\\"},iv={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",Space:"use",Enter:"use"},hf=["A","B","X","Y","LB","RB","LT","RT",null,null,"LS","RS"],Dl=hf.flatMap((n,e)=>n?[String(e)]:[]);function Zo(n,e){return n==="pad"?hf[Number(e)]:lf[e]||e.replace(/^Numpad/,"N").replace(/^(Key|Digit)/,"")}function Ll(n,e){return iv[e]||n.action(e)||(e==="ShiftRight"&&n.code("quiet")==="ShiftLeft"?"quiet":void 0)}var Tr={sound:["Sound effects",!1],motion:["Motion","System","Reduced","Full"],captions:["Sound captions",!0],contrast:["Solid HUD",!1],large:["Large text",!1],guide:["Control hints",!0],toggle:["Toggle quiet walk",!1],stick:["Move with","Left stick","Right stick"],quality:["Graphics","Auto","Detail","Balanced","Light"]};function sv(n){let e={keys:new Ar(Qx,[...tv,...nv,...Object.keys(lf)],n?.keys),pad:new Ar(ev,Dl,n?.pad)},t={};for(let[o,[,c,...l]]of Object.entries(Tr)){let u=n?.prefs?.[o];t[o]=(typeof c=="boolean"?typeof u=="boolean":[c,...l].includes(u))?u:c}let i=(o,c)=>Zo(o,e[o].code(c)),s=(o,c=1)=>{let[,l,...u]=Tr[o],h=[l,...u],f=h.indexOf(t[o]);t[o]=typeof l=="boolean"?!t[o]:h[(f+c+h.length)%h.length]},a={mode:["drift","play","rush"].includes(n?.mode)?n.mode:"play",mapping:e,prefs:t,label:i,move:s,snapshot:()=>({mode:a.mode,prefs:{...t},keys:e.keys.snapshot(),pad:e.pad.snapshot()})};return a}function uf(){let n="moonwinder-options-v1",e;try{e=JSON.parse(localStorage.getItem(n))}catch{}let t=sv(e);return t.save=()=>{try{return localStorage.setItem(n,JSON.stringify(t.snapshot())),!0}catch{return!1}},t}var $o=["up","right","down","left"];function rv(n,e,t,i){let s=i*(e[t]-n[t]);if(s<=0)return 1/0;let r=1-t,a=Math.abs(e[r]-n[r]),o=s-(n[t+2]+e[t+2]),c=a-(n[r+2]+e[r+2]);return o<0&&c>=0&&s<a*.58?1/0:Math.max(0,o)+2.5*Math.max(0,c)+.18*s+.33*a}function df(n){if(!n.length)throw RangeError("Empty scope");let e=new Map,t=new Map,i=n.map(({id:o,x:c,y:l,width:u,height:h})=>{if(typeof o!="string"||!o||e.has(o))throw RangeError("Use distinct names");if(![c,l,u,h,c+u,l+h].every(Number.isFinite)||Math.min(u,h)<=0)throw RangeError("Use visible rectangles");return e.set(o,{}),[c+u/2,l+h/2,u/2,h/2]});n.forEach(({id:o,links:c},l)=>{let u=e.get(o);t.set(o,new Set(Object.keys(c??{})));let h=n.length;u.next=n[(l+1)%h].id,u.previous=n[(l+h-1)%h].id,$o.forEach((f,p)=>{if(c&&Object.hasOwn(c,f)){let b=c[f];if(b!==null&&!e.has(b))throw RangeError("Link to missing control");u[f]=b??o;return}let g=1/0;u[f]=o,i.forEach((b,m)=>{let d=rv(i[l],b,p%2===0?1:0,p===0||p===3?-1:1);d<g&&(g=d,u[f]=n[m].id)})})});function s(o,c){let l=e.get(o);if(!l||!Object.hasOwn(l,c))throw RangeError("Unknown item or direction");return l[c]}function r(o,c,l=null){let u=s(o,c),h=$o.indexOf(c),f=h>=0&&l?.to===o&&l.dir===$o[(h+2)%4]&&l.from!==o&&e.has(l.from)&&!t.get(o).has(c);return{from:o,to:f?l.from:u,dir:c}}function a(o,c=$o){if(!e.has(o))throw RangeError("Unknown entry");let l=new Map(Array.from(e.keys(),f=>[f,[]])),u=new Map;for(let f of e.keys()){let p=c.map(g=>s(f,g));u.set(f,p);for(let g of p)l.get(g).push(f)}let h=f=>{let p=new Set([o]);for(let g of p)for(let b of f.get(g))p.add(b);return Array.from(e.keys()).filter(g=>!p.has(g))};return{unreachable:h(u),noReturn:h(l)}}return{move:s,walk:r,audit:a}}var Qo=class{constructor({engage:e=.6,release:t=.33,delay:i=390,interval:s=140}={}){if(![e,t,i,s].every(Number.isFinite)||t<0||e<=t||e>1||i<0||s<=0)throw RangeError("Bad stick settings");Object.assign(this,{engage:e,release:t,delay:i,interval:s}),this.reset()}reset(){this.armed=!1,this.last=null,this.due=0}step(e,t,i){if(![e,t,i].every(Number.isFinite))throw RangeError("Bad sample");let s=Math.max(Math.abs(e),Math.abs(t));if(s<=this.release)return this.armed=!0,this.last=null,null;if(!this.armed||!this.last&&s<this.engage)return null;let r=Math.abs(e)>Math.abs(t)?e>0?"right":"left":t>0?"down":"up";return r!==this.last?s<this.engage||this.last&&Math.abs(Math.abs(e)-Math.abs(t))<.12?null:(this.last=r,this.due=i+this.delay,r):i<this.due?null:(this.due=i+this.interval,r)}};var Ae=n=>document.getElementById(n),ei=(n,e=document)=>Array.from(e.querySelectorAll(n));function yt(n,e){n.textContent!==e&&(n.textContent=e)}var $t=n=>yt(Ae("announcement"),n),Fl=n=>'<svg aria-hidden="true"><use href="glyphs.svg#'+n+'"/></svg>',_t=n=>'<i data-icon="'+n+'">'+Fl(n)+"</i>";function Cr(n,e){let t=n.querySelector("i");t.dataset.icon===e&&t.firstChild||(t.dataset.icon=e,t.innerHTML=Fl(e))}function Nl(n,e){n.setAttribute("aria-label",e),n.title=e}function Xe(n,e,t="",i=""){return'<button type="button" data-cmd="'+n+'" class="'+t+'" '+i+">"+e+"</button>"}function yi(n,e,t,i=""){return Xe(n,_t(e),"round",'title="'+t+'" aria-label="'+t+'" '+i)}function ff(){ei("i[data-icon]").forEach(n=>n.innerHTML=Fl(n.dataset.icon))}var Xt=n=>{n&&(n.focus({preventScroll:!0}),n.scrollIntoView({block:"nearest",inline:"nearest"}))},ec=n=>ei("a[href],button:enabled,input:enabled",n).filter(e=>e.getClientRects().length>0),vi;if(typeof document<"u")for(let n of["click","pointerdown","focusin","resize"])window.addEventListener(n,()=>{vi=null},!0);function Ul(n,e,t){let i=ec(n),s=i.indexOf(document.activeElement);if(!i.length)return;if(s===-1)return Xt(i.includes(t)?t:i[0]);let r=i[s];if((e==="left"||e==="right")&&r.type==="range"){vi=null,e==="left"?r.stepDown():r.stepUp(),r.dispatchEvent(new Event("input",{bubbles:!0}));return}let o=i.map((h,f)=>{let{x:p,y:g,width:b,height:m}=h.getBoundingClientRect(),d=h.closest("#contents");return{id:String(f),x:p+(d?.scrollLeft??0),y:g+(d?.scrollTop??0),width:b,height:m,links:h.type==="range"?{left:null,right:null}:null}}),c=vi?.owner===n&&vi.target===r&&vi.source===i[Number(vi.edge.from)]?vi.edge:null,l=df(o).walk(String(s),e,c),u=i[Number(l.to)];Xt(u),vi={owner:n,source:r,target:u,edge:l}}function pf(){let n=()=>{for(let e of ei('[data-cmd="screen"]'))e.hidden=!document.fullscreenEnabled,Cr(e,document.fullscreenElement?"window":"full"),Nl(e,document.fullscreenElement?"Exit fullscreen":"Fullscreen")};return n(),document.addEventListener("fullscreenchange",n),async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{$t("Fullscreen unavailable")}}}var mf={ArrowDown:"down",ArrowUp:"up",ArrowRight:"right",ArrowLeft:"left"},gf=(n,e,t,i)=>{let s=Math.hypot(n,e),r=s<=t?0:Math.min(1,(s-t)/(i-t))/s;return[n*r,e*r]},av=n=>[Number(n(15))-Number(n(14)),Number(n(13))-Number(n(12))];function ov(n){try{let e=Array.from(navigator.getGamepads?.()??[]).filter(t=>t?.connected&&t.mapping==="standard");return n!==null?e.find(t=>t.index===n):e.find(t=>t.buttons.some(i=>i.pressed)||t.axes.some(i=>Math.abs(i)>.55))??e[0]}catch{return null}}function bf(n,e){let{stage:t,command:i,device:s}=n,{prefs:r,mapping:a}=e,o=new Qo,c=new Map,l=new Map,u=new Set,h=null,f=!1,p=[0,0],g=[0,0],b=!1,m=!1,d=!1,w=!1,v=Ae("stick"),x=Ae("nub"),E=()=>m||!r.toggle&&(b||Array.from(c.values()).includes("quiet"));function T(D=!1){let k=m;g=p=[0,0],b=m=d=w=!1,c.clear(),l.clear(),o.reset(),f=!1,x.style.transform="",D&&(m=k)}function R(D,k=!1){D&&((D==="map"||D==="photo")&&i(D),t()==="play"&&(D==="use"&&(d=!0),D==="bell"&&(w=!0),D==="quiet"&&(k||r.toggle)&&(m=!m)))}function L(){let D=new Set(c.values()),k=Number(D.has("right"))-Number(D.has("left"))+p[0]+g[0],q=Number(D.has("down"))-Number(D.has("up"))+p[1]+g[1],F={x:k,z:q,quiet:E(),use:d,bell:w};return d=w=!1,F}function y(D){t()==="play"&&n.record(D,L())}function M(D){if(D.defaultPrevented||D.isComposing||n.capture(D)||D.ctrlKey||D.altKey||D.metaKey)return;let k=D.code;if(k==="Tab"){s("keys"),(t()==="play"||t()==="tour")&&(D.preventDefault(),i("pause"));return}let q=t();if(D.repeat&&(!mf[k]||q==="play"||q==="tour")){D.preventDefault();return}if(k==="Escape"){D.preventDefault(),s("keys"),i("back");return}if(q==="panel"||q==="title"||q==="failed"||q==="photo"){let ie=n.scope(),ne=mf[k];ne?(D.preventDefault(),s("keys"),Ul(ie,ne,n.first())):k==="Enter"||k==="Space"?(s("keys"),ie.contains(document.activeElement)||(D.preventDefault(),n.first()?.click())):q==="photo"&&k==="KeyH"?(D.preventDefault(),i("show")):(q==="photo"&&a.keys.action(k)==="photo"||q==="panel"&&Ll(a.keys,k)==="map"&&n.mapOpen())&&(D.preventDefault(),i("back"));return}let F=Ll(a.keys,k);F&&(D.preventDefault(),s("keys"),c.set(k,F),R(F),y(D.timeStamp))}window.addEventListener("keydown",M),window.addEventListener("keyup",D=>{c.delete(D.code)&&y(D.timeStamp)}),window.addEventListener("pointerdown",D=>{(D.pointerType==="touch"||D.pointerType==="pen")&&s("touch")},!0);function P(D){let k=v.getBoundingClientRect(),q=D.clientX-k.x-k.width/2,F=D.clientY-k.y-k.height/2;g=gf(q,F,k.width*.065,k.width*.33),x.style.transform="translate("+g[0]*k.width*.33+"px,"+g[1]*k.height*.33+"px)"}function z(D,k){D.addEventListener("pointerdown",q=>{t()!=="play"||q.button!==0||[...l.values()].includes(k)||(q.preventDefault(),s("touch"),l.set(q.pointerId,k),D.setPointerCapture(q.pointerId),k==="stick"?P(q):R(k,!0),y(q.timeStamp))}),D.addEventListener("pointermove",q=>{l.get(q.pointerId)==="stick"&&(P(q),y(q.timeStamp))});for(let q of["pointercancel","lostpointercapture","pointerup"])D.addEventListener(q,F=>{l.get(F.pointerId)==="stick"&&(g=[0,0],x.style.transform=""),l.delete(F.pointerId)&&y(F.timeStamp)});D.addEventListener("click",q=>{q.detail===0&&!(q.pointerId>0)&&!q.sourceCapabilities?.firesTouchEvents&&t()==="play"&&(R(k,!0),y(q.timeStamp))})}z(v,"stick");for(let D of ei("[data-touch]"))z(D,D.dataset.touch);function V(){h=null,u.clear(),T(),(t()==="play"||t()==="tour")&&i("pause"),$t("Controller disconnected")}function W(D){if(document.hidden||!document.hasFocus())return;let k=ov(h);if(!k){h!==null&&V();return}let q=De=>k.buttons[De]?.pressed??!1,F=new Set(k.buttons.flatMap((De,xt)=>De.pressed?[xt]:[])),ie=u,ne=De=>F.has(De)&&!ie.has(De);u=F,h!==k.index&&(h=k.index,f=!1);let pe=r.stick==="Right stick"?2:0,Ie=k.axes[pe]??0,Ye=k.axes[pe+1]??0,[Ke,ze]=av(q),Y=Math.hypot(Ie,Ye)>.21;if(!f){!F.size&&!Y&&(f=!0,o.step(0,0,D));return}if((F.size||Y)&&s("pad"),n.capturePad(ne))return;let K=t();if(K==="play"||K==="tour"){if(ne(9)){i("pause");return}let De=p,xt=b;p=Ke||ze?[Ke,ze]:gf(Ie,Ye,.21,.94),b=q(Number(a.pad.code("quiet")));for(let[C,tt]of Object.entries(a.pad.snapshot()))if(ne(Number(tt))&&R(C),t()!==K)return;(F.size||ie.size||De[0]!==p[0]||De[1]!==p[1]||xt!==b)&&y(D);return}if(ne(1)||ne(9)){i("back");return}let he=n.scope(),we=n.first();if(ne(0)){(he.contains(document.activeElement)?document.activeElement:we)?.click();return}if(K==="photo"&&ne(3)){i("show");return}let de=ne(4)?"previous":ne(5)?"next":o.step(Ke||Ie,ze||Ye,D);de?Ul(he,de,we):(Y||F.size)&&!he.contains(document.activeElement)&&Xt(we)}return{clear:T,sample:L,poll:W,quiet:E}}var tc=class{constructor(e=120,t=60){if(![e,t].every(i=>Number.isSafeInteger(i)&&i>0))throw RangeError("Positive integer rate and batch size required");this.hz=e,this.maxSteps=t,this.tick=0,this.now=0,this.late=0,this.pending=[]}queue(e,t){if(!Number.isFinite(e)||e<0)throw RangeError("Invalid event time");let i=Math.ceil(e*this.hz/1e3-1e-9);if(!Number.isSafeInteger(i))throw RangeError("Input falls outside the supported tick range");i<this.tick&&this.late++;let s=Math.max(this.tick,i),r=this.pending.length;for(;r>0&&this.pending[r-1].at>s;)r--;return this.pending.splice(r,0,{at:s,value:t}),s}advance(e,t){if(!Number.isFinite(e)||e<this.now||typeof t!="function")throw RangeError("Expected ordered time and a tick callback");let i=e*this.hz/1e3,s=Math.floor(i+1e-9);if(!Number.isSafeInteger(s))throw RangeError("Time outside the supported tick range");this.now=e;let r=0;for(;this.tick<s&&r<this.maxSteps;){let a=[];for(;this.pending.length&&this.pending[0].at<=this.tick;)a.push(this.pending.shift().value);t(1/this.hz,a,this.tick),this.tick++,r++}return{count:r,backlog:s-this.tick,alpha:Math.max(0,Math.min(1,i-this.tick))}}};var Pr=class{constructor(){this.line=new tc(120),this.at=0,this.clear()}clear(e=!1){this.line.pending.length=0,this.floor=this.at,this.state={x:0,z:0,quiet:e}}record(e,t){if(!Number.isFinite(e))throw RangeError("Non-finite event time");let i=Math.max(this.at+e,this.floor);this.floor=i,this.line.queue(i,{...t})}advance(e,t){this.at+=e;let i;do i=this.line.advance(this.at,(s,r,a)=>{let o=!1,c=!1;for(let l of r){let{x:u,z:h,quiet:f}=l;this.state={x:u,z:h,quiet:f},o||=l.use,c||=l.bell}t({...this.state,use:o,bell:c},a)});while(i.backlog>0);return i.alpha}};function xf(n,e,t){if(!Number.isFinite(n)||!Number.isFinite(e)||!Number.isFinite(n||t))throw RangeError("A frame needs a timestamp and a starting point");return Math.max(e,n||t)}var vf=n=>Array.isArray(n)&&n.length===2&&n.every(Number.isFinite);function cv(n,e,t){if(!Array.isArray(n))throw TypeError("Expected an array of blockers");let i=[];for(let s of n){if(!Array.isArray(s)||s.length!==4||!s.every(Number.isFinite))throw TypeError("Expected four finite box coordinates");let[r,a,o,c]=s;if(r>=o||a>=c)throw RangeError("Use boxes of positive area");if(r<=e&&e<=o&&a<=t&&t<=c)throw RangeError("Move the origin off the obstacle");for(let[l,u,h,f]of i)if(r<h&&l<o&&a<f&&u<c)throw RangeError("Split overlapping boxes first");i.push(s)}return i}function lv(n,e,t,i,s){let r=1/0,a=null;for(let[o,c,l,u]of s){if(t===0&&(n<=o||n>=l)||i===0&&(e<=c||e>=u))continue;let h=t>0?o:l,f=i>0?c:u,p=t===0?-1/0:(h-n)/t,g=i===0?-1/0:(f-e)/i,b=t===0?1/0:((t>0?l:o)-n)/t,m=i===0?1/0:((i>0?u:c)-e)/i,d=Math.max(p,g);d>=0&&d<Math.min(r,b,m)&&(r=d,a=p>g?[0,h,Math.sign(t)]:[1,f,Math.sign(i)])}return a}function hv(n,[e,t,i]){let s=[],r=n.at(-1),a=(r[e]-t)*i;for(let o of n){let c=(o[e]-t)*i;if(a<0&&c>0||c<0&&a>0){let l=a/(a-c),u=[r[0]+(o[0]-r[0])*l,r[1]+(o[1]-r[1])*l];u[e]=t,s.push(u)}c<=0&&s.push(o),r=o,a=c}return s}function uv({origin:n,forward:e,range:t,halfAngle:i,boxes:s=[],intervals:r=12}){if(!vf(n)||!vf(e)||!(Math.hypot(...e)>0))throw RangeError("Use a finite origin and a nonzero forward direction");if(!Number.isFinite(t)||t<=0||!Number.isFinite(i)||i<=0||i>Math.PI)throw RangeError("Expected a positive range and a half angle up to pi");if(!Number.isSafeInteger(r)||r<1||r>4096||2*i/r>Math.PI/2)throw RangeError("Choose 1 to 4096 intervals of at most a quarter turn each");let[a,o]=n,c=cv(s,a,o),l=Math.atan2(e[0],-e[1]),u=Array.from({length:r+1},(f,p)=>i*(2*p/r-1));for(let[f,p,g,b]of c)for(let m of[f,g])for(let d of[p,b]){let w=Math.atan2(m-a,o-d)-l,v=Math.atan2(Math.sin(w),Math.cos(w));v>-i&&v<i&&u.push(v)}u.sort((f,p)=>f-p);let h=[];for(let f=1;f<u.length;f++){let p=u[f-1]+l,g=u[f]+l;if(g<=p)continue;let b=(p+g)*.5,m=lv(a,o,Math.sin(b),-Math.cos(b),c),d=t/Math.cos((g-p)*.5),w=x=>[a+Math.sin(x)*d,o-Math.cos(x)*d],v=[[a,o],w(g),w(p)];m&&(v=hv(v,m)),h.push(v)}return h}function yf(n){let e=uv(n),[t,i]=n.origin,s=l=>Math.hypot(l[0]-t,l[1]-i);for(let l of e){let u=l.findIndex(h=>h[0]===t&&h[1]===i);if(u<0)throw RangeError("Origin lost to rounding");l.push(...l.splice(0,u))}let r=new Set,a=n.halfAngle===Math.PI?e.length:e.length-1;for(let l=0;l<a;l++){let u=e[l],h=e[(l+1)%e.length],f=u[1],p=h.at(-1),g=s(f)-s(p);Math.abs(g)<=1e-12*n.range?h[h.length-1]=f:g>0?(u.splice(1,0,p),r.add(u)):(h.push(f),r.add(h))}let o=[],c=(l,u,h)=>o.push(l.slice(),u.slice(),h.slice());for(let l of e){if(!r.has(l)){for(let h=2;h<l.length;h++)c(l[0],l[h-1],l[h]);continue}let u=[0,1].map(h=>l.reduce((f,p)=>f+(p[h]-n.origin[h]),0)/l.length+n.origin[h]);for(let h=0;h<l.length;h++)c(u,l[h],l[(h+1)%l.length])}return o}var nc=["ease","half","phase","star"];function dv(n,e){let t=yf({origin:[n.x,n.z],forward:[n.fx,n.fz],range:n.reach,boxes:Nn,halfAngle:n.spread*Dt,intervals:12}),i="";for(let s=0;s<t.length;s+=3)i+="M"+t.slice(s,s+3).map(([r,a])=>r.toFixed(5)+" "+a.toFixed(5)).join("L")+"Z";return`<clipPath id="sight-${e}"><circle cx="${n.x}" cy="${n.z}" r="${n.reach}"/></clipPath>
  <path clip-path="url(#sight-${e})" d="${i}" fill="#ffc581" opacity=".56"/>`}function fv(n){return`<g transform="translate(${n.x} ${n.z}) rotate(${n.angle/Dt})" fill="none" stroke="#ffc481" stroke-width=".34">
 <circle r="4.48" fill="#241b12"/><path d="M-3 -3 0 -6.6 3 -3"/>
 <circle r="1.64" cx="-1.89"/><circle r="1.64" cx="1.89"/>
 <path d="M-2.36 0h1M1.36 0h1M-.41 2 .0 3 .41 2" stroke-width=".73"/>
 </g>`}function pv(n,e,t,i){let s=t?"#8ddfd5":e===i?"#ffe7a2":"#b3d3dc";return`<g transform="translate(${n.x} ${n.z})" stroke="${s}" fill="none">
   <circle r="${n.radius}" stroke-width=".24"/>
   ${e===i?'<circle r="'+(n.radius+.78)+'" stroke-width=".5" stroke-dasharray=".49 .48"/>':""}
   ${t?'<path d="M-2.7 0-.48 2 3 -2" stroke-width=".87"/>':'<use color="'+s+'" href="glyphs.svg#'+nc[e]+'" width="8" height="8" x="-4" y="-4"/>'}
 </g>`}function mv(n){let e=n.bell,t=!!e&&n.clock<=e.at+gt.delay+gt.period*(gt.count-1),i=t?e.from:[ln(n.root.x),ln(n.root.z)],s=[];for(let r of n.eyes){if(!r.ear.hear(i,gt.budget))continue;let a=r.ear.path(i);s.push({name:r.name,points:a.points.map(([o,c])=>[o/100,c/100]),length:a.length/100})}return{placed:t,at:[i[0]/100,i[1]/100],ears:s}}function gv({placed:n,at:e,ears:t}){let i=t.map(r=>'<polyline points="'+r.points.map(a=>a.join(",")).join(" ")+'" stroke="#a1e1ff" stroke-width=".51" fill="none" stroke-dasharray="1.43 .74"/>').join(""),s=n?'<g transform="translate('+e.join(" ")+')"><circle r="3" stroke="#a1e1ff" stroke-width=".36" fill="#142c38"/><use fill="none" stroke="#bfe8ff" stroke-width="2" x="-2.5" y="-2.5" width="5" height="5" href="glyphs.svg#bell"/></g>':"";return i+s}function bv({placed:n,ears:e}){let t=e.length===2?"Both owls":e.length?e[0].name+" owl":"Neither owl";return'<div class="rangeNote">'+_t("bell")+"<span>"+(n?"Placed bell":"Bell range here")+" \xB7 "+t+"</span></div>"}function _f(n,e){let t=mv(n),{x:i,z:s,yaw:r}=n.root,a=n.goals.map(c=>Xe("pin-"+c,_t(nc[c])+ft[c].name,"pin",'aria-pressed="'+(e===c)+'"')).join(""),o=ft[e];return`<div class="chart">
 <svg viewBox="-49 -35 98 70" role="img" aria-label="Desk seen from above. You are the teal arrow.">
   <rect x="-48" y="-34" width="96" height="68" stroke="#e2bd7b" stroke-width=".3" fill="#081417"/>
   ${n.eyes.map(c=>'<circle cx="'+c.x+'" cy="'+c.z+'" r="'+ht.brass+'" stroke="#a68150" stroke-width=".21" fill="#46301b" opacity=".48"/>').join("")}
   ${n.watching?n.eyes.map(dv).join(""):""}
   ${Nn.map(([c,l,u,h])=>'<rect x="'+c+'" y="'+l+'" rx=".83" width="'+(u-c)+'" height="'+(h-l)+'" fill="#2f4043" stroke="#778485" stroke-width=".24"/>').join("")}
   ${gv(t)}
   ${n.eyes.map(fv).join("")}
   ${ft.map((c,l)=>pv(c,l,n.keys.includes(l),e)).join("")}
   ${Qn(n.root,o)>ht.use?'<path d="M'+i+" "+s+" L"+o.x+" "+o.z+'" stroke="#fff1bc" fill="none" stroke-width=".37" stroke-dasharray=".55 .94"/>':""}
   <g transform="translate(${i} ${s}) rotate(${-r/Dt})">
    <circle r="3.23" stroke="#09202c" stroke-width="1" fill="#082836"/>
    <path d="M0-3.64 2.6 2.5 0 1.56 -2.6 2.5Z" fill="#70fff2" stroke="#f5fffa" stroke-width=".32"/>
   </g>
 </svg>
 ${bv(t)}
 <div class="legend"><span>${_t("arrow")}You</span><span>${_t("eye")}Owl</span><span>${_t("star")}Home</span><span>\u25B0 &nbsp;Cover</span></div>
 </div>
 <p>${n.keys.length===3?"Return to the sky clock.":"Choose a moon. Gold points the way. Blue shows bell range."}</p>
 <div class="pins">${a}</div>`}var hn=(n,e,t="gold")=>Xe(n,e,t,"data-first"),sc=n=>({keys:"Keyboard",pad:"Controller",touch:"Touch"})[n],zt=(n,e="")=>'<p class="note '+e+'">'+n+"</p>",ti=(...n)=>'<div class="pile">'+n.join("")+"</div>",St=(...n)=>'<div class="group">'+n.join("")+"</div>",Ol=(...n)=>"<dl>"+n.map(([e,t])=>"<div><dt>"+e+"</dt><dd>"+t+"</dd></div>").join("")+"</dl>",ic=(n,e,t,i)=>{let s="option"+(n?" chosen":"");return Xe(i,`<span><b>${e}</b><small>${t}</small></span>${_t("next")}`,s,n?"data-first":"")},xv={play:"Keep out of the amber beams. Retry from the last moon.",drift:"See the beams and take your time. You can\u2019t be caught.",rush:"The owls spot you faster. Use cover and listen for the bell."},kl=n=>{let e=Math.floor(n/120);return Math.floor(e/60)+"m "+e%60+"s"};function vv(n,e){let t=c=>n.label("keys",c),i=c=>n.label("pad",c),s=["up","left","down","right"].map(t).join(" "),r=n.prefs.toggle?"Toggle":"Hold",a=(c,l,u,h)=>[c,{keys:l,pad:u,touch:h}[e]],o=St(...["keys","pad","touch"].map(c=>Xe("help-"+c,sc(c),"pin",`aria-pressed="${c===e}"`)));return zt("Stand on each glowing moon and wind it once. Then return to the star at home and wind the sky clock.")+`<div class="lesson">${nc.map((c,l)=>"<span>"+_t(c)+(l===3?"Home":ft[l].name)+"</span>").join("")}</div>`+zt("Hide behind objects or step out of the light before the eye fills. Brass carries sound farther. Check bell range on the desk map. Leave a bell and slip away before it rings. Owls ignore sounds while you wind and during Safe.")+o+Ol(a("Move",s+" or arrows",n.prefs.stick+" or D-pad","Drag the stick"),a("Wind once",t("use")+" or Space",i("use"),"Tap Wind"),a("Quiet walk",r+" "+t("quiet"),r+" "+i("quiet"),"Tap Quiet to toggle"),a("Leave a bell",t("bell"),i("bell"),"Tap Bell"),a("Desk map",t("map"),i("map"),"Tap the arrow"),a("Photo mode",t("photo"),i("photo"),"Tap the lens"),a("Pause","Esc","Menu","Tap pause"))+(e==="pad"?zt("Use the D-pad or stick in menus. A selects and B goes back. LB and RB step through every control."):"")+St(hn("back","Got it"),Xe("settings","Settings","pin"))}function yv(n,e){let t=Object.keys(Tr).map(i=>{let s=n.prefs[i],r=typeof s=="boolean";return Xe("setting-"+i,"<span>"+Tr[i][0]+"</span><strong>"+(r?s?"On":"Off":s)+"</strong>","setting",r?'aria-pressed="'+s+'"':"")});return ti(...t,Xe("layout","Remap controls"+_t("next"),"setting"))+zt("Motion affects the title, the final camera and particles. Graphics and controls are saved on this device when storage is available.")+St(hn("back","Done"),e.canScreen()?Xe("screen",document.fullscreenElement?"Exit fullscreen":"Fullscreen","pin"):"")}function _v(n,e){let t=Object.keys(n.mapping[e].snapshot()).map(i=>Xe("bind-"+i,"<span>"+Rr[i]+"</span><strong>"+n.label(e,i)+"</strong>","setting"));return St(...["keys","pad"].map(i=>Xe("layout-"+i,sc(i),"pin",'aria-pressed="'+(e===i)+'"')))+zt(e==="pad"?"Stick and D-pad always move. Menu pauses. In menus, use A to select and B to go back.":"Arrows always move. Space and Enter wind. Esc pauses. Key names follow physical US positions.")+ti(...t)+St(hn("back","Done"),Xe("reset","Reset "+sc(e).toLowerCase(),"pin"))}function Mf(n,e,t,i){let s=n.game(),r=Os[s.mode].name,a=()=>Xe("leave","Title screen","plain"),o=()=>Xe("photo",_t("lens")+"Photo mode","pin"),c=()=>Xe("menu","Title screen","plain"),l=Qi(n.tour()),u=()=>l?'<a class="pin" href="../moonwinder.html?drop='+l+'#bell">Change timing</a>':"";if(l&&(t==="caught"||t==="win")){let h=t==="caught"?n.found()+" owl caught the beetle.":"All three moons are home.";return[t==="caught"?"Spotted":"Run complete",zt(h)+Ol(["Run",Wo(l)],["Time on the desk",kl(s.elapsed)],["Alerts",s.warnings])+ti(hn("repeat","Watch again"),St(u(),o()),St(Xe("start","Play","plain"),c()))]}switch(t){case"watch":return["One route, three runs",zt("The beetle takes the same path each night. Change when it leaves a bell and watch where the owls turn.")+ti(ic(!0,"No bell","See the whole route at normal speed.","tour-none"),ic(!1,"At the start","Both owls hear the first ring.","tour-early"),ic(!1,"After 0.75 seconds","Only the west owl hears it.","tour-late"))];case"start":return["Choose your night",ti(...["play","drift","rush"].map(h=>ic(e.mode===h,Os[h].name,xv[h],"run-"+h)))+St(Xe("help",_t("help")+"How to play"),Xe("settings",_t("options")+"Settings"))];case"pause":return[n.tour()?"Run paused":"Paused",zt((n.tour()?"Watch a run":r)+" \xB7 "+s.keys.length+" of 3 moons \xB7 "+kl(s.elapsed))+ti(hn("back","Resume"),St(Xe("map",_t("map")+"Desk map","pin"),o()),St(Xe("help",_t("help")+"How to play","pin"),Xe("settings",_t("options")+"Settings","pin")),n.tour()?St(u(),c()):St(Xe("resetRun","Start over","plain"),a()))];case"help":return["How to play",vv(e,i.device)];case"settings":return["Settings",yv(e,n)];case"layout":return["Remap controls",_v(e,i.device)];case"map":return["Desk map",_f(s,n.target())+hn("back","Back")];case"leave":case"resetRun":return[t==="leave"?"Leave this run?":"Start over?",zt("Your progress on this desk will be lost.")+St(hn("back","Keep playing"),Xe(t==="leave"?"menu":"restart",t==="leave"?"Leave":"Start over","pin"))];case"reset":return["Reset controls?",zt("Restore the original "+sc(i.device).toLowerCase()+" mapping.")+St(hn("back","Cancel"),Xe("defaults","Reset","pin"))];case"bind":return["Set "+Rr[i.action].toLowerCase(),zt("Press a new "+(i.device==="pad"?"controller button. Menu cancels.":"letter, number, symbol or Shift. Esc cancels."))+'<p id="badKey" role="status"></p>'+hn("back","Cancel","pin")];case"swap":return["Swap controls?",zt(Rr[i.action]+" gets "+i.newLabel+". "+Rr[i.owner]+" gets "+i.oldLabel+".")+St(hn("confirm","Swap"),Xe("back","Cancel","pin"))];case"caught":return n.tour()?["The east owl turns",zt("The first bell reached both owls. The east owl now faces the beetle near the full moon.")+ti(hn("watch","Compare runs"),St(o(),c()))]:["Spotted",zt(n.found()+" owl saw you. "+(s.keys.length?"Try again from "+ft[s.start].name+".":"Try the west edge first. Move left and stay below the brass ring."))+zt("The owls rest until you move, then for another 1.5 seconds.")+ti(hn("retry","Try again"),St(o(),Xe("help",_t("help")+"How to play","pin")),St(Xe("start","Change mode","plain"),c()))];case"win":return[n.tour()?"Run complete":"The clock wakes",zt("All three moons are home.")+Ol(["Time on the desk",kl(s.elapsed)],["Times spotted",s.caught],["Alerts",s.warnings])+ti(hn("start",n.tour()?"Play":"Play again"),St(o(),c()),n.tour()?Xe("watch","Compare runs"):"")];default:throw RangeError("Unknown menu page")}}function wf(n,e){let t=Ae("panel"),i=[],s=()=>i.at(-1),r=()=>s()?.name,a=v=>v&&t.querySelector('[data-cmd="'+v+'"]'),o=()=>t.querySelector("[data-first]")??ec(t)[0],c=()=>Ae("contents");t.addEventListener("cancel",v=>{v.preventDefault(),n.command("back")});function l(v=!1){let x=s();n.clear();let[E,T]=Mf(n,e,x.name,x),L=!["caught","win"].includes(r())?yi("back",i.length>1?"back":"close",i.length>1?"Back":"Close"):"";t.dataset.menu=r(),t.innerHTML=`<header>${L}<h2 id="heading">${E}</h2></header><div id="contents">${T}</div>`,t.open||t.showModal();let y=c();y.scrollTop=v&&x.scroll||0;let M=o(),P=M.getBoundingClientRect().bottom<=y.getBoundingClientRect().bottom?M:ec(t)[0];Xt(v&&a(x.current)||P),v||(y.scrollTop=0)}function u(v){!t.open||!s()||(s().current=v||document.activeElement?.dataset?.cmd,s().scroll=c().scrollTop)}function h(v,x={},E){u(E||v),i.push({device:document.body.dataset.input,...x,name:v}),l()}function f(){i.length=0,t.open&&t.close(),n.clear()}function p(){if(i.length>1)i.pop(),l(!0);else if(r()==="caught")Xt(o());else if(r()==="win")n.command("menu");else{let v=r();f(),n.returned(v)}}function g(){e.save()||$t("Your changes are available until this tab closes"),n.apply()}function b(v){let{device:x,action:E}=s(),R=e.mapping[x].assign(E,v);if(R.ok){g(),p();return}R.reason==="occupied"?(Object.assign(s(),{name:"swap",owner:R.owner,code:v,newLabel:Zo(x,v),oldLabel:Zo(x,R.previous)}),l()):yt(Ae("badKey"),"Reserved or unavailable. Choose another control.")}function m(v){return r()!=="bind"?!1:v.code==="Tab"?(p(),!0):(v.ctrlKey||v.altKey||v.metaKey||(v.preventDefault(),v.repeat)||(v.code==="Escape"?p():s().device==="keys"?b(v.code):(v.code==="Enter"||v.code==="Space")&&p()),!0)}function d(v){if(r()!=="bind")return!1;if(v(9))p();else if(s().device==="pad"){let x=Dl.find(E=>v(Number(E)));x&&b(x)}else v(1)&&p();return!0}function w(v){let[x,E]=v.split("-");if(v==="back"&&t.open)p();else if(v==="layout")h("layout",{device:document.body.dataset.input==="pad"?"pad":"keys"});else if(["start","watch","pause","help","settings","map","caught","win","leave","resetRun"].includes(v))h(v);else if(x==="setting")u(v),e.move(E),g(),l(!0);else if(x==="help"||x==="layout")u(v),s().device=E,l(!0);else if(x==="pin")n.pin(Number(E)),p();else if(x==="bind")h("bind",{device:s().device,action:E},v);else if(v==="confirm"&&r()==="swap"){let{device:T,code:R,owner:L,action:y}=s();e.mapping[T].assign(y,R,L).ok&&g(),p()}else if(v==="reset")h("reset",{device:s().device});else if(v==="defaults")e.mapping[s().device].reset(),g(),p();else return!1;return!0}return{suspend(){u("photo"),t.close()},resume(){l(!0)},handle:w,back:p,entry:o,reset:f,name:r,capture:m,capturePad:d,refresh:()=>{u(),l(!0)}}}function Ef(n,e){return Math.atan2(n.x-e.x,e.z-n.z)}var Sf=(n,e)=>Qn(n,e)<1.5?"here":["ahead","upper right","right","lower right","behind","lower left","left","upper left"][(Math.round(Ef(n,e)*4/Math.PI)+8)%8];function Bl(n,e){n.hidden=!e,e&&yt(n,e)}function Af(n){let e=Ae("target"),t=Ae("needle"),i=Ae("warning"),s=Ae("cue"),r=Ae("caption"),a=Ae("action"),o=Ae("pace"),c=Ae("score"),l=Ae("keys"),u=ei("#moons i"),h=Ae("touch"),f=Ae("watch"),p=h.querySelector('[data-touch="quiet"]'),g=h.querySelector('[data-touch="bell"]'),b=h.querySelector('[data-touch="use"]'),m=null,d=null,w=()=>document.body.dataset.input,v=y=>n.label(w()==="pad"?"pad":"keys",y),x=()=>w()==="touch"?"Tap Wind":"Press "+v("use");function E(y){let M=w()==="touch";if(h.hidden=!M||y,l.hidden=y||M||!n.prefs.guide,f.hidden=!y,l.hidden)return;let P=w()==="pad",z=P?n.prefs.stick==="Right stick"?"RS":"LS":["up","left","down","right"].map(v).join(" ");l.innerHTML=[[z,"Move"],[v("quiet"),n.prefs.toggle?"Toggle quiet":"Hold for quiet","quiet"],[v("bell"),"Bell","bell"],[v("use"),"Wind","use"],[v("map"),"Map"],[P?"Menu":"Esc","Pause"]].map(([V,W,D=""])=>`<span class="${D}"><kbd>${V}</kbd>${W}</span>`).join("")}function T(y){yt(f.firstElementChild,"Run \xB7 "+Wo(y)),m=d=null,E(y),r.hidden=s.hidden=a.hidden=i.hidden=o.hidden=!0}function R(y,M){function P(V){m={s:V,to:y.clock+214},$t(V)}function z(V,W=164,D=1){n.prefs.captions&&(d&&d.to>=y.clock&&d.rank>D||(d={s:V,to:y.clock+W,rank:D}))}switch(M.type){case"phase":P(y.keys.length===3?"Return to the sky clock":ft[M.index].name+" wound");break;case"lock":$t("Winding "+ft[M.index].name),m=null;break;case"warning":$t("In sight. Leave the light.");break;case"miss":P("Move closer to "+ft[M.index].name.toLowerCase());break;case"pending":P("Bell ready in "+Math.ceil(M.ticks/120)+" s");break;case"leave":P("Bell set \xB7 move away");break;case"ring":z("Bell rings \xB7 "+Sf(M,y.root),130,2);break;case"chime":z("Spring clicks into place",138,2);break;case"heard":{let V=y.eyes.find(D=>D.name===M.eye),W=y.eyes.every(D=>D.collected&&D.collected.decoy===M.decoy);z((W?"Both owls":M.eye+" owl")+" heard "+(M.decoy?"the bell":"steps")+(W?"":" \xB7 "+Sf(V,y.root)),152,3);break}case"step":M.brass&&!M.quiet&&y.watching&&z("Steps on brass",100)}}function L(y,M,P,z){let V=y.reach?y.next:M,W=ft[V];yt(c,y.keys.length+" / 3"),u.forEach((we,de)=>we.classList.toggle("lit",y.keys.includes(de))),t.style.transform="rotate("+Ef(W,y.root)/Dt+"deg)";let D=V===3?"Sky clock":W.name,k=Qn(W,y.root);yt(e,D+(y.reach?"":" \xB7 "+Math.ceil(k)+" cm"));let q=y.eyes[+(y.eyes[1].level>y.eyes[0].level)],F=y.watching&&y.alert>0,ie=y.grace>0;if(i.hidden=!F&&!ie,!i.hidden){let we=F?y.alert:y.grace/y.graceSpan,de=q.fraction>1/3;Cr(i,F?"eye":"eyeOff"),i.classList.toggle("low",!F||!de),yt(Ae("warningText"),F?de?q.name+" owl sees you":"Fading":"Safe"),i.querySelector("b").style.transform="scaleX("+we+")"}let ne=y.lock!==null,pe=y.reach&&!ne;a.hidden=!ne&&(!pe||z),a.hidden||(yt(a.firstElementChild,ne?"Winding "+D:x()+" to wind"),a.lastElementChild.hidden=!ne,a.querySelector("b").style.transform="scaleX("+y.wind/Sn+")");let Ie=!y.cooldown,Ye=Ie?"":Math.ceil(y.cooldown/120)+" s",Ke=Ie?"Bell":Ye;b.classList.toggle("ready",pe),p.setAttribute("aria-pressed",String(P)),g.setAttribute("aria-disabled",String(!Ie)),yt(g.lastElementChild,Ke),l.classList.toggle("quietOn",P),l.classList.toggle("inReach",pe);let ze=l.querySelector(".bell");ze&&yt(ze.lastChild,Ke);let Y=P&&!z&&l.hidden&&h.hidden;Bl(o,Y?"Quiet":null);let K=!z&&y.travel<5&&y.keys.length===0&&!y.grace&&!y.alert&&y.clock<860,he=m&&m.to>=y.clock?m.s:K?"Follow the arrow \xB7 Wind three moons":null;Bl(s,a.hidden&&!F?he:null),Bl(r,n.prefs.captions&&d&&d.to>=y.clock?d.s:null)}return{legend:E,reset:T,handle:R,render:L}}var zl=Object.keys(Er),Tf={angle:["Orbit",-180,180,1],pitch:["Tilt",2,81,1],zoom:["Zoom",.65,2.4,.01],focus:["Focus",-.36,.35,.005],blur:["Blur",0,2,.025],exposure:["Light",.45,2.7,.025]},Mv={surface:"Detail",atmosphere:"Glow",signals:"Signals"},Rf=(n,e,t)=>Math.max(e,Math.min(t,n)),wv=n=>((n+180)%360+360)%360-180;function Cf(n){let e=Ae("photo"),t={},i,s;e.innerHTML=`
  <div id="orbit" aria-hidden="true"></div>
  <div id="toolbar">
   <div class="top edge">
     ${yi("back","back","Leave photo mode")}
     <div class="subject">
      ${yi("prevShot","back","Previous subject")}
      <span id="subject" aria-live="polite"></span>
      ${yi("nextShot","next","Next subject")}
     </div>
     <div class="row">
      ${yi("show","eyeOff","Hide controls. Tap the scene to restore")}
      ${yi("save","down","Save image")}
     </div>
   </div>
   <div id="optics">
    <div class="filters">${Object.entries(Mv).map(([d,w])=>Xe("filter-"+d,w)).join("")}${Xe("resetLens","Reset")}</div>
    <div class="tune"><input id="value" type="range"><output for="value" id="reading"></output></div>
    <div class="lenses">${Object.entries(Tf).map(([d,[w]])=>Xe("tune-"+d,w)).join("")}</div>
   </div>
  </div>
  <button id="restoreUI" aria-label="Show photo controls" data-cmd="show" hidden>${_t("eye")}</button>
  <div id="saved" role="status" hidden></div>`;let r=Ae("value"),a=Ae("orbit"),o=Ae("toolbar"),c=Ae("restoreUI"),l=()=>e.querySelector('[data-cmd="back"]');function u(){let[d,w,v,x]=Tf[s];yt(Ae("subject"),Er[t.subject].name),r.setAttribute("aria-label",d),Object.assign(r,{min:w,max:v,step:x,value:t[s]});let E=s==="angle"||s==="pitch"?Number(r.value)+"\xB0":s==="focus"?Math.round(Number(r.value)*100)+"%":Number(r.value).toFixed(2);yt(Ae("reading"),E),r.setAttribute("aria-valuetext",E);for(let T of ei('button[data-cmd*="-"]',o)){let[R,L]=T.dataset.cmd.split("-");T.setAttribute("aria-pressed",String(R==="tune"?L===s:t[L]))}n.dirty()}function h(d,w=!1){Object.assign(t,{subject:d,angle:0,pitch:Er[d].pitch,zoom:1,focus:0,blur:1,exposure:1.37}),w&&Object.assign(t,{surface:!0,atmosphere:!0,signals:!1}),s="angle",u()}function f(){o.hidden=!o.hidden,c.hidden=!o.hidden,Xt(o.hidden?c:l())}let p=0;function g(){n.snap().toBlob(w=>{let v=Ae("saved");if(w){let x=document.createElement("a");x.href=URL.createObjectURL(w),x.download="Moonwinder-"+t.subject+".png",x.click(),setTimeout(()=>URL.revokeObjectURL(x.href),3e4)}yt(v,w?"PNG ready":"Cannot save a frame"),v.hidden=!1,clearTimeout(p),p=setTimeout(()=>{v.hidden=!0},1800)},"image/png")}r.oninput=()=>{t[s]=Number(r.value),u()},a.onpointerdown=d=>{i||d.button!==0||(a.setPointerCapture(d.pointerId),i={id:d.pointerId,pitch:t.pitch,angle:t.angle,x:d.clientX,y:d.clientY})},a.onpointermove=d=>{if(!i||i.id!==d.pointerId)return;let w=230/Math.max(310,innerWidth);t.angle=wv(Math.round(i.angle-(d.clientX-i.x)*w)),t.pitch=Rf(Math.round(i.pitch+(d.clientY-i.y)*w*.73),2,81),s!=="angle"&&s!=="pitch"&&(s="angle"),u()},a.onlostpointercapture=d=>{i?.id===d.pointerId&&(i=null)},a.onpointerup=d=>{o.hidden&&i?.id===d.pointerId&&Math.hypot(d.clientX-i.x,d.clientY-i.y)<5&&f()},a.onwheel=d=>{d.preventDefault(),s="zoom",t.zoom=Rf(Math.round((t.zoom-.075*Math.sign(d.deltaY))*100)/100,.65,2.4),u()};function b(d){let[w,v]=d.split("-");if(d==="show")f();else if(d==="prevShot"||d==="nextShot"){let x=zl.length;h(zl[(zl.indexOf(t.subject)+x+(d==="nextShot"?1:-1))%x])}else if(d==="resetLens")h(t.subject,!0);else if(d==="save")g();else if(w==="tune")s=v,u(),Xt(r);else if(w==="filter")t[v]=!t[v],u();else return!1;return!0}function m(d){o.hidden=!1,c.hidden=!0,e.hidden=!1,h(d,!0),Xt(l()),$t("Photo mode. Drag to orbit. H or Y hides controls.")}return{open:m,handle:b,config:t,first:()=>o.hidden?c:l(),close(){i=null,e.hidden=!0}}}var An=document.body,ii=Ae("surface"),Ei=Ae("front"),un=Ae("panel"),wi=uf(),{prefs:Un}=wi,If=matchMedia("(prefers-reduced-motion: reduce)"),Df=matchMedia("(pointer: coarse)"),Fr=Af(wi),ni=cf(wi),ss=()=>Un.motion==="Reduced"||Un.motion==="System"&&If.matches,Lf=new URLSearchParams(location.search),Ff=Lf.has("lite"),Dr=Df.matches?1:2,Mi=!1,ns=Dr,ut="title",Be=Il(),vn=null,Vl=null,is=null,ql="",Qt,Tn=!0,cc=!1,jt=!1,Hl=!1,Nr=new Pr,ac=0,_i=0,En=0,Pf=0,rc=0,Gl=0,dn=null;ff();var Sv=pf(),Ai={stage:lc,command:kf,device:Uf,apply:uc,scope:Ev,first:Nf,clear:hc,record(n,e){let t=performance.now(),i=n>0&&n<=t?n:t,s=En&&!cc?Math.min(100,i-En):0;Nr.record(s,e)},dirty(){Tn=!0},game:()=>Be,tour:()=>vn,found:()=>ql,target:oc,snap(){return Lr(),ii},pin(n){is=Be.goals.includes(n)?n:null,Tn=!0},capture:n=>Vt.capture(n),capturePad:n=>Vt.capturePad(n),mapOpen:()=>Vt.name()==="map",canScreen:()=>document.fullscreenEnabled,returned(n){ut==="title"?Xt(n&&Ei.querySelector('[data-cmd="'+n+'"]')||Ae("begin")):ut==="play"&&ii.focus({preventScroll:!0}),Tn=!0}},Ti=Cf(Ai),Si=bf(Ai,wi),Vt=wf(Ai,wi),Xl=Ae("begin");ii.tabIndex=-1;function lc(){return jt?"failed":dn?"photo":un.open?"panel":ut==="play"&&vn?"tour":ut}function Ev(){let n=lc();return n==="failed"?Ae("failure"):n==="panel"?un:n==="photo"?Ae("photo"):Ei}function Nf(){let n=lc();return n==="failed"?Ae("failure").querySelector("a"):n==="panel"?Vt.entry():n==="photo"?Ti.first():Xl}function Uf(n){An.dataset.input!==n&&(An.dataset.input=n,Fr.legend(vn),Tn=!0)}function hc(){Si.clear(!0),Nr.clear(Si.quiet()),Be.interrupt(),En=0,Tn=!0}function oc(){return Be.goals.includes(is)?is:Be.next}function uc(){let n=Ei.querySelector("[data-cmd=mute]");An.classList.toggle("still",ss()),An.classList.toggle("contrast",Un.contrast),An.classList.toggle("large",Un.large),Cr(n,Un.sound?"sound":"mute"),Nl(n,Un.sound?"Mute sound":"Enable sound"),ni.sync(),Fr.legend(vn),Tn=!0}function Wl(n,e,t=null){Vt.reset(),Si.clear(),Ti.close(),dn=null,ut=n,Be=e,vn=t,Nr=new Pr,Vl=vn?_d(Be,yd.west):null,is=null,ac=_i=En=Gl=rc=0,ql="",An.dataset.state=ut,Ei.hidden=n!=="title",Ae("play").hidden=n!=="play",Fr.reset(vn),Ai.returned()}function Ir(n,e=null){!Qt||jt||(e||(wi.mode=n,wi.save()),Wl("play",new $i(n),e),$t(e?"Watch the west route":"Wind three moons and return to the sky clock"))}function Av(){!Qt||jt||dn||(dn={via:un.open,button:document.activeElement},un.open&&Vt.suspend(),hc(),Ei.hidden=Ae("play").hidden=!0,Ti.open(ut==="win"?"clock":"beetle"))}function Tv(){let n=dn;dn=null,Ti.close(),hc(),Ei.hidden=ut!=="title",Ae("play").hidden=ut!=="play",n.via?Vt.resume():ut==="play"?Ai.returned():Xt(n.button?.dataset?.cmd?n.button:Xl)}function kf(n){if(n==="reload"){location.reload();return}if(!jt){if(ni.wake(),dn){n==="back"?Tv():Ti.handle(n);return}if(n==="photo"){Av();return}if(n==="screen"){Sv();return}if(n==="back"&&!un.open)if(ut==="play")n="pause";else if(ut==="win"){_i=6,Vt.handle("win");return}else return;if(Vt.handle(n)){n==="setting-sound"&&ni.wake(),ni.play("tap",.134);return}n==="mute"?(Un.sound=!Un.sound,wi.save(),ni.wake(),uc()):n==="menu"?Wl("title",Il()):n==="repeat"&&Qi(vn)?Ir("play",vn):n==="retry"?Wl("play",Be.retry()):n==="restart"?Ir(Be.mode):n.startsWith("run-")?Ir(n.slice(4)):n.startsWith("tour-")&&Ir("play",n.slice(5)),ni.play("tap",.17)}}document.addEventListener("click",n=>{let e=n.target.closest("button[data-cmd]");e&&!e.disabled&&kf(e.dataset.cmd)});function Of(){ni.hush(),Si.clear(),En=0,ut==="play"&&!un.open&&!dn&&!jt?Vt.handle("pause"):Vt.name()==="bind"&&un.open&&Vt.back()}window.addEventListener("blur",Of);document.addEventListener("visibilitychange",()=>{document.hidden?Of():(En=0,Tn=!0)});window.addEventListener("resize",Ai.dirty);window.addEventListener("focus",Ai.dirty);If.addEventListener("change",uc);Uf(Df.matches?"touch":"keys");uc();function Bf(n){if(!(un.open||dn||jt)){if(ut==="title"){_i+=n/1e3;return}if(ut==="win"){_i+=n/1e3,_i>=(ss()?1.1:5.4)&&Vt.handle("win");return}if(ac=Nr.advance(n,e=>{if(Be.finish)return;let t=Vl?{...Vl(),bell:Be.clock===Md(vn)}:e,i=Be.step(t);of(Be,i,ni.play);for(let s of i)Fr.handle(Be,s),s.type==="caught"&&(ql=s.eye);is!==null&&!Be.goals.includes(is)&&(is=null)}),!!Be.finish){if(Be.finish==="caught"){Vt.handle("caught");return}ut="win",An.dataset.state=ut,Ae("play").hidden=!0,hc(),_i=ac=0,$t("The sky clock wakes")}}}function Rv(){ns=Ff?0:{Detail:2,Balanced:1,Light:0}[Un.quality]??Dr;let n=Math.max(1,innerWidth),e=Math.max(1,innerHeight),t=Mi&&ns===0?182e3:[42e4,106e4,219e4][ns],i=Math.min(devicePixelRatio||1,[1,1.36,1.8][ns],Math.sqrt(t/(n*e)),3840/n,3840/e),s=Math.max(1,Math.round(n*i)),r=Math.max(1,Math.round(e*i)),a=ns>1?4:0;(ii.width!==s||ii.height!==r||Qt.lens.target.samples!==a||Qt.lens.target.width!==s)&&Qt.size(s,r,a)}function Lr(){!Qt||jt||(Rv(),ef(Qt,Be,{still:ss()||Mi&&ut==="title",page:ut,t:_i,alpha:Be.finish?1:Math.max(0,Math.min(1,ac)),photo:dn?Ti.config:null,quality:ns}),ut==="play"&&Fr.render(Be,oc(),Si.quiet(),vn),Hl=cc||!!dn||un.open||ut==="title"&&(ss()||Mi),Tn=!1)}function Cv(n){ut!=="play"||Un.quality!=="Auto"||!n||Ff||!Dr||(n>27&&rc++,++Gl===72&&(rc>=35&&Dr--,Gl=rc=0))}function zf(n){if(!jt)try{if(Hl&&!Tn&&!document.hidden&&(Hl=!1,Qt.draw()),!cc&&!document.hidden){Si.poll(n),n=xf(En,n,En||performance.now());let e=!un.open&&!dn,t=En&&e?Math.max(0,n-En):0;En=e?n:0,e&&(Cv(t),Bf(Math.min(100,t)));let i=ut==="title"&&(ss()||Mi||n-Pf<32);(Tn||e&&!i)&&(Lr(),Pf=n)}else Tn&&!document.hidden&&Lr();requestAnimationFrame(zf)}catch(e){jl(e)}}function jl(n){jt||(jt=!0,ni.hush(),un.open&&un.close(),Ti.close(),Ei.hidden=Ae("play").hidden=ii.hidden=!0,Ae("poster").hidden=Ae("failure").hidden=!1,yt(Ae("failNote"),"The workshop could not open. Check your connection and WebGL 2 support, or watch a recorded run."),delete An.dataset.ready,An.dataset.failed="",Xt(Nf()),n&&console.warn("Moonwinder",n.message||n))}ii.addEventListener("webglcontextlost",n=>{n.preventDefault(),jl()});async function Pv(){let n=0;if(Qt=await Ko.load(ii,()=>{let s=++n/15;Xl.style.setProperty("--progress",String(s)),yt(Ae("load"),n===15?"Lighting the desk":"Loading \xB7 "+Math.round(s*96)+"%")}),jt)return!1;let e=Qt.renderer.getContext(),t=e.getParameter(e.RENDERER)==="WebKit WebGL"&&e.getExtension("WEBGL_debug_renderer_info");if(Mi=!!t&&/swiftshader|llvmpipe|software|microsoft basic/i.test(e.getParameter(t.UNMASKED_RENDERER_WEBGL)),(Mi||!Qt.lens.float)&&(Dr=0),Qt.renderer.debug.onShaderError=()=>{throw Error("Shader compilation failed")},Mi||await Zd(Qt),jt)return!1;let i=Qi(Lf.get("drop"));return i&&Ir("play",i),Lr(),jt?!1:(ii.hidden=!1,i&&(Ai.returned(),(document.hidden||ss())&&Vt.handle("pause")),Ae("poster").hidden=!0,yt(Ae("load"),"Play"),Ei.querySelectorAll("button:disabled").forEach(s=>s.disabled=!1),An.dataset.ready="",requestAnimationFrame(zf),!0)}var Iv=Pv().catch(n=>(jl(n),!1));window.advanceTime=async n=>{if(!Number.isFinite(n)||n<0||n>6e4)throw RangeError("Advance 0 to 60000 ms");if(cc=!0,!await Iv)throw Error("Workshop unavailable");Si.poll(performance.now()),Bf(n),Lr(),document.hidden||await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e)))};window.render_game_to_text=()=>JSON.stringify({ready:!!Qt&&!jt,failed:jt,stage:lc(),panel:un.open?Vt.name():null,device:An.dataset.input,axes:"cm. +X right, +Z down the screen. Angles in radians. 120 ticks per second.",mode:Be.mode,tour:vn,tick:Be.clock,late:Nr.line.late,elapsed:Be.elapsed,x:Be.root.x,z:Be.root.z,yaw:Be.root.yaw,target:ft[Be.reach?Be.next:oc()],tracked:ft[oc()],moons:Be.keys,lock:Be.lock,wind:Be.wind,grace:Be.grace,canWind:Be.reach,quiet:Si.quiet(),bell:Be.bell,cooldown:Be.cooldown,spotted:Be.caught,owls:Be.eyes.map(({name:n,x:e,z:t,level:i,angle:s,focus:r,reach:a})=>({name:n,x:e,z:t,angle:s,reach:a,level:i,state:r.mode})),result:Be.finish,photo:dn?Ti.config:null,still:ss(),seconds:_i,quality:ns,software:Mi});
