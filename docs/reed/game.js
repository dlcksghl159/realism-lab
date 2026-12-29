/*! Realism Lab | MIT | Includes Three.js (../live/THREE-LICENSE.txt) */
var rh=0,yc=1,oh=2;var Mc=1,ah=2,On=3,$n=0,Ot=1,yt=2,Tn=0,Ai=1,sr=2,bc=3,Sc=4,ch=5,fi=100,lh=101,hh=102,uh=103,dh=104,fh=200,ph=201,mh=202,gh=203,Jr=204,$r=205,xh=206,_h=207,vh=208,yh=209,Mh=210,bh=211,Sh=212,wh=213,Th=214,bo=0,So=1,wo=2,Ci=3,To=4,Eo=5,Ao=6,Co=7,wc=0,Eh=1,Ah=2,ei=0,Ch=1,Rh=2,Ih=3,Ph=4,Lh=5,Dh=6,Uh=7;var Tc=300,Li=301,Di=302,Ro=303,Io=304,rr=306,Kr=1e3,di=1001,jr=1002,Et=1003,Nh=1004;var or=1005;var Mn=1006,Po=1007;var Bn=1008,Ec=1008,zn=1009,Ac=1010,Cc=1011,ps=1012,Lo=1013,Zt=1014,En=1015,ms=1016,Do=1017,Uo=1018,gs=1020,Rc=35902,Ic=35899,Pc=1021,Lc=1022,dn=1023,ls=1026,xs=1027,No=1028,Fo=1029,Dc=1030,Oo=1031;var Bo=1033,ar=33776,cr=33777,lr=33778,hr=33779,zo=35840,ko=35841,Vo=35842,Ho=35843,Go=36196,Wo=37492,Xo=37496,qo=37808,Yo=37809,Zo=37810,Jo=37811,$o=37812,Ko=37813,jo=37814,Qo=37815,ea=37816,ta=37817,na=37818,ia=37819,sa=37820,ra=37821,oa=36492,aa=36494,ca=36495,la=36283,ha=36284,ua=36285,da=36286;var ks=2300,Qr=2301,Zr=2302,fc=2400,pc=2401,mc=2402;var Fh=3200,Oh=3201;var Bh=0,zh=1,ti="",tn="srgb",Ri="srgb-linear",Vs="linear",rt="srgb";var Ei=7680;var gc=519,kh=512,Vh=513,Hh=514,Uc=515,Gh=516,Wh=517,Xh=518,qh=519,xc=35044,rn=35048;var Nc="300 es",yn=2e3,Hs=2001;var Kn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Wa=Math.PI/180,eo=180/Math.PI;function ur(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Bt[i&255]+Bt[i>>8&255]+Bt[i>>16&255]+Bt[i>>24&255]+"-"+Bt[e&255]+Bt[e>>8&255]+"-"+Bt[e>>16&15|64]+Bt[e>>24&255]+"-"+Bt[t&63|128]+Bt[t>>8&255]+"-"+Bt[t>>16&255]+Bt[t>>24&255]+Bt[n&255]+Bt[n>>8&255]+Bt[n>>16&255]+Bt[n>>24&255]).toLowerCase()}function Je(i,e,t){return Math.max(e,Math.min(t,i))}function wf(i,e){return(i%e+e)%e}function Xa(i,e,t){return(1-t)*i+t*e}function Ds(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Xt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Ve=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},bn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],u=r[o+0],p=r[o+1],g=r[o+2],x=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d;return}if(a===1){e[t+0]=u,e[t+1]=p,e[t+2]=g,e[t+3]=x;return}if(d!==x||l!==u||c!==p||h!==g){let m=1-a,f=l*u+c*p+h*g+d*x,v=f>=0?1:-1,y=1-f*f;if(y>Number.EPSILON){let T=Math.sqrt(y),M=Math.atan2(T,f*v);m=Math.sin(m*M)/T,a=Math.sin(a*M)/T}let _=a*v;if(l=l*m+u*_,c=c*m+p*_,h=h*m+g*_,d=d*m+x*_,m===1-a){let T=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=T,c*=T,h*=T,d*=T}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[o],u=r[o+1],p=r[o+2],g=r[o+3];return e[t]=a*g+h*d+l*p-c*u,e[t+1]=l*g+h*u+c*d-a*p,e[t+2]=c*g+h*p+a*u-l*d,e[t+3]=h*g-a*d-l*u-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),d=a(r/2),u=l(n/2),p=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=u*h*d+c*p*g,this._y=c*p*d-u*h*g,this._z=c*h*g+u*p*d,this._w=c*h*d-u*p*g;break;case"YXZ":this._x=u*h*d+c*p*g,this._y=c*p*d-u*h*g,this._z=c*h*g-u*p*d,this._w=c*h*d+u*p*g;break;case"ZXY":this._x=u*h*d-c*p*g,this._y=c*p*d+u*h*g,this._z=c*h*g+u*p*d,this._w=c*h*d-u*p*g;break;case"ZYX":this._x=u*h*d-c*p*g,this._y=c*p*d+u*h*g,this._z=c*h*g-u*p*d,this._w=c*h*d+u*p*g;break;case"YZX":this._x=u*h*d+c*p*g,this._y=c*p*d+u*h*g,this._z=c*h*g-u*p*d,this._w=c*h*d-u*p*g;break;case"XZY":this._x=u*h*d-c*p*g,this._y=c*p*d-u*h*g,this._z=c*h*g+u*p*d,this._w=c*h*d+u*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=n+a+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(o-s)*p}else if(n>a&&n>d){let p=2*Math.sqrt(1+n-a-d);this._w=(h-l)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+c)/p}else if(a>d){let p=2*Math.sqrt(1+a-n-d);this._w=(r-c)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+d-n-a);this._w=(o-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Je(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let p=1-t;return this._w=p*o+t*this._w,this._x=p*n+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),d=Math.sin((1-t)*h)/c,u=Math.sin(t*h)/c;return this._w=o*d+this._w*u,this._x=n*d+this._x*u,this._y=s*d+this._y*u,this._z=r*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},z=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Bl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Bl.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),h=2*(a*t-r*s),d=2*(r*n-o*t);return this.x=t+l*c+o*d-a*h,this.y=n+l*h+a*c-r*d,this.z=s+l*d+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return qa.copy(this).projectOnVector(e),this.sub(qa)}reflect(e){return this.sub(qa.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},qa=new z,Bl=new bn,ze=class i{constructor(e,t,n,s,r,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],p=n[5],g=n[8],x=s[0],m=s[3],f=s[6],v=s[1],y=s[4],_=s[7],T=s[2],M=s[5],A=s[8];return r[0]=o*x+a*v+l*T,r[3]=o*m+a*y+l*M,r[6]=o*f+a*_+l*A,r[1]=c*x+h*v+d*T,r[4]=c*m+h*y+d*M,r[7]=c*f+h*_+d*A,r[2]=u*x+p*v+g*T,r[5]=u*m+p*y+g*M,r[8]=u*f+p*_+g*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],d=h*o-a*c,u=a*l-h*r,p=c*r-o*l,g=t*d+n*u+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=d*x,e[1]=(s*c-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=u*x,e[4]=(h*t-s*l)*x,e[5]=(s*r-a*t)*x,e[6]=p*x,e[7]=(n*l-c*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Ya.makeScale(e,t)),this}rotate(e){return this.premultiply(Ya.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ya.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ya=new ze;function Fc(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Gs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Yh(){let i=Gs("canvas");return i.style.display="block",i}var zl={};function hs(i){i in zl||(zl[i]=!0,console.warn(i))}function Zh(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var kl=new ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Vl=new ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Tf(){let i={enabled:!0,workingColorSpace:Ri,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===rt&&(s.r=Jn(s.r),s.g=Jn(s.g),s.b=Jn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===rt&&(s.r=cs(s.r),s.g=cs(s.g),s.b=cs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ti?Vs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return hs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return hs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ri]:{primaries:e,whitePoint:n,transfer:Vs,toXYZ:kl,fromXYZ:Vl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:tn},outputColorSpaceConfig:{drawingBufferColorSpace:tn}},[tn]:{primaries:e,whitePoint:n,transfer:rt,toXYZ:kl,fromXYZ:Vl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:tn}}}),i}var Ke=Tf();function Jn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function cs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ji,to=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ji===void 0&&(Ji=Gs("canvas")),Ji.width=e.width,Ji.height=e.height;let s=Ji.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ji}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Gs("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Jn(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Jn(t[n]/255)*255):t[n]=Jn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Ef=0,us=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ef++}),this.uuid=ur(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Za(s[o].image)):r.push(Za(s[o]))}else r=Za(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Za(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?to.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Af=0,Ja=new z,Yt=class i extends Kn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=di,s=di,r=Mn,o=Bn,a=dn,l=zn,c=i.DEFAULT_ANISOTROPY,h=ti){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Af++}),this.uuid=ur(),this.name="",this.source=new us(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ve(0,0),this.repeat=new Ve(1,1),this.center=new Ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ze,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ja).x}get height(){return this.source.getSize(Ja).y}get depth(){return this.source.getSize(Ja).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Tc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Kr:e.x=e.x-Math.floor(e.x);break;case di:e.x=e.x<0?0:1;break;case jr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Kr:e.y=e.y-Math.floor(e.y);break;case di:e.y=e.y<0?0:1;break;case jr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Yt.DEFAULT_IMAGE=null;Yt.DEFAULT_MAPPING=Tc;Yt.DEFAULT_ANISOTROPY=1;var lt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],p=l[5],g=l[9],x=l[2],m=l[6],f=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,_=(p+1)/2,T=(f+1)/2,M=(h+u)/4,A=(d+x)/4,C=(g+m)/4;return y>_&&y>T?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=M/n,r=A/n):_>T?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=M/s,r=C/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=A/r,s=C/r),this.set(n,s,r,t),this}let v=Math.sqrt((m-g)*(m-g)+(d-x)*(d-x)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(d-x)/v,this.z=(u-h)/v,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this.w=Je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this.w=Je(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},no=class extends Kn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new lt(0,0,e,t),this.scissorTest=!1,this.viewport=new lt(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new Yt(s);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:Mn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new us(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Lt=class extends no{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ws=class extends Yt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Et,this.minFilter=Et,this.wrapR=di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var io=class extends Yt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Et,this.minFilter=Et,this.wrapR=di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Nn=class{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(xn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(xn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=xn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,xn):xn.fromBufferAttribute(r,o),xn.applyMatrix4(e.matrixWorld),this.expandByPoint(xn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ar.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ar.copy(n.boundingBox)),Ar.applyMatrix4(e.matrixWorld),this.union(Ar)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,xn),xn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Us),Cr.subVectors(this.max,Us),$i.subVectors(e.a,Us),Ki.subVectors(e.b,Us),ji.subVectors(e.c,Us),ri.subVectors(Ki,$i),oi.subVectors(ji,Ki),bi.subVectors($i,ji);let t=[0,-ri.z,ri.y,0,-oi.z,oi.y,0,-bi.z,bi.y,ri.z,0,-ri.x,oi.z,0,-oi.x,bi.z,0,-bi.x,-ri.y,ri.x,0,-oi.y,oi.x,0,-bi.y,bi.x,0];return!$a(t,$i,Ki,ji,Cr)||(t=[1,0,0,0,1,0,0,0,1],!$a(t,$i,Ki,ji,Cr))?!1:(Rr.crossVectors(ri,oi),t=[Rr.x,Rr.y,Rr.z],$a(t,$i,Ki,ji,Cr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,xn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(xn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Gn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Gn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Gn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Gn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Gn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Gn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Gn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Gn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Gn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Gn=[new z,new z,new z,new z,new z,new z,new z,new z],xn=new z,Ar=new Nn,$i=new z,Ki=new z,ji=new z,ri=new z,oi=new z,bi=new z,Us=new z,Cr=new z,Rr=new z,Si=new z;function $a(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Si.fromArray(i,r);let a=s.x*Math.abs(Si.x)+s.y*Math.abs(Si.y)+s.z*Math.abs(Si.z),l=e.dot(Si),c=t.dot(Si),h=n.dot(Si);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Cf=new Nn,Ns=new z,Ka=new z,jn=class{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Cf.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ns.subVectors(e,this.center);let t=Ns.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Ns,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ka.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ns.copy(e.center).add(Ka)),this.expandByPoint(Ns.copy(e.center).sub(Ka))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Wn=new z,ja=new z,Ir=new z,ai=new z,Qa=new z,Pr=new z,ec=new z,Xs=class{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Wn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Wn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Wn.copy(this.origin).addScaledVector(this.direction,t),Wn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){ja.copy(e).add(t).multiplyScalar(.5),Ir.copy(t).sub(e).normalize(),ai.copy(this.origin).sub(ja);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Ir),a=ai.dot(this.direction),l=-ai.dot(Ir),c=ai.lengthSq(),h=Math.abs(1-o*o),d,u,p,g;if(h>0)if(d=o*l-a,u=o*a-l,g=r*h,d>=0)if(u>=-g)if(u<=g){let x=1/h;d*=x,u*=x,p=d*(d+o*u+2*a)+u*(o*d+u+2*l)+c}else u=r,d=Math.max(0,-(o*u+a)),p=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(o*u+a)),p=-d*d+u*(u+2*l)+c;else u<=-g?(d=Math.max(0,-(-o*r+a)),u=d>0?-r:Math.min(Math.max(-r,-l),r),p=-d*d+u*(u+2*l)+c):u<=g?(d=0,u=Math.min(Math.max(-r,-l),r),p=u*(u+2*l)+c):(d=Math.max(0,-(o*r+a)),u=d>0?r:Math.min(Math.max(-r,-l),r),p=-d*d+u*(u+2*l)+c);else u=o>0?-r:r,d=Math.max(0,-(o*u+a)),p=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(ja).addScaledVector(Ir,u),p}intersectSphere(e,t){Wn.subVectors(e.center,this.origin);let n=Wn.dot(this.direction),s=Wn.dot(Wn)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,o=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,o=(e.min.y-u.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(a=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Wn)!==null}intersectTriangle(e,t,n,s,r){Qa.subVectors(t,e),Pr.subVectors(n,e),ec.crossVectors(Qa,Pr);let o=this.direction.dot(ec),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ai.subVectors(this.origin,e);let l=a*this.direction.dot(Pr.crossVectors(ai,Pr));if(l<0)return null;let c=a*this.direction.dot(Qa.cross(ai));if(c<0||l+c>o)return null;let h=-a*ai.dot(ec);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},at=class i{constructor(e,t,n,s,r,o,a,l,c,h,d,u,p,g,x,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,h,d,u,p,g,x,m)}set(e,t,n,s,r,o,a,l,c,h,d,u,p,g,x,m){let f=this.elements;return f[0]=e,f[4]=t,f[8]=n,f[12]=s,f[1]=r,f[5]=o,f[9]=a,f[13]=l,f[2]=c,f[6]=h,f[10]=d,f[14]=u,f[3]=p,f[7]=g,f[11]=x,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Qi.setFromMatrixColumn(e,0).length(),r=1/Qi.setFromMatrixColumn(e,1).length(),o=1/Qi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let u=o*h,p=o*d,g=a*h,x=a*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=p+g*c,t[5]=u-x*c,t[9]=-a*l,t[2]=x-u*c,t[6]=g+p*c,t[10]=o*l}else if(e.order==="YXZ"){let u=l*h,p=l*d,g=c*h,x=c*d;t[0]=u+x*a,t[4]=g*a-p,t[8]=o*c,t[1]=o*d,t[5]=o*h,t[9]=-a,t[2]=p*a-g,t[6]=x+u*a,t[10]=o*l}else if(e.order==="ZXY"){let u=l*h,p=l*d,g=c*h,x=c*d;t[0]=u-x*a,t[4]=-o*d,t[8]=g+p*a,t[1]=p+g*a,t[5]=o*h,t[9]=x-u*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let u=o*h,p=o*d,g=a*h,x=a*d;t[0]=l*h,t[4]=g*c-p,t[8]=u*c+x,t[1]=l*d,t[5]=x*c+u,t[9]=p*c-g,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let u=o*l,p=o*c,g=a*l,x=a*c;t[0]=l*h,t[4]=x-u*d,t[8]=g*d+p,t[1]=d,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=p*d+g,t[10]=u-x*d}else if(e.order==="XZY"){let u=o*l,p=o*c,g=a*l,x=a*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+x,t[5]=o*h,t[9]=p*d-g,t[2]=g*d-p,t[6]=a*h,t[10]=x*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Rf,e,If)}lookAt(e,t,n){let s=this.elements;return Qt.subVectors(e,t),Qt.lengthSq()===0&&(Qt.z=1),Qt.normalize(),ci.crossVectors(n,Qt),ci.lengthSq()===0&&(Math.abs(n.z)===1?Qt.x+=1e-4:Qt.z+=1e-4,Qt.normalize(),ci.crossVectors(n,Qt)),ci.normalize(),Lr.crossVectors(Qt,ci),s[0]=ci.x,s[4]=Lr.x,s[8]=Qt.x,s[1]=ci.y,s[5]=Lr.y,s[9]=Qt.y,s[2]=ci.z,s[6]=Lr.z,s[10]=Qt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],p=n[13],g=n[2],x=n[6],m=n[10],f=n[14],v=n[3],y=n[7],_=n[11],T=n[15],M=s[0],A=s[4],C=s[8],S=s[12],b=s[1],I=s[5],U=s[9],V=s[13],D=s[2],B=s[6],W=s[10],Z=s[14],O=s[3],ee=s[7],$=s[11],oe=s[15];return r[0]=o*M+a*b+l*D+c*O,r[4]=o*A+a*I+l*B+c*ee,r[8]=o*C+a*U+l*W+c*$,r[12]=o*S+a*V+l*Z+c*oe,r[1]=h*M+d*b+u*D+p*O,r[5]=h*A+d*I+u*B+p*ee,r[9]=h*C+d*U+u*W+p*$,r[13]=h*S+d*V+u*Z+p*oe,r[2]=g*M+x*b+m*D+f*O,r[6]=g*A+x*I+m*B+f*ee,r[10]=g*C+x*U+m*W+f*$,r[14]=g*S+x*V+m*Z+f*oe,r[3]=v*M+y*b+_*D+T*O,r[7]=v*A+y*I+_*B+T*ee,r[11]=v*C+y*U+_*W+T*$,r[15]=v*S+y*V+_*Z+T*oe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],p=e[14],g=e[3],x=e[7],m=e[11],f=e[15];return g*(+r*l*d-s*c*d-r*a*u+n*c*u+s*a*p-n*l*p)+x*(+t*l*p-t*c*u+r*o*u-s*o*p+s*c*h-r*l*h)+m*(+t*c*d-t*a*p-r*o*d+n*o*p+r*a*h-n*c*h)+f*(-s*a*h-t*l*d+t*a*u+s*o*d-n*o*u+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],p=e[11],g=e[12],x=e[13],m=e[14],f=e[15],v=d*m*c-x*u*c+x*l*p-a*m*p-d*l*f+a*u*f,y=g*u*c-h*m*c-g*l*p+o*m*p+h*l*f-o*u*f,_=h*x*c-g*d*c+g*a*p-o*x*p-h*a*f+o*d*f,T=g*d*l-h*x*l-g*a*u+o*x*u+h*a*m-o*d*m,M=t*v+n*y+s*_+r*T;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/M;return e[0]=v*A,e[1]=(x*u*r-d*m*r-x*s*p+n*m*p+d*s*f-n*u*f)*A,e[2]=(a*m*r-x*l*r+x*s*c-n*m*c-a*s*f+n*l*f)*A,e[3]=(d*l*r-a*u*r-d*s*c+n*u*c+a*s*p-n*l*p)*A,e[4]=y*A,e[5]=(h*m*r-g*u*r+g*s*p-t*m*p-h*s*f+t*u*f)*A,e[6]=(g*l*r-o*m*r-g*s*c+t*m*c+o*s*f-t*l*f)*A,e[7]=(o*u*r-h*l*r+h*s*c-t*u*c-o*s*p+t*l*p)*A,e[8]=_*A,e[9]=(g*d*r-h*x*r-g*n*p+t*x*p+h*n*f-t*d*f)*A,e[10]=(o*x*r-g*a*r+g*n*c-t*x*c-o*n*f+t*a*f)*A,e[11]=(h*a*r-o*d*r-h*n*c+t*d*c+o*n*p-t*a*p)*A,e[12]=T*A,e[13]=(h*x*s-g*d*s+g*n*u-t*x*u-h*n*m+t*d*m)*A,e[14]=(g*a*s-o*x*s-g*n*l+t*x*l+o*n*m-t*a*m)*A,e[15]=(o*d*s-h*a*s+h*n*l-t*d*l-o*n*u+t*a*u)*A,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,d=a+a,u=r*c,p=r*h,g=r*d,x=o*h,m=o*d,f=a*d,v=l*c,y=l*h,_=l*d,T=n.x,M=n.y,A=n.z;return s[0]=(1-(x+f))*T,s[1]=(p+_)*T,s[2]=(g-y)*T,s[3]=0,s[4]=(p-_)*M,s[5]=(1-(u+f))*M,s[6]=(m+v)*M,s[7]=0,s[8]=(g+y)*A,s[9]=(m-v)*A,s[10]=(1-(u+x))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Qi.set(s[0],s[1],s[2]).length(),o=Qi.set(s[4],s[5],s[6]).length(),a=Qi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],_n.copy(this);let c=1/r,h=1/o,d=1/a;return _n.elements[0]*=c,_n.elements[1]*=c,_n.elements[2]*=c,_n.elements[4]*=h,_n.elements[5]*=h,_n.elements[6]*=h,_n.elements[8]*=d,_n.elements[9]*=d,_n.elements[10]*=d,t.setFromRotationMatrix(_n),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=yn,l=!1){let c=this.elements,h=2*r/(t-e),d=2*r/(n-s),u=(t+e)/(t-e),p=(n+s)/(n-s),g,x;if(l)g=r/(o-r),x=o*r/(o-r);else if(a===yn)g=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Hs)g=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=yn,l=!1){let c=this.elements,h=2/(t-e),d=2/(n-s),u=-(t+e)/(t-e),p=-(n+s)/(n-s),g,x;if(l)g=1/(o-r),x=o/(o-r);else if(a===yn)g=-2/(o-r),x=-(o+r)/(o-r);else if(a===Hs)g=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Qi=new z,_n=new at,Rf=new z(0,0,0),If=new z(1,1,1),ci=new z,Lr=new z,Qt=new z,Hl=new at,Gl=new bn,Fn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(Je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Je(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Je(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Hl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Hl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Gl.setFromEuler(this),this.setFromQuaternion(Gl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Fn.DEFAULT_ORDER="XYZ";var qs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Pf=0,Wl=new z,es=new bn,Xn=new at,Dr=new z,Fs=new z,Lf=new z,Df=new bn,Xl=new z(1,0,0),ql=new z(0,1,0),Yl=new z(0,0,1),Zl={type:"added"},Uf={type:"removed"},ts={type:"childadded",child:null},tc={type:"childremoved",child:null},Dt=class i extends Kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Pf++}),this.uuid=ur(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new z,t=new Fn,n=new bn,s=new z(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new at},normalMatrix:{value:new ze}}),this.matrix=new at,this.matrixWorld=new at,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new qs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return es.setFromAxisAngle(e,t),this.quaternion.multiply(es),this}rotateOnWorldAxis(e,t){return es.setFromAxisAngle(e,t),this.quaternion.premultiply(es),this}rotateX(e){return this.rotateOnAxis(Xl,e)}rotateY(e){return this.rotateOnAxis(ql,e)}rotateZ(e){return this.rotateOnAxis(Yl,e)}translateOnAxis(e,t){return Wl.copy(e).applyQuaternion(this.quaternion),this.position.add(Wl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Xl,e)}translateY(e){return this.translateOnAxis(ql,e)}translateZ(e){return this.translateOnAxis(Yl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Xn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Dr.copy(e):Dr.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Fs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xn.lookAt(Fs,Dr,this.up):Xn.lookAt(Dr,Fs,this.up),this.quaternion.setFromRotationMatrix(Xn),s&&(Xn.extractRotation(s.matrixWorld),es.setFromRotationMatrix(Xn),this.quaternion.premultiply(es.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Zl),ts.child=e,this.dispatchEvent(ts),ts.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Uf),tc.child=e,this.dispatchEvent(tc),tc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Xn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Xn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Xn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Zl),ts.child=e,this.dispatchEvent(ts),ts.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fs,e,Lf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fs,Df,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),d=o(e.shapes),u=o(e.skeletons),p=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Dt.DEFAULT_UP=new z(0,1,0);Dt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Dt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var vn=new z,qn=new z,nc=new z,Yn=new z,ns=new z,is=new z,Jl=new z,ic=new z,sc=new z,rc=new z,oc=new lt,ac=new lt,cc=new lt,ui=class i{constructor(e=new z,t=new z,n=new z){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),vn.subVectors(e,t),s.cross(vn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){vn.subVectors(s,t),qn.subVectors(n,t),nc.subVectors(e,t);let o=vn.dot(vn),a=vn.dot(qn),l=vn.dot(nc),c=qn.dot(qn),h=qn.dot(nc),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let u=1/d,p=(c*l-a*h)*u,g=(o*h-a*l)*u;return r.set(1-p-g,g,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Yn)===null?!1:Yn.x>=0&&Yn.y>=0&&Yn.x+Yn.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,Yn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Yn.x),l.addScaledVector(o,Yn.y),l.addScaledVector(a,Yn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return oc.setScalar(0),ac.setScalar(0),cc.setScalar(0),oc.fromBufferAttribute(e,t),ac.fromBufferAttribute(e,n),cc.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(oc,r.x),o.addScaledVector(ac,r.y),o.addScaledVector(cc,r.z),o}static isFrontFacing(e,t,n,s){return vn.subVectors(n,t),qn.subVectors(e,t),vn.cross(qn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return vn.subVectors(this.c,this.b),qn.subVectors(this.a,this.b),vn.cross(qn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;ns.subVectors(s,n),is.subVectors(r,n),ic.subVectors(e,n);let l=ns.dot(ic),c=is.dot(ic);if(l<=0&&c<=0)return t.copy(n);sc.subVectors(e,s);let h=ns.dot(sc),d=is.dot(sc);if(h>=0&&d<=h)return t.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0)return o=l/(l-h),t.copy(n).addScaledVector(ns,o);rc.subVectors(e,r);let p=ns.dot(rc),g=is.dot(rc);if(g>=0&&p<=g)return t.copy(r);let x=p*c-l*g;if(x<=0&&c>=0&&g<=0)return a=c/(c-g),t.copy(n).addScaledVector(is,a);let m=h*g-p*d;if(m<=0&&d-h>=0&&p-g>=0)return Jl.subVectors(r,s),a=(d-h)/(d-h+(p-g)),t.copy(s).addScaledVector(Jl,a);let f=1/(m+x+u);return o=x*f,a=u*f,t.copy(n).addScaledVector(ns,o).addScaledVector(is,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Jh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},Ur={h:0,s:0,l:0};function lc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var tt=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=tn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ke.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ke.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ke.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ke.workingColorSpace){if(e=wf(e,1),t=Je(t,0,1),n=Je(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=lc(o,r,e+1/3),this.g=lc(o,r,e),this.b=lc(o,r,e-1/3)}return Ke.colorSpaceToWorking(this,s),this}setStyle(e,t=tn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=tn){let n=Jh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Jn(e.r),this.g=Jn(e.g),this.b=Jn(e.b),this}copyLinearToSRGB(e){return this.r=cs(e.r),this.g=cs(e.g),this.b=cs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=tn){return Ke.workingToColorSpace(zt.copy(this),e),Math.round(Je(zt.r*255,0,255))*65536+Math.round(Je(zt.g*255,0,255))*256+Math.round(Je(zt.b*255,0,255))}getHexString(e=tn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ke.workingColorSpace){Ke.workingToColorSpace(zt.copy(this),t);let n=zt.r,s=zt.g,r=zt.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Ke.workingColorSpace){return Ke.workingToColorSpace(zt.copy(this),t),e.r=zt.r,e.g=zt.g,e.b=zt.b,e}getStyle(e=tn){Ke.workingToColorSpace(zt.copy(this),e);let t=zt.r,n=zt.g,s=zt.b;return e!==tn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(li),this.setHSL(li.h+e,li.s+t,li.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(li),e.getHSL(Ur);let n=Xa(li.h,Ur.h,t),s=Xa(li.s,Ur.s,t),r=Xa(li.l,Ur.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},zt=new tt;tt.NAMES=Jh;var Nf=0,pi=class extends Kn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Nf++}),this.uuid=ur(),this.name="",this.type="Material",this.blending=Ai,this.side=$n,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Jr,this.blendDst=$r,this.blendEquation=fi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new tt(0,0,0),this.blendAlpha=0,this.depthFunc=Ci,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=gc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ei,this.stencilZFail=Ei,this.stencilZPass=Ei,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ai&&(n.blending=this.blending),this.side!==$n&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Jr&&(n.blendSrc=this.blendSrc),this.blendDst!==$r&&(n.blendDst=this.blendDst),this.blendEquation!==fi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ci&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==gc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ei&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ei&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ei&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Qn=class extends pi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new tt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fn,this.combine=wc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Tt=new z,Nr=new Ve,Ff=0,qt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ff++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=xc,this.updateRanges=[],this.gpuType=En,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Nr.fromBufferAttribute(this,t),Nr.applyMatrix3(e),this.setXY(t,Nr.x,Nr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.applyMatrix3(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.applyMatrix4(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.applyNormalMatrix(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.transformDirection(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ds(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Xt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ds(t,this.array)),t}setX(e,t){return this.normalized&&(t=Xt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ds(t,this.array)),t}setY(e,t){return this.normalized&&(t=Xt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ds(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Xt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ds(t,this.array)),t}setW(e,t){return this.normalized&&(t=Xt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Xt(t,this.array),n=Xt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Xt(t,this.array),n=Xt(n,this.array),s=Xt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Xt(t,this.array),n=Xt(n,this.array),s=Xt(s,this.array),r=Xt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==xc&&(e.usage=this.usage),e}};var Ys=class extends qt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Zs=class extends qt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var vt=class extends qt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Of=0,un=new at,hc=new Dt,ss=new z,en=new Nn,Os=new Nn,It=new z,Ft=class i extends Kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Of++}),this.uuid=ur(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Fc(e)?Zs:Ys)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return un.makeRotationFromQuaternion(e),this.applyMatrix4(un),this}rotateX(e){return un.makeRotationX(e),this.applyMatrix4(un),this}rotateY(e){return un.makeRotationY(e),this.applyMatrix4(un),this}rotateZ(e){return un.makeRotationZ(e),this.applyMatrix4(un),this}translate(e,t,n){return un.makeTranslation(e,t,n),this.applyMatrix4(un),this}scale(e,t,n){return un.makeScale(e,t,n),this.applyMatrix4(un),this}lookAt(e){return hc.lookAt(e),hc.updateMatrix(),this.applyMatrix4(hc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ss).negate(),this.translate(ss.x,ss.y,ss.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new vt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Nn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];en.setFromBufferAttribute(r),this.morphTargetsRelative?(It.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(It),It.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(It)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new jn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){let n=this.boundingSphere.center;if(en.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Os.setFromBufferAttribute(a),this.morphTargetsRelative?(It.addVectors(en.min,Os.min),en.expandByPoint(It),It.addVectors(en.max,Os.max),en.expandByPoint(It)):(en.expandByPoint(Os.min),en.expandByPoint(Os.max))}en.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)It.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(It));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)It.fromBufferAttribute(a,c),l&&(ss.fromBufferAttribute(e,c),It.add(ss)),s=Math.max(s,n.distanceToSquared(It))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new qt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let C=0;C<n.count;C++)a[C]=new z,l[C]=new z;let c=new z,h=new z,d=new z,u=new Ve,p=new Ve,g=new Ve,x=new z,m=new z;function f(C,S,b){c.fromBufferAttribute(n,C),h.fromBufferAttribute(n,S),d.fromBufferAttribute(n,b),u.fromBufferAttribute(r,C),p.fromBufferAttribute(r,S),g.fromBufferAttribute(r,b),h.sub(c),d.sub(c),p.sub(u),g.sub(u);let I=1/(p.x*g.y-g.x*p.y);isFinite(I)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(d,-p.y).multiplyScalar(I),m.copy(d).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(I),a[C].add(x),a[S].add(x),a[b].add(x),l[C].add(m),l[S].add(m),l[b].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let C=0,S=v.length;C<S;++C){let b=v[C],I=b.start,U=b.count;for(let V=I,D=I+U;V<D;V+=3)f(e.getX(V+0),e.getX(V+1),e.getX(V+2))}let y=new z,_=new z,T=new z,M=new z;function A(C){T.fromBufferAttribute(s,C),M.copy(T);let S=a[C];y.copy(S),y.sub(T.multiplyScalar(T.dot(S))).normalize(),_.crossVectors(M,S);let I=_.dot(l[C])<0?-1:1;o.setXYZW(C,y.x,y.y,y.z,I)}for(let C=0,S=v.length;C<S;++C){let b=v[C],I=b.start,U=b.count;for(let V=I,D=I+U;V<D;V+=3)A(e.getX(V+0)),A(e.getX(V+1)),A(e.getX(V+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new qt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let s=new z,r=new z,o=new z,a=new z,l=new z,c=new z,h=new z,d=new z;if(e)for(let u=0,p=e.count;u<p;u+=3){let g=e.getX(u+0),x=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,m),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,p=t.count;u<p;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)It.fromBufferAttribute(e,t),It.normalize(),e.setXYZ(t,It.x,It.y,It.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,d=a.normalized,u=new c.constructor(l.length*h),p=0,g=0;for(let x=0,m=l.length;x<m;x++){a.isInterleavedBufferAttribute?p=l[x]*a.data.stride+a.offset:p=l[x]*h;for(let f=0;f<h;f++)u[g++]=c[p++]}return new qt(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){let u=c[h],p=e(u,n);l.push(p)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let p=c[d];h.push(p.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},$l=new at,wi=new Xs,Fr=new jn,Kl=new z,Or=new z,Br=new z,zr=new z,uc=new z,kr=new z,jl=new z,Vr=new z,Ze=class extends Dt{constructor(e=new Ft,t=new Qn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){kr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],d=r[l];h!==0&&(uc.fromBufferAttribute(d,e),o?kr.addScaledVector(uc,h):kr.addScaledVector(uc.sub(t),h))}t.add(kr)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Fr.copy(n.boundingSphere),Fr.applyMatrix4(r),wi.copy(e.ray).recast(e.near),!(Fr.containsPoint(wi.origin)===!1&&(wi.intersectSphere(Fr,Kl)===null||wi.origin.distanceToSquared(Kl)>(e.far-e.near)**2))&&($l.copy(r).invert(),wi.copy(e.ray).applyMatrix4($l),!(n.boundingBox!==null&&wi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,wi)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=u.length;g<x;g++){let m=u[g],f=o[m.materialIndex],v=Math.max(m.start,p.start),y=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let _=v,T=y;_<T;_+=3){let M=a.getX(_),A=a.getX(_+1),C=a.getX(_+2);s=Hr(this,f,e,n,c,h,d,M,A,C),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),x=Math.min(a.count,p.start+p.count);for(let m=g,f=x;m<f;m+=3){let v=a.getX(m),y=a.getX(m+1),_=a.getX(m+2);s=Hr(this,o,e,n,c,h,d,v,y,_),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,x=u.length;g<x;g++){let m=u[g],f=o[m.materialIndex],v=Math.max(m.start,p.start),y=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let _=v,T=y;_<T;_+=3){let M=_,A=_+1,C=_+2;s=Hr(this,f,e,n,c,h,d,M,A,C),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let m=g,f=x;m<f;m+=3){let v=m,y=m+1,_=m+2;s=Hr(this,o,e,n,c,h,d,v,y,_),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function Bf(i,e,t,n,s,r,o,a){let l;if(e.side===Ot?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===$n,a),l===null)return null;Vr.copy(a),Vr.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Vr);return c<t.near||c>t.far?null:{distance:c,point:Vr.clone(),object:i}}function Hr(i,e,t,n,s,r,o,a,l,c){i.getVertexPosition(a,Or),i.getVertexPosition(l,Br),i.getVertexPosition(c,zr);let h=Bf(i,e,t,n,Or,Br,zr,jl);if(h){let d=new z;ui.getBarycoord(jl,Or,Br,zr,d),s&&(h.uv=ui.getInterpolatedAttribute(s,a,l,c,d,new Ve)),r&&(h.uv1=ui.getInterpolatedAttribute(r,a,l,c,d,new Ve)),o&&(h.normal=ui.getInterpolatedAttribute(o,a,l,c,d,new z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new z,materialIndex:0};ui.getNormal(Or,Br,zr,u.normal),h.face=u,h.barycoord=d}return h}var ds=class i extends Ft{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],d=[],u=0,p=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new vt(c,3)),this.setAttribute("normal",new vt(h,3)),this.setAttribute("uv",new vt(d,2));function g(x,m,f,v,y,_,T,M,A,C,S){let b=_/A,I=T/C,U=_/2,V=T/2,D=M/2,B=A+1,W=C+1,Z=0,O=0,ee=new z;for(let $=0;$<W;$++){let oe=$*I-V;for(let Ae=0;Ae<B;Ae++){let Ue=Ae*b-U;ee[x]=Ue*v,ee[m]=oe*y,ee[f]=D,c.push(ee.x,ee.y,ee.z),ee[x]=0,ee[m]=0,ee[f]=M>0?1:-1,h.push(ee.x,ee.y,ee.z),d.push(Ae/A),d.push(1-$/C),Z+=1}}for(let $=0;$<C;$++)for(let oe=0;oe<A;oe++){let Ae=u+oe+B*$,Ue=u+oe+B*($+1),We=u+(oe+1)+B*($+1),qe=u+(oe+1)+B*$;l.push(Ae,Ue,qe),l.push(Ue,We,qe),O+=6}a.addGroup(p,O,S),p+=O,u+=Z}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ui(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function kt(i){let e={};for(let t=0;t<i.length;t++){let n=Ui(i[t]);for(let s in n)e[s]=n[s]}return e}function zf(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Oc(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ke.workingColorSpace}var $h={clone:Ui,merge:kt},kf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,it=class extends pi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=kf,this.fragmentShader=Vf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ui(e.uniforms),this.uniformsGroups=zf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Js=class extends Dt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new at,this.projectionMatrix=new at,this.projectionMatrixInverse=new at,this.coordinateSystem=yn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},hi=new z,Ql=new Ve,eh=new Ve,Pt=class extends Js{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=eo*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Wa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return eo*2*Math.atan(Math.tan(Wa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){hi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(hi.x,hi.y).multiplyScalar(-e/hi.z),hi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(hi.x,hi.y).multiplyScalar(-e/hi.z)}getViewSize(e,t){return this.getViewBounds(e,Ql,eh),t.subVectors(eh,Ql)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Wa*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},rs=-90,os=1,so=class extends Dt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Pt(rs,os,e,t);s.layers=this.layers,this.add(s);let r=new Pt(rs,os,e,t);r.layers=this.layers,this.add(r);let o=new Pt(rs,os,e,t);o.layers=this.layers,this.add(o);let a=new Pt(rs,os,e,t);a.layers=this.layers,this.add(a);let l=new Pt(rs,os,e,t);l.layers=this.layers,this.add(l);let c=new Pt(rs,os,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===yn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Hs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(d,u,p),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},$s=class extends Yt{constructor(e=[],t=Li,n,s,r,o,a,l,c,h){super(e,t,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ro=class extends Lt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new $s(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ds(5,5,5),r=new it({name:"CubemapFromEquirect",uniforms:Ui(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ot,blending:Tn});r.uniforms.tEquirect.value=t;let o=new Ze(s,r),a=t.minFilter;return t.minFilter===Bn&&(t.minFilter=Mn),new so(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},Zn=class extends Dt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Hf={type:"move"},fs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Zn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Zn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Zn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let x of e.hand.values()){let m=t.getJointPose(x,n),f=this._getHandJoint(c,x);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),p=.02,g=.005;c.inputState.pinching&&u>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Hf)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Zn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}};var Sn=class extends Dt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Fn,this.environmentIntensity=1,this.environmentRotation=new Fn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var oo=class extends Yt{constructor(e=null,t=1,n=1,s,r,o,a,l,c=Et,h=Et,d,u){super(null,o,a,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ks=class extends qt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},as=new at,th=new at,Gr=[],nh=new Nn,Gf=new at,Bs=new Ze,zs=new jn,Ii=class extends Ze{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ks(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Gf)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Nn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,as),nh.copy(e.boundingBox).applyMatrix4(as),this.boundingBox.union(nh)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new jn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,as),zs.copy(e.boundingSphere).applyMatrix4(as),this.boundingSphere.union(zs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Bs.geometry=this.geometry,Bs.material=this.material,Bs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),zs.copy(this.boundingSphere),zs.applyMatrix4(n),e.ray.intersectsSphere(zs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,as),th.multiplyMatrices(n,as),Bs.matrixWorld=th,Bs.raycast(e,Gr);for(let o=0,a=Gr.length;o<a;o++){let l=Gr[o];l.instanceId=r,l.object=this,t.push(l)}Gr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ks(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new oo(new Float32Array(s*this.count),s,this.count,No,En));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},dc=new z,Wf=new z,Xf=new ze,Un=class{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=dc.subVectors(n,t).cross(Wf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(dc),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Xf.getNormalMatrix(e),s=this.coplanarPoint(dc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ti=new jn,qf=new Ve(.5,.5),Wr=new z,js=class{constructor(e=new Un,t=new Un,n=new Un,s=new Un,r=new Un,o=new Un){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=yn,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],p=r[7],g=r[8],x=r[9],m=r[10],f=r[11],v=r[12],y=r[13],_=r[14],T=r[15];if(s[0].setComponents(c-o,p-h,f-g,T-v).normalize(),s[1].setComponents(c+o,p+h,f+g,T+v).normalize(),s[2].setComponents(c+a,p+d,f+x,T+y).normalize(),s[3].setComponents(c-a,p-d,f-x,T-y).normalize(),n)s[4].setComponents(l,u,m,_).normalize(),s[5].setComponents(c-l,p-u,f-m,T-_).normalize();else if(s[4].setComponents(c-l,p-u,f-m,T-_).normalize(),t===yn)s[5].setComponents(c+l,p+u,f+m,T+_).normalize();else if(t===Hs)s[5].setComponents(l,u,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ti.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ti.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ti)}intersectsSprite(e){Ti.center.set(0,0,0);let t=qf.distanceTo(e.center);return Ti.radius=.7071067811865476+t,Ti.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ti)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Wr.x=s.normal.x>0?e.max.x:e.min.x,Wr.y=s.normal.y>0?e.max.y:e.min.y,Wr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Wr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ao=class extends pi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new tt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ih=new at,_c=new Xs,Xr=new jn,qr=new z,Qs=class extends Dt{constructor(e=new Ft,t=new ao){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Xr.copy(n.boundingSphere),Xr.applyMatrix4(s),Xr.radius+=r,e.ray.intersectsSphere(Xr)===!1)return;ih.copy(s).invert(),_c.copy(e.ray).applyMatrix4(ih);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,d=n.attributes.position;if(c!==null){let u=Math.max(0,o.start),p=Math.min(c.count,o.start+o.count);for(let g=u,x=p;g<x;g++){let m=c.getX(g);qr.fromBufferAttribute(d,m),sh(qr,m,l,s,e,t,this)}}else{let u=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let g=u,x=p;g<x;g++)qr.fromBufferAttribute(d,g),sh(qr,g,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function sh(i,e,t,n,s,r,o){let a=_c.distanceSqToPoint(i);if(a<t){let l=new z;_c.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var wn=class extends Yt{constructor(e,t,n=Zt,s,r,o,a=Et,l=Et,c,h=ls,d=1){if(h!==ls&&h!==xs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:d};super(u,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new us(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},er=class extends Yt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var co=class i extends Ft{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new vt(r,3)),this.setAttribute("normal",new vt(r.slice(),3)),this.setAttribute("uv",new vt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){let y=new z,_=new z,T=new z;for(let M=0;M<t.length;M+=3)p(t[M+0],y),p(t[M+1],_),p(t[M+2],T),l(y,_,T,v)}function l(v,y,_,T){let M=T+1,A=[];for(let C=0;C<=M;C++){A[C]=[];let S=v.clone().lerp(_,C/M),b=y.clone().lerp(_,C/M),I=M-C;for(let U=0;U<=I;U++)U===0&&C===M?A[C][U]=S:A[C][U]=S.clone().lerp(b,U/I)}for(let C=0;C<M;C++)for(let S=0;S<2*(M-C)-1;S++){let b=Math.floor(S/2);S%2===0?(u(A[C][b+1]),u(A[C+1][b]),u(A[C][b])):(u(A[C][b+1]),u(A[C+1][b+1]),u(A[C+1][b]))}}function c(v){let y=new z;for(let _=0;_<r.length;_+=3)y.x=r[_+0],y.y=r[_+1],y.z=r[_+2],y.normalize().multiplyScalar(v),r[_+0]=y.x,r[_+1]=y.y,r[_+2]=y.z}function h(){let v=new z;for(let y=0;y<r.length;y+=3){v.x=r[y+0],v.y=r[y+1],v.z=r[y+2];let _=m(v)/2/Math.PI+.5,T=f(v)/Math.PI+.5;o.push(_,1-T)}g(),d()}function d(){for(let v=0;v<o.length;v+=6){let y=o[v+0],_=o[v+2],T=o[v+4],M=Math.max(y,_,T),A=Math.min(y,_,T);M>.9&&A<.1&&(y<.2&&(o[v+0]+=1),_<.2&&(o[v+2]+=1),T<.2&&(o[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function p(v,y){let _=v*3;y.x=e[_+0],y.y=e[_+1],y.z=e[_+2]}function g(){let v=new z,y=new z,_=new z,T=new z,M=new Ve,A=new Ve,C=new Ve;for(let S=0,b=0;S<r.length;S+=9,b+=6){v.set(r[S+0],r[S+1],r[S+2]),y.set(r[S+3],r[S+4],r[S+5]),_.set(r[S+6],r[S+7],r[S+8]),M.set(o[b+0],o[b+1]),A.set(o[b+2],o[b+3]),C.set(o[b+4],o[b+5]),T.copy(v).add(y).add(_).divideScalar(3);let I=m(T);x(M,b+0,v,I),x(A,b+2,y,I),x(C,b+4,_,I)}}function x(v,y,_,T){T<0&&v.x===1&&(o[y]=v.x-1),_.x===0&&_.z===0&&(o[y]=T/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function f(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}};var tr=class i extends co{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var nn=class i extends Ft{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,d=e/a,u=t/l,p=[],g=[],x=[],m=[];for(let f=0;f<h;f++){let v=f*u-o;for(let y=0;y<c;y++){let _=y*d-r;g.push(_,-v,0),x.push(0,0,1),m.push(y/a),m.push(1-f/l)}}for(let f=0;f<l;f++)for(let v=0;v<a;v++){let y=v+c*f,_=v+c*(f+1),T=v+1+c*(f+1),M=v+1+c*f;p.push(y,_,M),p.push(_,T,M)}this.setIndex(p),this.setAttribute("position",new vt(g,3)),this.setAttribute("normal",new vt(x,3)),this.setAttribute("uv",new vt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var nr=class i extends Ft{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],d=new z,u=new z,p=[],g=[],x=[],m=[];for(let f=0;f<=n;f++){let v=[],y=f/n,_=0;f===0&&o===0?_=.5/t:f===n&&l===Math.PI&&(_=-.5/t);for(let T=0;T<=t;T++){let M=T/t;d.x=-e*Math.cos(s+M*r)*Math.sin(o+y*a),d.y=e*Math.cos(o+y*a),d.z=e*Math.sin(s+M*r)*Math.sin(o+y*a),g.push(d.x,d.y,d.z),u.copy(d).normalize(),x.push(u.x,u.y,u.z),m.push(M+_,1-y),v.push(c++)}h.push(v)}for(let f=0;f<n;f++)for(let v=0;v<t;v++){let y=h[f][v+1],_=h[f][v],T=h[f+1][v],M=h[f+1][v+1];(f!==0||o>0)&&p.push(y,_,M),(f!==n-1||l<Math.PI)&&p.push(_,T,M)}this.setIndex(p),this.setAttribute("position",new vt(g,3)),this.setAttribute("normal",new vt(x,3)),this.setAttribute("uv",new vt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var lo=class extends pi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Fh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ho=class extends pi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Yr(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Yf(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Pi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},uo=class extends Pi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:fc,endingEnd:fc}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case pc:r=e,a=2*t-n;break;case mc:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case pc:o=e,l=2*n-t;break;case mc:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,g=(n-t)/(s-t),x=g*g,m=x*g,f=-u*m+2*u*x-u*g,v=(1+u)*m+(-1.5-2*u)*x+(-.5+u)*g+1,y=(-1-p)*m+(1.5+p)*x+.5*g,_=p*m-p*x;for(let T=0;T!==a;++T)r[T]=f*o[h+T]+v*o[c+T]+y*o[l+T]+_*o[d+T];return r}},fo=class extends Pi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(s-t),d=1-h;for(let u=0;u!==a;++u)r[u]=o[c+u]*d+o[l+u]*h;return r}},po=class extends Pi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},sn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Yr(t,this.TimeBufferType),this.values=Yr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Yr(e.times,Array),values:Yr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new po(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new fo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new uo(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case ks:t=this.InterpolantFactoryMethodDiscrete;break;case Qr:t=this.InterpolantFactoryMethodLinear;break;case Zr:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ks;case this.InterpolantFactoryMethodLinear:return Qr;case this.InterpolantFactoryMethodSmooth:return Zr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&Yf(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Zr,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let d=a*n,u=d-n,p=d+n;for(let g=0;g!==n;++g){let x=t[d+g];if(x!==t[u+g]||x!==t[p+g]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let d=a*n,u=o*n;for(let p=0;p!==n;++p)t[u+p]=t[d+p]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};sn.prototype.ValueTypeName="";sn.prototype.TimeBufferType=Float32Array;sn.prototype.ValueBufferType=Float32Array;sn.prototype.DefaultInterpolation=Qr;var mi=class extends sn{constructor(e,t,n){super(e,t,n)}};mi.prototype.ValueTypeName="bool";mi.prototype.ValueBufferType=Array;mi.prototype.DefaultInterpolation=ks;mi.prototype.InterpolantFactoryMethodLinear=void 0;mi.prototype.InterpolantFactoryMethodSmooth=void 0;var mo=class extends sn{constructor(e,t,n,s){super(e,t,n,s)}};mo.prototype.ValueTypeName="color";var go=class extends sn{constructor(e,t,n,s){super(e,t,n,s)}};go.prototype.ValueTypeName="number";var xo=class extends Pi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)bn.slerpFlat(r,0,o,c-a,o,c,l);return r}},ir=class extends sn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new xo(this.times,this.values,this.getValueSize(),e)}};ir.prototype.ValueTypeName="quaternion";ir.prototype.InterpolantFactoryMethodSmooth=void 0;var gi=class extends sn{constructor(e,t,n){super(e,t,n)}};gi.prototype.ValueTypeName="string";gi.prototype.ValueBufferType=Array;gi.prototype.DefaultInterpolation=ks;gi.prototype.InterpolantFactoryMethodLinear=void 0;gi.prototype.InterpolantFactoryMethodSmooth=void 0;var _o=class extends sn{constructor(e,t,n,s){super(e,t,n,s)}};_o.prototype.ValueTypeName="vector";var vo=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let p=c[d],g=c[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Kh=new vo,yo=class{constructor(e){this.manager=e!==void 0?e:Kh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};yo.DEFAULT_MATERIAL_NAME="__DEFAULT";var xi=class extends Js{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var Mo=class extends Pt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Bc="\\[\\]\\.:\\/",Zf=new RegExp("["+Bc+"]","g"),zc="[^"+Bc+"]",Jf="[^"+Bc.replace("\\.","")+"]",$f=/((?:WC+[\/:])*)/.source.replace("WC",zc),Kf=/(WCOD+)?/.source.replace("WCOD",Jf),jf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",zc),Qf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",zc),ep=new RegExp("^"+$f+Kf+jf+Qf+"$"),tp=["material","materials","bones","map"],vc=class{constructor(e,t,n){let s=n||ft.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ft=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Zf,"")}static parseTrackName(e){let t=ep.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);tp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ft.Composite=vc;ft.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ft.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ft.prototype.GetterByBindingType=[ft.prototype._getValue_direct,ft.prototype._getValue_array,ft.prototype._getValue_arrayElement,ft.prototype._getValue_toArray];ft.prototype.SetterByBindingTypeAndVersioning=[[ft.prototype._setValue_direct,ft.prototype._setValue_direct_setNeedsUpdate,ft.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_array,ft.prototype._setValue_array_setNeedsUpdate,ft.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_arrayElement,ft.prototype._setValue_arrayElement_setNeedsUpdate,ft.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_fromArray,ft.prototype._setValue_fromArray_setNeedsUpdate,ft.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var V_=new Float32Array(1);function kc(i,e,t,n){let s=np(n);switch(t){case Pc:return i*e;case No:return i*e/s.components*s.byteLength;case Fo:return i*e/s.components*s.byteLength;case Dc:return i*e*2/s.components*s.byteLength;case Oo:return i*e*2/s.components*s.byteLength;case Lc:return i*e*3/s.components*s.byteLength;case dn:return i*e*4/s.components*s.byteLength;case Bo:return i*e*4/s.components*s.byteLength;case ar:case cr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case lr:case hr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ko:case Ho:return Math.max(i,16)*Math.max(e,8)/4;case zo:case Vo:return Math.max(i,8)*Math.max(e,8)/2;case Go:case Wo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Xo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case qo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Yo:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Zo:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Jo:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case $o:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Ko:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case jo:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Qo:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ea:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ta:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case na:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ia:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case sa:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case ra:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case oa:case aa:case ca:return Math.ceil(i/4)*Math.ceil(e/4)*16;case la:case ha:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ua:case da:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function np(i){switch(i){case zn:case Ac:return{byteLength:1,components:1};case ps:case Cc:case ms:return{byteLength:2,components:1};case Do:case Uo:return{byteLength:2,components:4};case Zt:case Lo:case En:return{byteLength:4,components:1};case Rc:case Ic:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Mu(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function sp(i){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,d=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,h),a.onUploadCallback();let p;if(c instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=i.SHORT;else if(c instanceof Uint32Array)p=i.UNSIGNED_INT;else if(c instanceof Int32Array)p=i.INT;else if(c instanceof Int8Array)p=i.BYTE;else if(c instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,l,c){let h=l.array,d=l.updateRanges;if(i.bindBuffer(c,a),d.length===0)i.bufferSubData(c,0,h);else{d.sort((p,g)=>p.start-g.start);let u=0;for(let p=1;p<d.length;p++){let g=d[u],x=d[p];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++u,d[u]=x)}d.length=u+1;for(let p=0,g=d.length;p<g;p++){let x=d[p];i.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var rp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,op=`#ifdef USE_ALPHAHASH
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
#endif`,ap=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,cp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,lp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,hp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,up=`#ifdef USE_AOMAP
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
#endif`,dp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,fp=`#ifdef USE_BATCHING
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
#endif`,pp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,mp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,gp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,xp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,_p=`#ifdef USE_IRIDESCENCE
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
#endif`,vp=`#ifdef USE_BUMPMAP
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
#endif`,yp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Mp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,bp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Sp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,wp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Tp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Ep=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ap=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Cp=`#define PI 3.141592653589793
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
} // validated`,Rp=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Ip=`vec3 transformedNormal = objectNormal;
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
#endif`,Pp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Lp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Dp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Up=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Np="gl_FragColor = linearToOutputTexel( gl_FragColor );",Fp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Op=`#ifdef USE_ENVMAP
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
#endif`,Bp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,zp=`#ifdef USE_ENVMAP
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
#endif`,kp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Vp=`#ifdef USE_ENVMAP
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
#endif`,Hp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Gp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Wp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Xp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,qp=`#ifdef USE_GRADIENTMAP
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
}`,Yp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Zp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Jp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,$p=`uniform bool receiveShadow;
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
#endif`,Kp=`#ifdef USE_ENVMAP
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
#endif`,jp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Qp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,em=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,tm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,nm=`PhysicalMaterial material;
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
#endif`,im=`struct PhysicalMaterial {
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
}`,sm=`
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
#endif`,rm=`#if defined( RE_IndirectDiffuse )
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
#endif`,om=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,am=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,cm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,hm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,um=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,dm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,fm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,pm=`#if defined( USE_POINTS_UV )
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
#endif`,mm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,gm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,xm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,_m=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,vm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ym=`#ifdef USE_MORPHTARGETS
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
#endif`,Mm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Sm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,wm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Tm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Em=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Am=`#ifdef USE_NORMALMAP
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
#endif`,Cm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Rm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Im=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Pm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Lm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Dm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Um=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Nm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Fm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Om=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Bm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,zm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,km=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Vm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Hm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Gm=`float getShadowMask() {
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
}`,Wm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Xm=`#ifdef USE_SKINNING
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
#endif`,qm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ym=`#ifdef USE_SKINNING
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
#endif`,Zm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Jm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,$m=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Km=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,jm=`#ifdef USE_TRANSMISSION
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
#endif`,Qm=`#ifdef USE_TRANSMISSION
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
#endif`,e0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,t0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,n0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,i0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,s0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,r0=`uniform sampler2D t2D;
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
}`,o0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,a0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,c0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,l0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,h0=`#include <common>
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
}`,u0=`#if DEPTH_PACKING == 3200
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
}`,d0=`#define DISTANCE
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
}`,f0=`#define DISTANCE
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
}`,p0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,m0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,g0=`uniform float scale;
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
}`,x0=`uniform vec3 diffuse;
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
}`,_0=`#include <common>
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
}`,v0=`uniform vec3 diffuse;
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
}`,y0=`#define LAMBERT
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
}`,M0=`#define LAMBERT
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
}`,b0=`#define MATCAP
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
}`,S0=`#define MATCAP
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
}`,w0=`#define NORMAL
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
}`,T0=`#define NORMAL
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
}`,E0=`#define PHONG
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
}`,A0=`#define PHONG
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
}`,C0=`#define STANDARD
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
}`,R0=`#define STANDARD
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
}`,I0=`#define TOON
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
}`,P0=`#define TOON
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
}`,L0=`uniform float size;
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
}`,D0=`uniform vec3 diffuse;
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
}`,U0=`#include <common>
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
}`,N0=`uniform vec3 color;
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
}`,F0=`uniform float rotation;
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
}`,O0=`uniform vec3 diffuse;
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
}`,He={alphahash_fragment:rp,alphahash_pars_fragment:op,alphamap_fragment:ap,alphamap_pars_fragment:cp,alphatest_fragment:lp,alphatest_pars_fragment:hp,aomap_fragment:up,aomap_pars_fragment:dp,batching_pars_vertex:fp,batching_vertex:pp,begin_vertex:mp,beginnormal_vertex:gp,bsdfs:xp,iridescence_fragment:_p,bumpmap_pars_fragment:vp,clipping_planes_fragment:yp,clipping_planes_pars_fragment:Mp,clipping_planes_pars_vertex:bp,clipping_planes_vertex:Sp,color_fragment:wp,color_pars_fragment:Tp,color_pars_vertex:Ep,color_vertex:Ap,common:Cp,cube_uv_reflection_fragment:Rp,defaultnormal_vertex:Ip,displacementmap_pars_vertex:Pp,displacementmap_vertex:Lp,emissivemap_fragment:Dp,emissivemap_pars_fragment:Up,colorspace_fragment:Np,colorspace_pars_fragment:Fp,envmap_fragment:Op,envmap_common_pars_fragment:Bp,envmap_pars_fragment:zp,envmap_pars_vertex:kp,envmap_physical_pars_fragment:Kp,envmap_vertex:Vp,fog_vertex:Hp,fog_pars_vertex:Gp,fog_fragment:Wp,fog_pars_fragment:Xp,gradientmap_pars_fragment:qp,lightmap_pars_fragment:Yp,lights_lambert_fragment:Zp,lights_lambert_pars_fragment:Jp,lights_pars_begin:$p,lights_toon_fragment:jp,lights_toon_pars_fragment:Qp,lights_phong_fragment:em,lights_phong_pars_fragment:tm,lights_physical_fragment:nm,lights_physical_pars_fragment:im,lights_fragment_begin:sm,lights_fragment_maps:rm,lights_fragment_end:om,logdepthbuf_fragment:am,logdepthbuf_pars_fragment:cm,logdepthbuf_pars_vertex:lm,logdepthbuf_vertex:hm,map_fragment:um,map_pars_fragment:dm,map_particle_fragment:fm,map_particle_pars_fragment:pm,metalnessmap_fragment:mm,metalnessmap_pars_fragment:gm,morphinstance_vertex:xm,morphcolor_vertex:_m,morphnormal_vertex:vm,morphtarget_pars_vertex:ym,morphtarget_vertex:Mm,normal_fragment_begin:bm,normal_fragment_maps:Sm,normal_pars_fragment:wm,normal_pars_vertex:Tm,normal_vertex:Em,normalmap_pars_fragment:Am,clearcoat_normal_fragment_begin:Cm,clearcoat_normal_fragment_maps:Rm,clearcoat_pars_fragment:Im,iridescence_pars_fragment:Pm,opaque_fragment:Lm,packing:Dm,premultiplied_alpha_fragment:Um,project_vertex:Nm,dithering_fragment:Fm,dithering_pars_fragment:Om,roughnessmap_fragment:Bm,roughnessmap_pars_fragment:zm,shadowmap_pars_fragment:km,shadowmap_pars_vertex:Vm,shadowmap_vertex:Hm,shadowmask_pars_fragment:Gm,skinbase_vertex:Wm,skinning_pars_vertex:Xm,skinning_vertex:qm,skinnormal_vertex:Ym,specularmap_fragment:Zm,specularmap_pars_fragment:Jm,tonemapping_fragment:$m,tonemapping_pars_fragment:Km,transmission_fragment:jm,transmission_pars_fragment:Qm,uv_pars_fragment:e0,uv_pars_vertex:t0,uv_vertex:n0,worldpos_vertex:i0,background_vert:s0,background_frag:r0,backgroundCube_vert:o0,backgroundCube_frag:a0,cube_vert:c0,cube_frag:l0,depth_vert:h0,depth_frag:u0,distanceRGBA_vert:d0,distanceRGBA_frag:f0,equirect_vert:p0,equirect_frag:m0,linedashed_vert:g0,linedashed_frag:x0,meshbasic_vert:_0,meshbasic_frag:v0,meshlambert_vert:y0,meshlambert_frag:M0,meshmatcap_vert:b0,meshmatcap_frag:S0,meshnormal_vert:w0,meshnormal_frag:T0,meshphong_vert:E0,meshphong_frag:A0,meshphysical_vert:C0,meshphysical_frag:R0,meshtoon_vert:I0,meshtoon_frag:P0,points_vert:L0,points_frag:D0,shadow_vert:U0,shadow_frag:N0,sprite_vert:F0,sprite_frag:O0},le={common:{diffuse:{value:new tt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ze}},envmap:{envMap:{value:null},envMapRotation:{value:new ze},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ze},normalScale:{value:new Ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new tt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new tt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0},uvTransform:{value:new ze}},sprite:{diffuse:{value:new tt(16777215)},opacity:{value:1},center:{value:new Ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}}},kn={basic:{uniforms:kt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.fog]),vertexShader:He.meshbasic_vert,fragmentShader:He.meshbasic_frag},lambert:{uniforms:kt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new tt(0)}}]),vertexShader:He.meshlambert_vert,fragmentShader:He.meshlambert_frag},phong:{uniforms:kt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new tt(0)},specular:{value:new tt(1118481)},shininess:{value:30}}]),vertexShader:He.meshphong_vert,fragmentShader:He.meshphong_frag},standard:{uniforms:kt([le.common,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.roughnessmap,le.metalnessmap,le.fog,le.lights,{emissive:{value:new tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag},toon:{uniforms:kt([le.common,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.gradientmap,le.fog,le.lights,{emissive:{value:new tt(0)}}]),vertexShader:He.meshtoon_vert,fragmentShader:He.meshtoon_frag},matcap:{uniforms:kt([le.common,le.bumpmap,le.normalmap,le.displacementmap,le.fog,{matcap:{value:null}}]),vertexShader:He.meshmatcap_vert,fragmentShader:He.meshmatcap_frag},points:{uniforms:kt([le.points,le.fog]),vertexShader:He.points_vert,fragmentShader:He.points_frag},dashed:{uniforms:kt([le.common,le.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:He.linedashed_vert,fragmentShader:He.linedashed_frag},depth:{uniforms:kt([le.common,le.displacementmap]),vertexShader:He.depth_vert,fragmentShader:He.depth_frag},normal:{uniforms:kt([le.common,le.bumpmap,le.normalmap,le.displacementmap,{opacity:{value:1}}]),vertexShader:He.meshnormal_vert,fragmentShader:He.meshnormal_frag},sprite:{uniforms:kt([le.sprite,le.fog]),vertexShader:He.sprite_vert,fragmentShader:He.sprite_frag},background:{uniforms:{uvTransform:{value:new ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:He.background_vert,fragmentShader:He.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ze}},vertexShader:He.backgroundCube_vert,fragmentShader:He.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:He.cube_vert,fragmentShader:He.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:He.equirect_vert,fragmentShader:He.equirect_frag},distanceRGBA:{uniforms:kt([le.common,le.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:He.distanceRGBA_vert,fragmentShader:He.distanceRGBA_frag},shadow:{uniforms:kt([le.lights,le.fog,{color:{value:new tt(0)},opacity:{value:1}}]),vertexShader:He.shadow_vert,fragmentShader:He.shadow_frag}};kn.physical={uniforms:kt([kn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ze},clearcoatNormalScale:{value:new Ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ze},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ze},sheen:{value:0},sheenColor:{value:new tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ze},transmissionSamplerSize:{value:new Ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ze},attenuationDistance:{value:0},attenuationColor:{value:new tt(0)},specularColor:{value:new tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ze},anisotropyVector:{value:new Ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ze}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag};var fa={r:0,b:0,g:0},Ni=new Fn,B0=new at;function z0(i,e,t,n,s,r,o){let a=new tt(0),l=r===!0?0:1,c,h,d=null,u=0,p=null;function g(y){let _=y.isScene===!0?y.background:null;return _&&_.isTexture&&(_=(y.backgroundBlurriness>0?t:e).get(_)),_}function x(y){let _=!1,T=g(y);T===null?f(a,l):T&&T.isColor&&(f(T,1),_=!0);let M=i.xr.getEnvironmentBlendMode();M==="additive"?n.buffers.color.setClear(0,0,0,1,o):M==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(y,_){let T=g(_);T&&(T.isCubeTexture||T.mapping===rr)?(h===void 0&&(h=new Ze(new ds(1,1,1),new it({name:"BackgroundCubeMaterial",uniforms:Ui(kn.backgroundCube.uniforms),vertexShader:kn.backgroundCube.vertexShader,fragmentShader:kn.backgroundCube.fragmentShader,side:Ot,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(M,A,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Ni.copy(_.backgroundRotation),Ni.x*=-1,Ni.y*=-1,Ni.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Ni.y*=-1,Ni.z*=-1),h.material.uniforms.envMap.value=T,h.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(B0.makeRotationFromEuler(Ni)),h.material.toneMapped=Ke.getTransfer(T.colorSpace)!==rt,(d!==T||u!==T.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,d=T,u=T.version,p=i.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):T&&T.isTexture&&(c===void 0&&(c=new Ze(new nn(2,2),new it({name:"BackgroundMaterial",uniforms:Ui(kn.background.uniforms),vertexShader:kn.background.vertexShader,fragmentShader:kn.background.fragmentShader,side:$n,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=T,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=Ke.getTransfer(T.colorSpace)!==rt,T.matrixAutoUpdate===!0&&T.updateMatrix(),c.material.uniforms.uvTransform.value.copy(T.matrix),(d!==T||u!==T.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,d=T,u=T.version,p=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function f(y,_){y.getRGB(fa,Oc(i)),n.buffers.color.setClear(fa.r,fa.g,fa.b,_,o)}function v(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,_=1){a.set(y),l=_,f(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,f(a,l)},render:x,addToRenderList:m,dispose:v}}function k0(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,o=!1;function a(b,I,U,V,D){let B=!1,W=d(V,U,I);r!==W&&(r=W,c(r.object)),B=p(b,V,U,D),B&&g(b,V,U,D),D!==null&&e.update(D,i.ELEMENT_ARRAY_BUFFER),(B||o)&&(o=!1,_(b,I,U,V),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(D).buffer))}function l(){return i.createVertexArray()}function c(b){return i.bindVertexArray(b)}function h(b){return i.deleteVertexArray(b)}function d(b,I,U){let V=U.wireframe===!0,D=n[b.id];D===void 0&&(D={},n[b.id]=D);let B=D[I.id];B===void 0&&(B={},D[I.id]=B);let W=B[V];return W===void 0&&(W=u(l()),B[V]=W),W}function u(b){let I=[],U=[],V=[];for(let D=0;D<t;D++)I[D]=0,U[D]=0,V[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:U,attributeDivisors:V,object:b,attributes:{},index:null}}function p(b,I,U,V){let D=r.attributes,B=I.attributes,W=0,Z=U.getAttributes();for(let O in Z)if(Z[O].location>=0){let $=D[O],oe=B[O];if(oe===void 0&&(O==="instanceMatrix"&&b.instanceMatrix&&(oe=b.instanceMatrix),O==="instanceColor"&&b.instanceColor&&(oe=b.instanceColor)),$===void 0||$.attribute!==oe||oe&&$.data!==oe.data)return!0;W++}return r.attributesNum!==W||r.index!==V}function g(b,I,U,V){let D={},B=I.attributes,W=0,Z=U.getAttributes();for(let O in Z)if(Z[O].location>=0){let $=B[O];$===void 0&&(O==="instanceMatrix"&&b.instanceMatrix&&($=b.instanceMatrix),O==="instanceColor"&&b.instanceColor&&($=b.instanceColor));let oe={};oe.attribute=$,$&&$.data&&(oe.data=$.data),D[O]=oe,W++}r.attributes=D,r.attributesNum=W,r.index=V}function x(){let b=r.newAttributes;for(let I=0,U=b.length;I<U;I++)b[I]=0}function m(b){f(b,0)}function f(b,I){let U=r.newAttributes,V=r.enabledAttributes,D=r.attributeDivisors;U[b]=1,V[b]===0&&(i.enableVertexAttribArray(b),V[b]=1),D[b]!==I&&(i.vertexAttribDivisor(b,I),D[b]=I)}function v(){let b=r.newAttributes,I=r.enabledAttributes;for(let U=0,V=I.length;U<V;U++)I[U]!==b[U]&&(i.disableVertexAttribArray(U),I[U]=0)}function y(b,I,U,V,D,B,W){W===!0?i.vertexAttribIPointer(b,I,U,D,B):i.vertexAttribPointer(b,I,U,V,D,B)}function _(b,I,U,V){x();let D=V.attributes,B=U.getAttributes(),W=I.defaultAttributeValues;for(let Z in B){let O=B[Z];if(O.location>=0){let ee=D[Z];if(ee===void 0&&(Z==="instanceMatrix"&&b.instanceMatrix&&(ee=b.instanceMatrix),Z==="instanceColor"&&b.instanceColor&&(ee=b.instanceColor)),ee!==void 0){let $=ee.normalized,oe=ee.itemSize,Ae=e.get(ee);if(Ae===void 0)continue;let Ue=Ae.buffer,We=Ae.type,qe=Ae.bytesPerElement,q=We===i.INT||We===i.UNSIGNED_INT||ee.gpuType===Lo;if(ee.isInterleavedBufferAttribute){let K=ee.data,fe=K.stride,Ce=ee.offset;if(K.isInstancedInterleavedBuffer){for(let ye=0;ye<O.locationSize;ye++)f(O.location+ye,K.meshPerAttribute);b.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let ye=0;ye<O.locationSize;ye++)m(O.location+ye);i.bindBuffer(i.ARRAY_BUFFER,Ue);for(let ye=0;ye<O.locationSize;ye++)y(O.location+ye,oe/O.locationSize,We,$,fe*qe,(Ce+oe/O.locationSize*ye)*qe,q)}else{if(ee.isInstancedBufferAttribute){for(let K=0;K<O.locationSize;K++)f(O.location+K,ee.meshPerAttribute);b.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let K=0;K<O.locationSize;K++)m(O.location+K);i.bindBuffer(i.ARRAY_BUFFER,Ue);for(let K=0;K<O.locationSize;K++)y(O.location+K,oe/O.locationSize,We,$,oe*qe,oe/O.locationSize*K*qe,q)}}else if(W!==void 0){let $=W[Z];if($!==void 0)switch($.length){case 2:i.vertexAttrib2fv(O.location,$);break;case 3:i.vertexAttrib3fv(O.location,$);break;case 4:i.vertexAttrib4fv(O.location,$);break;default:i.vertexAttrib1fv(O.location,$)}}}}v()}function T(){C();for(let b in n){let I=n[b];for(let U in I){let V=I[U];for(let D in V)h(V[D].object),delete V[D];delete I[U]}delete n[b]}}function M(b){if(n[b.id]===void 0)return;let I=n[b.id];for(let U in I){let V=I[U];for(let D in V)h(V[D].object),delete V[D];delete I[U]}delete n[b.id]}function A(b){for(let I in n){let U=n[I];if(U[b.id]===void 0)continue;let V=U[b.id];for(let D in V)h(V[D].object),delete V[D];delete U[b.id]}}function C(){S(),o=!0,r!==s&&(r=s,c(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:S,dispose:T,releaseStatesOfGeometry:M,releaseStatesOfProgram:A,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function V0(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function o(c,h,d){d!==0&&(i.drawArraysInstanced(n,c,h,d),t.update(h,n,d))}function a(c,h,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let p=0;for(let g=0;g<d;g++)p+=h[g];t.update(p,n,1)}function l(c,h,d,u){if(d===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)o(c[g],h[g],u[g]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,h,0,u,0,d);let g=0;for(let x=0;x<d;x++)g+=h[x]*u[x];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function H0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(A){return!(A!==dn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){let C=A===ms&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==zn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==En&&!C)}function l(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=g>0,M=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:p,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:_,vertexTextures:T,maxSamples:M}}function G0(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Un,a=new ze,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let p=d.length!==0||u||n!==0||s;return s=u,n=d.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,p){let g=d.clippingPlanes,x=d.clipIntersection,m=d.clipShadows,f=i.get(d);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let v=r?0:n,y=v*4,_=f.clippingState||null;l.value=_,_=h(g,u,y,p);for(let T=0;T!==y;++T)_[T]=t[T];f.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,u,p,g){let x=d!==null?d.length:0,m=null;if(x!==0){if(m=l.value,g!==!0||m===null){let f=p+x*4,v=u.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<f)&&(m=new Float32Array(f));for(let y=0,_=p;y!==x;++y,_+=4)o.copy(d[y]).applyMatrix4(v,a),o.normal.toArray(m,_),m[_+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}function W0(i){let e=new WeakMap;function t(o,a){return a===Ro?o.mapping=Li:a===Io&&(o.mapping=Di),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Ro||a===Io)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new ro(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var vs=4,jh=[.125,.215,.35,.446,.526,.582],Bi=20,Vc=new xi,Qh=new tt,Hc=null,Gc=0,Wc=0,Xc=!1,Oi=(1+Math.sqrt(5))/2,_s=1/Oi,eu=[new z(-Oi,_s,0),new z(Oi,_s,0),new z(-_s,0,Oi),new z(_s,0,Oi),new z(0,Oi,-_s),new z(0,Oi,_s),new z(-1,1,-1),new z(1,1,-1),new z(-1,1,1),new z(1,1,1)],X0=new z,ga=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=X0}=r;Hc=this._renderer.getRenderTarget(),Gc=this._renderer.getActiveCubeFace(),Wc=this._renderer.getActiveMipmapLevel(),Xc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=iu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Hc,Gc,Wc),this._renderer.xr.enabled=Xc,e.scissorTest=!1,pa(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Li||e.mapping===Di?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Hc=this._renderer.getRenderTarget(),Gc=this._renderer.getActiveCubeFace(),Wc=this._renderer.getActiveMipmapLevel(),Xc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Mn,minFilter:Mn,generateMipmaps:!1,type:ms,format:dn,colorSpace:Ri,depthBuffer:!1},s=tu(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=tu(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=q0(r)),this._blurMaterial=Y0(r,e,t)}return s}_compileMaterial(e){let t=new Ze(this._lodPlanes[0],e);this._renderer.compile(t,Vc)}_sceneToCubeUV(e,t,n,s,r){let l=new Pt(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],d=this._renderer,u=d.autoClear,p=d.toneMapping;d.getClearColor(Qh),d.toneMapping=ei,d.autoClear=!1,d.state.buffers.depth.getReversed()&&(d.setRenderTarget(s),d.clearDepth(),d.setRenderTarget(null));let x=new Qn({name:"PMREM.Background",side:Ot,depthWrite:!1,depthTest:!1}),m=new Ze(new ds,x),f=!1,v=e.background;v?v.isColor&&(x.color.copy(v),e.background=null,f=!0):(x.color.copy(Qh),f=!0);for(let y=0;y<6;y++){let _=y%3;_===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[y],r.y,r.z)):_===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[y]));let T=this._cubeSize;pa(s,_*T,y>2?T:0,T,T),d.setRenderTarget(s),f&&d.render(m,l),d.render(e,l)}m.geometry.dispose(),m.material.dispose(),d.toneMapping=p,d.autoClear=u,e.background=v}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Li||e.mapping===Di;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=iu()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=nu());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Ze(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;pa(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,Vc)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=eu[(s-r-1)%eu.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,d=new Ze(this._lodPlanes[s],c),u=c.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Bi-1),x=r/g,m=isFinite(r)?1+Math.floor(h*x):Bi;m>Bi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Bi}`);let f=[],v=0;for(let A=0;A<Bi;++A){let C=A/x,S=Math.exp(-C*C/2);f.push(S),A===0?v+=S:A<m&&(v+=2*S)}for(let A=0;A<f.length;A++)f[A]=f[A]/v;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=f,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);let{_lodMax:y}=this;u.dTheta.value=g,u.mipInt.value=y-n;let _=this._sizeLods[s],T=3*_*(s>y-vs?s-y+vs:0),M=4*(this._cubeSize-_);pa(t,T,M,3*_,2*_),l.setRenderTarget(t),l.render(d,Vc)}};function q0(i){let e=[],t=[],n=[],s=i,r=i-vs+1+jh.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let l=1/a;o>i-vs?l=jh[o-i+vs-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),h=-c,d=1+c,u=[h,h,d,h,d,d,h,h,d,d,h,d],p=6,g=6,x=3,m=2,f=1,v=new Float32Array(x*g*p),y=new Float32Array(m*g*p),_=new Float32Array(f*g*p);for(let M=0;M<p;M++){let A=M%3*2/3-1,C=M>2?0:-1,S=[A,C,0,A+2/3,C,0,A+2/3,C+1,0,A,C,0,A+2/3,C+1,0,A,C+1,0];v.set(S,x*g*M),y.set(u,m*g*M);let b=[M,M,M,M,M,M];_.set(b,f*g*M)}let T=new Ft;T.setAttribute("position",new qt(v,x)),T.setAttribute("uv",new qt(y,m)),T.setAttribute("faceIndex",new qt(_,f)),e.push(T),s>vs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function tu(i,e,t){let n=new Lt(i,e,t);return n.texture.mapping=rr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function pa(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Y0(i,e,t){let n=new Float32Array(Bi),s=new z(0,1,0);return new it({name:"SphericalGaussianBlur",defines:{n:Bi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:tl(),fragmentShader:`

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
		`,blending:Tn,depthTest:!1,depthWrite:!1})}function nu(){return new it({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:tl(),fragmentShader:`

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
		`,blending:Tn,depthTest:!1,depthWrite:!1})}function iu(){return new it({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:tl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Tn,depthTest:!1,depthWrite:!1})}function tl(){return`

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
	`}function Z0(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===Ro||l===Io,h=l===Li||l===Di;if(c||h){let d=e.get(a),u=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return t===null&&(t=new ga(i)),d=c?t.fromEquirectangular(a,d):t.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,e.set(a,d),d.texture;if(d!==void 0)return d.texture;{let p=a.image;return c&&p&&p.height>0||h&&p&&s(p)?(t===null&&(t=new ga(i)),d=c?t.fromEquirectangular(a):t.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,e.set(a,d),a.addEventListener("dispose",r),d.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function J0(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&hs("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function $0(i,e,t,n){let s={},r=new WeakMap;function o(d){let u=d.target;u.index!==null&&e.remove(u.index);for(let g in u.attributes)e.remove(u.attributes[g]);u.removeEventListener("dispose",o),delete s[u.id];let p=r.get(u);p&&(e.remove(p),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function a(d,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,t.memory.geometries++),u}function l(d){let u=d.attributes;for(let p in u)e.update(u[p],i.ARRAY_BUFFER)}function c(d){let u=[],p=d.index,g=d.attributes.position,x=0;if(p!==null){let v=p.array;x=p.version;for(let y=0,_=v.length;y<_;y+=3){let T=v[y+0],M=v[y+1],A=v[y+2];u.push(T,M,M,A,A,T)}}else if(g!==void 0){let v=g.array;x=g.version;for(let y=0,_=v.length/3-1;y<_;y+=3){let T=y+0,M=y+1,A=y+2;u.push(T,M,M,A,A,T)}}else return;let m=new(Fc(u)?Zs:Ys)(u,1);m.version=x;let f=r.get(d);f&&e.remove(f),r.set(d,m)}function h(d){let u=r.get(d);if(u){let p=d.index;p!==null&&u.version<p.version&&c(d)}else c(d);return r.get(d)}return{get:a,update:l,getWireframeAttribute:h}}function K0(i,e,t){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,p){i.drawElements(n,p,r,u*o),t.update(p,n,1)}function c(u,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,u*o,g),t.update(p,n,g))}function h(u,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,u,0,g);let m=0;for(let f=0;f<g;f++)m+=p[f];t.update(m,n,1)}function d(u,p,g,x){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<u.length;f++)c(u[f]/o,p[f],x[f]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,u,0,x,0,g);let f=0;for(let v=0;v<g;v++)f+=p[v]*x[v];t.update(f,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function j0(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Q0(i,e,t){let n=new WeakMap,s=new lt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(a);if(u===void 0||u.count!==d){let S=function(){A.dispose(),n.delete(a),a.removeEventListener("dispose",S)};u!==void 0&&u.texture.dispose();let p=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],y=0;p===!0&&(y=1),g===!0&&(y=2),x===!0&&(y=3);let _=a.attributes.position.count*y,T=1;_>e.maxTextureSize&&(T=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);let M=new Float32Array(_*T*4*d),A=new Ws(M,_,T,d);A.type=En,A.needsUpdate=!0;let C=y*4;for(let b=0;b<d;b++){let I=m[b],U=f[b],V=v[b],D=_*T*4*b;for(let B=0;B<I.count;B++){let W=B*C;p===!0&&(s.fromBufferAttribute(I,B),M[D+W+0]=s.x,M[D+W+1]=s.y,M[D+W+2]=s.z,M[D+W+3]=0),g===!0&&(s.fromBufferAttribute(U,B),M[D+W+4]=s.x,M[D+W+5]=s.y,M[D+W+6]=s.z,M[D+W+7]=0),x===!0&&(s.fromBufferAttribute(V,B),M[D+W+8]=s.x,M[D+W+9]=s.y,M[D+W+10]=s.z,M[D+W+11]=V.itemSize===4?s.w:1)}}u={count:d,texture:A,size:new Ve(_,T)},n.set(a,u),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let p=0;for(let x=0;x<c.length;x++)p+=c[x];let g=a.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function eg(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,d=e.get(l,h);if(s.get(d)!==c&&(e.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let u=l.skeleton;s.get(u)!==c&&(u.update(),s.set(u,c))}return d}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}var bu=new Yt,su=new wn(1,1),Su=new Ws,wu=new io,Tu=new $s,ru=[],ou=[],au=new Float32Array(16),cu=new Float32Array(9),lu=new Float32Array(4);function Ms(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=ru[s];if(r===void 0&&(r=new Float32Array(s),ru[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function Ct(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Rt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function _a(i,e){let t=ou[e];t===void 0&&(t=new Int32Array(e),ou[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function tg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function ng(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ct(t,e))return;i.uniform2fv(this.addr,e),Rt(t,e)}}function ig(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ct(t,e))return;i.uniform3fv(this.addr,e),Rt(t,e)}}function sg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ct(t,e))return;i.uniform4fv(this.addr,e),Rt(t,e)}}function rg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ct(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Rt(t,e)}else{if(Ct(t,n))return;lu.set(n),i.uniformMatrix2fv(this.addr,!1,lu),Rt(t,n)}}function og(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ct(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Rt(t,e)}else{if(Ct(t,n))return;cu.set(n),i.uniformMatrix3fv(this.addr,!1,cu),Rt(t,n)}}function ag(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ct(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Rt(t,e)}else{if(Ct(t,n))return;au.set(n),i.uniformMatrix4fv(this.addr,!1,au),Rt(t,n)}}function cg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function lg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ct(t,e))return;i.uniform2iv(this.addr,e),Rt(t,e)}}function hg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ct(t,e))return;i.uniform3iv(this.addr,e),Rt(t,e)}}function ug(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ct(t,e))return;i.uniform4iv(this.addr,e),Rt(t,e)}}function dg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function fg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ct(t,e))return;i.uniform2uiv(this.addr,e),Rt(t,e)}}function pg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ct(t,e))return;i.uniform3uiv(this.addr,e),Rt(t,e)}}function mg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ct(t,e))return;i.uniform4uiv(this.addr,e),Rt(t,e)}}function gg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(su.compareFunction=Uc,r=su):r=bu,t.setTexture2D(e||r,s)}function xg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||wu,s)}function _g(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Tu,s)}function vg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Su,s)}function yg(i){switch(i){case 5126:return tg;case 35664:return ng;case 35665:return ig;case 35666:return sg;case 35674:return rg;case 35675:return og;case 35676:return ag;case 5124:case 35670:return cg;case 35667:case 35671:return lg;case 35668:case 35672:return hg;case 35669:case 35673:return ug;case 5125:return dg;case 36294:return fg;case 36295:return pg;case 36296:return mg;case 35678:case 36198:case 36298:case 36306:case 35682:return gg;case 35679:case 36299:case 36307:return xg;case 35680:case 36300:case 36308:case 36293:return _g;case 36289:case 36303:case 36311:case 36292:return vg}}function Mg(i,e){i.uniform1fv(this.addr,e)}function bg(i,e){let t=Ms(e,this.size,2);i.uniform2fv(this.addr,t)}function Sg(i,e){let t=Ms(e,this.size,3);i.uniform3fv(this.addr,t)}function wg(i,e){let t=Ms(e,this.size,4);i.uniform4fv(this.addr,t)}function Tg(i,e){let t=Ms(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Eg(i,e){let t=Ms(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Ag(i,e){let t=Ms(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Cg(i,e){i.uniform1iv(this.addr,e)}function Rg(i,e){i.uniform2iv(this.addr,e)}function Ig(i,e){i.uniform3iv(this.addr,e)}function Pg(i,e){i.uniform4iv(this.addr,e)}function Lg(i,e){i.uniform1uiv(this.addr,e)}function Dg(i,e){i.uniform2uiv(this.addr,e)}function Ug(i,e){i.uniform3uiv(this.addr,e)}function Ng(i,e){i.uniform4uiv(this.addr,e)}function Fg(i,e,t){let n=this.cache,s=e.length,r=_a(t,s);Ct(n,r)||(i.uniform1iv(this.addr,r),Rt(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||bu,r[o])}function Og(i,e,t){let n=this.cache,s=e.length,r=_a(t,s);Ct(n,r)||(i.uniform1iv(this.addr,r),Rt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||wu,r[o])}function Bg(i,e,t){let n=this.cache,s=e.length,r=_a(t,s);Ct(n,r)||(i.uniform1iv(this.addr,r),Rt(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Tu,r[o])}function zg(i,e,t){let n=this.cache,s=e.length,r=_a(t,s);Ct(n,r)||(i.uniform1iv(this.addr,r),Rt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Su,r[o])}function kg(i){switch(i){case 5126:return Mg;case 35664:return bg;case 35665:return Sg;case 35666:return wg;case 35674:return Tg;case 35675:return Eg;case 35676:return Ag;case 5124:case 35670:return Cg;case 35667:case 35671:return Rg;case 35668:case 35672:return Ig;case 35669:case 35673:return Pg;case 5125:return Lg;case 36294:return Dg;case 36295:return Ug;case 36296:return Ng;case 35678:case 36198:case 36298:case 36306:case 35682:return Fg;case 35679:case 36299:case 36307:return Og;case 35680:case 36300:case 36308:case 36293:return Bg;case 36289:case 36303:case 36311:case 36292:return zg}}var Yc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=yg(t.type)}},Zc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=kg(t.type)}},Jc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},qc=/(\w+)(\])?(\[|\.)?/g;function hu(i,e){i.seq.push(e),i.map[e.id]=e}function Vg(i,e,t){let n=i.name,s=n.length;for(qc.lastIndex=0;;){let r=qc.exec(n),o=qc.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){hu(t,c===void 0?new Yc(a,i,e):new Zc(a,i,e));break}else{let d=t.map[a];d===void 0&&(d=new Jc(a),hu(t,d)),t=d}}}var ys=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);Vg(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function uu(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Hg=37297,Gg=0;function Wg(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var du=new ze;function Xg(i){Ke._getMatrix(du,Ke.workingColorSpace,i);let e=`mat3( ${du.elements.map(t=>t.toFixed(4))} )`;switch(Ke.getTransfer(i)){case Vs:return[e,"LinearTransferOETF"];case rt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function fu(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+Wg(i.getShaderSource(e),a)}else return r}function qg(i,e){let t=Xg(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Yg(i,e){let t;switch(e){case Ch:t="Linear";break;case Rh:t="Reinhard";break;case Ih:t="Cineon";break;case Ph:t="ACESFilmic";break;case Dh:t="AgX";break;case Uh:t="Neutral";break;case Lh:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var ma=new z;function Zg(){Ke.getLuminanceCoefficients(ma);let i=ma.x.toFixed(4),e=ma.y.toFixed(4),t=ma.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Jg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(dr).join(`
`)}function $g(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Kg(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function dr(i){return i!==""}function pu(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function mu(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var jg=/^[ \t]*#include +<([\w\d./]+)>/gm;function $c(i){return i.replace(jg,ex)}var Qg=new Map;function ex(i,e){let t=He[e];if(t===void 0){let n=Qg.get(e);if(n!==void 0)t=He[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return $c(t)}var tx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function gu(i){return i.replace(tx,nx)}function nx(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function xu(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function ix(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Mc?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===ah?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===On&&(e="SHADOWMAP_TYPE_VSM"),e}function sx(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Li:case Di:e="ENVMAP_TYPE_CUBE";break;case rr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function rx(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Di&&(e="ENVMAP_MODE_REFRACTION"),e}function ox(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case wc:e="ENVMAP_BLENDING_MULTIPLY";break;case Eh:e="ENVMAP_BLENDING_MIX";break;case Ah:e="ENVMAP_BLENDING_ADD";break}return e}function ax(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function cx(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=ix(t),c=sx(t),h=rx(t),d=ox(t),u=ax(t),p=Jg(t),g=$g(r),x=s.createProgram(),m,f,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(dr).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(dr).join(`
`),f.length>0&&(f+=`
`)):(m=[xu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(dr).join(`
`),f=[xu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ei?"#define TONE_MAPPING":"",t.toneMapping!==ei?He.tonemapping_pars_fragment:"",t.toneMapping!==ei?Yg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",He.colorspace_pars_fragment,qg("linearToOutputTexel",t.outputColorSpace),Zg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(dr).join(`
`)),o=$c(o),o=pu(o,t),o=mu(o,t),a=$c(a),a=pu(a,t),a=mu(a,t),o=gu(o),a=gu(a),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",t.glslVersion===Nc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Nc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let y=v+m+o,_=v+f+a,T=uu(s,s.VERTEX_SHADER,y),M=uu(s,s.FRAGMENT_SHADER,_);s.attachShader(x,T),s.attachShader(x,M),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function A(I){if(i.debug.checkShaderErrors){let U=s.getProgramInfoLog(x)||"",V=s.getShaderInfoLog(T)||"",D=s.getShaderInfoLog(M)||"",B=U.trim(),W=V.trim(),Z=D.trim(),O=!0,ee=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,T,M);else{let $=fu(s,T,"vertex"),oe=fu(s,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+B+`
`+$+`
`+oe)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(W===""||Z==="")&&(ee=!1);ee&&(I.diagnostics={runnable:O,programLog:B,vertexShader:{log:W,prefix:m},fragmentShader:{log:Z,prefix:f}})}s.deleteShader(T),s.deleteShader(M),C=new ys(s,x),S=Kg(s,x)}let C;this.getUniforms=function(){return C===void 0&&A(this),C};let S;this.getAttributes=function(){return S===void 0&&A(this),S};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(x,Hg)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Gg++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=T,this.fragmentShader=M,this}var lx=0,Kc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new jc(e),t.set(e,n)),n}},jc=class{constructor(e){this.id=lx++,this.code=e,this.usedTimes=0}};function hx(i,e,t,n,s,r,o){let a=new qs,l=new Kc,c=new Set,h=[],d=s.logarithmicDepthBuffer,u=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(S){return c.add(S),S===0?"uv":`uv${S}`}function m(S,b,I,U,V){let D=U.fog,B=V.geometry,W=S.isMeshStandardMaterial?U.environment:null,Z=(S.isMeshStandardMaterial?t:e).get(S.envMap||W),O=Z&&Z.mapping===rr?Z.image.height:null,ee=g[S.type];S.precision!==null&&(p=s.getMaxPrecision(S.precision),p!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",p,"instead."));let $=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,oe=$!==void 0?$.length:0,Ae=0;B.morphAttributes.position!==void 0&&(Ae=1),B.morphAttributes.normal!==void 0&&(Ae=2),B.morphAttributes.color!==void 0&&(Ae=3);let Ue,We,qe,q;if(ee){let nt=kn[ee];Ue=nt.vertexShader,We=nt.fragmentShader}else Ue=S.vertexShader,We=S.fragmentShader,l.update(S),qe=l.getVertexShaderID(S),q=l.getFragmentShaderID(S);let K=i.getRenderTarget(),fe=i.state.buffers.depth.getReversed(),Ce=V.isInstancedMesh===!0,ye=V.isBatchedMesh===!0,Ne=!!S.map,mt=!!S.matcap,P=!!Z,st=!!S.aoMap,Fe=!!S.lightMap,Re=!!S.bumpMap,pe=!!S.normalMap,Xe=!!S.displacementMap,xe=!!S.emissiveMap,Be=!!S.metalnessMap,wt=!!S.roughnessMap,gt=S.anisotropy>0,R=S.clearcoat>0,w=S.dispersion>0,k=S.iridescence>0,Y=S.sheen>0,te=S.transmission>0,X=gt&&!!S.anisotropyMap,we=R&&!!S.clearcoatMap,ae=R&&!!S.clearcoatNormalMap,Me=R&&!!S.clearcoatRoughnessMap,be=k&&!!S.iridescenceMap,se=k&&!!S.iridescenceThicknessMap,de=Y&&!!S.sheenColorMap,Le=Y&&!!S.sheenRoughnessMap,Se=!!S.specularMap,he=!!S.specularColorMap,ke=!!S.specularIntensityMap,L=te&&!!S.transmissionMap,re=te&&!!S.thicknessMap,ce=!!S.gradientMap,ge=!!S.alphaMap,ne=S.alphaTest>0,J=!!S.alphaHash,ve=!!S.extensions,Oe=ei;S.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Oe=i.toneMapping);let ut={shaderID:ee,shaderType:S.type,shaderName:S.name,vertexShader:Ue,fragmentShader:We,defines:S.defines,customVertexShaderID:qe,customFragmentShaderID:q,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:p,batching:ye,batchingColor:ye&&V._colorsTexture!==null,instancing:Ce,instancingColor:Ce&&V.instanceColor!==null,instancingMorph:Ce&&V.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:K===null?i.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Ri,alphaToCoverage:!!S.alphaToCoverage,map:Ne,matcap:mt,envMap:P,envMapMode:P&&Z.mapping,envMapCubeUVHeight:O,aoMap:st,lightMap:Fe,bumpMap:Re,normalMap:pe,displacementMap:u&&Xe,emissiveMap:xe,normalMapObjectSpace:pe&&S.normalMapType===zh,normalMapTangentSpace:pe&&S.normalMapType===Bh,metalnessMap:Be,roughnessMap:wt,anisotropy:gt,anisotropyMap:X,clearcoat:R,clearcoatMap:we,clearcoatNormalMap:ae,clearcoatRoughnessMap:Me,dispersion:w,iridescence:k,iridescenceMap:be,iridescenceThicknessMap:se,sheen:Y,sheenColorMap:de,sheenRoughnessMap:Le,specularMap:Se,specularColorMap:he,specularIntensityMap:ke,transmission:te,transmissionMap:L,thicknessMap:re,gradientMap:ce,opaque:S.transparent===!1&&S.blending===Ai&&S.alphaToCoverage===!1,alphaMap:ge,alphaTest:ne,alphaHash:J,combine:S.combine,mapUv:Ne&&x(S.map.channel),aoMapUv:st&&x(S.aoMap.channel),lightMapUv:Fe&&x(S.lightMap.channel),bumpMapUv:Re&&x(S.bumpMap.channel),normalMapUv:pe&&x(S.normalMap.channel),displacementMapUv:Xe&&x(S.displacementMap.channel),emissiveMapUv:xe&&x(S.emissiveMap.channel),metalnessMapUv:Be&&x(S.metalnessMap.channel),roughnessMapUv:wt&&x(S.roughnessMap.channel),anisotropyMapUv:X&&x(S.anisotropyMap.channel),clearcoatMapUv:we&&x(S.clearcoatMap.channel),clearcoatNormalMapUv:ae&&x(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Me&&x(S.clearcoatRoughnessMap.channel),iridescenceMapUv:be&&x(S.iridescenceMap.channel),iridescenceThicknessMapUv:se&&x(S.iridescenceThicknessMap.channel),sheenColorMapUv:de&&x(S.sheenColorMap.channel),sheenRoughnessMapUv:Le&&x(S.sheenRoughnessMap.channel),specularMapUv:Se&&x(S.specularMap.channel),specularColorMapUv:he&&x(S.specularColorMap.channel),specularIntensityMapUv:ke&&x(S.specularIntensityMap.channel),transmissionMapUv:L&&x(S.transmissionMap.channel),thicknessMapUv:re&&x(S.thicknessMap.channel),alphaMapUv:ge&&x(S.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(pe||gt),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:V.isPoints===!0&&!!B.attributes.uv&&(Ne||ge),fog:!!D,useFog:S.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:S.flatShading===!0&&S.wireframe===!1,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:fe,skinning:V.isSkinnedMesh===!0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:oe,morphTextureStride:Ae,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:Oe,decodeVideoTexture:Ne&&S.map.isVideoTexture===!0&&Ke.getTransfer(S.map.colorSpace)===rt,decodeVideoTextureEmissive:xe&&S.emissiveMap.isVideoTexture===!0&&Ke.getTransfer(S.emissiveMap.colorSpace)===rt,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===yt,flipSided:S.side===Ot,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:ve&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ve&&S.extensions.multiDraw===!0||ye)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return ut.vertexUv1s=c.has(1),ut.vertexUv2s=c.has(2),ut.vertexUv3s=c.has(3),c.clear(),ut}function f(S){let b=[];if(S.shaderID?b.push(S.shaderID):(b.push(S.customVertexShaderID),b.push(S.customFragmentShaderID)),S.defines!==void 0)for(let I in S.defines)b.push(I),b.push(S.defines[I]);return S.isRawShaderMaterial===!1&&(v(b,S),y(b,S),b.push(i.outputColorSpace)),b.push(S.customProgramCacheKey),b.join()}function v(S,b){S.push(b.precision),S.push(b.outputColorSpace),S.push(b.envMapMode),S.push(b.envMapCubeUVHeight),S.push(b.mapUv),S.push(b.alphaMapUv),S.push(b.lightMapUv),S.push(b.aoMapUv),S.push(b.bumpMapUv),S.push(b.normalMapUv),S.push(b.displacementMapUv),S.push(b.emissiveMapUv),S.push(b.metalnessMapUv),S.push(b.roughnessMapUv),S.push(b.anisotropyMapUv),S.push(b.clearcoatMapUv),S.push(b.clearcoatNormalMapUv),S.push(b.clearcoatRoughnessMapUv),S.push(b.iridescenceMapUv),S.push(b.iridescenceThicknessMapUv),S.push(b.sheenColorMapUv),S.push(b.sheenRoughnessMapUv),S.push(b.specularMapUv),S.push(b.specularColorMapUv),S.push(b.specularIntensityMapUv),S.push(b.transmissionMapUv),S.push(b.thicknessMapUv),S.push(b.combine),S.push(b.fogExp2),S.push(b.sizeAttenuation),S.push(b.morphTargetsCount),S.push(b.morphAttributeCount),S.push(b.numDirLights),S.push(b.numPointLights),S.push(b.numSpotLights),S.push(b.numSpotLightMaps),S.push(b.numHemiLights),S.push(b.numRectAreaLights),S.push(b.numDirLightShadows),S.push(b.numPointLightShadows),S.push(b.numSpotLightShadows),S.push(b.numSpotLightShadowsWithMaps),S.push(b.numLightProbes),S.push(b.shadowMapType),S.push(b.toneMapping),S.push(b.numClippingPlanes),S.push(b.numClipIntersection),S.push(b.depthPacking)}function y(S,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),b.gradientMap&&a.enable(22),S.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),S.push(a.mask)}function _(S){let b=g[S.type],I;if(b){let U=kn[b];I=$h.clone(U.uniforms)}else I=S.uniforms;return I}function T(S,b){let I;for(let U=0,V=h.length;U<V;U++){let D=h[U];if(D.cacheKey===b){I=D,++I.usedTimes;break}}return I===void 0&&(I=new cx(i,b,S,r),h.push(I)),I}function M(S){if(--S.usedTimes===0){let b=h.indexOf(S);h[b]=h[h.length-1],h.pop(),S.destroy()}}function A(S){l.remove(S)}function C(){l.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:_,acquireProgram:T,releaseProgram:M,releaseShaderCache:A,programs:h,dispose:C}}function ux(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function dx(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function _u(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function vu(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(d,u,p,g,x,m){let f=i[e];return f===void 0?(f={id:d.id,object:d,geometry:u,material:p,groupOrder:g,renderOrder:d.renderOrder,z:x,group:m},i[e]=f):(f.id=d.id,f.object=d,f.geometry=u,f.material=p,f.groupOrder=g,f.renderOrder=d.renderOrder,f.z=x,f.group=m),e++,f}function a(d,u,p,g,x,m){let f=o(d,u,p,g,x,m);p.transmission>0?n.push(f):p.transparent===!0?s.push(f):t.push(f)}function l(d,u,p,g,x,m){let f=o(d,u,p,g,x,m);p.transmission>0?n.unshift(f):p.transparent===!0?s.unshift(f):t.unshift(f)}function c(d,u){t.length>1&&t.sort(d||dx),n.length>1&&n.sort(u||_u),s.length>1&&s.sort(u||_u)}function h(){for(let d=e,u=i.length;d<u;d++){let p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function fx(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new vu,i.set(n,[o])):s>=r.length?(o=new vu,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function px(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new z,color:new tt};break;case"SpotLight":t={position:new z,direction:new z,color:new tt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new tt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new tt,groundColor:new tt};break;case"RectAreaLight":t={color:new tt,position:new z,halfWidth:new z,halfHeight:new z};break}return i[e.id]=t,t}}}function mx(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var gx=0;function xx(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function _x(i){let e=new px,t=mx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new z);let s=new z,r=new at,o=new at;function a(c){let h=0,d=0,u=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let p=0,g=0,x=0,m=0,f=0,v=0,y=0,_=0,T=0,M=0,A=0;c.sort(xx);for(let S=0,b=c.length;S<b;S++){let I=c[S],U=I.color,V=I.intensity,D=I.distance,B=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)h+=U.r*V,d+=U.g*V,u+=U.b*V;else if(I.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(I.sh.coefficients[W],V);A++}else if(I.isDirectionalLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Z=I.shadow,O=t.get(I);O.shadowIntensity=Z.intensity,O.shadowBias=Z.bias,O.shadowNormalBias=Z.normalBias,O.shadowRadius=Z.radius,O.shadowMapSize=Z.mapSize,n.directionalShadow[p]=O,n.directionalShadowMap[p]=B,n.directionalShadowMatrix[p]=I.shadow.matrix,v++}n.directional[p]=W,p++}else if(I.isSpotLight){let W=e.get(I);W.position.setFromMatrixPosition(I.matrixWorld),W.color.copy(U).multiplyScalar(V),W.distance=D,W.coneCos=Math.cos(I.angle),W.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),W.decay=I.decay,n.spot[x]=W;let Z=I.shadow;if(I.map&&(n.spotLightMap[T]=I.map,T++,Z.updateMatrices(I),I.castShadow&&M++),n.spotLightMatrix[x]=Z.matrix,I.castShadow){let O=t.get(I);O.shadowIntensity=Z.intensity,O.shadowBias=Z.bias,O.shadowNormalBias=Z.normalBias,O.shadowRadius=Z.radius,O.shadowMapSize=Z.mapSize,n.spotShadow[x]=O,n.spotShadowMap[x]=B,_++}x++}else if(I.isRectAreaLight){let W=e.get(I);W.color.copy(U).multiplyScalar(V),W.halfWidth.set(I.width*.5,0,0),W.halfHeight.set(0,I.height*.5,0),n.rectArea[m]=W,m++}else if(I.isPointLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),W.distance=I.distance,W.decay=I.decay,I.castShadow){let Z=I.shadow,O=t.get(I);O.shadowIntensity=Z.intensity,O.shadowBias=Z.bias,O.shadowNormalBias=Z.normalBias,O.shadowRadius=Z.radius,O.shadowMapSize=Z.mapSize,O.shadowCameraNear=Z.camera.near,O.shadowCameraFar=Z.camera.far,n.pointShadow[g]=O,n.pointShadowMap[g]=B,n.pointShadowMatrix[g]=I.shadow.matrix,y++}n.point[g]=W,g++}else if(I.isHemisphereLight){let W=e.get(I);W.skyColor.copy(I.color).multiplyScalar(V),W.groundColor.copy(I.groundColor).multiplyScalar(V),n.hemi[f]=W,f++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=le.LTC_FLOAT_1,n.rectAreaLTC2=le.LTC_FLOAT_2):(n.rectAreaLTC1=le.LTC_HALF_1,n.rectAreaLTC2=le.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let C=n.hash;(C.directionalLength!==p||C.pointLength!==g||C.spotLength!==x||C.rectAreaLength!==m||C.hemiLength!==f||C.numDirectionalShadows!==v||C.numPointShadows!==y||C.numSpotShadows!==_||C.numSpotMaps!==T||C.numLightProbes!==A)&&(n.directional.length=p,n.spot.length=x,n.rectArea.length=m,n.point.length=g,n.hemi.length=f,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=_+T-M,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=M,n.numLightProbes=A,C.directionalLength=p,C.pointLength=g,C.spotLength=x,C.rectAreaLength=m,C.hemiLength=f,C.numDirectionalShadows=v,C.numPointShadows=y,C.numSpotShadows=_,C.numSpotMaps=T,C.numLightProbes=A,n.version=gx++)}function l(c,h){let d=0,u=0,p=0,g=0,x=0,m=h.matrixWorldInverse;for(let f=0,v=c.length;f<v;f++){let y=c[f];if(y.isDirectionalLight){let _=n.directional[d];_.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),d++}else if(y.isSpotLight){let _=n.spot[p];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),p++}else if(y.isRectAreaLight){let _=n.rectArea[g];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(m),o.identity(),r.copy(y.matrixWorld),r.premultiply(m),o.extractRotation(r),_.halfWidth.set(y.width*.5,0,0),_.halfHeight.set(0,y.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),g++}else if(y.isPointLight){let _=n.point[u];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(m),u++}else if(y.isHemisphereLight){let _=n.hemi[x];_.direction.setFromMatrixPosition(y.matrixWorld),_.direction.transformDirection(m),x++}}}return{setup:a,setupView:l,state:n}}function yu(i){let e=new _x(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function vx(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new yu(i),e.set(s,[a])):r>=o.length?(a=new yu(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var yx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Mx=`uniform sampler2D shadow_pass;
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
}`;function bx(i,e,t){let n=new js,s=new Ve,r=new Ve,o=new lt,a=new lo({depthPacking:Oh}),l=new ho,c={},h=t.maxTextureSize,d={[$n]:Ot,[Ot]:$n,[yt]:yt},u=new it({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ve},radius:{value:4}},vertexShader:yx,fragmentShader:Mx}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let g=new Ft;g.setAttribute("position",new qt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Ze(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Mc;let f=this.type;this.render=function(M,A,C){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;let S=i.getRenderTarget(),b=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),U=i.state;U.setBlending(Tn),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let V=f!==On&&this.type===On,D=f===On&&this.type!==On;for(let B=0,W=M.length;B<W;B++){let Z=M[B],O=Z.shadow;if(O===void 0){console.warn("THREE.WebGLShadowMap:",Z,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let ee=O.getFrameExtents();if(s.multiply(ee),r.copy(O.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ee.x),s.x=r.x*ee.x,O.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ee.y),s.y=r.y*ee.y,O.mapSize.y=r.y)),O.map===null||V===!0||D===!0){let oe=this.type!==On?{minFilter:Et,magFilter:Et}:{};O.map!==null&&O.map.dispose(),O.map=new Lt(s.x,s.y,oe),O.map.texture.name=Z.name+".shadowMap",O.camera.updateProjectionMatrix()}i.setRenderTarget(O.map),i.clear();let $=O.getViewportCount();for(let oe=0;oe<$;oe++){let Ae=O.getViewport(oe);o.set(r.x*Ae.x,r.y*Ae.y,r.x*Ae.z,r.y*Ae.w),U.viewport(o),O.updateMatrices(Z,oe),n=O.getFrustum(),_(A,C,O.camera,Z,this.type)}O.isPointLightShadow!==!0&&this.type===On&&v(O,C),O.needsUpdate=!1}f=this.type,m.needsUpdate=!1,i.setRenderTarget(S,b,I)};function v(M,A){let C=e.update(x);u.defines.VSM_SAMPLES!==M.blurSamples&&(u.defines.VSM_SAMPLES=M.blurSamples,p.defines.VSM_SAMPLES=M.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new Lt(s.x,s.y)),u.uniforms.shadow_pass.value=M.map.texture,u.uniforms.resolution.value=M.mapSize,u.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(A,null,C,u,x,null),p.uniforms.shadow_pass.value=M.mapPass.texture,p.uniforms.resolution.value=M.mapSize,p.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(A,null,C,p,x,null)}function y(M,A,C,S){let b=null,I=C.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(I!==void 0)b=I;else if(b=C.isPointLight===!0?l:a,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let U=b.uuid,V=A.uuid,D=c[U];D===void 0&&(D={},c[U]=D);let B=D[V];B===void 0&&(B=b.clone(),D[V]=B,A.addEventListener("dispose",T)),b=B}if(b.visible=A.visible,b.wireframe=A.wireframe,S===On?b.side=A.shadowSide!==null?A.shadowSide:A.side:b.side=A.shadowSide!==null?A.shadowSide:d[A.side],b.alphaMap=A.alphaMap,b.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,b.map=A.map,b.clipShadows=A.clipShadows,b.clippingPlanes=A.clippingPlanes,b.clipIntersection=A.clipIntersection,b.displacementMap=A.displacementMap,b.displacementScale=A.displacementScale,b.displacementBias=A.displacementBias,b.wireframeLinewidth=A.wireframeLinewidth,b.linewidth=A.linewidth,C.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let U=i.properties.get(b);U.light=C}return b}function _(M,A,C,S,b){if(M.visible===!1)return;if(M.layers.test(A.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&b===On)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,M.matrixWorld);let V=e.update(M),D=M.material;if(Array.isArray(D)){let B=V.groups;for(let W=0,Z=B.length;W<Z;W++){let O=B[W],ee=D[O.materialIndex];if(ee&&ee.visible){let $=y(M,ee,S,b);M.onBeforeShadow(i,M,A,C,V,$,O),i.renderBufferDirect(C,null,V,$,M,O),M.onAfterShadow(i,M,A,C,V,$,O)}}}else if(D.visible){let B=y(M,D,S,b);M.onBeforeShadow(i,M,A,C,V,B,null),i.renderBufferDirect(C,null,V,B,M,null),M.onAfterShadow(i,M,A,C,V,B,null)}}let U=M.children;for(let V=0,D=U.length;V<D;V++)_(U[V],A,C,S,b)}function T(M){M.target.removeEventListener("dispose",T);for(let C in c){let S=c[C],b=M.target.uuid;b in S&&(S[b].dispose(),delete S[b])}}}var Sx={[bo]:So,[wo]:Ao,[To]:Co,[Ci]:Eo,[So]:bo,[Ao]:wo,[Co]:To,[Eo]:Ci};function wx(i,e){function t(){let L=!1,re=new lt,ce=null,ge=new lt(0,0,0,0);return{setMask:function(ne){ce!==ne&&!L&&(i.colorMask(ne,ne,ne,ne),ce=ne)},setLocked:function(ne){L=ne},setClear:function(ne,J,ve,Oe,ut){ut===!0&&(ne*=Oe,J*=Oe,ve*=Oe),re.set(ne,J,ve,Oe),ge.equals(re)===!1&&(i.clearColor(ne,J,ve,Oe),ge.copy(re))},reset:function(){L=!1,ce=null,ge.set(-1,0,0,0)}}}function n(){let L=!1,re=!1,ce=null,ge=null,ne=null;return{setReversed:function(J){if(re!==J){let ve=e.get("EXT_clip_control");J?ve.clipControlEXT(ve.LOWER_LEFT_EXT,ve.ZERO_TO_ONE_EXT):ve.clipControlEXT(ve.LOWER_LEFT_EXT,ve.NEGATIVE_ONE_TO_ONE_EXT),re=J;let Oe=ne;ne=null,this.setClear(Oe)}},getReversed:function(){return re},setTest:function(J){J?K(i.DEPTH_TEST):fe(i.DEPTH_TEST)},setMask:function(J){ce!==J&&!L&&(i.depthMask(J),ce=J)},setFunc:function(J){if(re&&(J=Sx[J]),ge!==J){switch(J){case bo:i.depthFunc(i.NEVER);break;case So:i.depthFunc(i.ALWAYS);break;case wo:i.depthFunc(i.LESS);break;case Ci:i.depthFunc(i.LEQUAL);break;case To:i.depthFunc(i.EQUAL);break;case Eo:i.depthFunc(i.GEQUAL);break;case Ao:i.depthFunc(i.GREATER);break;case Co:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ge=J}},setLocked:function(J){L=J},setClear:function(J){ne!==J&&(re&&(J=1-J),i.clearDepth(J),ne=J)},reset:function(){L=!1,ce=null,ge=null,ne=null,re=!1}}}function s(){let L=!1,re=null,ce=null,ge=null,ne=null,J=null,ve=null,Oe=null,ut=null;return{setTest:function(nt){L||(nt?K(i.STENCIL_TEST):fe(i.STENCIL_TEST))},setMask:function(nt){re!==nt&&!L&&(i.stencilMask(nt),re=nt)},setFunc:function(nt,Hn,Dn){(ce!==nt||ge!==Hn||ne!==Dn)&&(i.stencilFunc(nt,Hn,Dn),ce=nt,ge=Hn,ne=Dn)},setOp:function(nt,Hn,Dn){(J!==nt||ve!==Hn||Oe!==Dn)&&(i.stencilOp(nt,Hn,Dn),J=nt,ve=Hn,Oe=Dn)},setLocked:function(nt){L=nt},setClear:function(nt){ut!==nt&&(i.clearStencil(nt),ut=nt)},reset:function(){L=!1,re=null,ce=null,ge=null,ne=null,J=null,ve=null,Oe=null,ut=null}}}let r=new t,o=new n,a=new s,l=new WeakMap,c=new WeakMap,h={},d={},u=new WeakMap,p=[],g=null,x=!1,m=null,f=null,v=null,y=null,_=null,T=null,M=null,A=new tt(0,0,0),C=0,S=!1,b=null,I=null,U=null,V=null,D=null,B=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,Z=0,O=i.getParameter(i.VERSION);O.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(O)[1]),W=Z>=1):O.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),W=Z>=2);let ee=null,$={},oe=i.getParameter(i.SCISSOR_BOX),Ae=i.getParameter(i.VIEWPORT),Ue=new lt().fromArray(oe),We=new lt().fromArray(Ae);function qe(L,re,ce,ge){let ne=new Uint8Array(4),J=i.createTexture();i.bindTexture(L,J),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ve=0;ve<ce;ve++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D(re,0,i.RGBA,1,1,ge,0,i.RGBA,i.UNSIGNED_BYTE,ne):i.texImage2D(re+ve,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ne);return J}let q={};q[i.TEXTURE_2D]=qe(i.TEXTURE_2D,i.TEXTURE_2D,1),q[i.TEXTURE_CUBE_MAP]=qe(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),q[i.TEXTURE_2D_ARRAY]=qe(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),q[i.TEXTURE_3D]=qe(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),K(i.DEPTH_TEST),o.setFunc(Ci),Re(!1),pe(yc),K(i.CULL_FACE),st(Tn);function K(L){h[L]!==!0&&(i.enable(L),h[L]=!0)}function fe(L){h[L]!==!1&&(i.disable(L),h[L]=!1)}function Ce(L,re){return d[L]!==re?(i.bindFramebuffer(L,re),d[L]=re,L===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=re),L===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=re),!0):!1}function ye(L,re){let ce=p,ge=!1;if(L){ce=u.get(re),ce===void 0&&(ce=[],u.set(re,ce));let ne=L.textures;if(ce.length!==ne.length||ce[0]!==i.COLOR_ATTACHMENT0){for(let J=0,ve=ne.length;J<ve;J++)ce[J]=i.COLOR_ATTACHMENT0+J;ce.length=ne.length,ge=!0}}else ce[0]!==i.BACK&&(ce[0]=i.BACK,ge=!0);ge&&i.drawBuffers(ce)}function Ne(L){return g!==L?(i.useProgram(L),g=L,!0):!1}let mt={[fi]:i.FUNC_ADD,[lh]:i.FUNC_SUBTRACT,[hh]:i.FUNC_REVERSE_SUBTRACT};mt[uh]=i.MIN,mt[dh]=i.MAX;let P={[fh]:i.ZERO,[ph]:i.ONE,[mh]:i.SRC_COLOR,[Jr]:i.SRC_ALPHA,[Mh]:i.SRC_ALPHA_SATURATE,[vh]:i.DST_COLOR,[xh]:i.DST_ALPHA,[gh]:i.ONE_MINUS_SRC_COLOR,[$r]:i.ONE_MINUS_SRC_ALPHA,[yh]:i.ONE_MINUS_DST_COLOR,[_h]:i.ONE_MINUS_DST_ALPHA,[bh]:i.CONSTANT_COLOR,[Sh]:i.ONE_MINUS_CONSTANT_COLOR,[wh]:i.CONSTANT_ALPHA,[Th]:i.ONE_MINUS_CONSTANT_ALPHA};function st(L,re,ce,ge,ne,J,ve,Oe,ut,nt){if(L===Tn){x===!0&&(fe(i.BLEND),x=!1);return}if(x===!1&&(K(i.BLEND),x=!0),L!==ch){if(L!==m||nt!==S){if((f!==fi||_!==fi)&&(i.blendEquation(i.FUNC_ADD),f=fi,_=fi),nt)switch(L){case Ai:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case sr:i.blendFunc(i.ONE,i.ONE);break;case bc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Sc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case Ai:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case sr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case bc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Sc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}v=null,y=null,T=null,M=null,A.set(0,0,0),C=0,m=L,S=nt}return}ne=ne||re,J=J||ce,ve=ve||ge,(re!==f||ne!==_)&&(i.blendEquationSeparate(mt[re],mt[ne]),f=re,_=ne),(ce!==v||ge!==y||J!==T||ve!==M)&&(i.blendFuncSeparate(P[ce],P[ge],P[J],P[ve]),v=ce,y=ge,T=J,M=ve),(Oe.equals(A)===!1||ut!==C)&&(i.blendColor(Oe.r,Oe.g,Oe.b,ut),A.copy(Oe),C=ut),m=L,S=!1}function Fe(L,re){L.side===yt?fe(i.CULL_FACE):K(i.CULL_FACE);let ce=L.side===Ot;re&&(ce=!ce),Re(ce),L.blending===Ai&&L.transparent===!1?st(Tn):st(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),o.setFunc(L.depthFunc),o.setTest(L.depthTest),o.setMask(L.depthWrite),r.setMask(L.colorWrite);let ge=L.stencilWrite;a.setTest(ge),ge&&(a.setMask(L.stencilWriteMask),a.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),a.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),xe(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?K(i.SAMPLE_ALPHA_TO_COVERAGE):fe(i.SAMPLE_ALPHA_TO_COVERAGE)}function Re(L){b!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),b=L)}function pe(L){L!==rh?(K(i.CULL_FACE),L!==I&&(L===yc?i.cullFace(i.BACK):L===oh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):fe(i.CULL_FACE),I=L}function Xe(L){L!==U&&(W&&i.lineWidth(L),U=L)}function xe(L,re,ce){L?(K(i.POLYGON_OFFSET_FILL),(V!==re||D!==ce)&&(i.polygonOffset(re,ce),V=re,D=ce)):fe(i.POLYGON_OFFSET_FILL)}function Be(L){L?K(i.SCISSOR_TEST):fe(i.SCISSOR_TEST)}function wt(L){L===void 0&&(L=i.TEXTURE0+B-1),ee!==L&&(i.activeTexture(L),ee=L)}function gt(L,re,ce){ce===void 0&&(ee===null?ce=i.TEXTURE0+B-1:ce=ee);let ge=$[ce];ge===void 0&&(ge={type:void 0,texture:void 0},$[ce]=ge),(ge.type!==L||ge.texture!==re)&&(ee!==ce&&(i.activeTexture(ce),ee=ce),i.bindTexture(L,re||q[L]),ge.type=L,ge.texture=re)}function R(){let L=$[ee];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function w(){try{i.compressedTexImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function k(){try{i.compressedTexImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Y(){try{i.texSubImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function te(){try{i.texSubImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function X(){try{i.compressedTexSubImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function we(){try{i.compressedTexSubImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ae(){try{i.texStorage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Me(){try{i.texStorage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function be(){try{i.texImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function se(){try{i.texImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function de(L){Ue.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),Ue.copy(L))}function Le(L){We.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),We.copy(L))}function Se(L,re){let ce=c.get(re);ce===void 0&&(ce=new WeakMap,c.set(re,ce));let ge=ce.get(L);ge===void 0&&(ge=i.getUniformBlockIndex(re,L.name),ce.set(L,ge))}function he(L,re){let ge=c.get(re).get(L);l.get(re)!==ge&&(i.uniformBlockBinding(re,ge,L.__bindingPointIndex),l.set(re,ge))}function ke(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ee=null,$={},d={},u=new WeakMap,p=[],g=null,x=!1,m=null,f=null,v=null,y=null,_=null,T=null,M=null,A=new tt(0,0,0),C=0,S=!1,b=null,I=null,U=null,V=null,D=null,Ue.set(0,0,i.canvas.width,i.canvas.height),We.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:K,disable:fe,bindFramebuffer:Ce,drawBuffers:ye,useProgram:Ne,setBlending:st,setMaterial:Fe,setFlipSided:Re,setCullFace:pe,setLineWidth:Xe,setPolygonOffset:xe,setScissorTest:Be,activeTexture:wt,bindTexture:gt,unbindTexture:R,compressedTexImage2D:w,compressedTexImage3D:k,texImage2D:be,texImage3D:se,updateUBOMapping:Se,uniformBlockBinding:he,texStorage2D:ae,texStorage3D:Me,texSubImage2D:Y,texSubImage3D:te,compressedTexSubImage2D:X,compressedTexSubImage3D:we,scissor:de,viewport:Le,reset:ke}}function Tx(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ve,h=new WeakMap,d,u=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,w){return p?new OffscreenCanvas(R,w):Gs("canvas")}function x(R,w,k){let Y=1,te=gt(R);if((te.width>k||te.height>k)&&(Y=k/Math.max(te.width,te.height)),Y<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let X=Math.floor(Y*te.width),we=Math.floor(Y*te.height);d===void 0&&(d=g(X,we));let ae=w?g(X,we):d;return ae.width=X,ae.height=we,ae.getContext("2d").drawImage(R,0,0,X,we),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+X+"x"+we+")."),ae}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),R;return R}function m(R){return R.generateMipmaps}function f(R){i.generateMipmap(R)}function v(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(R,w,k,Y,te=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let X=w;if(w===i.RED&&(k===i.FLOAT&&(X=i.R32F),k===i.HALF_FLOAT&&(X=i.R16F),k===i.UNSIGNED_BYTE&&(X=i.R8)),w===i.RED_INTEGER&&(k===i.UNSIGNED_BYTE&&(X=i.R8UI),k===i.UNSIGNED_SHORT&&(X=i.R16UI),k===i.UNSIGNED_INT&&(X=i.R32UI),k===i.BYTE&&(X=i.R8I),k===i.SHORT&&(X=i.R16I),k===i.INT&&(X=i.R32I)),w===i.RG&&(k===i.FLOAT&&(X=i.RG32F),k===i.HALF_FLOAT&&(X=i.RG16F),k===i.UNSIGNED_BYTE&&(X=i.RG8)),w===i.RG_INTEGER&&(k===i.UNSIGNED_BYTE&&(X=i.RG8UI),k===i.UNSIGNED_SHORT&&(X=i.RG16UI),k===i.UNSIGNED_INT&&(X=i.RG32UI),k===i.BYTE&&(X=i.RG8I),k===i.SHORT&&(X=i.RG16I),k===i.INT&&(X=i.RG32I)),w===i.RGB_INTEGER&&(k===i.UNSIGNED_BYTE&&(X=i.RGB8UI),k===i.UNSIGNED_SHORT&&(X=i.RGB16UI),k===i.UNSIGNED_INT&&(X=i.RGB32UI),k===i.BYTE&&(X=i.RGB8I),k===i.SHORT&&(X=i.RGB16I),k===i.INT&&(X=i.RGB32I)),w===i.RGBA_INTEGER&&(k===i.UNSIGNED_BYTE&&(X=i.RGBA8UI),k===i.UNSIGNED_SHORT&&(X=i.RGBA16UI),k===i.UNSIGNED_INT&&(X=i.RGBA32UI),k===i.BYTE&&(X=i.RGBA8I),k===i.SHORT&&(X=i.RGBA16I),k===i.INT&&(X=i.RGBA32I)),w===i.RGB&&(k===i.UNSIGNED_INT_5_9_9_9_REV&&(X=i.RGB9_E5),k===i.UNSIGNED_INT_10F_11F_11F_REV&&(X=i.R11F_G11F_B10F)),w===i.RGBA){let we=te?Vs:Ke.getTransfer(Y);k===i.FLOAT&&(X=i.RGBA32F),k===i.HALF_FLOAT&&(X=i.RGBA16F),k===i.UNSIGNED_BYTE&&(X=we===rt?i.SRGB8_ALPHA8:i.RGBA8),k===i.UNSIGNED_SHORT_4_4_4_4&&(X=i.RGBA4),k===i.UNSIGNED_SHORT_5_5_5_1&&(X=i.RGB5_A1)}return(X===i.R16F||X===i.R32F||X===i.RG16F||X===i.RG32F||X===i.RGBA16F||X===i.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function _(R,w){let k;return R?w===null||w===Zt||w===gs?k=i.DEPTH24_STENCIL8:w===En?k=i.DEPTH32F_STENCIL8:w===ps&&(k=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Zt||w===gs?k=i.DEPTH_COMPONENT24:w===En?k=i.DEPTH_COMPONENT32F:w===ps&&(k=i.DEPTH_COMPONENT16),k}function T(R,w){return m(R)===!0||R.isFramebufferTexture&&R.minFilter!==Et&&R.minFilter!==Mn?Math.log2(Math.max(w.width,w.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?w.mipmaps.length:1}function M(R){let w=R.target;w.removeEventListener("dispose",M),C(w),w.isVideoTexture&&h.delete(w)}function A(R){let w=R.target;w.removeEventListener("dispose",A),b(w)}function C(R){let w=n.get(R);if(w.__webglInit===void 0)return;let k=R.source,Y=u.get(k);if(Y){let te=Y[w.__cacheKey];te.usedTimes--,te.usedTimes===0&&S(R),Object.keys(Y).length===0&&u.delete(k)}n.remove(R)}function S(R){let w=n.get(R);i.deleteTexture(w.__webglTexture);let k=R.source,Y=u.get(k);delete Y[w.__cacheKey],o.memory.textures--}function b(R){let w=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(w.__webglFramebuffer[Y]))for(let te=0;te<w.__webglFramebuffer[Y].length;te++)i.deleteFramebuffer(w.__webglFramebuffer[Y][te]);else i.deleteFramebuffer(w.__webglFramebuffer[Y]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[Y])}else{if(Array.isArray(w.__webglFramebuffer))for(let Y=0;Y<w.__webglFramebuffer.length;Y++)i.deleteFramebuffer(w.__webglFramebuffer[Y]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let Y=0;Y<w.__webglColorRenderbuffer.length;Y++)w.__webglColorRenderbuffer[Y]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[Y]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let k=R.textures;for(let Y=0,te=k.length;Y<te;Y++){let X=n.get(k[Y]);X.__webglTexture&&(i.deleteTexture(X.__webglTexture),o.memory.textures--),n.remove(k[Y])}n.remove(R)}let I=0;function U(){I=0}function V(){let R=I;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),I+=1,R}function D(R){let w=[];return w.push(R.wrapS),w.push(R.wrapT),w.push(R.wrapR||0),w.push(R.magFilter),w.push(R.minFilter),w.push(R.anisotropy),w.push(R.internalFormat),w.push(R.format),w.push(R.type),w.push(R.generateMipmaps),w.push(R.premultiplyAlpha),w.push(R.flipY),w.push(R.unpackAlignment),w.push(R.colorSpace),w.join()}function B(R,w){let k=n.get(R);if(R.isVideoTexture&&Be(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&k.__version!==R.version){let Y=R.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(k,R,w);return}}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,k.__webglTexture,i.TEXTURE0+w)}function W(R,w){let k=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){q(k,R,w);return}t.bindTexture(i.TEXTURE_2D_ARRAY,k.__webglTexture,i.TEXTURE0+w)}function Z(R,w){let k=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){q(k,R,w);return}t.bindTexture(i.TEXTURE_3D,k.__webglTexture,i.TEXTURE0+w)}function O(R,w){let k=n.get(R);if(R.version>0&&k.__version!==R.version){K(k,R,w);return}t.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture,i.TEXTURE0+w)}let ee={[Kr]:i.REPEAT,[di]:i.CLAMP_TO_EDGE,[jr]:i.MIRRORED_REPEAT},$={[Et]:i.NEAREST,[Nh]:i.NEAREST_MIPMAP_NEAREST,[or]:i.NEAREST_MIPMAP_LINEAR,[Mn]:i.LINEAR,[Po]:i.LINEAR_MIPMAP_NEAREST,[Bn]:i.LINEAR_MIPMAP_LINEAR},oe={[kh]:i.NEVER,[qh]:i.ALWAYS,[Vh]:i.LESS,[Uc]:i.LEQUAL,[Hh]:i.EQUAL,[Xh]:i.GEQUAL,[Gh]:i.GREATER,[Wh]:i.NOTEQUAL};function Ae(R,w){if(w.type===En&&e.has("OES_texture_float_linear")===!1&&(w.magFilter===Mn||w.magFilter===Po||w.magFilter===or||w.magFilter===Bn||w.minFilter===Mn||w.minFilter===Po||w.minFilter===or||w.minFilter===Bn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,ee[w.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,ee[w.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,ee[w.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,$[w.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,$[w.minFilter]),w.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,oe[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Et||w.minFilter!==or&&w.minFilter!==Bn||w.type===En&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let k=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function Ue(R,w){let k=!1;R.__webglInit===void 0&&(R.__webglInit=!0,w.addEventListener("dispose",M));let Y=w.source,te=u.get(Y);te===void 0&&(te={},u.set(Y,te));let X=D(w);if(X!==R.__cacheKey){te[X]===void 0&&(te[X]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,k=!0),te[X].usedTimes++;let we=te[R.__cacheKey];we!==void 0&&(te[R.__cacheKey].usedTimes--,we.usedTimes===0&&S(w)),R.__cacheKey=X,R.__webglTexture=te[X].texture}return k}function We(R,w,k){return Math.floor(Math.floor(R/k)/w)}function qe(R,w,k,Y){let X=R.updateRanges;if(X.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,k,Y,w.data);else{X.sort((se,de)=>se.start-de.start);let we=0;for(let se=1;se<X.length;se++){let de=X[we],Le=X[se],Se=de.start+de.count,he=We(Le.start,w.width,4),ke=We(de.start,w.width,4);Le.start<=Se+1&&he===ke&&We(Le.start+Le.count-1,w.width,4)===he?de.count=Math.max(de.count,Le.start+Le.count-de.start):(++we,X[we]=Le)}X.length=we+1;let ae=i.getParameter(i.UNPACK_ROW_LENGTH),Me=i.getParameter(i.UNPACK_SKIP_PIXELS),be=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let se=0,de=X.length;se<de;se++){let Le=X[se],Se=Math.floor(Le.start/4),he=Math.ceil(Le.count/4),ke=Se%w.width,L=Math.floor(Se/w.width),re=he,ce=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,ke),i.pixelStorei(i.UNPACK_SKIP_ROWS,L),t.texSubImage2D(i.TEXTURE_2D,0,ke,L,re,ce,k,Y,w.data)}R.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ae),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Me),i.pixelStorei(i.UNPACK_SKIP_ROWS,be)}}function q(R,w,k){let Y=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(Y=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(Y=i.TEXTURE_3D);let te=Ue(R,w),X=w.source;t.bindTexture(Y,R.__webglTexture,i.TEXTURE0+k);let we=n.get(X);if(X.version!==we.__version||te===!0){t.activeTexture(i.TEXTURE0+k);let ae=Ke.getPrimaries(Ke.workingColorSpace),Me=w.colorSpace===ti?null:Ke.getPrimaries(w.colorSpace),be=w.colorSpace===ti||ae===Me?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,be);let se=x(w.image,!1,s.maxTextureSize);se=wt(w,se);let de=r.convert(w.format,w.colorSpace),Le=r.convert(w.type),Se=y(w.internalFormat,de,Le,w.colorSpace,w.isVideoTexture);Ae(Y,w);let he,ke=w.mipmaps,L=w.isVideoTexture!==!0,re=we.__version===void 0||te===!0,ce=X.dataReady,ge=T(w,se);if(w.isDepthTexture)Se=_(w.format===xs,w.type),re&&(L?t.texStorage2D(i.TEXTURE_2D,1,Se,se.width,se.height):t.texImage2D(i.TEXTURE_2D,0,Se,se.width,se.height,0,de,Le,null));else if(w.isDataTexture)if(ke.length>0){L&&re&&t.texStorage2D(i.TEXTURE_2D,ge,Se,ke[0].width,ke[0].height);for(let ne=0,J=ke.length;ne<J;ne++)he=ke[ne],L?ce&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,he.width,he.height,de,Le,he.data):t.texImage2D(i.TEXTURE_2D,ne,Se,he.width,he.height,0,de,Le,he.data);w.generateMipmaps=!1}else L?(re&&t.texStorage2D(i.TEXTURE_2D,ge,Se,se.width,se.height),ce&&qe(w,se,de,Le)):t.texImage2D(i.TEXTURE_2D,0,Se,se.width,se.height,0,de,Le,se.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){L&&re&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ge,Se,ke[0].width,ke[0].height,se.depth);for(let ne=0,J=ke.length;ne<J;ne++)if(he=ke[ne],w.format!==dn)if(de!==null)if(L){if(ce)if(w.layerUpdates.size>0){let ve=kc(he.width,he.height,w.format,w.type);for(let Oe of w.layerUpdates){let ut=he.data.subarray(Oe*ve/he.data.BYTES_PER_ELEMENT,(Oe+1)*ve/he.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,Oe,he.width,he.height,1,de,ut)}w.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,he.width,he.height,se.depth,de,he.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ne,Se,he.width,he.height,se.depth,0,he.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else L?ce&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,he.width,he.height,se.depth,de,Le,he.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ne,Se,he.width,he.height,se.depth,0,de,Le,he.data)}else{L&&re&&t.texStorage2D(i.TEXTURE_2D,ge,Se,ke[0].width,ke[0].height);for(let ne=0,J=ke.length;ne<J;ne++)he=ke[ne],w.format!==dn?de!==null?L?ce&&t.compressedTexSubImage2D(i.TEXTURE_2D,ne,0,0,he.width,he.height,de,he.data):t.compressedTexImage2D(i.TEXTURE_2D,ne,Se,he.width,he.height,0,he.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):L?ce&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,he.width,he.height,de,Le,he.data):t.texImage2D(i.TEXTURE_2D,ne,Se,he.width,he.height,0,de,Le,he.data)}else if(w.isDataArrayTexture)if(L){if(re&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ge,Se,se.width,se.height,se.depth),ce)if(w.layerUpdates.size>0){let ne=kc(se.width,se.height,w.format,w.type);for(let J of w.layerUpdates){let ve=se.data.subarray(J*ne/se.data.BYTES_PER_ELEMENT,(J+1)*ne/se.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,J,se.width,se.height,1,de,Le,ve)}w.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,se.width,se.height,se.depth,de,Le,se.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Se,se.width,se.height,se.depth,0,de,Le,se.data);else if(w.isData3DTexture)L?(re&&t.texStorage3D(i.TEXTURE_3D,ge,Se,se.width,se.height,se.depth),ce&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,se.width,se.height,se.depth,de,Le,se.data)):t.texImage3D(i.TEXTURE_3D,0,Se,se.width,se.height,se.depth,0,de,Le,se.data);else if(w.isFramebufferTexture){if(re)if(L)t.texStorage2D(i.TEXTURE_2D,ge,Se,se.width,se.height);else{let ne=se.width,J=se.height;for(let ve=0;ve<ge;ve++)t.texImage2D(i.TEXTURE_2D,ve,Se,ne,J,0,de,Le,null),ne>>=1,J>>=1}}else if(ke.length>0){if(L&&re){let ne=gt(ke[0]);t.texStorage2D(i.TEXTURE_2D,ge,Se,ne.width,ne.height)}for(let ne=0,J=ke.length;ne<J;ne++)he=ke[ne],L?ce&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,de,Le,he):t.texImage2D(i.TEXTURE_2D,ne,Se,de,Le,he);w.generateMipmaps=!1}else if(L){if(re){let ne=gt(se);t.texStorage2D(i.TEXTURE_2D,ge,Se,ne.width,ne.height)}ce&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,de,Le,se)}else t.texImage2D(i.TEXTURE_2D,0,Se,de,Le,se);m(w)&&f(Y),we.__version=X.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function K(R,w,k){if(w.image.length!==6)return;let Y=Ue(R,w),te=w.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+k);let X=n.get(te);if(te.version!==X.__version||Y===!0){t.activeTexture(i.TEXTURE0+k);let we=Ke.getPrimaries(Ke.workingColorSpace),ae=w.colorSpace===ti?null:Ke.getPrimaries(w.colorSpace),Me=w.colorSpace===ti||we===ae?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me);let be=w.isCompressedTexture||w.image[0].isCompressedTexture,se=w.image[0]&&w.image[0].isDataTexture,de=[];for(let J=0;J<6;J++)!be&&!se?de[J]=x(w.image[J],!0,s.maxCubemapSize):de[J]=se?w.image[J].image:w.image[J],de[J]=wt(w,de[J]);let Le=de[0],Se=r.convert(w.format,w.colorSpace),he=r.convert(w.type),ke=y(w.internalFormat,Se,he,w.colorSpace),L=w.isVideoTexture!==!0,re=X.__version===void 0||Y===!0,ce=te.dataReady,ge=T(w,Le);Ae(i.TEXTURE_CUBE_MAP,w);let ne;if(be){L&&re&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ge,ke,Le.width,Le.height);for(let J=0;J<6;J++){ne=de[J].mipmaps;for(let ve=0;ve<ne.length;ve++){let Oe=ne[ve];w.format!==dn?Se!==null?L?ce&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,0,0,Oe.width,Oe.height,Se,Oe.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,ke,Oe.width,Oe.height,0,Oe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):L?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,0,0,Oe.width,Oe.height,Se,he,Oe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,ke,Oe.width,Oe.height,0,Se,he,Oe.data)}}}else{if(ne=w.mipmaps,L&&re){ne.length>0&&ge++;let J=gt(de[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ge,ke,J.width,J.height)}for(let J=0;J<6;J++)if(se){L?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,de[J].width,de[J].height,Se,he,de[J].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,ke,de[J].width,de[J].height,0,Se,he,de[J].data);for(let ve=0;ve<ne.length;ve++){let ut=ne[ve].image[J].image;L?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,0,0,ut.width,ut.height,Se,he,ut.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,ke,ut.width,ut.height,0,Se,he,ut.data)}}else{L?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Se,he,de[J]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,ke,Se,he,de[J]);for(let ve=0;ve<ne.length;ve++){let Oe=ne[ve];L?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,0,0,Se,he,Oe.image[J]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,ke,Se,he,Oe.image[J])}}}m(w)&&f(i.TEXTURE_CUBE_MAP),X.__version=te.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function fe(R,w,k,Y,te,X){let we=r.convert(k.format,k.colorSpace),ae=r.convert(k.type),Me=y(k.internalFormat,we,ae,k.colorSpace),be=n.get(w),se=n.get(k);if(se.__renderTarget=w,!be.__hasExternalTextures){let de=Math.max(1,w.width>>X),Le=Math.max(1,w.height>>X);te===i.TEXTURE_3D||te===i.TEXTURE_2D_ARRAY?t.texImage3D(te,X,Me,de,Le,w.depth,0,we,ae,null):t.texImage2D(te,X,Me,de,Le,0,we,ae,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),xe(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,te,se.__webglTexture,0,Xe(w)):(te===i.TEXTURE_2D||te>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Y,te,se.__webglTexture,X),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ce(R,w,k){if(i.bindRenderbuffer(i.RENDERBUFFER,R),w.depthBuffer){let Y=w.depthTexture,te=Y&&Y.isDepthTexture?Y.type:null,X=_(w.stencilBuffer,te),we=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ae=Xe(w);xe(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ae,X,w.width,w.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,ae,X,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,X,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,we,i.RENDERBUFFER,R)}else{let Y=w.textures;for(let te=0;te<Y.length;te++){let X=Y[te],we=r.convert(X.format,X.colorSpace),ae=r.convert(X.type),Me=y(X.internalFormat,we,ae,X.colorSpace),be=Xe(w);k&&xe(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,be,Me,w.width,w.height):xe(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,be,Me,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,Me,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ye(R,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Y=n.get(w.depthTexture);Y.__renderTarget=w,(!Y.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),B(w.depthTexture,0);let te=Y.__webglTexture,X=Xe(w);if(w.depthTexture.format===ls)xe(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0);else if(w.depthTexture.format===xs)xe(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0);else throw new Error("Unknown depthTexture format")}function Ne(R){let w=n.get(R),k=R.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==R.depthTexture){let Y=R.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),Y){let te=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,Y.removeEventListener("dispose",te)};Y.addEventListener("dispose",te),w.__depthDisposeCallback=te}w.__boundDepthTexture=Y}if(R.depthTexture&&!w.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");let Y=R.texture.mipmaps;Y&&Y.length>0?ye(w.__webglFramebuffer[0],R):ye(w.__webglFramebuffer,R)}else if(k){w.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[Y]),w.__webglDepthbuffer[Y]===void 0)w.__webglDepthbuffer[Y]=i.createRenderbuffer(),Ce(w.__webglDepthbuffer[Y],R,!1);else{let te=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=w.__webglDepthbuffer[Y];i.bindRenderbuffer(i.RENDERBUFFER,X),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,X)}}else{let Y=R.texture.mipmaps;if(Y&&Y.length>0?t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),Ce(w.__webglDepthbuffer,R,!1);else{let te=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,X),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,X)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function mt(R,w,k){let Y=n.get(R);w!==void 0&&fe(Y.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),k!==void 0&&Ne(R)}function P(R){let w=R.texture,k=n.get(R),Y=n.get(w);R.addEventListener("dispose",A);let te=R.textures,X=R.isWebGLCubeRenderTarget===!0,we=te.length>1;if(we||(Y.__webglTexture===void 0&&(Y.__webglTexture=i.createTexture()),Y.__version=w.version,o.memory.textures++),X){k.__webglFramebuffer=[];for(let ae=0;ae<6;ae++)if(w.mipmaps&&w.mipmaps.length>0){k.__webglFramebuffer[ae]=[];for(let Me=0;Me<w.mipmaps.length;Me++)k.__webglFramebuffer[ae][Me]=i.createFramebuffer()}else k.__webglFramebuffer[ae]=i.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){k.__webglFramebuffer=[];for(let ae=0;ae<w.mipmaps.length;ae++)k.__webglFramebuffer[ae]=i.createFramebuffer()}else k.__webglFramebuffer=i.createFramebuffer();if(we)for(let ae=0,Me=te.length;ae<Me;ae++){let be=n.get(te[ae]);be.__webglTexture===void 0&&(be.__webglTexture=i.createTexture(),o.memory.textures++)}if(R.samples>0&&xe(R)===!1){k.__webglMultisampledFramebuffer=i.createFramebuffer(),k.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let ae=0;ae<te.length;ae++){let Me=te[ae];k.__webglColorRenderbuffer[ae]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,k.__webglColorRenderbuffer[ae]);let be=r.convert(Me.format,Me.colorSpace),se=r.convert(Me.type),de=y(Me.internalFormat,be,se,Me.colorSpace,R.isXRRenderTarget===!0),Le=Xe(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,Le,de,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,k.__webglColorRenderbuffer[ae])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(k.__webglDepthRenderbuffer=i.createRenderbuffer(),Ce(k.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(X){t.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture),Ae(i.TEXTURE_CUBE_MAP,w);for(let ae=0;ae<6;ae++)if(w.mipmaps&&w.mipmaps.length>0)for(let Me=0;Me<w.mipmaps.length;Me++)fe(k.__webglFramebuffer[ae][Me],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Me);else fe(k.__webglFramebuffer[ae],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0);m(w)&&f(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(we){for(let ae=0,Me=te.length;ae<Me;ae++){let be=te[ae],se=n.get(be),de=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(de=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(de,se.__webglTexture),Ae(de,be),fe(k.__webglFramebuffer,R,be,i.COLOR_ATTACHMENT0+ae,de,0),m(be)&&f(de)}t.unbindTexture()}else{let ae=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ae=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ae,Y.__webglTexture),Ae(ae,w),w.mipmaps&&w.mipmaps.length>0)for(let Me=0;Me<w.mipmaps.length;Me++)fe(k.__webglFramebuffer[Me],R,w,i.COLOR_ATTACHMENT0,ae,Me);else fe(k.__webglFramebuffer,R,w,i.COLOR_ATTACHMENT0,ae,0);m(w)&&f(ae),t.unbindTexture()}R.depthBuffer&&Ne(R)}function st(R){let w=R.textures;for(let k=0,Y=w.length;k<Y;k++){let te=w[k];if(m(te)){let X=v(R),we=n.get(te).__webglTexture;t.bindTexture(X,we),f(X),t.unbindTexture()}}}let Fe=[],Re=[];function pe(R){if(R.samples>0){if(xe(R)===!1){let w=R.textures,k=R.width,Y=R.height,te=i.COLOR_BUFFER_BIT,X=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,we=n.get(R),ae=w.length>1;if(ae)for(let be=0;be<w.length;be++)t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,we.__webglMultisampledFramebuffer);let Me=R.texture.mipmaps;Me&&Me.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer);for(let be=0;be<w.length;be++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(te|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(te|=i.STENCIL_BUFFER_BIT)),ae){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,we.__webglColorRenderbuffer[be]);let se=n.get(w[be]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,se,0)}i.blitFramebuffer(0,0,k,Y,0,0,k,Y,te,i.NEAREST),l===!0&&(Fe.length=0,Re.length=0,Fe.push(i.COLOR_ATTACHMENT0+be),R.depthBuffer&&R.resolveDepthBuffer===!1&&(Fe.push(X),Re.push(X),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Re)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Fe))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ae)for(let be=0;be<w.length;be++){t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.RENDERBUFFER,we.__webglColorRenderbuffer[be]);let se=n.get(w[be]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.TEXTURE_2D,se,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){let w=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function Xe(R){return Math.min(s.maxSamples,R.samples)}function xe(R){let w=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Be(R){let w=o.render.frame;h.get(R)!==w&&(h.set(R,w),R.update())}function wt(R,w){let k=R.colorSpace,Y=R.format,te=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||k!==Ri&&k!==ti&&(Ke.getTransfer(k)===rt?(Y!==dn||te!==zn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),w}function gt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=V,this.resetTextureUnits=U,this.setTexture2D=B,this.setTexture2DArray=W,this.setTexture3D=Z,this.setTextureCube=O,this.rebindTextures=mt,this.setupRenderTarget=P,this.updateRenderTargetMipmap=st,this.updateMultisampleRenderTarget=pe,this.setupDepthRenderbuffer=Ne,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=xe}function Ex(i,e){function t(n,s=ti){let r,o=Ke.getTransfer(s);if(n===zn)return i.UNSIGNED_BYTE;if(n===Do)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Uo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Rc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ic)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Ac)return i.BYTE;if(n===Cc)return i.SHORT;if(n===ps)return i.UNSIGNED_SHORT;if(n===Lo)return i.INT;if(n===Zt)return i.UNSIGNED_INT;if(n===En)return i.FLOAT;if(n===ms)return i.HALF_FLOAT;if(n===Pc)return i.ALPHA;if(n===Lc)return i.RGB;if(n===dn)return i.RGBA;if(n===ls)return i.DEPTH_COMPONENT;if(n===xs)return i.DEPTH_STENCIL;if(n===No)return i.RED;if(n===Fo)return i.RED_INTEGER;if(n===Dc)return i.RG;if(n===Oo)return i.RG_INTEGER;if(n===Bo)return i.RGBA_INTEGER;if(n===ar||n===cr||n===lr||n===hr)if(o===rt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ar)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===cr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ar)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===cr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===lr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===hr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===zo||n===ko||n===Vo||n===Ho)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===zo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ko)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Vo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ho)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Go||n===Wo||n===Xo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Go||n===Wo)return o===rt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Xo)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===qo||n===Yo||n===Zo||n===Jo||n===$o||n===Ko||n===jo||n===Qo||n===ea||n===ta||n===na||n===ia||n===sa||n===ra)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===qo)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Yo)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Zo)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Jo)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===$o)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ko)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===jo)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Qo)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ea)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ta)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===na)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ia)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===sa)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ra)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===oa||n===aa||n===ca)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===oa)return o===rt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===aa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ca)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===la||n===ha||n===ua||n===da)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===la)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ha)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ua)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===da)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===gs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Ax=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Cx=`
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

}`,Qc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new er(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new it({vertexShader:Ax,fragmentShader:Cx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ze(new nn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},el=class extends Kn{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,d=null,u=null,p=null,g=null,x=typeof XRWebGLBinding<"u",m=new Qc,f={},v=t.getContextAttributes(),y=null,_=null,T=[],M=[],A=new Ve,C=null,S=new Pt;S.viewport=new lt;let b=new Pt;b.viewport=new lt;let I=[S,b],U=new Mo,V=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let K=T[q];return K===void 0&&(K=new fs,T[q]=K),K.getTargetRaySpace()},this.getControllerGrip=function(q){let K=T[q];return K===void 0&&(K=new fs,T[q]=K),K.getGripSpace()},this.getHand=function(q){let K=T[q];return K===void 0&&(K=new fs,T[q]=K),K.getHandSpace()};function B(q){let K=M.indexOf(q.inputSource);if(K===-1)return;let fe=T[K];fe!==void 0&&(fe.update(q.inputSource,q.frame,c||o),fe.dispatchEvent({type:q.type,data:q.inputSource}))}function W(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",Z);for(let q=0;q<T.length;q++){let K=M[q];K!==null&&(M[q]=null,T[q].disconnect(K))}V=null,D=null,m.reset();for(let q in f)delete f[q];e.setRenderTarget(y),p=null,u=null,d=null,s=null,_=null,qe.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){a=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return d===null&&x&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",W),s.addEventListener("inputsourceschange",Z),v.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(A),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let fe=null,Ce=null,ye=null;v.depth&&(ye=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,fe=v.stencil?xs:ls,Ce=v.stencil?gs:Zt);let Ne={colorFormat:t.RGBA8,depthFormat:ye,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(Ne),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),_=new Lt(u.textureWidth,u.textureHeight,{format:dn,type:zn,depthTexture:new wn(u.textureWidth,u.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,fe),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{let fe={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,fe),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),_=new Lt(p.framebufferWidth,p.framebufferHeight,{format:dn,type:zn,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),qe.setContext(s),qe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Z(q){for(let K=0;K<q.removed.length;K++){let fe=q.removed[K],Ce=M.indexOf(fe);Ce>=0&&(M[Ce]=null,T[Ce].disconnect(fe))}for(let K=0;K<q.added.length;K++){let fe=q.added[K],Ce=M.indexOf(fe);if(Ce===-1){for(let Ne=0;Ne<T.length;Ne++)if(Ne>=M.length){M.push(fe),Ce=Ne;break}else if(M[Ne]===null){M[Ne]=fe,Ce=Ne;break}if(Ce===-1)break}let ye=T[Ce];ye&&ye.connect(fe)}}let O=new z,ee=new z;function $(q,K,fe){O.setFromMatrixPosition(K.matrixWorld),ee.setFromMatrixPosition(fe.matrixWorld);let Ce=O.distanceTo(ee),ye=K.projectionMatrix.elements,Ne=fe.projectionMatrix.elements,mt=ye[14]/(ye[10]-1),P=ye[14]/(ye[10]+1),st=(ye[9]+1)/ye[5],Fe=(ye[9]-1)/ye[5],Re=(ye[8]-1)/ye[0],pe=(Ne[8]+1)/Ne[0],Xe=mt*Re,xe=mt*pe,Be=Ce/(-Re+pe),wt=Be*-Re;if(K.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(wt),q.translateZ(Be),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),ye[10]===-1)q.projectionMatrix.copy(K.projectionMatrix),q.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{let gt=mt+Be,R=P+Be,w=Xe-wt,k=xe+(Ce-wt),Y=st*P/R*gt,te=Fe*P/R*gt;q.projectionMatrix.makePerspective(w,k,Y,te,gt,R),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function oe(q,K){K===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(K.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let K=q.near,fe=q.far;m.texture!==null&&(m.depthNear>0&&(K=m.depthNear),m.depthFar>0&&(fe=m.depthFar)),U.near=b.near=S.near=K,U.far=b.far=S.far=fe,(V!==U.near||D!==U.far)&&(s.updateRenderState({depthNear:U.near,depthFar:U.far}),V=U.near,D=U.far),U.layers.mask=q.layers.mask|6,S.layers.mask=U.layers.mask&3,b.layers.mask=U.layers.mask&5;let Ce=q.parent,ye=U.cameras;oe(U,Ce);for(let Ne=0;Ne<ye.length;Ne++)oe(ye[Ne],Ce);ye.length===2?$(U,S,b):U.projectionMatrix.copy(S.projectionMatrix),Ae(q,U,Ce)};function Ae(q,K,fe){fe===null?q.matrix.copy(K.matrixWorld):(q.matrix.copy(fe.matrixWorld),q.matrix.invert(),q.matrix.multiply(K.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(K.projectionMatrix),q.projectionMatrixInverse.copy(K.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=eo*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(q){l=q,u!==null&&(u.fixedFoveation=q),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(U)},this.getCameraTexture=function(q){return f[q]};let Ue=null;function We(q,K){if(h=K.getViewerPose(c||o),g=K,h!==null){let fe=h.views;p!==null&&(e.setRenderTargetFramebuffer(_,p.framebuffer),e.setRenderTarget(_));let Ce=!1;fe.length!==U.cameras.length&&(U.cameras.length=0,Ce=!0);for(let P=0;P<fe.length;P++){let st=fe[P],Fe=null;if(p!==null)Fe=p.getViewport(st);else{let pe=d.getViewSubImage(u,st);Fe=pe.viewport,P===0&&(e.setRenderTargetTextures(_,pe.colorTexture,pe.depthStencilTexture),e.setRenderTarget(_))}let Re=I[P];Re===void 0&&(Re=new Pt,Re.layers.enable(P),Re.viewport=new lt,I[P]=Re),Re.matrix.fromArray(st.transform.matrix),Re.matrix.decompose(Re.position,Re.quaternion,Re.scale),Re.projectionMatrix.fromArray(st.projectionMatrix),Re.projectionMatrixInverse.copy(Re.projectionMatrix).invert(),Re.viewport.set(Fe.x,Fe.y,Fe.width,Fe.height),P===0&&(U.matrix.copy(Re.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),Ce===!0&&U.cameras.push(Re)}let ye=s.enabledFeatures;if(ye&&ye.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){d=n.getBinding();let P=d.getDepthInformation(fe[0]);P&&P.isValid&&P.texture&&m.init(P,s.renderState)}if(ye&&ye.includes("camera-access")&&x){e.state.unbindTexture(),d=n.getBinding();for(let P=0;P<fe.length;P++){let st=fe[P].camera;if(st){let Fe=f[st];Fe||(Fe=new er,f[st]=Fe);let Re=d.getCameraImage(st);Fe.sourceTexture=Re}}}}for(let fe=0;fe<T.length;fe++){let Ce=M[fe],ye=T[fe];Ce!==null&&ye!==void 0&&ye.update(Ce,K,c||o)}Ue&&Ue(q,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),g=null}let qe=new Mu;qe.setAnimationLoop(We),this.setAnimationLoop=function(q){Ue=q},this.dispose=function(){}}},Fi=new Fn,Rx=new at;function Ix(i,e){function t(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function n(m,f){f.color.getRGB(m.fogColor.value,Oc(i)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,v,y,_){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(m,f):f.isMeshToonMaterial?(r(m,f),d(m,f)):f.isMeshPhongMaterial?(r(m,f),h(m,f)):f.isMeshStandardMaterial?(r(m,f),u(m,f),f.isMeshPhysicalMaterial&&p(m,f,_)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),x(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(o(m,f),f.isLineDashedMaterial&&a(m,f)):f.isPointsMaterial?l(m,f,v,y):f.isSpriteMaterial?c(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,t(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===Ot&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,t(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===Ot&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,t(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,t(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let v=e.get(f),y=v.envMap,_=v.envMapRotation;y&&(m.envMap.value=y,Fi.copy(_),Fi.x*=-1,Fi.y*=-1,Fi.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Fi.y*=-1,Fi.z*=-1),m.envMapRotation.value.setFromMatrix4(Rx.makeRotationFromEuler(Fi)),m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,m.aoMapTransform))}function o(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform))}function a(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function l(m,f,v,y){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*v,m.scale.value=y*.5,f.map&&(m.map.value=f.map,t(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function c(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function h(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function d(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function u(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,v){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Ot&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function x(m,f){let v=e.get(f).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Px(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,y){let _=y.program;n.uniformBlockBinding(v,_)}function c(v,y){let _=s[v.id];_===void 0&&(g(v),_=h(v),s[v.id]=_,v.addEventListener("dispose",m));let T=y.program;n.updateUBOMapping(v,T);let M=e.render.frame;r[v.id]!==M&&(u(v),r[v.id]=M)}function h(v){let y=d();v.__bindingPointIndex=y;let _=i.createBuffer(),T=v.__size,M=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,T,M),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,_),_}function d(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(v){let y=s[v.id],_=v.uniforms,T=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let M=0,A=_.length;M<A;M++){let C=Array.isArray(_[M])?_[M]:[_[M]];for(let S=0,b=C.length;S<b;S++){let I=C[S];if(p(I,M,S,T)===!0){let U=I.__offset,V=Array.isArray(I.value)?I.value:[I.value],D=0;for(let B=0;B<V.length;B++){let W=V[B],Z=x(W);typeof W=="number"||typeof W=="boolean"?(I.__data[0]=W,i.bufferSubData(i.UNIFORM_BUFFER,U+D,I.__data)):W.isMatrix3?(I.__data[0]=W.elements[0],I.__data[1]=W.elements[1],I.__data[2]=W.elements[2],I.__data[3]=0,I.__data[4]=W.elements[3],I.__data[5]=W.elements[4],I.__data[6]=W.elements[5],I.__data[7]=0,I.__data[8]=W.elements[6],I.__data[9]=W.elements[7],I.__data[10]=W.elements[8],I.__data[11]=0):(W.toArray(I.__data,D),D+=Z.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,U,I.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(v,y,_,T){let M=v.value,A=y+"_"+_;if(T[A]===void 0)return typeof M=="number"||typeof M=="boolean"?T[A]=M:T[A]=M.clone(),!0;{let C=T[A];if(typeof M=="number"||typeof M=="boolean"){if(C!==M)return T[A]=M,!0}else if(C.equals(M)===!1)return C.copy(M),!0}return!1}function g(v){let y=v.uniforms,_=0,T=16;for(let A=0,C=y.length;A<C;A++){let S=Array.isArray(y[A])?y[A]:[y[A]];for(let b=0,I=S.length;b<I;b++){let U=S[b],V=Array.isArray(U.value)?U.value:[U.value];for(let D=0,B=V.length;D<B;D++){let W=V[D],Z=x(W),O=_%T,ee=O%Z.boundary,$=O+ee;_+=ee,$!==0&&T-$<Z.storage&&(_+=T-$),U.__data=new Float32Array(Z.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=_,_+=Z.storage}}}let M=_%T;return M>0&&(_+=T-M),v.__size=_,v.__cache={},this}function x(v){let y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=48,y.storage=48):v.isMatrix4?(y.boundary=64,y.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),y}function m(v){let y=v.target;y.removeEventListener("dispose",m);let _=o.indexOf(y.__bindingPointIndex);o.splice(_,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function f(){for(let v in s)i.deleteBuffer(s[v]);o=[],s={},r={}}return{bind:l,update:c,dispose:f}}var xa=class{constructor(e={}){let{canvas:t=Yh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let g=new Uint32Array(4),x=new Int32Array(4),m=null,f=null,v=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ei,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,T=!1;this._outputColorSpace=tn;let M=0,A=0,C=null,S=-1,b=null,I=new lt,U=new lt,V=null,D=new tt(0),B=0,W=t.width,Z=t.height,O=1,ee=null,$=null,oe=new lt(0,0,W,Z),Ae=new lt(0,0,W,Z),Ue=!1,We=new js,qe=!1,q=!1,K=new at,fe=new z,Ce=new lt,ye={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ne=!1;function mt(){return C===null?O:1}let P=n;function st(E,N){return t.getContext(E,N)}try{let E={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",ce,!1),t.addEventListener("webglcontextrestored",ge,!1),t.addEventListener("webglcontextcreationerror",ne,!1),P===null){let N="webgl2";if(P=st(N,E),P===null)throw st(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let Fe,Re,pe,Xe,xe,Be,wt,gt,R,w,k,Y,te,X,we,ae,Me,be,se,de,Le,Se,he,ke;function L(){Fe=new J0(P),Fe.init(),Se=new Ex(P,Fe),Re=new H0(P,Fe,e,Se),pe=new wx(P,Fe),Re.reversedDepthBuffer&&u&&pe.buffers.depth.setReversed(!0),Xe=new j0(P),xe=new ux,Be=new Tx(P,Fe,pe,xe,Re,Se,Xe),wt=new W0(_),gt=new Z0(_),R=new sp(P),he=new k0(P,R),w=new $0(P,R,Xe,he),k=new eg(P,w,R,Xe),se=new Q0(P,Re,Be),ae=new G0(xe),Y=new hx(_,wt,gt,Fe,Re,he,ae),te=new Ix(_,xe),X=new fx,we=new vx(Fe),be=new z0(_,wt,gt,pe,k,p,l),Me=new bx(_,k,Re),ke=new Px(P,Xe,Re,pe),de=new V0(P,Fe,Xe),Le=new K0(P,Fe,Xe),Xe.programs=Y.programs,_.capabilities=Re,_.extensions=Fe,_.properties=xe,_.renderLists=X,_.shadowMap=Me,_.state=pe,_.info=Xe}L();let re=new el(_,P);this.xr=re,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let E=Fe.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=Fe.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return O},this.setPixelRatio=function(E){E!==void 0&&(O=E,this.setSize(W,Z,!1))},this.getSize=function(E){return E.set(W,Z)},this.setSize=function(E,N,H=!0){if(re.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=E,Z=N,t.width=Math.floor(E*O),t.height=Math.floor(N*O),H===!0&&(t.style.width=E+"px",t.style.height=N+"px"),this.setViewport(0,0,E,N)},this.getDrawingBufferSize=function(E){return E.set(W*O,Z*O).floor()},this.setDrawingBufferSize=function(E,N,H){W=E,Z=N,O=H,t.width=Math.floor(E*H),t.height=Math.floor(N*H),this.setViewport(0,0,E,N)},this.getCurrentViewport=function(E){return E.copy(I)},this.getViewport=function(E){return E.copy(oe)},this.setViewport=function(E,N,H,G){E.isVector4?oe.set(E.x,E.y,E.z,E.w):oe.set(E,N,H,G),pe.viewport(I.copy(oe).multiplyScalar(O).round())},this.getScissor=function(E){return E.copy(Ae)},this.setScissor=function(E,N,H,G){E.isVector4?Ae.set(E.x,E.y,E.z,E.w):Ae.set(E,N,H,G),pe.scissor(U.copy(Ae).multiplyScalar(O).round())},this.getScissorTest=function(){return Ue},this.setScissorTest=function(E){pe.setScissorTest(Ue=E)},this.setOpaqueSort=function(E){ee=E},this.setTransparentSort=function(E){$=E},this.getClearColor=function(E){return E.copy(be.getClearColor())},this.setClearColor=function(){be.setClearColor(...arguments)},this.getClearAlpha=function(){return be.getClearAlpha()},this.setClearAlpha=function(){be.setClearAlpha(...arguments)},this.clear=function(E=!0,N=!0,H=!0){let G=0;if(E){let F=!1;if(C!==null){let ie=C.texture.format;F=ie===Bo||ie===Oo||ie===Fo}if(F){let ie=C.texture.type,ue=ie===zn||ie===Zt||ie===ps||ie===gs||ie===Do||ie===Uo,_e=be.getClearColor(),me=be.getClearAlpha(),Pe=_e.r,De=_e.g,Ee=_e.b;ue?(g[0]=Pe,g[1]=De,g[2]=Ee,g[3]=me,P.clearBufferuiv(P.COLOR,0,g)):(x[0]=Pe,x[1]=De,x[2]=Ee,x[3]=me,P.clearBufferiv(P.COLOR,0,x))}else G|=P.COLOR_BUFFER_BIT}N&&(G|=P.DEPTH_BUFFER_BIT),H&&(G|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ce,!1),t.removeEventListener("webglcontextrestored",ge,!1),t.removeEventListener("webglcontextcreationerror",ne,!1),be.dispose(),X.dispose(),we.dispose(),xe.dispose(),wt.dispose(),gt.dispose(),k.dispose(),he.dispose(),ke.dispose(),Y.dispose(),re.dispose(),re.removeEventListener("sessionstart",Dn),re.removeEventListener("sessionend",Ll),yi.stop()};function ce(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function ge(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;let E=Xe.autoReset,N=Me.enabled,H=Me.autoUpdate,G=Me.needsUpdate,F=Me.type;L(),Xe.autoReset=E,Me.enabled=N,Me.autoUpdate=H,Me.needsUpdate=G,Me.type=F}function ne(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function J(E){let N=E.target;N.removeEventListener("dispose",J),ve(N)}function ve(E){Oe(E),xe.remove(E)}function Oe(E){let N=xe.get(E).programs;N!==void 0&&(N.forEach(function(H){Y.releaseProgram(H)}),E.isShaderMaterial&&Y.releaseShaderCache(E))}this.renderBufferDirect=function(E,N,H,G,F,ie){N===null&&(N=ye);let ue=F.isMesh&&F.matrixWorld.determinant()<0,_e=_f(E,N,H,G,F);pe.setMaterial(G,ue);let me=H.index,Pe=1;if(G.wireframe===!0){if(me=w.getWireframeAttribute(H),me===void 0)return;Pe=2}let De=H.drawRange,Ee=H.attributes.position,Ye=De.start*Pe,ot=(De.start+De.count)*Pe;ie!==null&&(Ye=Math.max(Ye,ie.start*Pe),ot=Math.min(ot,(ie.start+ie.count)*Pe)),me!==null?(Ye=Math.max(Ye,0),ot=Math.min(ot,me.count)):Ee!=null&&(Ye=Math.max(Ye,0),ot=Math.min(ot,Ee.count));let Mt=ot-Ye;if(Mt<0||Mt===1/0)return;he.setup(F,G,_e,H,me);let dt,ct=de;if(me!==null&&(dt=R.get(me),ct=Le,ct.setIndex(dt)),F.isMesh)G.wireframe===!0?(pe.setLineWidth(G.wireframeLinewidth*mt()),ct.setMode(P.LINES)):ct.setMode(P.TRIANGLES);else if(F.isLine){let Ie=G.linewidth;Ie===void 0&&(Ie=1),pe.setLineWidth(Ie*mt()),F.isLineSegments?ct.setMode(P.LINES):F.isLineLoop?ct.setMode(P.LINE_LOOP):ct.setMode(P.LINE_STRIP)}else F.isPoints?ct.setMode(P.POINTS):F.isSprite&&ct.setMode(P.TRIANGLES);if(F.isBatchedMesh)if(F._multiDrawInstances!==null)hs("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ct.renderMultiDrawInstances(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount,F._multiDrawInstances);else if(Fe.get("WEBGL_multi_draw"))ct.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{let Ie=F._multiDrawStarts,xt=F._multiDrawCounts,et=F._multiDrawCount,Kt=me?R.get(me).bytesPerElement:1,Zi=xe.get(G).currentProgram.getUniforms();for(let jt=0;jt<et;jt++)Zi.setValue(P,"_gl_DrawID",jt),ct.render(Ie[jt]/Kt,xt[jt])}else if(F.isInstancedMesh)ct.renderInstances(Ye,Mt,F.count);else if(H.isInstancedBufferGeometry){let Ie=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,xt=Math.min(H.instanceCount,Ie);ct.renderInstances(Ye,Mt,xt)}else ct.render(Ye,Mt)};function ut(E,N,H){E.transparent===!0&&E.side===yt&&E.forceSinglePass===!1?(E.side=Ot,E.needsUpdate=!0,Er(E,N,H),E.side=$n,E.needsUpdate=!0,Er(E,N,H),E.side=yt):Er(E,N,H)}this.compile=function(E,N,H=null){H===null&&(H=E),f=we.get(H),f.init(N),y.push(f),H.traverseVisible(function(F){F.isLight&&F.layers.test(N.layers)&&(f.pushLight(F),F.castShadow&&f.pushShadow(F))}),E!==H&&E.traverseVisible(function(F){F.isLight&&F.layers.test(N.layers)&&(f.pushLight(F),F.castShadow&&f.pushShadow(F))}),f.setupLights();let G=new Set;return E.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;let ie=F.material;if(ie)if(Array.isArray(ie))for(let ue=0;ue<ie.length;ue++){let _e=ie[ue];ut(_e,H,F),G.add(_e)}else ut(ie,H,F),G.add(ie)}),f=y.pop(),G},this.compileAsync=function(E,N,H=null){let G=this.compile(E,N,H);return new Promise(F=>{function ie(){if(G.forEach(function(ue){xe.get(ue).currentProgram.isReady()&&G.delete(ue)}),G.size===0){F(E);return}setTimeout(ie,10)}Fe.get("KHR_parallel_shader_compile")!==null?ie():setTimeout(ie,10)})};let nt=null;function Hn(E){nt&&nt(E)}function Dn(){yi.stop()}function Ll(){yi.start()}let yi=new Mu;yi.setAnimationLoop(Hn),typeof self<"u"&&yi.setContext(self),this.setAnimationLoop=function(E){nt=E,re.setAnimationLoop(E),E===null?yi.stop():yi.start()},re.addEventListener("sessionstart",Dn),re.addEventListener("sessionend",Ll),this.render=function(E,N){if(N!==void 0&&N.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),re.enabled===!0&&re.isPresenting===!0&&(re.cameraAutoUpdate===!0&&re.updateCamera(N),N=re.getCamera()),E.isScene===!0&&E.onBeforeRender(_,E,N,C),f=we.get(E,y.length),f.init(N),y.push(f),K.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),We.setFromProjectionMatrix(K,yn,N.reversedDepth),q=this.localClippingEnabled,qe=ae.init(this.clippingPlanes,q),m=X.get(E,v.length),m.init(),v.push(m),re.enabled===!0&&re.isPresenting===!0){let ie=_.xr.getDepthSensingMesh();ie!==null&&Ha(ie,N,-1/0,_.sortObjects)}Ha(E,N,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(ee,$),Ne=re.enabled===!1||re.isPresenting===!1||re.hasDepthSensing()===!1,Ne&&be.addToRenderList(m,E),this.info.render.frame++,qe===!0&&ae.beginShadows();let H=f.state.shadowsArray;Me.render(H,E,N),qe===!0&&ae.endShadows(),this.info.autoReset===!0&&this.info.reset();let G=m.opaque,F=m.transmissive;if(f.setupLights(),N.isArrayCamera){let ie=N.cameras;if(F.length>0)for(let ue=0,_e=ie.length;ue<_e;ue++){let me=ie[ue];Ul(G,F,E,me)}Ne&&be.render(E);for(let ue=0,_e=ie.length;ue<_e;ue++){let me=ie[ue];Dl(m,E,me,me.viewport)}}else F.length>0&&Ul(G,F,E,N),Ne&&be.render(E),Dl(m,E,N);C!==null&&A===0&&(Be.updateMultisampleRenderTarget(C),Be.updateRenderTargetMipmap(C)),E.isScene===!0&&E.onAfterRender(_,E,N),he.resetDefaultState(),S=-1,b=null,y.pop(),y.length>0?(f=y[y.length-1],qe===!0&&ae.setGlobalState(_.clippingPlanes,f.state.camera)):f=null,v.pop(),v.length>0?m=v[v.length-1]:m=null};function Ha(E,N,H,G){if(E.visible===!1)return;if(E.layers.test(N.layers)){if(E.isGroup)H=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(N);else if(E.isLight)f.pushLight(E),E.castShadow&&f.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||We.intersectsSprite(E)){G&&Ce.setFromMatrixPosition(E.matrixWorld).applyMatrix4(K);let ue=k.update(E),_e=E.material;_e.visible&&m.push(E,ue,_e,H,Ce.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||We.intersectsObject(E))){let ue=k.update(E),_e=E.material;if(G&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Ce.copy(E.boundingSphere.center)):(ue.boundingSphere===null&&ue.computeBoundingSphere(),Ce.copy(ue.boundingSphere.center)),Ce.applyMatrix4(E.matrixWorld).applyMatrix4(K)),Array.isArray(_e)){let me=ue.groups;for(let Pe=0,De=me.length;Pe<De;Pe++){let Ee=me[Pe],Ye=_e[Ee.materialIndex];Ye&&Ye.visible&&m.push(E,ue,Ye,H,Ce.z,Ee)}}else _e.visible&&m.push(E,ue,_e,H,Ce.z,null)}}let ie=E.children;for(let ue=0,_e=ie.length;ue<_e;ue++)Ha(ie[ue],N,H,G)}function Dl(E,N,H,G){let F=E.opaque,ie=E.transmissive,ue=E.transparent;f.setupLightsView(H),qe===!0&&ae.setGlobalState(_.clippingPlanes,H),G&&pe.viewport(I.copy(G)),F.length>0&&Tr(F,N,H),ie.length>0&&Tr(ie,N,H),ue.length>0&&Tr(ue,N,H),pe.buffers.depth.setTest(!0),pe.buffers.depth.setMask(!0),pe.buffers.color.setMask(!0),pe.setPolygonOffset(!1)}function Ul(E,N,H,G){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[G.id]===void 0&&(f.state.transmissionRenderTarget[G.id]=new Lt(1,1,{generateMipmaps:!0,type:Fe.has("EXT_color_buffer_half_float")||Fe.has("EXT_color_buffer_float")?ms:zn,minFilter:Bn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ke.workingColorSpace}));let ie=f.state.transmissionRenderTarget[G.id],ue=G.viewport||I;ie.setSize(ue.z*_.transmissionResolutionScale,ue.w*_.transmissionResolutionScale);let _e=_.getRenderTarget(),me=_.getActiveCubeFace(),Pe=_.getActiveMipmapLevel();_.setRenderTarget(ie),_.getClearColor(D),B=_.getClearAlpha(),B<1&&_.setClearColor(16777215,.5),_.clear(),Ne&&be.render(H);let De=_.toneMapping;_.toneMapping=ei;let Ee=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),f.setupLightsView(G),qe===!0&&ae.setGlobalState(_.clippingPlanes,G),Tr(E,H,G),Be.updateMultisampleRenderTarget(ie),Be.updateRenderTargetMipmap(ie),Fe.has("WEBGL_multisampled_render_to_texture")===!1){let Ye=!1;for(let ot=0,Mt=N.length;ot<Mt;ot++){let dt=N[ot],ct=dt.object,Ie=dt.geometry,xt=dt.material,et=dt.group;if(xt.side===yt&&ct.layers.test(G.layers)){let Kt=xt.side;xt.side=Ot,xt.needsUpdate=!0,Nl(ct,H,G,Ie,xt,et),xt.side=Kt,xt.needsUpdate=!0,Ye=!0}}Ye===!0&&(Be.updateMultisampleRenderTarget(ie),Be.updateRenderTargetMipmap(ie))}_.setRenderTarget(_e,me,Pe),_.setClearColor(D,B),Ee!==void 0&&(G.viewport=Ee),_.toneMapping=De}function Tr(E,N,H){let G=N.isScene===!0?N.overrideMaterial:null;for(let F=0,ie=E.length;F<ie;F++){let ue=E[F],_e=ue.object,me=ue.geometry,Pe=ue.group,De=ue.material;De.allowOverride===!0&&G!==null&&(De=G),_e.layers.test(H.layers)&&Nl(_e,N,H,me,De,Pe)}}function Nl(E,N,H,G,F,ie){E.onBeforeRender(_,N,H,G,F,ie),E.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),F.onBeforeRender(_,N,H,G,E,ie),F.transparent===!0&&F.side===yt&&F.forceSinglePass===!1?(F.side=Ot,F.needsUpdate=!0,_.renderBufferDirect(H,N,G,F,E,ie),F.side=$n,F.needsUpdate=!0,_.renderBufferDirect(H,N,G,F,E,ie),F.side=yt):_.renderBufferDirect(H,N,G,F,E,ie),E.onAfterRender(_,N,H,G,F,ie)}function Er(E,N,H){N.isScene!==!0&&(N=ye);let G=xe.get(E),F=f.state.lights,ie=f.state.shadowsArray,ue=F.state.version,_e=Y.getParameters(E,F.state,ie,N,H),me=Y.getProgramCacheKey(_e),Pe=G.programs;G.environment=E.isMeshStandardMaterial?N.environment:null,G.fog=N.fog,G.envMap=(E.isMeshStandardMaterial?gt:wt).get(E.envMap||G.environment),G.envMapRotation=G.environment!==null&&E.envMap===null?N.environmentRotation:E.envMapRotation,Pe===void 0&&(E.addEventListener("dispose",J),Pe=new Map,G.programs=Pe);let De=Pe.get(me);if(De!==void 0){if(G.currentProgram===De&&G.lightsStateVersion===ue)return Ol(E,_e),De}else _e.uniforms=Y.getUniforms(E),E.onBeforeCompile(_e,_),De=Y.acquireProgram(_e,me),Pe.set(me,De),G.uniforms=_e.uniforms;let Ee=G.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Ee.clippingPlanes=ae.uniform),Ol(E,_e),G.needsLights=yf(E),G.lightsStateVersion=ue,G.needsLights&&(Ee.ambientLightColor.value=F.state.ambient,Ee.lightProbe.value=F.state.probe,Ee.directionalLights.value=F.state.directional,Ee.directionalLightShadows.value=F.state.directionalShadow,Ee.spotLights.value=F.state.spot,Ee.spotLightShadows.value=F.state.spotShadow,Ee.rectAreaLights.value=F.state.rectArea,Ee.ltc_1.value=F.state.rectAreaLTC1,Ee.ltc_2.value=F.state.rectAreaLTC2,Ee.pointLights.value=F.state.point,Ee.pointLightShadows.value=F.state.pointShadow,Ee.hemisphereLights.value=F.state.hemi,Ee.directionalShadowMap.value=F.state.directionalShadowMap,Ee.directionalShadowMatrix.value=F.state.directionalShadowMatrix,Ee.spotShadowMap.value=F.state.spotShadowMap,Ee.spotLightMatrix.value=F.state.spotLightMatrix,Ee.spotLightMap.value=F.state.spotLightMap,Ee.pointShadowMap.value=F.state.pointShadowMap,Ee.pointShadowMatrix.value=F.state.pointShadowMatrix),G.currentProgram=De,G.uniformsList=null,De}function Fl(E){if(E.uniformsList===null){let N=E.currentProgram.getUniforms();E.uniformsList=ys.seqWithValue(N.seq,E.uniforms)}return E.uniformsList}function Ol(E,N){let H=xe.get(E);H.outputColorSpace=N.outputColorSpace,H.batching=N.batching,H.batchingColor=N.batchingColor,H.instancing=N.instancing,H.instancingColor=N.instancingColor,H.instancingMorph=N.instancingMorph,H.skinning=N.skinning,H.morphTargets=N.morphTargets,H.morphNormals=N.morphNormals,H.morphColors=N.morphColors,H.morphTargetsCount=N.morphTargetsCount,H.numClippingPlanes=N.numClippingPlanes,H.numIntersection=N.numClipIntersection,H.vertexAlphas=N.vertexAlphas,H.vertexTangents=N.vertexTangents,H.toneMapping=N.toneMapping}function _f(E,N,H,G,F){N.isScene!==!0&&(N=ye),Be.resetTextureUnits();let ie=N.fog,ue=G.isMeshStandardMaterial?N.environment:null,_e=C===null?_.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Ri,me=(G.isMeshStandardMaterial?gt:wt).get(G.envMap||ue),Pe=G.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,De=!!H.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Ee=!!H.morphAttributes.position,Ye=!!H.morphAttributes.normal,ot=!!H.morphAttributes.color,Mt=ei;G.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(Mt=_.toneMapping);let dt=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,ct=dt!==void 0?dt.length:0,Ie=xe.get(G),xt=f.state.lights;if(qe===!0&&(q===!0||E!==b)){let Gt=E===b&&G.id===S;ae.setState(G,E,Gt)}let et=!1;G.version===Ie.__version?(Ie.needsLights&&Ie.lightsStateVersion!==xt.state.version||Ie.outputColorSpace!==_e||F.isBatchedMesh&&Ie.batching===!1||!F.isBatchedMesh&&Ie.batching===!0||F.isBatchedMesh&&Ie.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&Ie.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&Ie.instancing===!1||!F.isInstancedMesh&&Ie.instancing===!0||F.isSkinnedMesh&&Ie.skinning===!1||!F.isSkinnedMesh&&Ie.skinning===!0||F.isInstancedMesh&&Ie.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&Ie.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&Ie.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&Ie.instancingMorph===!1&&F.morphTexture!==null||Ie.envMap!==me||G.fog===!0&&Ie.fog!==ie||Ie.numClippingPlanes!==void 0&&(Ie.numClippingPlanes!==ae.numPlanes||Ie.numIntersection!==ae.numIntersection)||Ie.vertexAlphas!==Pe||Ie.vertexTangents!==De||Ie.morphTargets!==Ee||Ie.morphNormals!==Ye||Ie.morphColors!==ot||Ie.toneMapping!==Mt||Ie.morphTargetsCount!==ct)&&(et=!0):(et=!0,Ie.__version=G.version);let Kt=Ie.currentProgram;et===!0&&(Kt=Er(G,N,F));let Zi=!1,jt=!1,Ls=!1,_t=Kt.getUniforms(),ln=Ie.uniforms;if(pe.useProgram(Kt.program)&&(Zi=!0,jt=!0,Ls=!0),G.id!==S&&(S=G.id,jt=!0),Zi||b!==E){pe.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),_t.setValue(P,"projectionMatrix",E.projectionMatrix),_t.setValue(P,"viewMatrix",E.matrixWorldInverse);let Wt=_t.map.cameraPosition;Wt!==void 0&&Wt.setValue(P,fe.setFromMatrixPosition(E.matrixWorld)),Re.logarithmicDepthBuffer&&_t.setValue(P,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&_t.setValue(P,"isOrthographic",E.isOrthographicCamera===!0),b!==E&&(b=E,jt=!0,Ls=!0)}if(F.isSkinnedMesh){_t.setOptional(P,F,"bindMatrix"),_t.setOptional(P,F,"bindMatrixInverse");let Gt=F.skeleton;Gt&&(Gt.boneTexture===null&&Gt.computeBoneTexture(),_t.setValue(P,"boneTexture",Gt.boneTexture,Be))}F.isBatchedMesh&&(_t.setOptional(P,F,"batchingTexture"),_t.setValue(P,"batchingTexture",F._matricesTexture,Be),_t.setOptional(P,F,"batchingIdTexture"),_t.setValue(P,"batchingIdTexture",F._indirectTexture,Be),_t.setOptional(P,F,"batchingColorTexture"),F._colorsTexture!==null&&_t.setValue(P,"batchingColorTexture",F._colorsTexture,Be));let hn=H.morphAttributes;if((hn.position!==void 0||hn.normal!==void 0||hn.color!==void 0)&&se.update(F,H,Kt),(jt||Ie.receiveShadow!==F.receiveShadow)&&(Ie.receiveShadow=F.receiveShadow,_t.setValue(P,"receiveShadow",F.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(ln.envMap.value=me,ln.flipEnvMap.value=me.isCubeTexture&&me.isRenderTargetTexture===!1?-1:1),G.isMeshStandardMaterial&&G.envMap===null&&N.environment!==null&&(ln.envMapIntensity.value=N.environmentIntensity),jt&&(_t.setValue(P,"toneMappingExposure",_.toneMappingExposure),Ie.needsLights&&vf(ln,Ls),ie&&G.fog===!0&&te.refreshFogUniforms(ln,ie),te.refreshMaterialUniforms(ln,G,O,Z,f.state.transmissionRenderTarget[E.id]),ys.upload(P,Fl(Ie),ln,Be)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(ys.upload(P,Fl(Ie),ln,Be),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&_t.setValue(P,"center",F.center),_t.setValue(P,"modelViewMatrix",F.modelViewMatrix),_t.setValue(P,"normalMatrix",F.normalMatrix),_t.setValue(P,"modelMatrix",F.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){let Gt=G.uniformsGroups;for(let Wt=0,Ga=Gt.length;Wt<Ga;Wt++){let Mi=Gt[Wt];ke.update(Mi,Kt),ke.bind(Mi,Kt)}}return Kt}function vf(E,N){E.ambientLightColor.needsUpdate=N,E.lightProbe.needsUpdate=N,E.directionalLights.needsUpdate=N,E.directionalLightShadows.needsUpdate=N,E.pointLights.needsUpdate=N,E.pointLightShadows.needsUpdate=N,E.spotLights.needsUpdate=N,E.spotLightShadows.needsUpdate=N,E.rectAreaLights.needsUpdate=N,E.hemisphereLights.needsUpdate=N}function yf(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(E,N,H){let G=xe.get(E);G.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),xe.get(E.texture).__webglTexture=N,xe.get(E.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:H,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,N){let H=xe.get(E);H.__webglFramebuffer=N,H.__useDefaultFramebuffer=N===void 0};let Mf=P.createFramebuffer();this.setRenderTarget=function(E,N=0,H=0){C=E,M=N,A=H;let G=!0,F=null,ie=!1,ue=!1;if(E){let me=xe.get(E);if(me.__useDefaultFramebuffer!==void 0)pe.bindFramebuffer(P.FRAMEBUFFER,null),G=!1;else if(me.__webglFramebuffer===void 0)Be.setupRenderTarget(E);else if(me.__hasExternalTextures)Be.rebindTextures(E,xe.get(E.texture).__webglTexture,xe.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let Ee=E.depthTexture;if(me.__boundDepthTexture!==Ee){if(Ee!==null&&xe.has(Ee)&&(E.width!==Ee.image.width||E.height!==Ee.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Be.setupDepthRenderbuffer(E)}}let Pe=E.texture;(Pe.isData3DTexture||Pe.isDataArrayTexture||Pe.isCompressedArrayTexture)&&(ue=!0);let De=xe.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(De[N])?F=De[N][H]:F=De[N],ie=!0):E.samples>0&&Be.useMultisampledRTT(E)===!1?F=xe.get(E).__webglMultisampledFramebuffer:Array.isArray(De)?F=De[H]:F=De,I.copy(E.viewport),U.copy(E.scissor),V=E.scissorTest}else I.copy(oe).multiplyScalar(O).floor(),U.copy(Ae).multiplyScalar(O).floor(),V=Ue;if(H!==0&&(F=Mf),pe.bindFramebuffer(P.FRAMEBUFFER,F)&&G&&pe.drawBuffers(E,F),pe.viewport(I),pe.scissor(U),pe.setScissorTest(V),ie){let me=xe.get(E.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+N,me.__webglTexture,H)}else if(ue){let me=N;for(let Pe=0;Pe<E.textures.length;Pe++){let De=xe.get(E.textures[Pe]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+Pe,De.__webglTexture,H,me)}}else if(E!==null&&H!==0){let me=xe.get(E.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,me.__webglTexture,H)}S=-1},this.readRenderTargetPixels=function(E,N,H,G,F,ie,ue,_e=0){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let me=xe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ue!==void 0&&(me=me[ue]),me){pe.bindFramebuffer(P.FRAMEBUFFER,me);try{let Pe=E.textures[_e],De=Pe.format,Ee=Pe.type;if(!Re.textureFormatReadable(De)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Re.textureTypeReadable(Ee)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=E.width-G&&H>=0&&H<=E.height-F&&(E.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+_e),P.readPixels(N,H,G,F,Se.convert(De),Se.convert(Ee),ie))}finally{let Pe=C!==null?xe.get(C).__webglFramebuffer:null;pe.bindFramebuffer(P.FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(E,N,H,G,F,ie,ue,_e=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let me=xe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ue!==void 0&&(me=me[ue]),me)if(N>=0&&N<=E.width-G&&H>=0&&H<=E.height-F){pe.bindFramebuffer(P.FRAMEBUFFER,me);let Pe=E.textures[_e],De=Pe.format,Ee=Pe.type;if(!Re.textureFormatReadable(De))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Re.textureTypeReadable(Ee))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ye=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,Ye),P.bufferData(P.PIXEL_PACK_BUFFER,ie.byteLength,P.STREAM_READ),E.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+_e),P.readPixels(N,H,G,F,Se.convert(De),Se.convert(Ee),0);let ot=C!==null?xe.get(C).__webglFramebuffer:null;pe.bindFramebuffer(P.FRAMEBUFFER,ot);let Mt=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await Zh(P,Mt,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,Ye),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,ie),P.deleteBuffer(Ye),P.deleteSync(Mt),ie}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,N=null,H=0){let G=Math.pow(2,-H),F=Math.floor(E.image.width*G),ie=Math.floor(E.image.height*G),ue=N!==null?N.x:0,_e=N!==null?N.y:0;Be.setTexture2D(E,0),P.copyTexSubImage2D(P.TEXTURE_2D,H,0,0,ue,_e,F,ie),pe.unbindTexture()};let bf=P.createFramebuffer(),Sf=P.createFramebuffer();this.copyTextureToTexture=function(E,N,H=null,G=null,F=0,ie=null){ie===null&&(F!==0?(hs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ie=F,F=0):ie=0);let ue,_e,me,Pe,De,Ee,Ye,ot,Mt,dt=E.isCompressedTexture?E.mipmaps[ie]:E.image;if(H!==null)ue=H.max.x-H.min.x,_e=H.max.y-H.min.y,me=H.isBox3?H.max.z-H.min.z:1,Pe=H.min.x,De=H.min.y,Ee=H.isBox3?H.min.z:0;else{let hn=Math.pow(2,-F);ue=Math.floor(dt.width*hn),_e=Math.floor(dt.height*hn),E.isDataArrayTexture?me=dt.depth:E.isData3DTexture?me=Math.floor(dt.depth*hn):me=1,Pe=0,De=0,Ee=0}G!==null?(Ye=G.x,ot=G.y,Mt=G.z):(Ye=0,ot=0,Mt=0);let ct=Se.convert(N.format),Ie=Se.convert(N.type),xt;N.isData3DTexture?(Be.setTexture3D(N,0),xt=P.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(Be.setTexture2DArray(N,0),xt=P.TEXTURE_2D_ARRAY):(Be.setTexture2D(N,0),xt=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,N.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,N.unpackAlignment);let et=P.getParameter(P.UNPACK_ROW_LENGTH),Kt=P.getParameter(P.UNPACK_IMAGE_HEIGHT),Zi=P.getParameter(P.UNPACK_SKIP_PIXELS),jt=P.getParameter(P.UNPACK_SKIP_ROWS),Ls=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,dt.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,dt.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Pe),P.pixelStorei(P.UNPACK_SKIP_ROWS,De),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Ee);let _t=E.isDataArrayTexture||E.isData3DTexture,ln=N.isDataArrayTexture||N.isData3DTexture;if(E.isDepthTexture){let hn=xe.get(E),Gt=xe.get(N),Wt=xe.get(hn.__renderTarget),Ga=xe.get(Gt.__renderTarget);pe.bindFramebuffer(P.READ_FRAMEBUFFER,Wt.__webglFramebuffer),pe.bindFramebuffer(P.DRAW_FRAMEBUFFER,Ga.__webglFramebuffer);for(let Mi=0;Mi<me;Mi++)_t&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,xe.get(E).__webglTexture,F,Ee+Mi),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,xe.get(N).__webglTexture,ie,Mt+Mi)),P.blitFramebuffer(Pe,De,ue,_e,Ye,ot,ue,_e,P.DEPTH_BUFFER_BIT,P.NEAREST);pe.bindFramebuffer(P.READ_FRAMEBUFFER,null),pe.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(F!==0||E.isRenderTargetTexture||xe.has(E)){let hn=xe.get(E),Gt=xe.get(N);pe.bindFramebuffer(P.READ_FRAMEBUFFER,bf),pe.bindFramebuffer(P.DRAW_FRAMEBUFFER,Sf);for(let Wt=0;Wt<me;Wt++)_t?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,hn.__webglTexture,F,Ee+Wt):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,hn.__webglTexture,F),ln?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Gt.__webglTexture,ie,Mt+Wt):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Gt.__webglTexture,ie),F!==0?P.blitFramebuffer(Pe,De,ue,_e,Ye,ot,ue,_e,P.COLOR_BUFFER_BIT,P.NEAREST):ln?P.copyTexSubImage3D(xt,ie,Ye,ot,Mt+Wt,Pe,De,ue,_e):P.copyTexSubImage2D(xt,ie,Ye,ot,Pe,De,ue,_e);pe.bindFramebuffer(P.READ_FRAMEBUFFER,null),pe.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else ln?E.isDataTexture||E.isData3DTexture?P.texSubImage3D(xt,ie,Ye,ot,Mt,ue,_e,me,ct,Ie,dt.data):N.isCompressedArrayTexture?P.compressedTexSubImage3D(xt,ie,Ye,ot,Mt,ue,_e,me,ct,dt.data):P.texSubImage3D(xt,ie,Ye,ot,Mt,ue,_e,me,ct,Ie,dt):E.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,ie,Ye,ot,ue,_e,ct,Ie,dt.data):E.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,ie,Ye,ot,dt.width,dt.height,ct,dt.data):P.texSubImage2D(P.TEXTURE_2D,ie,Ye,ot,ue,_e,ct,Ie,dt);P.pixelStorei(P.UNPACK_ROW_LENGTH,et),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,Kt),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Zi),P.pixelStorei(P.UNPACK_SKIP_ROWS,jt),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Ls),ie===0&&N.generateMipmaps&&P.generateMipmap(xt),pe.unbindTexture()},this.initRenderTarget=function(E){xe.get(E).__webglFramebuffer===void 0&&Be.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Be.setTextureCube(E,0):E.isData3DTexture?Be.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Be.setTexture2DArray(E,0):Be.setTexture2D(E,0),pe.unbindTexture()},this.resetState=function(){M=0,A=0,C=null,pe.reset(),he.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return yn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ke._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ke._getUnpackColorSpace()}};var Lx=Math.PI/180;function bs(...i){if(i.some(e=>!Number.isFinite(e)||e<=0))throw RangeError("Expected a positive finite measurement")}function Eu(i,e,t=24,n="short"){if(bs(i,e,t),!Number.isSafeInteger(i)||!Number.isSafeInteger(e))throw RangeError("Expected whole pixels");let s=n==="short"?Math.min(i,e):n==="vertical"?e:n==="horizontal"?i:0;bs(s);let r=t*(i/s),o=t*(e/s);return bs(r,o,s/t),{x:r,y:o,pixelsPerUnit:s/t}}function Au(i,e){if(bs(i,e),e>=180)throw RangeError("Unsupported field of view");let t=.5*i/Math.tan(.5*e*Lx);return bs(t),t}function Cu(i,e,t,n=0,s=0){if(bs(i,e,t),!Number.isSafeInteger(i)||!Number.isSafeInteger(e)||!Number.isFinite(n)||n<0||!Number.isInteger(s)||s<0||s>20)throw RangeError("Invalid render target");let r=2**(s+1),o=c=>Math.ceil((c+n*2)*t/r)*r,a=o(i),l=o(e);if(![a,l].every(Number.isSafeInteger)||Math.min(a,l)<=0)throw RangeError("Unsupported target size");return{width:a,height:l,x:i*t/a,y:e*t/l}}var ya=`attribute vec4 ink;
attribute float contact;
uniform float spread;
varying vec3 place, normalWS, base;
varying vec2 local;
varying vec4 coat;
void main() {
  vec4 world = modelMatrix * vec4(position,1.);
  place = world.xyz;
  normalWS = transpose(inverse(mat3(modelMatrix))) * normal;
  local = uv;
  base = color;
  coat = ink;
  coat.w*=1.-contact*(1.-spread);
  gl_Position=projectionMatrix*viewMatrix*world;
}
`;var ni=`float hash2(vec2 p) {
  vec3 q=fract(p.xyx*vec3(.11369,.1099,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p);
  vec2 x=fract(p); x=x*x*(3.-2.*x);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),x.x),
             mix(hash2(i+vec2(0,1)),hash2(i+vec2(1)),x.x),x.y);
}
float fBm(vec2 p){
  mat2 m=mat2(1.53,1.31,-1.31,1.53);
  float r=noise(p)*.56;
  p=m*p+29.41;
  r+=.28*noise(p);
  p=m*p+9.23;
  r+=.16*noise(p);
  return r;
}
`;var Ru=`// Two appearances share one surface. The eye reflects an analytic stand
// of trees in world space. There is no captured environment or eye texture.
float treeline(vec3 ray){
 float a=ray.x+.34*ray.z;
 float ridge=.066+.32*smoothNoise(5.3*a+42.)+.074*sin(ray.z*19.);
 vec2 q=vec2(a,ray.y-.13*ray.z)+vec2(.063*ray.y,.07*ray.x);
 float branch=fBm(q*4.1+vec2(7.2,-2.8));
 float gaps=noise(q*19.3+vec2(branch*4.,.3));
 float sky=ray.y-ridge+.93*(branch-.53)+.32*(gaps-.55);
 return smoothstep(.09,.21,sky);
}
uniform int eyeGrid;
vec3 cornea(vec3 reflected,float nv,float u,float r,float lit,float direct){
 float iris=smoothstep(.62,.79,r)*(1.-smoothstep(.79,.98,r));
 float radial=.62+.38*smoothNoise(u*134.+4.*r);
 float shadow=1.-.81*smoothstep(.73,1.,r);
 vec3 color=vec3(.012,.015,.018)+vec3(.14,.066,.025)*iris*radial*(.45+.32*lit);
 float leaves=treeline(reflected);
 float fresnel=.057+.943*pow(1.-nv,5.);
 vec3 veil=mix(vec3(.011,.018,.021),vec3(.041,.077,.051),smoothstep(-.19,.18,reflected.y));
 vec2 q=vec2(reflected.x+.26*reflected.z,reflected.y-.23*reflected.z);
 float strand=noise(q*18.+fBm(q*5.)*3.);
 vec3 sky=vec3(.38,.61,.95)*(.36+.64*smoothstep(.32,.76,strand));
 float pin=eyeGrid==0?0.:smoothstep(.9948,.9992,dot(reflected,sun));
 float halo=smoothstep(.96,1.,dot(reflected,sun));
 vec3 scene=veil+sky*leaves;
 vec3 result=color+.71*sqrt(fresnel)*scene;
 result+=vec3(.84,.91,.95)*leaves*pow(strand,6.)*.51;
 result+=vec3(.038,.067,.04)*smoothstep(.44,.8,noise(vec2(4.*reflected.x,1.5*reflected.z+2.7*reflected.y)))*(1.-smoothstep(.02,.21,abs(reflected.y)));
 result+=vec3(1.,.984,.962)*direct*(pin*1.26+halo*halo*.149);
 if(eyeGrid<=1)return result*shadow;
 // Only the cornea uses this material branch.
 vec3 dx=dFdx(reflected),dy=dFdy(reflected);
 vec3 energy=vec3(0.);
 for(int iy=0;iy<eyeGrid;iy++){
   for(int ix=0;ix<eyeGrid;ix++){
     vec2 offset=(vec2(float(ix),float(iy))+.5)/float(eyeGrid)-.5;
     vec3 ray=normalize(reflected+offset.x*dx+offset.y*dy);
     float shine=smoothstep(.9948,.9992,dot(ray,sun));
     vec3 sampleColor=result+vec3(1.,.984,.962)*direct*((shine-pin)*1.26);
     energy+=pow(clamp(sampleColor*shadow,0.,1.),vec3(2.2));
   }
 }
 return pow(energy/float(eyeGrid*eyeGrid),vec3(1./2.2));
}
`;var nl=`varying vec3 place, normalWS, base;
varying vec2 local;
varying vec4 coat;
uniform vec3 sun;
uniform float colorShift;
uniform float shade;
uniform float rolloff;
/* shadow */
float sat(float x){return clamp(x,0.,1.);}
float hash(float p){
  vec3 a=fract(vec3(p)*vec3(.1031,.1099,.1047));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float smoothNoise(float x){
  float d=fract(x);
  return mix(hash(floor(x)),hash(floor(x)+1.),d*d*(3.-2.*d));
}
/* cornea */
void main(){
  vec3 n=normalize(normalWS);
  vec3 v=normalize(cameraPosition-place),h=normalize(v+sun);
  bool wing=coat.x>9.5;
  float k=coat.x-(coat.x>19.5?20.:wing?10.:0.),rnd=coat.y;
  bool underside=wing&&(!gl_FrontFacing||coat.x>19.5);
  if(wing&&!gl_FrontFacing&&k>.5)n=-n;
  float a=local.x*2.-1.,b=local.y;
  float x=abs(a);
  vec3 c=base;
  if(underside)c= ((k>2.5&&k<3.5)||(k<.5&&rnd>.48)) ? mix(vec3(.29,.225,.18),vec3(.51,.48,.419),rnd) : mix(vec3(.639,.278,.069),vec3(.931,.59,.22),rnd);
  float spec=.026,gloss=24.,ao=coat.w;
  // Derivatives must be available before any cutout discards a lane.
  bool longWing=k>2.5&&k<3.5;
  float cuts=longWing?98.:26.;
  float arc=b-.22*x+.075*x*x+.03*sin(11.*b+rnd*6.28)*x;
  float s=arc*cuts+1034.25*rnd+(a>0.?0.:414.);
  float fibers=10.*(a+.09*sin(b*4.+rnd*4.)*(1.-x))+57.*rnd;
  // Local shaft direction reconstructed from the surface parameterization.
  // Only its axis matters for the two-sided narrow response.
  vec3 dp=dFdy(place)*dFdx(local.x)-dFdx(place)*dFdy(local.x);
  vec3 du=dFdx(place)*dFdy(local.y)-dFdy(place)*dFdx(local.y);
  vec3 shaft=dp*inversesqrt(max(1e-15,dot(dp,dp)));
  vec3 vane=du*inversesqrt(max(1e-15,dot(du,du)));
  vec3 axis=shaft*.67+sign(a)*vane*.74;
  axis*=inversesqrt(max(1e-10,dot(axis,axis)));
  float detail=1.-smoothstep(.52,1.9,fwidth(fibers));
  float comb = smoothstep(.5,1.5,fwidth(s));
  if ((k>.5&&k<1.5)||(k>2.5&&k<5.5)) {
    float tooth=smoothNoise(s);
    float stem=smoothNoise(s*.29+224.);
    float fuzz = smoothstep(.15,1.,x);
    float line=hash(floor(s*2.25));
    float tip=1.-(longWing?.11:.21)*x*x;
    float edge=1.-(longWing?.11:.29)*smoothstep(.0,.7,1.-b);
    float gap=pow(sat((hash(floor(s))-.82)*5.5),3.);
    if(b>tip-.075*(1.-line)*(longWing?.25:.85)||
       x>edge-fuzz*((longWing?.1:.23)*(1.-tooth)+.18*gap))discard;
    float root=smoothstep(.0,.82,b);
    c*=mix(.60,1.0,root*.35+.65);
    if(k>4.5){
      #ifdef PORTRAIT
      float mask=sat(coat.z-1.);
      float tips=1.-smoothstep(.36,1.08,length(vec2(a*.92,(b-.74)*4.8))+.4*(tooth-.5));
      c*=.51+.47*stem;
      c=mix(c,mix(vec3(.012,.51,.66),vec3(.29,.768,.918),rnd),tips*(.14+.86*mask));
      #else
      float spots=1.-smoothstep(.52,.95,length(vec2(a*1.35,(b-.78)*7.1))+.21*(tooth-.5));
      c*=.59+.43*stem;
      c=mix(c,mix(vec3(.11,.60,.67),vec3(.62,.90,.96),rnd),spots*mix(.65,.97,rnd));
      #endif
    }
    else if(k>3.5&&!underside){
      float dotty=1.-smoothstep(.18,.45,length(vec2(a*1.38,(b-.75)*3.4))+.23*(tooth-.5));
      c=mix(c,vec3(.37,.83,.93),dotty*smoothstep(.01,.60,rnd)*.76);
    }
    if(longWing){
      c*=1.-.68*smoothstep(.54,.98,x);
      c*=1.-.49*smoothstep(.89,.968,b);
      c*=1.+.08*sign(a);
      c=mix(c,vec3(.07,.187,.21),.73*(1.-smoothstep(.012,.046,x)));
    }
    c*= .941+.127*stem + (1.-comb)*(.31*(tooth-.5)+.155*(line-.5));
    float hair=smoothNoise(fibers);
    c*=.991+.28*(hair-.5)*detail;
    c*=1.-.13*fuzz;
    spec=.026+.023*tooth;
  } else if(k>5.5&&k<6.5){
    c*=.885+.21*smoothNoise(95.*a+sin(b*5.));
    spec=.19;gloss=48.;
    #ifdef PORTRAIT
    if(abs(rnd-.77)<.001||abs(rnd-.2)<.001){
       float ridge=sin(local.x*6.2831853);
       float line=smoothNoise(ridge*32.+1.31*sin(8.*b)+.42*sin(30.*b));
       float fine=smoothNoise(159.*ridge+2.35*sin(22.*b+ridge*.41)+.21*sin(128.*b));
       c*=.62+.65*line+.25*(fine-.5);
       c*=mix(vec3(.79,.77,.9),vec3(.74,.87,1.),ridge);
       c+=vec3(.02,.032,.055)*smoothstep(.32,.44,ridge);
       float edge=1.-smoothstep(.022,.084,abs(ridge-.048));
       c+=vec3(.172,.099,.064)*edge*(1.-b);
       spec=.058+.192*pow(line,3.);
       gloss=63.;
       if(rnd>.5){
         float axis=ridge-.484-.59*(b-.214);
         float slit=length(vec2((b-.214)*15.5,axis*13.));
         c*=1.-.943*(1.-smoothstep(.66,1.19,slit));
         spec*=smoothstep(.18,.96,slit);
         c+=vec3(.122,.106,.086)*(1.-smoothstep(.02,.32,abs(slit-1.08)))*(1.-.6*smoothstep(-.04,.04,axis));
       }
    }else if(abs(rnd-.34)<.002||abs(rnd-.47)<.002){
       float rough=smoothNoise(64.*b+sin(local.x*11.));
       float lateral=smoothNoise(31.*b+sin(local.x*27.));
       c*=.7+.36*rough+.4*(lateral-.5);
       c+=vec3(.091,.084,.081)*rough*(1.-smoothstep(.29,.55,local.x));
       spec=.008+.038*rough*lateral;
       gloss=33.;
    }else if(abs(rnd-.64)<.002){
       float scale=smoothNoise(132.*local.x+3.*sin(11.*b));
       c*=.37+.47*scale;
       spec=.02+.097*pow(scale,3.);
       gloss=35.;
    }
    #endif
  } else if(k>6.5&&k<7.5){
    c*=1.-.18*smoothstep(.74,1.,cos(122.*b));
    spec=.08;gloss=45.;
  }
  float nv=sat(dot(n,v));
  float direct=lightAt(place,n,sun);
  float lit=sat(dot(n,sun)*.82+.18)*direct;
  float sky=sat(.5+n.y*.5);
  float nh=sat(dot(n,h));
  float rim=pow(1.-nv,3.);
  float reflectance=pow(nh,gloss)*direct;
  vec3 reflected=reflect(-v,n);
  float env=smoothstep(.2,.76,reflected.y);
  if(k>7.5){
    #ifdef PORTRAIT
    gl_FragColor=vec4(cornea(reflected,nv,local.x,b,lit,direct),1.);
    return;
    #else
    // Dark cornea. A bright patch of sky and the sun sit on the wet surface.
    float iris = smoothstep(.54,.81,b);
    float ring = (1.-smoothstep(.83,1.,b))*iris;
    c=mix(vec3(.018,.022,.027),vec3(.135,.078,.045),ring*(.38+.3*lit));
    float crown=smoothstep(.63,.72,reflected.y+.042*sin(13.*reflected.x));
    c+=vec3(.19,.25,.33)*(.14*env+crown*.57)*(1.-smoothstep(.52,.96,reflected.x));
    c+=.97*direct*vec3(1.,.98,.89)*smoothstep(.983,.998,dot(reflected,sun));
    c+=.11*vec3(1.,.98,.89)*reflectance;
    gl_FragColor=vec4(c,1.);
    return;
    #endif
  }
  float blue=underside?0.:min(1.,coat.z);
  float sep=sat((1.-dot(v,sun))*.5);
  float tilting=dot(axis,h);
  float off=tilting*tilting;
  float sheen=exp(-32.*off)*sqrt(nh)*direct;
  if(blue>0.){
    // A wider response for blue and a narrower response for green.
    float broad=.83+.43*exp(-1.83*off);
    float narrow=.74+.57*exp(-4.32*off);
    vec3 shifted=vec3(c.r*.91,c.g*(1.19-.54*sep)*narrow,c.b*(.906+.32*sep)*broad);
    c=mix(c,shifted,colorShift*blue*.81);
  }
  vec3 lighting=mix(vec3(.245,.21,.167),vec3(.52,.68,.87),sky);
  lighting+=vec3(1.02,.911,.795)*lit;
  vec3 radiance=pow(max(c,vec3(.0)),vec3(2.2))*lighting*ao;
  vec3 glint=vec3(1.,.94,.80)*spec*reflectance + vec3(.82,.91,1.)*spec*env*(.12+.79*rim);
  if(k<5.5){
    radiance+=c*c*rim*(.117+.54*lit)*vec3(1.05,.96,.88);
    if(k>.5){
       float cortex=sheen*colorShift*(.012+.036*blue)*(.34+.91*rnd);
       glint+=vec3(.96,.975,1.)*cortex;
       float filament=(k>1.5&&k<2.5)?1.:.18;
       radiance+=filament*vec3(1.,.68,.28)*rim*sep*sep*max(0.,dot(n,sun)+.4)*.49;
    }
  }
  vec3 result=pow(radiance+glint*shade*ao,vec3(1./2.2));
  // Apply a soft shoulder before the 8-bit color target. Preserve ratios.
  float peak=max(result.r,max(result.g,result.b));
  float over=max(peak-.695,0.);
  float shoulder=peak-over+.216*(1.-exp(-over/.216));
  if(blue>.3)result*=mix(1.,shoulder/max(1e-6,peak),rolloff);
  gl_FragColor=vec4(result,1.);
}
`;var Iu=`uniform mat4 lightClip;
uniform sampler2D shadeDepth;
uniform float pixelMM;
float lightAt(vec3 p, vec3 n, vec3 toSun){
  if(pixelMM<=0.)return 1.;
  float cosine=dot(n,toSun);
  vec3 away=(n*(1.25-.85*abs(cosine))+.50*toSun)*pixelMM;
  vec3 k=(lightClip*vec4(p+away,1.)).xyz*.5+.5;
  float edge=max(abs(k.x-.5),abs(k.y-.5));
  if(edge>.5||k.z<=0.||k.z>=1.)return 1.;
  vec2 stepUV=1./vec2(textureSize(shadeDepth,0));
  float sum=0.;
  vec2 d=vec2(.25,.0);
  for(int i=0;i<10;i++){
    vec2 q=k.xy+d*stepUV;
    float depth=textureLod(shadeDepth,q,0.).x;
    sum+=step(k.z,depth);
    d=mat2(-.73737,.67549,-.67549,-.73737)*normalize(d)*(.62+.13*float(i));
  }
  return mix(sum*.1,1.,smoothstep(.45,.5,edge));
}
`;var Ma=i=>i.replace("/* shadow */",Iu);function Pu(i=new z(-.65,.78,.54).normalize()){return{sun:{value:i},lightClip:{value:new at},shadeDepth:{value:null},pixelMM:{value:0}}}function Lu(i,e=!1){let t=new it({vertexShader:ya,fragmentShader:e?`#define PORTRAIT
`+Ma(nl).replace("/* cornea */",ni+Ru):Ma(nl),vertexColors:!0,side:yt,uniforms:{...i,shade:{value:1},eyeGrid:{value:1},colorShift:{value:1},rolloff:{value:1},spread:{value:0}}});return t.defaultAttributeValues.contact=[0],t}function Du(i,e=1024){let{sun:t,lightClip:n,shadeDepth:s,pixelMM:r}=i,o=new xi;o.layers.set(1);let a=new wn(e,e,Zt),l=new Lt(e,e,{minFilter:Et,magFilter:Et,depthTexture:a});function c(h,d,u,p=220){let g=p*.5;Object.assign(o,{left:-g,right:g,top:g,bottom:-g,near:.05*p,far:2.05*p}),o.position.copy(u).addScaledVector(t.value,p),o.lookAt(u),o.updateProjectionMatrix(),o.updateMatrixWorld(),n.value.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse);let x=h.getRenderTarget();r.value=0,s.value=null,h.setRenderTarget(l),h.render(d,o),h.setRenderTarget(x),s.value=l.depthTexture,r.value=p/e}return{render:c,dispose:()=>l.dispose()}}var Q=(i=0,e=0,t=0)=>new z(i,e,t),Ge=Math.PI*2,ht=Math.PI/180,je=(i,e=0,t=1)=>Math.max(e,Math.min(t,i)),$e=(i,e,t)=>i+(e-i)*t,j=(i,e,t)=>{let n=je((t-i)/(e-i));return n*n*(3-2*n)};function bt(i){return(e=0,t=1)=>(i=Math.imul(i,1664525)+1013904223>>>0,$e(e,t,i/4294967296))}var fr=i=>Q((i>>16)/255,(i>>8&255)/255,(i&255)/255),Ut=(i,e=1)=>(typeof i=="number"?fr(i):i.clone()).multiplyScalar(e),Qe=(i,e,t)=>Ut(i).lerp(Ut(e),je(t));function Vt(i,e){if(e<=i[0][0])return i[0].slice(1);if(e>=i.at(-1)[0])return i.at(-1).slice(1);let t=1;for(;e>i[t][0];)t++;let n=i[Math.max(0,t-2)],s=i[t-1],r=i[t],o=i[Math.min(i.length-1,t+1)],a=r[0]-s[0],l=(e-s[0])/a,c=[];for(let h=1;h<s.length;h++){let d=a*(r[h]-n[h])/(r[0]-n[0]),u=a*(o[h]-s[h])/(o[0]-s[0]),p=(1-l)*s[h]+l*r[h]+l*(1-l)*((1-l)*d-l*u+(2*l-1)*(r[h]-s[h]));c.push(p)}return c}function il(i){let e=(t,n,s=0)=>{let[r,o,a]=Vt(i,n),l=(o-r)*.5,c=Math.min(.2,.03*(i.at(-1)[0]-i[0][0])),[h,d,u]=Vt(i,n-c),[p,g,x]=Vt(i,n+c),m=Math.sin(t),f=Math.cos(t),v=r+l*(1-f),y=a*m,_=$e(p-h,g-d,(1-f)*.5),T=(x-u)*m,M=-a*f,A=l*m,C=-(M*_+A*T)/(2*c),S=Q(M,C,A).normalize();return{p:Q(v,n,y).addScaledVector(S,s),n:S}};return e.bottom=i[0][0],e.top=i.at(-1)[0],e}var Ht=class{constructor(){this.pos=[],this.norm=[],this.col=[],this.uv=[],this.ink=[],this.idx=[]}put(e,t,n,s,r,o,a,l=0,c=1){this.pos.push(e.x,e.y,e.z),this.norm.push(t.x,t.y,t.z),typeof n=="number"&&(n=fr(n)),this.col.push(n.x,n.y,n.z),this.uv.push(s,r),this.ink.push(o,a,l,c)}grid(e,t,n,s=!1){let r=this.pos.length/3;for(let o=0;o<=t;o++)for(let a=0;a<=e;a++)n(a/e,o/t,a,o);for(let o=0;o<t;o++)for(let a=0;a<e;a++){let l=r+o*(e+1)+a,c=l+e+1;s?this.idx.push(l,c,l+1,c,c+1,l+1):this.idx.push(l,l+1,c,c,l+1,c+1)}}surface(e,t,n,s,r=!1){this.grid(e,t,(o,a)=>{let l=n(o,a),c=n(je(o+25e-5),a).sub(n(je(o-25e-5),a)),h=n(o,je(a+25e-5)).sub(n(o,je(a-25e-5))),d=c.cross(h).normalize().multiplyScalar(r?-1:1);this.put(l,d,...s(o,a,l,d))},r)}sphere(e,t,n,s=0,r=0,o=24,a=14,l=0,c=1){this.grid(o,a,(h,d)=>{let u=Ge*h,p=(d-.5)*(Math.PI-2e-4),g=Q(Math.cos(u)*Math.cos(p),Math.sin(p),Math.sin(u)*Math.cos(p)),x=g.clone().divide(t).normalize();g.multiply(t).add(e),this.put(g,x,typeof n=="function"?n(h,d,g,x):n,h,d,s,r,l,c)},!0)}tube(e,t,n=9,s=14,r=0,o=0){let a=e.map((h,d)=>[d,...h]),l=e.length-1,c;this.grid(n,s,(h,d,u)=>{let p=d*l,[g,x,m,f]=Vt(a,p);if(u===0){let _=Q(...Vt(a,p+.001)),T=Q(...Vt(a,p-.001)),M=_.sub(T).normalize(),A=c?.x||(Math.abs(M.z)<.7?Q(0,0,1):Q(0,1,0)),C=M.clone().cross(A).normalize();c={x:C.clone().cross(M),y:C}}let v=c.x.clone().multiplyScalar(Math.cos(h*Ge)).addScaledVector(c.y,Math.sin(h*Ge)),y=Q(g,x,m).addScaledVector(v,f);this.put(y,v,typeof t=="function"?t(h,d,y,v):t,h,d,r,o)})}finish(){let e=new Ft;for(let[t,n,s]of[["position",this.pos,3],["normal",this.norm,3],["color",this.col,3],["uv",this.uv,2],["ink",this.ink,4]])e.setAttribute(t,new vt(n,s));return e.setIndex(this.idx),e}};var fn=11.2,At=7.55,Jt=2.19,St=-195,mr=16,Vn=(i,e=fn)=>i>=0?i%e:(i%e+e)%e,sl=[[0,-32*Math.sin(14*ht),32*Math.cos(14*ht),0,14,19,0,.29],[.032,-27,45,4,35,11,1,.78],[.082,-105,34,23,82,24,3,1],[.125,-180,-31,51,116,49,1,.27],[.166,-242,-110,76,129,58,0,.014],[.215,-312,-203,90,127,51,1,0],[.261,-386,-261,80,98,26,0,0],[.303,-428,-269,72,65,-9,-2,0],[.35,-499,-205,40,28,-46,-8,.03],[.418,-554,-95,-2,19,-49,-17,.83],[.488,-596,27,-99,36,-34,-26,1],[.64,-594,113,-362,59,-7,-39,.95],[.818,-385,146,-662,65,-1,-34,.98],[1.03,42,115,-747,73,6,-20,1],[1.21,430,127,-693,63,-5,-32,1],[1.41,676,151,-372,67,-2,-42,.94],[1.6,650,190,0,65,-7,-39,.99],[1.78,424,207,103,71,7,-22,1],[1.93,216,138,74,70,14,-4,1],[2.04,95,77,36,53,6,4,1],[2.095,55,54,18,36,-7,5,.99],[2.141,19,45,3,19,-8,2,1],[Jt,0,32,0,0,-3,0,.84]],pr=i=>1-j(.008,.056,Math.abs(i)),Bx=[[0,8,0,4.6],[.56,7.6,.4,4.8],[.74,31,3,5.1],[1.6,30.5,3.4,5.42],[1.8,22,-9,4.9],[2.42,23,-8,4.75],[2.6,5,-1.5,5],[3.12,5.5,-1,5.03],[3.29,-19,18,7.6],[4.18,-18,20,9.4],[4.45,-7,25,10.8],[4.91,6,4,6.2],[5.16,6.4,4,5.8],[5.4,39,1,5.2],[6.02,38.8,1.65,5.7],[6.17,17,16,9],[6.41,16.6,16.9,9.3],[6.54,12,22,11.3],[7.3,11,24,13.1],[At,10,19,14]];function zx(i){let[e,t,n,s,r,o,a]=Vt(sl,i),[l,,c]=Vt(sl,i+.001),[h,,d]=Vt(sl,i-.001),u=Math.atan2(c-d,h-l)/ht,p=j(0,.065,i)*(1-j(2.111,Jt,i)),g=u*p,x=je(a),m=mr*(i-Jt)+.105,f=Math.sin(m*Ge-1.3)*1.55*x*j(.018,.1,i)*(1-j(2.11,Jt,i)),v=j(1.89,2.14,i);return{x:e,y:t+f+4.25*(1-j(0,.055,i)+j(2.084,Jt,i)),z:n,tilt:s,pitch:r,bank:o,yaw:g,turn:$e(10,0,j(0,.06,i)),pulse:m,spread:x,flare:v,fan:.17*x+.8*v,flick:1.55*x+3.4*v,release:j(0,.012,i)*(1-j(2.178,Jt,i)),tuck:j(.036,.091,i)*(1-j(2.049,2.145,i)),lift:j(.019,.046,i)*(1-j(2.144,2.171,i)),blink:Math.max(pr(i-.22),j(.13,.185,i)*(1-j(.342,.383,i))),action:i<.162?"launch":i<.368?"dive":i<.56?"rise":i<2?"flight":"landing"}}function An(i){let e=Vn(i),t=e-At,n=t-Jt;if(t>0&&n<0)return{...zx(t),clock:e,t,grounded:!1};let s=j(-.15,-.015,t)*(1-j(-.03,0,t)),r=j(-.1,0,t),o=n>=0,[a,l,c]=Vt(Bx,e),h=-1.42*s,d=.29*r,u=.17*d,p=0,g=1.55*d,x=mr*(t-Jt)+.105;if(o){let y=j(.04,fn-At-Jt,n),{sin:_,exp:T}=Math,M=_(32*n)*T(-11*n);a=8*y+14*j(.23,.36,n)*(1-j(.83,1.22,n)),l=-3*(1-y)+M*7,c=4.6*y+M*6.8,h=-1.12*M,d=.84*(1-j(.005,.162,n)),p=1-j(0,.211,n),u=(.84*.17+.8)*(1-j(.041,.38,n)),g=(1.55*.84+3.4)*(1-j(0,.42,n))+7*_(29*n)*T(-6*n)}let m=Math.sin(e/fn*Ge*19)*(o?j(.24,.54,n):1-j(6.88,At,e)),f=Math.sin(e/fn*Ge*6);c+=.21*m,l+=.31*m,g+=1.43*f*(o?j(.2,.95,n):1-j(6.2,At,e));let v=Math.max(pr(e-1.74),pr(e-3.27),pr(e-5.22),pr(e-9.97));return{clock:e,t,grounded:!0,x:-32*Math.sin(c*ht),y:32*Math.cos(c*ht)+4.25+h+.194*m,z:0,tilt:c,pitch:l,bank:0,yaw:0,turn:a,pulse:x,spread:d,fan:u,flick:g,release:0,tuck:0,lift:0,blink:v,flare:p,action:o&&n<.62?"landing":!o&&t>-.71?"ready":"watch"}}var kx=[[0,98,2],[.107,106.3,7.5],[.2,109,14],[.33,106.6,24],[.53,97.5,38.7],[.72,84,48.7],[.9,68,54.5],[1,58,55.1]];function ba(i,e,t,n,s){let r=t*2-1,o=r*(.82+.18*Math.sin(Math.PI*n)),a,l,c;if(i===-2){let[d,u]=Vt(kx,e),p=49+(1-e)*9,g=-6.5+14*e,x=Math.atan2(u-g,d-p),m=o*(5.6+1.45*e)+1.56*Math.sin(Math.PI*n);a=$e(p,d,n)-m*Math.sin(x),l=$e(g,u,n)+m*Math.cos(x),c=.9*e}else if(i===-1)a=60-57*e+(n-.6)*(4.8-5*e)-o*4.56,l=$e(1.7+6.46*e,56-7*e*e-4.4*e,n),c=1.2+e*.65;else if(i===6){a=(1-t)*90;let d=-7.2+13*j(59,97,a);l=$e(d,39-5*(1-j(0,33,a))-9.8*j(67,96,a),n),c=.165}else if(i===5){a=(1-t)*67;let d=n*Math.PI;l=-8-3.8*Math.sin(d)+3.5*j(55,67,a),c=1.4+4.4*Math.cos(d)}else if(i>=7){let d=i-7;a=61-(61-2*e)*e-o*4.6+n*(6.2-3*e),l=$e(13.7-5.35*d,34.8-7.19*d,n)+2.35*(s-.5),c=-1.25-d*.415+.9*r*r}else a=$e(59,68,n)-e*(60-2*e+5*n)-o*(5.34+.15*i),l=$e(17.5-6.63*i,36.9-8.08*i,n)+1.55*(s-.5),c=2.57+i*.36;a=je(a,0,115.96);let h=4.55*Math.sin(Math.PI*je((l+10)/67))-.059*l;return c+=h-.48*r*r+.23*n+.45*(s-.5),[a,l,c,r*.185,i===5?n*Math.PI:0]}function Vx(i,e,t=1,n=0){let s=(e+(i===1?.002:-.002))*Ge,r=j(-.06,.94,-Math.sin(s-.17)),o=j(.42,.98,t),a=r*(1-.65*n)*o,l=(56+7*n)*Math.cos(s)+7+5*n,c=t===1?l:$e(-90,$e(-4,l,o),j(0,.83,t)),h=(12*Math.sin(s)-31*r+6*Math.cos(s))*o,d=(13*Math.sin(s+.46)-24*r)*o,u=Q(.319,-.94775,0).normalize(),p=Q(-u.y,u.x,0),g=Q(0,0,i),x=[];x.angle=(c+90)*ht;let m=Q(4.7,.68,-2*i);for(let f=0;f<=116;f++){let v=j(0,33,f),y=j(22,65,f),_=j(45,102,f),T=ht*(c+h*y+d*_),M=ht*(j(11,38,f)*(7.5-10*v+6*y+a*(16+15*y)+19*(1-t))),A=ht*((4.5+13*n+4*Math.sin(s+.37))*(.5+.5*v)-(29*r+7)*_),C=g.clone().multiplyScalar(Math.cos(T)).addScaledVector(p,Math.sin(T)),S=p.clone().multiplyScalar(Math.cos(T)).addScaledVector(g,-Math.sin(T)),b=u.clone().multiplyScalar(Math.cos(M)).addScaledVector(C,-Math.sin(M));C.multiplyScalar(Math.cos(M)).addScaledVector(u,Math.sin(M)),f&&m.addScaledVector(C,1-.117*a*v);let I=b.clone().multiplyScalar(Math.cos(A)).addScaledVector(S,-Math.sin(A)),U=S.multiplyScalar(Math.cos(A)).addScaledVector(b,Math.sin(A));x.push({p:m.clone(),normal:U,chord:I,span:C,fan:1-a*(.076+.263*y)})}return x}function rl(i,e,t){let{position:n,normal:s}=i.geometry.attributes;if(e.length!==n.count)throw Error("Missing feather coordinates");let r=n.array.slice(),o=s.array.slice();i.frustumCulled=!1,n.setUsage(rn),s.setUsage(rn);let a=0,l=-1,c=0,{uv:h}=i.geometry.attributes;for(let T=0;T<e.length;T++)h.getX(T)===.5&&Math.abs(h.getY(T)-.9)<1e-5&&e[T][0]>c&&(l=T,c=e[T][0]);if(l<0)throw Error("Missing primary marker");let d=Q(),u=Q(),p=Q(),g=Q(),x=Q(.94775,.319,0).normalize(),m=Q(4.7,.68,-2*t),f=(T,M,A)=>{let C=T.dot(x),S=t*T.z;return T.z=t*(M*S-A*C),T.addScaledVector(x,(M-1)*C+A*S)};return{wave:(T=0,M=0,A=0)=>{let C=je(M);if(!(!C&&!a)){if(!C)n.array.set(r),s.array.set(o);else{let S=Vx(t,T,C,A),b=Math.sin(C*Math.PI),I=Math.cos(S.angle),U=Math.sin(S.angle);for(let V=0;V<n.count;V++){let[D,B,W,Z,O]=e[V],ee=S[Math.floor(D)],$=S[Math.ceil(D)],oe=D%1;p.lerpVectors(ee.chord,$.chord,oe),u.lerpVectors(ee.normal,$.normal,oe),d.lerpVectors(ee.p,$.p,oe).addScaledVector(p,B*ee.fan).addScaledVector(u,W),O?u.multiplyScalar(Math.cos(O)).addScaledVector(p,-Math.sin(O)).normalize():u.addScaledVector(p,.00153*B+Z*.34).addScaledVector(ee.span,-Z*.7).normalize(),g.fromArray(r,3*V),C<1&&f(g.sub(m),I,U).add(m),d.lerp(g,1-C),d.z+=t*b*(5.7+.084*D),d.x+=b*.052*D,g.fromArray(o,3*V),C<1&&f(g,I,U),u.lerp(g,1-C).normalize(),n.setXYZ(V,d.x,d.y,d.z),s.setXYZ(V,u.x,u.y,u.z)}}a=C,n.needsUpdate=s.needsUpdate=!0}},tip:()=>Q().fromBufferAttribute(n,l).applyMatrix4(i.matrixWorld),marker:l,span:()=>Float32Array.from(e,T=>T[0])}}function Uu(i){for(let e=0;e<i.pos.length;e+=3){let t=i.pos[e],n=i.pos[e+1],s=Math.abs(i.pos[e+2]),r=e*4/3,o=i.ink[r],a=i.ink[r+1],l=Q(...i.col.slice(e,e+3)),c=Math.hypot((t+15.25)*.91,n-77.27),h=j(8,14,s)*(1-j(4.05,6.18,c+Math.sin(a*57)*.36));if(o===5){let d=(t+8)*(.96+.018*(n-84))-.22*(n-80)-.074*s,u=.32*Math.sin(n*.62+s*.14)+.21*Math.sin(t*.77+s*.6),p=.5+.5*Math.cos(Ge*(d+u)/3.2+(a-.5)*1.55);i.ink[r+2]=1.01+j(.17,1,p)*j(77,81,n),l.multiplyScalar(.48+.83*p)}if(t<-14&&n>70&&n<82){let d=74.73-.11*(t+21),u=Math.abs(n-d),p=j(11,21,-t)*(1-j(1.33,2.62,u+.21*Math.sin(a*88)));l.lerp(fr(1314586),p*.98);let g=(1-j(1.74,2.88,Math.abs(n-77.6)))*j(21,26,-t)*(1-j(10,15,s));l.lerp(Qe(2758670,11426320,a),g*.91);let x=(1-j(.54,1.39,Math.abs(n-77.1)))*(1-j(.55,2.45,Math.abs(t+21.5)))*j(8,12,s);l.lerp(Qe(5326389,13744789,a),x*.83)}l.multiplyScalar(1-.36*h),i.col[e]=l.x,i.col[e+1]=l.y,i.col[e+2]=l.z}}function Nu(i,e,t){let n=(r,o)=>{let a=(.036+r*1.097)*t,l=74.83-1.31*r+.09*Math.sin(r*6.7),c=(.92*(.32+.68*(1-r))+.44*Math.sin(Math.PI*r))*(.037+.963*j(.222,.429,r)),h=l+c*o,d=1.01+1.044*Math.sin(Math.PI*r)-1.25*o*o*j(.18,.38,r)+.083*Math.cos(r*19)*o,{p:u,n:p}=e(a,h,d),g=1-j(.02,.43,r);return u.y=h,u.x-=3.14*g,u.z*=1-.682*g,{p:u,n:p}};i.grid(42,10,(r,o)=>{let a=o*2-1,{p:l,n:c}=n(r,a),h=j(.63,.82,o)*(1-j(.82,.96,o)),d=1-j(.005,.095,Math.abs(a+.16-.08*Math.cos(6*r))),u=Qe(1248786,6641479,h*.63);u.lerp(fr(11293739),d*j(.29,.76,r)),u.lerp(Qe(1447968,3749959,o),1-j(.02,.4,r)),c.y+=a*.4,i.put(l,c.normalize(),u,r,o,6,.34,.04,.79)},t<0);let s=[];for(let r=0;r<=13;r++){let o=r/13,{p:a}=n(o,-.17);s.push([...a.toArray(),.016+.124*j(.22,.69,o)*(1-j(.9,1,o))])}i.tube(s,9586218,8,29,6,.47)}function Fu(i,e,t){let n=bt(t>0?998014:501632);for(let s=0;s<410;s++){let r=n(0,Ge),o=n(.018,.061),a=n(1.18,1.72),l=n(1.016,1.45),c=Math.sin(r),h=c<-.22,d=n(-.113,.113)+.26*c,u=Qe(396822,h?10899240:346211,n(0,.79)),p=n();i.grid(1,2,(g,x)=>{let m=$e(a,l,x),f=r+x*d+(g-.5)*(1-x*.97)*o,v=.69+.49*p+.13*Math.sin(r*9)-3.7*(m-1.12)**2-1.16*(1-x)**2,{p:y,n:_}=e(f,m,v);i.put(y,_,Ut(u,.42+x*.81),g,x,2,p,.04,.88)})}}var Ou=.808,Sa=Math.cos(Ou),wa=Math.sin(Ou),gr=7.2;function Bu(i,e=0,t=0){return Q(-i*wa+e*Sa,t-gr,i*Sa+e*wa)}function ol(i,e,t=0){let n=gr+t;return Bu(i,n*Math.sin(e),n*Math.cos(e))}function on(i,e){let t=Math.max(0,Math.abs(i)-12.5),n=j(0,33,t),s=i<0?-t:t,r=gr+t*(s<0?.047:.033),o=Math.exp(-Math.pow((i-68)/10.5,2))+1.3*Math.exp(-Math.pow((i+85)/15,2)),a=.072*Math.sin(i*.048)+.12*Math.sin(i*.021),l=e+a,c=.36*Math.sin(l*5+i*.12)+.24*Math.sin(l*9-i*.044)+.158*Math.sin(l*23+i*.085)+.14*Math.sin(l*38-i*.14)+.15*Math.sin(i*.55+e*7),h=r-10.2*j(138,254,i)+(.47*Math.sin(e*2+i*.08)+1.5*o+c)*n,d=n*(.037*s+3.6*Math.sin(s*.045)+1.52*Math.sin(s*.096)),u=Hx(i);return Bu(i,d+h*Math.sin(e),u+h*Math.cos(e))}function Hx(i){let e=Math.max(0,Math.abs(i)-12.5),t=j(0,33,e),n=i<0?-e:e,s=i<0?15.4*j(0,22,e)+228*j(148,534,e):27.4*j(8,92,e);return t*(-.103*e+5.2*Math.sin(n*.038)+.6*Math.sin(i*.15))-s}function zu(i,e){let t=i.x*Sa+i.z*wa,n=i.y+gr,s=Math.atan2(t,n),r=s*(1-.25*e),o=Math.hypot(t,n)+e*(2.3+3.1*Math.min(1,s*s)),a=o*Math.sin(r)-t;return i.x+=a*Sa,i.z+=a*wa,i.y=o*Math.cos(r)-gr+5*e*Math.abs(s),i}var al=(i,e)=>[...i.toArray(),e];function Gx(i){let e=i*8.25,t=[];for(let n=-1;n<=2;n++){let s=n===2,r=s?-.2:-.286,o=s?1.23:n===0?-1.68:-1.39,a=h=>e+(s?.35*i:n*(.64+1.02*h)),l=Array.from({length:12},(h,d)=>{let u=d/11,p=$e(r,o,u),g=(s?.675:.559)+Math.sin(4.6*Math.PI*u)*.063-.139*u;return al(ol(a(u),p,g-.023),g)}),c=Array.from({length:6},(h,d)=>{let u=d/5,p=o+(s?.32:-.355)*u,g=$e(s?.445:.36,.025,u);return al(ol(a(1)+.064*i*u,p,g+.102*Math.sin(Math.PI*u)),g)});t.push({pad:l,claw:c})}return t}function ku(i){for(let e of[-1,1]){let t=ol(e*8.25,-.22,.842),n=t.x;i.tube([[4.5,10.4,e*7.8,1.5],[3.3+n*.38,6.25,e*7.4,1.29],[2.73+n*.65,4.55,e*6.8,1.38],[1.53+n*.88,1.74,e*5.7,1.07],al(t,.89)],13912596,13,22,7);for(let{pad:s,claw:r}of Gx(e))i.tube(s,15817751,10,33,7),i.tube(r,4860704,9,15,6)}}var Wx=il([[-7,18.8,19.1,.14],[-4,12,24.7,6.9],[0,4.2,27.4,11.6],[5,-5.4,30.1,16.1],[12,-11.5,32.3,19],[23,-16.1,33.1,21.5],[34,-18.9,31,21.7],[44,-18.7,27.5,20.6],[53,-16.6,23.4,18.6],[59,-16.8,19,17.3],[65,-17.8,15.6,16.5],[71,-13,9.1,9.8],[73,-6.3,-5.8,.35]]),Gu=il([[55.5,-4.4,-4,.21],[57,-12,5,9.4],[60,-18.3,10.8,13.4],[64,-21.1,13.4,16.6],[68,-22.3,14.5,18.2],[72,-25.2,14.2,18.6],[75,-28.8,13.5,18.45],[78,-27.9,12.5,17.7],[81,-25.5,10.8,16.4],[84,-22.1,8.6,14.4],[87,-16.9,4.5,10.6],[88.8,-11.3,-.9,5.8],[89.6,-6.2,-5.8,.25]]),Xx=1202026;function cl(i,e){let{x:t,y:n}=i,s=Math.abs(i.z);if(!e){let c=t-(.6-.29*(n-40)),h=n-59-.81*s;if(c>0){let u=Math.abs(s)/18;return[Qe(834763,1067616,j(.26,1,u)),.82]}if(h>0&&t<-10)return[16444896,0];let d=je((27-n)*.021+.27*j(8,19,s));return[Qe(Qe(12015372,14641430,je((n-13)*.026)),16766342,d),.03]}let r=Math.hypot((t+15.25)*.69,n-77.27),o=75.82-.29*(t+15);if(r<3.58&&s>10)return[Qe(725783,2697003,(r-2)/2),.08];let l=n-o;if(t<-15&&l>-1.7&&l<1.85&&s>4.3&&s<16)return[t<-23?4334114:s<12.5?13330986:16768712,.04];if(l>1.5||t>6&&s<10){let c=je((n-66)*.04);return[Qe(211014,Xx,c),.76]}if(l>=-4.28&&t>-16.5&&t<-1.97&&s>11){let c=je((l+3.6)/5);return[Qe(16356377,13258519,c),.06]}return l>=-5.48&&l<1.45&&t>-4.2&&t<13.9&&s>4.75?[16774369,.03]:t<-10.7&&n<71.75-s*.69&&s<10.8&&n>60.3?[16774879,0]:t<-21&&s<9.4&&n<73?[16774875,.03]:n<62.4&&t<-3?[12806949,.05]:[Qe(35759,481130,je((t+15)/20)),.86]}function Vu(i,e,t,n,s){let r=e.top-e.bottom;i.grid(72,60,(l,c)=>{let{p:h,n:d}=e(l*Ge,e.bottom+r*c),[u,p]=cl(h,t);i.put(h,d,Ut(u,.82),l,c,0,t?.6:.3,p,.85)});let o=(t?3650:3920)*s;for(let l=0;l<o;l++){let c=n(e.bottom+.4,e.top-.2),h=n(0,Ge),d=e(h,c),u=h<=Math.PI?1:-1,{p}=d,g=e(Math.PI*.5,c).p.z;if(g<1||n()>(g+2)/16){l--;continue}let[x,m]=cl(p,t),f=Math.hypot((p.x+15.25)*.82,p.y-77.27);if(t&&f<3.58&&Math.abs(p.z)>11)continue;let v=t&&p.y>78.12-.25*(p.x+18)&&m>.6,y=u*h,_=Math.sin(y),T=t?je(.4+.45*_+(c-78)*.012,.17,.95):je(_*.39+.13+(c-32)*.005,0,.7),M=(t?n(2.6,5.1):n(4.2,8.3))*(.78+.4*s),A=je(T+n(-.19,.19),-.25,1)*u,C=-Math.sqrt(1-A*A),S=Math.max(g,4),b=M*C*je(Math.hypot(d.n.x,d.n.z),.16,1),I=M*A/(S*1.09),U=(t?n(.53,1.04):n(.61,1.17))*(1.15-.15*s),V=n(),D=n(.878,1.087),B=Ut(x,D),W=n(.26,1.05)*(t?.77:1),Z=v?5:1,O=$=>{let oe=$-.49,Ae=e(h+oe*I,je(c+oe*b,e.bottom+.05,e.top-.06),($-.2)*W+.12+Math.sin($*3)*.06),Ue=Q(Math.sin(h+oe*I)*A,C,Math.cos(h+oe*I)*A);t&&c>80&&(Ue.x+=j(80,89,c));let We=Ae.n.clone().cross(Ue).normalize();return{...Ae,across:We}},ee;i.grid(2,3,($,oe,Ae)=>{Ae===0&&(ee=O(oe));let Ue=($*2-1)*$e(.74,1,Math.sin(oe*2.3)),We=ee.p.clone().addScaledVector(ee.across,U*Ue);We.addScaledVector(ee.n,-.105*Ue*Ue);let qe=ee.n.clone().addScaledVector(ee.across,.14*Ue+.06*(V-.5)).normalize(),q=$e(.69,1,j(.08,.82,oe));i.put(We,qe,B,$,oe,Z,V,m,q)},!0)}let a=(t?8550:18300)*s;for(let l=0;l<a;l++){let c=n(e.bottom+.3,e.top-.16),h=n(0,Ge),{p:d,n:u}=e(h,c,n(.36,1.37)),[p,g]=cl(d,t),x=Math.hypot((d.x+15.25)*.82,d.y-77.27);if(t&&x<4.9&&Math.abs(d.z)>10)continue;let m=Q((t?1.65:.31)+n(-.24,.25),t?-.52:-1.38,n(-.34,.34));m.addScaledVector(u,-u.dot(m)+n(.023,.18)).normalize();let f=m.clone().cross(u).normalize(),v=d.clone().addScaledVector(m,n(1.4,t?3.48:6)),y=n(.021,.079),_=n(),T=Ut(p,n(.66,1.43)),M=i.pos.length/3;i.put(d.clone().addScaledVector(f,-y),u,T,0,0,2,_,g,.87),i.put(d.clone().addScaledVector(f,y),u,T,1,0,2,_,g,.87),i.put(v,u,T,.5,1,2,_,g,1),i.idx.push(M,M+1,M+2)}}function Ta(i,e=!1){let s=Q(-15.25,77.27,i*16.55),r=Q(-.384,.135,i*.903).normalize(),o=Q(0,1,0).cross(r).normalize().multiplyScalar(i),a=r.clone().cross(o).normalize().multiplyScalar(i);return(c,h,d)=>{let u=Math.cos(c),p=s.clone().addScaledVector(o,u*h*(e?3.29:3.44)).addScaledVector(a,h*(Math.sin(c)*(e?2.84:2.63)*(1-(e?.134:.27)*u*u)-.11*u)).addScaledVector(r,d),g=r.clone().addScaledVector(o,u*.8*h).addScaledVector(a,Math.sin(c)*h*.74).normalize();return{p,n:g}}}function qx(i,e){let n=s=>74.55-1*s+.26*Math.sin(s*3.7);for(let s of[!1,!0])i.surface(32,44,(r,o)=>{let a=r*Ge,l=Vt([[0,6.1],[.15,4.27],[.36,3.05],[.7,1.8],[.95,.48],[1,.045]],o)[0],c=-26.8+5.5-42.95*o,h=Math.sin(a),d=(s?2.87:4.42)*Math.pow(1-o*.998,.72),u=n(o)+(s?-1:1)*(.19*(1-o)+d*(h<0?.1:1)*h),p=l*Math.cos(a)*(1-.34*Math.max(0,h));return Q(c,u,p)},(r,o,a,l)=>{let c=r*Ge,h=Math.sin(c),d=Qe(s?1513251:2434610,5264481,je(h*.7+.15*o));return[h<.01&&h>-.65?Qe(11759705,1974318,j(.09,.43,o)):h<0?3611421:d,r,o,6,s?.2:.77,.03,1]},s);i.tube([[-22,74.75,0,2.75],[-29,74.43,0,2.16],[-45,74.04,0,1.3],[-62,73.46,0,.05]],2102813,12,14,6);for(let s of[-1,1]){e||i.sphere(Q(-30.42,76.49,s*3.45),Q(1.67,.56,.45),1051662,6);let r=Ta(s,e);if(i.grid(64,14,(o,a)=>{let l=o*Ge,c=Math.max(.001,a),{p:h,n:d}=r(l,c,2.12-1.35*c*c);i.put(h,d,1379592,o,a,8,s<0?.12:.52,0,1)},s>0),i.grid(64,12,(o,a)=>{let l=o*Ge,h=.8+(.14*Math.sin(l*2)+.034*Math.sin(l*29))+.28*Math.sin(a*8)-(e?2.63:2.2)*a*a,{p:d,n:u}=r(l,.963+a*(e?.476:.67),h+.11),p=Math.sin(l)>0?5258291:6638640,g=a<.25?Qe(2365976,p,Math.sin(a*9)):1385001;i.put(d,u,g,o,a,6,.64,0,1)},s>0),e){Nu(i,Gu,s),Fu(i,r,s);continue}i.tube([[-24.5,73.4,s*7.2,.33],[-22.5,73.38,s*10,.48],[-19,73.8,s*13.5,.14]],9786165,7,13,6)}}function Yx(i,e){for(let t=0;t<12;t++){let n=(t-5.5)/5.5,s=Math.abs(n),r=Qe(163516,1058401,s*.85),o=e(),a=Ut(r,e(.91,1.13));i.grid(4,11,(l,c)=>{let h=l*2-1,d=n*(6.5+5*c)+h*(2.37+Math.sin(c*3)*.68),u=25.4+10*c+Math.sin(Math.PI*c)*1.8-s*2.7-.5*h*h,p=14-(43.5-3*s)*c,g=Q(u,p,d),x=Q(1,.27,n*.25+h*.32).normalize();i.put(g,x,a,l,c,3,o,.91,$e(.62,.98,c))})}}function zi(i,e,t){let[n,s,r,o,a]=Vt([[-.18,2.5,5,60.5,14,3.1],[0,4.5,9.6,52.6,20.4,3.7],[.18,7.35,13.82,42.6,24.11,3.91],[.44,12.45,13.23,25,24.05,4.46],[.67,19.6,11.45,10.2,21.56,4.05],[.9,27.5,7.4,-4.7,15.35,3.72],[1.1,33.88,3.9,-16.9,10,1.7]],e),l=i*2-1;return Q(n+s*l,r-(4.5+1.6*l)*l*l*(1-e),t*(o-a*l*l-.68*l))}function Hu(i,e,t,n){let s=[];n&&i.grid(40,14,(o,a)=>{let l=zi(.145+o*.675,.043+a*.41,e);l.z-=e*1.8,i.put(l,Q(0,0,e),1197655,o,a,10,.5,.25,.89),s.push(ba(6,0,o,a,.5))},e>0),i.grid(24,8,(o,a)=>{let l=zi(.216+o*.55,.095+a*.15,e);l.z-=e*1.95,i.put(l,Q(0,0,e),a<.78?1525339:6571833,o,a,10,.4,a<.78?.57:.05,.92),s.push(ba(5,0,o,a,.5))},e<0);let r=(o,a,l,c,h,d,u,p,g,x)=>{let m=t(),f=Ut(x,t(.88,1.09)),v=g===3?4:2,y=g===3?10:4;i.grid(v,y,(_,T)=>{let M=$e(h,d,T),A=2*_-1,C=A*u*(.63+.37*Math.sin(Math.PI*T*.65)),b=$e(l,c,T)+.016*Math.sin(Math.PI*T)+C,I=zi(b,M,e),U=zi(b+.002,M,e).sub(zi(b-.002,M,e)),D=zi(b,M+.002,e).sub(zi(b,M-.002,e)).cross(U).normalize().multiplyScalar(e);I.addScaledVector(D,p-.18*A*A+T*.63-.39),D.x+=A*.22,D.y+=.1*(m-.5),i.put(I,D.normalize(),f,_,T,g+(o>=7?20:10),m,.83,$e(.6,1,j(.06,.82,T))),s.push(ba(o,a,_,T,m))},e>0)};for(let o=0;o<11;o++){let a=o/10;r(-2,a,.2+.6*a,.22+.5*a,.2+.11*a,.97-.18*a+.049*Math.sin(a*Ge*.82),.151,.08+.33*a,3,Qe(2435127,1061968,a))}for(let o=0;o<11;o++){let a=o/10;r(-1,a,.135+.689*a,.071+.846*a,.17+.036*a,.722+.121*Math.sin(3.6*a+.11),.093,.78+.23*a,3,Qe(702661,1350063,a))}for(let o=0;o<5;o++){let a=10-o%3;for(let l=0;l<a;l++){let c=(l+t(.17,.79))/a,h=.525-.104*o+.067*Math.sin(c*3.6)+t(-.024,.024),d=Qe(1147540,1264220,c*.71);r(o,c,.45+(c-.5)*.86,c*.945+.015,Math.max(-.15,h-.259),h,.09+t(0,.015),1.15+.185*o+t(0,.25),o===0||o===1?4:1,d)}}for(let o=0;o<5;o++){let a=12-o%2;for(let l=0;l<a;l++){let c=(l+t(.18,.77))/a,h=.53-.086*o+.02*Math.sin(c*8);r(7+o,c,.27+.48*c,.2+.58*c,Math.max(.02,h-.215),h,.061+t(0,.017),-1.87-.22*o,1,11428924)}}return s}function Ss(i,e,t,n=Q()){let s=new Ze(e.finish().translate(-n.x,-n.y,-n.z),t);return s.position.copy(n),s.name=i,s.castShadow=s.receiveShadow=!0,s.layers.enable(1),s}function Wu(i,e=1,t=!1,n=!1){let s=new Zn;s.name="Alcedo";let r=new Ht,o=new Ht,a=new Ht,l=new Ht,c=new Ht,h=new Ht;Vu(r,Wx,!1,bt(721866),e),Vu(o,Gu,!0,bt(179096),e),n&&Uu(o),qx(o,n),ku(h),Yx(c,bt(385006));let d=Hu(a,1,bt(411302),t),u=Hu(l,-1,bt(452566),t),p={head:Ss("Head",o,i,Q(-3,63,0)),body:Ss("Breast",r,i),left:Ss("Left wing",a,i,Q(-2,49,16)),right:Ss("Right wing",l,i,Q(-2,49,-16)),tail:Ss("Tail",c,i,Q(26,9,0)),legs:Ss("Feet",h,i)},g=p.body.geometry.getAttribute("position"),x=new Float32Array(g.count);for(let v=0;v<g.count;v++){let y=g.getX(v),_=g.getY(v),T=Math.abs(g.getZ(v)),M=-6+.009*(_-41)*(_-41)+Math.max(0,41-_)*.11,A=Math.hypot(Math.max(0,M-y),Math.max(0,_-46),Math.max(0,5-_),Math.max(0,y-27)),C=.76*(1-j(.25,4.2,A))*j(11,17,T)*(1-j(14,25,y-(44-_)*.18)),S=.46*j(51,60,_)*(1-j(-6,8,y));x[v]=Math.max(C,S)}p.body.geometry.setAttribute("contact",new vt(x,1)),s.add(...Object.values(p));let m=[rl(p.left,d,1),rl(p.right,u,-1)];function f(v=0,y=0,_=0){for(let T of m)T.wave(v,y,_);i?.uniforms?.spread&&(i.uniforms.spread.value=y)}return{model:s,pose:p,fly:f,wings:m}}var qu=Q(0,32,0),Ea=Q(-3,63,0),Xu=i=>Ta(i)(0,0,2.12).p.sub(Ea);function Zx(i,e){let t=new Ht;for(let c of[1,-1]){let h=Ta(c,e);t.grid(29,19,(d,u)=>{let p=(2*d-1)*1.08,g=(2*u-1)*Math.sqrt(Math.max(1e-6,1.18-p*p)),x=Math.hypot(p,g),{p:m,n:f}=h(Math.atan2(g,p),x,2.245-1.31*x*x);t.put(m.sub(Ea),f,5662582,d,u,6,.72,.04,.86)},c<0)}let n=t.finish(),s=new Ze(n,i.material);s.layers.enable(1),s.name="Blink",i.add(s);let r=n.index.array.slice(),o=19,a=29,l=0;for(let c=0;c<a;c++)for(let h of[0,1])for(let d=0;d<o;d++){let u=((h*o+d)*a+c)*6;for(let p=0;p<6;p++)n.index.array[l++]=r[u+p]}return c=>{s.visible=c>0,n.setDrawRange(0,Math.round(c*a)*o*2*6)}}function Jx(i,e){let{position:t,normal:n}=i.geometry.attributes,s=t.array.slice(),r=n.array.slice(),o=new Float32Array(t.count),a=new Float32Array(s.length),l=Q(),c=Q(),h=Q(),d=Q(),u=new bn;for(let g=0;g<t.count;g++){let{x,y:m,z:f}=l.fromBufferAttribute(t,g),v=o[g]=j(1.87,9,m),y=g<t.count/2?-1:1,_=j(-10,11,x);a[3*g]=$e(7.2+.19*x+.54*m,x,v),a[3*g+1]=$e(-2.7+.39*m-4*_,m,v),a[3*g+2]=$e(.32*f+4.6*y,f,v)}t.setUsage(rn),n.setUsage(rn),i.frustumCulled=!1;let p=!1;return({lift:g,tuck:x,release:m})=>{if(!(x===1&&p)){p=x===1,u.copy(e.quaternion).invert();for(let f=0;f<t.count;f++){c.fromArray(s,f*3);let v=(1-o[f])*(1-g);h.copy(c),m>0&&v>0&&zu(h,m),h.sub(e.position).applyQuaternion(u),c.lerp(h,v).lerp(d.fromArray(a,f*3),x),t.setXYZ(f,c.x,c.y,c.z),d.fromArray(r,f*3),d.lerp(h.copy(d).applyQuaternion(u),v).normalize(),n.setXYZ(f,d.x,d.y,d.z)}t.needsUpdate=n.needsUpdate=!0}}}function $x(i){let{position:e,uv:t}=i.geometry.attributes;e.setUsage(rn);let n=e.array.slice(),s=0;return({fan:r,flick:o})=>{if(i.rotation.z=o*ht,s!==r){s=r;for(let a=0;a<e.count;a++){let l=t.getY(a),c=n[a*3+2],h=r*l;e.setXYZ(a,n[a*3]-.018*h*c*c,n[a*3+1]+.023*h*c*c,c*(1+1.39*h))}e.needsUpdate=!0}}}function ll(i,e,t){i.rotation.set(t.bank*ht,t.yaw*ht,t.tilt*ht,"YXZ"),i.position.set(t.x,t.y,t.z).sub(qu.clone().applyQuaternion(i.quaternion)),e.rotation.set(0,t.turn*ht,(t.pitch-t.tilt)*ht,"ZXY")}function Yu(i,e=1,t=!1,n=!1){let{model:s,pose:r,wings:o,fly:a}=Wu(i,e,t,n),l=Zx(r.head,n),c=$x(r.tail),h=Jx(r.legs,s),d=Xu(1),u=Xu(-1);return{model:s,pose:r,wings:o,step:x=>{let m=An(x);return ll(s,r.head,m),l(m.blink),c(m),h(m),a(m.pulse,m.spread,m.flare),s.updateWorldMatrix(!0,!0),m},markers:()=>{let x=f=>f.clone().applyMatrix4(r.head.matrixWorld),m=f=>f.applyMatrix4(s.matrixWorld);return{a:x(d),b:x(u),bill:x(Q(-64.25,73.41,0).sub(Ea)),center:m(qu.clone()),throat:x(Q(-19,67,0).sub(Ea)),left:o[0].tip(),right:o[1].tip(),tail:Q(9.4,-38.5,0).applyMatrix4(r.tail.matrixWorld)}}}}var Zu=`attribute vec4 ink;
uniform float wind;
uniform vec3 sun;
varying vec3 base,place,normalWS;
varying vec4 coat;
varying vec2 local;
void main(){
 vec3 p=position;
 float phase=.006*p.x+.0051*p.z+wind*2.;
 float flutter=sin(phase*.5+wind+.43*p.y*.009);
 if(ink.x>1.5){
   float sway=.66*sin(phase)+.24*cos(phase*1.5)+.10*flutter;
   if(ink.x>3.5)p.x+=.023*max(0.,p.y+192.)*sway;
   else if(ink.x>2.5)p.x+=ink.z*sway;
   else p+=vec3(sway,flutter,sin(phase+wind))*7.;
 }
 place=p;normalWS=normal;coat=ink;base=color;local=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`;var Ju=`varying vec3 base,place,normalWS;
varying vec4 coat;
varying vec2 local;
uniform vec3 sun;
uniform float dew,air;
/* noise */
void main(){
 vec3 v=normalize(cameraPosition-place),n=normalize(normalWS);
 float k=coat.x;
 if(dot(n,v)<0.)n=-n;
 float dist=length(cameraPosition-place);
 vec3 c=base;
 vec3 light=normalize(sun);
 float direct=dot(light,n);
 float r=.55+.45*n.y;
 float bounce=max(.0,-direct);
 vec3 h=normalize(light+v);
 float glint=pow(max(0.,dot(n,h)),24.);
 float warm=fBm(.002*place.xz+place.y*.00135);
 float shafts=smoothstep(.31,.69,warm+.00017*place.y);
 if(k<.5)c*=.72+.51*noise(.04*place.xz);
 else if(k<1.5)c*=.74+.52*noise(vec2(local.x*57.,local.y*6.));
 else if(k<2.5){
   float leafEdge=1.-abs(local.x*2.-1.);
   c*=.79+.25*leafEdge+.13*sin(local.y*29.5)*leafEdge;
   float serration=.019*cos(55.*local.y+49.*coat.y);
   if(leafEdge<.053+serration+.23*abs(local.y-.5))discard;
 }else if(k<3.5){
   float vein=1.-smoothstep(.0,.043,abs(local.x-.5));
   c*=.95+.24*vein+.073*sin(local.x*61.)+.08*cos(local.x*94.+coat.y*8.);
   c=mix(c,vec3(.82,.61,.28),smoothstep(.81,.966,local.y)*coat.y*.61);
 }else if(k>4.5){
   c*=.82+.39*noise(local*vec2(94.,181.));
 }
 float lit=clamp(.21+.8*direct+.32*bounce,0.,1.);
 vec3 hemi=mix(vec3(.13,.16,.094),vec3(.386,.496,.469),r);
 vec3 energy=pow(c,vec3(2.2))*(hemi+vec3(1.86,1.52,.79)*lit*shafts)*coat.w;
 energy+=vec3(1.,.86,.44)*(.042+.23*dew)*glint*shafts;
 vec3 fog=vec3(.226,.348,.266)*(.66+.41*shafts);
 energy=mix(energy,fog,air*smoothstep(2870.,10600.,dist)*.82);
 if(place.y< -195.)discard;
 gl_FragColor=vec4(pow(max(energy,vec3(0.)),vec3(1./2.2)),1.);
}
`;function xr(i,e){let t=-e-2320+96*Math.sin(i*.0041)+173*Math.sin(i*87e-5);return St+(.18+.045*Math.cos(e*.002))*t+16*Math.sin(.012*e+.007*i)+13*Math.sin(.013*i)-19}function Qx(i){i.surface(158,104,(e,t)=>{let n=-7200+14400*e,s=-1850-6750*t;return Q(n,xr(n,s),s)},(e,t,n)=>{let s=j(8,130,n.y-St);return[Qe(4601118,3756331,s),e,t,0,.05,0,.85]})}function e_(i,e,t,n,s,r){let o=xr(e,t),a=(l,c,h,d,u)=>{let p=[...Array(5)].map((g,x)=>{let m=l.clone().lerp(c,x*.25),f=x>0&&x<4?1:0;return m.x+=f*r(-h*.6,h*.6),m.z+=f*r(-h*.69,h*.69),[...m.toArray(),$e(h,d,x*.25)]});if(i.tube(p,Qe(3552799,6642233,r()),7,6,1,r()),u>0)for(let g=0;g<3;g++){let x=l.clone().lerp(c,r(.31,.89)),m=x.clone().add(Q((r()>.5?-1:1)*r(6,13)*h,r(8,19)*h,r(-9,9)*h));a(x,m,h*.51,h*.17,u-1)}};a(Q(e,o-84,t),Q(e+r(-410,410),o+s,t+r(-255,250)),n,n*.43,2)}function t_(i,e,t,n,s,r,o,a){let l=n.clone().cross(t).normalize();l.z<0&&l.negate();let c=i.pos.length/3;i.put(e.clone().sub(t),l,Ut(s,.78),.5,0,2,r,a,o),i.put(e.clone().add(n),l,s,1,.48,2,r,a,o),i.put(e.clone().add(t),l,Ut(s,1.14),.5,1,2,r,a,o),i.put(e.clone().sub(n),l,s,0,.52,2,r,a,o),i.idx.push(c,c+1,c+2,c,c+2,c+3)}function $u(i,e,t,n,s){let r=.5+.5*Math.sin(e.x*.007+e.z*.0024+e.y*.002),o=Qe(1983789,7769910,je(r*.57+s(-.25,.3)));for(let a=0;a<n;a++){let l=Math.sqrt(s()),c=s(0,Ge),h=t*s(-.83,.83),d=e.clone().add(Q(l*t*Math.cos(c),h,l*t*Math.sin(c))),u=t*.108*s(.39,1.44),p=Q(s(-.97,.97),s(-1,1),s(-.52,.52)).normalize().multiplyScalar(u),g=Q(-p.y,p.x,u*s(-.65,.65)).multiplyScalar(s(.28,.65)),x=je(h/t*.6+.52);t_(i,d,p,g,Ut(o,s(.59,1.3)),s(),.52+.48*x,1)}}function n_(i,e,t){Qx(i);for(let n=0;n<37;n++){let s=e(-7815,7900),r=e(-7350,-3980),o=e(43,221);e_(i,s,r,o,e(2300,7800),e)}for(let n=0;n<238*t;n++){let s=e(-5690,5900),r=e(-7520,-3430),o=xr(s,r)+e(32,2650);$u(i,Q(s,o,r),e(189,583),e(65,144),e)}for(let n=0;n<97*t;n++){let s=e(-3780,4e3),r=e(-4940,-2520),o=xr(s,r)+e(32,400);$u(i,Q(s,o,r),e(129,398),e(47,132),e)}}function i_(i,e,t,n,s,r,o,a,l,c,h=1){let d=Q(Math.cos(t),0,Math.sin(t)),u=Math.sin(Ge*l),p=Math.min(32,r*.062),g,x,m,f;i.grid(h?2:1,c,(v,y,_)=>{if(!_){let S=y*y+.19*u*Math.sin(y*Math.PI);x=e.clone().add(Q(n*S,r*(y+.105*u*y*y),s*S)),m=Q(n*2*y,r*(1+.21*u*y),s*2*y).normalize(),f=d.clone().addScaledVector(m,-m.dot(d)).normalize().applyAxisAngle(m,u*y)}let T=2*v-1,M=o*(1-Math.pow(y,1.7)*.987)*(.68+.54*Math.sin(2.55*y)),A=f.clone().cross(m).normalize(),C=x.clone().addScaledVector(f,M*T).addScaledVector(A,.24*M*T*T);A.addScaledVector(f,-.41*T).normalize(),i.put(C,A,Ut(a,.68+.42*y),v,y,3,l,y*y*p,.54+.46*y)})}function Aa(i,e,t,n,s,r=!1){let o=s(),a=Qe(3561528,9474110,o);for(let l=0;l<n;l++){let c=e.clone().add(Q(s(-52,54),-s(0,55),s(-49,56))),h=s(0,Ge),d=t*s(.39,1.18),u=s(2.26,7.2),p=s(.11,.65)*d,g=s()<.089;i_(i,c,h,Math.sin(h)*p,-Math.cos(h)*p,d,u,Ut(g?11966293:a,s(.61,1.23)),s(),r?14:5,r?1:0)}}function Ku(i,e,t,n,s){let r=Q(e.x+t,e.y+n,e.z-54),o=e.clone(),a=o.clone().lerp(r,.71);a.x-=t*.195;let l=s(),c=Qe(6897955,9131819,l);i.tube([[...o.toArray(),2.6],[...a.toArray(),1.63],[...r.toArray(),.9]],6447911,7,12,4,l);let h=r.clone().sub(a).normalize(),d=[[-78,1.5],[-71,7.8],[-51,9.1],[31,8.4],[43,6.4],[47,.47]];i.tube(d.map(([u,p])=>[...r.clone().addScaledVector(h,u).toArray(),p]),c,14,18,5,l)}function ju(i,e=1){let t=new Ht,n=new Ht,s=bt(263377),r=bt(701355);n_(t,s,e);for(let a=0;a<310*e;a++){let l=s(-4280,4290),c=s(-3500,-2350);Aa(t,Q(l,xr(l,c),c),s(170,640),s(9,24),s)}for(let a=0;a<90*e;a++){let l=s(-2670,2670),c=s(-2320,-1370);Aa(t,Q(l,St-52,c),s(100,501),s(6,17),s,!0),s()<.28&&Ku(t,Q(l,St-51,c),s(-73,87),s(435,647),s)}for(let a of[-1,1])for(let l=0;l<17;l++){let c=a*(a<0?r(433,978):r(349,886)),h=r(104,941);Aa(n,Q(c,St-19,h),r(165,452),17,r,!0),r()<.22&&Ku(n,Q(c,St-33,h),r(-121,102),r(322,505),r)}for(let[a,l,c]of[[-109,644,242],[136,715,258],[-162,483,227],[198,780,363]])Aa(n,Q(a,St-31,l),c,9,r,!0);function o(a,l){let c=new it({vertexShader:Zu,fragmentShader:Ju.replace("/* noise */",ni),uniforms:{...i},vertexColors:!0,side:yt}),h=new Ze(a.finish(),c);return h.name=l,h}return{shore:o(t,"Alder bank"),front:o(n,"Near reeds")}}var s_=`
 attribute vec3 variation;
 uniform sampler2D bankDepth;
 uniform vec2 planes,frame;
 uniform vec4 scales;
 uniform vec2 dotsFit,bankFit;
 uniform float wind,fStop,focal,focus,enabled,shortScale;
 varying vec3 energy;
 varying float rim;
 float blade(vec3 p){
   float phase=.006*p.x+.0051*p.z+wind*2.;
   return .66*sin(phase)+.24*cos(phase*1.5)+.10*sin(phase*.5+wind+.43*p.y*.009);
 }
 void main(){
   vec3 p=position;
   p.x+=variation.z*blade(p);
   vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
   vec2 uv=.5+clip.xy/clip.w*.5*bankFit/dotsFit;
   float d=textureLod(bankDepth,clamp(uv,0.,1.),0.).r;
   float visible=planes.x*planes.y/(planes.y-(planes.y-planes.x)*d);
   float gate=1.-smoothstep(85.,483.,clip.w-visible);
   float spot=.5*focal*focal*abs(clip.w-focus)/(24.*fStop*max(10.,clip.w)*max(1.,focus-focal));
   float radius=min(spot,.096)*enabled;
   float size=2.*radius*shortScale*ceil(frame.y*scales.z);
   float attn=1./(1.+radius*radius*1308.);
   float glint=.13+.87*pow(.5+.5*cos(wind*4.+variation.x*46.),3.);
   energy=vec3(.95,.76,.365)*glint*variation.y*gate*attn;
   rim=clamp(4./max(1.,size),.062,.9);
   gl_PointSize=max(2.,size);
   gl_Position=clip;
 }
`,r_=`
 varying vec3 energy;
 varying float rim;
 void main(){
   vec2 uv=gl_PointCoord*2.-1.;
   float r=length(uv);
   float disc=1.-smoothstep(1.-rim,1.,r);
   disc*=.73+.44*smoothstep(.55,1.,r);
   gl_FragColor=vec4(energy*disc,1.);
 }`;function Qu(i,e,t){let n=new Ft,s=bt(10232411),r=[],o=[],{position:a,ink:l,uv:c}=i.geometry.attributes;for(let A=0;A<a.count;A++)l.getX(A)!==3||c.getY(A)<.999||c.getX(A)!==0||s()>.34||(r.push(a.getX(A),a.getY(A),a.getZ(A)),o.push(s(),s()**3*.52+.04,l.getZ(A)));n.setAttribute("position",new vt(r,3)),n.setAttribute("variation",new vt(o,3));let{bankDepth:h,planes:d,frame:u,scales:p,dotsFit:g,bankFit:x,focal:m,fStop:f,focus:v,enabled:y,shortScale:_}=e,T=new it({transparent:!0,depthWrite:!1,depthTest:!1,blending:sr,vertexShader:s_,fragmentShader:r_,uniforms:{bankDepth:h,planes:d,frame:u,scales:p,dotsFit:g,bankFit:x,focal:m,fStop:f,focus:v,enabled:y,shortScale:_,wind:t}}),M=new Sn;return M.add(new Qs(n,T)),M}function ed(i,e,t){let r=new nn(1,1,240,16),o=r.attributes.position;o.setUsage(rn);let a=new Ze(r,e);a.name="Crown",a.layers.set(2),a.frustumCulled=!1;let l=[],{sin:c,cos:h}=Math,d=i.x*.43,u=i.speed;for(let g=0;g<240;g++){let x=Ge*g/240,m=x+.12*c(3*x+d)+.067*c(5*x-.7*d),f=(.5+.5*c(11*x+.45*c(5*x)+.36*d))**4,v=.64+.36*h(3*x-1.9+d)+.23*c(7*x+.38),y=275+238*v+f*(197+127*c(3*x+3))+67*c(15*x+.67*d),_=12.2+2.5*c(4*x+d)+1.1*h(7*x+.5*d),T=165+53*h(6*x-.4*d)+83*v;l.push({a:x,ca:h(m),sa:c(m),finger:f,vy:y*u,radius:_,rush:T})}l.push(l[0]);function p(g){let x=g-i.t-.009;if(a.visible=x>0&&x<.25,!a.visible)return;let m=j(0,.019,x),f=-1/0;for(let[y,_]of l.entries()){let{a:T,ca:M,sa:A,finger:C,radius:S,rush:b}=_,I=x*(_.vy-t*.5*x);f=Math.max(I,f);let U=S+x*(157+u*78),V=m*(.74+.25*h(19*T+32*x)+.09*c(7*T)+.41*C)*j(-1,6,I),D=m*(4.8+3*c(4*T-31*x)+x*b*.31)*j(-1,4,I),B=c(4*T+d+23*x)*2.7*m,W=U+(b+u*41)*x*.85-D+3.1*m;for(let Z=0;Z<=16;Z++){let O=Math.min(1,Z/10),ee=(Z-10)*.27*Math.PI,$=I<-2?-2:I,oe=(c(23*T+O*3+61*x)+c(41*T+6*O-22*x)*.47)*m,Ae=(Z<10?U+(W-U)*O*O-Math.sin(Math.PI*O)*D:W+V*(1-Math.cos(ee)))+.81*oe,Ue=Z<10?-2+($+2)*O:$+V*Math.sin(ee),We=O*O*B+.39*oe;o.setXYZ(Z*241+y,i.x+Ae*M-We*A-31*x*O,St+Ue,i.z+Ae*A+We*M)}}if(a.visible=f>-.3,!a.visible)return;r.computeVertexNormals();let v=r.attributes.normal;for(let y=0;y<=16;y++){let _=y*241,T=_+240,M=Q().fromBufferAttribute(v,_).add(Q().fromBufferAttribute(v,T)).normalize();for(let A of[_,T])v.setXYZ(A,M.x,M.y,M.z)}o.needsUpdate=v.needsUpdate=!0}return{wall:a,update:p}}function td(i,e=22117){let t=bt(e),n=[],s=(r,o,a,l)=>{n.push({position:r,velocity:o,time:a,size:l,life:i(r.y,o.y),mist:!0})};for(let r=0;r<25;r++){let o=t(.354,.459),a=t(0,Ge),l=t(12,33),c=An(At+o),h=Q(c.x+l*Math.cos(a),Math.max(St+.1,c.y-t(4,25)),c.z+l*Math.sin(a)),d=Q(t(-642,115)+222*Math.cos(a),t(173,906),t(-895,84)+212*Math.sin(a));for(let u=0;u<14;u++){let p=u/13,g=.53+.62*p,x=h.clone().addScaledVector(d,.004*p),m=d.clone().multiplyScalar(g).add(Q(t(-25,25),t(-30,30),t(-19,19)));s(x,m,o+p*.002,.14+.65*t()**2)}}for(let[r,o,a]of[[.175,-312,93],[.322,-506,36]])for(let l=0;l<15;l++){let c=t(0,Ge),h=t(236,734),d=t(379,1094),u=t(.009,.037)+r;for(let p=0;p<19;p++){let g=p/18,x=t(.9,1.06),m=Q(o+Math.cos(c)*16,St+t(.5,3.9),a+Math.sin(c)*16),f=Q(x*h*Math.cos(c),d*(.52+g*.55),x*h*Math.sin(c));s(m,f,u+g*.004,.13+.63*t()**3)}}return n}var nd=`
 varying vec3 n,p;
 uniform sampler2D behind;
 uniform vec3 sun;
 uniform vec2 pixels,behindFit;

 void main(){
   vec3 v=normalize(cameraPosition-p);
   vec3 normal=normalize(n);
   if(dot(v,normal)<0.)normal=-normal;
   #ifndef USE_INSTANCING
    // Corrugations are in object scale. Fade the finest as a pixel grows.
    vec3 a=p*.84;
    vec3 dd=sin(a.yzx+1.41*sin(a.zxy*1.81))*cos(a.zxy*.81+a.xyz);
    float pixel=max(length(dFdx(p)),length(dFdy(p)));
    normal=normalize(normal+dd*mix(.17,.045,smoothstep(.39,1.56,pixel)));
   #endif
   float facing=clamp(abs(dot(v,normal)),0.,1.);
   float edge=1.-facing;
   vec3 r=reflect(-v,normal);
   vec2 uv=gl_FragCoord.xy/pixels;
   vec2 unit=min(pixels.x,pixels.y)/pixels;
   vec2 axis=(mat3(viewMatrix)*normal).xy;
   vec2 delta=axis*.018*unit;
   // Below the plane the mirror pass runs before the current bank exists.
   // Use a water tint there. Never refract a previous frame.
   vec3 water=vec3(.114,.205,.225);
   if(cameraPosition.y>=-195.){
     vec3 below=textureLod(behind,.5+(uv-.5+delta)*behindFit,1.).rgb;
     vec3 above=textureLod(behind,.5+(uv-.5-delta*1.2)*behindFit,.6).rgb;
     water=mix(below*vec3(.69,.90,1.08),above,.28);
   }
   vec3 sky=mix(vec3(.032,.086,.088),vec3(.91,.974,1.06),smoothstep(-.1,.39,r.y));
   float sunDir=max(0.,dot(r,sun));
   float dazzle=pow(sunDir,38.)+.39*pow(sunDir,8.);
   float fresnel=.026+.974*pow(edge,4.);
   float streak=smoothstep(.745,.957,r.y+.091*sin(6.*r.x));
   float glint=clamp(streak*.75+dazzle*1.81,0.,1.);
   // A bright reflected sky can dominate even with a small reflected fraction.
   float light=pow(fresnel,.6);
   vec3 highlight=vec3(.952,1.,1.067);
   #ifdef USE_INSTANCING
     float caustic=(1.-smoothstep(.39,.61,axis.y))*smoothstep(.03,.79,axis.x-.8*axis.y);
     vec3 color=mix(water*.76,sky,.28+.56*light);
     color+=highlight*(.92*glint+.51*caustic+.48*light);
     float alpha=clamp(.26+.66*light+.83*glint+.21*caustic,0.,.988);
   #else
     vec3 color=mix(water,sky,.15+.74*light);
     color+=highlight*(.98*glint+.52*light);
     float alpha=clamp(.17+.57*light+.84*glint,0.,.982);
   #endif
   gl_FragColor=vec4(color,alpha);
 }`;function Cn(i){if(i?.length!==3||!Number.isFinite(i[0])||!Number.isFinite(i[1])||!Number.isFinite(i[2]))throw RangeError("Expected three finite coordinates");return[i[0],i[1],i[2]]}var hl=[0,0,0];function id(i,e,{step:t=.001,side:n="both",inherit:s=1,kick:r=hl}={}){if(typeof i!="function"||![e,t,s].every(Number.isFinite)||!(t>0)||!["both","past","future"].includes(n))throw RangeError("Invalid release settings");let o=n==="future"?e:e-t,a=n==="past"?e:e+t;if(!(a>o)||!Number.isFinite(a-o)||o===e&&n!=="future"||a===e&&n!=="past")throw RangeError("Rebase the sample times");let l=Cn(r),c=Cn(i(o)),h=o===e?c:Cn(i(e)),d=a===e?h:Cn(i(a)),u=Cn(c.map((p,g)=>(d[g]-p)/(a-o)*s+l[g]));return{time:e,position:h,velocity:u}}function sd(i,e,{gravity:t=hl,drag:n=0,wind:s=hl}={}){let r=e-i?.time;if(![i?.time,e,r,n,r*n].every(Number.isFinite)||n<0)throw RangeError("Invalid flight settings");let o=Cn(i.position),a=Cn(i.velocity),l=Cn(t),c=Cn(s);if(r<0)return null;if(r===0)return{position:o,velocity:a};let h=r*n,d=-Math.expm1(-h),u=h===0?r:r*(d/h),p=h<.01?r*r*(1/2+h*(-1/6+h*(1/24+h*(-1/120+h*(1/720+h*(-1/5040+h/40320)))))):(r-u)/n,g=h<.01?p*n:r-u,x=o.map((f,v)=>f+a[v]*u+c[v]*g+l[v]*p),m=a.map((f,v)=>f*Math.exp(-h)+c[v]*d+l[v]*u);return{position:Cn(x),velocity:Cn(m)}}function rd(i,e=1e-6){let t=new Dt,n=new Dt;n.position.copy(i.pose.head.position),t.add(n);function s(a,l){return ll(t,n,An(At+l)),t.updateWorldMatrix(!0,!0),(a==="head"?n:t).matrixWorld}let r=bt(42609),o=[];for(let a of["head","body"]){let l=i.pose[a],{ink:c,uv:h,position:d,normal:u}=l.geometry.attributes;for(let p=0;p<c.count;p++){if(c.getX(p)!==1&&c.getX(p)!==5||h.getX(p)!==.5||Math.abs(h.getY(p)-2/3)>1e-5||r()>(a==="head"?.047:.031))continue;let g=Q().fromBufferAttribute(d,p),x=Q().fromBufferAttribute(u,p).normalize(),m=.13+.58*r()**2.8,f=.36+.72*m,v=g.clone().addScaledVector(x,f),y=a==="head"?r(.366,.458):r(.405,.506),_=S=>v.clone().applyMatrix4(s(a,S)).toArray(),M={kick:x.clone().transformDirection(s(a,y)).multiplyScalar(r(38,159)).toArray(),step:e},A=id(_,y,M),C={gravity:[0,-9810,0],wind:[-72,0,12],drag:r(3,8)};o.push({part:a,mesh:l,i:p,size:m,point:v,offset:f,start:A,forces:C,options:M,sample:_})}}return o}function od(i,e,t,n){let s=sd(i.start,e,i.forces);return s?(t.fromArray(s.position),n.fromArray(s.velocity)):(t.copy(i.point).applyMatrix4(i.mesh.matrixWorld),n.set(0,0,0)),i.size*(1-.67*j(0,.163,e-i.start.time))*(1-j(.6,.75,e))}function ad(i){let e=i.map((n,s)=>{let r=new it({vertexShader:n.material.vertexShader,uniforms:n.material.uniforms,fragmentShader:"void main(){gl_FragColor=vec4(0.);}",side:yt,transparent:!0,forceSinglePass:!0,blending:Tn,colorWrite:!1,depthWrite:!0,depthTest:!0}),o=n.isInstancedMesh?new Ii(n.geometry,r,n.instanceMatrix.count):new Ze(n.geometry,r);return n.isInstancedMesh&&(o.instanceMatrix=n.instanceMatrix),o.name="Nearest "+n.name,o.layers.mask=n.layers.mask,o.frustumCulled=!1,o.renderOrder=-100+s,n.renderOrder=s+1,o}),t=()=>{for(let[n,s]of i.entries()){let r=e[n];r.visible=s.visible,s.isInstancedMesh&&(r.count=s.count),r.position.copy(s.position),r.quaternion.copy(s.quaternion),r.scale.copy(s.scale)}};return t(),{proxies:e,sync:t}}var ws=9810;function ul(i,e){return(e+Math.sqrt(e*e+2*ws*Math.max(0,i-St)))/ws}function o_(i,e,t){return t.copy(i.position).addScaledVector(i.velocity,e),t.y-=ws*.5*e*e,t}var cd=[{x:-312,z:93,t:.175,speed:1},{x:-506,z:36,t:.322,speed:1.26}];function a_(i=69020){let e=bt(i),t=[];for(let{x:n,z:s,t:r,speed:o}of cd)for(let a=0;a<282;a++){let l=e(0,Ge),c=e(110,669)*o,h=e(),d=e(.008,.036)+r,u=e(7,27),p=St+e(.1,14),g=(e(223,786)+384*h*h*h)*o;t.push({time:d,position:Q(n+Math.cos(l)*u,p,s+Math.sin(l)*u),velocity:Q(Math.cos(l)*c-39*o,g,Math.sin(l)*c),life:ul(p,g),size:(.28+2.48*e()**3)*(1-.45*h)})}for(let n=0;n<159;n++){let s=e(),r=e(-25,29),o=St+6+163*s,a=.367+s*.085,l=e(-495,596);t.push({time:a,position:Q(-501-69*s+r,o,43-125*s+e(-38,38)),velocity:Q(e(-650,210),l,e(-380,308)),life:ul(o,l),size:.3+1.48*e()**3})}return t}var c_=`
 varying vec3 n,p;
 void main(){
   vec4 world=vec4(position,1.);
   mat3 transform=mat3(modelMatrix);
   #ifdef USE_INSTANCING
     world=instanceMatrix*world;
     transform=transform*mat3(instanceMatrix);
   #endif
   world=modelMatrix*world;
   n=normalize(transpose(inverse(transform))*normal);
   p=world.xyz;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`,l_=`
 varying vec3 n,p;
 uniform sampler2D behind;
 uniform vec3 sun;
 uniform vec2 pixels,behindFit;
 void main(){
   vec3 v=normalize(cameraPosition-p);
   vec3 normal=normalize(n);
   if(dot(v,normal)<0.)normal=-normal;
   float facing=clamp(dot(v,normal),0.,1.);
   float rim=pow(1.-facing,2.);
   vec3 r=reflect(-v,normal);
   vec2 uv=gl_FragCoord.xy/pixels;
   // Offset in the current camera basis. Map to the padded bank only once.
   vec2 delta=(mat3(viewMatrix)*normal).xy*.013*min(pixels.x,pixels.y)/pixels;
   vec2 bankUV=.5+(uv-.5+delta)*behindFit;
   vec3 c=textureLod(behind,bankUV,.8).rgb;
   vec3 sky=mix(vec3(.13,.225,.229),vec3(1.,1.,.96),smoothstep(-.13,.62,r.y));
   float sheen=pow(max(0.,dot(r,sun)),9.);
   c=mix(c*vec3(.79,.93,1.06),sky,.35+.61*rim);
   c+=vec3(1.,.97,.89)*(.21*rim+.96*sheen);
   float alpha=.53+.37*rim+.17*sheen;
   gl_FragColor=vec4(c,alpha);
 }`;function h_(i,e,t){let r=new nn(1,1,96,5),o=r.attributes.position;o.setUsage(rn);let a=new Ze(r,e);a.frustumCulled=!1,a.layers.set(2),a.name="Rim";let l=[];for(let h=0;h<96;h++){let d=Ge*h/96,u=17+3.6*Math.sin(3*d)+t(-2.4,2.4),p=247+53*Math.sin(5*d)+t(-61,61),g=i.speed*(486+127*Math.sin(d*7)+141*Math.sin(d*3)+t(-123,85));l.push({a:d,r:u,v:p,up:g})}return l.push(l[0]),{wall:a,update:h=>{let d=h-i.t-.014;if(a.visible=d>.001&&d<.213,!!a.visible){for(let u=0;u<=96;u++){let{a:p,r:g,v:x,up:m}=l[u],f=d*(m-ws*.5*d),v=g+x*d;for(let y=0;y<=5;y++){let _=y/5,T=v+Math.sin(_*3.14)*6+_*_*d*57;o.setXYZ(u+y*97,i.x+T*Math.cos(p),St-1.8+_*(f+1.8),i.z+T*Math.sin(p))}}r.computeVertexNormals(),o.needsUpdate=!0}}}}function ld(i,e,t,n,s="legacy",r){let o=s==="fine"||s==="all",a=s==="fine"||s==="single",l=new it({uniforms:{behind:{value:e},pixels:{value:t},sun:i,behindFit:n},vertexShader:c_,fragmentShader:o?nd:l_,side:yt,transparent:!0,depthWrite:!1,forceSinglePass:!0}),c=a_(),h=bt(721364);o&&c.push(...td(ul));let d=o&&r?rd(r):[],u=new Ii(new tr(1,o?1:0),l,c.length+d.length);u.name="Spray",u.layers.set(2),u.frustumCulled=!1,u.instanceMatrix.setUsage(rn);let p=cd.map(_=>o?ed(_,l,ws):h_(_,l,h)),g=[u,...p.map(_=>_.wall)],x=a?ad(g):null,m=new Dt,f=Q(),v=Q(0,1,0);function y(_){let T=Vn(_-At);u.count=0;for(let M of p)M.update(T);for(let M of c){let A=T-M.time;if(A<0||A>=M.life)continue;let C=o?(M.mist?1:.689)*j(0,.003,M.life-A):1,S=M.size*C*(.16+.84*j(0,.008,A));o_(M,A,m.position),f.copy(M.velocity),f.y-=ws*A,m.scale.set(S,S*(1+je(f.length()*(o?48e-5:74e-5))),S),m.quaternion.setFromUnitVectors(v,f.normalize()),m.updateMatrix(),u.setMatrixAt(u.count++,m.matrix)}if(T>.301&&T<.75)for(let M of d){let A=od(M,T,m.position,f);A<.012||m.position.y+A<St||(m.scale.set(A,A*(.89+.4*je(f.length()*59e-5)),A),f.lengthSq()>1e-4?m.quaternion.setFromUnitVectors(v,f.normalize()):m.quaternion.identity(),m.updateMatrix(),u.setMatrixAt(u.count++,m.matrix))}u.visible=u.count>0,u.visible&&(u.instanceMatrix.needsUpdate=!0),x?.sync()}return{parts:[...g,...x?.proxies||[]],visible:g,pins:d,update:y,drops:u}}function _r(i,e){if(!i||i.length!==e||!Array.from(i).every(Number.isFinite))throw new TypeError("Expected "+e+" finite numbers")}function dl(i){_r(i,4);let e=Math.hypot(i[0],i[1],i[2]);if(e<1e-12)throw new RangeError("Missing plane normal");return Array.from(i,t=>t/e)}var fl=(i,e)=>i[0]*e[0]+i[1]*e[1]+i[2]*e[2]+i[3]*e[3];function u_(i,e){return[0,1,2,3].map(t=>i[t]*e[0]+i[t+4]*e[1]+i[t+8]*e[2]+i[t+12]*e[3])}function hd(i,e){_r(i,16);let t=dl(e),n=Array.from(i);for(let s=0;s<16;s+=4){let r=2*fl(t,n.slice(s,s+4));for(let o=0;o<3;o++)n[s+o]=(n[s+o]-t[o]*r)*(s===0?-1:1)}return n}function ud(i,e){_r(i,16);let t=dl(e);return[0,4,8,12].map(n=>fl(t,i.slice(n,n+4)))}function dd(i,e,t){_r(i,16),_r(e,16);let n=dl(t);if(n[3]>=-1e-7)return null;let s=0;for(let o of[-1,1])for(let a of[-1,1]){let l=u_(e,[o,a,1,1]);if(l[3]<=0)throw new RangeError("Expected finite positive far depth");s=Math.max(s,fl(l,n))}if(s<=1e-7)return null;let r=Array.from(i);for(let o=0;o<4;o++)r[4*o+2]=2*n[o]/s-r[4*o+3];return r}var pl=`varying vec3 place;
varying vec4 reflected;
uniform mat4 mirrorVP;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 place=p.xyz;
 reflected=mirrorVP*p;
 gl_Position=projectionMatrix*viewMatrix*p;
}
`;var fd=`varying vec3 place;
varying vec4 reflected;
uniform float wind,dew,mirrorOn;
uniform vec3 sun;
uniform vec2 shift;
uniform vec4 drops;
uniform sampler2D riverMap;
/* noise */

#ifdef CONTACT
float wash(vec2 pos,float t,float strength) {
  float rad=length(pos);
  float spread=17.+362.*t;
  float width=16.+t*95.;
  float back=1.-smoothstep(.114,.395,t);
  return strength*back*smoothstep(.003,.061,t)*(1.-smoothstep(spread,spread+width,rad));
}
#endif
vec2 ripple(vec2 center,float t,float power){
 vec2 p=place.xz-center;
 float r=length(p);
 float d=r-374.*t;
 float phase=d*.214-.0005*d*d;
 float life=(1.-smoothstep(.42,2.34,t))*smoothstep(-.01,.042,t);
 float attenuation=38./(38.+r);
 float front=1.-smoothstep(0.,51.,d);
 float wake=smoothstep(-244.,-6.,d);
 return (p/max(1.,r))*power*attenuation*front*wake*cos(phase)*life;
}
#ifdef LAYERED
uniform sampler2D riverDepth;
uniform vec4 reciprocal,scales;
uniform vec2 frame;
uniform float focal,focus,fStop,shortScale,enabled;
vec3 reflectionAt(vec2 uv){
 if(mirrorOn<.5)return vec3(0.);
 if(enabled<.5)return textureLod(riverMap,uv,0.).rgb;
 float d=textureLod(riverDepth,uv,0.).r;
 float virtualInvZ=max(0.,dot(reciprocal,vec4(vec3(uv,d)*2.-1.,1.)));
 float projected=.5*.9*focal*focal*shortScale*frame.y*scales.w*focus/(24.*fStop*max(1.,focus-focal));
 // The bank pass will already soften the surface itself.
 float extra=max(0.,abs(virtualInvZ-1./focus)-abs(gl_FragCoord.w-1./focus));
 return textureLod(riverMap,uv,log2(max(1.,.9*projected*extra))).rgb;
}
#endif
void main(){
 vec3 v=normalize(cameraPosition-place);
 vec2 p=place.xz;
 vec2 q=vec2(cos(wind),sin(wind));
 float grain=noise(vec2(.019,.042)*p+q*.47);
 float fine=noise(vec2(.04,.107)*p-q);
 float large=noise(.0042*p+q*.93);
 vec2 slope=vec2(.19*sin(dot(p,vec2(.032,.059))+wind*5.)+.27*sin(.092*p.x+grain*8.+wind*3.),
     .54*sin(.059*p.y+large*9.-wind*4.)+.32*sin(dot(p,vec2(.094,.084))+grain*4.+wind*7.));
 slope=(slope+vec2(.37,.54)*(fine-.5)+vec2(.67,.82)*(grain-.5))*.016;
 slope+=ripple(vec2(-312.,93.),drops.x,.165);
 slope+=ripple(vec2(-506.,36.),drops.y,.24);
 slope+=ripple(vec2(-738.,-33.),drops.z,.045);
 slope+=ripple(vec2(322.,-504.),drops.w,.034);
 #ifdef CONTACT
 float turbulence=max(wash(p-vec2(-312.,93.),drops.x,.93),wash(p-vec2(-506.,36.),drops.y,1.));
 float foam=0.;
 if(turbulence>0.){
   vec2 drift=vec2(3.,-6.)*wind;
   vec2 q=p*.315+drift;
   vec2 micro=vec2(noise(q),noise(q.yx+57.36))-.5;
   float patches=fBm(p*.083+drift*.6);
   float m=turbulence*smoothstep(.19,.61,patches);
   slope+=micro*(.11*m);
   foam=m*smoothstep(.527,.875,noise(p*.64+drift+micro));
 }
 #endif
 vec3 n=normalize(vec3(slope.x,1.,slope.y));
 vec3 bounced=reflect(-v,n);
 float angle=max(dot(n,v),0.);
 float fresnel=.028+.94*pow(1.-angle,5.);
 vec2 uv=reflected.xy/reflected.w*.5+.5;
 uv+=slope*shift;
 float edge=max(abs(uv.x-.5),abs(uv.y-.5));
 vec3 haze=mix(vec3(.19,.28,.178),vec3(.58,.65,.396),.21+.67*large);
 #ifdef LAYERED
 vec3 reflectedColor=mix(haze,reflectionAt(uv),mirrorOn*(1.-smoothstep(.464,.5,edge)));
 #else
 vec3 reflectedColor=mix(haze,texture2D(riverMap,uv).rgb,mirrorOn*(1.-smoothstep(.464,.5,edge)));
 #endif
 vec3 silt=mix(vec3(.029,.155,.149),vec3(.142,.257,.17),.16+.5*large+.16*grain);
 vec3 energy=mix(silt*silt,reflectedColor*reflectedColor,.22+.78*fresnel);
 vec3 key=normalize(vec3(.055,.123,-1.));
 float spot=pow(max(dot(key,bounced),0.),4490.);
 energy+=spot*vec3(1.02,.82,.314)*(.045+.49*dew);
 energy+=vec3(.04,.051,.044)*max(0.,.098-angle);
 #ifdef CONTACT
 energy+=vec3(.32,.476,.555)*(.25*foam+.75*foam*foam)+vec3(.004,.009,.014)*turbulence;
 #endif
 gl_FragColor=vec4(sqrt(energy),1.);
}
`;var pd=`varying vec3 place;
uniform float air;
uniform float wind;
/* noise */
void main(){
 vec3 v=normalize(place-cameraPosition);
 vec2 uv=v.xy/max(.1,abs(v.z));
 float flecks=fBm(uv*19.6+vec2(.044*sin(wind),0.));
 float bank=fBm(uv*6.+14.);
 float sky=smoothstep(.13,.36,v.y+.12*bank);
 float hole=smoothstep(.52,.82,.7*flecks+.3*bank);
 vec3 canopy=mix(vec3(.166,.293,.178),vec3(.633,.733,.484),bank);
 vec3 day=mix(vec3(1.04,1.012,.89),vec3(.69,.844,1.),smoothstep(.0,.6,v.y));
 vec3 c=mix(canopy,day,sky*.74+.26*hole);
 float glow=exp(-length(uv-vec2(.24,.168))*7.);
 c+=vec3(.3,.26,.11)*glow;
 gl_FragColor=vec4(c,1.);
}
`;var md=[0,1,0,-St];function gd(i,e=!1){let t=new Lt(1,1),n=new Pt;n.matrixAutoUpdate=!1,e&&n.layers.enable(2);let s={...i,mirrorOn:{value:0},shift:{value:new Ve(1.19,-2.21)},mirrorVP:{value:new at},riverMap:{value:t.texture},drops:{value:new lt}},r=new Ze(new nr(13900,24,18),new it({vertexShader:pl,fragmentShader:pd.replace("/* noise */",ni),depthWrite:!1,side:Ot,uniforms:s}));r.renderOrder=-50;let o=new nn(14450,11e3);o.rotateX(-Math.PI*.5),o.translate(0,St,-3100);let a=new Ze(o,new it({vertexShader:pl,fragmentShader:(e?`#define CONTACT
`:"")+fd.replace("/* noise */",ni),uniforms:s})),l=new Ze(o,new Qn({colorWrite:!1}));l.renderOrder=-100;let c=new lt,h=new at;return{sky:r,water:a,cover:l,ripple:g=>{s.drops.value.set(Vn(g-At-.175),Vn(g-At-.322),Vn(g-1.53,fn*.5),Vn(g-.19,fn*.5))},reflect:(g,x,m,f,v,y,_=!0,T=1,M=1)=>{if(s.mirrorOn.value=0,x.position.y<=St)return;let A=hd(x.matrixWorld.elements,md);n.matrix.fromArray(A),n.updateMatrixWorld(!0);let C=n.projectionMatrix.copy(x.projectionMatrix);C.elements[0]*=.9*T,C.elements[5]*=.9*M,C.elements[8]*=-.9*T,C.elements[9]*=.9*M;let S=dd(C.elements,n.projectionMatrixInverse.copy(C).invert().elements,ud(A,md));if(!S)return;if(_&&C.fromArray(S),n.projectionMatrixInverse.copy(C).invert(),s.mirrorVP.value.multiplyMatrices(C,n.matrixWorldInverse),t.depthTexture){let U=h.copy(s.mirrorVP.value).invert().elements;c.set(U[3],U[7],U[11],U[15])}t.setSize(v,y);let b=g.getRenderTarget(),I=g.autoClear;try{l.visible=a.visible=!1,g.setRenderTarget(t),g.render(m,n),g.autoClear=!1,g.render(f,n)}finally{l.visible=a.visible=!0,g.autoClear=I,g.setRenderTarget(b),s.mirrorOn.value=1}},mirror:t,fields:s,filter:({focal:g,focus:x,fStop:m,frame:f,scales:v,shortScale:y,enabled:_})=>{t.texture.generateMipmaps=!0,t.texture.minFilter=Bn,t.depthTexture=new wn(1,1,Zt),a.material.defines.LAYERED=1,Object.assign(a.material.uniforms,{riverDepth:{value:t.depthTexture},reciprocal:{value:c},focal:g,focus:x,fStop:m,frame:f,scales:v,shortScale:y,enabled:_})}}}var _d=i=>1.5*Math.sin(4*i)+.72*Math.cos(i*9)+.38*Math.sin(i*15);function m_(i,e){let t=[[-555,-172,44,40],[-172,-52,81,56],[-52,47,155,72],[47,178,84,56],[178,254,44,40]];for(let[n,s,r,o]of t){let a=o===72?o:Math.round(o*e);i.grid(a,Math.round(e*r),(l,c)=>{let h=Ge*l,d=$e(n,s,c)+(s===254?_d(h)*j(.88,1,c):0),u=on(d,h),p=on(d+.079,h).sub(on(d-.079,h)),g=on(d,h+.033).sub(on(d,h-.033)),x=p.cross(g).normalize(),m=.45*Math.cos(h)+.23*Math.cos(h*3+d*.1)+.11*Math.sin(4*h+d*.38),f=Qe(6176038,9598809,m+.38);i.put(u,x,f,l,d,0,0,0,1)},!0)}}function g_(i,e){let t=Math.round(40*e),n=on(254,0).lerp(on(254,Math.PI),.5),s=Q(-.724,-.11,.681).normalize();i.grid(t,5,(r,o)=>{let a=Ge*r,l=on(254+_d(a),a).lerp(n,o);i.put(l,s,Qe(8804663,12949090,o),r,o,1,.41)})}function xd(i,e,t,n){let s=on(e,t),o=s.clone().sub(on(e,t+Math.PI)).normalize().clone().addScaledVector(Q(-1,0,1),e>0?.64:-.38).normalize(),a=o.clone().cross(Q(0,-.6,1)).normalize(),l=o.clone().cross(a).normalize(),c=n(12,24),h=(d,u)=>{let p=.54*Math.sin(5*d)+.3*Math.cos(9*d+u*4)+.21*Math.sin(16*d),g=6.44/(1+1.98*u)+.265*p,x=s.clone().addScaledVector(o,u*c-4+2.1*p*j(.68,1,u)),m=a.clone().multiplyScalar(Math.cos(d)).addScaledVector(l,Math.sin(d));return{n:m,p:x.addScaledVector(m,g)}};i.grid(36,21,(d,u)=>{let{p,n:g}=h(Ge*d,u);i.put(p,g.addScaledVector(o,.24).normalize(),Qe(4532245,8085569,u),d,u*c,0,.27)}),i.grid(36,4,(d,u)=>{let{p}=h(Ge*d,1);p.lerp(s.clone().addScaledVector(o,c-4.25),u),i.put(p,o,Qe(11570010,9531202,u),d,u,1,.3)})}function x_(i,e,t){for(let n=0;n<t;n++){let s=e(-124,142),r=e(-1.8,2),o=.47*Math.sin(.163*s+2*r)+.41*Math.sin(.21*s-4*r)+Math.cos(r)*.34;if(Math.abs(s)<13||o<.44)continue;let a=e(.6,1.61),l=Qe(7632953,14735526,e()),c=e();for(let h=0;h<6;h++){let d=s+e(-1.45,1.45),u=r+e(-.16,.16),p=a*e(.33,.84),g=Ut(l,e(.76,1.18));i.grid(7,2,(x,m)=>{let f=x*Ge,v=(1-m*.985)*p*(.91+.23*Math.sin(f*4+c*13)),y=d+v*Math.cos(f),_=u+v*Math.sin(f)*.093,T=on(y,_),M=T.clone().sub(on(y,_+Math.PI)).normalize();T.addScaledVector(M,.05+m*.42*p+.055*Math.sin(4*f)*(1-m)),i.put(T,M,g,x,m,2,c,0,.67+.33*m)})}}}function vd(i=1){let e=new Ht,t=bt(1234821);return m_(e,i),g_(e,i),xd(e,68,1.44,t),xd(e,-84,-.52,t),x_(e,t,Math.round(360*i)),e.finish()}var yd=`varying vec3 place,normalWS,base;
varying vec4 coat;
varying vec2 local;
uniform vec3 sun;
/* shadow */
/* noise */
void main(){
  vec3 n=normalize(normalWS);
  vec3 v=normalize(cameraPosition-place),h=normalize(v+sun);
  vec2 uv=vec2(local.x*46.,local.y);
  float filterWidth=length(fwidth(uv));
  float crest=fBm(uv*vec2(.1,.062)+15.);
  uv.x+=1.54*crest+.21*noise(uv*.67);
  float grain=fBm(uv*vec2(1.07,.176)+33.);
  float flake=fBm(uv*vec2(.97,.43)+19.);
  float pores=noise(uv*9.);
  float mid=noise(uv*3.1);
  float g=smoothstep(.56,.78,grain+.11*(pores-.45)+.12*(mid-.47));
  float relief=.31*grain+.063*(pores+mid)+.28*flake-.15*g;
  vec3 dx=dFdx(place),dy=dFdy(place);
  vec3 x=cross(dy,n),y=cross(n,dx);
  float det=dot(dx,x);
  vec3 grad=dFdx(relief)*x+dFdy(relief)*y;
  vec3 rough=normalize(max(.0001,abs(det))*n-sign(det)*grad);
  float lichen=smoothstep(.59,.68,.43*crest+.57*flake+.13*max(n.y,0.)+.147*(mid-.44));
  vec3 c=base;
  float shine=.015;
  if(coat.x<.5){
    n=normalize(mix(n,rough,.82-.41*smoothstep(.29,.89,filterWidth)));
    c=mix(c,vec3(.61,.60,.47),lichen*.92);
    c*=1.07+.59*(flake-.5)+.59*(mid-.5)+.44*(pores-.5);
    c*=1.-.57*g;
    c*=.86+.33*crest;
    shine=.035;
  }else if(coat.x<1.5){
    c*=.84+.17*cos(local.y*27.)+.18*mid;
  }else{
    c*=.83+.33*mid;
  }
  float vis=lightAt(place,n,sun);
  float lit=clamp(.15+.85*dot(n,sun),0.,1.)*vis;
  vec3 lighting=mix(vec3(.17,.162,.13),vec3(.49,.59,.69),n.y*.5+.5)+vec3(.99,.85,.69)*lit;
  vec3 energy=pow(c,vec3(2.2))*lighting*coat.w;
  energy+=vis*shine*vec3(1.,.98,.86)*pow(max(dot(h,n),0.),18.);
  #ifdef WILLOW_VIEW
    energy *= vec3(.63,.66,.665);
  #endif
  gl_FragColor=vec4(pow(energy,vec3(1./2.2)),1.);
}
`;function Md(i,e=1){let t=new it({vertexShader:ya,fragmentShader:Ma(yd).replace("/* noise */",ni),side:yt,vertexColors:!0,uniforms:{...i,spread:{value:0}}});t.defaultAttributeValues.contact=[0];let n=new Ze(vd(e),t);return n.name="Willow",n.layers.enable(1),n}function bd(i,e,t=1360){let n=i.geometry,{ink:s,position:r}=n.attributes,o=new Uint8Array(r.count),a=0;for(;a<r.count;){let u=a,p=0,g=0,x=0,m=s.getY(a);do p+=r.getX(u),g+=r.getY(u),x+=r.getZ(u),u++;while(u<r.count&&s.getY(u)===m);let f=u-a;Math.hypot(p/f-e.x,g/f-e.y,x/f-e.z)>=t&&o.fill(1,a,u),a=u}let l=new Ft;for(let[u,p]of Object.entries(n.attributes))l.setAttribute(u,p);let c=[[],[]],h=n.index.array;for(let u=0;u<h.length;u+=3){let p=h[u],g=h[u+1],x=h[u+2];if(o[p]!==o[g]||o[p]!==o[x])throw Error("A stem spans both draws");c[o[p]].push(p,g,x)}n.setIndex(c[0]),l.setIndex(c[1]);let d=new Ze(l,i.material);return d.name="Outer reeds",d}var Sd=`uniform sampler2D outerPhoto;
// RGB in resolved edge texels is already weighted by coverage.
// Approximate squared-light energy before adding the background.
vec4 energyOf(vec4 c){
 return vec4(c.rgb*c.rgb/max(.003,c.a),c.a);
}
vec4 covered(sampler2D image,vec2 q,float r,float scale,vec2 fit){
 q=.5+(q-.5)*fit;
 float pixels=frame.y*r*scale;
 vec2 span=vec2(1./aspect,1.)*r*fit;
 if(pixels<(scale==1.?.1:.91))return energyOf(textureLod(image,q,0.));
 float lod=max(0.,log2(pixels*.34));
 vec4 total=vec4(0.);
 vec2 axis=vec2(1.,0.);
 for(int i=0;i<26;i++){
   float d=sqrt((float(i)+.48)/26.);
   vec4 c=textureLod(image,q+axis*span*d,lod);
   total+=energyOf(c);
   axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 return total/26.;
}
vec4 screenReeds(){
 vec2 q=gl_FragCoord.xy/frame;
 vec4 a=covered(frontPhoto,q,blur(1120.),scales.y,frontFit);
 vec4 b=covered(outerPhoto,q,blur(1570.),scales.y,frontFit);
 return a+b*(1.-a.a);
}
// The colorless surface covering submerged geometry also wrote depth.
// Demand a covered sample before extending a blur past the outline.
float shapeDepth(vec2 q,float alpha,float radius) {
 vec2 span=radius*vec2(1./aspect,1.);
 float depth=textureLod(birdDepth,q,0.).x;
 if(depth<.9999&&alpha>.69)return depth;
 vec2 axis=vec2(.98,.2);
 for(int j=0;j<8;j++){
   vec2 p=q+axis*span*(float(j)+1.)*.125;
   if(textureLod(birdPhoto,p,0.).a>.69) {
     depth=textureLod(birdDepth,p,0.).x;
     if(depth<.9999)return depth;
   }
   axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 return 1.;
}
vec4 feathersAndWood(vec2 q){
 vec4 c=energyOf(textureLod(birdPhoto,q,0.));
 float r=.021*shortScale;
 if(c.a<.01&&textureLod(birdPhoto,q,max(0.,log2(r*frame.y*2.))).a<.001)return c;
 float d=shapeDepth(q,c.a,r);
 if(d>=.9999)return c;
 r=min(blur(axial(d)),r);
 if(r*frame.y<.1)return c;
 return mix(c,covered(birdPhoto,q,r,1.,vec2(1.)),smoothstep(.1,.97,frame.y*r));
}
`;var ml=`varying vec2 uvPhoto;
uniform sampler2D glints;
uniform float gem;
uniform sampler2D bankPhoto,bankDepth,birdPhoto,birdDepth,frontPhoto;
uniform vec2 frame,planes;
uniform vec4 scales;
uniform vec2 dotsFit,bankFit,frontFit;
uniform float focus,fStop,focal,shortScale,enabled,effect,aspect,grain,grade,dewBoost;
float axial(float d){
 return planes.x*planes.y/(planes.y-(planes.y-planes.x)*d);
}
float blur(float z){
  float r=.5*focal*focal*abs(z-focus)/(24.*fStop*z*max(1.,focus-focal));
  return min(r,.096)*enabled*shortScale;
}
float rand(vec2 p){
 vec3 a=fract(p.xyx*vec3(.1634,.1291,.1345));
 a+=dot(a,a.yzx+19.19);
 return fract((a.x+a.y)*a.z);
}
vec4 blurred(sampler2D image,vec2 q,float radius,float scale,bool bg,vec2 fit){
 q=.5+(q-.5)*fit;
 vec2 span=vec2(1./aspect,1.)*radius*fit;
 float width=frame.y*radius*scale;
 vec4 result=textureLod(image,q,0.);
 if(width>=.91){
 float level=max(0.,log2(width*.34));
 vec2 axis=vec2(1.,0.);
 vec3 energy=vec3(0.);
 float alpha=0.;
 for(int i=0;i<26;i++){
   float d=sqrt((float(i)+.48)/26.);
   vec2 uv=q+axis*span*d;
   vec4 c=textureLod(image,uv,level);
   float luma=dot(c.rgb,vec3(.24,.65,.11));
   float extra=bg?smoothstep(.59,.95,luma)*dewBoost:0.;
   energy+=c.rgb*c.rgb*(1.+extra);
   alpha+=c.a;
   axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 result=vec4(sqrt(energy/26.),alpha/26.);
 }
 return result;
}
/* aperture */
void main(){
 vec2 q=uvPhoto;
 float z=axial(texture2D(bankDepth,.5+(q-.5)*bankFit).x);
 float rad=max(blur(z),enabled*.0041*shortScale);
 vec4 bank=blurred(bankPhoto,q,rad,scales.x,true,bankFit);
 #ifdef LAYERED
 vec4 near=screenReeds();
 vec4 bird=feathersAndWood(q);
 bank.rgb+=textureLod(glints,.5+(q-.5)*dotsFit,0.).rgb*gem;
 vec3 sceneLight=bird.rgb+(1.-bird.a)*bank.rgb*bank.rgb;
 vec3 c=sqrt(max(vec3(0.),near.rgb+(1.-near.a)*sceneLight));
 #else
 vec4 near=blurred(frontPhoto,q,blur(1120.),scales.y,false,frontFit);
 vec4 bird=texture2D(birdPhoto,q);
 float depth=axial(texture2D(birdDepth,q).x);
 float rad2=min(blur(depth),.006*shortScale);
 if(bird.a>.1&&rad2*frame.y>.9){
   vec4 soft=blurred(birdPhoto,q,rad2,1.,false,vec2(1.));
   bird=mix(bird,soft,smoothstep(.92,2.44,frame.y*rad2)*.67);
 }
 bank.rgb+=texture2D(glints,.5+(q-.5)*dotsFit).rgb*gem;
 vec3 c=bank.rgb*(1.-bird.a)+bird.rgb;
 c=near.rgb+c*(1.-near.a);
 #endif
 if(effect<.5){c=texture2D(bankPhoto,.5+(q-.5)*bankFit).rgb;}
 if(effect>1.5){c=vec3(rad*10.,bird.a,.04);}
 float luma=dot(c,vec3(.23,.66,.11));
 vec2 pos=q*2.-1.;
 vec3 lift=vec3(.014,.039,.038)*(1.-smoothstep(.0,.42,luma));
 vec3 film=lift+c*(vec3(1.104,1.028,.954)+.068*c);
 film=mix(vec3(luma),film,1.042);
 film*=1.-.13*dot(pos,pos);
 film+=vec3(1.,.84,.53)*.039*smoothstep(.04,.92,luma);
 c=mix(c,film,grade);
 c+=(rand(gl_FragCoord.xy)-.5)*grain;
 gl_FragColor=vec4(c,1.);
}
`;function vr(i,e=0){return new Lt(1,1,{samples:e,minFilter:Ec,generateMipmaps:!0,depthTexture:i?new wn(1,1,Zt):null})}var wd=Object.freeze({layered:!0,portrait:!0,eyeGrid:3,splash:"fine"});function Td(i,{detail:e=1,samples:t=4,backing:n=!1,layered:s=!1,portrait:r=!1,eyeGrid:o=1,splash:a="legacy"}={}){let l=new Sn,c=new Sn,h=new Sn,d=new Sn,u=new Pt(5.84,16/9,127,17500);u.position.set(0,158,1850),u.lookAt(-11,36,0);let p=Pu(Q(-.68,.76,.48).normalize()),g={...p,wind:{value:0},air:{value:.63},dew:{value:1}},x=Lu(p,r),m=Du(p,e<.8?880:1536);x.uniforms.eyeGrid.value=o;let f=Yu(x,e,n,r),v=Md(p,e),y=ju(g,e),_=gd(g,a==="fine"||a==="all");c.add(_.cover,f.model,v),l.add(_.sky,y.shore,_.water),h.add(y.front);let T=vr(!0),M=vr(!0,t),A=vr(!1),C=new xi(-1,1,1,-1,0,1),S=vr(!1),b={glints:{value:S.texture},gem:{value:1},bankPhoto:{value:T.texture},bankDepth:{value:T.depthTexture},frontPhoto:{value:A.texture},birdPhoto:{value:M.texture},birdDepth:{value:M.depthTexture},aspect:{value:1},frame:{value:new Ve},planes:{value:new Ve(u.near,u.far)},focus:{value:1840},fStop:{value:6.3},focal:{value:120},shortScale:{value:1},scales:{value:new lt(.5,.4,.4,.5)},bankFit:{value:new Ve(1,1)},dotsFit:{value:new Ve(1,1)},frontFit:{value:new Ve(1,1)},enabled:{value:1},effect:{value:1},grain:{value:.016},grade:{value:1},dewBoost:{value:1.21}},I=[[A,h,b.frontFit.value]];if(s){let $=vr(!1),oe=new Sn;oe.add(bd(y.front,u.position)),b.outerPhoto={value:$.texture},I.push([$,oe,b.frontFit.value]),_.filter(b)}let U=Qu(y.shore,b,g.wind),V=new Ze(new nn(2,2),new it({uniforms:b,depthTest:!1,depthWrite:!1,vertexShader:"varying vec2 uvPhoto; void main(){uvPhoto=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:s?`#define LAYERED
`+ml.replace("/* aperture */",Sd):ml}));d.add(V);let D=b.frame.value,B=ld(p.sun,T.texture,D,b.bankFit,a,f);c.add(...B.parts),u.layers.enable(2);let W;function Z($,oe,Ae=[.5,.4,.4,.5],Ue="border"){let We=b.scales.value.fromArray(Ae);D.set($,oe),i.setSize($,oe,!1);let qe=Math.min($,oe),q=Ue==="border"?Math.ceil(.096*qe)+2:0,K=(Ne,mt=0)=>Ue==="free"?{width:Math.ceil($*Ne),height:Math.ceil(oe*Ne),x:1,y:1}:Cu($,oe,Ne,q,mt),fe=qe>960?5:4,Ce=(Ne,mt,P)=>{mt.value.set(P.x,P.y),Ne.setSize(P.width,P.height)};Ce(T,b.bankFit,K(We.x,fe));let ye=K(We.y,fe);for(let[Ne]of I)Ce(Ne,b.frontFit,ye);Ce(S,b.dotsFit,K(We.z)),W=K(We.w),M.setSize($,oe),u.aspect=b.aspect.value=$/oe,u.updateProjectionMatrix()}let O;function ee($=0,oe=null,{mirror:Ae=!0,fit:Ue="short",normalizeWater:We=!0,clip:qe=!0,destination:q=null,reusePose:K=!1}={}){K||(O=f.step($),g.wind.value=$/fn*Ge,_.ripple($),B.update($));let fe=f.markers();u.updateMatrixWorld();let Ce=Eu(D.x,D.y,24,Ue);b.shortScale.value=24/Ce.y,b.focal.value=Au(Ce.y,u.fov),b.focus.value=oe||-fe.a.clone().applyMatrix4(u.matrixWorldInverse).z,i.setClearColor(0,0),K||m.render(i,c,fe.center,O.spread>.05?308:185),_.fields.mirrorOn.value=0;let{width:ye,height:Ne,x:mt,y:P}=W,st=_.fields.shift.value;We?st.set(2.21*Math.min(1,D.y/D.x),-2.21*Math.min(1,D.x/D.y)):st.set(1.19,-2.21),st.x*=mt,st.y*=P,Ae&&_.reflect(i,u,l,c,ye,Ne,qe,mt,P);for(let[Fe,Re,pe]of[[T,l,b.bankFit.value],[S,U,b.dotsFit.value],[M,c],...I,[q,d]])if(i.setRenderTarget(Fe),pe){let Xe=u.projectionMatrix,xe=Xe.elements[0],Be=Xe.elements[5],wt=Xe.elements[8],gt=Xe.elements[9];try{Xe.elements[0]*=pe.x,Xe.elements[5]*=pe.y,Xe.elements[8]*=pe.x,Xe.elements[9]*=pe.y,u.projectionMatrixInverse.copy(Xe).invert(),i.render(Re,u)}finally{Xe.elements[0]=xe,Xe.elements[5]=Be,Xe.elements[8]=wt,Xe.elements[9]=gt,u.projectionMatrixInverse.copy(Xe).invert()}}else i.render(Re,Re===d?C:u);return q&&i.setRenderTarget(null),{state:O,mark:fe}}return{draw:ee,size:Z,bird:f,tree:v,pool:_,spray:B,camera:u,common:g,material:x,shadow:m,bank:l,hero:c,art:d,foreground:h,layered:s,frontPasses:I,subject:M,points:S,lights:U,background:T,front:A,fields:b,renderer:i,land:y}}function Ed({bytes:i,width:e,height:t,stride:n=4*e,bottomUp:s=!1,frame:r},o,a,l,c,h){if(!(i instanceof Uint8Array||i instanceof Uint8ClampedArray)||![e,t,n,r,h].every(Number.isSafeInteger)||e<=0||t<=0||n<4*e||i.length<n*t||typeof s!="boolean"||r<0||h<1||h>255||![a,l,c].every(Number.isFinite)||c<=0)throw new RangeError("Invalid RGBA8 feature request");if(r!==o)return null;let d=a>=0&&a<e&&l>=0&&l<t,u=0,p=0,g=0;if(d)for(let x=Math.max(0,Math.floor(l-c));x<=Math.min(t-1,Math.ceil(l+c));x++){let m=(s?t-1-x:x)*n;for(let f=Math.max(0,Math.floor(a-c));f<=Math.min(e-1,Math.ceil(a+c));f++){if((f+.5-a)**2+(x+.5-l)**2>c*c)continue;let v=m+f*4;u++,i[v]===h&&(p++,g+=255-i[v+1])}}return{inside:d,cells:u,pixels:p,fraction:u?g/(255*u):0,clear:p?g/(255*p):0}}var Ad={a:1,b:2,bill:3,left:4,right:5,legs:6,tail:7,body:8,head:9};function Cd(i){let{renderer:e,camera:t,material:n,hero:s,bird:r,fields:o}=i,a=r.pose,l=new Lt(1,1,{minFilter:Et,magFilter:Et}),c=new Qn({color:0,side:yt}),h=new Map,d=i.art.children[0].material.fragmentShader,u=d.slice(0,d.indexOf("void main()")),p="float nv=sat";if(!n.fragmentShader.includes(p))throw Error("Check the ID cutout location");let g=`
   float id=part;
   if(part==9.) {
     if(k>7.5)id=rnd>.3?1.:2.;
     else if(k>5.5&&k<6.5 && (rnd<.001||abs(rnd-.2)<.001||abs(rnd-.77)<.001))id=3.;
   }
   vec2 coord=gl_FragCoord.xy/frame;
   #ifdef LAYERED
    float reeds=screenReeds().a;
   #else
    float reeds=blurred(frontPhoto,coord,blur(1120.),scales.y,false,frontFit).a;
   #endif
   gl_FragColor=vec4(id/255.,reeds,0.,1.);
   return;
 `;for(let v of Object.keys(a)){let y=new it({vertexShader:n.vertexShader,fragmentShader:u+`
uniform float part;
`+n.fragmentShader.replace(p,g+p),vertexColors:!0,side:yt,uniforms:{...n.uniforms,...o,part:{value:Ad[v]}}});y.defaultAttributeValues.contact=[0],h.set(a[v],y)}let x=[];s.traverse(v=>{v.isMesh&&v!==i.pool.cover&&!i.spray.parts.includes(v)&&x.push({o:v,color:v.material,id:h.get(v)||c})});let m=(v=0,y=!1)=>{let _=o.frame.value.x,T=o.frame.value.y,M=new Uint8Array(_*T*4);l.setSize(_,T);let A=e.getRenderTarget(),C=t.layers.mask;try{t.layers.set(0);for(let S of x)S.o.material=S.id;if(e.setRenderTarget(l),e.render(s,t),y){let S=Rd(i);return e.readRenderTargetPixelsAsync(l,0,0,_,T,M).then(b=>{if(b!==M||e.getContext().isContextLost())throw new Error("Frame unavailable");return gl(S,{w:_,h:T,raw:M,frame:v},v)})}e.readRenderTargetPixels(l,0,0,_,T,M)}finally{t.layers.mask=C;for(let S of x)S.o.material=S.color;e.setRenderTarget(A)}return{w:_,h:T,raw:M,frame:v}};function f(){for(let v of h.values())v.dispose();c.dispose(),l.dispose()}return{read:m,dispose:f}}function Rd({camera:i,bird:e}){let t=e.markers(),n=e.model.parent.localToWorld(t.center.clone().set(-6.25,.22,5.3));return{camera:i.clone(),origin:t,toe:n}}function gl(i,e,t=e.frame){if(t!==e.frame)throw new Error("The ID pass belongs to a different draw");let{camera:n,origin:s,toe:r}=i.origin?i:Rd(i),{w:o,h:a,raw:l}=e,c={bytes:l,width:o,height:a,bottomUp:!0,frame:e.frame},h=(x,m)=>{let f=x.clone().applyMatrix4(n.matrixWorldInverse),v=-f.z;f.applyMatrix4(n.projectionMatrix);let y=m*a*.5*n.projectionMatrix.elements[5]/Math.max(1e-5,v),_=o*(1+f.x)*.5,T=a*(1-f.y)*.5,M=v>n.near&&v<n.far&&_>=0&&_<o&&T>=0&&T<a,A=M&&_>o*.025&&_<o*.975&&T>a*.035&&T<a*.965;return{x:_,y:T,r:y,depth:v,inside:M,framed:A}},d=(x,m,f)=>{let v=h(x,f),{x:y,y:_}=v,T=v.inside?Ed(c,t,y,_,Math.max(1.5,v.r),Ad[m]):{pixels:0,cells:0,fraction:0,clear:0};if(!T)throw new Error("The ID pass belongs to a different draw");return{...v,...T}},u=d(s.a,"a",2.67),p=d(s.b,"b",2.67),g=s.bill.clone().lerp(s.a.clone().lerp(s.b,.5),.104);return{width:o,height:a,a:u,b:p,eye:u.fraction>=p.fraction?"a":"b",left:d(s.left,"left",4.5),right:d(s.right,"right",4.5),bill:h(s.bill,0),tip:d(g,"bill",1.36),legs:d(r,"legs",6.7),tail:h(s.tail,0),center:h(s.center,0)}}var Rn=[{key:"portrait",name:"Portrait",brief:"Frame an open eye and the whole bill on the perch.",seek:.65},{key:"flight",name:"In flight",brief:"Keep an open eye and one extended wingtip in view.",seek:7.52},{key:"landing",name:"Touchdown",brief:"Catch the feet on the branch before the wings fold.",seek:9.69},{key:"splash",name:"Waterline",brief:"Find an open eye and the bill at the water.",seek:7.89,extra:!0}],Pd=Rn.filter(i=>!i.extra).length,_i=i=>Rn.find(e=>e.key===i),Id=(i,e)=>Math.hypot(i.x-e.x,i.y-e.y),Ca=(i,e)=>i.framed&&i.pixels>=2&&i.fraction>=e&&i.clear>=.56,Nt=(i,e)=>({key:null,headline:i,hint:e}),Ra=(i,e)=>({key:i,headline:_i(i).name,hint:e});function Ld(i,e,t){let n=e[e.eye];if(!e.a.inside&&!e.b.inside)return Nt("Out of frame","Use Find to bring the bird back into view.");if(i.action==="dive"&&!(e.a.pixels||e.b.pixels))return Nt("Below the surface","Try when the head emerges.");if(i.blink>.47)return Nt("Mid-blink","Take the next frame with the eye open.");if(!Ca(n,.21))return i.action==="dive"?Nt("Below the surface","Try just before the eye meets the water."):e.a.clear<.56&&e.b.clear<.56&&(e.a.pixels||e.b.pixels)?Nt("Behind the reeds","Wait for a gap or try the return flight."):!e.a.framed&&!e.b.framed?Nt("Tight crop","Give the eye a little more room."):Nt("Eye hidden","Wait for a side view with the eye in sight.");let s=Math.min(e.width,e.height),r=n.r*2/s,o=e.bill.framed&&Ca(e.tip,.12),a=i.grounded&&i.action==="landing",l=i.t>=.146&&i.t<=.211||i.t>=.325&&i.t<=.435,c=!i.grounded&&i.spread>=.66,h=i.grounded&&!a,u=[e.left,e.right].some(p=>Ca(p,.092)&&Id(p,e.center)>n.r*12.5);return l&&o&&r>=.009&&(t==="splash"||!c||!u)?Ra("splash","The eye and bill are clear at the waterline."):c?u?e.center.framed?r<.0072?Nt("Distant flight","Move in a little with the zoom control."):Ra("flight","An open eye and a wingtip in the air."):Nt("Partial flight","Include the middle of the bird as well as a wingtip."):Nt("Wingtip hidden","Zoom out and catch a wing as it opens."):a?i.spread<.27?Nt("Wings folded","Step back to first contact with the branch."):Ca(e.legs,.045)?r<.013?Nt("Distant landing","Zoom in until you can see the orange feet."):Ra("landing","The feet are visible on the return."):Nt("Feet hidden","Wait until the wing moves clear of the perch."):h?o?r<.025?Nt("A little closer","Zoom in for a portrait with a clear eye."):Id(n,e.bill)<n.r*8.7?Nt("Head turned","Wait for a clearer profile."):Ra("portrait","One open eye and the entire bill."):Nt("Bill out of view","Leave space in front of the bird."):l?Nt("At the water","Keep the eye and bill in view."):Nt("Between beats","Try a wider wing or wait for the feet to settle.")}function Dd(i,e){let{t,action:n}=i;return e==="portrait"?i.grounded?"Keep the bill in view":"Wait for the perch":e==="splash"?n==="ready"?"Look down and left":t>=.1&&t<=.43?"At the waterline":"Follow the dive":e==="flight"?n==="ready"?"Takeoff soon":i.grounded?"Try a wider view":i.spread>.66?"Look for a wingtip":"Wait for open wings":e==="landing"?n==="landing"?i.grounded?i.spread<.27?"Try an earlier frame":"Watch the feet":"Almost down":i.grounded?"Wait for the return":"Return to the perch":"Free photography"}var Ud=Math.PI/180;function In(i){if(!i)throw new RangeError("Invalid look sample, clock or calibration")}function Hi(i,e){In(Number.isFinite(i)&&Number.isFinite(e))}function Nd(i,e,t,n,s=1){Hi(i,e),In(Math.abs(i)<=1&&Math.abs(e)<=1&&0<=t&&t<n&&n<=1&&Number.isFinite(t)&&Number.isFinite(n)&&Number.isFinite(s)&&s>0);let r=Math.hypot(i,e);if(r<=t)return[0,0];let o=Math.min(1,(r-t)/(n-t))**s;return[i/r*o,e/r*o]}function xl(i){return In(Number.isFinite(i)&&i>0&&i<180),Math.tan(i*Ud/2)}function Fd(i,e){In(Number.isFinite(e)&&e>0);let t=2*Math.atan(xl(i)*e)/Ud;return In(t>0&&t<180),t}function Od(i,e,t=null){let n=xl(i),s=xl(e);if(t===null)return 1;In(Number.isFinite(t)&&t>=0&&t<=1);let r=t===0?s/n:Math.atan(t*s)/Math.atan(t*n);return In(Number.isFinite(r)&&r>0),r}var Ia=class{#n;#s;#r;#a;#c;#i=[0,0];#e=[1,1];#o=!1;constructor(e=0,t=0,n=0,s=-89,r=89){Hi(e,t),Hi(s,r),In(e>=0&&Number.isFinite(n)&&-90<=s&&s<=n&&n<=r&&r<=90),this.#n=e,this.#s=t,this.#r=n,this.#a=s,this.#c=r}#l(e,t){return Hi(e,t),{yaw:e,pitch:Math.max(this.#a,Math.min(this.#c,t))}}at(e){In(Number.isFinite(e)&&e>=this.#n);let t=(e-this.#n)/1e3;return this.#l(this.#s+this.#i[0]*t*this.#e[0],this.#r+this.#i[1]*t*this.#e[1])}#t(e,t=0,n=0){let{yaw:s,pitch:r}=this.at(e),o=this.#l(s+t*this.#e[0],r+n*this.#e[1]);return this.#s=o.yaw,this.#r=o.pitch,this.#n=e,o}rate(e,t,n){Hi(t,n);let s=this.#t(e);return this.#o||(this.#i=[t,n]),s}drag(e,t,n){return Hi(t,n),this.#o?this.#t(e):this.#t(e,t,n)}scale(e,t,n=t){Hi(t,n),In(t>0&&n>0);let s=this.#t(e);return this.#e=[t,n],s}pause(e,t=!0){In(typeof t=="boolean");let n=this.#t(e);return this.#o=t,t&&(this.#i=[0,0]),n}};var Pa=5.84,La=Q(0,158,1850),Bd=Q(-15,36,0),_l=[53,399],M_=i=>2*Math.atan(12/i)/ht,zd=12/Math.tan(.5*Pa*ht);function kd(i){let e=i.x-La.x,t=La.z-i.z;return{yaw:Math.atan2(e,t)/ht,pitch:Math.atan2(La.y-i.y,Math.hypot(e,t))/ht}}function Vd(){let i=zd,e=1,t=Pa,n=1,s=0,r=kd(Bd),o=new Ia(0,r.yaw,r.pitch,-13,25),a=m=>s=Math.max(s,m),l=(m,f)=>Nd(m,f,.15,.975,1.35);function c(m,f=i,v=e){e=v,i=je(f,_l[0],_l[1]),t=Fd(M_(i),Math.max(1,1/e)),n=Od(Pa,t,0),o.scale(a(m),n)}function h(m,f,v,y=0,_=0,T=1){let[M,A]=l(y,_),C=7.5*T,S=Math.max(1,Math.hypot(f,v));o.rate(a(m),C*(f/S+1.46*M),C*(v/S+1.46*A))}function d(m,f,v){let y=2*Math.tan(.5*Pa*ht)/ht;o.drag(a(m),-f*y,-v*y)}function u(m,f=Bd){let v=kd(f),y=o.at(a(m));o.drag(s,(v.yaw-y.yaw)/n,(v.pitch-y.pitch)/n)}function p(m){o.pause(a(m),!0),o.pause(s,!1)}function g(m){p(m),c(m,zd),u(m)}function x(m,f){let v=o.at(a(f)),y=je(v.yaw,-36,36);return y!==v.yaw&&o.drag(s,(y-v.yaw)/n,0),m.fov=t,m.position.copy(La),m.rotation.set(-v.pitch*ht,-y*ht,0,"YXZ"),m.updateProjectionMatrix(),m.updateMatrixWorld(),{yaw:y,pitch:v.pitch,fov:t,lens:i,aspect:e}}return{set:c,rate:h,move:d,point:u,neutral:p,reset:g,apply:x,bounds:_l,get lens(){return i},get aspect(){return e}}}var pt=i=>document.getElementById(i),pn=(i,e)=>pt(i).textContent=e,yl=i=>Math.round(i.pose.lens)+" mm  ·  "+i.time.toFixed(3)+" s",b_=i=>i.headline.replace(/[^a-z0-9]+/gi,"-").toLowerCase();function Ml(i){return String(i).padStart(2,"0")}function S_(){return new Promise((i,e)=>{let t=indexedDB.open("realism-lab-reedlight",1);t.onupgradeneeded=()=>t.result.createObjectStore("shots"),t.onerror=()=>e(t.error),t.onblocked=()=>e(new Error("Database unavailable")),t.onsuccess=()=>i(t.result)})}function vl(i,e,t){return new Promise((n,s)=>{let r=i.transaction("shots",e);r.onabort=()=>s(r.error);let o;try{o=t(r.objectStore("shots"))}catch(a){r.abort(),s(a);return}r.oncomplete=()=>n(o)})}function Hd(i=!1){let e,t=!1,n=0,s=new Map;function r(l){return new Promise(c=>l.toBlob(c,"image/png"))}function o(){t=!1,e?.terminate();for(let l of s.values())l(null);s.clear()}if(!i&&typeof Worker<"u"&&typeof createImageBitmap=="function")try{e=new Worker("encode.js"),e.onmessage=({data:l})=>{if(l.ready){t=!0;return}let c=s.get(l.id);s.delete(l.id),c?.(l.blob),l.blob||o()},e.onerror=e.onmessageerror=o}catch{o()}function a(l){if(!t)return r(l);let c=++n;return createImageBitmap(l).then(h=>new Promise(d=>{if(!t){h.close(),d(null);return}s.set(c,d),e.postMessage({image:h,id:c},[h])})).catch(()=>(o(),null))}return{copy:a,get path(){return t?"bitmap":"direct"}}}function Gd(i,e,t){let n=new Map,s=pt("last"),r=pt("book"),o=new Map,a=null,l=!0,c=Promise.resolve(),h="last",d=!1,u=!1,p=!1,g=pt("privacy").textContent,x=0,m=0,f=0,v=pt("collection"),y=()=>Array.from(n.keys()).filter(D=>D!=="last");function _(D){let B=n.get(D);B?.url&&URL.revokeObjectURL(B.url),n.delete(D)}function T(D,B){_(D),n.set(D,{...B,url:B.blob?URL.createObjectURL(B.blob):null})}function M(){l=!1,pn("privacy","New photos stay in this tab only. Save a PNG to keep them.")}function A(){pn("privacy","Could not save that image. Try a smaller view with lighter rendering.")}function C(D){h=D;let B=n.get(D);for(let[Z,O]of o)n.has(Z)&&O.setAttribute("aria-pressed",String(Z===D));if(pt("recent").hidden=!B,!B){pt("preview").removeAttribute("src"),pt("save").removeAttribute("href"),pt("save").removeAttribute("download"),pn("shot-name",""),pn("details","");return}pn("label",D==="last"?"Last photograph":_i(D).extra?"Bonus photograph":"Journal photograph"),pn("shot-name",B.headline);let W=B.width+" × "+B.height;pn("details",yl(B)+"  ·  "+W+(B.hint?" — "+B.hint:"")),pt("preview").alt=B.headline+" at "+yl(B),pt("save").hidden=pt("preview").hidden=!B.url,B.url?(pt("preview").src=pt("save").href=B.url,pt("save").download="reedlight-"+b_(B)+"-"+Math.round(B.time*1e3)+".png"):(pt("preview").removeAttribute("src"),pt("save").removeAttribute("href"))}function S(){d=!1,pn("forget",u?"Clearing…":"Clear journal")}function b(){let D=n.get("last");s.hidden=!D?.url;let B=s.querySelector("img");D?.url?B.src=D.url:B.removeAttribute("src");for(let[O,ee]of o){ee.disabled=u;let $=n.get(O),oe=ee.firstElementChild,Ae=_i(O).name;if(oe.textContent=$?"…":Ml(Rn.indexOf(_i(O))+1),ee.setAttribute("aria-label",$?"View "+Ae:"Track "+Ae),$||ee.removeAttribute("aria-pressed"),$?.url){let Ue=new Image;Ue.alt="",Ue.src=$.url,oe.replaceChildren(Ue)}ee.querySelector("use").setAttribute("href",$?"#i-mark":"#i-right")}let Z=y().length===Rn.length?"The set is complete. Save a contact sheet or keep shooting.":"Select a blank entry to track it. First matches stay in the journal. Waterline is a bonus.";pn("summary",u?"Clearing this journal…":t()?"Developing the latest photographs…":Z),pt("sheet").disabled=u||!y().some(O=>n.get(O).url)||f>0||t()>0,pt("forget").hidden=n.size===0,pt("forget").disabled=u||t()>0||f>0,C(h)}for(let D of Rn){let B=document.createElement("button");B.className="entry",B.dataset.entry=D.key,B.innerHTML='<span class="slot" aria-hidden="true"></span><span class="subject">'+D.name+"<svg><use/></svg></span>",B.onclick=()=>{n.has(D.key)?(C(D.key),pt("recent").scrollIntoView({block:"nearest"})):(r.close(),i(D.key))},v.append(B),o.set(D.key,B)}pt("forget").onclick=async()=>{if(!(u||t()||f||!n.size)){if(!d){pn("forget","Delete all photos?"),d=!0;return}u=!0,S(),b();try{a&&await vl(a,"readwrite",D=>D.clear())}catch{u=!1,p=!0,S(),b(),pn("privacy","Could not clear the journal. Your photos are still here. Try again or check site storage.");return}p&&(l?pn("privacy",g):M(),p=!1);for(let D of[...n.keys()])_(D);h="last",u=!1,S(),b(),e(!0)}},r.addEventListener("close",S),pt("sheet").onclick=async()=>{pt("sheet").disabled=!0;try{await w_(n)}catch{A()}finally{b()}};async function I(){try{a=await S_(),a.onversionchange=()=>{a.close(),a=null,M()};let D=["last",...o.keys()],B=await vl(a,"readonly",W=>D.map(Z=>W.get(Z)));for(let[W,Z]of B.entries()){let O=Z.result;O?.png instanceof ArrayBuffer&&(O.blob=new Blob([O.png],{type:"image/png"}),delete O.png),O?.blob instanceof Blob&&O.blob.type==="image/png"&&O.pose&&Number.isFinite(O.time)&&T(D[W],O)}}catch{M()}b()}function U(D,B){let W=++x,Z=["last"];D.key&&!n.has(D.key)&&Z.push(D.key);for(let O of Z)T(O,{...D,blob:B});return f++,h="last",b(),e(),c=c.then(async()=>{if(l&&a){let O=await B.arrayBuffer();await vl(a,"readwrite",ee=>{for(let $ of Z)ee.put({...D,png:O},$)})}}).catch(M).finally(()=>{f--,m=W,b()}),Z.length===2}function V(){h="last",S(),b(),r.showModal(),r.scrollTop=0}return{load:I,show:V,capture:U,paint:b,has:D=>n.has(D),remember:y,last:()=>n.get("last"),stats:()=>({serial:x,processed:m,active:f+Number(u),clearing:u,writable:l})}}async function w_(i){let e=document.createElement("canvas");e.width=2370,e.height=2020;let t=e.getContext("2d",{alpha:!1}),n="#fbf6e6",s="#163834",r="#94491b";function o(c,h,d,u,p=s,g="left"){t.fillStyle=p,t.font=u,t.textAlign=g,t.fillText(c,h,d)}t.fillStyle=n,t.fillRect(0,0,e.width,e.height),o("Reedlight",90,141,"440 101px Fraunces, Georgia"),o("ALCEDO ATTHIS     /     FIELD JOURNAL",2280,134,"600 33px monospace",r,"right");for(let[c,{name:h,key:d}]of Rn.entries()){let u=i.get(d),p=90+c%2*1120,g=220+Math.floor(c/2)*857,x=1070,m=710;if(t.fillStyle=u?"#102725":"#e6e6d7",t.fillRect(p,g,x,m),u?.url){let f=new Image;f.src=u.url,await f.decode();let v=Math.min(x/f.width,m/f.height),y=f.width*v,_=f.height*v;t.drawImage(f,p+(x-y)/2,g+(m-_)/2,y,_)}else o(Ml(c+1),p+x/2,g+m/2+30,"400 98px Fraunces, Georgia","#788578","center");o(Ml(c+1),p,g+m+63,"600 33px monospace",r),o(h,p+77,g+m+65,"450 47px Fraunces, Georgia"),u&&o(yl(u),p+x,g+m+63,"600 32px monospace",s,"right")}o("REALISM LAB     /     REEDLIGHT",90,1965,"600 28px monospace",s),o("dlcksghl159.github.io/realism-lab/reed/",2280,1965,"500 28px monospace",s,"right");let a=await new Promise(c=>e.toBlob(c)),l=document.createElement("a");l.href=URL.createObjectURL(a),l.download="reedlight-journal.png",l.click(),setTimeout(()=>URL.revokeObjectURL(l.href),3e4)}var Ts=i=>document.getElementById(i),Wd=()=>document.querySelector("dialog[open]"),Xd={f:"find",p:"pause",t:"jump",s:"slow",r:"home",g:"guides",m:"audio",j:"album","?":"help","/":"help","+":"in","=":"in","-":"out",_:"out",",":"prev",".":"next"," ":"snap"},qd=["arrowup","arrowleft","arrowdown","arrowright"],Yd={0:"snap",1:"slow",2:"find",3:"pause",4:"prev",5:"next",9:"album",8:"help",10:"home",11:"jump"};function T_(i,e){if(e===0){i.contains(document.activeElement)&&document.activeElement.click();return}if([1,8,9].includes(e)){i.close();return}if(e<12||e>15)return;let t=[...i.querySelectorAll("button:enabled,input,a[href]")].filter(r=>r.getClientRects().length),n=e===12||e===14?-1:1,s=t.indexOf(document.activeElement);t[(s+n+t.length)%t.length]?.focus()}function E_(){try{return Array.from(navigator.getGamepads?.()||[]).find(i=>i?.connected&&i.mapping==="standard")}catch{return null}}function Zd({controls:i,clock:e,zoom:t,blocked:n,dirty:s,frozen:r}){let o=Ts("lens"),a=Ts("scene"),l=[0,0],c=-1,h=[],d=!1,u="",p="mouse",g=new Set,x=new Map,m=M=>{if(u===M)return;u=M;let A={mouse:"Drag to aim · Scroll to zoom · Space to shoot",touch:"Drag to aim · Pinch to zoom · Tap the shutter",keyboard:"Arrows to aim · − / + to zoom · Space to shoot",pad:"Right stick to aim · Triggers to zoom · Bottom button to shoot"};Ts("how").textContent=A[u]},f=()=>{let M=Number(g.has("arrowright"))-Number(g.has("arrowleft")),A=Number(g.has("arrowdown"))-Number(g.has("arrowup"));i.rate(e(),M,A,...l,g.has("shift")?.33:1),s()},v=()=>{g.clear(),x.clear(),l=[0,0],h=[],d=!1,i.neutral(e()),s()},y=M=>{["prev","next","jump"].includes(M)&&!r()||Ts(M).click()};document.addEventListener("pointerdown",M=>{p=M.pointerType==="touch"?"touch":"mouse",m(p)},!0);for(let M of document.querySelectorAll("#app button"))M.addEventListener("click",A=>{A.detail>0&&M===document.activeElement&&M.blur()});document.addEventListener("keydown",M=>{if(M.ctrlKey||M.metaKey||M.altKey||M.isComposing||n())return;let A=M.key.toLowerCase(),C=Wd();if(C){!M.repeat&&(A==="escape"||C.id==="book"&&A==="j"||C.id==="manual"&&["?","/"].includes(A))&&(M.preventDefault(),C.close());return}if(!(M.target instanceof HTMLInputElement&&qd.includes(A))&&!(A===" "&&M.target instanceof HTMLButtonElement)){if(qd.includes(A)||A==="shift"){A!=="shift"&&M.preventDefault(),!M.repeat&&!g.has(A)&&(g.add(A),m("keyboard"),f());return}if(Object.hasOwn(Xd,A)){let S=Xd[A];M.preventDefault(),(!M.repeat||["in","out","prev","next"].includes(S))&&(m("keyboard"),y(S))}}}),document.addEventListener("keyup",M=>{g.delete(M.key.toLowerCase())&&f()}),a.onpointerdown=M=>{M.button!==0||n()||x.size>=2||(a.setPointerCapture(M.pointerId),x.set(M.pointerId,[M.clientX,M.clientY]))};function _(){let[M,A]=[...x.values()],C=a.getBoundingClientRect();return{span:Math.hypot(M[0]-A[0],M[1]-A[1]),x:(M[0]+A[0]-C.width)*.5-C.left,y:(M[1]+A[1]-C.height)*.5-C.top}}a.onpointermove=M=>{if(!x.has(M.pointerId))return;let[A,C]=x.get(M.pointerId),S=x.size===2?_():null;x.set(M.pointerId,[M.clientX,M.clientY]);let b=a.clientHeight;if(!(b<1)){if(S){let I=_(),U=i.lens;S.span>5&&I.span>5&&t(U*I.span/S.span);let V=i.lens/U;i.move(e(),(I.x-S.x*V)/b,(I.y-S.y*V)/b)}else i.move(e(),(M.clientX-A)/b,(M.clientY-C)/b);s()}},a.onlostpointercapture=a.onpointercancel=a.onpointerup=M=>x.delete(M.pointerId),a.addEventListener("wheel",M=>{if(n()||M.ctrlKey||M.metaKey)return;M.preventDefault(),m("mouse");let A=M.deltaMode===1?16:M.deltaMode===2?340:1;t(i.lens*Math.exp(-Math.max(-.5,Math.min(.5,M.deltaY*A*.0013))))},{passive:!1}),o.oninput=()=>t(o.valueAsNumber),Ts("out").onclick=()=>t(i.lens/1.17),Ts("in").onclick=()=>t(i.lens*1.17);function T(M){let A=E_();if(!A){c!==-1&&(l=[0,0],c=-1,d=!1,h=[],f(),u==="pad"&&m(p));return}c!==A.index&&(c=A.index,d=!1,h=[],l=[0,0],f());let C=B=>Math.min(1,Math.max(-1,A.axes[B]||0)),S=[C(2),C(3)],b=Math.hypot(...S)>.15,I=(A.buttons[7]?.value||0)-(A.buttons[6]?.value||0),U=A.buttons.map(B=>B.pressed);if(!d){!b&&Math.abs(I)<.08&&!U.some(Boolean)&&(d=!0);return}let V=U.findIndex((B,W)=>B&&!h[W]);h=U;let D=Wd();V!==-1&&(m("pad"),D?(T_(D,V),D.open||v()):Yd[V]&&y(Yd[V]),!d)||D||((b||Math.abs(I)>.08)&&m("pad"),(b||Math.hypot(...l)>.15)&&(S[0]!==l[0]||S[1]!==l[1])&&(l=S,f()),Math.abs(I)>.08&&t(i.lens*Math.exp(I*M*.00113)))}return m(matchMedia("(pointer:coarse)").matches?"touch":"mouse"),{neutral:v,poll:T,moving:()=>g.size>0||Math.hypot(...l)>.15,get mode(){return u}}}function Jd(i,{period:e=null,limit:t=4096}={}){if(!Array.isArray(i)||!Number.isSafeInteger(t)||t<1||e!==null&&(!Number.isFinite(e)||e<=0))throw RangeError("Invalid timeline");let n=new Set,s=i.map(({id:h,at:d},u)=>{if(typeof h!="string"||!h.length||n.has(h)||!Number.isFinite(d)||e!==null&&(d<0||d>=e))throw RangeError("Use distinct IDs and valid positions");return n.add(h),{id:h,at:d,order:u}}),r=(h,d)=>h.at-d.at||h.order-d.order,o=s.slice().sort(r),a=s.slice().sort((h,d)=>d.at-h.at||h.order-d.order),l=2**51;function c(h,d){if(![h,d,d-h].every(Number.isFinite))throw RangeError("Invalid interval");if(h===d||!s.length)return[];let u=d>h?1:-1,p=e===null?0:Math.floor(h/e)-u,g=e===null?0:Math.floor(d/e)+u;if(Math.max(Math.abs(p),Math.abs(g))>=l)throw RangeError("Rebase the timeline");if((Math.abs(g-p)-3)*s.length>t)throw RangeError("Too many events");let x=[],m=u>0?o:a;for(let f=p;u*(g-f)>=0;f+=u){let v=f||0,y=e===null?0:v*e,_=null;for(let T of m){let M=y+T.at;if(!Number.isFinite(M)||_&&T.at!==_.at&&M===y+_.at||e!==null&&(T.at!==0&&M===y||M>=(v+1)*e))throw RangeError("Insufficient precision. Rebase or use integer ticks.");if(_=T,!(u*(M-h)<=0||u*(M-d)>0)){if(x.length===t)throw RangeError("Too many events");x.push({id:T.id,at:M,lap:v,direction:u,fraction:(M-h)/(d-h)})}}}return x}return{between:c}}var bl=[{id:"entry",at:At+.175},{id:"exit",at:At+.322},{id:"perch",at:At+Jt}],$d=An(At+Jt).pulse;for(let i=Math.ceil(-mr*Jt+$d);i<=0;i++){let e=At+Jt+(i+.292-$d)/mr;An(e).spread>=.6&&bl.push({id:"wing"+i,at:e})}bl.sort((i,e)=>i.at-e.at);var A_=Jd(bl);function Kd(i,e){if(i>=e||e-i>.15)return[];let t=A_.between(i,e),n=t.findLastIndex(s=>s.id.startsWith("wing"));return t.filter((s,r)=>!s.id.startsWith("wing")||r===n)}var Da=Math.PI*2;function jd(i,e){if(!i.startsWith("wing"))return{kind:i,salt:0,gain:1};let t=An(e),n=Math.hypot(t.z,t.x*.75)/1e3;return{kind:"wing",salt:Math.abs(Number(i.slice(4)))%7,gain:t.spread*(.64+.14*Math.sin(17*e))/(1+1.9*n)}}function C_(i,e,t=0){if(!(i>0&&i<32)||!Number.isInteger(e)||e<8e3||e>384e3)throw RangeError("Invalid sound length or rate");let n=(t+28518)*19283;function s(c=0,h=1){return n=Math.imul(n,1664525)+1013904223>>>0,c+(h-c)*n/4294967296}let r=new Float32Array(Math.round(e*i));function o(c,h,d,u,p,g,x,m=1.6){let f=Math.round(c*e),v=Math.round(h*e),y=0,_=0,T=1/g,M=Math.tan(Math.PI*Math.min(.38,d/e)),A=Math.tan(Math.PI*Math.min(.38,u/e));for(let C=0;C<v&&f+C<r.length;C++){let S=C/v,b=M+(A-M)*S,I=2*s()-1,U=(_+b*(I-y))/(1+b*(b+T)),V=y+b*U;_=2*U-_,y=2*V-y;let D=S/x,B=(D*Math.exp(1-D))**m*(1-S*S)**2;r[f+C]+=p*T*U*B}}function a(c,h,d,u,p=.24){let g=Math.round(c*e),x=Math.min(g+Math.ceil(7*u*e),r.length),m=Da*Math.min(.3*e,h),f=0;for(let v=g;v<x;v++){let y=(v-g)/(e*u),_=Math.exp(-y);f+=m*(1+p*(1-_))/e,r[v]+=d*_*(1-_**8)*Math.sin(f)}}function l(c){let h=1e-12;for(let d=0;d<r.length;d++)r[d]*=Math.min(1,d/(e*5e-4),(r.length-1-d)/(.006*e)),h=Math.max(h,Math.abs(r[d]));for(let d=0;d<r.length;d++)r[d]*=c/h;return r}return{out:r,random:s,air:o,bubble:a,finish:l}}function Qd(i,e,t=0){let n={wing:.16,entry:.63,exit:.79,perch:.146,shutter:.18}[i],{random:s,air:r,bubble:o,finish:a}=C_(n,e,t+i.length);if(i==="entry"||i==="exit"){let l=i==="exit",c=l?.23:.141;r(0,.29,560,119,.387,1.06,.091),r(.002,.42,277,90,.666,1.57,.12),r(.003,.26,3100,690,.196,1.19,.133),r(.006,.29,6440,1510,.065,1,.14);for(let h=0;h<(l?136:87);h++){let d=.002+(.3+c)*s()**2.8,u=s(550,3290),p=Math.exp(-d/(1.55*c));r(d,s(.009,.07),u,u*.58,.063*p,1.89,.18);let g=410+4200*s()**2;o(d+s(.002,.014),g,p*s(.018,.088),72e-5+1.8/g,s(.082,.218))}for(let h=0;h<(l?12:8);h++){let d=c+s(0,.38);o(d,s(870,2850),s(.015,.039),s(.0017,.0043),s(.12,.29))}return r(.021,n-.021,1750,480,.12,1.5,.233),r(.026,n-.044,3670,610,.06,1.86,.168),a(l?.415:.318)}if(i==="wing"){let l=s(.88,1.14);return r(0,.147,317*l,83,.93,1.07,s(.19,.29),1.76),r(.002,.118,813*l,215,.15,.87,.29),r(.007,.102,2770,715,.026,1.083,s(.23,.41)),r(.015,.145,141,274,.51,1.3,.38,1.567),a(.087)}if(i==="perch"){for(let l of[0,.008,.021])r(l,.088,706,375,.6,1.4,.027),r(l,.044,3423,1810,.28,1.33,.027);return r(.004,.135,299,210,.97,2.5,.04),a(.19)}for(let[l,c]of[[0,1],[.012,.35],[.061,.81],[.073,.22]])r(l,.051,2496,1271,.76*c,1.54,.039),r(l,.094,521,395,.93*c,2.7,.032),r(l+.002,.032,5431,3390,.51*c,2.6,.032),o(l,1010*c+317,.25*c,.004,-.032),o(l,211,.163*c,.006,0);return a(.49)}function ef(i=22050,e=6.4,t=8){let n=Math.round(i*e),s=Math.round(i*.95),r=new Float32Array(n),o=r.slice(),a=37057+t,l=()=>(a=Math.imul(a,1664525)+1013904223>>>0,a/2147483648-1),c=(h,d,u,p,g)=>{let x=1-Math.exp(-Da*h/i),m=1-Math.exp(-Da*d/i),f=u*Math.sqrt(1-p),v=u*Math.sqrt(1+p),y=0,_=0,T=0,M=g*Da/n,A=l()*Math.PI;for(let C=-s;C<n+s;C++){let S=l();if(y+=(S-y)*x,_+=(S-_)*m,(C&127)===0&&(T+=(l()-T)*.028),C<0)continue;let b=C%n,I=b<s?C<n?b/s:1-b/s:1,U=(_-y)*(1+T+Math.sin(M*C+A)*.24)*Math.sqrt(I);r[b]+=U*f,o[b]+=U*v}};return c(82,340,.018,.05,2),c(236,1680,.0048,-.85,1),c(360,2930,.0039,.85,3),c(1880,6600,.0012,-.55,4),[r,o]}function R_(i){let e=new Map;for(let t of["entry","exit","perch","shutter","wing0","wing1","wing2","wing3","wing4","wing5","wing6"]){let n=t.startsWith("wing"),s=Qd(n?"wing":t,i.sampleRate,n?Number(t.slice(4)):0),r=i.createBuffer(1,s.length,i.sampleRate);r.getChannelData(0).set(s),e.set(t,r)}return t=>e.get(t)}function tf(){let i,e,t,n,s,r=!1,o=new Set,a=0;async function l(u){let p=++a;if(u){if(!i){i=new AudioContext,e=i.createGain(),e.gain.value=0,e.connect(i.destination),t=R_(i);let g=ef();s=i.createBuffer(2,g[0].length,22050),g.forEach((x,m)=>s.getChannelData(m).set(x))}if(await i.resume(),p!==a)return}i&&e.gain.setTargetAtTime(u?.55:0,i.currentTime,.004),r=u,u||d()}function c(u,p){if(!r)return;let g=jd(u,p),x=i.createBufferSource();x.buffer=t(g.kind==="wing"?"wing"+g.salt:g.kind);let m=i.createGain();m.gain.value=g.gain,x.connect(m).connect(e);let f={source:x,gain:m};o.add(f),x.onended=()=>{o.delete(f),x.disconnect(),m.disconnect()},x.start()}function h(){if(n)return;let u=i.createBufferSource();u.buffer=s,u.loop=!0;let p=i.createGain();p.gain.value=0,p.gain.setTargetAtTime(1,i.currentTime,.22),u.connect(p).connect(e),n={source:u,gain:p},o.add(n),u.onended=()=>{u.disconnect(),p.disconnect()},u.start()}function d(){for(let{source:u,gain:p}of o)p.gain.setTargetAtTime(0,i.currentTime,.003),u.stop(i.currentTime+.021);o.clear(),n=null}return{toggle:l,reset:d,click(){c("shutter")},motion(u,p){if(!(!r||p<=u||p-u>.15)){h();for(let g of Kd(u,p))c(g.id,g.at)}},get enabled(){return r}}}var Te=i=>document.getElementById(i);function si(i,e){let t=Te(i);t.textContent!==e&&(t.textContent=e)}var nf=(i,e)=>Te(i).querySelector("use").setAttribute("href","#i-"+e),Ua=(i,e)=>Te(i).setAttribute("aria-pressed",String(e)),$t=Te("scene"),Xi=Te("manual"),za=Te("book"),Tl=new URLSearchParams(location.search),Cs=Tl.has("test"),af=Cs&&Tl.has("sync");function El(i,e=!1){try{return JSON.parse(localStorage.getItem("reedlight-"+i))??e}catch{return e}}function Sl(i,e){try{localStorage.setItem("reedlight-"+i,JSON.stringify(e))}catch{}}var Rs,wl,mn,yr,Al=!0,I_=0,Oa=null,Cl=null,Wi=0,sf=Promise.resolve(),cn=Gd(P_,Il,()=>Wi),qi=Vd(),Ln=tf(),cf=Hd(af||Cs&&Tl.has("direct")),Is=El("steady",matchMedia("(prefers-reduced-motion: reduce)").matches),vi=El("lite",!1),As=El("grid",!1),an=Is,Ps=!1,Pn=null,Mr=.1,ka=!1,Fa=!1,lf=0,hf=0,uf=0,Yi=null,br=0,gn=()=>Cs?uf:performance.now(),Rl=()=>Xi.open||za.open,Va=()=>!ka||Fa||document.hidden,ii=()=>{Al=!0},df=()=>Rn.filter(i=>!i.extra&&cn.has(i.key)).length;function Il(i=!1){i&&(Pn=Oa=Cl=null,ff()),(!Pn||cn.has(Pn))&&(Pn=Rn.find(n=>!cn.has(n.key))?.key||null);let e=_i(Pn);si("index",e?e.extra?"Bonus shot":"Field note 0"+(Rn.indexOf(e)+1):"Complete set"),si("assignment",e?.name||"Free study"),si("brief",e?.brief||"Try a new angle or save your contact sheet in the journal.");let t=df()+" / "+Pd;si("tally",t),Te("album").setAttribute("aria-label","Field journal, "+t+" complete"),Te("app").dataset.goal=Pn||"free",ii()}function P_(i){Pn=i,Il(),Sr("Now tracking")}function ff(){br=0;let i=Te("feedback");i.replaceChildren(),delete i.dataset.type}function Sr(i,e="info"){let t=Te("feedback");t.dataset.type=e;let n=document.createElement("span");n.className="assist",n.textContent=". "+Te("assignment").textContent+". "+Te("brief").textContent,t.replaceChildren(i,n),br=gn()+2350}function wr(i,e){Te("feedback").dataset.type="detail";let t=document.createElement("strong");t.textContent=i,Te("feedback").replaceChildren(t," "+e),br=gn()+2350}function Es(){Ua("pause",an),Ua("slow",Ps),Ua("guides",As),Ua("audio",Ln.enabled);let i=an?"Resume":"Freeze";Te("pause").setAttribute("aria-label",i+" time"),Te("pause").querySelector("span").textContent=i,nf("pause",an?"play":"pause"),nf("audio",Ln.enabled?"on":"off"),Te("timeline").hidden=!an,Te("thirds").hidden=!As,Te("grid-pref").checked=As,Te("app").toggleAttribute("data-still",an),Te("steady").checked=Is,Te("lite").checked=vi,ii()}function L_(i){qi.set(gn(),i),ii()}function Ba(i){Mr=Vn(i),ii()}var pf=()=>Math.min(Math.round(Mr*1e3),fn*1e3-1);function Na(i){let e=fn*1e3;Ba((pf()+i+e)%e/1e3)}function Gi(){yr?.neutral(),Ln.reset(),Yi=null}function D_(){Gi(),Xi.showModal(),Xi.scrollTop=0}function U_(){Gi(),cn.show()}function N_(){if(!mn||Va()||Rl())return;if(cn.stats().clearing){Sr("Clearing journal");return}if(Wi+cn.stats().active>=4){wr("Saving photos","Wait for the current burst to finish.");return}let i=mn,e=Pn,t=cf.copy($t),s=af||Cs&&$t.dataset.immediate==="true"?gl(Rs,wl.read(i.id),i.id):wl.read(i.id,!0),r=Promise.all([t,s]).catch(()=>null);Wi++,Te("pending").hidden=!1,Ln.click(),!Is&&gn()>=rf&&(Te("flash").hidden=matchMedia("(prefers-reduced-motion: reduce)").matches,rf=gn()+400),sf=sf.then(async()=>{let o=await r;if(!o?.[0])throw Error("Photo unavailable");F_(i,e,o[0],o[1])}).catch(()=>wr("Photo unavailable","Try another frame or use lighter rendering.")).finally(()=>{Wi--,Te("pending").hidden=Wi===0,za.open&&cn.paint()})}function F_(i,e,t,n){let s=Ld(i.state,n,e);Cl=n,Oa={...s,id:i.id,pose:i.pose,time:i.time,width:n.width,height:n.height},cn.capture(Oa,t)?Sr(s.headline+" added","success"):s.key?Sr(s.headline+" on file"):wr(s.headline,s.hint)}var rf=0;function O_(){yr=Zd({controls:qi,clock:gn,zoom:L_,blocked:Va,dirty:ii,frozen:()=>an});for(let i of[za,Xi]){new MutationObserver(()=>{i.open||Gi()}).observe(i,{attributes:!0,attributeFilter:["open"]});for(let e of i.querySelectorAll(".close"))e.onclick=()=>i.close()}Te("last").onclick=Te("album").onclick=U_,Te("help").onclick=D_,Te("snap").onclick=N_,Te("flash").onanimationend=()=>Te("flash").hidden=!0,Te("home").onclick=()=>{Xi.open&&Xi.close(),Gi(),qi.reset(gn()),ii()},Te("find").onclick=()=>{mn&&(qi.point(gn(),mn.mark.center),ii())},Te("pause").onclick=()=>{an=!an,an&&(Na(0),Ln.reset()),Yi=null,Es()},Te("slow").onclick=()=>{Ps=!Ps,Yi=null,Es()},Te("guides").onclick=()=>{Sl("grid",As=!As),Es()},Te("grid-pref").onchange=Te("guides").onclick,Te("steady").onchange=i=>{Sl("steady",Is=i.target.checked),Is&&(an=!0,Ln.reset(),Na(0)),Te("flash").hidden=!0,Es()},Te("lite").onchange=i=>{Sl("lite",vi=i.target.checked),ii()},Te("position").oninput=i=>Ba(i.target.valueAsNumber/1e3),Te("jump").onclick=()=>{Ba(_i(Pn)?.seek??7.52),Sr("Near the action")},Te("prev").onclick=()=>Na(-10),Te("next").onclick=()=>Na(10),Te("audio").onclick=async()=>{try{await Ln.toggle(!Ln.enabled),Es(),Ln.enabled&&wr("Sound on","Shutter, wings and water.")}catch{wr("Sound unavailable","You can play without audio.")}},window.addEventListener("blur",()=>{Fa=!0,Gi()}),window.addEventListener("focus",()=>{Fa=!1,Gi()}),document.addEventListener("visibilitychange",()=>{document.hidden||(Fa=!1),Gi()}),window.addEventListener("resize",ii),$t.addEventListener("webglcontextlost",i=>{i.preventDefault(),Pl("The graphics context was lost. Reload to reopen the camera.")}),$t.addEventListener("webglcontextrestored",()=>location.reload())}var of;function B_(){let i=Math.max(1,$t.clientWidth),e=Math.max(1,$t.clientHeight);lf=i,hf=e;let t=Math.min(vi?1:Math.min(1.6,devicePixelRatio),Math.sqrt((vi?51e4:236e4)/(i*e)),4096/i,4096/e),n=Math.max(1,Math.round(i*t)),s=Math.max(1,Math.round(e*t));($t.width!==n||$t.height!==s||!mn||of!==vi)&&(of=vi,Rs.size(n,s,void 0,vi?"center":"border"),qi.set(gn(),qi.lens,n/s))}function mf(){B_();let i=qi.apply(Rs.camera,gn()),{mark:e,state:t}=Rs.draw(Mr);mn={time:t.clock,pose:i,state:t,mark:e,id:++I_},Al=!1;let n=Math.round(i.lens),s=pf();Te("position").valueAsNumber!==s&&(Te("position").value=s),Te("lens").valueAsNumber!==n&&(Te("lens").value=n),si("focal",n+" mm"),si("moment",(s/1e3).toFixed(3)+" s"),Te("lens").setAttribute("aria-valuetext",n+" millimeters"),Te("position").setAttribute("aria-valuetext",(s/1e3).toFixed(3)+" seconds"),si("now",an?"Frozen":Ps?"¼ speed":t.action==="watch"?"":t.action),si("hint",Dd(t,Pn))}function gf(i){if(!Va()&&(yr.poll(i),!Rl())){if(br&&gn()>br&&ff(),!an&&i){let e=Mr+i*(Ps?25e-5:.001);Ln.motion(Mr,e),Ba(e)}(Al||yr.moving()||$t.clientWidth!==lf||$t.clientHeight!==hf)&&mf()}}function xf(){if(!ka)return;let i=gn(),e=Yi===null?0:Math.max(0,Math.min(100,i-Yi));Yi=i,gf(e),requestAnimationFrame(xf)}function z_(){let i=cn.last();return JSON.stringify({page:document.body.dataset.page,dialog:za.open?"journal":Xi.open?"controls":null,frame:mn?.id,time:mn?.time,action:mn?.state.action,axes:"millimeters, +Y up, +X right, +Z toward the camera. Yaw right, pitch down in degrees.",eye:mn?.mark.a.toArray(),center:mn?.mark.center.toArray(),pose:mn?.pose,buffer:[$t.width,$t.height],still:an,slow:Ps,grid:As,mode:yr?.mode,steady:Is,lite:vi,goal:Pn,count:df(),found:cn.remember(),sound:Ln.enabled,active:!Va()&&!Rl(),pending:Wi,storage:{...cn.stats(),active:cn.stats().active+Wi},writer:cf.path,result:Oa,metrics:Cl,latest:i?{time:i.time,key:i.key,ready:!!i.url}:null})}function Pl(i){ka=!1,document.body.dataset.page="unavailable",Te("wait").hidden=Te("fallback").hidden=!1,si("wait-note",i)}async function k_(){let i=cn.load();if(!$t.getContext("webgl2",{antialias:!1,preserveDrawingBuffer:!0}))return Pl("This camera needs WebGL 2. Explore the recorded pairs instead.");let e=new xa({canvas:$t,antialias:!1,preserveDrawingBuffer:!0});Rs=Td(e,wd),wl=Cd(Rs),await i,O_(),Il(),Es(),mf(),ka=!0,document.body.dataset.page="camera",Te("wait").hidden=!0,window.render_game_to_text=z_,window.advanceTime=t=>{!Number.isFinite(t)||t<0||(Cs&&(uf+=t),gf(t),Yi=null)},Cs||requestAnimationFrame(xf)}k_().catch(i=>{console.error(i),Pl("The camera could not start. Try reloading or using a browser with WebGL 2.")});
