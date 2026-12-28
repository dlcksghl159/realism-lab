/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) | Meshoptimizer (../play/MESHOPT-LICENSE.txt) */
var ih=0,Ac=1,sh=2;var Rc=1,rh=2,Cn=3,Hn=0,Pt=1,bt=2,qn=0,yi=1,Cc=2,Pc=3,Ic=4,ya=5,An=100,ah=101,oh=102,ch=103,lh=104,_a=200,Ri=201,hh=202,uh=203,rs=204,as=205,dh=206,fh=207,ph=208,mh=209,gh=210,bh=211,xh=212,vh=213,yh=214,Ma=0,wa=1,Sa=2,_i=3,Ta=4,Ea=5,Aa=6,Ra=7,Dc=0,_h=1,Mh=2,Xn=0,wh=1,Sh=2,Th=3,Eh=4,Ah=5,Rh=6,Ch=7;var Lc=300,Ci=301,Pi=302,Ca=303,Pa=304,or=306,os=1e3,si=1001,$r=1002,Rt=1003,Ph=1004;var cr=1005;var Ct=1006,Ia=1007;var Pn=1008;var dn=1009,Fc=1010,Uc=1011,gs=1012,Da=1013,jt=1014,In=1015,li=1016,La=1017,Fa=1018,bs=1020,Nc=35902,kc=35899,Oc=1021,zc=1022,fn=1023,cs=1026,xs=1027,lr=1028,Ua=1029,Bc=1030,Na=1031;var ka=1033,hr=33776,ur=33777,dr=33778,fr=33779,Oa=35840,za=35841,Ba=35842,Va=35843,Ga=36196,Ha=37492,Wa=37496,qa=37808,Xa=37809,ja=37810,Ya=37811,Ka=37812,Ja=37813,Za=37814,$a=37815,Qa=37816,eo=37817,to=37818,no=37819,io=37820,so=37821,ro=36492,ao=36494,oo=36495,co=36283,lo=36284,ho=36285,uo=36286;var Ws=2300,Qr=2301,Jr=2302,Mc=2400,wc=2401,Sc=2402;var Ih=3200,Dh=3201;var Lh=0,Fh=1,jn="",en="srgb",Mi="srgb-linear",qs="linear",$e="srgb";var xi=7680;var Tc=519,Uh=512,Nh=513,kh=514,pr=515,Oh=516,zh=517,Bh=518,Vh=519,ea=35044,vs=35048;var Vc="300 es",vn=2e3,Xs=2001;var Wn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Dt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Qo=Math.PI/180,ta=180/Math.PI;function ri(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Dt[i&255]+Dt[i>>8&255]+Dt[i>>16&255]+Dt[i>>24&255]+"-"+Dt[e&255]+Dt[e>>8&255]+"-"+Dt[e>>16&15|64]+Dt[e>>24&255]+"-"+Dt[t&63|128]+Dt[t>>8&255]+"-"+Dt[t>>16&255]+Dt[t>>24&255]+Dt[n&255]+Dt[n>>8&255]+Dt[n>>16&255]+Dt[n>>24&255]).toLowerCase()}function qe(i,e,t){return Math.max(e,Math.min(t,i))}function jd(i,e){return(i%e+e)%e}function ec(i,e,t){return(1-t)*i+t*e}function En(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function et(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Ke=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},gt=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],u=n[s+2],h=n[s+3],d=r[a+0],p=r[a+1],g=r[a+2],b=r[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h;return}if(o===1){e[t+0]=d,e[t+1]=p,e[t+2]=g,e[t+3]=b;return}if(h!==b||c!==d||l!==p||u!==g){let m=1-o,f=c*d+l*p+u*g+h*b,x=f>=0?1:-1,y=1-f*f;if(y>Number.EPSILON){let E=Math.sqrt(y),A=Math.atan2(E,f*x);m=Math.sin(m*A)/E,o=Math.sin(o*A)/E}let v=o*x;if(c=c*m+d*v,l=l*m+p*v,u=u*m+g*v,h=h*m+b*v,m===1-o){let E=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=E,l*=E,u*=E,h*=E}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],u=n[s+3],h=r[a],d=r[a+1],p=r[a+2],g=r[a+3];return e[t]=o*g+u*h+c*p-l*d,e[t+1]=c*g+u*d+l*h-o*p,e[t+2]=l*g+u*p+o*d-c*h,e[t+3]=u*g-o*h-c*d-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),u=o(s/2),h=o(r/2),d=c(n/2),p=c(s/2),g=c(r/2);switch(a){case"XYZ":this._x=d*u*h+l*p*g,this._y=l*p*h-d*u*g,this._z=l*u*g+d*p*h,this._w=l*u*h-d*p*g;break;case"YXZ":this._x=d*u*h+l*p*g,this._y=l*p*h-d*u*g,this._z=l*u*g-d*p*h,this._w=l*u*h+d*p*g;break;case"ZXY":this._x=d*u*h-l*p*g,this._y=l*p*h+d*u*g,this._z=l*u*g+d*p*h,this._w=l*u*h-d*p*g;break;case"ZYX":this._x=d*u*h-l*p*g,this._y=l*p*h+d*u*g,this._z=l*u*g-d*p*h,this._w=l*u*h+d*p*g;break;case"YZX":this._x=d*u*h+l*p*g,this._y=l*p*h+d*u*g,this._z=l*u*g-d*p*h,this._w=l*u*h-d*p*g;break;case"XZY":this._x=d*u*h-l*p*g,this._y=l*p*h-d*u*g,this._z=l*u*g+d*p*h,this._w=l*u*h+d*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],u=t[6],h=t[10],d=n+o+h;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(u-c)*p,this._y=(r-l)*p,this._z=(a-s)*p}else if(n>o&&n>h){let p=2*Math.sqrt(1+n-o-h);this._w=(u-c)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+l)/p}else if(o>h){let p=2*Math.sqrt(1+o-n-h);this._w=(r-l)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(c+u)/p}else{let p=2*Math.sqrt(1+h-n-o);this._w=(a-s)/p,this._x=(r+l)/p,this._y=(c+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(qe(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+a*o+s*l-r*c,this._y=s*u+a*c+r*o-n*l,this._z=r*u+a*l+n*c-s*o,this._w=a*u-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let c=1-o*o;if(c<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,o),h=Math.sin((1-t)*u)/l,d=Math.sin(t*u)/l;return this._w=a*h+this._w*d,this._x=n*h+this._x*d,this._y=s*h+this._y*d,this._z=r*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Bl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Bl.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),u=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+c*l+a*h-o*u,this.y=n+c*u+o*l-r*h,this.z=s+c*h+r*u-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this.z=qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this.z=qe(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return tc.copy(this).projectOnVector(e),this.sub(tc)}reflect(e){return this.sub(tc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},tc=new D,Bl=new gt,ze=class i{constructor(e,t,n,s,r,a,o,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=c,u[6]=n,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],u=n[4],h=n[7],d=n[2],p=n[5],g=n[8],b=s[0],m=s[3],f=s[6],x=s[1],y=s[4],v=s[7],E=s[2],A=s[5],M=s[8];return r[0]=a*b+o*x+c*E,r[3]=a*m+o*y+c*A,r[6]=a*f+o*v+c*M,r[1]=l*b+u*x+h*E,r[4]=l*m+u*y+h*A,r[7]=l*f+u*v+h*M,r[2]=d*b+p*x+g*E,r[5]=d*m+p*y+g*A,r[8]=d*f+p*v+g*M,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8];return t*a*u-t*o*l-n*r*u+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=u*a-o*l,d=o*c-u*r,p=l*r-a*c,g=t*h+n*d+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let b=1/g;return e[0]=h*b,e[1]=(s*l-u*n)*b,e[2]=(o*n-s*a)*b,e[3]=d*b,e[4]=(u*t-s*c)*b,e[5]=(s*r-o*t)*b,e[6]=p*b,e[7]=(n*c-l*t)*b,e[8]=(a*t-n*r)*b,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(nc.makeScale(e,t)),this}rotate(e){return this.premultiply(nc.makeRotation(-e)),this}translate(e,t){return this.premultiply(nc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},nc=new ze;function Gc(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function ls(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Gh(){let i=ls("canvas");return i.style.display="block",i}var Vl={};function hs(i){i in Vl||(Vl[i]=!0,console.warn(i))}function Hh(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Gl=new ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Hl=new ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Yd(){let i={enabled:!0,workingColorSpace:Mi,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===$e&&(s.r=Gn(s.r),s.g=Gn(s.g),s.b=Gn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===$e&&(s.r=ss(s.r),s.g=ss(s.g),s.b=ss(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===jn?qs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return hs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return hs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Mi]:{primaries:e,whitePoint:n,transfer:qs,toXYZ:Gl,fromXYZ:Hl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:en},outputColorSpaceConfig:{drawingBufferColorSpace:en}},[en]:{primaries:e,whitePoint:n,transfer:$e,toXYZ:Gl,fromXYZ:Hl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:en}}}),i}var Ye=Yd();function Gn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ss(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var qi,na=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{qi===void 0&&(qi=ls("canvas")),qi.width=e.width,qi.height=e.height;let s=qi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=qi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ls("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Gn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Gn(t[n]/255)*255):t[n]=Gn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Kd=0,us=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Kd++}),this.uuid=ri(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(ic(s[a].image)):r.push(ic(s[a]))}else r=ic(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function ic(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?na.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Jd=0,sc=new D,qt=class i extends Wn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=si,s=si,r=Ct,a=Pn,o=fn,c=dn,l=i.DEFAULT_ANISOTROPY,u=jn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Jd++}),this.uuid=ri(),this.name="",this.source=new us(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Ke(0,0),this.repeat=new Ke(1,1),this.center=new Ke(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ze,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(sc).x}get height(){return this.source.getSize(sc).y}get depth(){return this.source.getSize(sc).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Lc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case os:e.x=e.x-Math.floor(e.x);break;case si:e.x=e.x<0?0:1;break;case $r:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case os:e.y=e.y-Math.floor(e.y);break;case si:e.y=e.y<0?0:1;break;case $r:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};qt.DEFAULT_IMAGE=null;qt.DEFAULT_MAPPING=Lc;qt.DEFAULT_ANISOTROPY=1;var st=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],u=c[4],h=c[8],d=c[1],p=c[5],g=c[9],b=c[2],m=c[6],f=c[10];if(Math.abs(u-d)<.01&&Math.abs(h-b)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+b)<.1&&Math.abs(g+m)<.1&&Math.abs(l+p+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(l+1)/2,v=(p+1)/2,E=(f+1)/2,A=(u+d)/4,M=(h+b)/4,C=(g+m)/4;return y>v&&y>E?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=A/n,r=M/n):v>E?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=A/s,r=C/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=M/r,s=C/r),this.set(n,s,r,t),this}let x=Math.sqrt((m-g)*(m-g)+(h-b)*(h-b)+(d-u)*(d-u));return Math.abs(x)<.001&&(x=1),this.x=(m-g)/x,this.y=(h-b)/x,this.z=(d-u)/x,this.w=Math.acos((l+p+f-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this.z=qe(this.z,e.z,t.z),this.w=qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this.z=qe(this.z,e,t),this.w=qe(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ia=class extends Wn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ct,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new st(0,0,e,t),this.scissorTest=!1,this.viewport=new st(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new qt(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:Ct,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new us(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ft=class extends ia{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},js=class extends qt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Rt,this.minFilter=Rt,this.wrapR=si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var sa=class extends qt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Rt,this.minFilter=Rt,this.wrapR=si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ai=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(gn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(gn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=gn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,gn):gn.fromBufferAttribute(r,a),gn.applyMatrix4(e.matrixWorld),this.expandByPoint(gn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Dr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Dr.copy(n.boundingBox)),Dr.applyMatrix4(e.matrixWorld),this.union(Dr)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,gn),gn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Bs),Lr.subVectors(this.max,Bs),Xi.subVectors(e.a,Bs),ji.subVectors(e.b,Bs),Yi.subVectors(e.c,Bs),Zn.subVectors(ji,Xi),$n.subVectors(Yi,ji),pi.subVectors(Xi,Yi);let t=[0,-Zn.z,Zn.y,0,-$n.z,$n.y,0,-pi.z,pi.y,Zn.z,0,-Zn.x,$n.z,0,-$n.x,pi.z,0,-pi.x,-Zn.y,Zn.x,0,-$n.y,$n.x,0,-pi.y,pi.x,0];return!rc(t,Xi,ji,Yi,Lr)||(t=[1,0,0,0,1,0,0,0,1],!rc(t,Xi,ji,Yi,Lr))?!1:(Fr.crossVectors(Zn,$n),t=[Fr.x,Fr.y,Fr.z],rc(t,Xi,ji,Yi,Lr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,gn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(gn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(kn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},kn=[new D,new D,new D,new D,new D,new D,new D,new D],gn=new D,Dr=new ai,Xi=new D,ji=new D,Yi=new D,Zn=new D,$n=new D,pi=new D,Bs=new D,Lr=new D,Fr=new D,mi=new D;function rc(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){mi.fromArray(i,r);let o=s.x*Math.abs(mi.x)+s.y*Math.abs(mi.y)+s.z*Math.abs(mi.z),c=e.dot(mi),l=t.dot(mi),u=n.dot(mi);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}var Zd=new ai,Vs=new D,ac=new D,ds=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Zd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Vs.subVectors(e,this.center);let t=Vs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Vs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ac.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Vs.copy(e.center).add(ac)),this.expandByPoint(Vs.copy(e.center).sub(ac))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},On=new D,oc=new D,Ur=new D,Qn=new D,cc=new D,Nr=new D,lc=new D,ra=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,On)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=On.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(On.copy(this.origin).addScaledVector(this.direction,t),On.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){oc.copy(e).add(t).multiplyScalar(.5),Ur.copy(t).sub(e).normalize(),Qn.copy(this.origin).sub(oc);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Ur),o=Qn.dot(this.direction),c=-Qn.dot(Ur),l=Qn.lengthSq(),u=Math.abs(1-a*a),h,d,p,g;if(u>0)if(h=a*c-o,d=a*o-c,g=r*u,h>=0)if(d>=-g)if(d<=g){let b=1/u;h*=b,d*=b,p=h*(h+a*d+2*o)+d*(a*h+d+2*c)+l}else d=r,h=Math.max(0,-(a*d+o)),p=-h*h+d*(d+2*c)+l;else d=-r,h=Math.max(0,-(a*d+o)),p=-h*h+d*(d+2*c)+l;else d<=-g?(h=Math.max(0,-(-a*r+o)),d=h>0?-r:Math.min(Math.max(-r,-c),r),p=-h*h+d*(d+2*c)+l):d<=g?(h=0,d=Math.min(Math.max(-r,-c),r),p=d*(d+2*c)+l):(h=Math.max(0,-(a*r+o)),d=h>0?r:Math.min(Math.max(-r,-c),r),p=-h*h+d*(d+2*c)+l);else d=a>0?-r:r,h=Math.max(0,-(a*d+o)),p=-h*h+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(oc).addScaledVector(Ur,d),p}intersectSphere(e,t){On.subVectors(e.center,this.origin);let n=On.dot(this.direction),s=On.dot(On)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),u>=0?(r=(e.min.y-d.y)*u,a=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,a=(e.min.y-d.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-d.z)*h,c=(e.max.z-d.z)*h):(o=(e.max.z-d.z)*h,c=(e.min.z-d.z)*h),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,On)!==null}intersectTriangle(e,t,n,s,r){cc.subVectors(t,e),Nr.subVectors(n,e),lc.crossVectors(cc,Nr);let a=this.direction.dot(lc),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Qn.subVectors(this.origin,e);let c=o*this.direction.dot(Nr.crossVectors(Qn,Nr));if(c<0)return null;let l=o*this.direction.dot(cc.cross(Qn));if(l<0||c+l>a)return null;let u=-o*Qn.dot(lc);return u<0?null:this.at(u/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Xe=class i{constructor(e,t,n,s,r,a,o,c,l,u,h,d,p,g,b,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,u,h,d,p,g,b,m)}set(e,t,n,s,r,a,o,c,l,u,h,d,p,g,b,m){let f=this.elements;return f[0]=e,f[4]=t,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=c,f[2]=l,f[6]=u,f[10]=h,f[14]=d,f[3]=p,f[7]=g,f[11]=b,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Ki.setFromMatrixColumn(e,0).length(),r=1/Ki.setFromMatrixColumn(e,1).length(),a=1/Ki.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let d=a*u,p=a*h,g=o*u,b=o*h;t[0]=c*u,t[4]=-c*h,t[8]=l,t[1]=p+g*l,t[5]=d-b*l,t[9]=-o*c,t[2]=b-d*l,t[6]=g+p*l,t[10]=a*c}else if(e.order==="YXZ"){let d=c*u,p=c*h,g=l*u,b=l*h;t[0]=d+b*o,t[4]=g*o-p,t[8]=a*l,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=p*o-g,t[6]=b+d*o,t[10]=a*c}else if(e.order==="ZXY"){let d=c*u,p=c*h,g=l*u,b=l*h;t[0]=d-b*o,t[4]=-a*h,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*u,t[9]=b-d*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let d=a*u,p=a*h,g=o*u,b=o*h;t[0]=c*u,t[4]=g*l-p,t[8]=d*l+b,t[1]=c*h,t[5]=b*l+d,t[9]=p*l-g,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let d=a*c,p=a*l,g=o*c,b=o*l;t[0]=c*u,t[4]=b-d*h,t[8]=g*h+p,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-l*u,t[6]=p*h+g,t[10]=d-b*h}else if(e.order==="XZY"){let d=a*c,p=a*l,g=o*c,b=o*l;t[0]=c*u,t[4]=-h,t[8]=l*u,t[1]=d*h+b,t[5]=a*u,t[9]=p*h-g,t[2]=g*h-p,t[6]=o*u,t[10]=b*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose($d,e,Qd)}lookAt(e,t,n){let s=this.elements;return $t.subVectors(e,t),$t.lengthSq()===0&&($t.z=1),$t.normalize(),ei.crossVectors(n,$t),ei.lengthSq()===0&&(Math.abs(n.z)===1?$t.x+=1e-4:$t.z+=1e-4,$t.normalize(),ei.crossVectors(n,$t)),ei.normalize(),kr.crossVectors($t,ei),s[0]=ei.x,s[4]=kr.x,s[8]=$t.x,s[1]=ei.y,s[5]=kr.y,s[9]=$t.y,s[2]=ei.z,s[6]=kr.z,s[10]=$t.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],u=n[1],h=n[5],d=n[9],p=n[13],g=n[2],b=n[6],m=n[10],f=n[14],x=n[3],y=n[7],v=n[11],E=n[15],A=s[0],M=s[4],C=s[8],T=s[12],w=s[1],P=s[5],N=s[9],L=s[13],U=s[2],V=s[6],G=s[10],K=s[14],z=s[3],Q=s[7],ee=s[11],ae=s[15];return r[0]=a*A+o*w+c*U+l*z,r[4]=a*M+o*P+c*V+l*Q,r[8]=a*C+o*N+c*G+l*ee,r[12]=a*T+o*L+c*K+l*ae,r[1]=u*A+h*w+d*U+p*z,r[5]=u*M+h*P+d*V+p*Q,r[9]=u*C+h*N+d*G+p*ee,r[13]=u*T+h*L+d*K+p*ae,r[2]=g*A+b*w+m*U+f*z,r[6]=g*M+b*P+m*V+f*Q,r[10]=g*C+b*N+m*G+f*ee,r[14]=g*T+b*L+m*K+f*ae,r[3]=x*A+y*w+v*U+E*z,r[7]=x*M+y*P+v*V+E*Q,r[11]=x*C+y*N+v*G+E*ee,r[15]=x*T+y*L+v*K+E*ae,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],u=e[2],h=e[6],d=e[10],p=e[14],g=e[3],b=e[7],m=e[11],f=e[15];return g*(+r*c*h-s*l*h-r*o*d+n*l*d+s*o*p-n*c*p)+b*(+t*c*p-t*l*d+r*a*d-s*a*p+s*l*u-r*c*u)+m*(+t*l*h-t*o*p-r*a*h+n*a*p+r*o*u-n*l*u)+f*(-s*o*u-t*c*h+t*o*d+s*a*h-n*a*d+n*c*u)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=e[9],d=e[10],p=e[11],g=e[12],b=e[13],m=e[14],f=e[15],x=h*m*l-b*d*l+b*c*p-o*m*p-h*c*f+o*d*f,y=g*d*l-u*m*l-g*c*p+a*m*p+u*c*f-a*d*f,v=u*b*l-g*h*l+g*o*p-a*b*p-u*o*f+a*h*f,E=g*h*c-u*b*c-g*o*d+a*b*d+u*o*m-a*h*m,A=t*x+n*y+s*v+r*E;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let M=1/A;return e[0]=x*M,e[1]=(b*d*r-h*m*r-b*s*p+n*m*p+h*s*f-n*d*f)*M,e[2]=(o*m*r-b*c*r+b*s*l-n*m*l-o*s*f+n*c*f)*M,e[3]=(h*c*r-o*d*r-h*s*l+n*d*l+o*s*p-n*c*p)*M,e[4]=y*M,e[5]=(u*m*r-g*d*r+g*s*p-t*m*p-u*s*f+t*d*f)*M,e[6]=(g*c*r-a*m*r-g*s*l+t*m*l+a*s*f-t*c*f)*M,e[7]=(a*d*r-u*c*r+u*s*l-t*d*l-a*s*p+t*c*p)*M,e[8]=v*M,e[9]=(g*h*r-u*b*r-g*n*p+t*b*p+u*n*f-t*h*f)*M,e[10]=(a*b*r-g*o*r+g*n*l-t*b*l-a*n*f+t*o*f)*M,e[11]=(u*o*r-a*h*r-u*n*l+t*h*l+a*n*p-t*o*p)*M,e[12]=E*M,e[13]=(u*b*s-g*h*s+g*n*d-t*b*d-u*n*m+t*h*m)*M,e[14]=(g*o*s-a*b*s-g*n*c+t*b*c+a*n*m-t*o*m)*M,e[15]=(a*h*s-u*o*s+u*n*c-t*h*c-a*n*d+t*o*d)*M,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,u=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,u*o+n,u*c-s*a,0,l*c-s*o,u*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,u=a+a,h=o+o,d=r*l,p=r*u,g=r*h,b=a*u,m=a*h,f=o*h,x=c*l,y=c*u,v=c*h,E=n.x,A=n.y,M=n.z;return s[0]=(1-(b+f))*E,s[1]=(p+v)*E,s[2]=(g-y)*E,s[3]=0,s[4]=(p-v)*A,s[5]=(1-(d+f))*A,s[6]=(m+x)*A,s[7]=0,s[8]=(g+y)*M,s[9]=(m-x)*M,s[10]=(1-(d+b))*M,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Ki.set(s[0],s[1],s[2]).length(),a=Ki.set(s[4],s[5],s[6]).length(),o=Ki.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],bn.copy(this);let l=1/r,u=1/a,h=1/o;return bn.elements[0]*=l,bn.elements[1]*=l,bn.elements[2]*=l,bn.elements[4]*=u,bn.elements[5]*=u,bn.elements[6]*=u,bn.elements[8]*=h,bn.elements[9]*=h,bn.elements[10]*=h,t.setFromRotationMatrix(bn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=vn,c=!1){let l=this.elements,u=2*r/(t-e),h=2*r/(n-s),d=(t+e)/(t-e),p=(n+s)/(n-s),g,b;if(c)g=r/(a-r),b=a*r/(a-r);else if(o===vn)g=-(a+r)/(a-r),b=-2*a*r/(a-r);else if(o===Xs)g=-a/(a-r),b=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=b,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=vn,c=!1){let l=this.elements,u=2/(t-e),h=2/(n-s),d=-(t+e)/(t-e),p=-(n+s)/(n-s),g,b;if(c)g=1/(a-r),b=a/(a-r);else if(o===vn)g=-2/(a-r),b=-(a+r)/(a-r);else if(o===Xs)g=-1/(a-r),b=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=h,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=g,l[14]=b,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Ki=new D,bn=new Xe,$d=new D(0,0,0),Qd=new D(1,1,1),ei=new D,kr=new D,$t=new D,Wl=new Xe,ql=new gt,zt=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],u=s[9],h=s[2],d=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-qe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(qe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-qe(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(qe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-qe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Wl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Wl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ql.setFromEuler(this),this.setFromQuaternion(ql,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};zt.DEFAULT_ORDER="XYZ";var Ys=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},ef=0,Xl=new D,Ji=new gt,zn=new Xe,Or=new D,Gs=new D,tf=new D,nf=new gt,jl=new D(1,0,0),Yl=new D(0,1,0),Kl=new D(0,0,1),Jl={type:"added"},sf={type:"removed"},Zi={type:"childadded",child:null},hc={type:"childremoved",child:null},un=class i extends Wn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ef++}),this.uuid=ri(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new D,t=new zt,n=new gt,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Xe},normalMatrix:{value:new ze}}),this.matrix=new Xe,this.matrixWorld=new Xe,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ys,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ji.setFromAxisAngle(e,t),this.quaternion.multiply(Ji),this}rotateOnWorldAxis(e,t){return Ji.setFromAxisAngle(e,t),this.quaternion.premultiply(Ji),this}rotateX(e){return this.rotateOnAxis(jl,e)}rotateY(e){return this.rotateOnAxis(Yl,e)}rotateZ(e){return this.rotateOnAxis(Kl,e)}translateOnAxis(e,t){return Xl.copy(e).applyQuaternion(this.quaternion),this.position.add(Xl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(jl,e)}translateY(e){return this.translateOnAxis(Yl,e)}translateZ(e){return this.translateOnAxis(Kl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(zn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Or.copy(e):Or.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Gs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?zn.lookAt(Gs,Or,this.up):zn.lookAt(Or,Gs,this.up),this.quaternion.setFromRotationMatrix(zn),s&&(zn.extractRotation(s.matrixWorld),Ji.setFromRotationMatrix(zn),this.quaternion.premultiply(Ji.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Jl),Zi.child=e,this.dispatchEvent(Zi),Zi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(sf),hc.child=e,this.dispatchEvent(hc),hc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),zn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),zn.multiply(e.parent.matrixWorld)),e.applyMatrix4(zn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Jl),Zi.child=e,this.dispatchEvent(Zi),Zi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Gs,e,tf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Gs,nf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(e.shapes,h)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),u=a(e.images),h=a(e.shapes),d=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let c=[];for(let l in o){let u=o[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};un.DEFAULT_UP=new D(0,1,0);un.DEFAULT_MATRIX_AUTO_UPDATE=!0;un.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var xn=new D,Bn=new D,uc=new D,Vn=new D,$i=new D,Qi=new D,Zl=new D,dc=new D,fc=new D,pc=new D,mc=new st,gc=new st,bc=new st,ii=class i{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),xn.subVectors(e,t),s.cross(xn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){xn.subVectors(s,t),Bn.subVectors(n,t),uc.subVectors(e,t);let a=xn.dot(xn),o=xn.dot(Bn),c=xn.dot(uc),l=Bn.dot(Bn),u=Bn.dot(uc),h=a*l-o*o;if(h===0)return r.set(0,0,0),null;let d=1/h,p=(l*c-o*u)*d,g=(a*u-o*c)*d;return r.set(1-p-g,g,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Vn)===null?!1:Vn.x>=0&&Vn.y>=0&&Vn.x+Vn.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Vn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Vn.x),c.addScaledVector(a,Vn.y),c.addScaledVector(o,Vn.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return mc.setScalar(0),gc.setScalar(0),bc.setScalar(0),mc.fromBufferAttribute(e,t),gc.fromBufferAttribute(e,n),bc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(mc,r.x),a.addScaledVector(gc,r.y),a.addScaledVector(bc,r.z),a}static isFrontFacing(e,t,n,s){return xn.subVectors(n,t),Bn.subVectors(e,t),xn.cross(Bn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return xn.subVectors(this.c,this.b),Bn.subVectors(this.a,this.b),xn.cross(Bn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;$i.subVectors(s,n),Qi.subVectors(r,n),dc.subVectors(e,n);let c=$i.dot(dc),l=Qi.dot(dc);if(c<=0&&l<=0)return t.copy(n);fc.subVectors(e,s);let u=$i.dot(fc),h=Qi.dot(fc);if(u>=0&&h<=u)return t.copy(s);let d=c*h-u*l;if(d<=0&&c>=0&&u<=0)return a=c/(c-u),t.copy(n).addScaledVector($i,a);pc.subVectors(e,r);let p=$i.dot(pc),g=Qi.dot(pc);if(g>=0&&p<=g)return t.copy(r);let b=p*l-c*g;if(b<=0&&l>=0&&g<=0)return o=l/(l-g),t.copy(n).addScaledVector(Qi,o);let m=u*g-p*h;if(m<=0&&h-u>=0&&p-g>=0)return Zl.subVectors(r,s),o=(h-u)/(h-u+(p-g)),t.copy(s).addScaledVector(Zl,o);let f=1/(m+b+d);return a=b*f,o=d*f,t.copy(n).addScaledVector($i,a).addScaledVector(Qi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Wh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ti={h:0,s:0,l:0},zr={h:0,s:0,l:0};function xc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var je=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=en){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ye.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ye.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ye.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ye.workingColorSpace){if(e=jd(e,1),t=qe(t,0,1),n=qe(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=xc(a,r,e+1/3),this.g=xc(a,r,e),this.b=xc(a,r,e-1/3)}return Ye.colorSpaceToWorking(this,s),this}setStyle(e,t=en){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=en){let n=Wh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Gn(e.r),this.g=Gn(e.g),this.b=Gn(e.b),this}copyLinearToSRGB(e){return this.r=ss(e.r),this.g=ss(e.g),this.b=ss(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=en){return Ye.workingToColorSpace(Lt.copy(this),e),Math.round(qe(Lt.r*255,0,255))*65536+Math.round(qe(Lt.g*255,0,255))*256+Math.round(qe(Lt.b*255,0,255))}getHexString(e=en){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ye.workingColorSpace){Ye.workingToColorSpace(Lt.copy(this),t);let n=Lt.r,s=Lt.g,r=Lt.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,u=(o+a)/2;if(o===a)c=0,l=0;else{let h=a-o;switch(l=u<=.5?h/(a+o):h/(2-a-o),a){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=Ye.workingColorSpace){return Ye.workingToColorSpace(Lt.copy(this),t),e.r=Lt.r,e.g=Lt.g,e.b=Lt.b,e}getStyle(e=en){Ye.workingToColorSpace(Lt.copy(this),e);let t=Lt.r,n=Lt.g,s=Lt.b;return e!==en?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(ti),this.setHSL(ti.h+e,ti.s+t,ti.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ti),e.getHSL(zr);let n=ec(ti.h,zr.h,t),s=ec(ti.s,zr.s,t),r=ec(ti.l,zr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Lt=new je;je.NAMES=Wh;var rf=0,wi=class extends Wn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:rf++}),this.uuid=ri(),this.name="",this.type="Material",this.blending=yi,this.side=Hn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=rs,this.blendDst=as,this.blendEquation=An,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new je(0,0,0),this.blendAlpha=0,this.depthFunc=_i,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Tc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=xi,this.stencilZFail=xi,this.stencilZPass=xi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==yi&&(n.blending=this.blending),this.side!==Hn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==rs&&(n.blendSrc=this.blendSrc),this.blendDst!==as&&(n.blendDst=this.blendDst),this.blendEquation!==An&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==_i&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Tc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==xi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==xi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==xi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Ks=class extends wi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zt,this.combine=Dc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var vt=new D,Br=new Ke,af=0,At=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:af++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=ea,this.updateRanges=[],this.gpuType=In,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Br.fromBufferAttribute(this,t),Br.applyMatrix3(e),this.setXY(t,Br.x,Br.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)vt.fromBufferAttribute(this,t),vt.applyMatrix3(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)vt.fromBufferAttribute(this,t),vt.applyMatrix4(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)vt.fromBufferAttribute(this,t),vt.applyNormalMatrix(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)vt.fromBufferAttribute(this,t),vt.transformDirection(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=En(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=et(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=En(t,this.array)),t}setX(e,t){return this.normalized&&(t=et(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=En(t,this.array)),t}setY(e,t){return this.normalized&&(t=et(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=En(t,this.array)),t}setZ(e,t){return this.normalized&&(t=et(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=En(t,this.array)),t}setW(e,t){return this.normalized&&(t=et(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=et(t,this.array),n=et(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=et(t,this.array),n=et(n,this.array),s=et(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=et(t,this.array),n=et(n,this.array),s=et(s,this.array),r=et(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ea&&(e.usage=this.usage),e}};var Js=class extends At{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Zs=class extends At{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var tn=class extends At{constructor(e,t,n){super(new Float32Array(e),t,n)}},of=0,hn=new Xe,vc=new un,es=new D,Qt=new ai,Hs=new ai,Et=new D,nn=class i extends Wn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:of++}),this.uuid=ri(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Gc(e)?Zs:Js)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return hn.makeRotationFromQuaternion(e),this.applyMatrix4(hn),this}rotateX(e){return hn.makeRotationX(e),this.applyMatrix4(hn),this}rotateY(e){return hn.makeRotationY(e),this.applyMatrix4(hn),this}rotateZ(e){return hn.makeRotationZ(e),this.applyMatrix4(hn),this}translate(e,t,n){return hn.makeTranslation(e,t,n),this.applyMatrix4(hn),this}scale(e,t,n){return hn.makeScale(e,t,n),this.applyMatrix4(hn),this}lookAt(e){return vc.lookAt(e),vc.updateMatrix(),this.applyMatrix4(vc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(es).negate(),this.translate(es.x,es.y,es.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new tn(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ai);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Qt.setFromBufferAttribute(r),this.morphTargetsRelative?(Et.addVectors(this.boundingBox.min,Qt.min),this.boundingBox.expandByPoint(Et),Et.addVectors(this.boundingBox.max,Qt.max),this.boundingBox.expandByPoint(Et)):(this.boundingBox.expandByPoint(Qt.min),this.boundingBox.expandByPoint(Qt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ds);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let n=this.boundingSphere.center;if(Qt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Hs.setFromBufferAttribute(o),this.morphTargetsRelative?(Et.addVectors(Qt.min,Hs.min),Qt.expandByPoint(Et),Et.addVectors(Qt.max,Hs.max),Qt.expandByPoint(Et)):(Qt.expandByPoint(Hs.min),Qt.expandByPoint(Hs.max))}Qt.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Et.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Et));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)Et.fromBufferAttribute(o,l),c&&(es.fromBufferAttribute(e,l),Et.add(es)),s=Math.max(s,n.distanceToSquared(Et))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new At(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let C=0;C<n.count;C++)o[C]=new D,c[C]=new D;let l=new D,u=new D,h=new D,d=new Ke,p=new Ke,g=new Ke,b=new D,m=new D;function f(C,T,w){l.fromBufferAttribute(n,C),u.fromBufferAttribute(n,T),h.fromBufferAttribute(n,w),d.fromBufferAttribute(r,C),p.fromBufferAttribute(r,T),g.fromBufferAttribute(r,w),u.sub(l),h.sub(l),p.sub(d),g.sub(d);let P=1/(p.x*g.y-g.x*p.y);isFinite(P)&&(b.copy(u).multiplyScalar(g.y).addScaledVector(h,-p.y).multiplyScalar(P),m.copy(h).multiplyScalar(p.x).addScaledVector(u,-g.x).multiplyScalar(P),o[C].add(b),o[T].add(b),o[w].add(b),c[C].add(m),c[T].add(m),c[w].add(m))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let C=0,T=x.length;C<T;++C){let w=x[C],P=w.start,N=w.count;for(let L=P,U=P+N;L<U;L+=3)f(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let y=new D,v=new D,E=new D,A=new D;function M(C){E.fromBufferAttribute(s,C),A.copy(E);let T=o[C];y.copy(T),y.sub(E.multiplyScalar(E.dot(T))).normalize(),v.crossVectors(A,T);let P=v.dot(c[C])<0?-1:1;a.setXYZW(C,y.x,y.y,y.z,P)}for(let C=0,T=x.length;C<T;++C){let w=x[C],P=w.start,N=w.count;for(let L=P,U=P+N;L<U;L+=3)M(e.getX(L+0)),M(e.getX(L+1)),M(e.getX(L+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new At(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);let s=new D,r=new D,a=new D,o=new D,c=new D,l=new D,u=new D,h=new D;if(e)for(let d=0,p=e.count;d<p;d+=3){let g=e.getX(d+0),b=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,b),a.fromBufferAttribute(t,m),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),o.fromBufferAttribute(n,g),c.fromBufferAttribute(n,b),l.fromBufferAttribute(n,m),o.add(u),c.add(u),l.add(u),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(b,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,p=t.count;d<p;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Et.fromBufferAttribute(e,t),Et.normalize(),e.setXYZ(t,Et.x,Et.y,Et.z)}toNonIndexed(){function e(o,c){let l=o.array,u=o.itemSize,h=o.normalized,d=new l.constructor(c.length*u),p=0,g=0;for(let b=0,m=c.length;b<m;b++){o.isInterleavedBufferAttribute?p=c[b]*o.data.stride+o.offset:p=c[b]*u;for(let f=0;f<u;f++)d[g++]=l[p++]}return new At(d,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let u=0,h=l.length;u<h;u++){let d=l[u],p=e(d,n);c.push(p)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,d=l.length;h<d;h++){let p=l[h];u.push(p.toJSON(e.data))}u.length>0&&(s[c]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(t))}let r=e.morphAttributes;for(let l in r){let u=[],h=r[l];for(let d=0,p=h.length;d<p;d++)u.push(h[d].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,u=a.length;l<u;l++){let h=a[l];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},$l=new Xe,gi=new ra,Vr=new ds,Ql=new D,Gr=new D,Hr=new D,Wr=new D,yc=new D,qr=new D,eh=new D,Xr=new D,ht=class extends un{constructor(e=new nn,t=new Ks){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){qr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=o[c],h=r[c];u!==0&&(yc.fromBufferAttribute(h,e),a?qr.addScaledVector(yc,u):qr.addScaledVector(yc.sub(t),u))}t.add(qr)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Vr.copy(n.boundingSphere),Vr.applyMatrix4(r),gi.copy(e.ray).recast(e.near),!(Vr.containsPoint(gi.origin)===!1&&(gi.intersectSphere(Vr,Ql)===null||gi.origin.distanceToSquared(Ql)>(e.far-e.near)**2))&&($l.copy(r).invert(),gi.copy(e.ray).applyMatrix4($l),!(n.boundingBox!==null&&gi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,gi)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,b=d.length;g<b;g++){let m=d[g],f=a[m.materialIndex],x=Math.max(m.start,p.start),y=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let v=x,E=y;v<E;v+=3){let A=o.getX(v),M=o.getX(v+1),C=o.getX(v+2);s=jr(this,f,e,n,l,u,h,A,M,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),b=Math.min(o.count,p.start+p.count);for(let m=g,f=b;m<f;m+=3){let x=o.getX(m),y=o.getX(m+1),v=o.getX(m+2);s=jr(this,a,e,n,l,u,h,x,y,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,b=d.length;g<b;g++){let m=d[g],f=a[m.materialIndex],x=Math.max(m.start,p.start),y=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let v=x,E=y;v<E;v+=3){let A=v,M=v+1,C=v+2;s=jr(this,f,e,n,l,u,h,A,M,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),b=Math.min(c.count,p.start+p.count);for(let m=g,f=b;m<f;m+=3){let x=m,y=m+1,v=m+2;s=jr(this,a,e,n,l,u,h,x,y,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function cf(i,e,t,n,s,r,a,o){let c;if(e.side===Pt?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===Hn,o),c===null)return null;Xr.copy(o),Xr.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Xr);return l<t.near||l>t.far?null:{distance:l,point:Xr.clone(),object:i}}function jr(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,Gr),i.getVertexPosition(c,Hr),i.getVertexPosition(l,Wr);let u=cf(i,e,t,n,Gr,Hr,Wr,eh);if(u){let h=new D;ii.getBarycoord(eh,Gr,Hr,Wr,h),s&&(u.uv=ii.getInterpolatedAttribute(s,o,c,l,h,new Ke)),r&&(u.uv1=ii.getInterpolatedAttribute(r,o,c,l,h,new Ke)),a&&(u.normal=ii.getInterpolatedAttribute(a,o,c,l,h,new D),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new D,materialIndex:0};ii.getNormal(Gr,Hr,Wr,d.normal),u.face=d,u.barycoord=h}return u}var fs=class i extends nn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],u=[],h=[],d=0,p=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new tn(l,3)),this.setAttribute("normal",new tn(u,3)),this.setAttribute("uv",new tn(h,2));function g(b,m,f,x,y,v,E,A,M,C,T){let w=v/M,P=E/C,N=v/2,L=E/2,U=A/2,V=M+1,G=C+1,K=0,z=0,Q=new D;for(let ee=0;ee<G;ee++){let ae=ee*P-L;for(let xe=0;xe<V;xe++){let Fe=xe*w-N;Q[b]=Fe*x,Q[m]=ae*y,Q[f]=U,l.push(Q.x,Q.y,Q.z),Q[b]=0,Q[m]=0,Q[f]=A>0?1:-1,u.push(Q.x,Q.y,Q.z),h.push(xe/M),h.push(1-ee/C),K+=1}}for(let ee=0;ee<C;ee++)for(let ae=0;ae<M;ae++){let xe=d+ae+V*ee,Fe=d+ae+V*(ee+1),Ge=d+(ae+1)+V*(ee+1),Oe=d+(ae+1)+V*ee;c.push(xe,Fe,Oe),c.push(Fe,Ge,Oe),z+=6}o.addGroup(p,z,T),p+=z,d+=K}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ii(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Ut(i){let e={};for(let t=0;t<i.length;t++){let n=Ii(i[t]);for(let s in n)e[s]=n[s]}return e}function lf(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Hc(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ye.workingColorSpace}var qh={clone:Ii,merge:Ut},hf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,uf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,tt=class extends wi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=hf,this.fragmentShader=uf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ii(e.uniforms),this.uniformsGroups=lf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},$s=class extends un{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Xe,this.projectionMatrix=new Xe,this.projectionMatrixInverse=new Xe,this.coordinateSystem=vn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ni=new D,th=new Ke,nh=new Ke,yt=class extends $s{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ta*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Qo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ta*2*Math.atan(Math.tan(Qo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ni.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ni.x,ni.y).multiplyScalar(-e/ni.z),ni.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ni.x,ni.y).multiplyScalar(-e/ni.z)}getViewSize(e,t){return this.getViewBounds(e,th,nh),t.subVectors(nh,th)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Qo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ts=-90,ns=1,aa=class extends un{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new yt(ts,ns,e,t);s.layers=this.layers,this.add(s);let r=new yt(ts,ns,e,t);r.layers=this.layers,this.add(r);let a=new yt(ts,ns,e,t);a.layers=this.layers,this.add(a);let o=new yt(ts,ns,e,t);o.layers=this.layers,this.add(o);let c=new yt(ts,ns,e,t);c.layers=this.layers,this.add(c);let l=new yt(ts,ns,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===vn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Xs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let b=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=b,e.setRenderTarget(n,5,s),e.render(t,u),e.setRenderTarget(h,d,p),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Qs=class extends qt{constructor(e=[],t=Ci,n,s,r,a,o,c,l,u){super(e,t,n,s,r,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},oa=class extends Ft{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Qs(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new fs(5,5,5),r=new tt({name:"CubemapFromEquirect",uniforms:Ii(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Pt,blending:qn});r.uniforms.tEquirect.value=t;let a=new ht(s,r),o=t.minFilter;return t.minFilter===Pn&&(t.minFilter=Ct),new aa(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},vi=class extends un{constructor(){super(),this.isGroup=!0,this.type="Group"}},df={type:"move"},ps=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new vi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new vi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new vi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let b of e.hand.values()){let m=t.getJointPose(b,n),f=this._getHandJoint(l,b);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],d=u.position.distanceTo(h.position),p=.02,g=.005;l.inputState.pinching&&d>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(df)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new vi;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}};var er=class extends un{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new zt,this.environmentIntensity=1,this.environmentRotation=new zt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Si=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=ea,this.updateRanges=[],this.version=0,this.uuid=ri()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ri()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ri()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Ot=new D,tr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyMatrix4(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyNormalMatrix(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.transformDirection(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=En(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=et(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=et(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=et(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=et(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=et(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=En(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=En(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=En(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=En(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=et(t,this.array),n=et(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=et(t,this.array),n=et(n,this.array),s=et(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=et(t,this.array),n=et(n,this.array),s=et(s,this.array),r=et(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new At(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var Ti=class extends At{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}};var _c=new D,ff=new D,pf=new ze,Tn=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=_c.subVectors(n,t).cross(ff.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(_c),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||pf.getNormalMatrix(e),s=this.coplanarPoint(_c).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},bi=new ds,mf=new Ke(.5,.5),Yr=new D,nr=class{constructor(e=new Tn,t=new Tn,n=new Tn,s=new Tn,r=new Tn,a=new Tn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=vn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],u=r[4],h=r[5],d=r[6],p=r[7],g=r[8],b=r[9],m=r[10],f=r[11],x=r[12],y=r[13],v=r[14],E=r[15];if(s[0].setComponents(l-a,p-u,f-g,E-x).normalize(),s[1].setComponents(l+a,p+u,f+g,E+x).normalize(),s[2].setComponents(l+o,p+h,f+b,E+y).normalize(),s[3].setComponents(l-o,p-h,f-b,E-y).normalize(),n)s[4].setComponents(c,d,m,v).normalize(),s[5].setComponents(l-c,p-d,f-m,E-v).normalize();else if(s[4].setComponents(l-c,p-d,f-m,E-v).normalize(),t===vn)s[5].setComponents(l+c,p+d,f+m,E+v).normalize();else if(t===Xs)s[5].setComponents(c,d,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),bi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),bi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(bi)}intersectsSprite(e){bi.center.set(0,0,0);let t=mf.distanceTo(e.center);return bi.radius=.7071067811865476+t,bi.applyMatrix4(e.matrixWorld),this.intersectsSphere(bi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Yr.x=s.normal.x>0?e.max.x:e.min.x,Yr.y=s.normal.y>0?e.max.y:e.min.y,Yr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Yr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var yn=class extends qt{constructor(e,t,n=jt,s,r,a,o=Rt,c=Rt,l,u=cs,h=1){if(u!==cs&&u!==xs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:h};super(d,s,r,a,o,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new us(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ir=class extends qt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Xt=class i extends nn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,u=c+1,h=e/o,d=t/c,p=[],g=[],b=[],m=[];for(let f=0;f<u;f++){let x=f*d-a;for(let y=0;y<l;y++){let v=y*h-r;g.push(v,-x,0),b.push(0,0,1),m.push(y/o),m.push(1-f/c)}}for(let f=0;f<c;f++)for(let x=0;x<o;x++){let y=x+l*f,v=x+l*(f+1),E=x+1+l*(f+1),A=x+1+l*f;p.push(y,v,A),p.push(v,E,A)}this.setIndex(p),this.setAttribute("position",new tn(g,3)),this.setAttribute("normal",new tn(b,3)),this.setAttribute("uv",new tn(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var sr=class i extends nn{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,u=[],h=new D,d=new D,p=[],g=[],b=[],m=[];for(let f=0;f<=n;f++){let x=[],y=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&c===Math.PI&&(v=-.5/t);for(let E=0;E<=t;E++){let A=E/t;h.x=-e*Math.cos(s+A*r)*Math.sin(a+y*o),h.y=e*Math.cos(a+y*o),h.z=e*Math.sin(s+A*r)*Math.sin(a+y*o),g.push(h.x,h.y,h.z),d.copy(h).normalize(),b.push(d.x,d.y,d.z),m.push(A+v,1-y),x.push(l++)}u.push(x)}for(let f=0;f<n;f++)for(let x=0;x<t;x++){let y=u[f][x+1],v=u[f][x],E=u[f+1][x],A=u[f+1][x+1];(f!==0||a>0)&&p.push(y,v,A),(f!==n-1||c<Math.PI)&&p.push(v,E,A)}this.setIndex(p),this.setAttribute("position",new tn(g,3)),this.setAttribute("normal",new tn(b,3)),this.setAttribute("uv",new tn(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var ca=class extends wi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ih,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},la=class extends wi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Kr(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function gf(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Ei=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ha=class extends Ei{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Mc,endingEnd:Mc}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case wc:r=e,o=2*t-n;break;case Sc:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case wc:a=e,c=2*n-t;break;case Sc:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,u=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,p=this._weightNext,g=(n-t)/(s-t),b=g*g,m=b*g,f=-d*m+2*d*b-d*g,x=(1+d)*m+(-1.5-2*d)*b+(-.5+d)*g+1,y=(-1-p)*m+(1.5+p)*b+.5*g,v=p*m-p*b;for(let E=0;E!==o;++E)r[E]=f*a[u+E]+x*a[l+E]+y*a[c+E]+v*a[h+E];return r}},ua=class extends Ei{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=(n-t)/(s-t),h=1-u;for(let d=0;d!==o;++d)r[d]=a[l+d]*h+a[c+d]*u;return r}},da=class extends Ei{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},sn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Kr(t,this.TimeBufferType),this.values=Kr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Kr(e.times,Array),values:Kr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new da(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ua(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ha(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ws:t=this.InterpolantFactoryMethodDiscrete;break;case Qr:t=this.InterpolantFactoryMethodLinear;break;case Jr:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ws;case this.InterpolantFactoryMethodLinear:return Qr;case this.InterpolantFactoryMethodSmooth:return Jr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&gf(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Jr,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],u=e[o+1];if(l!==u&&(o!==1||l!==e[0]))if(s)c=!0;else{let h=o*n,d=h-n,p=h+n;for(let g=0;g!==n;++g){let b=t[h+g];if(b!==t[d+g]||b!==t[p+g]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let h=o*n,d=a*n;for(let p=0;p!==n;++p)t[d+p]=t[h+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};sn.prototype.ValueTypeName="";sn.prototype.TimeBufferType=Float32Array;sn.prototype.ValueBufferType=Float32Array;sn.prototype.DefaultInterpolation=Qr;var oi=class extends sn{constructor(e,t,n){super(e,t,n)}};oi.prototype.ValueTypeName="bool";oi.prototype.ValueBufferType=Array;oi.prototype.DefaultInterpolation=Ws;oi.prototype.InterpolantFactoryMethodLinear=void 0;oi.prototype.InterpolantFactoryMethodSmooth=void 0;var fa=class extends sn{constructor(e,t,n,s){super(e,t,n,s)}};fa.prototype.ValueTypeName="color";var pa=class extends sn{constructor(e,t,n,s){super(e,t,n,s)}};pa.prototype.ValueTypeName="number";var ma=class extends Ei{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let u=l+o;l!==u;l+=4)gt.slerpFlat(r,0,a,l-o,a,l,c);return r}},rr=class extends sn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new ma(this.times,this.values,this.getValueSize(),e)}};rr.prototype.ValueTypeName="quaternion";rr.prototype.InterpolantFactoryMethodSmooth=void 0;var ci=class extends sn{constructor(e,t,n){super(e,t,n)}};ci.prototype.ValueTypeName="string";ci.prototype.ValueBufferType=Array;ci.prototype.DefaultInterpolation=Ws;ci.prototype.InterpolantFactoryMethodLinear=void 0;ci.prototype.InterpolantFactoryMethodSmooth=void 0;var ga=class extends sn{constructor(e,t,n,s){super(e,t,n,s)}};ga.prototype.ValueTypeName="vector";var Zr={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},ba=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=l.length;h<d;h+=2){let p=l[h],g=l[h+1];if(p.global&&(p.lastIndex=0),p.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Xh=new ba,ms=class{constructor(e){this.manager=e!==void 0?e:Xh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ms.DEFAULT_MATERIAL_NAME="__DEFAULT";var is=new WeakMap,xa=class extends ms{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Zr.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=is.get(a);h===void 0&&(h=[],is.set(a,h)),h.push({onLoad:t,onError:s})}return a}let o=ls("img");function c(){u(),t&&t(this);let h=is.get(this)||[];for(let d=0;d<h.length;d++){let p=h[d];p.onLoad&&p.onLoad(this)}is.delete(this),r.manager.itemEnd(e)}function l(h){u(),s&&s(h),Zr.remove(`image:${e}`);let d=is.get(this)||[];for(let p=0;p<d.length;p++){let g=d[p];g.onError&&g.onError(h)}is.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Zr.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var ar=class extends ms{constructor(e){super(e)}load(e,t,n,s){let r=new qt,a=new xa(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}};var Rn=class extends $s{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var Ai=class extends nn{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};var va=class extends yt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Wc="\\[\\]\\.:\\/",bf=new RegExp("["+Wc+"]","g"),qc="[^"+Wc+"]",xf="[^"+Wc.replace("\\.","")+"]",vf=/((?:WC+[\/:])*)/.source.replace("WC",qc),yf=/(WCOD+)?/.source.replace("WCOD",xf),_f=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",qc),Mf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",qc),wf=new RegExp("^"+vf+yf+_f+Mf+"$"),Sf=["material","materials","bones","map"],Ec=class{constructor(e,t,n){let s=n||lt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},lt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(bf,"")}static parseTrackName(e){let t=wf.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Sf.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};lt.Composite=Ec;lt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};lt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};lt.prototype.GetterByBindingType=[lt.prototype._getValue_direct,lt.prototype._getValue_array,lt.prototype._getValue_arrayElement,lt.prototype._getValue_toArray];lt.prototype.SetterByBindingTypeAndVersioning=[[lt.prototype._setValue_direct,lt.prototype._setValue_direct_setNeedsUpdate,lt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_array,lt.prototype._setValue_array_setNeedsUpdate,lt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_arrayElement,lt.prototype._setValue_arrayElement_setNeedsUpdate,lt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_fromArray,lt.prototype._setValue_fromArray_setNeedsUpdate,lt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var xx=new Float32Array(1);function Xc(i,e,t,n){let s=Tf(n);switch(t){case Oc:return i*e;case lr:return i*e/s.components*s.byteLength;case Ua:return i*e/s.components*s.byteLength;case Bc:return i*e*2/s.components*s.byteLength;case Na:return i*e*2/s.components*s.byteLength;case zc:return i*e*3/s.components*s.byteLength;case fn:return i*e*4/s.components*s.byteLength;case ka:return i*e*4/s.components*s.byteLength;case hr:case ur:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case dr:case fr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case za:case Va:return Math.max(i,16)*Math.max(e,8)/4;case Oa:case Ba:return Math.max(i,8)*Math.max(e,8)/2;case Ga:case Ha:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Wa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case qa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Xa:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ja:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Ya:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Ka:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Ja:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Za:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case $a:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Qa:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case eo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case to:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case no:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case io:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case so:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ro:case ao:case oo:return Math.ceil(i/4)*Math.ceil(e/4)*16;case co:case lo:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ho:case uo:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Tf(i){switch(i){case dn:case Fc:return{byteLength:1,components:1};case gs:case Uc:case li:return{byteLength:2,components:1};case La:case Fa:return{byteLength:2,components:4};case jt:case Da:case In:return{byteLength:4,components:1};case Nc:case kc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function gu(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Af(i){let e=new WeakMap;function t(o,c){let l=o.array,u=o.usage,h=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,u),o.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:h}}function n(o,c,l){let u=c.array,h=c.updateRanges;if(i.bindBuffer(l,o),h.length===0)i.bufferSubData(l,0,u);else{h.sort((p,g)=>p.start-g.start);let d=0;for(let p=1;p<h.length;p++){let g=h[d],b=h[p];b.start<=g.start+g.count+1?g.count=Math.max(g.count,b.start+b.count-g.start):(++d,h[d]=b)}h.length=d+1;for(let p=0,g=h.length;p<g;p++){let b=h[p];i.bufferSubData(l,b.start*u.BYTES_PER_ELEMENT,u,b.start,b.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Rf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Cf=`#ifdef USE_ALPHAHASH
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
#endif`,Pf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,If=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Df=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Lf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ff=`#ifdef USE_AOMAP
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
#endif`,Uf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Nf=`#ifdef USE_BATCHING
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
#endif`,kf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Of=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,zf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Bf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Vf=`#ifdef USE_IRIDESCENCE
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
#endif`,Gf=`#ifdef USE_BUMPMAP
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
#endif`,Hf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Wf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,qf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Xf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,jf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Yf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Kf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Jf=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Zf=`#define PI 3.141592653589793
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
} // validated`,$f=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Qf=`vec3 transformedNormal = objectNormal;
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
#endif`,ep=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,tp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,np=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ip=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,sp="gl_FragColor = linearToOutputTexel( gl_FragColor );",rp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ap=`#ifdef USE_ENVMAP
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
#endif`,op=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,cp=`#ifdef USE_ENVMAP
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
#endif`,lp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,hp=`#ifdef USE_ENVMAP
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
#endif`,up=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,dp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,pp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,mp=`#ifdef USE_GRADIENTMAP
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
}`,gp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,bp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,xp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,vp=`uniform bool receiveShadow;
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
#endif`,yp=`#ifdef USE_ENVMAP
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
#endif`,_p=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Mp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Sp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Tp=`PhysicalMaterial material;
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
#endif`,Ep=`struct PhysicalMaterial {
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
}`,Ap=`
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
#endif`,Rp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Cp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Pp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ip=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Lp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Fp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Up=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Np=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,kp=`#if defined( USE_POINTS_UV )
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
#endif`,Op=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,zp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Bp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Vp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Gp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hp=`#ifdef USE_MORPHTARGETS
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
#endif`,Wp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Xp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,jp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Jp=`#ifdef USE_NORMALMAP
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
#endif`,Zp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,$p=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Qp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,em=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,nm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,im=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,sm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,rm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,am=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,om=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,lm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,hm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,um=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,dm=`float getShadowMask() {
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
}`,fm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,pm=`#ifdef USE_SKINNING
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
#endif`,mm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,gm=`#ifdef USE_SKINNING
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
#endif`,bm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,xm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,vm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ym=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,_m=`#ifdef USE_TRANSMISSION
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
#endif`,Mm=`#ifdef USE_TRANSMISSION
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
#endif`,wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Sm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Em=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Am=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rm=`uniform sampler2D t2D;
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
}`,Cm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pm=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Im=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lm=`#include <common>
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
}`,Fm=`#if DEPTH_PACKING == 3200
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
}`,Um=`#define DISTANCE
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
}`,Nm=`#define DISTANCE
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
}`,km=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Om=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zm=`uniform float scale;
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
}`,Bm=`uniform vec3 diffuse;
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
}`,Vm=`#include <common>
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
}`,Gm=`uniform vec3 diffuse;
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
}`,Hm=`#define LAMBERT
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
}`,Wm=`#define LAMBERT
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
}`,qm=`#define MATCAP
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
}`,Xm=`#define MATCAP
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
}`,jm=`#define NORMAL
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
}`,Ym=`#define NORMAL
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
}`,Km=`#define PHONG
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
}`,Jm=`#define PHONG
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
}`,Zm=`#define STANDARD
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
}`,$m=`#define STANDARD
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
}`,Qm=`#define TOON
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
}`,eg=`#define TOON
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
}`,tg=`uniform float size;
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
}`,ng=`uniform vec3 diffuse;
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
}`,ig=`#include <common>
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
}`,sg=`uniform vec3 color;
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
}`,rg=`uniform float rotation;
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
}`,ag=`uniform vec3 diffuse;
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
}`,Ve={alphahash_fragment:Rf,alphahash_pars_fragment:Cf,alphamap_fragment:Pf,alphamap_pars_fragment:If,alphatest_fragment:Df,alphatest_pars_fragment:Lf,aomap_fragment:Ff,aomap_pars_fragment:Uf,batching_pars_vertex:Nf,batching_vertex:kf,begin_vertex:Of,beginnormal_vertex:zf,bsdfs:Bf,iridescence_fragment:Vf,bumpmap_pars_fragment:Gf,clipping_planes_fragment:Hf,clipping_planes_pars_fragment:Wf,clipping_planes_pars_vertex:qf,clipping_planes_vertex:Xf,color_fragment:jf,color_pars_fragment:Yf,color_pars_vertex:Kf,color_vertex:Jf,common:Zf,cube_uv_reflection_fragment:$f,defaultnormal_vertex:Qf,displacementmap_pars_vertex:ep,displacementmap_vertex:tp,emissivemap_fragment:np,emissivemap_pars_fragment:ip,colorspace_fragment:sp,colorspace_pars_fragment:rp,envmap_fragment:ap,envmap_common_pars_fragment:op,envmap_pars_fragment:cp,envmap_pars_vertex:lp,envmap_physical_pars_fragment:yp,envmap_vertex:hp,fog_vertex:up,fog_pars_vertex:dp,fog_fragment:fp,fog_pars_fragment:pp,gradientmap_pars_fragment:mp,lightmap_pars_fragment:gp,lights_lambert_fragment:bp,lights_lambert_pars_fragment:xp,lights_pars_begin:vp,lights_toon_fragment:_p,lights_toon_pars_fragment:Mp,lights_phong_fragment:wp,lights_phong_pars_fragment:Sp,lights_physical_fragment:Tp,lights_physical_pars_fragment:Ep,lights_fragment_begin:Ap,lights_fragment_maps:Rp,lights_fragment_end:Cp,logdepthbuf_fragment:Pp,logdepthbuf_pars_fragment:Ip,logdepthbuf_pars_vertex:Dp,logdepthbuf_vertex:Lp,map_fragment:Fp,map_pars_fragment:Up,map_particle_fragment:Np,map_particle_pars_fragment:kp,metalnessmap_fragment:Op,metalnessmap_pars_fragment:zp,morphinstance_vertex:Bp,morphcolor_vertex:Vp,morphnormal_vertex:Gp,morphtarget_pars_vertex:Hp,morphtarget_vertex:Wp,normal_fragment_begin:qp,normal_fragment_maps:Xp,normal_pars_fragment:jp,normal_pars_vertex:Yp,normal_vertex:Kp,normalmap_pars_fragment:Jp,clearcoat_normal_fragment_begin:Zp,clearcoat_normal_fragment_maps:$p,clearcoat_pars_fragment:Qp,iridescence_pars_fragment:em,opaque_fragment:tm,packing:nm,premultiplied_alpha_fragment:im,project_vertex:sm,dithering_fragment:rm,dithering_pars_fragment:am,roughnessmap_fragment:om,roughnessmap_pars_fragment:cm,shadowmap_pars_fragment:lm,shadowmap_pars_vertex:hm,shadowmap_vertex:um,shadowmask_pars_fragment:dm,skinbase_vertex:fm,skinning_pars_vertex:pm,skinning_vertex:mm,skinnormal_vertex:gm,specularmap_fragment:bm,specularmap_pars_fragment:xm,tonemapping_fragment:vm,tonemapping_pars_fragment:ym,transmission_fragment:_m,transmission_pars_fragment:Mm,uv_pars_fragment:wm,uv_pars_vertex:Sm,uv_vertex:Tm,worldpos_vertex:Em,background_vert:Am,background_frag:Rm,backgroundCube_vert:Cm,backgroundCube_frag:Pm,cube_vert:Im,cube_frag:Dm,depth_vert:Lm,depth_frag:Fm,distanceRGBA_vert:Um,distanceRGBA_frag:Nm,equirect_vert:km,equirect_frag:Om,linedashed_vert:zm,linedashed_frag:Bm,meshbasic_vert:Vm,meshbasic_frag:Gm,meshlambert_vert:Hm,meshlambert_frag:Wm,meshmatcap_vert:qm,meshmatcap_frag:Xm,meshnormal_vert:jm,meshnormal_frag:Ym,meshphong_vert:Km,meshphong_frag:Jm,meshphysical_vert:Zm,meshphysical_frag:$m,meshtoon_vert:Qm,meshtoon_frag:eg,points_vert:tg,points_frag:ng,shadow_vert:ig,shadow_frag:sg,sprite_vert:rg,sprite_frag:ag},ue={common:{diffuse:{value:new je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ze}},envmap:{envMap:{value:null},envMapRotation:{value:new ze},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ze},normalScale:{value:new Ke(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new je(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0},uvTransform:{value:new ze}},sprite:{diffuse:{value:new je(16777215)},opacity:{value:1},center:{value:new Ke(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}}},Dn={basic:{uniforms:Ut([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.fog]),vertexShader:Ve.meshbasic_vert,fragmentShader:Ve.meshbasic_frag},lambert:{uniforms:Ut([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,ue.lights,{emissive:{value:new je(0)}}]),vertexShader:Ve.meshlambert_vert,fragmentShader:Ve.meshlambert_frag},phong:{uniforms:Ut([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,ue.lights,{emissive:{value:new je(0)},specular:{value:new je(1118481)},shininess:{value:30}}]),vertexShader:Ve.meshphong_vert,fragmentShader:Ve.meshphong_frag},standard:{uniforms:Ut([ue.common,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.roughnessmap,ue.metalnessmap,ue.fog,ue.lights,{emissive:{value:new je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ve.meshphysical_vert,fragmentShader:Ve.meshphysical_frag},toon:{uniforms:Ut([ue.common,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.gradientmap,ue.fog,ue.lights,{emissive:{value:new je(0)}}]),vertexShader:Ve.meshtoon_vert,fragmentShader:Ve.meshtoon_frag},matcap:{uniforms:Ut([ue.common,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,{matcap:{value:null}}]),vertexShader:Ve.meshmatcap_vert,fragmentShader:Ve.meshmatcap_frag},points:{uniforms:Ut([ue.points,ue.fog]),vertexShader:Ve.points_vert,fragmentShader:Ve.points_frag},dashed:{uniforms:Ut([ue.common,ue.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ve.linedashed_vert,fragmentShader:Ve.linedashed_frag},depth:{uniforms:Ut([ue.common,ue.displacementmap]),vertexShader:Ve.depth_vert,fragmentShader:Ve.depth_frag},normal:{uniforms:Ut([ue.common,ue.bumpmap,ue.normalmap,ue.displacementmap,{opacity:{value:1}}]),vertexShader:Ve.meshnormal_vert,fragmentShader:Ve.meshnormal_frag},sprite:{uniforms:Ut([ue.sprite,ue.fog]),vertexShader:Ve.sprite_vert,fragmentShader:Ve.sprite_frag},background:{uniforms:{uvTransform:{value:new ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ve.background_vert,fragmentShader:Ve.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ze}},vertexShader:Ve.backgroundCube_vert,fragmentShader:Ve.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ve.cube_vert,fragmentShader:Ve.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ve.equirect_vert,fragmentShader:Ve.equirect_frag},distanceRGBA:{uniforms:Ut([ue.common,ue.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ve.distanceRGBA_vert,fragmentShader:Ve.distanceRGBA_frag},shadow:{uniforms:Ut([ue.lights,ue.fog,{color:{value:new je(0)},opacity:{value:1}}]),vertexShader:Ve.shadow_vert,fragmentShader:Ve.shadow_frag}};Dn.physical={uniforms:Ut([Dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ze},clearcoatNormalScale:{value:new Ke(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ze},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ze},sheen:{value:0},sheenColor:{value:new je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ze},transmissionSamplerSize:{value:new Ke},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ze},attenuationDistance:{value:0},attenuationColor:{value:new je(0)},specularColor:{value:new je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ze},anisotropyVector:{value:new Ke},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ze}}]),vertexShader:Ve.meshphysical_vert,fragmentShader:Ve.meshphysical_frag};var fo={r:0,b:0,g:0},Di=new zt,og=new Xe;function cg(i,e,t,n,s,r,a){let o=new je(0),c=r===!0?0:1,l,u,h=null,d=0,p=null;function g(y){let v=y.isScene===!0?y.background:null;return v&&v.isTexture&&(v=(y.backgroundBlurriness>0?t:e).get(v)),v}function b(y){let v=!1,E=g(y);E===null?f(o,c):E&&E.isColor&&(f(E,1),v=!0);let A=i.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,a):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(y,v){let E=g(v);E&&(E.isCubeTexture||E.mapping===or)?(u===void 0&&(u=new ht(new fs(1,1,1),new tt({name:"BackgroundCubeMaterial",uniforms:Ii(Dn.backgroundCube.uniforms),vertexShader:Dn.backgroundCube.vertexShader,fragmentShader:Dn.backgroundCube.fragmentShader,side:Pt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(A,M,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),Di.copy(v.backgroundRotation),Di.x*=-1,Di.y*=-1,Di.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(Di.y*=-1,Di.z*=-1),u.material.uniforms.envMap.value=E,u.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(og.makeRotationFromEuler(Di)),u.material.toneMapped=Ye.getTransfer(E.colorSpace)!==$e,(h!==E||d!==E.version||p!==i.toneMapping)&&(u.material.needsUpdate=!0,h=E,d=E.version,p=i.toneMapping),u.layers.enableAll(),y.unshift(u,u.geometry,u.material,0,0,null)):E&&E.isTexture&&(l===void 0&&(l=new ht(new Xt(2,2),new tt({name:"BackgroundMaterial",uniforms:Ii(Dn.background.uniforms),vertexShader:Dn.background.vertexShader,fragmentShader:Dn.background.fragmentShader,side:Hn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=E,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=Ye.getTransfer(E.colorSpace)!==$e,E.matrixAutoUpdate===!0&&E.updateMatrix(),l.material.uniforms.uvTransform.value.copy(E.matrix),(h!==E||d!==E.version||p!==i.toneMapping)&&(l.material.needsUpdate=!0,h=E,d=E.version,p=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function f(y,v){y.getRGB(fo,Hc(i)),n.buffers.color.setClear(fo.r,fo.g,fo.b,v,a)}function x(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,v=1){o.set(y),c=v,f(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(y){c=y,f(o,c)},render:b,addToRenderList:m,dispose:x}}function lg(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(w,P,N,L,U){let V=!1,G=h(L,N,P);r!==G&&(r=G,l(r.object)),V=p(w,L,N,U),V&&g(w,L,N,U),U!==null&&e.update(U,i.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,v(w,P,N,L),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function c(){return i.createVertexArray()}function l(w){return i.bindVertexArray(w)}function u(w){return i.deleteVertexArray(w)}function h(w,P,N){let L=N.wireframe===!0,U=n[w.id];U===void 0&&(U={},n[w.id]=U);let V=U[P.id];V===void 0&&(V={},U[P.id]=V);let G=V[L];return G===void 0&&(G=d(c()),V[L]=G),G}function d(w){let P=[],N=[],L=[];for(let U=0;U<t;U++)P[U]=0,N[U]=0,L[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:N,attributeDivisors:L,object:w,attributes:{},index:null}}function p(w,P,N,L){let U=r.attributes,V=P.attributes,G=0,K=N.getAttributes();for(let z in K)if(K[z].location>=0){let ee=U[z],ae=V[z];if(ae===void 0&&(z==="instanceMatrix"&&w.instanceMatrix&&(ae=w.instanceMatrix),z==="instanceColor"&&w.instanceColor&&(ae=w.instanceColor)),ee===void 0||ee.attribute!==ae||ae&&ee.data!==ae.data)return!0;G++}return r.attributesNum!==G||r.index!==L}function g(w,P,N,L){let U={},V=P.attributes,G=0,K=N.getAttributes();for(let z in K)if(K[z].location>=0){let ee=V[z];ee===void 0&&(z==="instanceMatrix"&&w.instanceMatrix&&(ee=w.instanceMatrix),z==="instanceColor"&&w.instanceColor&&(ee=w.instanceColor));let ae={};ae.attribute=ee,ee&&ee.data&&(ae.data=ee.data),U[z]=ae,G++}r.attributes=U,r.attributesNum=G,r.index=L}function b(){let w=r.newAttributes;for(let P=0,N=w.length;P<N;P++)w[P]=0}function m(w){f(w,0)}function f(w,P){let N=r.newAttributes,L=r.enabledAttributes,U=r.attributeDivisors;N[w]=1,L[w]===0&&(i.enableVertexAttribArray(w),L[w]=1),U[w]!==P&&(i.vertexAttribDivisor(w,P),U[w]=P)}function x(){let w=r.newAttributes,P=r.enabledAttributes;for(let N=0,L=P.length;N<L;N++)P[N]!==w[N]&&(i.disableVertexAttribArray(N),P[N]=0)}function y(w,P,N,L,U,V,G){G===!0?i.vertexAttribIPointer(w,P,N,U,V):i.vertexAttribPointer(w,P,N,L,U,V)}function v(w,P,N,L){b();let U=L.attributes,V=N.getAttributes(),G=P.defaultAttributeValues;for(let K in V){let z=V[K];if(z.location>=0){let Q=U[K];if(Q===void 0&&(K==="instanceMatrix"&&w.instanceMatrix&&(Q=w.instanceMatrix),K==="instanceColor"&&w.instanceColor&&(Q=w.instanceColor)),Q!==void 0){let ee=Q.normalized,ae=Q.itemSize,xe=e.get(Q);if(xe===void 0)continue;let Fe=xe.buffer,Ge=xe.type,Oe=xe.bytesPerElement,X=Ge===i.INT||Ge===i.UNSIGNED_INT||Q.gpuType===Da;if(Q.isInterleavedBufferAttribute){let q=Q.data,oe=q.stride,Ae=Q.offset;if(q.isInstancedInterleavedBuffer){for(let ve=0;ve<z.locationSize;ve++)f(z.location+ve,q.meshPerAttribute);w.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let ve=0;ve<z.locationSize;ve++)m(z.location+ve);i.bindBuffer(i.ARRAY_BUFFER,Fe);for(let ve=0;ve<z.locationSize;ve++)y(z.location+ve,ae/z.locationSize,Ge,ee,oe*Oe,(Ae+ae/z.locationSize*ve)*Oe,X)}else{if(Q.isInstancedBufferAttribute){for(let q=0;q<z.locationSize;q++)f(z.location+q,Q.meshPerAttribute);w.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let q=0;q<z.locationSize;q++)m(z.location+q);i.bindBuffer(i.ARRAY_BUFFER,Fe);for(let q=0;q<z.locationSize;q++)y(z.location+q,ae/z.locationSize,Ge,ee,ae*Oe,ae/z.locationSize*q*Oe,X)}}else if(G!==void 0){let ee=G[K];if(ee!==void 0)switch(ee.length){case 2:i.vertexAttrib2fv(z.location,ee);break;case 3:i.vertexAttrib3fv(z.location,ee);break;case 4:i.vertexAttrib4fv(z.location,ee);break;default:i.vertexAttrib1fv(z.location,ee)}}}}x()}function E(){C();for(let w in n){let P=n[w];for(let N in P){let L=P[N];for(let U in L)u(L[U].object),delete L[U];delete P[N]}delete n[w]}}function A(w){if(n[w.id]===void 0)return;let P=n[w.id];for(let N in P){let L=P[N];for(let U in L)u(L[U].object),delete L[U];delete P[N]}delete n[w.id]}function M(w){for(let P in n){let N=n[P];if(N[w.id]===void 0)continue;let L=N[w.id];for(let U in L)u(L[U].object),delete L[U];delete N[w.id]}}function C(){T(),a=!0,r!==s&&(r=s,l(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:T,dispose:E,releaseStatesOfGeometry:A,releaseStatesOfProgram:M,initAttributes:b,enableAttribute:m,disableUnusedAttributes:x}}function hg(i,e,t){let n;function s(l){n=l}function r(l,u){i.drawArrays(n,l,u),t.update(u,n,1)}function a(l,u,h){h!==0&&(i.drawArraysInstanced(n,l,u,h),t.update(u,n,h))}function o(l,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,u,0,h);let p=0;for(let g=0;g<h;g++)p+=u[g];t.update(p,n,1)}function c(l,u,h,d){if(h===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<l.length;g++)a(l[g],u[g],d[g]);else{p.multiDrawArraysInstancedWEBGL(n,l,0,u,0,d,0,h);let g=0;for(let b=0;b<h;b++)g+=u[b]*d[b];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function ug(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let M=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(M.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(M){return!(M!==fn&&n.convert(M)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(M){let C=M===li&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(M!==dn&&n.convert(M)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&M!==In&&!C)}function c(M){if(M==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";M="mediump"}return M==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=g>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:g,maxTextureSize:b,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:x,maxVaryings:y,maxFragmentUniforms:v,vertexTextures:E,maxSamples:A}}function dg(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Tn,o=new ze,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let p=h.length!==0||d||n!==0||s;return s=d,n=h.length,p},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,p){let g=h.clippingPlanes,b=h.clipIntersection,m=h.clipShadows,f=i.get(h);if(!s||g===null||g.length===0||r&&!m)r?u(null):l();else{let x=r?0:n,y=x*4,v=f.clippingState||null;c.value=v,v=u(g,d,y,p);for(let E=0;E!==y;++E)v[E]=t[E];f.clippingState=v,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,d,p,g){let b=h!==null?h.length:0,m=null;if(b!==0){if(m=c.value,g!==!0||m===null){let f=p+b*4,x=d.matrixWorldInverse;o.getNormalMatrix(x),(m===null||m.length<f)&&(m=new Float32Array(f));for(let y=0,v=p;y!==b;++y,v+=4)a.copy(h[y]).applyMatrix4(x,o),a.normal.toArray(m,v),m[v+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=b,e.numIntersection=0,m}}function fg(i){let e=new WeakMap;function t(a,o){return o===Ca?a.mapping=Ci:o===Pa&&(a.mapping=Pi),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Ca||o===Pa)if(e.has(a)){let c=e.get(a).texture;return t(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let l=new oa(c.height);return l.fromEquirectangularTexture(i,a),e.set(a,l),a.addEventListener("dispose",s),t(l.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var _s=4,jh=[.125,.215,.35,.446,.526,.582],Ui=20,jc=new Rn,Yh=new je,Yc=null,Kc=0,Jc=0,Zc=!1,Fi=(1+Math.sqrt(5))/2,ys=1/Fi,Kh=[new D(-Fi,ys,0),new D(Fi,ys,0),new D(-ys,0,Fi),new D(ys,0,Fi),new D(0,Fi,-ys),new D(0,Fi,ys),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],pg=new D,go=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=pg}=r;Yc=this._renderer.getRenderTarget(),Kc=this._renderer.getActiveCubeFace(),Jc=this._renderer.getActiveMipmapLevel(),Zc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=$h(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Zh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Yc,Kc,Jc),this._renderer.xr.enabled=Zc,e.scissorTest=!1,po(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ci||e.mapping===Pi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Yc=this._renderer.getRenderTarget(),Kc=this._renderer.getActiveCubeFace(),Jc=this._renderer.getActiveMipmapLevel(),Zc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Ct,minFilter:Ct,generateMipmaps:!1,type:li,format:fn,colorSpace:Mi,depthBuffer:!1},s=Jh(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Jh(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=mg(r)),this._blurMaterial=gg(r,e,t)}return s}_compileMaterial(e){let t=new ht(this._lodPlanes[0],e);this._renderer.compile(t,jc)}_sceneToCubeUV(e,t,n,s,r){let c=new yt(90,1,t,n),l=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,p=h.toneMapping;h.getClearColor(Yh),h.toneMapping=Xn,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null));let b=new Ks({name:"PMREM.Background",side:Pt,depthWrite:!1,depthTest:!1}),m=new ht(new fs,b),f=!1,x=e.background;x?x.isColor&&(b.color.copy(x),e.background=null,f=!0):(b.color.copy(Yh),f=!0);for(let y=0;y<6;y++){let v=y%3;v===0?(c.up.set(0,l[y],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+u[y],r.y,r.z)):v===1?(c.up.set(0,0,l[y]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+u[y],r.z)):(c.up.set(0,l[y],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+u[y]));let E=this._cubeSize;po(s,v*E,y>2?E:0,E,E),h.setRenderTarget(s),f&&h.render(m,c),h.render(e,c)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=p,h.autoClear=d,e.background=x}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Ci||e.mapping===Pi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=$h()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Zh());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new ht(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;po(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,jc)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Kh[(s-r-1)%Kh.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new ht(this._lodPlanes[s],l),d=l.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Ui-1),b=r/g,m=isFinite(r)?1+Math.floor(u*b):Ui;m>Ui&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ui}`);let f=[],x=0;for(let M=0;M<Ui;++M){let C=M/b,T=Math.exp(-C*C/2);f.push(T),M===0?x+=T:M<m&&(x+=2*T)}for(let M=0;M<f.length;M++)f[M]=f[M]/x;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=f,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:y}=this;d.dTheta.value=g,d.mipInt.value=y-n;let v=this._sizeLods[s],E=3*v*(s>y-_s?s-y+_s:0),A=4*(this._cubeSize-v);po(t,E,A,3*v,2*v),c.setRenderTarget(t),c.render(h,jc)}};function mg(i){let e=[],t=[],n=[],s=i,r=i-_s+1+jh.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let c=1/o;a>i-_s?c=jh[a-i+_s-1]:a===0&&(c=0),n.push(c);let l=1/(o-2),u=-l,h=1+l,d=[u,u,h,u,h,h,u,u,h,h,u,h],p=6,g=6,b=3,m=2,f=1,x=new Float32Array(b*g*p),y=new Float32Array(m*g*p),v=new Float32Array(f*g*p);for(let A=0;A<p;A++){let M=A%3*2/3-1,C=A>2?0:-1,T=[M,C,0,M+2/3,C,0,M+2/3,C+1,0,M,C,0,M+2/3,C+1,0,M,C+1,0];x.set(T,b*g*A),y.set(d,m*g*A);let w=[A,A,A,A,A,A];v.set(w,f*g*A)}let E=new nn;E.setAttribute("position",new At(x,b)),E.setAttribute("uv",new At(y,m)),E.setAttribute("faceIndex",new At(v,f)),e.push(E),s>_s&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Jh(i,e,t){let n=new Ft(i,e,t);return n.texture.mapping=or,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function po(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function gg(i,e,t){let n=new Float32Array(Ui),s=new D(0,1,0);return new tt({name:"SphericalGaussianBlur",defines:{n:Ui,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:ol(),fragmentShader:`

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
		`,blending:qn,depthTest:!1,depthWrite:!1})}function Zh(){return new tt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ol(),fragmentShader:`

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
		`,blending:qn,depthTest:!1,depthWrite:!1})}function $h(){return new tt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ol(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:qn,depthTest:!1,depthWrite:!1})}function ol(){return`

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
	`}function bg(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let c=o.mapping,l=c===Ca||c===Pa,u=c===Ci||c===Pi;if(l||u){let h=e.get(o),d=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new go(i)),h=l?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{let p=o.image;return l&&p&&p.height>0||u&&p&&s(p)?(t===null&&(t=new go(i)),h=l?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let c=0,l=6;for(let u=0;u<l;u++)o[u]!==void 0&&c++;return c===l}function r(o){let c=o.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function xg(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&hs("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function vg(i,e,t,n){let s={},r=new WeakMap;function a(h){let d=h.target;d.index!==null&&e.remove(d.index);for(let g in d.attributes)e.remove(d.attributes[g]);d.removeEventListener("dispose",a),delete s[d.id];let p=r.get(d);p&&(e.remove(p),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(h,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function c(h){let d=h.attributes;for(let p in d)e.update(d[p],i.ARRAY_BUFFER)}function l(h){let d=[],p=h.index,g=h.attributes.position,b=0;if(p!==null){let x=p.array;b=p.version;for(let y=0,v=x.length;y<v;y+=3){let E=x[y+0],A=x[y+1],M=x[y+2];d.push(E,A,A,M,M,E)}}else if(g!==void 0){let x=g.array;b=g.version;for(let y=0,v=x.length/3-1;y<v;y+=3){let E=y+0,A=y+1,M=y+2;d.push(E,A,A,M,M,E)}}else return;let m=new(Gc(d)?Zs:Js)(d,1);m.version=b;let f=r.get(h);f&&e.remove(f),r.set(h,m)}function u(h){let d=r.get(h);if(d){let p=h.index;p!==null&&d.version<p.version&&l(h)}else l(h);return r.get(h)}return{get:o,update:c,getWireframeAttribute:u}}function yg(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,p){i.drawElements(n,p,r,d*a),t.update(p,n,1)}function l(d,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,d*a,g),t.update(p,n,g))}function u(d,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,d,0,g);let m=0;for(let f=0;f<g;f++)m+=p[f];t.update(m,n,1)}function h(d,p,g,b){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<d.length;f++)l(d[f]/a,p[f],b[f]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,d,0,b,0,g);let f=0;for(let x=0;x<g;x++)f+=p[x]*b[x];t.update(f,n,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function _g(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Mg(i,e,t){let n=new WeakMap,s=new st;function r(a,o,c){let l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0,d=n.get(o);if(d===void 0||d.count!==h){let T=function(){M.dispose(),n.delete(o),o.removeEventListener("dispose",T)};d!==void 0&&d.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,b=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],x=o.morphAttributes.color||[],y=0;p===!0&&(y=1),g===!0&&(y=2),b===!0&&(y=3);let v=o.attributes.position.count*y,E=1;v>e.maxTextureSize&&(E=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let A=new Float32Array(v*E*4*h),M=new js(A,v,E,h);M.type=In,M.needsUpdate=!0;let C=y*4;for(let w=0;w<h;w++){let P=m[w],N=f[w],L=x[w],U=v*E*4*w;for(let V=0;V<P.count;V++){let G=V*C;p===!0&&(s.fromBufferAttribute(P,V),A[U+G+0]=s.x,A[U+G+1]=s.y,A[U+G+2]=s.z,A[U+G+3]=0),g===!0&&(s.fromBufferAttribute(N,V),A[U+G+4]=s.x,A[U+G+5]=s.y,A[U+G+6]=s.z,A[U+G+7]=0),b===!0&&(s.fromBufferAttribute(L,V),A[U+G+8]=s.x,A[U+G+9]=s.y,A[U+G+10]=s.z,A[U+G+11]=L.itemSize===4?s.w:1)}}d={count:h,texture:M,size:new Ke(v,E)},n.set(o,d),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let p=0;for(let b=0;b<l.length;b++)p+=l[b];let g=o.morphTargetsRelative?1:1-p;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function wg(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,u=c.geometry,h=e.get(c,u);if(s.get(h)!==l&&(e.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return h}function a(){s=new WeakMap}function o(c){let l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:a}}var bu=new qt,Qh=new yn(1,1),xu=new js,vu=new sa,yu=new Qs,eu=[],tu=[],nu=new Float32Array(16),iu=new Float32Array(9),su=new Float32Array(4);function ws(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=eu[s];if(r===void 0&&(r=new Float32Array(s),eu[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function wt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function St(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function xo(i,e){let t=tu[e];t===void 0&&(t=new Int32Array(e),tu[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Sg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Tg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;i.uniform2fv(this.addr,e),St(t,e)}}function Eg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(wt(t,e))return;i.uniform3fv(this.addr,e),St(t,e)}}function Ag(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;i.uniform4fv(this.addr,e),St(t,e)}}function Rg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),St(t,e)}else{if(wt(t,n))return;su.set(n),i.uniformMatrix2fv(this.addr,!1,su),St(t,n)}}function Cg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),St(t,e)}else{if(wt(t,n))return;iu.set(n),i.uniformMatrix3fv(this.addr,!1,iu),St(t,n)}}function Pg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),St(t,e)}else{if(wt(t,n))return;nu.set(n),i.uniformMatrix4fv(this.addr,!1,nu),St(t,n)}}function Ig(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Dg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;i.uniform2iv(this.addr,e),St(t,e)}}function Lg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(wt(t,e))return;i.uniform3iv(this.addr,e),St(t,e)}}function Fg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;i.uniform4iv(this.addr,e),St(t,e)}}function Ug(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Ng(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;i.uniform2uiv(this.addr,e),St(t,e)}}function kg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(wt(t,e))return;i.uniform3uiv(this.addr,e),St(t,e)}}function Og(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;i.uniform4uiv(this.addr,e),St(t,e)}}function zg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Qh.compareFunction=pr,r=Qh):r=bu,t.setTexture2D(e||r,s)}function Bg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||vu,s)}function Vg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||yu,s)}function Gg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||xu,s)}function Hg(i){switch(i){case 5126:return Sg;case 35664:return Tg;case 35665:return Eg;case 35666:return Ag;case 35674:return Rg;case 35675:return Cg;case 35676:return Pg;case 5124:case 35670:return Ig;case 35667:case 35671:return Dg;case 35668:case 35672:return Lg;case 35669:case 35673:return Fg;case 5125:return Ug;case 36294:return Ng;case 36295:return kg;case 36296:return Og;case 35678:case 36198:case 36298:case 36306:case 35682:return zg;case 35679:case 36299:case 36307:return Bg;case 35680:case 36300:case 36308:case 36293:return Vg;case 36289:case 36303:case 36311:case 36292:return Gg}}function Wg(i,e){i.uniform1fv(this.addr,e)}function qg(i,e){let t=ws(e,this.size,2);i.uniform2fv(this.addr,t)}function Xg(i,e){let t=ws(e,this.size,3);i.uniform3fv(this.addr,t)}function jg(i,e){let t=ws(e,this.size,4);i.uniform4fv(this.addr,t)}function Yg(i,e){let t=ws(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Kg(i,e){let t=ws(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Jg(i,e){let t=ws(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Zg(i,e){i.uniform1iv(this.addr,e)}function $g(i,e){i.uniform2iv(this.addr,e)}function Qg(i,e){i.uniform3iv(this.addr,e)}function e0(i,e){i.uniform4iv(this.addr,e)}function t0(i,e){i.uniform1uiv(this.addr,e)}function n0(i,e){i.uniform2uiv(this.addr,e)}function i0(i,e){i.uniform3uiv(this.addr,e)}function s0(i,e){i.uniform4uiv(this.addr,e)}function r0(i,e,t){let n=this.cache,s=e.length,r=xo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),St(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||bu,r[a])}function a0(i,e,t){let n=this.cache,s=e.length,r=xo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),St(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||vu,r[a])}function o0(i,e,t){let n=this.cache,s=e.length,r=xo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),St(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||yu,r[a])}function c0(i,e,t){let n=this.cache,s=e.length,r=xo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),St(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||xu,r[a])}function l0(i){switch(i){case 5126:return Wg;case 35664:return qg;case 35665:return Xg;case 35666:return jg;case 35674:return Yg;case 35675:return Kg;case 35676:return Jg;case 5124:case 35670:return Zg;case 35667:case 35671:return $g;case 35668:case 35672:return Qg;case 35669:case 35673:return e0;case 5125:return t0;case 36294:return n0;case 36295:return i0;case 36296:return s0;case 35678:case 36198:case 36298:case 36306:case 35682:return r0;case 35679:case 36299:case 36307:return a0;case 35680:case 36300:case 36308:case 36293:return o0;case 36289:case 36303:case 36311:case 36292:return c0}}var Qc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Hg(t.type)}},el=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=l0(t.type)}},tl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},$c=/(\w+)(\])?(\[|\.)?/g;function ru(i,e){i.seq.push(e),i.map[e.id]=e}function h0(i,e,t){let n=i.name,s=n.length;for($c.lastIndex=0;;){let r=$c.exec(n),a=$c.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){ru(t,l===void 0?new Qc(o,i,e):new el(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new tl(o),ru(t,h)),t=h}}}var Ms=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);h0(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function au(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var u0=37297,d0=0;function f0(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var ou=new ze;function p0(i){Ye._getMatrix(ou,Ye.workingColorSpace,i);let e=`mat3( ${ou.elements.map(t=>t.toFixed(4))} )`;switch(Ye.getTransfer(i)){case qs:return[e,"LinearTransferOETF"];case $e:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function cu(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+f0(i.getShaderSource(e),o)}else return r}function m0(i,e){let t=p0(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function g0(i,e){let t;switch(e){case wh:t="Linear";break;case Sh:t="Reinhard";break;case Th:t="Cineon";break;case Eh:t="ACESFilmic";break;case Rh:t="AgX";break;case Ch:t="Neutral";break;case Ah:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var mo=new D;function b0(){Ye.getLuminanceCoefficients(mo);let i=mo.x.toFixed(4),e=mo.y.toFixed(4),t=mo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function x0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(mr).join(`
`)}function v0(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function y0(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function mr(i){return i!==""}function lu(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function hu(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var _0=/^[ \t]*#include +<([\w\d./]+)>/gm;function nl(i){return i.replace(_0,w0)}var M0=new Map;function w0(i,e){let t=Ve[e];if(t===void 0){let n=M0.get(e);if(n!==void 0)t=Ve[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return nl(t)}var S0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function uu(i){return i.replace(S0,T0)}function T0(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function du(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function E0(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Rc?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===rh?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Cn&&(e="SHADOWMAP_TYPE_VSM"),e}function A0(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ci:case Pi:e="ENVMAP_TYPE_CUBE";break;case or:e="ENVMAP_TYPE_CUBE_UV";break}return e}function R0(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Pi&&(e="ENVMAP_MODE_REFRACTION"),e}function C0(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Dc:e="ENVMAP_BLENDING_MULTIPLY";break;case _h:e="ENVMAP_BLENDING_MIX";break;case Mh:e="ENVMAP_BLENDING_ADD";break}return e}function P0(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function I0(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=E0(t),l=A0(t),u=R0(t),h=C0(t),d=P0(t),p=x0(t),g=v0(r),b=s.createProgram(),m,f,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(mr).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(mr).join(`
`),f.length>0&&(f+=`
`)):(m=[du(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(mr).join(`
`),f=[du(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Xn?"#define TONE_MAPPING":"",t.toneMapping!==Xn?Ve.tonemapping_pars_fragment:"",t.toneMapping!==Xn?g0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ve.colorspace_pars_fragment,m0("linearToOutputTexel",t.outputColorSpace),b0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(mr).join(`
`)),a=nl(a),a=lu(a,t),a=hu(a,t),o=nl(o),o=lu(o,t),o=hu(o,t),a=uu(a),o=uu(o),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",t.glslVersion===Vc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Vc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let y=x+m+a,v=x+f+o,E=au(s,s.VERTEX_SHADER,y),A=au(s,s.FRAGMENT_SHADER,v);s.attachShader(b,E),s.attachShader(b,A),t.index0AttributeName!==void 0?s.bindAttribLocation(b,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(b,0,"position"),s.linkProgram(b);function M(P){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(b)||"",L=s.getShaderInfoLog(E)||"",U=s.getShaderInfoLog(A)||"",V=N.trim(),G=L.trim(),K=U.trim(),z=!0,Q=!0;if(s.getProgramParameter(b,s.LINK_STATUS)===!1)if(z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,b,E,A);else{let ee=cu(s,E,"vertex"),ae=cu(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(b,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+V+`
`+ee+`
`+ae)}else V!==""?console.warn("THREE.WebGLProgram: Program Info Log:",V):(G===""||K==="")&&(Q=!1);Q&&(P.diagnostics={runnable:z,programLog:V,vertexShader:{log:G,prefix:m},fragmentShader:{log:K,prefix:f}})}s.deleteShader(E),s.deleteShader(A),C=new Ms(s,b),T=y0(s,b)}let C;this.getUniforms=function(){return C===void 0&&M(this),C};let T;this.getAttributes=function(){return T===void 0&&M(this),T};let w=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(b,u0)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(b),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=d0++,this.cacheKey=e,this.usedTimes=1,this.program=b,this.vertexShader=E,this.fragmentShader=A,this}var D0=0,il=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new sl(e),t.set(e,n)),n}},sl=class{constructor(e){this.id=D0++,this.code=e,this.usedTimes=0}};function L0(i,e,t,n,s,r,a){let o=new Ys,c=new il,l=new Set,u=[],h=s.logarithmicDepthBuffer,d=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function b(T){return l.add(T),T===0?"uv":`uv${T}`}function m(T,w,P,N,L){let U=N.fog,V=L.geometry,G=T.isMeshStandardMaterial?N.environment:null,K=(T.isMeshStandardMaterial?t:e).get(T.envMap||G),z=K&&K.mapping===or?K.image.height:null,Q=g[T.type];T.precision!==null&&(p=s.getMaxPrecision(T.precision),p!==T.precision&&console.warn("THREE.WebGLProgram.getParameters:",T.precision,"not supported, using",p,"instead."));let ee=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,ae=ee!==void 0?ee.length:0,xe=0;V.morphAttributes.position!==void 0&&(xe=1),V.morphAttributes.normal!==void 0&&(xe=2),V.morphAttributes.color!==void 0&&(xe=3);let Fe,Ge,Oe,X;if(Q){let Ze=Dn[Q];Fe=Ze.vertexShader,Ge=Ze.fragmentShader}else Fe=T.vertexShader,Ge=T.fragmentShader,c.update(T),Oe=c.getVertexShaderID(T),X=c.getFragmentShaderID(T);let q=i.getRenderTarget(),oe=i.state.buffers.depth.getReversed(),Ae=L.isInstancedMesh===!0,ve=L.isBatchedMesh===!0,He=!!T.map,Tt=!!T.matcap,I=!!K,rt=!!T.aoMap,Ne=!!T.lightMap,Z=!!T.bumpMap,ie=!!T.normalMap,Ce=!!T.displacementMap,he=!!T.emissiveMap,Ue=!!T.metalnessMap,dt=!!T.roughnessMap,nt=T.anisotropy>0,R=T.clearcoat>0,_=T.dispersion>0,B=T.iridescence>0,Y=T.sheen>0,$=T.transmission>0,j=nt&&!!T.anisotropyMap,Te=R&&!!T.clearcoatMap,ce=R&&!!T.clearcoatNormalMap,Me=R&&!!T.clearcoatRoughnessMap,we=B&&!!T.iridescenceMap,se=B&&!!T.iridescenceThicknessMap,pe=Y&&!!T.sheenColorMap,De=Y&&!!T.sheenRoughnessMap,Se=!!T.specularMap,de=!!T.specularColorMap,Be=!!T.specularIntensityMap,F=$&&!!T.transmissionMap,re=$&&!!T.thicknessMap,le=!!T.gradientMap,be=!!T.alphaMap,te=T.alphaTest>0,J=!!T.alphaHash,_e=!!T.extensions,ke=Xn;T.toneMapped&&(q===null||q.isXRRenderTarget===!0)&&(ke=i.toneMapping);let at={shaderID:Q,shaderType:T.type,shaderName:T.name,vertexShader:Fe,fragmentShader:Ge,defines:T.defines,customVertexShaderID:Oe,customFragmentShaderID:X,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:p,batching:ve,batchingColor:ve&&L._colorsTexture!==null,instancing:Ae,instancingColor:Ae&&L.instanceColor!==null,instancingMorph:Ae&&L.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:q===null?i.outputColorSpace:q.isXRRenderTarget===!0?q.texture.colorSpace:Mi,alphaToCoverage:!!T.alphaToCoverage,map:He,matcap:Tt,envMap:I,envMapMode:I&&K.mapping,envMapCubeUVHeight:z,aoMap:rt,lightMap:Ne,bumpMap:Z,normalMap:ie,displacementMap:d&&Ce,emissiveMap:he,normalMapObjectSpace:ie&&T.normalMapType===Fh,normalMapTangentSpace:ie&&T.normalMapType===Lh,metalnessMap:Ue,roughnessMap:dt,anisotropy:nt,anisotropyMap:j,clearcoat:R,clearcoatMap:Te,clearcoatNormalMap:ce,clearcoatRoughnessMap:Me,dispersion:_,iridescence:B,iridescenceMap:we,iridescenceThicknessMap:se,sheen:Y,sheenColorMap:pe,sheenRoughnessMap:De,specularMap:Se,specularColorMap:de,specularIntensityMap:Be,transmission:$,transmissionMap:F,thicknessMap:re,gradientMap:le,opaque:T.transparent===!1&&T.blending===yi&&T.alphaToCoverage===!1,alphaMap:be,alphaTest:te,alphaHash:J,combine:T.combine,mapUv:He&&b(T.map.channel),aoMapUv:rt&&b(T.aoMap.channel),lightMapUv:Ne&&b(T.lightMap.channel),bumpMapUv:Z&&b(T.bumpMap.channel),normalMapUv:ie&&b(T.normalMap.channel),displacementMapUv:Ce&&b(T.displacementMap.channel),emissiveMapUv:he&&b(T.emissiveMap.channel),metalnessMapUv:Ue&&b(T.metalnessMap.channel),roughnessMapUv:dt&&b(T.roughnessMap.channel),anisotropyMapUv:j&&b(T.anisotropyMap.channel),clearcoatMapUv:Te&&b(T.clearcoatMap.channel),clearcoatNormalMapUv:ce&&b(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Me&&b(T.clearcoatRoughnessMap.channel),iridescenceMapUv:we&&b(T.iridescenceMap.channel),iridescenceThicknessMapUv:se&&b(T.iridescenceThicknessMap.channel),sheenColorMapUv:pe&&b(T.sheenColorMap.channel),sheenRoughnessMapUv:De&&b(T.sheenRoughnessMap.channel),specularMapUv:Se&&b(T.specularMap.channel),specularColorMapUv:de&&b(T.specularColorMap.channel),specularIntensityMapUv:Be&&b(T.specularIntensityMap.channel),transmissionMapUv:F&&b(T.transmissionMap.channel),thicknessMapUv:re&&b(T.thicknessMap.channel),alphaMapUv:be&&b(T.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(ie||nt),vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!V.attributes.uv&&(He||be),fog:!!U,useFog:T.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:T.flatShading===!0&&T.wireframe===!1,sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:oe,skinning:L.isSkinnedMesh===!0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:ae,morphTextureStride:xe,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:T.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:ke,decodeVideoTexture:He&&T.map.isVideoTexture===!0&&Ye.getTransfer(T.map.colorSpace)===$e,decodeVideoTextureEmissive:he&&T.emissiveMap.isVideoTexture===!0&&Ye.getTransfer(T.emissiveMap.colorSpace)===$e,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===bt,flipSided:T.side===Pt,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:_e&&T.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(_e&&T.extensions.multiDraw===!0||ve)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return at.vertexUv1s=l.has(1),at.vertexUv2s=l.has(2),at.vertexUv3s=l.has(3),l.clear(),at}function f(T){let w=[];if(T.shaderID?w.push(T.shaderID):(w.push(T.customVertexShaderID),w.push(T.customFragmentShaderID)),T.defines!==void 0)for(let P in T.defines)w.push(P),w.push(T.defines[P]);return T.isRawShaderMaterial===!1&&(x(w,T),y(w,T),w.push(i.outputColorSpace)),w.push(T.customProgramCacheKey),w.join()}function x(T,w){T.push(w.precision),T.push(w.outputColorSpace),T.push(w.envMapMode),T.push(w.envMapCubeUVHeight),T.push(w.mapUv),T.push(w.alphaMapUv),T.push(w.lightMapUv),T.push(w.aoMapUv),T.push(w.bumpMapUv),T.push(w.normalMapUv),T.push(w.displacementMapUv),T.push(w.emissiveMapUv),T.push(w.metalnessMapUv),T.push(w.roughnessMapUv),T.push(w.anisotropyMapUv),T.push(w.clearcoatMapUv),T.push(w.clearcoatNormalMapUv),T.push(w.clearcoatRoughnessMapUv),T.push(w.iridescenceMapUv),T.push(w.iridescenceThicknessMapUv),T.push(w.sheenColorMapUv),T.push(w.sheenRoughnessMapUv),T.push(w.specularMapUv),T.push(w.specularColorMapUv),T.push(w.specularIntensityMapUv),T.push(w.transmissionMapUv),T.push(w.thicknessMapUv),T.push(w.combine),T.push(w.fogExp2),T.push(w.sizeAttenuation),T.push(w.morphTargetsCount),T.push(w.morphAttributeCount),T.push(w.numDirLights),T.push(w.numPointLights),T.push(w.numSpotLights),T.push(w.numSpotLightMaps),T.push(w.numHemiLights),T.push(w.numRectAreaLights),T.push(w.numDirLightShadows),T.push(w.numPointLightShadows),T.push(w.numSpotLightShadows),T.push(w.numSpotLightShadowsWithMaps),T.push(w.numLightProbes),T.push(w.shadowMapType),T.push(w.toneMapping),T.push(w.numClippingPlanes),T.push(w.numClipIntersection),T.push(w.depthPacking)}function y(T,w){o.disableAll(),w.supportsVertexTextures&&o.enable(0),w.instancing&&o.enable(1),w.instancingColor&&o.enable(2),w.instancingMorph&&o.enable(3),w.matcap&&o.enable(4),w.envMap&&o.enable(5),w.normalMapObjectSpace&&o.enable(6),w.normalMapTangentSpace&&o.enable(7),w.clearcoat&&o.enable(8),w.iridescence&&o.enable(9),w.alphaTest&&o.enable(10),w.vertexColors&&o.enable(11),w.vertexAlphas&&o.enable(12),w.vertexUv1s&&o.enable(13),w.vertexUv2s&&o.enable(14),w.vertexUv3s&&o.enable(15),w.vertexTangents&&o.enable(16),w.anisotropy&&o.enable(17),w.alphaHash&&o.enable(18),w.batching&&o.enable(19),w.dispersion&&o.enable(20),w.batchingColor&&o.enable(21),w.gradientMap&&o.enable(22),T.push(o.mask),o.disableAll(),w.fog&&o.enable(0),w.useFog&&o.enable(1),w.flatShading&&o.enable(2),w.logarithmicDepthBuffer&&o.enable(3),w.reversedDepthBuffer&&o.enable(4),w.skinning&&o.enable(5),w.morphTargets&&o.enable(6),w.morphNormals&&o.enable(7),w.morphColors&&o.enable(8),w.premultipliedAlpha&&o.enable(9),w.shadowMapEnabled&&o.enable(10),w.doubleSided&&o.enable(11),w.flipSided&&o.enable(12),w.useDepthPacking&&o.enable(13),w.dithering&&o.enable(14),w.transmission&&o.enable(15),w.sheen&&o.enable(16),w.opaque&&o.enable(17),w.pointsUvs&&o.enable(18),w.decodeVideoTexture&&o.enable(19),w.decodeVideoTextureEmissive&&o.enable(20),w.alphaToCoverage&&o.enable(21),T.push(o.mask)}function v(T){let w=g[T.type],P;if(w){let N=Dn[w];P=qh.clone(N.uniforms)}else P=T.uniforms;return P}function E(T,w){let P;for(let N=0,L=u.length;N<L;N++){let U=u[N];if(U.cacheKey===w){P=U,++P.usedTimes;break}}return P===void 0&&(P=new I0(i,w,T,r),u.push(P)),P}function A(T){if(--T.usedTimes===0){let w=u.indexOf(T);u[w]=u[u.length-1],u.pop(),T.destroy()}}function M(T){c.remove(T)}function C(){c.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:v,acquireProgram:E,releaseProgram:A,releaseShaderCache:M,programs:u,dispose:C}}function F0(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function U0(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function fu(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function pu(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(h,d,p,g,b,m){let f=i[e];return f===void 0?(f={id:h.id,object:h,geometry:d,material:p,groupOrder:g,renderOrder:h.renderOrder,z:b,group:m},i[e]=f):(f.id=h.id,f.object=h,f.geometry=d,f.material=p,f.groupOrder=g,f.renderOrder=h.renderOrder,f.z=b,f.group=m),e++,f}function o(h,d,p,g,b,m){let f=a(h,d,p,g,b,m);p.transmission>0?n.push(f):p.transparent===!0?s.push(f):t.push(f)}function c(h,d,p,g,b,m){let f=a(h,d,p,g,b,m);p.transmission>0?n.unshift(f):p.transparent===!0?s.unshift(f):t.unshift(f)}function l(h,d){t.length>1&&t.sort(h||U0),n.length>1&&n.sort(d||fu),s.length>1&&s.sort(d||fu)}function u(){for(let h=e,d=i.length;h<d;h++){let p=i[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:u,sort:l}}function N0(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new pu,i.set(n,[a])):s>=r.length?(a=new pu,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function k0(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new je};break;case"SpotLight":t={position:new D,direction:new D,color:new je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new je,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new je,groundColor:new je};break;case"RectAreaLight":t={color:new je,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function O0(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ke};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ke};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ke,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var z0=0;function B0(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function V0(i){let e=new k0,t=O0(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new D);let s=new D,r=new Xe,a=new Xe;function o(l){let u=0,h=0,d=0;for(let T=0;T<9;T++)n.probe[T].set(0,0,0);let p=0,g=0,b=0,m=0,f=0,x=0,y=0,v=0,E=0,A=0,M=0;l.sort(B0);for(let T=0,w=l.length;T<w;T++){let P=l[T],N=P.color,L=P.intensity,U=P.distance,V=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)u+=N.r*L,h+=N.g*L,d+=N.b*L;else if(P.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(P.sh.coefficients[G],L);M++}else if(P.isDirectionalLight){let G=e.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let K=P.shadow,z=t.get(P);z.shadowIntensity=K.intensity,z.shadowBias=K.bias,z.shadowNormalBias=K.normalBias,z.shadowRadius=K.radius,z.shadowMapSize=K.mapSize,n.directionalShadow[p]=z,n.directionalShadowMap[p]=V,n.directionalShadowMatrix[p]=P.shadow.matrix,x++}n.directional[p]=G,p++}else if(P.isSpotLight){let G=e.get(P);G.position.setFromMatrixPosition(P.matrixWorld),G.color.copy(N).multiplyScalar(L),G.distance=U,G.coneCos=Math.cos(P.angle),G.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),G.decay=P.decay,n.spot[b]=G;let K=P.shadow;if(P.map&&(n.spotLightMap[E]=P.map,E++,K.updateMatrices(P),P.castShadow&&A++),n.spotLightMatrix[b]=K.matrix,P.castShadow){let z=t.get(P);z.shadowIntensity=K.intensity,z.shadowBias=K.bias,z.shadowNormalBias=K.normalBias,z.shadowRadius=K.radius,z.shadowMapSize=K.mapSize,n.spotShadow[b]=z,n.spotShadowMap[b]=V,v++}b++}else if(P.isRectAreaLight){let G=e.get(P);G.color.copy(N).multiplyScalar(L),G.halfWidth.set(P.width*.5,0,0),G.halfHeight.set(0,P.height*.5,0),n.rectArea[m]=G,m++}else if(P.isPointLight){let G=e.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),G.distance=P.distance,G.decay=P.decay,P.castShadow){let K=P.shadow,z=t.get(P);z.shadowIntensity=K.intensity,z.shadowBias=K.bias,z.shadowNormalBias=K.normalBias,z.shadowRadius=K.radius,z.shadowMapSize=K.mapSize,z.shadowCameraNear=K.camera.near,z.shadowCameraFar=K.camera.far,n.pointShadow[g]=z,n.pointShadowMap[g]=V,n.pointShadowMatrix[g]=P.shadow.matrix,y++}n.point[g]=G,g++}else if(P.isHemisphereLight){let G=e.get(P);G.skyColor.copy(P.color).multiplyScalar(L),G.groundColor.copy(P.groundColor).multiplyScalar(L),n.hemi[f]=G,f++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ue.LTC_FLOAT_1,n.rectAreaLTC2=ue.LTC_FLOAT_2):(n.rectAreaLTC1=ue.LTC_HALF_1,n.rectAreaLTC2=ue.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;let C=n.hash;(C.directionalLength!==p||C.pointLength!==g||C.spotLength!==b||C.rectAreaLength!==m||C.hemiLength!==f||C.numDirectionalShadows!==x||C.numPointShadows!==y||C.numSpotShadows!==v||C.numSpotMaps!==E||C.numLightProbes!==M)&&(n.directional.length=p,n.spot.length=b,n.rectArea.length=m,n.point.length=g,n.hemi.length=f,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=v+E-A,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=M,C.directionalLength=p,C.pointLength=g,C.spotLength=b,C.rectAreaLength=m,C.hemiLength=f,C.numDirectionalShadows=x,C.numPointShadows=y,C.numSpotShadows=v,C.numSpotMaps=E,C.numLightProbes=M,n.version=z0++)}function c(l,u){let h=0,d=0,p=0,g=0,b=0,m=u.matrixWorldInverse;for(let f=0,x=l.length;f<x;f++){let y=l[f];if(y.isDirectionalLight){let v=n.directional[h];v.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),h++}else if(y.isSpotLight){let v=n.spot[p];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),p++}else if(y.isRectAreaLight){let v=n.rectArea[g];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(m),a.identity(),r.copy(y.matrixWorld),r.premultiply(m),a.extractRotation(r),v.halfWidth.set(y.width*.5,0,0),v.halfHeight.set(0,y.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),g++}else if(y.isPointLight){let v=n.point[d];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(m),d++}else if(y.isHemisphereLight){let v=n.hemi[b];v.direction.setFromMatrixPosition(y.matrixWorld),v.direction.transformDirection(m),b++}}}return{setup:o,setupView:c,state:n}}function mu(i){let e=new V0(i),t=[],n=[];function s(u){l.camera=u,t.length=0,n.length=0}function r(u){t.push(u)}function a(u){n.push(u)}function o(){e.setup(t)}function c(u){e.setupView(t,u)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function G0(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new mu(i),e.set(s,[o])):r>=a.length?(o=new mu(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var H0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,W0=`uniform sampler2D shadow_pass;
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
}`;function q0(i,e,t){let n=new nr,s=new Ke,r=new Ke,a=new st,o=new ca({depthPacking:Dh}),c=new la,l={},u=t.maxTextureSize,h={[Hn]:Pt,[Pt]:Hn,[bt]:bt},d=new tt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ke},radius:{value:4}},vertexShader:H0,fragmentShader:W0}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let g=new nn;g.setAttribute("position",new At(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new ht(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Rc;let f=this.type;this.render=function(A,M,C){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;let T=i.getRenderTarget(),w=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),N=i.state;N.setBlending(qn),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let L=f!==Cn&&this.type===Cn,U=f===Cn&&this.type!==Cn;for(let V=0,G=A.length;V<G;V++){let K=A[V],z=K.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);let Q=z.getFrameExtents();if(s.multiply(Q),r.copy(z.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/Q.x),s.x=r.x*Q.x,z.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/Q.y),s.y=r.y*Q.y,z.mapSize.y=r.y)),z.map===null||L===!0||U===!0){let ae=this.type!==Cn?{minFilter:Rt,magFilter:Rt}:{};z.map!==null&&z.map.dispose(),z.map=new Ft(s.x,s.y,ae),z.map.texture.name=K.name+".shadowMap",z.camera.updateProjectionMatrix()}i.setRenderTarget(z.map),i.clear();let ee=z.getViewportCount();for(let ae=0;ae<ee;ae++){let xe=z.getViewport(ae);a.set(r.x*xe.x,r.y*xe.y,r.x*xe.z,r.y*xe.w),N.viewport(a),z.updateMatrices(K,ae),n=z.getFrustum(),v(M,C,z.camera,K,this.type)}z.isPointLightShadow!==!0&&this.type===Cn&&x(z,C),z.needsUpdate=!1}f=this.type,m.needsUpdate=!1,i.setRenderTarget(T,w,P)};function x(A,M){let C=e.update(b);d.defines.VSM_SAMPLES!==A.blurSamples&&(d.defines.VSM_SAMPLES=A.blurSamples,p.defines.VSM_SAMPLES=A.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new Ft(s.x,s.y)),d.uniforms.shadow_pass.value=A.map.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(M,null,C,d,b,null),p.uniforms.shadow_pass.value=A.mapPass.texture,p.uniforms.resolution.value=A.mapSize,p.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(M,null,C,p,b,null)}function y(A,M,C,T){let w=null,P=C.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(P!==void 0)w=P;else if(w=C.isPointLight===!0?c:o,i.localClippingEnabled&&M.clipShadows===!0&&Array.isArray(M.clippingPlanes)&&M.clippingPlanes.length!==0||M.displacementMap&&M.displacementScale!==0||M.alphaMap&&M.alphaTest>0||M.map&&M.alphaTest>0||M.alphaToCoverage===!0){let N=w.uuid,L=M.uuid,U=l[N];U===void 0&&(U={},l[N]=U);let V=U[L];V===void 0&&(V=w.clone(),U[L]=V,M.addEventListener("dispose",E)),w=V}if(w.visible=M.visible,w.wireframe=M.wireframe,T===Cn?w.side=M.shadowSide!==null?M.shadowSide:M.side:w.side=M.shadowSide!==null?M.shadowSide:h[M.side],w.alphaMap=M.alphaMap,w.alphaTest=M.alphaToCoverage===!0?.5:M.alphaTest,w.map=M.map,w.clipShadows=M.clipShadows,w.clippingPlanes=M.clippingPlanes,w.clipIntersection=M.clipIntersection,w.displacementMap=M.displacementMap,w.displacementScale=M.displacementScale,w.displacementBias=M.displacementBias,w.wireframeLinewidth=M.wireframeLinewidth,w.linewidth=M.linewidth,C.isPointLight===!0&&w.isMeshDistanceMaterial===!0){let N=i.properties.get(w);N.light=C}return w}function v(A,M,C,T,w){if(A.visible===!1)return;if(A.layers.test(M.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&w===Cn)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,A.matrixWorld);let L=e.update(A),U=A.material;if(Array.isArray(U)){let V=L.groups;for(let G=0,K=V.length;G<K;G++){let z=V[G],Q=U[z.materialIndex];if(Q&&Q.visible){let ee=y(A,Q,T,w);A.onBeforeShadow(i,A,M,C,L,ee,z),i.renderBufferDirect(C,null,L,ee,A,z),A.onAfterShadow(i,A,M,C,L,ee,z)}}}else if(U.visible){let V=y(A,U,T,w);A.onBeforeShadow(i,A,M,C,L,V,null),i.renderBufferDirect(C,null,L,V,A,null),A.onAfterShadow(i,A,M,C,L,V,null)}}let N=A.children;for(let L=0,U=N.length;L<U;L++)v(N[L],M,C,T,w)}function E(A){A.target.removeEventListener("dispose",E);for(let C in l){let T=l[C],w=A.target.uuid;w in T&&(T[w].dispose(),delete T[w])}}}var X0={[Ma]:wa,[Sa]:Aa,[Ta]:Ra,[_i]:Ea,[wa]:Ma,[Aa]:Sa,[Ra]:Ta,[Ea]:_i};function j0(i,e){function t(){let F=!1,re=new st,le=null,be=new st(0,0,0,0);return{setMask:function(te){le!==te&&!F&&(i.colorMask(te,te,te,te),le=te)},setLocked:function(te){F=te},setClear:function(te,J,_e,ke,at){at===!0&&(te*=ke,J*=ke,_e*=ke),re.set(te,J,_e,ke),be.equals(re)===!1&&(i.clearColor(te,J,_e,ke),be.copy(re))},reset:function(){F=!1,le=null,be.set(-1,0,0,0)}}}function n(){let F=!1,re=!1,le=null,be=null,te=null;return{setReversed:function(J){if(re!==J){let _e=e.get("EXT_clip_control");J?_e.clipControlEXT(_e.LOWER_LEFT_EXT,_e.ZERO_TO_ONE_EXT):_e.clipControlEXT(_e.LOWER_LEFT_EXT,_e.NEGATIVE_ONE_TO_ONE_EXT),re=J;let ke=te;te=null,this.setClear(ke)}},getReversed:function(){return re},setTest:function(J){J?q(i.DEPTH_TEST):oe(i.DEPTH_TEST)},setMask:function(J){le!==J&&!F&&(i.depthMask(J),le=J)},setFunc:function(J){if(re&&(J=X0[J]),be!==J){switch(J){case Ma:i.depthFunc(i.NEVER);break;case wa:i.depthFunc(i.ALWAYS);break;case Sa:i.depthFunc(i.LESS);break;case _i:i.depthFunc(i.LEQUAL);break;case Ta:i.depthFunc(i.EQUAL);break;case Ea:i.depthFunc(i.GEQUAL);break;case Aa:i.depthFunc(i.GREATER);break;case Ra:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}be=J}},setLocked:function(J){F=J},setClear:function(J){te!==J&&(re&&(J=1-J),i.clearDepth(J),te=J)},reset:function(){F=!1,le=null,be=null,te=null,re=!1}}}function s(){let F=!1,re=null,le=null,be=null,te=null,J=null,_e=null,ke=null,at=null;return{setTest:function(Ze){F||(Ze?q(i.STENCIL_TEST):oe(i.STENCIL_TEST))},setMask:function(Ze){re!==Ze&&!F&&(i.stencilMask(Ze),re=Ze)},setFunc:function(Ze,Nn,Sn){(le!==Ze||be!==Nn||te!==Sn)&&(i.stencilFunc(Ze,Nn,Sn),le=Ze,be=Nn,te=Sn)},setOp:function(Ze,Nn,Sn){(J!==Ze||_e!==Nn||ke!==Sn)&&(i.stencilOp(Ze,Nn,Sn),J=Ze,_e=Nn,ke=Sn)},setLocked:function(Ze){F=Ze},setClear:function(Ze){at!==Ze&&(i.clearStencil(Ze),at=Ze)},reset:function(){F=!1,re=null,le=null,be=null,te=null,J=null,_e=null,ke=null,at=null}}}let r=new t,a=new n,o=new s,c=new WeakMap,l=new WeakMap,u={},h={},d=new WeakMap,p=[],g=null,b=!1,m=null,f=null,x=null,y=null,v=null,E=null,A=null,M=new je(0,0,0),C=0,T=!1,w=null,P=null,N=null,L=null,U=null,V=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,K=0,z=i.getParameter(i.VERSION);z.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(z)[1]),G=K>=1):z.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),G=K>=2);let Q=null,ee={},ae=i.getParameter(i.SCISSOR_BOX),xe=i.getParameter(i.VIEWPORT),Fe=new st().fromArray(ae),Ge=new st().fromArray(xe);function Oe(F,re,le,be){let te=new Uint8Array(4),J=i.createTexture();i.bindTexture(F,J),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let _e=0;_e<le;_e++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(re,0,i.RGBA,1,1,be,0,i.RGBA,i.UNSIGNED_BYTE,te):i.texImage2D(re+_e,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,te);return J}let X={};X[i.TEXTURE_2D]=Oe(i.TEXTURE_2D,i.TEXTURE_2D,1),X[i.TEXTURE_CUBE_MAP]=Oe(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[i.TEXTURE_2D_ARRAY]=Oe(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),X[i.TEXTURE_3D]=Oe(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),q(i.DEPTH_TEST),a.setFunc(_i),Z(!1),ie(Ac),q(i.CULL_FACE),rt(qn);function q(F){u[F]!==!0&&(i.enable(F),u[F]=!0)}function oe(F){u[F]!==!1&&(i.disable(F),u[F]=!1)}function Ae(F,re){return h[F]!==re?(i.bindFramebuffer(F,re),h[F]=re,F===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=re),F===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=re),!0):!1}function ve(F,re){let le=p,be=!1;if(F){le=d.get(re),le===void 0&&(le=[],d.set(re,le));let te=F.textures;if(le.length!==te.length||le[0]!==i.COLOR_ATTACHMENT0){for(let J=0,_e=te.length;J<_e;J++)le[J]=i.COLOR_ATTACHMENT0+J;le.length=te.length,be=!0}}else le[0]!==i.BACK&&(le[0]=i.BACK,be=!0);be&&i.drawBuffers(le)}function He(F){return g!==F?(i.useProgram(F),g=F,!0):!1}let Tt={[An]:i.FUNC_ADD,[ah]:i.FUNC_SUBTRACT,[oh]:i.FUNC_REVERSE_SUBTRACT};Tt[ch]=i.MIN,Tt[lh]=i.MAX;let I={[_a]:i.ZERO,[Ri]:i.ONE,[hh]:i.SRC_COLOR,[rs]:i.SRC_ALPHA,[gh]:i.SRC_ALPHA_SATURATE,[ph]:i.DST_COLOR,[dh]:i.DST_ALPHA,[uh]:i.ONE_MINUS_SRC_COLOR,[as]:i.ONE_MINUS_SRC_ALPHA,[mh]:i.ONE_MINUS_DST_COLOR,[fh]:i.ONE_MINUS_DST_ALPHA,[bh]:i.CONSTANT_COLOR,[xh]:i.ONE_MINUS_CONSTANT_COLOR,[vh]:i.CONSTANT_ALPHA,[yh]:i.ONE_MINUS_CONSTANT_ALPHA};function rt(F,re,le,be,te,J,_e,ke,at,Ze){if(F===qn){b===!0&&(oe(i.BLEND),b=!1);return}if(b===!1&&(q(i.BLEND),b=!0),F!==ya){if(F!==m||Ze!==T){if((f!==An||v!==An)&&(i.blendEquation(i.FUNC_ADD),f=An,v=An),Ze)switch(F){case yi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Cc:i.blendFunc(i.ONE,i.ONE);break;case Pc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ic:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case yi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Cc:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Pc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ic:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}x=null,y=null,E=null,A=null,M.set(0,0,0),C=0,m=F,T=Ze}return}te=te||re,J=J||le,_e=_e||be,(re!==f||te!==v)&&(i.blendEquationSeparate(Tt[re],Tt[te]),f=re,v=te),(le!==x||be!==y||J!==E||_e!==A)&&(i.blendFuncSeparate(I[le],I[be],I[J],I[_e]),x=le,y=be,E=J,A=_e),(ke.equals(M)===!1||at!==C)&&(i.blendColor(ke.r,ke.g,ke.b,at),M.copy(ke),C=at),m=F,T=!1}function Ne(F,re){F.side===bt?oe(i.CULL_FACE):q(i.CULL_FACE);let le=F.side===Pt;re&&(le=!le),Z(le),F.blending===yi&&F.transparent===!1?rt(qn):rt(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let be=F.stencilWrite;o.setTest(be),be&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),he(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?q(i.SAMPLE_ALPHA_TO_COVERAGE):oe(i.SAMPLE_ALPHA_TO_COVERAGE)}function Z(F){w!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),w=F)}function ie(F){F!==ih?(q(i.CULL_FACE),F!==P&&(F===Ac?i.cullFace(i.BACK):F===sh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):oe(i.CULL_FACE),P=F}function Ce(F){F!==N&&(G&&i.lineWidth(F),N=F)}function he(F,re,le){F?(q(i.POLYGON_OFFSET_FILL),(L!==re||U!==le)&&(i.polygonOffset(re,le),L=re,U=le)):oe(i.POLYGON_OFFSET_FILL)}function Ue(F){F?q(i.SCISSOR_TEST):oe(i.SCISSOR_TEST)}function dt(F){F===void 0&&(F=i.TEXTURE0+V-1),Q!==F&&(i.activeTexture(F),Q=F)}function nt(F,re,le){le===void 0&&(Q===null?le=i.TEXTURE0+V-1:le=Q);let be=ee[le];be===void 0&&(be={type:void 0,texture:void 0},ee[le]=be),(be.type!==F||be.texture!==re)&&(Q!==le&&(i.activeTexture(le),Q=le),i.bindTexture(F,re||X[F]),be.type=F,be.texture=re)}function R(){let F=ee[Q];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function _(){try{i.compressedTexImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function B(){try{i.compressedTexImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Y(){try{i.texSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function $(){try{i.texSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function j(){try{i.compressedTexSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Te(){try{i.compressedTexSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ce(){try{i.texStorage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Me(){try{i.texStorage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function we(){try{i.texImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function se(){try{i.texImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function pe(F){Fe.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),Fe.copy(F))}function De(F){Ge.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),Ge.copy(F))}function Se(F,re){let le=l.get(re);le===void 0&&(le=new WeakMap,l.set(re,le));let be=le.get(F);be===void 0&&(be=i.getUniformBlockIndex(re,F.name),le.set(F,be))}function de(F,re){let be=l.get(re).get(F);c.get(re)!==be&&(i.uniformBlockBinding(re,be,F.__bindingPointIndex),c.set(re,be))}function Be(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},Q=null,ee={},h={},d=new WeakMap,p=[],g=null,b=!1,m=null,f=null,x=null,y=null,v=null,E=null,A=null,M=new je(0,0,0),C=0,T=!1,w=null,P=null,N=null,L=null,U=null,Fe.set(0,0,i.canvas.width,i.canvas.height),Ge.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:q,disable:oe,bindFramebuffer:Ae,drawBuffers:ve,useProgram:He,setBlending:rt,setMaterial:Ne,setFlipSided:Z,setCullFace:ie,setLineWidth:Ce,setPolygonOffset:he,setScissorTest:Ue,activeTexture:dt,bindTexture:nt,unbindTexture:R,compressedTexImage2D:_,compressedTexImage3D:B,texImage2D:we,texImage3D:se,updateUBOMapping:Se,uniformBlockBinding:de,texStorage2D:ce,texStorage3D:Me,texSubImage2D:Y,texSubImage3D:$,compressedTexSubImage2D:j,compressedTexSubImage3D:Te,scissor:pe,viewport:De,reset:Be}}function Y0(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ke,u=new WeakMap,h,d=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,_){return p?new OffscreenCanvas(R,_):ls("canvas")}function b(R,_,B){let Y=1,$=nt(R);if(($.width>B||$.height>B)&&(Y=B/Math.max($.width,$.height)),Y<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let j=Math.floor(Y*$.width),Te=Math.floor(Y*$.height);h===void 0&&(h=g(j,Te));let ce=_?g(j,Te):h;return ce.width=j,ce.height=Te,ce.getContext("2d").drawImage(R,0,0,j,Te),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+j+"x"+Te+")."),ce}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),R;return R}function m(R){return R.generateMipmaps}function f(R){i.generateMipmap(R)}function x(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(R,_,B,Y,$=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let j=_;if(_===i.RED&&(B===i.FLOAT&&(j=i.R32F),B===i.HALF_FLOAT&&(j=i.R16F),B===i.UNSIGNED_BYTE&&(j=i.R8)),_===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.R8UI),B===i.UNSIGNED_SHORT&&(j=i.R16UI),B===i.UNSIGNED_INT&&(j=i.R32UI),B===i.BYTE&&(j=i.R8I),B===i.SHORT&&(j=i.R16I),B===i.INT&&(j=i.R32I)),_===i.RG&&(B===i.FLOAT&&(j=i.RG32F),B===i.HALF_FLOAT&&(j=i.RG16F),B===i.UNSIGNED_BYTE&&(j=i.RG8)),_===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.RG8UI),B===i.UNSIGNED_SHORT&&(j=i.RG16UI),B===i.UNSIGNED_INT&&(j=i.RG32UI),B===i.BYTE&&(j=i.RG8I),B===i.SHORT&&(j=i.RG16I),B===i.INT&&(j=i.RG32I)),_===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.RGB8UI),B===i.UNSIGNED_SHORT&&(j=i.RGB16UI),B===i.UNSIGNED_INT&&(j=i.RGB32UI),B===i.BYTE&&(j=i.RGB8I),B===i.SHORT&&(j=i.RGB16I),B===i.INT&&(j=i.RGB32I)),_===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),B===i.UNSIGNED_INT&&(j=i.RGBA32UI),B===i.BYTE&&(j=i.RGBA8I),B===i.SHORT&&(j=i.RGBA16I),B===i.INT&&(j=i.RGBA32I)),_===i.RGB&&(B===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),B===i.UNSIGNED_INT_10F_11F_11F_REV&&(j=i.R11F_G11F_B10F)),_===i.RGBA){let Te=$?qs:Ye.getTransfer(Y);B===i.FLOAT&&(j=i.RGBA32F),B===i.HALF_FLOAT&&(j=i.RGBA16F),B===i.UNSIGNED_BYTE&&(j=Te===$e?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function v(R,_){let B;return R?_===null||_===jt||_===bs?B=i.DEPTH24_STENCIL8:_===In?B=i.DEPTH32F_STENCIL8:_===gs&&(B=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===jt||_===bs?B=i.DEPTH_COMPONENT24:_===In?B=i.DEPTH_COMPONENT32F:_===gs&&(B=i.DEPTH_COMPONENT16),B}function E(R,_){return m(R)===!0||R.isFramebufferTexture&&R.minFilter!==Rt&&R.minFilter!==Ct?Math.log2(Math.max(_.width,_.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?_.mipmaps.length:1}function A(R){let _=R.target;_.removeEventListener("dispose",A),C(_),_.isVideoTexture&&u.delete(_)}function M(R){let _=R.target;_.removeEventListener("dispose",M),w(_)}function C(R){let _=n.get(R);if(_.__webglInit===void 0)return;let B=R.source,Y=d.get(B);if(Y){let $=Y[_.__cacheKey];$.usedTimes--,$.usedTimes===0&&T(R),Object.keys(Y).length===0&&d.delete(B)}n.remove(R)}function T(R){let _=n.get(R);i.deleteTexture(_.__webglTexture);let B=R.source,Y=d.get(B);delete Y[_.__cacheKey],a.memory.textures--}function w(R){let _=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(_.__webglFramebuffer[Y]))for(let $=0;$<_.__webglFramebuffer[Y].length;$++)i.deleteFramebuffer(_.__webglFramebuffer[Y][$]);else i.deleteFramebuffer(_.__webglFramebuffer[Y]);_.__webglDepthbuffer&&i.deleteRenderbuffer(_.__webglDepthbuffer[Y])}else{if(Array.isArray(_.__webglFramebuffer))for(let Y=0;Y<_.__webglFramebuffer.length;Y++)i.deleteFramebuffer(_.__webglFramebuffer[Y]);else i.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&i.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&i.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let Y=0;Y<_.__webglColorRenderbuffer.length;Y++)_.__webglColorRenderbuffer[Y]&&i.deleteRenderbuffer(_.__webglColorRenderbuffer[Y]);_.__webglDepthRenderbuffer&&i.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let B=R.textures;for(let Y=0,$=B.length;Y<$;Y++){let j=n.get(B[Y]);j.__webglTexture&&(i.deleteTexture(j.__webglTexture),a.memory.textures--),n.remove(B[Y])}n.remove(R)}let P=0;function N(){P=0}function L(){let R=P;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),P+=1,R}function U(R){let _=[];return _.push(R.wrapS),_.push(R.wrapT),_.push(R.wrapR||0),_.push(R.magFilter),_.push(R.minFilter),_.push(R.anisotropy),_.push(R.internalFormat),_.push(R.format),_.push(R.type),_.push(R.generateMipmaps),_.push(R.premultiplyAlpha),_.push(R.flipY),_.push(R.unpackAlignment),_.push(R.colorSpace),_.join()}function V(R,_){let B=n.get(R);if(R.isVideoTexture&&Ue(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&B.__version!==R.version){let Y=R.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(B,R,_);return}}else R.isExternalTexture&&(B.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+_)}function G(R,_){let B=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&B.__version!==R.version){X(B,R,_);return}t.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+_)}function K(R,_){let B=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&B.__version!==R.version){X(B,R,_);return}t.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+_)}function z(R,_){let B=n.get(R);if(R.version>0&&B.__version!==R.version){q(B,R,_);return}t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+_)}let Q={[os]:i.REPEAT,[si]:i.CLAMP_TO_EDGE,[$r]:i.MIRRORED_REPEAT},ee={[Rt]:i.NEAREST,[Ph]:i.NEAREST_MIPMAP_NEAREST,[cr]:i.NEAREST_MIPMAP_LINEAR,[Ct]:i.LINEAR,[Ia]:i.LINEAR_MIPMAP_NEAREST,[Pn]:i.LINEAR_MIPMAP_LINEAR},ae={[Uh]:i.NEVER,[Vh]:i.ALWAYS,[Nh]:i.LESS,[pr]:i.LEQUAL,[kh]:i.EQUAL,[Bh]:i.GEQUAL,[Oh]:i.GREATER,[zh]:i.NOTEQUAL};function xe(R,_){if(_.type===In&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===Ct||_.magFilter===Ia||_.magFilter===cr||_.magFilter===Pn||_.minFilter===Ct||_.minFilter===Ia||_.minFilter===cr||_.minFilter===Pn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,Q[_.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,Q[_.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,Q[_.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,ee[_.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,ee[_.minFilter]),_.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,ae[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===Rt||_.minFilter!==cr&&_.minFilter!==Pn||_.type===In&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||n.get(_).__currentAnisotropy){let B=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,s.getMaxAnisotropy())),n.get(_).__currentAnisotropy=_.anisotropy}}}function Fe(R,_){let B=!1;R.__webglInit===void 0&&(R.__webglInit=!0,_.addEventListener("dispose",A));let Y=_.source,$=d.get(Y);$===void 0&&($={},d.set(Y,$));let j=U(_);if(j!==R.__cacheKey){$[j]===void 0&&($[j]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,B=!0),$[j].usedTimes++;let Te=$[R.__cacheKey];Te!==void 0&&($[R.__cacheKey].usedTimes--,Te.usedTimes===0&&T(_)),R.__cacheKey=j,R.__webglTexture=$[j].texture}return B}function Ge(R,_,B){return Math.floor(Math.floor(R/B)/_)}function Oe(R,_,B,Y){let j=R.updateRanges;if(j.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,_.width,_.height,B,Y,_.data);else{j.sort((se,pe)=>se.start-pe.start);let Te=0;for(let se=1;se<j.length;se++){let pe=j[Te],De=j[se],Se=pe.start+pe.count,de=Ge(De.start,_.width,4),Be=Ge(pe.start,_.width,4);De.start<=Se+1&&de===Be&&Ge(De.start+De.count-1,_.width,4)===de?pe.count=Math.max(pe.count,De.start+De.count-pe.start):(++Te,j[Te]=De)}j.length=Te+1;let ce=i.getParameter(i.UNPACK_ROW_LENGTH),Me=i.getParameter(i.UNPACK_SKIP_PIXELS),we=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,_.width);for(let se=0,pe=j.length;se<pe;se++){let De=j[se],Se=Math.floor(De.start/4),de=Math.ceil(De.count/4),Be=Se%_.width,F=Math.floor(Se/_.width),re=de,le=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Be),i.pixelStorei(i.UNPACK_SKIP_ROWS,F),t.texSubImage2D(i.TEXTURE_2D,0,Be,F,re,le,B,Y,_.data)}R.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ce),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Me),i.pixelStorei(i.UNPACK_SKIP_ROWS,we)}}function X(R,_,B){let Y=i.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(Y=i.TEXTURE_2D_ARRAY),_.isData3DTexture&&(Y=i.TEXTURE_3D);let $=Fe(R,_),j=_.source;t.bindTexture(Y,R.__webglTexture,i.TEXTURE0+B);let Te=n.get(j);if(j.version!==Te.__version||$===!0){t.activeTexture(i.TEXTURE0+B);let ce=Ye.getPrimaries(Ye.workingColorSpace),Me=_.colorSpace===jn?null:Ye.getPrimaries(_.colorSpace),we=_.colorSpace===jn||ce===Me?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,_.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,_.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we);let se=b(_.image,!1,s.maxTextureSize);se=dt(_,se);let pe=r.convert(_.format,_.colorSpace),De=r.convert(_.type),Se=y(_.internalFormat,pe,De,_.colorSpace,_.isVideoTexture);xe(Y,_);let de,Be=_.mipmaps,F=_.isVideoTexture!==!0,re=Te.__version===void 0||$===!0,le=j.dataReady,be=E(_,se);if(_.isDepthTexture)Se=v(_.format===xs,_.type),re&&(F?t.texStorage2D(i.TEXTURE_2D,1,Se,se.width,se.height):t.texImage2D(i.TEXTURE_2D,0,Se,se.width,se.height,0,pe,De,null));else if(_.isDataTexture)if(Be.length>0){F&&re&&t.texStorage2D(i.TEXTURE_2D,be,Se,Be[0].width,Be[0].height);for(let te=0,J=Be.length;te<J;te++)de=Be[te],F?le&&t.texSubImage2D(i.TEXTURE_2D,te,0,0,de.width,de.height,pe,De,de.data):t.texImage2D(i.TEXTURE_2D,te,Se,de.width,de.height,0,pe,De,de.data);_.generateMipmaps=!1}else F?(re&&t.texStorage2D(i.TEXTURE_2D,be,Se,se.width,se.height),le&&Oe(_,se,pe,De)):t.texImage2D(i.TEXTURE_2D,0,Se,se.width,se.height,0,pe,De,se.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){F&&re&&t.texStorage3D(i.TEXTURE_2D_ARRAY,be,Se,Be[0].width,Be[0].height,se.depth);for(let te=0,J=Be.length;te<J;te++)if(de=Be[te],_.format!==fn)if(pe!==null)if(F){if(le)if(_.layerUpdates.size>0){let _e=Xc(de.width,de.height,_.format,_.type);for(let ke of _.layerUpdates){let at=de.data.subarray(ke*_e/de.data.BYTES_PER_ELEMENT,(ke+1)*_e/de.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,te,0,0,ke,de.width,de.height,1,pe,at)}_.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,te,0,0,0,de.width,de.height,se.depth,pe,de.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,te,Se,de.width,de.height,se.depth,0,de.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else F?le&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,te,0,0,0,de.width,de.height,se.depth,pe,De,de.data):t.texImage3D(i.TEXTURE_2D_ARRAY,te,Se,de.width,de.height,se.depth,0,pe,De,de.data)}else{F&&re&&t.texStorage2D(i.TEXTURE_2D,be,Se,Be[0].width,Be[0].height);for(let te=0,J=Be.length;te<J;te++)de=Be[te],_.format!==fn?pe!==null?F?le&&t.compressedTexSubImage2D(i.TEXTURE_2D,te,0,0,de.width,de.height,pe,de.data):t.compressedTexImage2D(i.TEXTURE_2D,te,Se,de.width,de.height,0,de.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):F?le&&t.texSubImage2D(i.TEXTURE_2D,te,0,0,de.width,de.height,pe,De,de.data):t.texImage2D(i.TEXTURE_2D,te,Se,de.width,de.height,0,pe,De,de.data)}else if(_.isDataArrayTexture)if(F){if(re&&t.texStorage3D(i.TEXTURE_2D_ARRAY,be,Se,se.width,se.height,se.depth),le)if(_.layerUpdates.size>0){let te=Xc(se.width,se.height,_.format,_.type);for(let J of _.layerUpdates){let _e=se.data.subarray(J*te/se.data.BYTES_PER_ELEMENT,(J+1)*te/se.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,J,se.width,se.height,1,pe,De,_e)}_.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,se.width,se.height,se.depth,pe,De,se.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Se,se.width,se.height,se.depth,0,pe,De,se.data);else if(_.isData3DTexture)F?(re&&t.texStorage3D(i.TEXTURE_3D,be,Se,se.width,se.height,se.depth),le&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,se.width,se.height,se.depth,pe,De,se.data)):t.texImage3D(i.TEXTURE_3D,0,Se,se.width,se.height,se.depth,0,pe,De,se.data);else if(_.isFramebufferTexture){if(re)if(F)t.texStorage2D(i.TEXTURE_2D,be,Se,se.width,se.height);else{let te=se.width,J=se.height;for(let _e=0;_e<be;_e++)t.texImage2D(i.TEXTURE_2D,_e,Se,te,J,0,pe,De,null),te>>=1,J>>=1}}else if(Be.length>0){if(F&&re){let te=nt(Be[0]);t.texStorage2D(i.TEXTURE_2D,be,Se,te.width,te.height)}for(let te=0,J=Be.length;te<J;te++)de=Be[te],F?le&&t.texSubImage2D(i.TEXTURE_2D,te,0,0,pe,De,de):t.texImage2D(i.TEXTURE_2D,te,Se,pe,De,de);_.generateMipmaps=!1}else if(F){if(re){let te=nt(se);t.texStorage2D(i.TEXTURE_2D,be,Se,te.width,te.height)}le&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,pe,De,se)}else t.texImage2D(i.TEXTURE_2D,0,Se,pe,De,se);m(_)&&f(Y),Te.__version=j.version,_.onUpdate&&_.onUpdate(_)}R.__version=_.version}function q(R,_,B){if(_.image.length!==6)return;let Y=Fe(R,_),$=_.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+B);let j=n.get($);if($.version!==j.__version||Y===!0){t.activeTexture(i.TEXTURE0+B);let Te=Ye.getPrimaries(Ye.workingColorSpace),ce=_.colorSpace===jn?null:Ye.getPrimaries(_.colorSpace),Me=_.colorSpace===jn||Te===ce?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,_.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,_.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me);let we=_.isCompressedTexture||_.image[0].isCompressedTexture,se=_.image[0]&&_.image[0].isDataTexture,pe=[];for(let J=0;J<6;J++)!we&&!se?pe[J]=b(_.image[J],!0,s.maxCubemapSize):pe[J]=se?_.image[J].image:_.image[J],pe[J]=dt(_,pe[J]);let De=pe[0],Se=r.convert(_.format,_.colorSpace),de=r.convert(_.type),Be=y(_.internalFormat,Se,de,_.colorSpace),F=_.isVideoTexture!==!0,re=j.__version===void 0||Y===!0,le=$.dataReady,be=E(_,De);xe(i.TEXTURE_CUBE_MAP,_);let te;if(we){F&&re&&t.texStorage2D(i.TEXTURE_CUBE_MAP,be,Be,De.width,De.height);for(let J=0;J<6;J++){te=pe[J].mipmaps;for(let _e=0;_e<te.length;_e++){let ke=te[_e];_.format!==fn?Se!==null?F?le&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,_e,0,0,ke.width,ke.height,Se,ke.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,_e,Be,ke.width,ke.height,0,ke.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,_e,0,0,ke.width,ke.height,Se,de,ke.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,_e,Be,ke.width,ke.height,0,Se,de,ke.data)}}}else{if(te=_.mipmaps,F&&re){te.length>0&&be++;let J=nt(pe[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,be,Be,J.width,J.height)}for(let J=0;J<6;J++)if(se){F?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,pe[J].width,pe[J].height,Se,de,pe[J].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Be,pe[J].width,pe[J].height,0,Se,de,pe[J].data);for(let _e=0;_e<te.length;_e++){let at=te[_e].image[J].image;F?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,_e+1,0,0,at.width,at.height,Se,de,at.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,_e+1,Be,at.width,at.height,0,Se,de,at.data)}}else{F?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Se,de,pe[J]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Be,Se,de,pe[J]);for(let _e=0;_e<te.length;_e++){let ke=te[_e];F?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,_e+1,0,0,Se,de,ke.image[J]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,_e+1,Be,Se,de,ke.image[J])}}}m(_)&&f(i.TEXTURE_CUBE_MAP),j.__version=$.version,_.onUpdate&&_.onUpdate(_)}R.__version=_.version}function oe(R,_,B,Y,$,j){let Te=r.convert(B.format,B.colorSpace),ce=r.convert(B.type),Me=y(B.internalFormat,Te,ce,B.colorSpace),we=n.get(_),se=n.get(B);if(se.__renderTarget=_,!we.__hasExternalTextures){let pe=Math.max(1,_.width>>j),De=Math.max(1,_.height>>j);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?t.texImage3D($,j,Me,pe,De,_.depth,0,Te,ce,null):t.texImage2D($,j,Me,pe,De,0,Te,ce,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),he(_)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,$,se.__webglTexture,0,Ce(_)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Y,$,se.__webglTexture,j),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ae(R,_,B){if(i.bindRenderbuffer(i.RENDERBUFFER,R),_.depthBuffer){let Y=_.depthTexture,$=Y&&Y.isDepthTexture?Y.type:null,j=v(_.stencilBuffer,$),Te=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ce=Ce(_);he(_)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ce,j,_.width,_.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,ce,j,_.width,_.height):i.renderbufferStorage(i.RENDERBUFFER,j,_.width,_.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Te,i.RENDERBUFFER,R)}else{let Y=_.textures;for(let $=0;$<Y.length;$++){let j=Y[$],Te=r.convert(j.format,j.colorSpace),ce=r.convert(j.type),Me=y(j.internalFormat,Te,ce,j.colorSpace),we=Ce(_);B&&he(_)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,we,Me,_.width,_.height):he(_)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,we,Me,_.width,_.height):i.renderbufferStorage(i.RENDERBUFFER,Me,_.width,_.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ve(R,_){if(_&&_.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Y=n.get(_.depthTexture);Y.__renderTarget=_,(!Y.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),V(_.depthTexture,0);let $=Y.__webglTexture,j=Ce(_);if(_.depthTexture.format===cs)he(_)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,$,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,$,0);else if(_.depthTexture.format===xs)he(_)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,$,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,$,0);else throw new Error("Unknown depthTexture format")}function He(R){let _=n.get(R),B=R.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==R.depthTexture){let Y=R.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),Y){let $=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,Y.removeEventListener("dispose",$)};Y.addEventListener("dispose",$),_.__depthDisposeCallback=$}_.__boundDepthTexture=Y}if(R.depthTexture&&!_.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");let Y=R.texture.mipmaps;Y&&Y.length>0?ve(_.__webglFramebuffer[0],R):ve(_.__webglFramebuffer,R)}else if(B){_.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(t.bindFramebuffer(i.FRAMEBUFFER,_.__webglFramebuffer[Y]),_.__webglDepthbuffer[Y]===void 0)_.__webglDepthbuffer[Y]=i.createRenderbuffer(),Ae(_.__webglDepthbuffer[Y],R,!1);else{let $=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,j=_.__webglDepthbuffer[Y];i.bindRenderbuffer(i.RENDERBUFFER,j),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,j)}}else{let Y=R.texture.mipmaps;if(Y&&Y.length>0?t.bindFramebuffer(i.FRAMEBUFFER,_.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=i.createRenderbuffer(),Ae(_.__webglDepthbuffer,R,!1);else{let $=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,j=_.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,j),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,j)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Tt(R,_,B){let Y=n.get(R);_!==void 0&&oe(Y.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&He(R)}function I(R){let _=R.texture,B=n.get(R),Y=n.get(_);R.addEventListener("dispose",M);let $=R.textures,j=R.isWebGLCubeRenderTarget===!0,Te=$.length>1;if(Te||(Y.__webglTexture===void 0&&(Y.__webglTexture=i.createTexture()),Y.__version=_.version,a.memory.textures++),j){B.__webglFramebuffer=[];for(let ce=0;ce<6;ce++)if(_.mipmaps&&_.mipmaps.length>0){B.__webglFramebuffer[ce]=[];for(let Me=0;Me<_.mipmaps.length;Me++)B.__webglFramebuffer[ce][Me]=i.createFramebuffer()}else B.__webglFramebuffer[ce]=i.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){B.__webglFramebuffer=[];for(let ce=0;ce<_.mipmaps.length;ce++)B.__webglFramebuffer[ce]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(Te)for(let ce=0,Me=$.length;ce<Me;ce++){let we=n.get($[ce]);we.__webglTexture===void 0&&(we.__webglTexture=i.createTexture(),a.memory.textures++)}if(R.samples>0&&he(R)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let ce=0;ce<$.length;ce++){let Me=$[ce];B.__webglColorRenderbuffer[ce]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[ce]);let we=r.convert(Me.format,Me.colorSpace),se=r.convert(Me.type),pe=y(Me.internalFormat,we,se,Me.colorSpace,R.isXRRenderTarget===!0),De=Ce(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,De,pe,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.RENDERBUFFER,B.__webglColorRenderbuffer[ce])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),Ae(B.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(j){t.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture),xe(i.TEXTURE_CUBE_MAP,_);for(let ce=0;ce<6;ce++)if(_.mipmaps&&_.mipmaps.length>0)for(let Me=0;Me<_.mipmaps.length;Me++)oe(B.__webglFramebuffer[ce][Me],R,_,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Me);else oe(B.__webglFramebuffer[ce],R,_,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0);m(_)&&f(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Te){for(let ce=0,Me=$.length;ce<Me;ce++){let we=$[ce],se=n.get(we),pe=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(pe=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(pe,se.__webglTexture),xe(pe,we),oe(B.__webglFramebuffer,R,we,i.COLOR_ATTACHMENT0+ce,pe,0),m(we)&&f(pe)}t.unbindTexture()}else{let ce=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ce=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ce,Y.__webglTexture),xe(ce,_),_.mipmaps&&_.mipmaps.length>0)for(let Me=0;Me<_.mipmaps.length;Me++)oe(B.__webglFramebuffer[Me],R,_,i.COLOR_ATTACHMENT0,ce,Me);else oe(B.__webglFramebuffer,R,_,i.COLOR_ATTACHMENT0,ce,0);m(_)&&f(ce),t.unbindTexture()}R.depthBuffer&&He(R)}function rt(R){let _=R.textures;for(let B=0,Y=_.length;B<Y;B++){let $=_[B];if(m($)){let j=x(R),Te=n.get($).__webglTexture;t.bindTexture(j,Te),f(j),t.unbindTexture()}}}let Ne=[],Z=[];function ie(R){if(R.samples>0){if(he(R)===!1){let _=R.textures,B=R.width,Y=R.height,$=i.COLOR_BUFFER_BIT,j=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Te=n.get(R),ce=_.length>1;if(ce)for(let we=0;we<_.length;we++)t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Te.__webglMultisampledFramebuffer);let Me=R.texture.mipmaps;Me&&Me.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let we=0;we<_.length;we++){if(R.resolveDepthBuffer&&(R.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),ce){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Te.__webglColorRenderbuffer[we]);let se=n.get(_[we]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,se,0)}i.blitFramebuffer(0,0,B,Y,0,0,B,Y,$,i.NEAREST),c===!0&&(Ne.length=0,Z.length=0,Ne.push(i.COLOR_ATTACHMENT0+we),R.depthBuffer&&R.resolveDepthBuffer===!1&&(Ne.push(j),Z.push(j),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Z)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ne))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ce)for(let we=0;we<_.length;we++){t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,Te.__webglColorRenderbuffer[we]);let se=n.get(_[we]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.TEXTURE_2D,se,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&c){let _=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[_])}}}function Ce(R){return Math.min(s.maxSamples,R.samples)}function he(R){let _=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function Ue(R){let _=a.render.frame;u.get(R)!==_&&(u.set(R,_),R.update())}function dt(R,_){let B=R.colorSpace,Y=R.format,$=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||B!==Mi&&B!==jn&&(Ye.getTransfer(B)===$e?(Y!==fn||$!==dn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),_}function nt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(l.width=R.naturalWidth||R.width,l.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(l.width=R.displayWidth,l.height=R.displayHeight):(l.width=R.width,l.height=R.height),l}this.allocateTextureUnit=L,this.resetTextureUnits=N,this.setTexture2D=V,this.setTexture2DArray=G,this.setTexture3D=K,this.setTextureCube=z,this.rebindTextures=Tt,this.setupRenderTarget=I,this.updateRenderTargetMipmap=rt,this.updateMultisampleRenderTarget=ie,this.setupDepthRenderbuffer=He,this.setupFrameBufferTexture=oe,this.useMultisampledRTT=he}function K0(i,e){function t(n,s=jn){let r,a=Ye.getTransfer(s);if(n===dn)return i.UNSIGNED_BYTE;if(n===La)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Fa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Nc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===kc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Fc)return i.BYTE;if(n===Uc)return i.SHORT;if(n===gs)return i.UNSIGNED_SHORT;if(n===Da)return i.INT;if(n===jt)return i.UNSIGNED_INT;if(n===In)return i.FLOAT;if(n===li)return i.HALF_FLOAT;if(n===Oc)return i.ALPHA;if(n===zc)return i.RGB;if(n===fn)return i.RGBA;if(n===cs)return i.DEPTH_COMPONENT;if(n===xs)return i.DEPTH_STENCIL;if(n===lr)return i.RED;if(n===Ua)return i.RED_INTEGER;if(n===Bc)return i.RG;if(n===Na)return i.RG_INTEGER;if(n===ka)return i.RGBA_INTEGER;if(n===hr||n===ur||n===dr||n===fr)if(a===$e)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===hr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ur)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===fr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===hr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ur)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===dr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===fr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Oa||n===za||n===Ba||n===Va)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Oa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===za)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ba)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Va)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ga||n===Ha||n===Wa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ga||n===Ha)return a===$e?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Wa)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===qa||n===Xa||n===ja||n===Ya||n===Ka||n===Ja||n===Za||n===$a||n===Qa||n===eo||n===to||n===no||n===io||n===so)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===qa)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Xa)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ja)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ya)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ka)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ja)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Za)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===$a)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Qa)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===eo)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===to)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===no)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===io)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===so)return a===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ro||n===ao||n===oo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===ro)return a===$e?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ao)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===oo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===co||n===lo||n===ho||n===uo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===co)return r.COMPRESSED_RED_RGTC1_EXT;if(n===lo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ho)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===uo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===bs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var J0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Z0=`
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

}`,rl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ir(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new tt({vertexShader:J0,fragmentShader:Z0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ht(new Xt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},al=class extends Wn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,u=null,h=null,d=null,p=null,g=null,b=typeof XRWebGLBinding<"u",m=new rl,f={},x=t.getContextAttributes(),y=null,v=null,E=[],A=[],M=new Ke,C=null,T=new yt;T.viewport=new st;let w=new yt;w.viewport=new st;let P=[T,w],N=new va,L=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let q=E[X];return q===void 0&&(q=new ps,E[X]=q),q.getTargetRaySpace()},this.getControllerGrip=function(X){let q=E[X];return q===void 0&&(q=new ps,E[X]=q),q.getGripSpace()},this.getHand=function(X){let q=E[X];return q===void 0&&(q=new ps,E[X]=q),q.getHandSpace()};function V(X){let q=A.indexOf(X.inputSource);if(q===-1)return;let oe=E[q];oe!==void 0&&(oe.update(X.inputSource,X.frame,l||a),oe.dispatchEvent({type:X.type,data:X.inputSource}))}function G(){s.removeEventListener("select",V),s.removeEventListener("selectstart",V),s.removeEventListener("selectend",V),s.removeEventListener("squeeze",V),s.removeEventListener("squeezestart",V),s.removeEventListener("squeezeend",V),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",K);for(let X=0;X<E.length;X++){let q=A[X];q!==null&&(A[X]=null,E[X].disconnect(q))}L=null,U=null,m.reset();for(let X in f)delete f[X];e.setRenderTarget(y),p=null,d=null,h=null,s=null,v=null,Oe.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(M.width,M.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(X){l=X},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return h===null&&b&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",V),s.addEventListener("selectstart",V),s.addEventListener("selectend",V),s.addEventListener("squeeze",V),s.addEventListener("squeezestart",V),s.addEventListener("squeezeend",V),s.addEventListener("end",G),s.addEventListener("inputsourceschange",K),x.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(M),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let oe=null,Ae=null,ve=null;x.depth&&(ve=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,oe=x.stencil?xs:cs,Ae=x.stencil?bs:jt);let He={colorFormat:t.RGBA8,depthFormat:ve,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(He),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),v=new Ft(d.textureWidth,d.textureHeight,{format:fn,type:dn,depthTexture:new yn(d.textureWidth,d.textureHeight,Ae,void 0,void 0,void 0,void 0,void 0,void 0,oe),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let oe={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,oe),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),v=new Ft(p.framebufferWidth,p.framebufferHeight,{format:fn,type:dn,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Oe.setContext(s),Oe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function K(X){for(let q=0;q<X.removed.length;q++){let oe=X.removed[q],Ae=A.indexOf(oe);Ae>=0&&(A[Ae]=null,E[Ae].disconnect(oe))}for(let q=0;q<X.added.length;q++){let oe=X.added[q],Ae=A.indexOf(oe);if(Ae===-1){for(let He=0;He<E.length;He++)if(He>=A.length){A.push(oe),Ae=He;break}else if(A[He]===null){A[He]=oe,Ae=He;break}if(Ae===-1)break}let ve=E[Ae];ve&&ve.connect(oe)}}let z=new D,Q=new D;function ee(X,q,oe){z.setFromMatrixPosition(q.matrixWorld),Q.setFromMatrixPosition(oe.matrixWorld);let Ae=z.distanceTo(Q),ve=q.projectionMatrix.elements,He=oe.projectionMatrix.elements,Tt=ve[14]/(ve[10]-1),I=ve[14]/(ve[10]+1),rt=(ve[9]+1)/ve[5],Ne=(ve[9]-1)/ve[5],Z=(ve[8]-1)/ve[0],ie=(He[8]+1)/He[0],Ce=Tt*Z,he=Tt*ie,Ue=Ae/(-Z+ie),dt=Ue*-Z;if(q.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(dt),X.translateZ(Ue),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),ve[10]===-1)X.projectionMatrix.copy(q.projectionMatrix),X.projectionMatrixInverse.copy(q.projectionMatrixInverse);else{let nt=Tt+Ue,R=I+Ue,_=Ce-dt,B=he+(Ae-dt),Y=rt*I/R*nt,$=Ne*I/R*nt;X.projectionMatrix.makePerspective(_,B,Y,$,nt,R),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function ae(X,q){q===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(q.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let q=X.near,oe=X.far;m.texture!==null&&(m.depthNear>0&&(q=m.depthNear),m.depthFar>0&&(oe=m.depthFar)),N.near=w.near=T.near=q,N.far=w.far=T.far=oe,(L!==N.near||U!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),L=N.near,U=N.far),N.layers.mask=X.layers.mask|6,T.layers.mask=N.layers.mask&3,w.layers.mask=N.layers.mask&5;let Ae=X.parent,ve=N.cameras;ae(N,Ae);for(let He=0;He<ve.length;He++)ae(ve[He],Ae);ve.length===2?ee(N,T,w):N.projectionMatrix.copy(T.projectionMatrix),xe(X,N,Ae)};function xe(X,q,oe){oe===null?X.matrix.copy(q.matrixWorld):(X.matrix.copy(oe.matrixWorld),X.matrix.invert(),X.matrix.multiply(q.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(q.projectionMatrix),X.projectionMatrixInverse.copy(q.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=ta*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&p===null))return c},this.setFoveation=function(X){c=X,d!==null&&(d.fixedFoveation=X),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=X)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function(X){return f[X]};let Fe=null;function Ge(X,q){if(u=q.getViewerPose(l||a),g=q,u!==null){let oe=u.views;p!==null&&(e.setRenderTargetFramebuffer(v,p.framebuffer),e.setRenderTarget(v));let Ae=!1;oe.length!==N.cameras.length&&(N.cameras.length=0,Ae=!0);for(let I=0;I<oe.length;I++){let rt=oe[I],Ne=null;if(p!==null)Ne=p.getViewport(rt);else{let ie=h.getViewSubImage(d,rt);Ne=ie.viewport,I===0&&(e.setRenderTargetTextures(v,ie.colorTexture,ie.depthStencilTexture),e.setRenderTarget(v))}let Z=P[I];Z===void 0&&(Z=new yt,Z.layers.enable(I),Z.viewport=new st,P[I]=Z),Z.matrix.fromArray(rt.transform.matrix),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.projectionMatrix.fromArray(rt.projectionMatrix),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert(),Z.viewport.set(Ne.x,Ne.y,Ne.width,Ne.height),I===0&&(N.matrix.copy(Z.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Ae===!0&&N.cameras.push(Z)}let ve=s.enabledFeatures;if(ve&&ve.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){h=n.getBinding();let I=h.getDepthInformation(oe[0]);I&&I.isValid&&I.texture&&m.init(I,s.renderState)}if(ve&&ve.includes("camera-access")&&b){e.state.unbindTexture(),h=n.getBinding();for(let I=0;I<oe.length;I++){let rt=oe[I].camera;if(rt){let Ne=f[rt];Ne||(Ne=new ir,f[rt]=Ne);let Z=h.getCameraImage(rt);Ne.sourceTexture=Z}}}}for(let oe=0;oe<E.length;oe++){let Ae=A[oe],ve=E[oe];Ae!==null&&ve!==void 0&&ve.update(Ae,q,l||a)}Fe&&Fe(X,q),q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:q}),g=null}let Oe=new gu;Oe.setAnimationLoop(Ge),this.setAnimationLoop=function(X){Fe=X},this.dispose=function(){}}},Li=new zt,$0=new Xe;function Q0(i,e){function t(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function n(m,f){f.color.getRGB(m.fogColor.value,Hc(i)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,x,y,v){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(m,f):f.isMeshToonMaterial?(r(m,f),h(m,f)):f.isMeshPhongMaterial?(r(m,f),u(m,f)):f.isMeshStandardMaterial?(r(m,f),d(m,f),f.isMeshPhysicalMaterial&&p(m,f,v)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),b(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(a(m,f),f.isLineDashedMaterial&&o(m,f)):f.isPointsMaterial?c(m,f,x,y):f.isSpriteMaterial?l(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,t(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===Pt&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,t(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===Pt&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,t(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,t(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let x=e.get(f),y=x.envMap,v=x.envMapRotation;y&&(m.envMap.value=y,Li.copy(v),Li.x*=-1,Li.y*=-1,Li.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Li.y*=-1,Li.z*=-1),m.envMapRotation.value.setFromMatrix4($0.makeRotationFromEuler(Li)),m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,m.aoMapTransform))}function a(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform))}function o(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function c(m,f,x,y){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*x,m.scale.value=y*.5,f.map&&(m.map.value=f.map,t(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function l(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function u(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function h(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function d(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,x){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Pt&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function b(m,f){let x=e.get(f).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function eb(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(x,y){let v=y.program;n.uniformBlockBinding(x,v)}function l(x,y){let v=s[x.id];v===void 0&&(g(x),v=u(x),s[x.id]=v,x.addEventListener("dispose",m));let E=y.program;n.updateUBOMapping(x,E);let A=e.render.frame;r[x.id]!==A&&(d(x),r[x.id]=A)}function u(x){let y=h();x.__bindingPointIndex=y;let v=i.createBuffer(),E=x.__size,A=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,E,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,v),v}function h(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){let y=s[x.id],v=x.uniforms,E=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let A=0,M=v.length;A<M;A++){let C=Array.isArray(v[A])?v[A]:[v[A]];for(let T=0,w=C.length;T<w;T++){let P=C[T];if(p(P,A,T,E)===!0){let N=P.__offset,L=Array.isArray(P.value)?P.value:[P.value],U=0;for(let V=0;V<L.length;V++){let G=L[V],K=b(G);typeof G=="number"||typeof G=="boolean"?(P.__data[0]=G,i.bufferSubData(i.UNIFORM_BUFFER,N+U,P.__data)):G.isMatrix3?(P.__data[0]=G.elements[0],P.__data[1]=G.elements[1],P.__data[2]=G.elements[2],P.__data[3]=0,P.__data[4]=G.elements[3],P.__data[5]=G.elements[4],P.__data[6]=G.elements[5],P.__data[7]=0,P.__data[8]=G.elements[6],P.__data[9]=G.elements[7],P.__data[10]=G.elements[8],P.__data[11]=0):(G.toArray(P.__data,U),U+=K.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(x,y,v,E){let A=x.value,M=y+"_"+v;if(E[M]===void 0)return typeof A=="number"||typeof A=="boolean"?E[M]=A:E[M]=A.clone(),!0;{let C=E[M];if(typeof A=="number"||typeof A=="boolean"){if(C!==A)return E[M]=A,!0}else if(C.equals(A)===!1)return C.copy(A),!0}return!1}function g(x){let y=x.uniforms,v=0,E=16;for(let M=0,C=y.length;M<C;M++){let T=Array.isArray(y[M])?y[M]:[y[M]];for(let w=0,P=T.length;w<P;w++){let N=T[w],L=Array.isArray(N.value)?N.value:[N.value];for(let U=0,V=L.length;U<V;U++){let G=L[U],K=b(G),z=v%E,Q=z%K.boundary,ee=z+Q;v+=Q,ee!==0&&E-ee<K.storage&&(v+=E-ee),N.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=v,v+=K.storage}}}let A=v%E;return A>0&&(v+=E-A),x.__size=v,x.__cache={},this}function b(x){let y={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(y.boundary=4,y.storage=4):x.isVector2?(y.boundary=8,y.storage=8):x.isVector3||x.isColor?(y.boundary=16,y.storage=12):x.isVector4?(y.boundary=16,y.storage=16):x.isMatrix3?(y.boundary=48,y.storage=48):x.isMatrix4?(y.boundary=64,y.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),y}function m(x){let y=x.target;y.removeEventListener("dispose",m);let v=a.indexOf(y.__bindingPointIndex);a.splice(v,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function f(){for(let x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:c,update:l,dispose:f}}var bo=class{constructor(e={}){let{canvas:t=Gh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let g=new Uint32Array(4),b=new Int32Array(4),m=null,f=null,x=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Xn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let v=this,E=!1;this._outputColorSpace=en;let A=0,M=0,C=null,T=-1,w=null,P=new st,N=new st,L=null,U=new je(0),V=0,G=t.width,K=t.height,z=1,Q=null,ee=null,ae=new st(0,0,G,K),xe=new st(0,0,G,K),Fe=!1,Ge=new nr,Oe=!1,X=!1,q=new Xe,oe=new D,Ae=new st,ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},He=!1;function Tt(){return C===null?z:1}let I=n;function rt(S,k){return t.getContext(S,k)}try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",le,!1),t.addEventListener("webglcontextrestored",be,!1),t.addEventListener("webglcontextcreationerror",te,!1),I===null){let k="webgl2";if(I=rt(k,S),I===null)throw rt(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Ne,Z,ie,Ce,he,Ue,dt,nt,R,_,B,Y,$,j,Te,ce,Me,we,se,pe,De,Se,de,Be;function F(){Ne=new xg(I),Ne.init(),Se=new K0(I,Ne),Z=new ug(I,Ne,e,Se),ie=new j0(I,Ne),Z.reversedDepthBuffer&&d&&ie.buffers.depth.setReversed(!0),Ce=new _g(I),he=new F0,Ue=new Y0(I,Ne,ie,he,Z,Se,Ce),dt=new fg(v),nt=new bg(v),R=new Af(I),de=new lg(I,R),_=new vg(I,R,Ce,de),B=new wg(I,_,R,Ce),se=new Mg(I,Z,Ue),ce=new dg(he),Y=new L0(v,dt,nt,Ne,Z,de,ce),$=new Q0(v,he),j=new N0,Te=new G0(Ne),we=new cg(v,dt,nt,ie,B,p,c),Me=new q0(v,B,Z),Be=new eb(I,Ce,Z,ie),pe=new hg(I,Ne,Ce),De=new yg(I,Ne,Ce),Ce.programs=Y.programs,v.capabilities=Z,v.extensions=Ne,v.properties=he,v.renderLists=j,v.shadowMap=Me,v.state=ie,v.info=Ce}F();let re=new al(v,I);this.xr=re,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let S=Ne.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Ne.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(S){S!==void 0&&(z=S,this.setSize(G,K,!1))},this.getSize=function(S){return S.set(G,K)},this.setSize=function(S,k,H=!0){if(re.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=S,K=k,t.width=Math.floor(S*z),t.height=Math.floor(k*z),H===!0&&(t.style.width=S+"px",t.style.height=k+"px"),this.setViewport(0,0,S,k)},this.getDrawingBufferSize=function(S){return S.set(G*z,K*z).floor()},this.setDrawingBufferSize=function(S,k,H){G=S,K=k,z=H,t.width=Math.floor(S*H),t.height=Math.floor(k*H),this.setViewport(0,0,S,k)},this.getCurrentViewport=function(S){return S.copy(P)},this.getViewport=function(S){return S.copy(ae)},this.setViewport=function(S,k,H,W){S.isVector4?ae.set(S.x,S.y,S.z,S.w):ae.set(S,k,H,W),ie.viewport(P.copy(ae).multiplyScalar(z).round())},this.getScissor=function(S){return S.copy(xe)},this.setScissor=function(S,k,H,W){S.isVector4?xe.set(S.x,S.y,S.z,S.w):xe.set(S,k,H,W),ie.scissor(N.copy(xe).multiplyScalar(z).round())},this.getScissorTest=function(){return Fe},this.setScissorTest=function(S){ie.setScissorTest(Fe=S)},this.setOpaqueSort=function(S){Q=S},this.setTransparentSort=function(S){ee=S},this.getClearColor=function(S){return S.copy(we.getClearColor())},this.setClearColor=function(){we.setClearColor(...arguments)},this.getClearAlpha=function(){return we.getClearAlpha()},this.setClearAlpha=function(){we.setClearAlpha(...arguments)},this.clear=function(S=!0,k=!0,H=!0){let W=0;if(S){let O=!1;if(C!==null){let ne=C.texture.format;O=ne===ka||ne===Na||ne===Ua}if(O){let ne=C.texture.type,fe=ne===dn||ne===jt||ne===gs||ne===bs||ne===La||ne===Fa,ye=we.getClearColor(),ge=we.getClearAlpha(),Pe=ye.r,Le=ye.g,Ee=ye.b;fe?(g[0]=Pe,g[1]=Le,g[2]=Ee,g[3]=ge,I.clearBufferuiv(I.COLOR,0,g)):(b[0]=Pe,b[1]=Le,b[2]=Ee,b[3]=ge,I.clearBufferiv(I.COLOR,0,b))}else W|=I.COLOR_BUFFER_BIT}k&&(W|=I.DEPTH_BUFFER_BIT),H&&(W|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",le,!1),t.removeEventListener("webglcontextrestored",be,!1),t.removeEventListener("webglcontextcreationerror",te,!1),we.dispose(),j.dispose(),Te.dispose(),he.dispose(),dt.dispose(),nt.dispose(),B.dispose(),de.dispose(),Be.dispose(),Y.dispose(),re.dispose(),re.removeEventListener("sessionstart",Sn),re.removeEventListener("sessionend",Fl),di.stop()};function le(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function be(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let S=Ce.autoReset,k=Me.enabled,H=Me.autoUpdate,W=Me.needsUpdate,O=Me.type;F(),Ce.autoReset=S,Me.enabled=k,Me.autoUpdate=H,Me.needsUpdate=W,Me.type=O}function te(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function J(S){let k=S.target;k.removeEventListener("dispose",J),_e(k)}function _e(S){ke(S),he.remove(S)}function ke(S){let k=he.get(S).programs;k!==void 0&&(k.forEach(function(H){Y.releaseProgram(H)}),S.isShaderMaterial&&Y.releaseShaderCache(S))}this.renderBufferDirect=function(S,k,H,W,O,ne){k===null&&(k=ve);let fe=O.isMesh&&O.matrixWorld.determinant()<0,ye=Vd(S,k,H,W,O);ie.setMaterial(W,fe);let ge=H.index,Pe=1;if(W.wireframe===!0){if(ge=_.getWireframeAttribute(H),ge===void 0)return;Pe=2}let Le=H.drawRange,Ee=H.attributes.position,We=Le.start*Pe,Qe=(Le.start+Le.count)*Pe;ne!==null&&(We=Math.max(We,ne.start*Pe),Qe=Math.min(Qe,(ne.start+ne.count)*Pe)),ge!==null?(We=Math.max(We,0),Qe=Math.min(Qe,ge.count)):Ee!=null&&(We=Math.max(We,0),Qe=Math.min(Qe,Ee.count));let mt=Qe-We;if(mt<0||mt===1/0)return;de.setup(O,W,ye,H,ge);let ct,it=pe;if(ge!==null&&(ct=R.get(ge),it=De,it.setIndex(ct)),O.isMesh)W.wireframe===!0?(ie.setLineWidth(W.wireframeLinewidth*Tt()),it.setMode(I.LINES)):it.setMode(I.TRIANGLES);else if(O.isLine){let Re=W.linewidth;Re===void 0&&(Re=1),ie.setLineWidth(Re*Tt()),O.isLineSegments?it.setMode(I.LINES):O.isLineLoop?it.setMode(I.LINE_LOOP):it.setMode(I.LINE_STRIP)}else O.isPoints?it.setMode(I.POINTS):O.isSprite&&it.setMode(I.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)hs("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),it.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(Ne.get("WEBGL_multi_draw"))it.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let Re=O._multiDrawStarts,ft=O._multiDrawCounts,Je=O._multiDrawCount,Jt=ge?R.get(ge).bytesPerElement:1,Wi=he.get(W).currentProgram.getUniforms();for(let Zt=0;Zt<Je;Zt++)Wi.setValue(I,"_gl_DrawID",Zt),it.render(Re[Zt]/Jt,ft[Zt])}else if(O.isInstancedMesh)it.renderInstances(We,mt,O.count);else if(H.isInstancedBufferGeometry){let Re=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,ft=Math.min(H.instanceCount,Re);it.renderInstances(We,mt,ft)}else it.render(We,mt)};function at(S,k,H){S.transparent===!0&&S.side===bt&&S.forceSinglePass===!1?(S.side=Pt,S.needsUpdate=!0,Ir(S,k,H),S.side=Hn,S.needsUpdate=!0,Ir(S,k,H),S.side=bt):Ir(S,k,H)}this.compile=function(S,k,H=null){H===null&&(H=S),f=Te.get(H),f.init(k),y.push(f),H.traverseVisible(function(O){O.isLight&&O.layers.test(k.layers)&&(f.pushLight(O),O.castShadow&&f.pushShadow(O))}),S!==H&&S.traverseVisible(function(O){O.isLight&&O.layers.test(k.layers)&&(f.pushLight(O),O.castShadow&&f.pushShadow(O))}),f.setupLights();let W=new Set;return S.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let ne=O.material;if(ne)if(Array.isArray(ne))for(let fe=0;fe<ne.length;fe++){let ye=ne[fe];at(ye,H,O),W.add(ye)}else at(ne,H,O),W.add(ne)}),f=y.pop(),W},this.compileAsync=function(S,k,H=null){let W=this.compile(S,k,H);return new Promise(O=>{function ne(){if(W.forEach(function(fe){he.get(fe).currentProgram.isReady()&&W.delete(fe)}),W.size===0){O(S);return}setTimeout(ne,10)}Ne.get("KHR_parallel_shader_compile")!==null?ne():setTimeout(ne,10)})};let Ze=null;function Nn(S){Ze&&Ze(S)}function Sn(){di.stop()}function Fl(){di.start()}let di=new gu;di.setAnimationLoop(Nn),typeof self<"u"&&di.setContext(self),this.setAnimationLoop=function(S){Ze=S,re.setAnimationLoop(S),S===null?di.stop():di.start()},re.addEventListener("sessionstart",Sn),re.addEventListener("sessionend",Fl),this.render=function(S,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),re.enabled===!0&&re.isPresenting===!0&&(re.cameraAutoUpdate===!0&&re.updateCamera(k),k=re.getCamera()),S.isScene===!0&&S.onBeforeRender(v,S,k,C),f=Te.get(S,y.length),f.init(k),y.push(f),q.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),Ge.setFromProjectionMatrix(q,vn,k.reversedDepth),X=this.localClippingEnabled,Oe=ce.init(this.clippingPlanes,X),m=j.get(S,x.length),m.init(),x.push(m),re.enabled===!0&&re.isPresenting===!0){let ne=v.xr.getDepthSensingMesh();ne!==null&&Zo(ne,k,-1/0,v.sortObjects)}Zo(S,k,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(Q,ee),He=re.enabled===!1||re.isPresenting===!1||re.hasDepthSensing()===!1,He&&we.addToRenderList(m,S),this.info.render.frame++,Oe===!0&&ce.beginShadows();let H=f.state.shadowsArray;Me.render(H,S,k),Oe===!0&&ce.endShadows(),this.info.autoReset===!0&&this.info.reset();let W=m.opaque,O=m.transmissive;if(f.setupLights(),k.isArrayCamera){let ne=k.cameras;if(O.length>0)for(let fe=0,ye=ne.length;fe<ye;fe++){let ge=ne[fe];Nl(W,O,S,ge)}He&&we.render(S);for(let fe=0,ye=ne.length;fe<ye;fe++){let ge=ne[fe];Ul(m,S,ge,ge.viewport)}}else O.length>0&&Nl(W,O,S,k),He&&we.render(S),Ul(m,S,k);C!==null&&M===0&&(Ue.updateMultisampleRenderTarget(C),Ue.updateRenderTargetMipmap(C)),S.isScene===!0&&S.onAfterRender(v,S,k),de.resetDefaultState(),T=-1,w=null,y.pop(),y.length>0?(f=y[y.length-1],Oe===!0&&ce.setGlobalState(v.clippingPlanes,f.state.camera)):f=null,x.pop(),x.length>0?m=x[x.length-1]:m=null};function Zo(S,k,H,W){if(S.visible===!1)return;if(S.layers.test(k.layers)){if(S.isGroup)H=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(k);else if(S.isLight)f.pushLight(S),S.castShadow&&f.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||Ge.intersectsSprite(S)){W&&Ae.setFromMatrixPosition(S.matrixWorld).applyMatrix4(q);let fe=B.update(S),ye=S.material;ye.visible&&m.push(S,fe,ye,H,Ae.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||Ge.intersectsObject(S))){let fe=B.update(S),ye=S.material;if(W&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Ae.copy(S.boundingSphere.center)):(fe.boundingSphere===null&&fe.computeBoundingSphere(),Ae.copy(fe.boundingSphere.center)),Ae.applyMatrix4(S.matrixWorld).applyMatrix4(q)),Array.isArray(ye)){let ge=fe.groups;for(let Pe=0,Le=ge.length;Pe<Le;Pe++){let Ee=ge[Pe],We=ye[Ee.materialIndex];We&&We.visible&&m.push(S,fe,We,H,Ae.z,Ee)}}else ye.visible&&m.push(S,fe,ye,H,Ae.z,null)}}let ne=S.children;for(let fe=0,ye=ne.length;fe<ye;fe++)Zo(ne[fe],k,H,W)}function Ul(S,k,H,W){let O=S.opaque,ne=S.transmissive,fe=S.transparent;f.setupLightsView(H),Oe===!0&&ce.setGlobalState(v.clippingPlanes,H),W&&ie.viewport(P.copy(W)),O.length>0&&Pr(O,k,H),ne.length>0&&Pr(ne,k,H),fe.length>0&&Pr(fe,k,H),ie.buffers.depth.setTest(!0),ie.buffers.depth.setMask(!0),ie.buffers.color.setMask(!0),ie.setPolygonOffset(!1)}function Nl(S,k,H,W){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[W.id]===void 0&&(f.state.transmissionRenderTarget[W.id]=new Ft(1,1,{generateMipmaps:!0,type:Ne.has("EXT_color_buffer_half_float")||Ne.has("EXT_color_buffer_float")?li:dn,minFilter:Pn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ye.workingColorSpace}));let ne=f.state.transmissionRenderTarget[W.id],fe=W.viewport||P;ne.setSize(fe.z*v.transmissionResolutionScale,fe.w*v.transmissionResolutionScale);let ye=v.getRenderTarget(),ge=v.getActiveCubeFace(),Pe=v.getActiveMipmapLevel();v.setRenderTarget(ne),v.getClearColor(U),V=v.getClearAlpha(),V<1&&v.setClearColor(16777215,.5),v.clear(),He&&we.render(H);let Le=v.toneMapping;v.toneMapping=Xn;let Ee=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),f.setupLightsView(W),Oe===!0&&ce.setGlobalState(v.clippingPlanes,W),Pr(S,H,W),Ue.updateMultisampleRenderTarget(ne),Ue.updateRenderTargetMipmap(ne),Ne.has("WEBGL_multisampled_render_to_texture")===!1){let We=!1;for(let Qe=0,mt=k.length;Qe<mt;Qe++){let ct=k[Qe],it=ct.object,Re=ct.geometry,ft=ct.material,Je=ct.group;if(ft.side===bt&&it.layers.test(W.layers)){let Jt=ft.side;ft.side=Pt,ft.needsUpdate=!0,kl(it,H,W,Re,ft,Je),ft.side=Jt,ft.needsUpdate=!0,We=!0}}We===!0&&(Ue.updateMultisampleRenderTarget(ne),Ue.updateRenderTargetMipmap(ne))}v.setRenderTarget(ye,ge,Pe),v.setClearColor(U,V),Ee!==void 0&&(W.viewport=Ee),v.toneMapping=Le}function Pr(S,k,H){let W=k.isScene===!0?k.overrideMaterial:null;for(let O=0,ne=S.length;O<ne;O++){let fe=S[O],ye=fe.object,ge=fe.geometry,Pe=fe.group,Le=fe.material;Le.allowOverride===!0&&W!==null&&(Le=W),ye.layers.test(H.layers)&&kl(ye,k,H,ge,Le,Pe)}}function kl(S,k,H,W,O,ne){S.onBeforeRender(v,k,H,W,O,ne),S.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),O.onBeforeRender(v,k,H,W,S,ne),O.transparent===!0&&O.side===bt&&O.forceSinglePass===!1?(O.side=Pt,O.needsUpdate=!0,v.renderBufferDirect(H,k,W,O,S,ne),O.side=Hn,O.needsUpdate=!0,v.renderBufferDirect(H,k,W,O,S,ne),O.side=bt):v.renderBufferDirect(H,k,W,O,S,ne),S.onAfterRender(v,k,H,W,O,ne)}function Ir(S,k,H){k.isScene!==!0&&(k=ve);let W=he.get(S),O=f.state.lights,ne=f.state.shadowsArray,fe=O.state.version,ye=Y.getParameters(S,O.state,ne,k,H),ge=Y.getProgramCacheKey(ye),Pe=W.programs;W.environment=S.isMeshStandardMaterial?k.environment:null,W.fog=k.fog,W.envMap=(S.isMeshStandardMaterial?nt:dt).get(S.envMap||W.environment),W.envMapRotation=W.environment!==null&&S.envMap===null?k.environmentRotation:S.envMapRotation,Pe===void 0&&(S.addEventListener("dispose",J),Pe=new Map,W.programs=Pe);let Le=Pe.get(ge);if(Le!==void 0){if(W.currentProgram===Le&&W.lightsStateVersion===fe)return zl(S,ye),Le}else ye.uniforms=Y.getUniforms(S),S.onBeforeCompile(ye,v),Le=Y.acquireProgram(ye,ge),Pe.set(ge,Le),W.uniforms=ye.uniforms;let Ee=W.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Ee.clippingPlanes=ce.uniform),zl(S,ye),W.needsLights=Hd(S),W.lightsStateVersion=fe,W.needsLights&&(Ee.ambientLightColor.value=O.state.ambient,Ee.lightProbe.value=O.state.probe,Ee.directionalLights.value=O.state.directional,Ee.directionalLightShadows.value=O.state.directionalShadow,Ee.spotLights.value=O.state.spot,Ee.spotLightShadows.value=O.state.spotShadow,Ee.rectAreaLights.value=O.state.rectArea,Ee.ltc_1.value=O.state.rectAreaLTC1,Ee.ltc_2.value=O.state.rectAreaLTC2,Ee.pointLights.value=O.state.point,Ee.pointLightShadows.value=O.state.pointShadow,Ee.hemisphereLights.value=O.state.hemi,Ee.directionalShadowMap.value=O.state.directionalShadowMap,Ee.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Ee.spotShadowMap.value=O.state.spotShadowMap,Ee.spotLightMatrix.value=O.state.spotLightMatrix,Ee.spotLightMap.value=O.state.spotLightMap,Ee.pointShadowMap.value=O.state.pointShadowMap,Ee.pointShadowMatrix.value=O.state.pointShadowMatrix),W.currentProgram=Le,W.uniformsList=null,Le}function Ol(S){if(S.uniformsList===null){let k=S.currentProgram.getUniforms();S.uniformsList=Ms.seqWithValue(k.seq,S.uniforms)}return S.uniformsList}function zl(S,k){let H=he.get(S);H.outputColorSpace=k.outputColorSpace,H.batching=k.batching,H.batchingColor=k.batchingColor,H.instancing=k.instancing,H.instancingColor=k.instancingColor,H.instancingMorph=k.instancingMorph,H.skinning=k.skinning,H.morphTargets=k.morphTargets,H.morphNormals=k.morphNormals,H.morphColors=k.morphColors,H.morphTargetsCount=k.morphTargetsCount,H.numClippingPlanes=k.numClippingPlanes,H.numIntersection=k.numClipIntersection,H.vertexAlphas=k.vertexAlphas,H.vertexTangents=k.vertexTangents,H.toneMapping=k.toneMapping}function Vd(S,k,H,W,O){k.isScene!==!0&&(k=ve),Ue.resetTextureUnits();let ne=k.fog,fe=W.isMeshStandardMaterial?k.environment:null,ye=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Mi,ge=(W.isMeshStandardMaterial?nt:dt).get(W.envMap||fe),Pe=W.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Le=!!H.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Ee=!!H.morphAttributes.position,We=!!H.morphAttributes.normal,Qe=!!H.morphAttributes.color,mt=Xn;W.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(mt=v.toneMapping);let ct=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,it=ct!==void 0?ct.length:0,Re=he.get(W),ft=f.state.lights;if(Oe===!0&&(X===!0||S!==w)){let kt=S===w&&W.id===T;ce.setState(W,S,kt)}let Je=!1;W.version===Re.__version?(Re.needsLights&&Re.lightsStateVersion!==ft.state.version||Re.outputColorSpace!==ye||O.isBatchedMesh&&Re.batching===!1||!O.isBatchedMesh&&Re.batching===!0||O.isBatchedMesh&&Re.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Re.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Re.instancing===!1||!O.isInstancedMesh&&Re.instancing===!0||O.isSkinnedMesh&&Re.skinning===!1||!O.isSkinnedMesh&&Re.skinning===!0||O.isInstancedMesh&&Re.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Re.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Re.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Re.instancingMorph===!1&&O.morphTexture!==null||Re.envMap!==ge||W.fog===!0&&Re.fog!==ne||Re.numClippingPlanes!==void 0&&(Re.numClippingPlanes!==ce.numPlanes||Re.numIntersection!==ce.numIntersection)||Re.vertexAlphas!==Pe||Re.vertexTangents!==Le||Re.morphTargets!==Ee||Re.morphNormals!==We||Re.morphColors!==Qe||Re.toneMapping!==mt||Re.morphTargetsCount!==it)&&(Je=!0):(Je=!0,Re.__version=W.version);let Jt=Re.currentProgram;Je===!0&&(Jt=Ir(W,k,O));let Wi=!1,Zt=!1,zs=!1,pt=Jt.getUniforms(),cn=Re.uniforms;if(ie.useProgram(Jt.program)&&(Wi=!0,Zt=!0,zs=!0),W.id!==T&&(T=W.id,Zt=!0),Wi||w!==S){ie.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),pt.setValue(I,"projectionMatrix",S.projectionMatrix),pt.setValue(I,"viewMatrix",S.matrixWorldInverse);let Wt=pt.map.cameraPosition;Wt!==void 0&&Wt.setValue(I,oe.setFromMatrixPosition(S.matrixWorld)),Z.logarithmicDepthBuffer&&pt.setValue(I,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&pt.setValue(I,"isOrthographic",S.isOrthographicCamera===!0),w!==S&&(w=S,Zt=!0,zs=!0)}if(O.isSkinnedMesh){pt.setOptional(I,O,"bindMatrix"),pt.setOptional(I,O,"bindMatrixInverse");let kt=O.skeleton;kt&&(kt.boneTexture===null&&kt.computeBoneTexture(),pt.setValue(I,"boneTexture",kt.boneTexture,Ue))}O.isBatchedMesh&&(pt.setOptional(I,O,"batchingTexture"),pt.setValue(I,"batchingTexture",O._matricesTexture,Ue),pt.setOptional(I,O,"batchingIdTexture"),pt.setValue(I,"batchingIdTexture",O._indirectTexture,Ue),pt.setOptional(I,O,"batchingColorTexture"),O._colorsTexture!==null&&pt.setValue(I,"batchingColorTexture",O._colorsTexture,Ue));let ln=H.morphAttributes;if((ln.position!==void 0||ln.normal!==void 0||ln.color!==void 0)&&se.update(O,H,Jt),(Zt||Re.receiveShadow!==O.receiveShadow)&&(Re.receiveShadow=O.receiveShadow,pt.setValue(I,"receiveShadow",O.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(cn.envMap.value=ge,cn.flipEnvMap.value=ge.isCubeTexture&&ge.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&k.environment!==null&&(cn.envMapIntensity.value=k.environmentIntensity),Zt&&(pt.setValue(I,"toneMappingExposure",v.toneMappingExposure),Re.needsLights&&Gd(cn,zs),ne&&W.fog===!0&&$.refreshFogUniforms(cn,ne),$.refreshMaterialUniforms(cn,W,z,K,f.state.transmissionRenderTarget[S.id]),Ms.upload(I,Ol(Re),cn,Ue)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Ms.upload(I,Ol(Re),cn,Ue),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&pt.setValue(I,"center",O.center),pt.setValue(I,"modelViewMatrix",O.modelViewMatrix),pt.setValue(I,"normalMatrix",O.normalMatrix),pt.setValue(I,"modelMatrix",O.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){let kt=W.uniformsGroups;for(let Wt=0,$o=kt.length;Wt<$o;Wt++){let fi=kt[Wt];Be.update(fi,Jt),Be.bind(fi,Jt)}}return Jt}function Gd(S,k){S.ambientLightColor.needsUpdate=k,S.lightProbe.needsUpdate=k,S.directionalLights.needsUpdate=k,S.directionalLightShadows.needsUpdate=k,S.pointLights.needsUpdate=k,S.pointLightShadows.needsUpdate=k,S.spotLights.needsUpdate=k,S.spotLightShadows.needsUpdate=k,S.rectAreaLights.needsUpdate=k,S.hemisphereLights.needsUpdate=k}function Hd(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(S,k,H){let W=he.get(S);W.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),he.get(S.texture).__webglTexture=k,he.get(S.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:H,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,k){let H=he.get(S);H.__webglFramebuffer=k,H.__useDefaultFramebuffer=k===void 0};let Wd=I.createFramebuffer();this.setRenderTarget=function(S,k=0,H=0){C=S,A=k,M=H;let W=!0,O=null,ne=!1,fe=!1;if(S){let ge=he.get(S);if(ge.__useDefaultFramebuffer!==void 0)ie.bindFramebuffer(I.FRAMEBUFFER,null),W=!1;else if(ge.__webglFramebuffer===void 0)Ue.setupRenderTarget(S);else if(ge.__hasExternalTextures)Ue.rebindTextures(S,he.get(S.texture).__webglTexture,he.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Ee=S.depthTexture;if(ge.__boundDepthTexture!==Ee){if(Ee!==null&&he.has(Ee)&&(S.width!==Ee.image.width||S.height!==Ee.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ue.setupDepthRenderbuffer(S)}}let Pe=S.texture;(Pe.isData3DTexture||Pe.isDataArrayTexture||Pe.isCompressedArrayTexture)&&(fe=!0);let Le=he.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Le[k])?O=Le[k][H]:O=Le[k],ne=!0):S.samples>0&&Ue.useMultisampledRTT(S)===!1?O=he.get(S).__webglMultisampledFramebuffer:Array.isArray(Le)?O=Le[H]:O=Le,P.copy(S.viewport),N.copy(S.scissor),L=S.scissorTest}else P.copy(ae).multiplyScalar(z).floor(),N.copy(xe).multiplyScalar(z).floor(),L=Fe;if(H!==0&&(O=Wd),ie.bindFramebuffer(I.FRAMEBUFFER,O)&&W&&ie.drawBuffers(S,O),ie.viewport(P),ie.scissor(N),ie.setScissorTest(L),ne){let ge=he.get(S.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+k,ge.__webglTexture,H)}else if(fe){let ge=k;for(let Pe=0;Pe<S.textures.length;Pe++){let Le=he.get(S.textures[Pe]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Pe,Le.__webglTexture,H,ge)}}else if(S!==null&&H!==0){let ge=he.get(S.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ge.__webglTexture,H)}T=-1},this.readRenderTargetPixels=function(S,k,H,W,O,ne,fe,ye=0){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ge=he.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&fe!==void 0&&(ge=ge[fe]),ge){ie.bindFramebuffer(I.FRAMEBUFFER,ge);try{let Pe=S.textures[ye],Le=Pe.format,Ee=Pe.type;if(!Z.textureFormatReadable(Le)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Z.textureTypeReadable(Ee)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=S.width-W&&H>=0&&H<=S.height-O&&(S.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+ye),I.readPixels(k,H,W,O,Se.convert(Le),Se.convert(Ee),ne))}finally{let Pe=C!==null?he.get(C).__webglFramebuffer:null;ie.bindFramebuffer(I.FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(S,k,H,W,O,ne,fe,ye=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ge=he.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&fe!==void 0&&(ge=ge[fe]),ge)if(k>=0&&k<=S.width-W&&H>=0&&H<=S.height-O){ie.bindFramebuffer(I.FRAMEBUFFER,ge);let Pe=S.textures[ye],Le=Pe.format,Ee=Pe.type;if(!Z.textureFormatReadable(Le))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Z.textureTypeReadable(Ee))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let We=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,We),I.bufferData(I.PIXEL_PACK_BUFFER,ne.byteLength,I.STREAM_READ),S.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+ye),I.readPixels(k,H,W,O,Se.convert(Le),Se.convert(Ee),0);let Qe=C!==null?he.get(C).__webglFramebuffer:null;ie.bindFramebuffer(I.FRAMEBUFFER,Qe);let mt=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Hh(I,mt,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,We),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,ne),I.deleteBuffer(We),I.deleteSync(mt),ne}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,k=null,H=0){let W=Math.pow(2,-H),O=Math.floor(S.image.width*W),ne=Math.floor(S.image.height*W),fe=k!==null?k.x:0,ye=k!==null?k.y:0;Ue.setTexture2D(S,0),I.copyTexSubImage2D(I.TEXTURE_2D,H,0,0,fe,ye,O,ne),ie.unbindTexture()};let qd=I.createFramebuffer(),Xd=I.createFramebuffer();this.copyTextureToTexture=function(S,k,H=null,W=null,O=0,ne=null){ne===null&&(O!==0?(hs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ne=O,O=0):ne=0);let fe,ye,ge,Pe,Le,Ee,We,Qe,mt,ct=S.isCompressedTexture?S.mipmaps[ne]:S.image;if(H!==null)fe=H.max.x-H.min.x,ye=H.max.y-H.min.y,ge=H.isBox3?H.max.z-H.min.z:1,Pe=H.min.x,Le=H.min.y,Ee=H.isBox3?H.min.z:0;else{let ln=Math.pow(2,-O);fe=Math.floor(ct.width*ln),ye=Math.floor(ct.height*ln),S.isDataArrayTexture?ge=ct.depth:S.isData3DTexture?ge=Math.floor(ct.depth*ln):ge=1,Pe=0,Le=0,Ee=0}W!==null?(We=W.x,Qe=W.y,mt=W.z):(We=0,Qe=0,mt=0);let it=Se.convert(k.format),Re=Se.convert(k.type),ft;k.isData3DTexture?(Ue.setTexture3D(k,0),ft=I.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(Ue.setTexture2DArray(k,0),ft=I.TEXTURE_2D_ARRAY):(Ue.setTexture2D(k,0),ft=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,k.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,k.unpackAlignment);let Je=I.getParameter(I.UNPACK_ROW_LENGTH),Jt=I.getParameter(I.UNPACK_IMAGE_HEIGHT),Wi=I.getParameter(I.UNPACK_SKIP_PIXELS),Zt=I.getParameter(I.UNPACK_SKIP_ROWS),zs=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,ct.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,ct.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Pe),I.pixelStorei(I.UNPACK_SKIP_ROWS,Le),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Ee);let pt=S.isDataArrayTexture||S.isData3DTexture,cn=k.isDataArrayTexture||k.isData3DTexture;if(S.isDepthTexture){let ln=he.get(S),kt=he.get(k),Wt=he.get(ln.__renderTarget),$o=he.get(kt.__renderTarget);ie.bindFramebuffer(I.READ_FRAMEBUFFER,Wt.__webglFramebuffer),ie.bindFramebuffer(I.DRAW_FRAMEBUFFER,$o.__webglFramebuffer);for(let fi=0;fi<ge;fi++)pt&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,he.get(S).__webglTexture,O,Ee+fi),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,he.get(k).__webglTexture,ne,mt+fi)),I.blitFramebuffer(Pe,Le,fe,ye,We,Qe,fe,ye,I.DEPTH_BUFFER_BIT,I.NEAREST);ie.bindFramebuffer(I.READ_FRAMEBUFFER,null),ie.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(O!==0||S.isRenderTargetTexture||he.has(S)){let ln=he.get(S),kt=he.get(k);ie.bindFramebuffer(I.READ_FRAMEBUFFER,qd),ie.bindFramebuffer(I.DRAW_FRAMEBUFFER,Xd);for(let Wt=0;Wt<ge;Wt++)pt?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,ln.__webglTexture,O,Ee+Wt):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ln.__webglTexture,O),cn?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,kt.__webglTexture,ne,mt+Wt):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,kt.__webglTexture,ne),O!==0?I.blitFramebuffer(Pe,Le,fe,ye,We,Qe,fe,ye,I.COLOR_BUFFER_BIT,I.NEAREST):cn?I.copyTexSubImage3D(ft,ne,We,Qe,mt+Wt,Pe,Le,fe,ye):I.copyTexSubImage2D(ft,ne,We,Qe,Pe,Le,fe,ye);ie.bindFramebuffer(I.READ_FRAMEBUFFER,null),ie.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else cn?S.isDataTexture||S.isData3DTexture?I.texSubImage3D(ft,ne,We,Qe,mt,fe,ye,ge,it,Re,ct.data):k.isCompressedArrayTexture?I.compressedTexSubImage3D(ft,ne,We,Qe,mt,fe,ye,ge,it,ct.data):I.texSubImage3D(ft,ne,We,Qe,mt,fe,ye,ge,it,Re,ct):S.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,ne,We,Qe,fe,ye,it,Re,ct.data):S.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,ne,We,Qe,ct.width,ct.height,it,ct.data):I.texSubImage2D(I.TEXTURE_2D,ne,We,Qe,fe,ye,it,Re,ct);I.pixelStorei(I.UNPACK_ROW_LENGTH,Je),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Jt),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Wi),I.pixelStorei(I.UNPACK_SKIP_ROWS,Zt),I.pixelStorei(I.UNPACK_SKIP_IMAGES,zs),ne===0&&k.generateMipmaps&&I.generateMipmap(ft),ie.unbindTexture()},this.initRenderTarget=function(S){he.get(S).__webglFramebuffer===void 0&&Ue.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Ue.setTextureCube(S,0):S.isData3DTexture?Ue.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Ue.setTexture2DArray(S,0):Ue.setTexture2D(S,0),ie.unbindTexture()},this.resetState=function(){A=0,M=0,C=null,ie.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ye._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ye._getUnpackColorSpace()}};function vo(i,e,t,n){if(![i,e,t].every(Number.isFinite)||!Number.isSafeInteger(n)||n<1)throw RangeError("Use finite values and at least one whole tick");if(n===1)return[e,0];let s=1/n,r=1-s,a=e-i,o=i+a*(s*s*(3-2*s))+t*r*r,c=a*6*s*s*r+t*r*(1-3*s);if(!Number.isFinite(o)||!Number.isFinite(c))throw RangeError("Unrepresentable step");return[o,c]}var _u={ready:[.855,.16,.32,.115,.03,.026,0,0,-.368,1.025,.413,.379,.725,1.184,.344,1.045,.234,-.83,-.78,-.1,.89,-.58,-.66],poise:[.848,.05,.01,.09,-.072,.04,-.013,0,-.524,1.127,.231,-.65,1.081,1.45,.258,1.182,.385,-.67,-1,-.16,1,-.36,-.42],salute:[.896,.03,.03,.056,.006,.175,0,0,-.233,1.19,.393,.03,1.492,1.5,.113,1.216,.395,-.84,-.83,0,.89,-.85,0],across:[.78,-.265,-.78,.16,-.05,.07,-.059,.015,-.637,1.224,-.19,-2.012,.284,.385,.087,1.252,.527,-.76,-.82,-.4,.9,-.84,0],release:[.771,-.07,-.192,.195,-.076,.083,-.016,.006,-.575,1.212,.234,-1.02,.042,.209,.304,1.121,.346,-.71,-.74,-.2,.82,-.69,0],cut:[.77,.283,.65,.241,-.057,.08,.075,-.024,-.105,1.154,.805,.082,-.12,.142,.456,.992,-.17,-.96,-.37,-.52,.74,-.72,-.6],through:[.783,.358,.973,.252,.048,.129,.08,-.035,.343,1.092,.549,1.202,-.16,.177,.327,1.095,-.39,-.71,-.7,.64,.43,-.83,-.4],low:[.798,.256,.806,.195,.092,.096,.045,-.01,.295,.92,.381,1.463,-.48,.56,.455,1.022,-.166,-.69,-.87,.25,.61,-.69,-.6],gather:[.812,-.163,-.387,.109,-.029,.083,-.03,.04,-.284,1.495,.326,-.31,2.029,1.344,.071,1.358,.494,-.75,.17,-1,.81,-.73,-.42],overhead:[.859,-.284,-.454,.003,.096,.045,-.048,.036,-.405,1.798,.058,-.08,2.564,1.598,.319,1.346,.328,-.9,.19,-.66,.94,-.59,-.08],fall:[.822,.092,.287,.23,.044,.062,.044,.013,-.092,1.585,.593,-.025,1.395,1.58,.481,1.126,-.096,-.98,.19,-.55,.84,-.65,-.52],cleave:[.743,.337,.548,.401,.061,.206,.101,-.025,-.024,1.116,.845,-.012,-.166,1.569,.429,.967,-.198,-.84,-.66,-.5,.85,-.79,-.37],down:[.713,.221,.382,.499,.074,.251,.075,-.017,-.102,.722,.654,.146,-.779,1.57,.462,.93,-.25,-.91,-.16,-.55,.86,-.84,0],ward:[.794,.111,.37,.119,-.086,.063,.011,-.033,-.174,1.597,.406,1.58,-.691,1.42,.408,1.107,.111,-.88,-.36,-.51,.81,-.59,-.22],shook:[.787,-.03,.076,.025,-.101,-.034,-.061,.045,-.374,1.521,.342,1.183,.338,.723,.434,1.122,.198,-.7,-.6,-.22,.7,-.95,-.18],open:[.817,-.066,-.293,-.166,-.114,-.051,-.046,.015,-.526,1.493,.243,-1,.799,.568,.597,1.126,.029,-.6,-1,-.26,.46,-.86,-.81],hurt:[.772,-.082,-.372,-.251,.144,-.246,-.083,-.029,-.64,1.071,-.138,-1.134,-.506,.798,.541,1.253,.27,-.92,-.66,-.18,.51,-1,-.71],slip:[.694,-.112,-.144,.403,.132,-.048,-.055,-.079,-.542,.897,.216,-.616,.123,1.187,.454,.808,-.136,-.85,-.76,-.19,.86,-.42,-.6],lunge:[.728,.292,.608,.303,-.141,.163,.086,.016,-.078,1.157,.831,.045,.036,1.015,.433,.974,-.325,-.85,-.46,-.66,.66,-.69,-.73],bow:[.748,.01,.112,.535,.03,.497,.008,.003,-.408,.686,.311,-.63,-.627,1.318,.238,.759,.271,-.62,-.62,-.77,.68,-.87,-.59]},tb={ready:54,poise:65,salute:62,across:9,release:27,cut:-8,through:-38,low:12,gather:49,overhead:6,fall:-45,cleave:-37,down:-31,ward:36,shook:20,open:-42,hurt:-17,slip:33,lunge:-45,bow:45};for(let[i,e]of Object.entries(_u))e.push(tb[i]);var Yn=Object.freeze(_u);function Ni(i,e,t){let n=typeof i=="string"?Yn[i]:i,s=typeof e=="string"?Yn[e]:e,r=Array(n.length);for(let a=0;a<n.length;a++)r[a]=n[a]+(s[a]-n[a])*t;return r}var Bt=Math.PI,hi=i=>Math.atan2(Math.sin(i),Math.cos(i));function Mu(i,e=0){if(!i||i.length!==4||!Array.from(i).every(Number.isFinite)||!(Math.abs(Math.hypot(...i)-1)<1e-5)||!Number.isFinite(e))throw RangeError("Supply a unit quaternion and finite fallback");let[,,t,n]=i;return t*t+n*n<1e-12?hi(e):hi(2*Math.atan2(t,n))}function nb(i,e,t,n,s){let r=[];for(let o of[e-2*Bt,e,e+2*Bt])if(!(o-t>Bt||o+t<-Bt))for(let[c,l]of i)for(let u of[-2*Bt,0,2*Bt]){let h=Math.max(-s,o-t,c+u-n),d=Math.min(s,o+t,l+u+n);h<=d&&r.push([h,d])}let a=[];for(let o of r.sort((c,l)=>c[0]-l[0])){let c=a.at(-1);!c||c[1]<o[0]?a.push(o):c[1]=Math.max(c[1],o[1])}return a}function wu(i,e,t=10){if(!Array.isArray(i)||!i.length||!Number.isFinite(e)||e<0||e>Bt||!Number.isSafeInteger(t)||t<1||t>32)throw RangeError("Need samples, a turn limit in [0, pi] and 1 to 32 iterations");let n=0,s=i.map(({angle:l,half:u,carry:h})=>{if(![l,u,h].every(Number.isFinite)||u<0||u>Bt)throw RangeError("Need finite angles and a half width in [0, pi]");return n=hi(n+hi(h)),{center:hi(hi(l)-n),half:u}});function r(l){let u=[[-Bt,Bt]];for(let g=s.length-1;g>=0;g--){let{center:b,half:m}=s[g];if(u=nb(u,b,m,l,Math.min(Bt,(g+1)*l)),!u.length)return null}let h=s[0].center,d=0,p=1/0;for(let[g,b]of u)for(let m of[h,h-2*Bt,h+2*Bt]){let f=Math.max(g,Math.min(b,m)),x=Math.abs(m-f);(x<p||x===p&&Math.abs(f)<Math.abs(d))&&(p=x,d=f)}return{angle:hi(hi(i[0].carry)+d),twist:d,limit:l}}let a=r(e);if(a)return a;let o=e,c=Bt;a=r(Bt);for(let l=0;l<t;l++){let u=(o+c)/2,h=r(u);h?(a=h,c=u):o=u}return a}var ib=new D(0,1,0),cl=new D(0,0,1),ki=Math.PI/180,Ss=(i,e)=>i.clone().sub(e),ll=.0814,Ts=(i,e,t)=>Math.max(e,Math.min(t,i));function Su(i){let e=i.bones.handR;if(e===void 0||i.bones.cuffR!==void 0)return i;let{spec:t,geometry:n}=i,s=t.rests[e],r=t.rests.length;t.joints.push("cuffR"),t.rests.push(s.slice()),t.parents.push(e),i.skin.push(new Xe),i.bones.cuffR=r;let{links:a,position:o}=n.attributes,c=0;for(let l=0;l<a.count;l++){if(a.getX(l)!==e)continue;if(a.getZ(l))throw Error("The right glove already has a corrective joint");let u=o.getY(l)*i.scale*1e3-s[1],h=Ts((u+66)/57,0,1);a.setY(l,r),a.setZ(l,Math.round(h*h*(3-2*h)*255)),c++}if(!c)throw Error("Missing glove");return a.needsUpdate=!0,i}function _o(i,e,t){let n=new D(...i.slice(17,20)),s=t(e.base,e.grip,n,.307,.263+ll),r=Ss(s.mid,e.grip).normalize().applyQuaternion(e.hand.clone().invert()),a=Math.asin(Ts(-r.z,-1,1));return{guide:s,turn:Math.atan2(-r.x,r.y),tilt:a,pitch:Ts(a,7*ki,45*ki)}}function yo(i,e,t,n,s=_o(i,e,t)){let{pitch:r,guide:a,turn:o}=s,c=n??o,l=e.hand.clone().multiply(new gt().setFromAxisAngle(cl,c)),u=ib.clone().applyQuaternion(l),h=cl.clone().applyQuaternion(e.hand),d=e.grip.clone().addScaledVector(u,.081).addScaledVector(h,-.008),p=e.grip.clone().addScaledVector(u,ll*Math.cos(r)).addScaledVector(h,-ll*Math.sin(r));return{arm:t(e.base,p,Ss(a.mid,e.base),.307,.263),rot:l,socket:d,spin:c,pitch:r,wrist:p}}function Tu(i,e,t,n){let s=_o(i,e,t),r=yo(i,e,t,n,s),a=({arm:d,wrist:p})=>d.error<=.001&&Ss(d.mid,d.end).angleTo(Ss(p,e.grip))<=60*ki;if(n===void 0||a(r))return r;let o=s.turn,c=Math.atan2(Math.sin(n-o),Math.cos(n-o)),l=0,u=1,h=yo(i,e,t,o,s);for(let d=0;d<9;d++){let p=(l+u)*.5,g=yo(i,e,t,o+p*c,s);a(g)?(l=p,h=g):u=p}return h}function Eu(i,e,t,n,s,r=5,a=16,o=60){let c=n(i),l=_o(i,c,s);if(!e)return l.turn;let u=[],h=e.q.clone().multiply(new gt().setFromAxisAngle(cl,e.twist));for(let x=0;x<r;x++){let y=x===0?i:t(x);if(!y)break;let v=x===0?c:n(y),{tilt:E,pitch:A,turn:M}=x===0?l:_o(y,v,s),C=(Math.cos(o*ki*.734)-Math.sin(E)*Math.sin(A))/Math.max(1e-4,Math.cos(E)*Math.cos(A)),T=Math.min(2.3,Math.acos(Ts(C,-1,1))),w=Mu(v.hand.clone().invert().multiply(h).toArray());if(h=v.hand,!x&&!t&&Math.cos(w-M)>=Math.cos(a*ki))return M;if(u.push({angle:M,half:T,carry:w}),!t)break}let d=wu(u,a*ki,8).angle,p=l.turn,g=Math.atan2(Math.sin(d-p),Math.cos(d-p));if(Math.abs(g)<1e-6)return p;function b(x){let{arm:y,wrist:v}=yo(i,c,s,p+x*g,l);return y.error<3e-4&&Ss(y.mid,y.end).angleTo(Ss(v,c.grip))<=o*ki}if(b(1))return d;let m=0,f=1;for(let x=0;x<5;x++){let y=(m+f)*.5;b(y)?m=y:f=y}return p+m*g}function Au(i){let{links:e,position:t,paint:n}=i.geometry.attributes,s=i.scale*1e3,r=a=>Ts(a,0,1)**2*(3-2*Ts(a,0,1));for(let a=0;a<e.count;a++){let o=e.getX(a);if(o!==i.bones.upperR&&o!==i.bones.upperL)continue;let c=o===i.bones.upperR?i.bones.armourR:i.bones.armourL,l=i.spec.rests[o],u=t.getY(a)*s-l[1],h=r((u+267)/110);if(e.setY(a,c),e.setZ(a,Math.round(h*255)),Math.round(n.getW(a)*255)!==2)continue;let d=.842-.19*r((-269-u)/57),p=l[0]+(t.getX(a)*s-l[0])*d,g=l[2]+(t.getZ(a)*s-l[2])*d,b=l[1]+Math.min(u,0)+.68*Math.max(0,u);t.setXYZ(a,Math.round(p/s),Math.round(b/s),Math.round(g/s))}e.needsUpdate=t.needsUpdate=!0}var Vt=(i=0,e=0,t=0)=>new D(i,e,t),hl=Vt(0,1,0),Mo=Vt(0,-1,0),sb=Vt(1,0,0),ul=(i,e,t,n)=>Vt(e,t,n).applyQuaternion(i),Kn=(i,e,t,n,s)=>ul(e,t,n,s).add(i),Mn=(i,e=0,t=0)=>new gt().setFromEuler(new zt(i,e,t,"YXZ")),As=(i,e)=>new gt().setFromUnitVectors(i,e.clone().normalize()),Oi=(i,e)=>i.clone().sub(e),gr=(i,e)=>Vt(i[e],i[e+1],i[e+2]),rb=(i,e,t)=>new gt().setFromRotationMatrix(new Xe().makeBasis(i,e,t)),Es=(i,e)=>i.clone().multiply(e),ab=(i,e,t)=>Math.max(e,Math.min(t,i));function Rs(i,e,t,n,s){let r=Oi(e,i),a=r.length();a<1e-8?r.copy(Mo):r.multiplyScalar(1/a);let o=ab(a,Math.abs(n-s)+1e-4,n+s-1e-4),c=t.clone().addScaledVector(r,-t.dot(r));c.lengthSq()<1e-8&&c.crossVectors(r,Math.abs(r.y)>.97?sb:hl);let l=(n*n-s*s+o*o)/(2*o),u=Math.sqrt(Math.max(0,n*n-l*l)),h=i.clone().addScaledVector(r,l).addScaledVector(c.normalize(),u),d=i.clone().addScaledVector(r,o);return{mid:h,end:d,error:Math.abs(o-a)}}function ob(i,e,t){let n=Math.cos(i),s=Math.sin(i),r=Math.cos(e),a=Math.sin(e),o=Vt(s*r,a,n*r),c=Vt(-s*a,r,-n*a).multiplyScalar(Math.sin(t)).addScaledVector(Vt(n,0,-s),-Math.cos(t)),l=Vt().crossVectors(c,o);return rb(l,c,o)}function Cs(i,e){let t=Vt(i[7],i[0],i[6]),n=Mn(0,i[1]),s=Kn(t,n,0,.178,0),r=Mn(i[3],i[2],i[4]),a=e?.q??ob(i[11],i[12],i[13]),o=Kn(s,r,-.222,.283,0),c=Kn(e?.p??gr(i,8),a,0,.081,-.008),l=Rs(o,c,gr(i,17),.307,.263),u=Kn(l.end,a,0,-.081,.008);return{pelvis:t,hipYaw:n,center:s,torso:r,hand:a,base:o,arm:l,grip:u,bend:e?.bend}}function br(i){let e=new gt().setFromAxisAngle(hl,-i.yaw);return{p:i.weapon.p.clone().sub(Vt(i.x,0,i.z)).applyQuaternion(e),q:e.multiply(i.weapon.q),twist:i.twist,bend:i.bend}}function cb(i,e,t,n){let s=n*Math.PI/180,r=Mo.clone().applyQuaternion(i);return Vt(Math.sin(s),0,-Math.cos(s)).applyQuaternion(i).applyQuaternion(As(r,Oi(t,e)))}function Ru(i,e,t){let n=t===-1,{torso:s}=e,r=n?e.base:Kn(e.center,s,.222,.283,0),a=e.arm;if(!n){let h=gr(i,14),d=e.bend?cb(s,r,h,i[23]):gr(i,20);a=Rs(r,h,d,.307,.263)}let o=Oi(a.mid,r).normalize(),c=As(ul(s,0,-1,0),o),l=new gt().slerp(c,.66).multiply(s),u=Kn(r,s,t*.019,.014,0).addScaledVector(o,.019);return{a,shoulder:r,elevate:o,raise:c,sleeve:l,plate:u}}var Cu=(i,e)=>({p:Kn(e.center,e.torso,0,.403,0),q:Mn(i[5],i[2]*.179,.175*i[4])});function dl(i,e=!0){let t=i.pose,n=Cs(t,br(i)),s={hips:{p:n.pelvis,q:n.hipYaw},chest:{p:n.center,q:n.torso},head:Cu(t,n)};if(e)for(let o of[-1,1]){let c=o===-1?"R":"L",{plate:l,sleeve:u}=Ru(t,n,o);s["armour"+c]={p:l,q:u}}let r=new gt().setFromAxisAngle(hl,i.yaw),a=Vt(i.x,0,i.z);for(let o of Object.values(s))o.p=o.p.clone().applyQuaternion(r).add(a),o.q=Es(r,o.q);return s}var fl=[[-.227,.104,.237,-.11,0],[.251,.104,-.262,.97,0]],wo=class{constructor(e){this.spec=e.spec,this.rest=e.spec.rests.map(t=>Vt(...t).multiplyScalar(.001)),this.i=e.indices,this.bones=e.bones,this.targets=this.rest.map(()=>new D),this.rotations=this.rest.map(()=>new gt),this.written=new Set,this.leftovers={}}put(e,t,n){let s=this.i[e],r=this.targets[s].copy(t);this.rotations[s].copy(n);let a=this.bones[s].makeRotationFromQuaternion(n),o=this.rest[s].clone().applyQuaternion(n);a.setPosition(r.x-o.x,r.y-o.y,r.z-o.z),this.written.add(s)}follow(e,t,n){let s=this.i[e],r=this.i[t],a=this.rest[s].clone().applyMatrix4(this.bones[r]);this.put(e,a,Es(this.rotations[r],n))}arms(e,t,n,s){let{torso:r,hand:a,grip:o}=t;for(let l of[-1,1]){let u=l===-1,h=u?"R":"L",{a:d,shoulder:p,elevate:g,raise:b,sleeve:m,plate:f}=Ru(e,t,l),x=u&&this.i.cuffR!==void 0,y=x&&this.fitted!==!1?Tu(e,t,Rs,s):null;y&&(d=y.arm,g=Oi(d.mid,p).normalize(),b=As(ul(r,0,-1,0),g));let v=Oi(d.end,d.mid).normalize(),E=Es(b,r);this.put("upper"+h,p,E),this.put("armour"+h,f,m);let A=Es(As(g,v),E);this.put("lower"+h,d.mid,A),x&&this.put("cuffR",d.end,y?.rot??a),this.put("hand"+h,y?.socket??d.end,y?.rot??(u?a:A)),this.leftovers["arm"+h]=d.error}this.put("sword",o,a);let c=Kn(o,a,0,0,-.167);this.put("knot",c,Mn(.117+n*.83,0,-.242+n*.44)),this.follow("knotEnd","knot",Mn(n*.62,0,.21))}legs(e,t,n,s){for(let r of[-1,1]){let a=r===1,o=a?"L":"R",c=n[a?1:0],l=Kn(t.pelvis,t.hipYaw,.099*r,-.02,0),u=c[3],h=Mn(c[4],u),d=gr(c,0),p=Vt(Math.sin(u)+.275*r,0,Math.cos(u)),g=Rs(l,d,p,.423,.415);this.leftovers["foot"+o]=g.error;let b=Oi(g.mid,l).normalize(),m=Oi(g.end,g.mid).normalize(),f=Mn(0,u);this.put("thigh"+o,l,Es(As(Mo,b),f)),this.put("shin"+o,g.mid,Es(As(Mo,m),f)),this.put("foot"+o,g.end,h);let x=b.clone().applyQuaternion(t.hipYaw.clone().invert()),y=Math.atan2(x.z,Math.max(.02,-x.y)),v=Math.atan2(x.x,Math.max(.02,-x.y));for(let E of["fore","side","tail"]){let A=E==="fore"?-Math.max(-.02,y-.208):E==="tail"?Math.min(.58,Math.max(.04,-y)+.29*(.91-e[0])):-.23*y,M=r*Math.max(.01,r*v-.165)*(E==="side"?.74:.24),C=r*(E==="tail"?-.115:.051);this.follow(E+o,"hips",Mn(A+s*.113,C,M)),this.follow(E+o+"End",E+o,Mn(-.51*A+s*.179,0,r*.021-.37*M))}}}fit(e="ready",t=fl,n=0,s){let r=typeof e=="string"?Yn[e]:e,a=Cs(r,s);this.written.clear(),this.put("hips",a.pelvis,a.hipYaw),this.put("chest",a.center,a.torso);let o=Cu(r,a);return this.put("head",o.p,o.q),this.follow("plume","head",Mn(-.067+n*.256,n*.25,.034*n)),this.follow("plumeEnd","plume",Mn(.05+n*.286,n*.33,-.032*n)),this.arms(r,a,n,s?.twist),this.legs(r,a,t,n),a}};var lb=new D(0,1,0),_t=(i,e=0,t=1)=>Math.max(e,Math.min(t,i)),xr=i=>_t(i)**2*(3-2*_t(i)),an=i=>Math.atan2(Math.sin(i),Math.cos(i)),Ps=(i,e)=>Math.atan2(e.x-i.x,e.z-i.z),ut=(i,e)=>Math.hypot(e.x-i.x,e.z-i.z),Gt=(i,e,t,n)=>({x:i.x+Math.cos(e)*t+Math.sin(e)*n,z:i.z+Math.cos(e)*n-Math.sin(e)*t});function hb(i,e,t){let n=i[e-1],s=i[e],r=i[e+1];if(!n||!r)return 0;let a=(s[1][t]-n[1][t])/(s[0]-n[0]),o=(r[1][t]-s[1][t])/(r[0]-s[0]);return a*o<=0?0:2*a*o/(a+o)}function rn(i){let e=i.map(([n,s])=>[n,typeof s=="string"?Yn[s]:s]),t=e.map((n,s)=>n[1].map((r,a)=>hb(e,s,a)));return function(s){if(s<=0)return e[0][1];for(let r=1;r<e.length;r++){if(s>e[r][0])continue;let a=e[r][0]-e[r-1][0],o=_t((s-e[r-1][0])/a),c=e[r-1][1],l=e[r][1],u=t[r-1],h=t[r],d=Array(c.length),p=o*o*(3-2*o);for(let g=0;g<c.length;g++)d[g]=c[g]+(l[g]-c[g])*p+a*o*(1-o)*((1-o)*u[g]-o*h[g]);return d}return e[e.length-1][1]}}var xt={cross:{start:80,peak:89,end:98,lock:55,signal:49,finish:191,recover:103,sample:rn([[0,"ready"],[16,"poise"],[46,"across"],[74,"across"],[83,"release"],[89,"cut"],[96,"through"],[111,"low"],[141,"low"],[191,"ready"]])},high:{start:113,peak:127,end:134,lock:82,signal:76,finish:249,recover:134,sample:rn([[0,"ready"],[26,"gather"],[64,"overhead"],[103,"overhead"],[118,"fall"],[127,"cleave"],[136,"down"],[187,"down"],[249,"ready"]])},slash:{start:20,peak:28,end:34,lock:19,finish:72,sample:rn([[0,"ready"],[12,"across"],[21,"release"],[28,"cut"],[34,"through"],[46,"low"],[72,"ready"]])},counter:{start:8,peak:17,end:24,lock:10,finish:58,sample:rn([[0,"shook"],[7,"ready"],[17,"lunge"],[21,"lunge"],[29,"cut"],[37,"through"],[58,"ready"]])},ward:{start:6,end:49,finish:74,sample:rn([[0,"ready"],[7,"ward"],[49,"ward"],[74,"ready"]])},answer:{finish:44,sample:rn([[0,"ward"],[7,"shook"],[15,"shook"],[44,"ready"]])},slip:{finish:40,sample:rn([[0,"ready"],[11,"slip"],[23,"slip"],[40,"ready"]])},open:{finish:102,sample:rn([[0,"release"],[15,"open"],[45,"open"],[102,"ready"]])},hurt:{finish:95,sample:rn([[0,"ready"],[11,"hurt"],[33,"hurt"],[95,"ready"]])},recoil:{finish:47,sample:rn([[0,"cut"],[9,"shook"],[47,"ready"]])},salute:{finish:160,sample:rn([[0,"ready"],[58,"salute"],[129,"salute"],[160,"ready"]])},bow:{finish:152,sample:rn([[0,"ready"],[52,"bow"],[152,"bow"]])}};function So(i,e){let t=Cs(e),n=new gt().setFromAxisAngle(lb,i.yaw);return{p:t.grip.applyQuaternion(n).add(new D(i.x,0,i.z)),q:n.multiply(t.hand)}}function Pu(i,e,t,n,s){let r=i.frame.pose,a=xt[e].sample(Math.max(0,t-3)),o=Ni(r,a,.138);if(n){let d=Math.cos(i.frame.yaw),p=Math.sin(i.frame.yaw);o[8]+=.054*(n[0]*d-n[2]*p),o[9]+=.054*n[1],o[10]+=.054*(n[0]*p+n[2]*d)}o[10]-=s&&e==="counter"?.057:.025;let c=Ni(r,a,.62);c[9]+=.043,c[10]-=.091,c[12]+=.13;let l=Ni(c,e==="high"?"gather":"ready",.416);l[10]-=.041;let u=Math.min(58,xt[i.action].finish-i.age),h=xt[i.action].sample(i.age+u);i.returning={at:i.age,length:u,sample:rn([[0,r],[2,o],[9,c],[19,l],[u,h]])}}function pl(i,e){let t=i.returning;if(t&&e>=t.at&&e<t.at+t.length)return t.sample(e-t.at);let n=xt[i.action]?.sample(e);if(!n)return Yn.ready;let s=i.blend;return!s||e>=s?n:Ni(i.from,n,xr(e/s))}var It=(i,e,t)=>i+(e-i)*t,To=Math.PI,Ao=.104;function vr(i,e){let t=e.x-i.x,n=e.z-i.z,s=Math.sin(i.yaw),r=Math.cos(i.yaw);return[t*r-n*s,e.y,t*s+n*r,an(e.yaw-i.yaw),e.roll]}function Ds(i,e,t){let n=(r,a)=>xr((t-r)/(a-r))-xr((e-r)/(a-r)),s=xt[i.action];switch(i.action){case"slip":{let r=1.16*n(1,31);return[i.move[0]*r,i.move[1]*r]}case"slash":case"counter":return[0,i.boost*n(2,s.peak)];case"cross":case"high":return[0,i.boost*n(s.lock,s.peak-1)];case"open":return[0,-.132*n(0,16)];case"hurt":return[0,i.npc?-.491*n(0,23):-.46*n(0,22)];case"recoil":return[0,-.19*n(0,16)];default:return[0,0]}}function zi(i,e,t){let n=t,s=i.action?.74*(1-.74**n)/.26:n,r=i.yaw+_t(e.turn*Math.min(8,n),-.37,.37),[a,o]=Ds(i,i.age,i.age+n),c=Gt(i,i.yaw,a,o);c.x+=s*(i.action?i.vx:e.vx),c.z+=s*(i.action?i.vz:e.vz),i.action&&(c.x+=e.extraX*Math.min(8,n),c.z+=e.extraZ*Math.min(8,n));let l=Math.max(1,Math.hypot(c.x,c.z)/4.85);return{x:c.x/l,z:c.z/l,yaw:r}}function ml(i,e,t,n=0){let[s,,r,a]=fl[e];return{...Gt(i,i.yaw,s*(1-t*(.23-.12*n)),r*(1-t*(.77-.594*n))),y:Ao,yaw:i.yaw+a*(1-t*.83),roll:0}}function Is(i,e,t){let n=Gt(i,i.yaw,e[7],e[6]);return Gt(n,i.yaw+e[1],t?.099:-.099,0)}function ub(i,e,t,n){return{i,end:e,duration:t,lift:n,u:0,age:0,vx:0,vz:0,w:0}}function db([i,e],[t,n],s){if(!t&&!n||ut(i,e)>.38)return;let r=i.x-e.x,a=i.z-e.z,o=.165*Math.sin(i.yaw),c=.165*Math.cos(i.yaw),l=.165*Math.sin(e.yaw),u=.165*Math.cos(e.yaw),h=-1/0,d=0,p=0;for(let m=0;m<16;m++){let f=Math.sin(m*To/8),x=Math.cos(m*To/8),y=r*f+a*x+Math.min(0,o*f+c*x)-Math.max(0,l*f+u*x);if(y>=.146)return;y>h&&(h=y,d=f,p=x)}let g=.146-h,b=t&&n?.5:t?1:0;i.x+=d*g*b,i.z+=p*g*b,e.x-=d*g*(1-b),e.z-=p*g*(1-b);for(let[m,f]of s.entries())if(f){let x=(m?b-1:b)*g;f.end.x+=d*x,f.end.z+=p*x;let y=f.vx*d+f.vz*p;y*x<0&&(f.vx-=d*y,f.vz-=p*y)}}var Eo=class{constructor(e){this.feet=[0,1].map(t=>ml(e,t,0)),this.swings=[null,null],this.extraX=0,this.extraZ=0,this.previous={x:e.x,z:e.z,yaw:e.yaw},this.mode=this.vx=this.vz=this.lean=this.flex=this.turn=0,this.wave=1,this.next=0,this.plants=[],this.drop=0,this.releases=0,this.balance=!0,this.preview=!0,this.launch=!0,this.stagger=!0,this.spacing=!0,this.prepare=!0,this.side=0}updateMotion(e){let t=e.x-this.previous.x,n=e.z-this.previous.z,s=an(e.yaw-this.previous.yaw),r=Gt({x:e.vx,z:e.vz},e.yaw,...Ds(e,e.age-1,e.age));this.extraX=It(this.extraX,t-r.x,.57),this.extraZ=It(this.extraZ,n-r.z,.57);let a=Math.hypot(t,n)*120,o=t*Math.sin(e.yaw)+n*Math.cos(e.yaw);return this.flex=It(this.flex,_t(s*5.3+(a-120*Math.hypot(this.vx,this.vz))*.31,-1,1),.16),this.lean=It(this.lean,_t(o*44,-1,1),.14),e.action==="hurt"&&e.age===1&&(this.extraX=this.extraZ=0),this.turn=It(this.turn,s,.33),this.side=It(this.side,Math.abs(t*Math.cos(e.yaw)-n*Math.sin(e.yaw))*120/Math.max(1,a),.38),this.vx=It(this.vx,t,.39),this.vz=It(this.vz,n,.39),this.mode=It(this.mode,_t(a/2.54),.16),this.previous={x:e.x,z:e.z,yaw:e.yaw},this.plants.length=0,a}destination(e,t,n,s){let r=n+_t(8.7-s,3,9),a=this.preview?zi(e,this,r):{x:e.x+r*this.vx,z:e.z+r*this.vz,yaw:e.yaw},o=Math.max(_t(ut(a,e)*120/r/2.39),this.mode*.63),c=(a.x-e.x)*Math.cos(e.yaw)-(a.z-e.z)*Math.sin(e.yaw),l=Math.abs(c)/Math.max(.08,ut(a,e)),u=this.stagger?Math.max(l,this.side*.8):0,h=ml(a,t,o,u);if(this.preview){let d=zi(e,this,n),p=ml(d,t,o,u),g=ut(h,p),b=_t(.193/Math.max(1e-9,g));h.x=It(p.x,h.x,b),h.z=It(p.z,h.z,b)}return h}start(e,t,n,s){let r=this.destination(e,t,n,s),a=ut(r,this.feet[t]),o=.032+.098*_t(a/.87);this.swings[t]={...ub(t,r,n,o),from:{...this.feet[t]}},this.next=1-t}advance(e){let t=this.updateMotion(e),n=this.preview?ut(zi(e,this,10),e)*12:t,s=Math.max(n,.84*t,this.mode*1.35),r=Math.round(_t(24.3-3.42*s,12,25)),a=this.launch&&e.action==="slip"&&e.age<25,o=this.swings[0]||this.swings[1];if(a&&e.age===0){let[l,u]=e.move;this.lead=Math.abs(l)>.55?+(l>0):+(u<0);let h=zi(e,this,9),d=this.feet.map((g,b)=>ut(Is(h,e.frame.pose,b),g)),p=1-this.lead;if(d[p]>.5&&d[p]>d[this.lead]+.26&&(this.lead=p),this.waitForPlant=0,this.prepare){let g=this.swings[1-this.lead];if(g){let b=g.duration-g.age,m=Math.min(b,Math.max(6,Math.ceil(ut(g.end,this.feet[g.i])/.081)));this.waitForPlant=Math.min(7,m),g.duration=g.age+m}}}if(a){let l=1-this.lead;e.age>=this.waitForPlant&&e.age<12&&!this.swings[this.lead]&&this.start(e,this.lead,Math.max(12,20-e.age),s);let u=ut(Is(zi(e,this,3),e.frame.pose,l),this.feet[l]);(e.age>=10||e.age>=5&&u>.491)&&!this.swings[l]&&this.start(e,l,Math.max(13,30-e.age),s),e.age>=12&&!o&&this.start(e,this.lead,16,s)}if(!a&&!o){let l=this.feet.map((h,d)=>{let p=this.destination(e,d,r,s);return ut(p,h)+.115*Math.abs(an(p.yaw-h.yaw))}),u=Math.max(...l);if(u>(s>.6?.148:.091)){let h=l[this.next]+.168>=u?this.next:1-this.next;this.start(e,h,r,s)}}else if(o&&(!a||e.age>14)&&this.balance&&!this.swings[1-o.i]){let l=1-o.i,u=this.feet[l],h=e.frame.pose,d=ut(Is(e,h,l),u),p=ut(Is(zi(e,this,3),h,l),u),g=o.duration-o.age,b=Math.sqrt(Math.max(.08,.809**2-(h[0]+this.drop-.124)**2));if((p>Math.max(.323,b)&&p>d||d>b+.045)&&g>1){let m=Math.max(5,Math.ceil(ut(o.end,this.feet[o.i])/.074));o.duration=Math.min(o.duration,o.age+m),(g<=m&&p>b+.046||d>b+.024)&&(this.start(e,l,r,s),this.releases++)}}let c=this.swings.map(Boolean);for(let l of this.swings)l&&this.swing(e,l,s);this.spacing&&db(this.feet,c,this.swings)}swing(e,t,n){let s=t.i,r=this.feet[s],a=t.end;if(this.balance&&e.action==="hurt"&&e.age===1){let u=Math.max(8,t.duration-t.age),h=zi(e,this,u+2),d=Is(h,e.frame.pose,s),p=ut(a,d);p>.38&&(a.x=It(d.x,a.x,.327/p),a.z=It(d.z,a.z,.327/p),t.duration=t.age+u)}let o=t.duration-t.age;t.age++;let c=t.u+=(1-t.u)/o;if(c<.83){let u=this.destination(e,s,o,n),h=.62*(1-xr((c-.36)/.47));a.x=It(a.x,u.x,h),a.z=It(a.z,u.z,h),a.yaw+=an(u.yaw-a.yaw)*h}[r.x,t.vx]=vo(r.x,a.x,t.vx,o),[r.z,t.vz]=vo(r.z,a.z,t.vz,o),[r.yaw,t.w]=vo(r.yaw,r.yaw+an(a.yaw-r.yaw),t.w,o);let l=Math.sin(c*To)**1.5;r.y=Ao+t.lift*l,r.roll=l*(1-1.67*c)*(.105+1.44*t.lift),this.wave=It(this.wave,Math.cos((s+c)*To),.36),o===1&&(this.feet[s]=a,this.swings[s]=null,this.plants.push({i:s,end:a,from:t.from,age:t.age,lift:t.lift}))}pose(e,t,n){let s=t.slice(),r=this.mode,a=this.wave*r,o=Math.sin(n*.034+(e.npc?2.45:0));e.action||(s[0]+=o*.006-r*(.031+.012*this.wave*this.wave),s[1]+=.107*a,s[2]+=.025*o-.109*a,s[3]+=this.lean*.059,s[4]+=.038*a,s[5]+=.015*o,s[8]+=.026*a,s[9]+=.016*o+.059*a-.021*r,s[10]+=.035*a,s[12]+=.051*o+.069*a,s[14]+=.034*r,s[15]+=.044*a-.018*r,s[16]-=.153*a);let c=0;for(let h=0;h<2;h++){let d=this.feet[h],p=ut(Is(e,s,h),d),g=Math.sqrt(Math.max(0,.821**2-p*p));c=Math.max(c,s[0]-d.y-.02-g)}this.drop=It(this.drop,Math.min(.076,c),c>this.drop?.54:.25);let l=-this.drop;s[0]+=l,s[9]+=l,s[15]+=l;let u=this.feet.map(h=>vr(e,h));return{pose:s,feet:u,lockFloor:!0,flex:this.flex+.062*o}}};var fb=Math.PI/180;function Iu({subjects:i,margins:e,fov:t,aspect:n,near:s,far:r=1/0}){return gl({groups:[{subjects:i,margins:e}],fov:t,aspect:n,near:s,far:r})}function gl({groups:i,fov:e,aspect:t,near:n,far:s=1/0}){if(![e,t,n].every(Number.isFinite)||e<=0||e>=179||t<=0||n<=0||s!==1/0&&!Number.isFinite(s)||s<=n)throw RangeError("Invalid group lens");if(!Array.isArray(i)||!i.length)throw RangeError("Expected at least one group");let r=-1/0,a=1/0,o=i.map(({subjects:h,margins:d=[0,0,0,0]})=>{if(!Array.isArray(d)||d.length!==4||!Array.from(d).every(U=>Number.isFinite(U)&&U>=0))throw RangeError("Invalid margins");let[p,g,b,m]=d;if(p+b>=1||g+m>=1)throw RangeError("No viewport remains");if(!Array.isArray(h)||h.length===0)throw RangeError("Empty group");let f=Math.tan(e*fb*.5),x=(2*p-1)*f*t,y=(1-2*b)*f*t,v=(2*m-1)*f,E=(1-2*g)*f,A=Math.hypot(1,x),M=Math.hypot(1,y),C=Math.hypot(1,v),T=Math.hypot(1,E),w=-1/0,P=1/0,N=-1/0,L=1/0;for(let U of h){if(!Array.isArray(U)||U.length!==3&&U.length!==4||!Array.from(U).every(Number.isFinite)||U[3]<0)throw RangeError("Invalid subject");let[V,G,K,z=0]=U;w=Math.max(w,V+y*K+z*M),P=Math.min(P,V+x*K-z*A),N=Math.max(N,G+E*K+z*T),L=Math.min(L,G+v*K-z*C),r=Math.max(r,K+z+n),a=Math.min(a,K-z+s)}if(![w,P,N,L,r].every(Number.isFinite)||s!==1/0&&!Number.isFinite(a))throw RangeError("Unrepresentable group");return{xLow:w,xHigh:P,yLow:N,yHigh:L,left:x,right:y,bottom:v,top:E}});function c(h,d){if(!Number.isFinite(h)||!Number.isFinite(d))throw RangeError("Unrepresentable constraint");if(d===0){h>0&&(a=-1/0);return}let p=h/d;if(!Number.isFinite(p))throw RangeError("Unrepresentable depth");d>0?r=Math.max(r,p):a=Math.min(a,p)}for(let h of o)for(let d of o)c(h.xLow-d.xHigh,h.right-d.left),c(h.yLow-d.yHigh,h.top-d.bottom);if(r>a)return null;let l=(h,d,p)=>Math.max(d,Math.min(h,p));function u([h=0,d=0,p=r]=[]){if(![h,d,p].every(Number.isFinite))throw RangeError("Invalid eye");let g=l(p,r,a),b=-1/0,m=1/0,f=-1/0,x=1/0;for(let v of o)b=Math.max(b,v.xLow-v.right*g),m=Math.min(m,v.xHigh-v.left*g),f=Math.max(f,v.yLow-v.top*g),x=Math.min(x,v.yHigh-v.bottom*g);let y=[l(h,b,m),l(d,f,x),g];if(!y.every(Number.isFinite))throw RangeError("Unrepresentable eye");return y}return{nearest:r,farthest:a,place:u}}var Lu=[.04,.12,.04,.14],pb=new Xe,mb=new D;function Du(i){let{pose:e,feet:t,weapon:n,yaw:s}=i,r=(c,l,u)=>{let h=Gt(i,s,c,u);return new D(h.x,l,h.z)},a=r(e[7],e[0]+.178,e[6]),o=new D(0,.403,0).applyEuler(new zt(e[3],s+e[2],e[4],"YXZ")).add(a);return o.y+=.118,[["head",o,.179],...t.flatMap(([c,l,u,h,d])=>[-.054,.165].map(p=>["foot",new D(0,-.072,p).applyEuler(new zt(d,h+s,0,"YXZ")).add(r(c,l,u)),.044])),["grip",n.p,.067],["tip",new D(0,.059,.926).applyQuaternion(n.q).add(n.p),.019]]}function gb(i,e){let t=Math.cos(i),n=Math.sin(i),s=Math.cos(e),r=Math.sin(e),a=new D(-t,0,n),o=new D(n*r,s,t*r),c=new D(-n*s,r,-t*s);return{right:a,up:o,back:c}}function yr(i,e,t,n=0){let s=mb.copy(i).sub(e);return[s.dot(t.right),s.dot(t.up),s.dot(t.back),n]}function bb(i,e,{right:t,up:n,back:s},[r,a,o],c){return i.position.copy(e).addScaledVector(t,r).addScaledVector(n,a).addScaledVector(s,o),i.quaternion.setFromRotationMatrix(pb.makeBasis(t,n,s)),i.aspect=c,i.updateProjectionMatrix(),i.updateMatrixWorld(),i}var bl=new Map;function xb(i){let e=i.action,t=xt[e];if(!t)return[];if(!bl.has(e)){let a=[];for(let o=0;o<t.finish;o+=4){let c=So({x:0,z:0,yaw:0},t.sample(o));a.push(new D(0,.059,.926).applyQuaternion(c.q).add(c.p))}bl.set(e,a)}let n=bl.get(e),s=Math.floor(i.age/4),r=[];for(let a of n.slice(Math.max(0,s-3),s+10)){let o=Gt(i,i.yaw,a.x,a.z);r.push(new D(o.x,a.y,o.z))}return r}function vb(i,e){i.mode="budget",i.span=5.2,i.upright=Math.min(3.15,e*.0081),i.budget=1.4,i.zones=[.014,i.margins[1],.014,.08]}function Fu(i,e,t,n="release"){vb(i,e);let s=t<.9&&n!=="budget",r=s&&["angle","reach","step"].includes(n);i.span=s&&!r?5.35:5.2,i.flank=r?.984:1.175,i.yawRate=s?5.55:7.25,i.retreat=r?6.32:4.7,i.extra=s&&n!=="angle",i.sidestep=s&&(n==="step"||!r)}function Uu(i,e,t,n,s){let{camera:r,azimuth:a,center:o,mode:c,tilt:l,margins:u}=i,h=gb(a,l),d=[],p=[];for(let ee of e)for(let[ae,xe,Fe]of Du(ee)){if(c!=="fit"&&ae==="tip"){p.push(yr(xe,o,h,.036));continue}d.push(yr(xe,o,h,Fe))}let g=ee=>Iu({subjects:ee,fov:r.fov,aspect:n,near:r.near,far:r.far,margins:u}),b=c==="bounded",m=c==="zoned"||c==="budget",f=g(d),x=i.zones||[.009,u[1],.009,.038],y=(ee,ae=d)=>gl({groups:[{subjects:ae,margins:u},{subjects:ee,margins:x}],fov:r.fov,aspect:n,near:r.near,far:r.far}),v=b?g(d.concat(p)):m?y(p):f;if(!v)throw Error("The pair exceeds the camera range");let E=c==="fit",A=c==="room"||b||m,M=c==="lead"||A,C=d.concat(p);if(M)for(let ee of e)for(let ae of xb(ee))C.push(yr(ae,o,h,.066));let T=M?(m?y(C.slice(d.length)):g(C))??v:v,w=Math.max(4.34,(i.span??4.55)/n+.21,(i.upright??0)/(1-u[1]-u[3])),P=A?Math.max(w,v.nearest+.235,Math.min(w+.66,T.nearest+.17)):M?Math.max(4.285,T.nearest+.298):E?v.nearest:Math.max(4.185,v.nearest+.315);if(i.extra){let ee=T.nearest;if(i.sidestep)for(let ae of e){if(ae.action!=="slip"||!ae.move||ae.age>=31)continue;let xe=Gt({x:0,z:0},ae.yaw,...Ds(ae,ae.age,ae.age+19)),Fe=new D(xe.x,0,xe.z),Ge=Du(ae).filter(([X])=>X!=="tip").map(([,X,q])=>yr(X.clone().add(Fe),o,h,q)),Oe=y(C.slice(d.length),d.concat(Ge));Oe&&(ee=Math.max(ee,Oe.nearest))}P=Math.max(P,Math.min(w*1.37,ee))}let N=A?i.shift||[0,0]:yr(r.position,o,h),L=P>i.range?A?i.retreat??4.7:7.9:A?1.16:1.68,U=E||s?P:i.range+(P-i.range)*(1-Math.exp(-t*L)),[V,G]=T.place([0,0,U]),K=v.place([0,0,U])[2],z=E||s?1:1-Math.exp(-t*(A?9:M?10:16)),Q=v.place([N[0]+(V-N[0])*z,N[1]+(G-N[1])*z,K]);if(c==="budget"&&!s&&f){let ee=Math.hypot(...Q.map((xe,Fe)=>xe-N[Fe])),ae=(i.budget??1.43)*i.range*t;ee>ae&&(Q=f.place(Q.map((xe,Fe)=>N[Fe]+(xe-N[Fe])*ae/ee)))}return i.range=Q[2],i.shift=Q,bb(r,o,h,Q,n)}var Ls=(function(){var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var s=WebAssembly.validate(t)?o(e):o(i),r,a=WebAssembly.instantiate(s,{}).then(function(f){r=f.instance,r.exports.__wasm_call_ctors()});function o(f){for(var x=new Uint8Array(f.length),y=0;y<f.length;++y){var v=f.charCodeAt(y);x[y]=v>96?v-97:v>64?v-39:v+4}for(var E=0,y=0;y<f.length;++y)x[E++]=x[y]<60?n[x[y]]:(x[y]-60)*64+x[++y];return x.buffer.slice(0,E)}function c(f,x,y,v,E,A,M){var C=f.exports.sbrk,T=v+3&-4,w=C(T*E),P=C(A.length),N=new Uint8Array(f.exports.memory.buffer);N.set(A,P);var L=x(w,v,E,P,A.length);if(L==0&&M&&M(w,T,E),y.set(N.subarray(w,w+v*E)),C(w-C(0)),L!=0)throw new Error("Malformed buffer data: "+L)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp",COLOR:"meshopt_decodeFilterColor"},u={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},h=[],d=0;function p(f){var x={object:new Worker(f),pending:0,requests:{}};return x.object.onmessage=function(y){var v=y.data;x.pending-=v.count,x.requests[v.id][v.action](v.value),delete x.requests[v.id]},x}function g(f){for(var x="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(s)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+m.name+";"+c.toString()+m.toString(),y=new Blob([x],{type:"text/javascript"}),v=URL.createObjectURL(y),E=h.length;E<f;++E)h[E]=p(v);for(var E=f;E<h.length;++E)h[E].object.postMessage({});h.length=f,URL.revokeObjectURL(v)}function b(f,x,y,v,E){for(var A=h[0],M=1;M<h.length;++M)h[M].pending<A.pending&&(A=h[M]);return new Promise(function(C,T){var w=new Uint8Array(y),P=++d;A.pending+=f,A.requests[P]={resolve:C,reject:T},A.object.postMessage({id:P,count:f,size:x,source:w,mode:v,filter:E},[w.buffer])})}function m(f){var x=f.data;self.ready.then(function(y){if(!x.id)return self.close();try{var v=new Uint8Array(x.count*x.size);c(y,y.exports[x.mode],v,x.count,x.size,x.source,y.exports[x.filter]),self.postMessage({id:x.id,count:x.count,action:"resolve",value:v},[v.buffer])}catch(E){self.postMessage({id:x.id,count:x.count,action:"reject",value:E})}})}return{ready:a,supported:!0,useWorkers:function(f){g(f)},decodeVertexBuffer:function(f,x,y,v,E){c(r,r.exports.meshopt_decodeVertexBuffer,f,x,y,v,r.exports[l[E]])},decodeIndexBuffer:function(f,x,y,v){c(r,r.exports.meshopt_decodeIndexBuffer,f,x,y,v)},decodeIndexSequence:function(f,x,y,v){c(r,r.exports.meshopt_decodeIndexSequence,f,x,y,v)},decodeGltfBuffer:function(f,x,y,v,E,A){c(r,r.exports[u[E]],f,x,y,v,r.exports[l[A]])},decodeGltfBufferAsync:function(f,x,y,v,E){return h.length>0?b(f,x,y,u[v],l[E]):a.then(function(){var A=new Uint8Array(f*x);return c(r,r.exports[u[v]],A,f,x,y,r.exports[l[E]]),A})}}})();function yb(i,e,t,n=!0){let s=i.byteLength/24,r=n?6:5,a=n?4:3,o=t?n?12:11:8,c=new Int16Array(s*r),l=new Int8Array(s*a),u=new Uint8Array(s*o),h=new Uint8Array(i),d=new Int16Array(i);for(let f=0;f<s;f++){let x=f*12,y=f*24,v=f*r,E=f*a,A=f*o;if(c[v]=d[x],c[v+1]=d[x+1],c[v+2]=d[x+2],c[v+3]=d[x+10],c[v+4]=d[x+11],l[E]=h[y+6],l[E+1]=h[y+7],l[E+2]=h[y+8],t)for(let M=0;M<3;M++)u[A+8+M]=h[y+9+M];for(let M=0;M<8;M++)u[A+M]=h[y+12+M]}let p=new nn,g=new Si(c,r),b=new Si(u,o);function m(f,x,y,v,E=!1){p.setAttribute(f,new tr(x,y,v,E))}return m("position",g,3,0),m("normal",new Si(l,a),3,0,!0),t&&m("links",b,3,8),m("paint",b,4,0,!0),m("surface",b,4,4,!0),m("uv",g,2,3),p.setIndex(new At(s<=65535?Uint16Array.from(e):e,1)),p}async function _b(i,e=yb){let t=new DataView(i).getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(new Uint8Array(i,4,t))),{size:s,vertexCount:r,indexCount:a,pitch:o}=n,c=new ArrayBuffer(r*24),l=new Uint32Array(a);await Ls.ready,Ls.decodeVertexBuffer(new Uint8Array(c),r,24,new Uint8Array(i,4+t,s)),Ls.decodeIndexBuffer(new Uint8Array(l.buffer),a,4,new Uint8Array(i,4+t+s));let u=e(c,l,n.joints.length>0),h=n.rests.map(()=>new Xe),d=Object.fromEntries(n.joints.map((p,g)=>[p,g]));return{geometry:u,bones:d,skin:h,spec:n,scale:1/(o*1e3)}}async function Nu(i,e){let t=new DataView(i).getUint32(0,!0);if(!t||t%3||t>e.index.count)throw Error("Invalid shadow size");let n=new Uint32Array(t);if(await Ls.ready,Ls.decodeIndexBuffer(new Uint8Array(n.buffer),t,4,new Uint8Array(i,4)),n.some(r=>r>=e.attributes.position.count))throw Error("Invalid shadow index");let s=new nn;for(let[r,a]of Object.entries(e.attributes))s.setAttribute(r,a);return s.setIndex(new At(n,1)),s}var Mb=new Set(["granite-pass","pavilion","terrace","crag","timber"]);async function wn(i,e){let t=i.small&&Mb.has(e)?i.small:i,n=await fetch(new URL(e+".bin",t));if(!n.ok)throw new Error("Could not fetch "+e);let s=await _b(await n.arrayBuffer(),i.pack);return i?.loaded?.(e),s}async function Ro(i,e,t=!0){let n=await new ar().loadAsync(new URL(e+".webp",i).href);return i?.loaded?.(e),n.flipY=!1,t?(n.wrapS=n.wrapT=os,n.anisotropy=4):(n.generateMipmaps=!1,n.minFilter=Ct),n}function Co(i){if(!Number.isSafeInteger(i)||i<0)throw new RangeError("Expected a nonnegative tick count");return i}var Po=class{constructor(e=0){if(!Number.isSafeInteger(e))throw new RangeError("Expected an integer tick");this.wall=this.action=e,this.remaining=0}hold(e){this.remaining=Math.max(this.remaining,Co(e))}advance(){return this.wall++,this.remaining>0?(this.remaining--,!1):(this.action++,!0)}},Io=class{constructor(e,t="bounded",n=0){if(!["wall","action","discard","bounded"].includes(t))throw new RangeError("Unknown policy");this.limit=Co(e),this.policy=t,this.ceiling=Co(this.limit+Co(n)),this.clear()}clear(){this.pending=null}put({wall:e,action:t,remaining:n},s){return this.policy==="discard"&&n>0?!1:(this.pending={wall:e,action:t,value:s},!0)}take(e,t){let n=this.pending;if(!n)return null;let s=e.wall-n.wall,r=e.action-n.action;if(s<0||r<0||s<r)throw new RangeError("Clear the queue on clock reset");return(this.policy==="wall"?s:r)>this.limit||this.policy==="bounded"&&s>this.ceiling?(this.clear(),null):!t||e.remaining>0?null:(this.clear(),n)}};var Fs=[0,0,0],ot=(i,e)=>i[0]*e[0]+i[1]*e[1]+i[2]*e[2],Do=i=>ot(i,i),Yt=i=>Math.hypot(...i),on=(i,e)=>[i[0]-e[0],i[1]-e[1],i[2]-e[2]],Ht=(i,e,t=1)=>[i[0]+e[0]*t,i[1]+e[1]*t,i[2]+e[2]*t],Fo=(i,e)=>[i[1]*e[2]-i[2]*e[1],i[2]*e[0]-i[0]*e[2],i[0]*e[1]-i[1]*e[0]],Lo=i=>Math.min(1,Math.max(0,i));function Nt(i){if(i?.length!==3||![i[0],i[1],i[2]].every(Number.isFinite))throw RangeError("Expected a finite 3D vector");return[i[0],i[1],i[2]]}function wb(i,e,t){let n=on(e,i),s=Do(n),r=Do(t),a;function o(c,l){let u=Ht(i,n,c),h=Ht(u,t,-l),d=Do(h);(!a||d<a.distance2)&&(a={u:c,v:l,point:u,axis:h,distance2:d})}if(o(0,r?Lo(ot(i,t)/r):0),o(1,r?Lo(ot(e,t)/r):0),s){o(Lo(-ot(i,n)/s),0),o(Lo(ot(on(t,i),n)/s),1);let c=Fo(n,t),l=Do(c);if(l){let u=ot(Fo(t,i),c)/l,h=ot(Fo(n,i),c)/l;u>0&&u<1&&h>0&&h<1&&o(u,h)}}return a}function _r(i,e){let t=Ht(Fs,e,ot(e,i)),n=on(i,t),s=Fo(e,i);return{radius:Yt(n),rotate:(r,a)=>Ht(Ht(t,n,r),s,a)}}function xl(i){if(!Number.isFinite(i)||i<0||i>1)throw RangeError("Phase must lie in [0,1]")}function vl(i){let e=Nt(i),t=Yt(e);if(!(t>0)||!Number.isFinite(1/t)||!Number.isFinite(t))throw RangeError("Zero or invalid turn axis");return e.map(n=>n/t)}function Sb({hub:i,axis:e,turn:t},n,s){let r=Nt(i),a=vl(e);if(!Number.isFinite(t)||Math.abs(t)>2*Math.PI)throw RangeError("Invalid target turn");let o=on(n,r),c=_r(o,a),l=_r(on(s,r),a);return{turn:t,scale:Yt(r),accel:Math.max(c.radius,l.radius)*t*t,at(u){let h=Math.cos(u*t),d=Math.sin(u*t),p=c.rotate(h,d);return{shift:on(p,o),edge:on(l.rotate(h,d),p)}}}}function ku({hub:i,move:e=Fs,turn:t,axis:n,blade:s,target:r}){let a=Nt(i),o=Nt(r.a),c=on(Nt(r.b),o),l=Nt(r.move===void 0?Fs:r.move),u=on(a,o),h=on(Nt(e),l),d=vl(n),p=r.spin===void 0?null:Sb(r.spin,o,r.b),g=_r(Nt(s.a),d),b=_r(Nt(s.b),d),m=Math.max(g.radius,b.radius),f=s.radius,x=r.radius,y=f+x,v=Math.max(1,Yt(a),Yt(o),Yt(c),p?p.scale:0,Yt(l),Yt(h),Yt(s.a),Yt(s.b),y);if(![t,f,x,v].every(Number.isFinite)||f<0||x<0||Math.abs(t)>2*Math.PI||v>1e12)throw RangeError("Use local coordinates, finite nonnegative radii and at most one turn per span");let E=128*Number.EPSILON*v*(1+Math.abs(t)+(p?Math.abs(p.turn):0)),A=m*t*t+(p?p.accel:0);function M(L){let U=p&&L!==0&&p.turn!==0?p.at(L):null,V=U?U.shift:Fs,G=U?U.edge:c,K=Ht(u,h,L),z=U?on(K,V):K,Q=Math.cos(L*t),ee=Math.sin(L*t),ae=Ht(z,g.rotate(Q,ee)),xe=Ht(z,b.rotate(Q,ee)),Fe=wb(ae,xe,G),Ge=Math.sqrt(Fe.distance2),Oe=Ge>E?Fe.axis.map(X=>X/Ge):null;return{a:ae,b:xe,t:L,pair:Fe,n:Oe,edge:G,shift:V,gap:Ge-y}}function C(L){let U=Ht(Ht(o,l,L.t),L.shift),V=Ht(U,L.pair.point),G=Ht(U,L.edge,L.pair.v),K=L.n;return{phase:L.t,gap:L.gap,bladeFraction:L.pair.u,targetFraction:L.pair.v,normal:K,bladePoint:K?Ht(V,K,-f):null,targetPoint:K?Ht(G,K,x):null}}function T(L){return xl(L),C(M(L))}function w(L,U,V){if(!V)return!1;let G=U.t-L.t,K=E+A*G*G/8,z=Math.min(ot(V,L.a),ot(V,L.b))-Math.max(0,ot(V,L.edge)),Q=Math.min(ot(V,U.a),ot(V,U.b))-Math.max(0,ot(V,U.edge));return Math.min(z,Q)>y+K}function P(L,U){if(!L.n||!U.n)return!1;let V=y+E+A*(U.t-L.t)**2/8,G=ot(L.n,L.edge),K=ot(U.n,U.edge);if(Math.min(ot(L.n,L.a),ot(L.n,L.b))<=V+Math.max(0,G)||Math.min(ot(U.n,U.a),ot(U.n,U.b))<=V+Math.max(0,K))return!1;let z=Math.min(ot(L.n,U.a)+ot(U.n,L.a),ot(L.n,U.b)+ot(U.n,L.b)),Q=p?ot(L.n,U.edge)+ot(U.n,L.edge):G+K;return z>2*V+Math.max(0,Q)}function N({start:L=0,end:U=1,tolerance:V=1e-5,budget:G=96,follow:K=!0}={}){if(xl(L),xl(U),!(U>=L)||!(V>0)||!Number.isFinite(V)||!Number.isSafeInteger(G)||G<2)throw RangeError("Invalid tracing limits");let z=0,Q=q=>(z++,M(q)),ee=1/0,ae=null,xe=(q,oe)=>(ee=Math.min(ee,q.t),ae||=oe,null),Fe=Q(L),Ge=L===U?Fe:Q(U);function Oe(q,oe){if(q.gap<=0)return{lo:q.t,pose:q};if(oe.gap>0&&(w(q,oe,q.n)||w(q,oe,oe.n)||K&&P(q,oe)))return null;if(oe.gap<=0&&oe.t-q.t<=V)return{lo:q.t,pose:oe};let Ae=q.t+(oe.t-q.t)/2;if(z>=G||!(Ae>q.t&&Ae<oe.t))return xe(q,z>=G?"budget":"precision"),oe.gap<=0?{lo:q.t,pose:oe}:null;let ve=Q(Ae);return ve.gap>0&&oe.gap>0&&w(q,oe,ve.n)?null:Oe(q,ve)||Oe(ve,oe)}let X=Oe(Fe,Ge);if(X){let q=Math.min(ee,X.lo),oe=X.pose.t;return{state:"hit",window:[q,oe],precise:oe-q<=V,contact:C(X.pose),samples:z,limit:ae}}return Number.isFinite(ee)?{state:"uncertain",window:[ee,U],contact:null,precise:!1,samples:z,limit:ae}:{state:"clear",window:null,contact:null,precise:!0,samples:z,limit:null}}return{at:T,trace:N}}function yl({hub:i,move:e=Fs,turn:t,axis:n,blade:s}){let r=Nt(i),a=Nt(e),o=Ht(r,a),c=vl(n),l=Nt(s.a),u=Nt(s.b),h=s.radius,d=Math.max(1,Yt(r),Yt(a),Yt(l),Yt(u),h);if(!Number.isFinite(t)||Math.abs(t)>2*Math.PI||!Number.isFinite(h)||h<0||!Number.isFinite(d)||d>1e12)throw new RangeError("Expected one turn or less and local coordinates");let p=[1/0,1/0,1/0],g=[-1/0,-1/0,-1/0],b=Math.cos(t),m=Math.sin(t);for(let f of[l,u]){let x=_r(f,c),y=x.rotate(b,m),v=h+x.radius*t*t/8+d*128*Number.EPSILON;for(let E=0;E<3;E++){let A=r[E]+f[E],M=o[E]+y[E];p[E]=Math.min(p[E],Math.min(A,M)-v),g[E]=Math.max(g[E],Math.max(A,M)+v)}}return{min:p,max:g}}function Ou({a:i,b:e,radius:t,move:n,spin:s}){let r=s===void 0?{hub:Fs,turn:0,axis:[1,0,0]}:s,a=Nt(r.hub);return yl({...r,move:n,blade:{a:on(Nt(i),a),b:on(Nt(e),a),radius:t}})}function zu(i,e){for(let t=0;t<3;t++)if(i.max[t]<e.min[t]||e.max[t]<i.min[t])return!1;return!0}function Mr(i,e){let t=e.q.clone().multiply(i.q.clone().invert()).normalize(),n=Math.hypot(t.x,t.y,t.z),s=t.w<0?-1:1;return{hub:i.p.toArray(),move:e.p.clone().sub(i.p).toArray(),turn:2*Math.atan2(n,Math.abs(t.w)),axis:n>1e-14?[s*t.x/n,s*t.y/n,s*t.z/n]:[0,1,0],q:i.q}}function Vu(i,e){let{a:t,b:n,radius:s}=e;return{a:t.clone().applyQuaternion(i.q).toArray(),b:n.clone().applyQuaternion(i.q).toArray(),radius:s}}function _l(i,e){let t=Vu(i,e);return{a:t.a.map((n,s)=>n+i.hub[s]),b:t.b.map((n,s)=>n+i.hub[s]),move:i.move,radius:t.radius,spin:{axis:i.axis,hub:i.hub,turn:i.turn}}}function Bu(i){return new D(0,-.008*i+.051*i*i,.122+.804*i)}var Us=[0,.34,.69].map((i,e)=>({a:Bu(i),b:Bu([.34,.69,1][e]),radius:[.0216,.0203,.0178][e]})),Bi={a:new D(0,.608,0),b:new D(0,1.418,0),radius:.232};function Gu(i,e,t,n,s=!1,r=0,a=1){let o=Mr(i,e),c=s?Us.map(l=>_l(Mr(t,n),l)):[{a:t.p.clone().add(Bi.a).toArray(),b:t.p.clone().add(Bi.b).toArray(),move:n.p.clone().sub(t.p).toArray(),radius:Bi.radius}];return Ml(o,c,Us,r,a)}function Ml(i,e,t,n=0,s=1,r=!1){let a=r?e.map(Ou):null,o=null,c=1/0,l=0;for(let u=0;u<t.length;u++){let h=Vu(i,t[u]),d=r?yl({...i,blade:h}):null;for(let p=0;p<e.length;p++){if(d&&!zu(d,a[p]))continue;let g=ku({...i,blade:h,target:e[p]}).trace({start:n,end:o?.phase??s,tolerance:2e-5,budget:128});l+=g.samples,g.state!=="clear"&&(g.precise||(c=Math.min(c,g.window[0])),g.state==="hit"&&(!o||g.contact.phase<o.phase)&&(o={...g.contact,from:g.window[0],part:u,other:p}))}}return{first:o,samples:l,unresolved:c<(o?.phase??1/0)}}var wl=(i,e,t)=>new D(i,e,t).multiplyScalar(.001),Mt=(i,e,t)=>({a:wl(...i),b:wl(...e),radius:t*.001}),wr={hips:[Mt([-67,-14,0],[67,-14,0],142)],chest:[Mt([-52,27,-4],[52,27,-4],131),Mt([-91,188,-4],[91,188,-4],137),Mt([-98,241,-3],[98,241,-3],118)],head:[Mt([0,6,2],[0,117,-9],134)],armourR:[Mt([-9,-12,1],[-46,-142,0],106)],armourL:[Mt([9,-12,1],[46,-142,0],106)]};function Hu(i,e,t=!1,n=!1){let s=(a,o,c)=>[a*i,o,c],r=[Mt(s(7,-21,-12),s(7,-31,12),110),t?Mt(s(30,-61,-36),s(30,-61,36),90):Mt(s(24,-76,-35),s(24,-76,35),91),Mt(s(73,-114,-64),s(73,-114,64),52)];if(e||r.push(Mt(s(105,-159,-57),s(105,-159,57),t?30:33),Mt(s(124,-204,-23),s(124,-204,23),21)),n==="inset")for(let a of[-1,1])r.push(Mt(s(15,-112,109*a),s(79,-168,86*a),6));else if(n)for(let a of[-1,1])r.push(Mt(s(6,-110,117*a),s(93,-186,80*a),6));return r}var Sr=Object.fromEntries(["short","rim","lift","lip","inset"].map(i=>[i,{...wr,armourR:Hu(-1,i==="short",["lift","lip","inset"].includes(i),i==="lip"||i==="inset"?i:!1),armourL:Hu(1,i==="short",["lift","lip","inset"].includes(i),i==="lip"||i==="inset"?i:!1)}]));Sr.badge={...Sr.rim,hips:[...wr.hips,Mt([-16,43,141],[16,43,141],38)],chest:[...wr.chest,Mt([-41,176,124],[41,176,124],55)],head:[...wr.head,Mt([-48,111,135],[48,111,135],39)]};var Tb=[...Us.slice(0,2),{a:Us[2].a,b:wl(0,35,852),radius:.0163},Mt([0,35,852],[0,43,892],13.5),Mt([0,43,892],[0,56,922],6.6)];function Eb(i,e,t){if(t==="end"||t==="trim")return[{a:[i.x,Bi.a.y,i.z],b:[i.x,Bi.b.y,i.z],move:[e.x-i.x,0,e.z-i.z],radius:t==="trim"?.176:Bi.radius}];let n=t!=="coat",s=dl(i,n),r=dl(e,n),a=Object.hasOwn(Sr,t)?Sr[t]:wr,o=[];for(let c of Object.keys(s)){let l=Mr(s[c],r[c]);for(let u of a[c])o.push(_l(l,u))}return o}function Wu(i,e,t,n,s=0,r="bevel",a=!1){let o=Eb(t,n,r);return Ml(Mr(i,e),o,r==="bevel"||Object.hasOwn(Sr,r)?Tb:Us,s,1,a)}var ui=120,Sl=4.85;var Fn=(i,e,t)=>i+(e-i)*t,Tl=(i,e,t)=>i+an(e-i)*t,Ab=(i,e,t)=>i.map((n,s)=>Fn(n,e[s],t)),qu=i=>new D(i.x,0,i.z),Rb=["cross","high","cross","cross","high","high","cross","high"];function Xu(i,e,t,n){let s={x:0,z:i?-1.32:1.32,yaw:i?0:Math.PI,npc:i,grasp:t,bend:n,action:"",age:0,blend:0,from:Yn.ready,vx:0,vz:0,hp:3,wait:i?96:0,serial:0,step:0,boost:0,hit:!1,move:[0,0],open:!1,attack:null};return s.walk=new e(s),s.frame=Ku(s,0),s}function Ku(i,e){let t=pl(i,i.age),n=i.walk.pose(i,t,e),s=i.walk.swings?.map(Boolean)??[0,1].map(r=>i.walk.step?.i===r);return{...n,bend:i.bend,twist:i.grasp?Eu(n.pose,i.frame?br(i.frame):null,i.action?r=>pl(i,i.age+r):null,Cs,Rs):void 0,moving:s,move:i.action==="slip"?i.move:void 0,action:i.action,age:i.age,x:i.x,z:i.z,yaw:i.yaw,weapon:So(i,n.pose)}}function ju(i,e,t){if(t>=1)return e;if(t<=0)return i;let n=Fn(i.x,e.x,t),s=Fn(i.z,e.z,t),r=Tl(i.yaw,e.yaw,t),a=i.feet.map((o,c)=>{let l=e.feet[c];if(!e.lockFloor)return Ab(o,l,t);let u=Gt(i,i.yaw,o[0],o[2]),h=Gt(e,e.yaw,l[0],l[2]);return vr({x:n,z:s,yaw:r},{x:Fn(u.x,h.x,t),y:Fn(o[1],l[1],t),z:Fn(u.z,h.z,t),yaw:Tl(o[3]+i.yaw,l[3]+e.yaw,t),roll:Fn(o[4],l[4],t)})});return{action:e.action,move:e.move,moving:i.moving.map((o,c)=>o||e.moving[c]),age:e.age,x:n,z:s,yaw:r,lockFloor:e.lockFloor,bend:e.bend,twist:i.twist===void 0?void 0:Tl(i.twist,e.twist,t),flex:Fn(i.flex,e.flex,t),pose:Ni(i.pose,e.pose,t),feet:a,weapon:{p:i.weapon.p.clone().lerp(e.weapon.p,t),q:i.weapon.q.clone().slerp(e.weapon.q,t)}}}function Ln(i,e,t=7){i.action=e,i.returning=null,i.age=0,i.serial++,i.from=i.frame.pose,i.blend=t,i.hit=!1,i.boost=0,i.open=e==="open"}function Uo(i){let e=Math.hypot(i.x,i.z);e>Sl&&(i.x*=Sl/e,i.z*=Sl/e)}function Ju(i,e){for(let t=0;t<5;t++){Uo(i),Uo(e);let n=ut(i,e);if(n>=1.183)break;let s=(1.185-n)*.5/(n||1),r=(i.x-e.x)*s,a=(i.z-e.z||(n?0:1))*s;i.x+=r,i.z+=a,e.x-=r,e.z-=a}Uo(i),Uo(e)}function No(i,e,t){let n=an(Ps(i,e)-i.yaw);i.yaw+=_t(n,-t,t)}function El(i){let e=Gt(i,i.yaw,...Ds(i,i.age-1,i.age));i.x=e.x,i.z=e.z}function ko(i,e,t,n){let s=Gt({x:0,z:0},i.yaw,e,t);i.vx=Fn(i.vx,s.x*n/ui,.26),i.vz=Fn(i.vz,s.z*n/ui,.26),i.x+=i.vx,i.z+=i.vz}function Er(i){if(i.hit)return!1;if(i.action==="open")return!0;let e=xt[i.action];return!!(e?.recover&&i.age>=e.recover)}function Cb(i,e=9){return i.action?i.action==="answer"?i.age>=e:i.action==="slip"?i.age>=28:!1:!0}function Pb(i){return i.action==="ward"&&i.age>=xt.ward.start&&i.age<=xt.ward.end}function Yu(i){let e=xt[i.action];return i.action!=="ward"&&!i.hit&&e?.start!==void 0&&i.age>=e.start&&i.age<=e.end}function Ib(i){return i==="cross"||i==="high"}function Oo(i){i.age++;let e=xt[i.action];e&&i.age>=e.finish&&(i.wait=i.npc?51:0,Ln(i,""))}var Tr=class{constructor({practice:e=!1,pattern:t=Rb,policy:n="bounded",hold:s=6,park:r=!1,recovery:a=9,landing:o="resume",target:c="end",resist:l=!1,Legs:u=Eo,grasp:h=!1,bend:d=!1}={}){this.practice=e,this.park=r,this.player=Xu(!1,u,h,d),this.enemy=Xu(!0,u,h,d),this.clock=new Po,this.reply=new Io(10,n,4),this.hold=s,this.recovery=a,this.landing=o,this.target=c,this.resist=l,this.pendingFeet=[],this.events=[],this.ordinal=0,this.resultAge=0,this.pattern=t,this.number=0,this.status="fight",this.previous=this.frames(),this.touch=null,this.checks=0,this.unsure=0,this.inputs=[],this.touches=0,this.errors=0,this.replies=0}frames(){return[this.player.frame,this.enemy.frame]}event(e,t={}){let n={key:e,id:this.ordinal++,wall:this.clock.wall,tick:this.clock.action,...t};return this.events.push(n),this.events.length>96&&this.events.shift(),n}interrupt(){this.reply.clear(),this.player.vx=this.player.vz=0}command(e,t,{value:n,wall:s,action:r}){let{cmd:a,side:o,forward:c}=n,l=a;if(a==="slash"&&e.action==="answer"&&e.age<22&&(l="counter"),Ln(e,l,l==="ward"?4:l==="counter"?5:8),l==="slip"){let u=Math.hypot(o,c);e.move=u>.23?[-o/u,c/u]:[1,0]}(l==="slash"||l==="counter")&&(e.boost=_t(ut(e,t)-1.44,0,l==="slash"?.73:.47)),this.event("command",{cmd:l,wait:this.clock.wall-s,actionAge:this.clock.action-r})}hero(e,t,n,s){let r=this.reply.take(this.clock,Cb(e,this.recovery));r&&this.command(e,t,r);let a=e.action,o=xt[a]?.lock;if(a!=="slip"&&(!o||e.age<=o||e.age>xt[a].end+10)&&No(e,t,a==="slash"||a==="counter"?.143:.109),!a){let c=Math.max(1,Math.hypot(n,s));ko(e,-n/c,s/c,2.67);return}ko(e,0,0,0),El(e)}challenger(e,t){if(!this.park){if(!e.action){No(e,t,.069);let n=ut(e,t);if(e.wait>0&&e.wait--,e.wait<=0&&n<=2.03){let s=this.pattern[this.number%this.pattern.length];this.number++,Ln(e,s),e.attack=this.number,this.event("windup",{kind:s,number:this.number})}else{ko(e,0,_t((n-1.941)*2.87,-.67,1),1.92);return}}if(ko(e,0,0,0),Ib(e.action)){let n=xt[e.action];e.age<=n.lock&&No(e,t,.084),e.age===n.lock&&(e.boost=_t(ut(e,t)-1.485,0,.875)),e.age===n.signal&&this.event("commit",{kind:e.action,number:e.attack}),e.age>n.lock&&El(e),!e.hit&&e.age===n.recover&&this.event("miss",{kind:e.action,number:e.attack}),e.age>n.recover+24&&No(e,t,.041)}else El(e)}}contact(e,t,n,s,r,a,o){let c=xt[e.action],l=r?[n[1].weapon,s[1].weapon]:[{p:qu(n[1])},{p:qu(s[1])}],u=e.age===c.start||r&&t.age===xt.ward.start?1:0,h=!r&&this.target!=="end"?Wu(n[0].weapon,s[0].weapon,n[1],s[1],u,this.target,!0):Gu(n[0].weapon,s[0].weapon,...l,r,u);return this.checks+=h.samples,h.unresolved&&this.unsure++,h.first?{attacker:a,priority:o,guard:r,...h.first}:null}resolve(e,t,n){let s=this.player,r=this.enemy,a=this.clock,o=t.map((g,b)=>ju(g,n[b],e.phase));if(this.landing==="anchor"&&e.phase<1)for(let{npc:g,side:b}of this.pendingFeet){let m=Number(g),f=o[m],x=f.feet.slice();x[b]=vr(f,(g?r:s).walk.feet[b]);let y=f.moving.slice();y[b]=!1,o[m]={...f,feet:x,moving:y}}let c=e.bladePoint||e.targetPoint||o[e.attacker].weapon.p.toArray(),l={attacker:e.attacker,at:c,phase:e.phase,part:e.part,kind:r.action,move:s.action,number:r.attack};s.frame=o[0],r.frame=o[1],this.previous=o;let u=e.attacker===1,h=u?r:s,d=h.action,p=h.age;e.guard?(this.replies++,this.touch=this.event("parry",l),a.hold(this.hold),Ln(s,"answer",6),Ln(r,"open",11)):u?(this.errors++,this.touch=this.event("hit",l),a.hold(5),s.hp--,this.reply.clear(),Ln(s,"hurt",9),r.hit=!0,s.hp||(this.practice?s.hp=3:this.finish("lost",s,r))):Er(r)?(this.touches++,r.hp--,this.touch=this.event("score",l),a.hold(7),this.reply.clear(),Ln(r,"hurt",10),s.hit=!0,r.hp||(this.practice?r.hp=3:this.finish("won",r,s))):(this.touch=this.event("blocked",l),s.hit=!0,Ln(s,"recoil",8),a.hold(3)),this.resist&&(this.touch.key==="hit"||this.touch.key==="score")&&Pu(h,d,p,e.normal,this.resist==="firm")}finish(e,t,n){this.reply.clear(),this.status=e,this.resultAge=0,Ln(t,"bow",41),Ln(n,"salute",47),this.event(e)}step({side:e=0,forward:t=0,edges:n=[]}={}){let s=this.player,r=this.enemy,a=this.clock,o=a.advance();if(this.status==="fight")for(let b of n){if(!["slash","ward","slip"].includes(b))continue;let m=this.reply.put(a,{cmd:b,side:e,forward:t});this.inputs.push({wall:a.wall,tick:a.action,cmd:b,kept:m}),this.inputs.length>128&&this.inputs.shift()}if(this.previous=this.frames(),!o)return;let c=this.pendingFeet.length?this.pendingFeet:null;if(c){for(let b of c)this.event("foot",b);this.pendingFeet=[]}let l=this.status==="fight";l?(Oo(s),Oo(r),this.hero(s,r,e,t),this.challenger(r,s),Ju(s,r)):(this.resultAge++,s.age++,r.age++);for(let b of[s,r]){if(b.walk.advance(b),l){let m=b.walk.plants??(b.walk.footfall>=0?[{i:b.walk.footfall,end:b.walk.feet[b.walk.footfall]}]:[]);for(let{i:f,end:x,from:y,age:v,lift:E}of m){let{x:A,z:M,yaw:C}=x,T=y?[(A-y.x)*ui/v,(M-y.z)*ui/v]:[0,0];this.pendingFeet.push({npc:b.npc,side:f,at:[A+.036*Math.sin(C),0,M+.036*Math.cos(C)],yaw:C,velocity:T,lift:E??.04})}}b.frame=Ku(b,a.action)}if(c&&this.landing==="resume")for(let{npc:b,side:m,at:f,yaw:x}of c){let y=(b?r:s).frame;y.moving[m]&&(y.feet[m]=vr(y,{x:f[0]-.036*Math.sin(x),z:f[2]-.036*Math.cos(x),y:Ao,yaw:x,roll:0}),y.moving[m]=!1)}if(!l)return;let u=this.frames(),[h,d]=this.previous,p=[];if(Yu(r)){let b=[d,h],m=[r.frame,s.frame];r.action==="cross"&&Pb(s)&&p.push(this.contact(r,s,b,m,!0,1,0)),p.push(this.contact(r,s,b,m,!1,1,1))}if(Yu(s)){let b=this.contact(s,r,this.previous,u,!1,0,2);b?p.push(b):s.age===xt[s.action].end&&this.event("short",{kind:s.action})}let g=p.filter(Boolean).sort((b,m)=>b.phase-m.phase||b.priority-m.priority)[0];if(g&&this.resolve(g,this.previous,u),this.landing!=="late"&&this.landing!=="resume"||!g||g.phase>=1){for(let b of this.pendingFeet)this.event("foot",b);this.pendingFeet.length=0}}image(e=1){return this.frames().map((t,n)=>ju(this.previous[n],t,e))}};function Zu(i,{side:e=0,forward:t=0}){let n={...i.player},s={...i.enemy};if(n.action||s.action!=="high"||s.age>=122||s.hit||i.clock.remaining||i.reply.pending)return-1;let r=Object.create(Tr.prototype);r.event=()=>{},r.reply={take:()=>null},r.clock={wall:0,action:0};let a=1/0;for(let o=0;s.age<129;o++){if(Oo(n),Oo(s),o||r.command(n,s,{value:{cmd:"slip",side:e,forward:t},wall:0,action:0}),r.hero(n,s,e,t),r.challenger(s,n),Ju(n,s),s.age<123)continue;let c=n.x-s.x,l=n.z-s.z,u=Math.cos(s.yaw),h=Math.sin(s.yaw),d=c*u-l*h,p=c*h+l*u;a=Math.min(a,Math.max(Math.abs(d+.04),p-1.67))}return a}var $u=`attribute vec3 links;
attribute vec4 paint;
attribute vec4 surface;
uniform mat4 bones[48];
uniform float unitSize;
uniform vec3 dye;
uniform vec3 facing;
uniform vec3 braid;
uniform vec3 thread;
varying vec3 world;
varying vec3 norm;
varying vec2 chart;
varying vec3 base;
varying vec4 shade;
varying float kind;
uniform vec4 steelAxis;
varying vec3 steel;

void main(){
  vec3 p=position*unitSize;
  mat4 first=bones[int(links.x)];
  mat4 second=bones[int(links.y)];
  float w=links.z/255.;
  mat4 skin=first*(1.-w)+second*w;
  vec4 pos=modelMatrix*skin*vec4(p,1.);
  world=pos.xyz;
  norm=normalize(mat3(modelMatrix)*mat3(skin)*normal);
  chart=uv*.00025;
  base=paint.xyz;
  // y and z are relative to the weapon grip in bind space.
  steel=vec3(links.x==steelAxis.w ? 1. : 0.,p.yz-steelAxis.yz);
  kind=floor(paint.w*255.+.5);
  shade=surface;
  if(kind==1.||kind==4.)base*=dye;
  else if(kind==2.)base*=facing;
  else if(kind==3.)base*=braid;
  else if(kind==5.)base*=thread;
  gl_Position=projectionMatrix*viewMatrix*pos;
}
`;var Qu=`uniform sampler2D silk;
uniform sampler2D iron;
uniform sampler2D leather;
uniform float power;
uniform vec3 pulse;
uniform vec3 heat;
uniform vec3 ember;
uniform float detail;
uniform float wet;
uniform float filtering;
uniform float finish;
uniform float markBlade;
varying vec3 steel;
uniform float coarse;
varying vec3 world;
varying vec3 norm;
varying vec2 chart;
varying vec3 base;
varying vec4 shade;
varying float kind;
#include <court_light>
#include <court_shadows>

// A quiet woven pattern on the coat. Fade it by the projected repeat size.
float repeatSilk(vec2 p){
  p*=19.;
  vec2 q=fract(p+.5)-.5;
  vec2 a=abs(q);
  float f=max(max(fwidth(p.x),fwidth(p.y)),.009);
  float outer=abs(length(a)-.414);
  float kite=abs(max(a.x,a.y)+min(a.x,a.y)*.34-.293);
  float leaf=abs(length(vec2(max(a.x,a.y)-.124,min(a.x,a.y)*1.32))-.115);
  float line=min(min(outer,kite),leaf);
  return (1.-smoothstep(.27,.84,f))*(1.-smoothstep(.008,.018+f,line));
}

void main(){
  vec3 N=normalize(norm);
  if(!gl_FrontFacing)N=-N;
  vec3 V=normalize(cameraPosition-world);
  vec3 c=linearizesRGB(base);
  float k=floor(kind+.5);
  bool cloth=(k>=.9&&k<4.) || k==5. || k==9.;
  bool wood=k==6.;
  bool edge=k==7.;
  float metal=shade.z,ao=shade.y,rough=shade.x;
  vec2 uv=chart*(cloth?4.3:wood?3.6:edge?2.:3.1);
  vec3 values=cloth?texture2D(silk,uv).xyz:wood?texture2D(leather,uv).xyz:texture2D(iron,uv).xyz;
  float pattern=repeatSilk(chart);
  float variance=(values.b-.46)*detail;
  vec2 slope=(values.xy-.5)*detail;
  float weave=sin(uv.x*1357.)*cos(uv.y*1235.)*sat(1.4-length(fwidth(uv))*316.);
  if(cloth){
    c*=1.+variance*.53+weave*.126;
    slope+=.059*weave;
    if(k==1.){
      c*=.885+.27*pattern;
      rough-=.145*pattern;
    }
  }else{
    c*=1.+variance*.36;
    if (metal>.8&&!edge) c=mix(c,c*vec3(.32,.36,.34),sat(variance*1.9-.06));
  }
  vec3 normalFine=mappedNormal(N,world,uv,slope*(edge?.32:cloth?.92:.64));
  vec3 nx=dFdx(N),ny=dFdy(N);
  float spread=dot(nx,nx)+dot(ny,ny);
  rough=clamp(rough+variance*(edge?.16:.42)-wet*(cloth?.04:.075),.13,.94);
  rough=sqrt(min(1.,rough*rough+min(mix(.22,.39,coarse),spread*mix(.34,.83,coarse))*filtering));
  float occ=mix(.094,1.,smoothstep(.055,.951,ao));
  if(k==5.){
     float across=chart.x*3417.+1.47*sin(chart.y*68.+chart.x*265.);
     float resolvable=1.-smoothstep(.5,4.5,fwidth(across));
     float hair=sin(across)*.8+.31*sin(1.93*across+4.7)+sin(.54*across)*.69;
     c*=.61+.26*hair*resolvable;
     rough=.51+.16*hair*resolvable;
     normalFine=mappedNormal(normalFine,world,chart,vec2(.12*hair*resolvable,0.));
  }
  if(metal>.70 && !edge){
    c*=.675+.302*occ;
    rough=clamp(rough+.039+variance*.245,.14,.92);
  }
  vec3 R=reflect(-V,normalFine);
  float nv=sat(dot(normalFine,V));
  float nl=dot(normalFine,sun);
  vec3 f0=mix(vec3(k==4.?.062:.038),c,metal);
  vec3 albedo=c*(1.-metal);
  float visible=shadow(world,N);
  vec3 sky=ambient*mix(vec3(.55,.43,.31),vec3(.84,1.04,1.32),.5+.5*normalFine.y);
  vec3 color=albedo*sky*occ;
  float fres=pow5(1.-nv);
  vec3 ff=f0+max(vec3(0.),1.-rough-f0)*fres;
  float specOcc=sat(pow(max(.001,nv+ao),exp2(-12.*rough-1.))-1.+ao);
  color+=probe(R,rough)*ff*(1.-rough*.54)*specOcc*occ;
  vec3 direct=lobe(normalFine,V,sun,R,f0,rough,.041);
  vec3 bounce=normalize(vec3(-.715,.402,.58));
  vec3 rim=normalize(vec3(-.756,.05,-.68));
  vec3 front=vec3(.63,.762,1.05)*1.47;
  color+=sunlight*visible*(albedo*sat(nl)/PI+direct)*mix(.7,1.,ao);
  color+=front*(albedo*sat(dot(normalFine,bounce))/PI+lobe(normalFine,V,bounce,R,f0,rough,.36))*occ;
  color+=vec3(.622,.76,1.)*occ*(albedo*sat(dot(normalFine,rim))*.23+lobe(normalFine,V,rim,R,f0,rough,.215));
  if(cloth){
    float grazing=pow(1.-nv,3.);
    vec3 sheen=sqrt(c)*(.11+.55*grazing);
    color+=sheen*(sky*.52+sunlight*sat(nl)*visible*.16)*occ;
  }
  if(k==4.)color+=probe(R,.205)*mix(.042,.24,fres)*occ;
  if(k==8.)color+=c*(1.3+.54*power);
  if(heat.r>0.){
     vec3 toward=ember-world;
     float d2=max(.00001,dot(toward,toward));
     vec3 l=toward*inversesqrt(d2);
     vec3 glimmer=lobe(normalFine,V,l,R,f0,max(rough,.193),.126);
     float f=sat(dot(l,normalFine));
     vec3 light=albedo*f/PI+min(vec3(1.76),glimmer)+c*metal*f*.168;
     color+=heat*light/(.387+5.37*d2);
  }
  color+=pulse*(.24+.76*fres);
  color+=sunlight*max(dot(R,sun)-.99,0.)*3.*specOcc*(.1+.9*metal);
  bool edgeMask=steel.x>.5&&steel.z>=.153;
  if(finish>0.) {
     float t=clamp((steel.z-.122)/.804,0.,1.);
     float mid=(-8.+51.*t)*t*.001;
     float y=(steel.y-mid)/(.0216-.00525*t);
     float aa=min(.56,max(.068,fwidth(y)*.74));
     float spine=smoothstep(.056-aa,.056+aa,y);
     vec3 edgeLight=color*.49+vec3(.951,1.038,1.126);
     vec3 edgeDark=color*.046+vec3(.016,.023,.032);
     if(edgeMask)color=mix(color,mix(edgeLight,edgeDark,spine),finish);
  }
  gl_FragColor=vec4(finishColor(color)+grain(gl_FragCoord.xy)/820.,edgeMask?1.-markBlade:1.);
  #include <colorspace_fragment>
}
`;var pn=`uniform vec3 sun;
uniform vec3 sunlight;
uniform vec3 ambient;
uniform float exposure;
uniform sampler2D light;
uniform float time;
uniform float grade;
uniform float sceneScale;
const float PI=3.14159265;
float sat(float v){return clamp(v,0.,1.);}
float pow5(float x){float a=x*x;return a*a*x;}
vec3 linearizesRGB(vec3 x){return x*(x*(x*.305306+.682171)+.012523);}
vec3 band(vec2 uv, float lod){
  float w=1024.*exp2(-lod);
  vec2 coord=vec2(4.,1028.-w+6.*lod)+vec2(w,.5*w)*uv;
  return (exp2(texture2D(light,coord/vec2(1032.,1064.)).rgb*8.)-1.)*.25;
}
vec3 probe(vec3 d,float r){
  vec2 uv=vec2(atan(d.x,-d.z)/(2.*PI)+.5,acos(clamp(d.y,-1.,1.))/PI);
  float k=min(5.999,r/.15),a=floor(k);
  return mix(band(uv,a),band(uv,a+1.),k-a);
}
vec3 mappedNormal(vec3 N,vec3 pos,vec2 coord,vec2 slope){
  vec3 a=cross(dFdy(pos),N),b=cross(N,dFdx(pos));
  vec2 x=dFdx(coord),y=dFdy(coord);
  vec3 u=a*x.x+b*y.x,v=a*x.y+b*y.y;
  float w=inversesqrt(max(1.e-18,max(dot(u,u),dot(v,v))));
  return normalize(N+w*(u*slope.x+v*slope.y));
}
vec3 lobe(vec3 n,vec3 v,vec3 l,vec3 r,vec3 f0,float rough,float radius){
  vec3 delta=r*max(0.,dot(l,r))-l;
  vec3 axis=normalize(l+delta*min(1.,radius/max(length(delta),1.e-6)));
  vec3 h=normalize(axis+v);
  float nh=sat(dot(n,h)),nv=max(dot(n,v),.01),nl=sat(dot(n,axis)),vh=sat(dot(v,h));
  float a=rough*rough,a2=a*a;
  float d=1.+nh*nh*(a2-1.);
  float norm=a/(a+.5*radius);
  float D=a2*norm*norm/max(PI*d*d,1.e-9);
  float vis=.5/max(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2),.00005);
  return mix(f0,vec3(1.),pow5(1.-vh))*D*vis*nl;
}
vec3 finishColor(vec3 c){
  if(sceneScale>0.)return min(vec3(16384.),max(c*sceneScale,vec3(0.)));
  c=max(c*exposure,vec3(0.));
  vec3 a=c*(2.38*c+0.024)/(c*(2.23*c+.64)+.167);
  a=mix(a,a*vec3(1.025,1.,.985)+vec3(.004,.006,.009)*(1.-a)*(1.-a),grade);
  return clamp(a,0.,1.);
}
float grain(vec2 a){
  return fract(52.982*fract(dot(a,vec2(.06711,.005837))))-.5;
}
`;var me=i=>({value:i}),Ub=i=>new je(i).convertLinearToSRGB(),Nb=[[1332074,10992060,15772743,14870236],[11873058,3815485,15458752,12920345]];function ed(){return{sun:me(new D(.558,.329,-.762).normalize()),sunlight:me(new D(6.7,4.72,2.4)),ambient:me(new D(.38,.425,.46)),exposure:me(1.18),grade:me(1),sceneScale:me(0),heat:me(new D),ember:me(new D),time:me(0)}}async function td(i){let e=["light","iron","silk","leather"],t=await Promise.all(e.map(n=>Ro(i,n,n!=="light")));return Object.fromEntries(e.map((n,s)=>[n,me(t[s])]))}function nd(i,e,t,n="float shadow(vec3 p,vec3 n){return 1.;}"){let[s,r,a,o]=Nb[e].map(Ub),c=i.skin.map(d=>d.clone());if(c.length>48)throw Error("Joint budget");for(;c.length<48;)c.push(new Xe);let l={...t,unitSize:me(i.scale),bones:me(c),dye:me(s),facing:me(r),braid:me(a),thread:me(o),power:me(1),pulse:me(new D),wet:me(0),detail:me(1),steelAxis:me(new st(...(i.spec.rests[i.bones.sword]??[0,0,0]).map(d=>d*.001),i.bones.sword??-1)),finish:me(0),markBlade:me(0),filtering:me(1),coarse:me(0)},u=new tt({vertexShader:$u,fragmentShader:Qu.replace("#include <court_light>",pn).replace("#include <court_shadows>",n),uniforms:l,side:bt}),h=new ht(i.geometry,u);return h.frustumCulled=!1,{mesh:h,uniforms:l,bones:c,spec:i.spec,indices:i.bones}}var mn=`uniform sampler2D sunDepth;
uniform mat4 sunClip;
uniform vec4 castInfo;
uniform float enabled;
float figureShadow(vec3 p,vec3 n){
  if(enabled<.5)return 1.;
  float nl=dot(n,sun);
  vec3 a=p+n*(.74+.72*(1.-sat(nl)))*castInfo.y;
  vec3 st=(sunClip*vec4(a,1.)).xyz*.5+.5;
  if(any(lessThan(st,vec3(.001)))||any(greaterThan(st,vec3(.999))))return 1.;
  float z=st.z-(.42+.22*(1.-sat(nl)))*castInfo.y/castInfo.z;
  float phase=grain(floor(gl_FragCoord.xy))*6.28;
  mat2 rot=mat2(-.737368878,.675490294,-.675490294,-.737368878);
  vec2 d=vec2(cos(phase),sin(phase));
  float occ=0.,avg=0.;
  for(int i=0;i<5;i++){
    float v=textureLod(sunDepth,st.xy+d*castInfo.x*(1.44+float(i)*.91),0.).r;
    float dark=step(v,z);
    occ+=dark;
    avg+=(z-v)*dark;
    d=rot*d;
  }
  float pen=avg*castInfo.z/max(1.,occ);
  float radius=clamp(1.35+castInfo.w*pen/castInfo.y,1.,16.);
  float result=0.;
  for(int i=0;i<12;i++){
    float v=textureLod(sunDepth,st.xy+d*(castInfo.x*radius*sqrt((float(i)+.44)/12.)),0.).r;
    result+=step(z,v);
    d=rot*d;
  }
  return result*(1./12.);
}
uniform highp sampler2DShadow courtDepth;
uniform mat4 courtClip;
uniform vec4 courtInfo;
float fixedShadow(vec3 p,vec3 n){
  if(courtInfo.w<=0.)return 1.;
  float k=1.-sat(dot(n,sun));
  vec3 a=p+n*mix(.63,1.61,k)*courtInfo.z;
  vec3 q=(courtClip*vec4(a,1.)).xyz*.5+.5;
  if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998))))return 1.;
  q.z-=courtInfo.w*(.52+.34*k);
  vec2 u=courtInfo.xy;
  vec2 d=vec2(.69,.28);
  float sum=texture(courtDepth,q)*.2;
  sum+=texture(courtDepth,q+vec3(d*u,0.))*.2;
  sum+=texture(courtDepth,q-vec3(d*u,0.))*.2;
  d=vec2(-d.y,d.x);
  sum+=texture(courtDepth,q+vec3(d*u,0.))*.2;
  sum+=texture(courtDepth,q-vec3(d*u,0.))*.2;
  return sum;
}
float shadow(vec3 p,vec3 n){
  return fixedShadow(p,n)*figureShadow(p,n);
}
`;var zo=class{constructor(e,t=1536){this.uniforms=e,this.camera=new Rn(-2.5,2.5,2.5,-2.5,.1,16.1),this.camera.layers.set(1),this.target=new Ft(t,t,{minFilter:Rt,magFilter:Rt,depthTexture:new yn(t,t,jt)}),Object.assign(e,{sunDepth:me(this.target.depthTexture),sunClip:me(new Xe),castInfo:me(new st(1/t,5/t,16,.03)),enabled:me(1),courtDepth:me(null),courtClip:me(new Xe),courtInfo:me(new st)}),this.sources=[]}include(e){let{uniforms:t,vertexShader:n}=e.material,s=new tt({uniforms:{bones:t.bones,unitSize:t.unitSize},vertexShader:n,fragmentShader:"void main(){gl_FragColor=vec4(0.);}",side:bt,colorWrite:!1});e.layers.enable(1),this.sources.push({mesh:e,mat:s,original:e.material})}draw(e,t,n,s=5.75){let{uniforms:r,camera:a,target:o}=this;if(!r.enabled.value)return;a.left=a.bottom=-s/2,a.top=a.right=s/2,a.updateProjectionMatrix(),a.position.copy(n).addScaledVector(r.sun.value,8.1),a.lookAt(n),a.updateMatrixWorld(),r.sunClip.value.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),r.castInfo.value.set(1/o.width,s/o.width,16,.029);let c=e.getRenderTarget();e.setRenderTarget(o);for(let l of this.sources)l.mesh.material=l.mat,this.proxy&&(l.visible=l.mesh.geometry,l.mesh.geometry=this.proxy);try{e.render(t,a)}finally{for(let l of this.sources)l.mesh.material=l.original,this.proxy&&(l.mesh.geometry=l.visible);e.setRenderTarget(c)}}};var Bo=class{constructor(){this.camera=new yt(42,1,.055,440),this.center=new D,this.mode="room",this.tilt=.201,this.margins=Lu,this.azimuth=0,this.range=0,this.flank=1.175,this.height=.734,this.shoulder=-1}frame([e,t],n,s,r=!1){let a=this.range===0||r,o=Ps(e,t)+this.shoulder*this.flank,c=ut(e,t),l=new D(e.x*.529+t.x*.471,1.054,e.z*.529+t.z*.471),u=_t((1.378+c*.085)*2.397,3.115,4.682),h=c*Math.abs(Math.sin(this.flank))*.5,d=c*Math.abs(Math.cos(this.flank))*.5,p=Math.max((h+.852)*2.54/s+d,u,d+3.033);if(this.center.lerp(l,a?1:1-Math.exp(-n*11.7)),this.azimuth+=an(o-this.azimuth)*(a?1:1-Math.exp(-n*(this.yawRate??7.25))),this.mode!=="rehearsal")return Uu(this,[e,t],n,s,a);this.range+=(p-this.range)*(a?1:1-Math.exp(-n*(p>this.range?12:4.36)));let g=this.range;return this.camera.position.copy(this.center).add(new D(-Math.sin(this.azimuth)*g,this.height+g*.032,-Math.cos(this.azimuth)*g)),this.camera.lookAt(this.center),this.camera.aspect=s,this.camera.updateProjectionMatrix(),this.camera.updateMatrixWorld(),this.camera}};function Ob(i,e){let{costume:t,rig:n}=i;return t.mesh.position.set(e.x,0,e.z),t.mesh.rotation.y=e.yaw,t.mesh.updateMatrixWorld(),n.fit(e.pose,e.feet,e.flex,br(e))}async function id(i,e,t="guards",n=!1){let s=new bo({canvas:i,antialias:!0,alpha:!1,powerPreference:"high-performance"}),r=new er,[a,o]=await Promise.all([wn(e,t),td(e)]);n&&Su(a),n==="wrap"&&Au(a);let c={...ed(),...o},l=new zo(c),u=new Bo,h=[0,1].map(b=>{let m=nd(a,b,c,mn);return r.add(m.mesh),l.include(m.mesh),{costume:m,rig:new wo(m)}}),d=[0,1,2,3].map(()=>new D);c.feet=me(d),c.toes=me(d.map(()=>new D)),c.centres=me([new D,new D]);let p=new D;return{renderer:s,scene:r,cast:l,director:u,figures:h,lights:c,set:(b,m)=>{c.time.value=m;for(let f=0;f<2;f++){let x=h[f];Ob(x,b[f]);let{rig:y,costume:v}=x,E=v.mesh.matrixWorld;for(let[A,M]of["R","L"].entries()){let C=y.i["foot"+M];c.toes.value[2*f+A].set(0,-.067,.15).applyQuaternion(y.rotations[C]).add(y.targets[C]).applyMatrix4(E),d[2*f+A].copy(y.targets[C]).applyMatrix4(E)}c.centres.value[f].copy(y.targets[y.i.hips]).applyMatrix4(E)}p.lerpVectors(...c.centres.value,.5),l.draw(s,r,p,Math.max(5.6,c.centres.value[0].distanceTo(c.centres.value[1])+3.46))}}}var sd=`varying vec2 st;
uniform float storage;
uniform sampler2D frame;
uniform sampler2D range;
uniform vec2 nearFar;
uniform vec2 size;
uniform float glare;
uniform float vignette;
uniform vec3 dof;
uniform float limit;
uniform float keyline;
uniform float settle;
float depthAt(vec2 uv){
 float z=texture2D(range,uv).x;
 return nearFar.x*nearFar.y/mix(nearFar.y,nearFar.x,z);
}
vec3 blurred(vec2 uv,float lod){return textureLod(frame,uv,lod).rgb/storage;}
vec3 halo(vec2 uv,float lod){
 vec2 d=exp2(lod)*.832/size;
 vec3 a=blurred(uv+vec2(d.x,d.y),lod)+blurred(uv-vec2(d.x,d.y),lod);
 a+=blurred(uv+vec2(-d.x,d.y),lod)+blurred(uv-vec2(-d.x,d.y),lod);
 return a*.25;
}
float visibleSteel(vec2 uv,float centre){
 float v=1.-textureLod(frame,uv,0.).a;
 return v*(1.-smoothstep(.047,.18,depthAt(uv)-centre));
}
vec3 outline(vec3 c,vec2 uv,float depth) {
 float inside=1.-textureLod(frame,uv,0.).a;
 vec2 pixel=vec2(1.36)/size;
 vec2 d=vec2(1.,0.);
 float outer=0.;
 for(int i=0;i<8;i++){
    outer=max(outer,visibleSteel(uv+pixel*d,depth));
    d=mat2(.7071068,.7071068,-.7071068,.7071068)*d;
 }
 vec3 ink=vec3(.019,.013,.018);
 vec3 glint=vec3(1.,.929,.698);
 vec3 framed=mix(c,ink,outer*.88);
 return mix(framed,glint,smoothstep(.08,.773,inside)*.95);
}
void main(){
 float depth=depthAt(st);
 float blur=clamp(abs(1.-dof.x/max(.08,depth))*dof.y,0.,3.62);
 vec3 c=blurred(st,blur);
 if(settle>0. && blur<.5){
   vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
   vec3 a=blurred(st+dx,blur),b=blurred(st-dx,blur);
   vec3 u=blurred(st+dy,blur),v=blurred(st-dy,blur);
   c=rlSettle(c,(a+b+u+v)*.25,settle*(1.-smoothstep(0.,.5,blur)));
 }
 if(glare>0.){
   vec3 a=halo(st,2.25)*.38+halo(st,4.)*.4+halo(st,5.36)*.22;
   c+=glare*max(vec3(0.),a-vec3(.295));
 }
 vec2 uv=(st-.5)*vec2(1.08,.91);
 float v=1.-vignette*smoothstep(.045,.51,dot(uv,uv));
 c*=v;
 float g=grain(floor(gl_FragCoord.xy));
 c=finishColor(c*dof.z)+g*.0019;
 if(keyline>0.)c=mix(c,outline(c,st,depth),keyline);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
`;var rd=`// Use nonnegative scene-linear RGB with middle grey around 0.18.
// 'cross' is the arithmetic mean of the four direct neighbours at the same mip.
// Apply to the scene before tone mapping, without the HUD or accessibility outline.
// Strengths of 0.47, 0.405 and 0.33 were tried with 1, 2 and 4 coverage samples.
vec3 rlSettle(vec3 centre, vec3 neighbours, float strength) {
    const vec3 luma = vec3(0.2126, 0.7152, 0.0722);
    float a = dot(centre, luma);
    float b = dot(neighbours, luma);
    float difference = abs(a - b) / (0.038 + a + b);
    float amount = clamp(strength, 0.0, 1.0) * smoothstep(0.08, 0.60, difference);
    // Normalize weights after reducing the influence of the brighter input.
    amount *= (1.0 + 2.0 * a) / (1.0 + 2.0 * mix(b, a, amount));
    // Preserve narrow ridges where both neighbourhoods are bright.
    amount *= mix(1.0, 0.27, smoothstep(0.16, 0.60, 2.0 * min(a, b)));
    return mix(centre, neighbours, amount);
}
`;function ad(i,e,t,n=0,s=!1){return new Ft(i,e,{type:t,samples:n,minFilter:Pn,magFilter:Ct,generateMipmaps:!0,depthTexture:s?new yn(i,e,jt):null})}function Vb(i,e,t=0){let n=i.position.clone(),s=i.getWorldDirection(new D);return n.y=2*t-n.y,s.y=-s.y,e.position.copy(n),e.up.set(0,1,0).applyQuaternion(i.quaternion),e.up.y*=-1,e.lookAt(n.add(s)),e.projectionMatrix.copy(i.projectionMatrix),e.projectionMatrixInverse.copy(i.projectionMatrixInverse),e.near=i.near,e.far=i.far,e.updateMatrixWorld(),e}var Vo=class{constructor(e,{samples:t=4,mirror:n=.63,ldr:s=!1}={}){this.stage=e;let{renderer:r,lights:a}=e,o=r.getContext(),c=!s&&r.extensions.has("EXT_color_buffer_float"),l=c?li:dn,u=Math.min(r.capabilities.maxSamples,t);a.sceneScale.value=c?1:.204,this.eye=ad(2,2,l,u,!0),this.water=ad(2,2,l),this.reflect=new yt,this.ratio=n,this.size=new Ke,this.excluded=[],this.dof=me(new D(5,0,1)),this.glare=me(.17),this.vignette=me(.18),this.limit=me(0),this.keyline=me(0),this.settle=me(0),Object.assign(a,{silver:me(this.water.texture),silverMatrix:me(new Xe),silverSize:me(new Ke),mirrorPass:me(0),audience:me(new D),polish:me(1)});let h=new tt({uniforms:{...a,sceneScale:me(0),storage:a.sceneScale,frame:me(this.eye.texture),range:me(this.eye.depthTexture),size:me(this.size),nearFar:me(new Ke),dof:this.dof,glare:this.glare,vignette:this.vignette,limit:this.limit,keyline:this.keyline,settle:this.settle},vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:pn+rd+sd,depthTest:!1,depthWrite:!1});this.post=h,this.quad=new ht(new Xt(2,2),h),this.plane=new Rn(-1,1,1,-1,0,1),this.quad.frustumCulled=!1}draw(e,{clear:t=!0}={}){let{renderer:n,scene:s,lights:r}=this.stage,a=n.getRenderTarget();n.getDrawingBufferSize(this.size);let{x:o,y:c}=this.size;if(this.eye.setSize(o,c),r.audience.value.copy(e.position),r.polish.value>0&&this.ratio>0){let l=Math.max(2,Math.round(o*this.ratio)),u=Math.max(2,Math.round(c*this.ratio));this.water.setSize(l,u),r.silverSize.value.set(l,u);let h=Vb(e,this.reflect);r.silverMatrix.value.multiplyMatrices(h.projectionMatrix,h.matrixWorldInverse);let d=this.excluded.filter(p=>p.visible);r.mirrorPass.value=1;for(let p of d)p.visible=!1;n.setRenderTarget(this.water),n.render(s,h);for(let p of d)p.visible=!0;r.mirrorPass.value=0}n.setRenderTarget(this.eye),n.render(s,e),this.post.uniforms.nearFar.value.set(e.near,e.far),n.setRenderTarget(a),t&&n.clear(),n.render(this.quad,this.plane)}};var Ns=`// A finite mountain valley. Directional haze uses the integral of a
// height dependent extinction approximation, with a small optical depth near
// the floor. Composite in scene radiance before exposure and glare.
uniform sampler2D heaven;
uniform float mist;
uniform float mirrorPass;
uniform vec3 audience;
vec2 skyUV(vec3 d){
 return vec2(.5+atan(d.x,-d.z)/(2.*PI),clamp(acos(clamp(d.y,-1.,1.))/(.5625*PI),.001,.998));
}
vec3 skyRay(vec3 d){
 vec3 s=(exp2(texture2D(heaven,skyUV(d)).rgb*8.)-1.)*.25;
 float l=sat(dot(d,sun));
 float disc=1.-smoothstep(.003,.007,length(d-sun));
 vec3 glow=vec3(1.,.638,.319)*(.56*pow(l,4.)+.74*pow(l,36.)+1.8*pow(l,288.)+28.*disc);
 return s*vec3(.96,1.09,1.15)+glow;
}
vec3 scatter(vec3 dir){
 float m=sat(dot(dir,sun));
 return mix(vec3(.283,.486,.653),vec3(.724,.738,.601),sat(.277-dir.y*2.4))+
   vec3(1.,.696,.384)*(.633*pow(m,7.)+.816*pow(m,44.));
}
float depthThrough(vec3 p,vec3 q){
 float len=length(q-p);
 float dy=(q.y-p.y)*.071;
 float atEye=exp(clamp(-.071*(p.y-1.7),-3.,2.));
 float v=abs(dy)<.001?1.-.5*dy:(1.-exp(clamp(-dy,-6.,5.)))/dy;
 float path=max(0.,len-4.);
 return (.0073+.0135*atEye*v)*path*mist;
}
vec3 air(vec3 c,vec3 p){
 vec3 d=p-cameraPosition;
 vec3 a=scatter(normalize(d));
 return mix(a,c,exp(-depthThrough(cameraPosition,p)*vec3(.85,1.,1.096)));
}
vec3 groundLight(vec3 n){
 return ambient*mix(vec3(.55,.48,.42),vec3(.91,1.14,1.31),n.y*.5+.5);
}
uniform vec3 centres[2];
uniform float cutAway;
// When a portrait camera backs through a parapet, remove only objects
// behind the players, on the audience side. Keep the same cut in reflections.
bool nearCut(vec3 p){
  if(cutAway<.5)return false;
  vec2 mid=(centres[0].xz+centres[1].xz)*.5;
  vec2 front=normalize(audience.xz-mid);
  float distanceAlong=dot(front,p.xz-mid);
  float shoulder=max(dot(front,centres[0].xz-mid),dot(front,centres[1].xz-mid));
  float allow=shoulder+2.4;
  float u=smoothstep(allow,allow+1.25,distanceAlong);
  return u>grain(gl_FragCoord.xy)+.5;
}
`;var od=`varying vec3 world;
uniform sampler2D granite;
uniform sampler2D chisel;
uniform sampler2D patina;
uniform sampler2D seal;
uniform sampler2D silver;
uniform mat4 silverMatrix;
uniform vec2 silverSize;
uniform vec3 feet[4];
uniform vec3 toes[4];
uniform float rain;
uniform float polish;
uniform float carving;
uniform float ripples;

float square(float x){return x*x;}
float lineDist(vec2 p,vec2 a, vec2 b){
 vec2 d=b-a;
 vec2 u=p-a;
 return length(u-d*sat(dot(u,d)/max(1.e-6,dot(d,d))));
}
float softLine(float distance,float width,float widthPx){
 return 1.-smoothstep(max(width-widthPx*.68,0.),width+widthPx*.81,abs(distance));
}
vec3 crest(vec2 p,float r,float aa){
 // Twelve double wedges point towards the centre of the training ring.
 float angle=atan(p.y,p.x);
 float wedge=abs(fract(angle*12./PI+.5)-.5)*r*PI/12.;
 float notch=abs(wedge*.834+abs(r-4.80)*.391-.091);
 float tick=abs(fract(angle*72./PI+.5)-.5)*r*PI/72.;
 float bar=softLine(tick,.009,aa)*softLine(r-4.922,.044,aa);
 float a=max(softLine(r-4.694,.0088,aa),softLine(r-5.036,.0114,aa));
 a=max(a,max(softLine(r-4.858,.023,aa),softLine(r-4.987,.006,aa)));
 a=max(a,bar*.9);
 a=max(a,softLine(notch,.012,aa)*softLine(r-4.785,.079,aa));
 a=max(a,softLine(wedge,.018,aa)*softLine(r-4.762,.119,aa));
 a=max(a,softLine(r-1.402,.009,aa));
 vec3 b=texture2D(seal,p/2.68+.5).rgb;
 b=mix(vec3(.5,.5,0.),b,1.-smoothstep(1.319,1.337,max(abs(p.x),abs(p.y))));
 return vec3((b.xy-.5)*.72,max(b.z,a));
}
vec2 drip(vec2 p){
 vec2 q=p*1.22,tile=floor(q),rel=fract(q);
 float h=fract(52.98*fract(dot(tile,vec2(.0771,.005837))));
 float age=fract(time*.384+13.74*h);
 vec2 pos=fract(h*vec2(87.473,376.71))*.54+.23;
 float d=distance(pos,rel);
 float u=age-.26-d*2.9;
 float amplitude=exp(-u*u*570.)*.012*(1.-age)*step(.84,h);
 return amplitude*sin(u*116.)*(rel-pos)/max(.009,d);
}
void main(){
 vec2 p=world.xz;
 float r=length(p);
 if(r>9.30)discard;
 vec3 toEye=cameraPosition-world;
 vec3 V=normalize(toEye);
 float dist=length(toEye);
 float aa=max(.0005,length(fwidth(p)));
 vec2 st=p/2.97+vec2(.174,.139);
 vec4 base=texture2D(granite,st);
 vec3 chip=texture2D(chisel,st).rgb;
 vec3 detail=texture2D(patina,p*.122+.115).rgb-.5;
 vec3 dust=texture2D(patina,p*.384+.412).rgb-.5;
 vec3 inlay=crest(p,r,aa)*carving;
 // Calibrated heights in the source are unavailable. Use relative basins.
 float sink=(.64-base.w)*.64+detail.y*.63+dust.y*.194+detail.z*.16;
 float delta=sink-(.478-rain*.491);
 float water=smoothstep(-.017,.031,delta)*rain;
 float damp=sat(smoothstep(-.372,.042,delta)*.75+.25)*rain;
 vec2 slope=(chip.rg-.5)*1.059;
 slope+=dust.zx*.027;
 float fracture=1.-smoothstep(.11,.465,base.g);
 float wear=sat(.892+.52*dust.r+.71*detail.r-.72*fracture);
 float brass=smoothstep(.08,.792,inlay.z)*mix(.22,1.,wear);
 vec3 n=normalize(vec3(slope.x,1.,slope.y)+vec3(inlay.x,0.,inlay.y));
 float rough=clamp(.592+.66*(chip.b-.5)+detail.x*.13,.25,.88);
 vec3 dry=linearizesRGB(base.rgb)*vec3(.64,.709,.808)*(.91+detail.r*.38);
 vec3 stone=dry*mix(1.,.412,damp);
 vec3 gilt=mix(vec3(.052,.094,.064),vec3(.646,.31,.075),wear);
 float metal=brass*.84;
 vec3 c=mix(stone,gilt,brass);
 rough=mix(rough,.31+dust.x*.095,brass);
 rough=mix(rough,rough*.66,damp);
 rough=mix(rough,.086+.042*dust.y,water);
 vec2 disturbance=dust.xz*.023+detail.xy*.011;
 if(ripples>.5)disturbance+=drip(p);
 vec3 film=normalize(vec3(disturbance.x,1.,disturbance.y));
 n=normalize(mix(n,film,water*.96));
 float nl=sat(dot(n,sun)),nv=sat(dot(n,V));
 vec3 f0=mix(mix(vec3(.037),c,metal),vec3(.022),water);
 vec3 albedo=(1.-metal)*c;
 float ao=1.;
 float contact=1.;
 for(int i=0;i<4;i++){
    float s=lineDist(p,feet[i].xz,toes[i].xz);
    float h=max(0.,feet[i].y-.104);
    float pen=exp(-square(s/(.133+h*.22))-h*8.);
    contact*=1.-.695*pen;
    contact*=1.-.715*exp(-square(s/.072)-h*35.);
 }
 for(int i=0;i<2;i++){
    float s=distance(centres[i].xz,p);
    ao*=1.-.40*exp(-square(s/.58));
 }
 float sh=shadow(world,vec3(0,1,0));
 float cavity=mix(1.,.38,fracture*(1.-water));
 vec3 daylight=groundLight(n)*ao*cavity;
 vec3 R=reflect(-V,n);
 vec3 glossy=lobe(n,V,sun,R,f0,rough,.024);
 vec3 diffuse=albedo*(daylight+sunlight*sh*nl/PI);
 vec3 radiance=diffuse+sh*sunlight*glossy;
 float f=pow5(1.-nv);
 vec3 fr=f0+max(vec3(0.),1.-rough*.75-f0)*f;
 vec3 indirect=probe(R,rough);
 if(polish>0.){
   // Project a perturbed point into the *reflected* lens. Contact stays
   // attached when the camera switches side or changes aspect.
   vec4 clip=silverMatrix*vec4(world,1.);
   vec2 uv=clip.xy/(2.*clip.w)+.5;
   vec3 R0=vec3(-V.x,V.y,-V.z);
   vec4 shifted=silverMatrix*vec4(world+(R-R0)*1.1,1.);
   vec2 warp=shifted.xy/(2.*shifted.w)+.5;
   uv=mix(uv,warp,sat((1.-rough*.96)*.781));
   float border=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
   float lod=clamp(log2(max(1.,.00093*silverSize.y+rough*rough*silverSize.y*.225/max(1.,.46*dist))),0.,7.5);
   vec3 mirror=textureLod(silver,uv,lod).rgb/sceneScale;
   float weight=smoothstep(.001,.031,border)*(1.-smoothstep(.476,.84,rough))*polish;
   indirect=mix(indirect,mirror,weight);
 }
 radiance+=indirect*fr*(1.-.46*rough)*cavity;
 radiance*=contact;
 radiance=air(radiance,world);
 gl_FragColor=vec4(finishColor(radiance),1.);
 #include <colorspace_fragment>
}
`;var Al=`attribute vec3 links;
attribute vec4 paint;
attribute vec4 surface;
uniform float unitSize;
uniform float time;
varying vec3 world;
varying vec3 norm;
varying vec2 chart;
varying vec4 dye;
varying vec4 shade;
void main(){
 vec3 p=position*unitSize;
 vec3 n=normal;
 #ifdef USE_INSTANCING
 p=(instanceMatrix*vec4(p,1.)).xyz;
 n=mat3(instanceMatrix)*n;
 #endif
 world=(modelMatrix*vec4(p,1.)).xyz;
 norm=normalize(mat3(modelMatrix)*n);
 chart=uv*.00025;
 dye=vec4(paint.rgb,floor(255.*paint.w+.5));
 shade=surface;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
`;var Rl=`varying vec3 world;
varying vec3 norm;
varying vec2 chart;
varying vec4 dye;
varying vec4 shade;
uniform sampler2D fir;
uniform sampler2D cliff;
uniform sampler2D patina;

void main(){
  if(mirrorPass>.5 && world.y<-.02)discard;
  vec3 n=normalize(norm);
  vec3 b=linearizesRGB(dye.rgb);
  float occlude=shade.y;
  float fill=1.;
  #ifdef TREE
   vec4 t=texture2D(fir,chart*.5,-.38);
   if(t.a<.392) discard;
   float h=1.-chart.y*.5;
   float facing=dot(n,sun);
   b*=.335+1.18*t.b;
   n=normalize(vec3(n.x*sign(facing),.41+h,n.z*sign(facing)));
   fill=.692+.28*h;
  #else
   vec3 weights=pow(abs(n),vec3(3.));
   weights/=dot(vec3(1.),weights);
   vec3 a=texture2D(cliff,world.xy*.162).rgb*weights.z;
   a+=texture2D(cliff,world.xz*.162).rgb*weights.y;
   a+=texture2D(cliff,world.zy*.162).rgb*weights.x;
   vec3 grit=texture2D(patina,world.xz*.073).rgb-.5;
   n=normalize(n+vec3(a.x-.5,a.y-.5,grit.g)*.49);
   b*=mix(sat(a.b*1.79)*1.52,.87+grit.x*.89,shade.w);
   fill=.73+.28*n.y;
  #endif
  vec3 color=b*(groundLight(n)*fill+sunlight*(occlude*max(0.,dot(n,sun))/PI));
  float brume=exp(-max(0.,world.y+10.)*.178);
  color=mix(color,scatter(normalize(world-cameraPosition)),brume*.389);
  gl_FragColor=vec4(finishColor(air(color,world)),1.);
  #include <colorspace_fragment>
}
`;var cd=`uniform float wind;
vec3 displaced(vec3 point,vec4 control){
  // Continuous phase along a limb. Detail flex vanishes at the short shoot.
  float gust=dot(point.xz,vec2(.314,-.29))+point.y*.31;
  float a=sin(time*1.87+gust)+.42*sin(2.36*time-gust*1.71);
  float scale=control.x*control.x;
  float local=0.;
  #ifdef SPRAY
  float u=6.28*control.w;
  float tremble=sin(time*4.68+u+point.y)*.72+
              .37*sin(time*10.11+gust*2.32+u*.9);
  local=control.z*tremble;
  #ifdef FERN
    local*=.33;
  #endif
  #endif
  vec3 move=vec3(.147,-.041,-.084)*scale*a;
  return point+wind*(move+local*vec3(.069,.044,.024));
}
`;var Cl=`varying vec3 norm;
varying vec4 dye;
varying vec4 shade;
varying vec3 world;
uniform sampler2D bark;
uniform float rain;
uniform float translucence;
void main(){
 if (mirrorPass>.5 && world.y<-.02) discard;
 if (nearCut(world)) discard;
 vec3 N=normalize(norm);
 vec3 v=normalize(cameraPosition-world);
 vec3 c=linearizesRGB(dye.rgb);
 float ao=shade.y;
 vec3 result;
 #ifdef SPRAY
   vec4 rgb=leaf(chart);
   vec3 tint=linearizesRGB(rgb.rgb)*c;
   bool needle=dye.w>7.99 && dye.w<9.61;
   vec3 flatNormal=normalize(cross(dFdx(world),dFdy(world)));
   vec3 n=normalize(N*.88+flatNormal*.38);
   float facing=dot(flatNormal,sun);
   float sunWeight=fixedShadow(world,vec3(0));
   vec3 lightDiffuse=groundLight(n)*(.573+.41*ao);
   // A forward lobe shows light through a leaf, even with the front
   // facing away. Back lighting is colored in the leaf's own hue.
   float wrap=sat(.32+.68*dot(n,sun));
   float back=sat(dot(-sun,v));
   float thin=(.159+.652*pow(back,3.12))*(needle?.39:1.)*translucence;
   float facingAway=sat(.372-.658*facing);
   vec3 bounce=sunlight*((.872*wrap+.19*abs(facing))/PI)*(.116+.884*sunWeight);
   float through=thin*(.24+.76*sunWeight)*(.581+.419*facingAway);
   result=tint*(lightDiffuse+bounce)*ao;
   result+=pow(tint,vec3(.806))*sunlight*through*vec3(1.,.888,.57)*ao;
   vec3 h=normalize(v+sun);
   float sheen=pow(sat(dot(h,flatNormal)),18.);
   result+=sunlight*sheen*.073*sunWeight*ao;
 #else
   if(!gl_FrontFacing)N=-N;
   vec2 uv=chart/.786;
   vec3 tex=texture2D(bark,uv).rgb;
   float shade0=smoothstep(.125,.415,tex.b);
   vec3 base=c*max(.105,tex.b*2.88)*(.78+.31*shade0);
   vec3 n=mappedNormal(N,world,uv,(tex.rg-.5)*1.39);
   float damp=rain*sat(n.y*.79+.52);
   float reach=fixedShadow(world,N);
   vec3 r=reflect(-v,n);
   float rough=mix(.851,.468,damp);
   vec3 f0=vec3(.037);
   result=base*(1.-.391*damp)*(groundLight(n)*ao+sunlight*reach*sat(dot(n,sun))/PI);
   result+=sunlight*reach*lobe(n,v,sun,r,f0,rough,.014);
   result+=probe(r,rough)*f0*.447*ao;
   result*=.612+.388*shade0;
 #endif
 gl_FragColor=vec4(finishColor(air(result,world)),1.);
 #include <colorspace_fragment>
}
`;var Go=`varying vec2 chart;
uniform sampler2D shoot;
vec4 leaf(vec2 uv){
 vec4 t=texture2D(shoot,uv*.25,-.283);
 float y=floor(uv.y);
 // Fine grasses and needles lose more area during reduction.
 float threshold=y<1.5?.496:y<2.5?(uv.x<2.?.451:.5):.429;
 if(t.a<threshold)discard;
 return t;
}
`;var ld=`varying vec3 world;
varying vec3 norm;
varying vec4 shade;
varying vec4 dye;
uniform sampler2D cliff;
uniform sampler2D patina;
uniform float rain;

void main(){
 if (mirrorPass>.5 && world.y<-.02)discard;
 if (nearCut(world))discard;
 vec3 N=normalize(norm);
 vec3 weights=pow(abs(N),vec3(3.85));
 weights/=max(.01,dot(weights,vec3(1.)));
 vec3 p=world*.355;
 vec3 a=texture2D(cliff,p.zy).rgb;
 vec3 b=texture2D(cliff,p.xz).rgb;
 vec3 c=texture2D(cliff,p.xy).rgb;
 vec3 x=mappedNormal(N,world,p.zy,(a.rg-.5)*1.51);
 vec3 y=mappedNormal(N,world,p.xz,(b.rg-.5)*1.51);
 vec3 z=mappedNormal(N,world,p.xy,(c.rg-.5)*1.51);
 vec3 n=normalize(x*weights.x+y*weights.y+z*weights.z);
 float grit=dot(vec3(a.b,b.b,c.b),weights);
 vec2 u=world.xz+world.y*vec2(-.63,.845);
 vec3 film=texture2D(patina,u*.46).rgb-.5;
 vec3 age=texture2D(patina,u*.119).rgb-.5;
 vec3 V=normalize(cameraPosition-world);
 float ao=.16+.84*shade.y;
 float moss=smoothstep(.27,.78,N.y*.68+film.b*.57+age.r*.46+shade.w*.46-.127);
 float damp=rain*smoothstep(-.48,.41,.49-.48*abs(n.y)+age.y+film.z*.24);
 vec3 rock=linearizesRGB(dye.rgb)*(grit*2.84)*(.74+.37*age.x);
 vec3 cold=mix(vec3(.041,.061,.033),vec3(.158,.162,.03),sat(.64*film.z+.47+age.x));
 vec3 base=mix(rock*(1.-.48*damp),cold,moss);
 float rough=mix(.798-damp*.44,.78,moss);
 vec3 r=reflect(-V,n);
 vec3 f0=vec3(.039);
 float reach=fixedShadow(world,N);
 vec3 ambientLight=groundLight(n);
 vec3 lit=(base*ambientLight+probe(r,rough)*f0)*ao*ao;
 float nl=sat(dot(sun,n));
 lit+=sunlight*reach*(base*(nl/PI)+lobe(n,V,sun,r,f0,rough,.015));
 gl_FragColor=vec4(finishColor(air(lit,world)),1.);
 #include <colorspace_fragment>
}
`;var Pl=`varying vec3 world;
varying vec3 norm;
varying vec2 chart;
varying vec4 dye;
varying vec4 shade;
uniform sampler2D patina;
uniform sampler2D cliff;
uniform float rain;
uniform float fire;
void main(){
 if(mirrorPass>.5 && world.y<-.02)discard;
 if(nearCut(world))discard;
 vec3 n=normalize(norm);
 if(!gl_FrontFacing)n=-n;
 vec3 v=normalize(cameraPosition-world);
 vec2 uv=chart+world.xy*.056+world.zy*.091;
 vec3 variation=texture2D(patina,uv*.562).rgb-.5;
 vec2 grainUV=mix(uv*vec2(2.,8.55),uv*vec2(9.81,1.42),shade.w);
 vec3 fibre=texture2D(patina,grainUV).rgb-.5;
 vec3 c=linearizesRGB(dye.rgb);
 float kind=dye.w;
 float metal=shade.z;
 float rough=shade.x;
 float ao=mix(.126,1.,shade.y*shade.y);
 float top=smoothstep(-.15,.64,n.y);
 if(kind<1.5){
   c*=max(.3,1.+.725*fibre.y+.331*variation.r);
   c=mix(c,vec3(.371,.265,.135),.258*smoothstep(.195,.45,variation.b+fibre.g*.46));
   n=mappedNormal(n,world,grainUV,fibre.rg*.137);
 }else if(kind<2.5){
   c*=1.+.327*variation.x+.8*variation.y;
   rough-=.092*top*rain;
   n=mappedNormal(n,world,uv,fibre.rg*.126);
 }else if(kind<3.5){
   vec2 plane=vec2(world.x+world.z*.73,world.y+world.z*.82-world.x*.65);
   vec3 detail=texture2D(cliff,plane*.32).rgb;
   c*=max(.176,2.21*detail.b+variation.g*.42);
   n=mappedNormal(n,world,plane,(detail.rg-.5)*1.4);
   c*=1.-rain*top*.28;
   rough-=rain*top*.259;
 }else if(kind<4.5){
   float oxide=smoothstep(.103,.324,variation.r+variation.g*.56+(.594-ao)*.2);
   c=mix(c,vec3(.04,.16,.123),oxide*.78);
   rough+=oxide*.23;
   metal*=1.-.65*oxide;
   n=mappedNormal(n,world,uv,fibre.rg*.305);
 }else{
   c*=fire*(1.938+.08*sin(time*6.+world.x)+.039*sin(time*17.+world.z));
 }
 c=max(c,vec3(.003));
 rough=clamp(rough+.095*variation.y+.09*fibre.x,.183,1.);
 vec3 f0=mix(vec3(.043),c,metal);
 vec3 r=reflect(-v,n);
 vec3 sky=groundLight(n);
 float sunWeight=fixedShadow(world,n);
 float nl=sat(dot(n,sun));
 vec3 indirect=c*(1.-metal)*sky;
 float nv=sat(dot(n,v));
 vec3 mirror=probe(r,rough);
 indirect+=mirror*(f0+(max(vec3(1.-rough),f0)-f0)*pow5(1.-nv));
 vec3 fromSun=c*(1.-metal)*(nl/PI)+lobe(n,v,sun,r,f0,rough,.016);
 vec3 lit=indirect*ao+fromSun*sunlight*sunWeight*mix(.54,1.,ao);
 if(kind>4.5)lit+=c*3.34;
 gl_FragColor=vec4(finishColor(air(lit,world)),1.);
 #include <colorspace_fragment>
}
`;function hd(i,e=4096){let{scene:t,lights:n,renderer:s}=i;e=Math.min(4096,e,s.capabilities.maxTextureSize);let r=e>>1,a=new yn(e,r,jt);a.compareFunction=pr,a.minFilter=a.magFilter=Ct;let o=new Ft(e,r,{format:lr,minFilter:Rt,magFilter:Rt,depthTexture:a}),c=new Rn(-27,27,13.5,-13.5,.1,80.1);c.layers.set(2);let l=new D(0,2.5,0),u=[];return{draw:()=>{c.position.copy(l).addScaledVector(n.sun.value,40.1),c.lookAt(l),c.updateMatrixWorld(),n.courtClip.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),n.courtInfo.value.set(1/e,1/r,54/e,54/e/80);let p=s.getRenderTarget();s.setRenderTarget(o);try{for(let g of u)g.mesh.material=g.mat;s.render(t,c)}finally{for(let g of u)g.mesh.material=g.original;s.setRenderTarget(p)}n.courtDepth.value=o.depthTexture},target:o,include:(p,g="void main(){gl_FragColor=vec4(0.);}")=>{let{vertexShader:b,uniforms:m,defines:f}=p.material,x=new tt({vertexShader:b,defines:f,uniforms:m,fragmentShader:g,side:bt,colorWrite:!1});return p.layers.enable(2),u.push({mesh:p,mat:x,original:p.material}),p}}}async function Zb(i,e){let t=await Promise.all(e.map(n=>Ro(i,n)));return Object.fromEntries(e.map((n,s)=>[n,me(t[s])]))}function $b(i){let e=new tt({uniforms:i,side:Pt,depthWrite:!1,vertexShader:`varying vec3 v;
   void main(){
     v=position;
     vec4 at=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
     gl_Position=at.xyww;
   }`,fragmentShader:pn+Ns+`
   varying vec3 v;
   void main(){
     vec3 d=normalize(v);
     vec3 glow=mix(scatter(d),skyRay(d),smoothstep(-.169,.317,d.y));
     gl_FragColor=vec4(finishColor(glow),1.);
     #include <colorspace_fragment>
   }`}),t=new ht(new sr(2,36,17),e);return t.frustumCulled=!1,t.renderOrder=91,t}function Qb(i){let e=new ht(new Xt(18.8,18.8),new tt({uniforms:i,vertexShader:`varying vec3 world;
   void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,fragmentShader:pn+Ns+mn+od}));return e.rotation.x=-Math.PI*.5,e}function Vi(i,e,t,n={},s={}){let r=new tt({uniforms:{...i,unitSize:me(e.scale)},defines:n,vertexShader:Al,fragmentShader:pn+Ns+t,side:bt,...s}),a=new ht(e.geometry,r);return a.frustumCulled=!1,a}async function ud(i,e,t={}){let n=new Vo(i,t),{lights:s,scene:r}=i,[a,o,c,l,u,h,d,p,g]=await Promise.all([wn(e,"granite-pass"),wn(e,"conifers"),wn(e,"pavilion"),wn(e,"terrace"),wn(e,"crag"),wn(e,"timber"),wn(e,"crown"),t.bed?wn(e,"meadow"):null,Zb(e,["granite","chisel","patina","seal","heaven","cliff","fir","shoot","bark"])]);Object.assign(s,g,{wind:me(1),translucence:me(1),fire:me(1),cutAway:me(1),rain:me(.89),carving:me(1),ripples:me(1),mist:me(.34)});let b=$b(s),m=Qb(s),f=Vi(s,a,Rl),x=Vi(s,o,Rl,{TREE:1}),y=hd(i,t.atlas),v=y.include(Vi(s,u,mn+ld)),E={vertexShader:Al.replace("void main(){",cd+`
void main(){`).replace("norm=normalize",`world=displaced(world,surface);
norm=normalize`)},A=y.include(Vi(s,h,mn+Go+Cl,{},E)),M=(L,U={})=>y.include(Vi(s,L,mn+Go+Cl,{SPRAY:1,...U},E),Go+`
void main(){vec4 ls=leaf(chart);gl_FragColor=vec4(ls.rgb,1.);}`),C=M(d),T=p&&M(p,{FERN:1});T&&r.add(T);let w=y.include(Vi(s,c,mn+Pl)),P=l.spec.yaw,N=y.include(Vi(s,l,mn+Pl));return N.rotation.y=P,w.position.set(23.08*Math.sin(P),-1.02,23.08*Math.cos(P)),w.rotation.y=P+Math.PI,w.scale.setScalar(.958),r.add(b,m,f,x,w,N,v,A,C),y.draw(),n.excluded.push(m),{bath:n,paving:m,vault:b,land:f,pine:x,hall:w,terrace:N,outcrops:v,timber:A,crown:C,meadow:T,fixed:y,draw(L){n.draw(L)}}}function Ar(i){if(!Number.isSafeInteger(i)||i<0)throw new RangeError("Expected a nonnegative integer");return i}var ks=class{constructor(e,t=0){if(e==null)throw new TypeError("Supply a run identity");this.run=e,this.next=Ar(t),this.at=-1}read(e,t,n,s,r=1/0){if(this.run!==e||Ar(n)<this.next||Ar(s)<this.at)throw new RangeError("Create a new reader on restart or rewind");if(r!==1/0&&Ar(r),!Array.isArray(t)||t.length>n)throw new RangeError("Invalid log size");let a=n-t.length,o=Math.max(0,a-this.next),c=[],l=0,u=this.at;for(let h=Math.max(0,this.next-a);h<t.length;h++){let d=t[h];if(!d||d.id!==a+h||Ar(d.wall)<u||d.wall>s)throw new RangeError("Expected ordered, committed events");u=d.wall;let p=s-u;p<=r?c.push({event:d,age:p}):l++}return this.at=s,this.next=n,{ready:c,expired:l,lost:o}}};var Ho=2*Math.PI,Un=1/ui,dd=i=>Math.min(1,Math.max(0,i));function Gi(i){let e=i>>>0,t=()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296;return t.state=()=>e,t}var Wo=class{constructor({seed:e=629372,loose:t=710,drifting:n=46}={}){this.seed=e,this.loose=t,this.drifting=n,this.reset()}reset(){let e=Gi(this.seed);this.rng=Gi(this.seed+31),this.stepRandom=Gi(this.seed+8843),this.air=new Set,this.ticks=0,this.steps=0,this.kicks=0,this.list=[];let t,n,s,r=0;for(let a=0;a<this.loose;a++){let o,c;do{if(r--<=0){r=e()<.56?0:1+Math.floor(9*e()**2);let l=e()*Ho,u=e()<.17?Math.sqrt(e())*3.65:8.96*(1-e()**2.8);t=u*Math.sin(l),n=u*Math.cos(l),s=.088+.57*e()}o=t+s*(e()+e()-1),c=n+s*(e()+e()-1)}while(o*o+c*c>8.99**2);this.list.push(this.leaf(o,c,e))}for(let a=0;a<this.drifting;a++){let o=this.leaf(0,0,e);this.list.push(o),this.release(o,!0)}}leaf(e,t,n){let s=+(n()<.5+.27*Math.sin(2.677+Math.atan2(e,t)*2));return{x:e,y:0,z:t,u:0,v:0,w:0,turn:n()*Ho,tilt:0,bank:0,spin:0,size:.067+.069*n()**1.27,fan:s,phase:Ho*n(),tint:n(),curve:.021+.067*n(),weight:.76+.55*n(),fall:!1,drag:0,rest:0}}release(e,t=!1){let n=this.rng,s=Ho*n(),r=7.85*Math.sqrt(n());e.x=r*Math.sin(s)-1.031,e.z=r*Math.cos(s)+.681,e.y=t?.12+n()*6.164:5.196+2.941*n(),e.u=.126+n()*.71,e.w=-n()*.53,e.v=-.49-n()*.742,e.fall=!0,e.spin=(n()-.5)*7.33,e.drag=3.1+n()*5.26,e.rest=0,e.tilt=0,e.bank=(n()-.5)*1.76,this.air.add(e)}plant({at:[e,,t],velocity:[n,s],lift:r}){let a=Math.hypot(n,s),o=dd(.49*r/.13+.51*a/5.7),c=.129+.247*o,l=this.stepRandom;this.steps++;for(let u of this.list){if(u.y>.034||u.fall)continue;let h=u.x-e,d=u.z-t;if(h*h+d*d>=c*c)continue;let p=Math.max(.003,Math.hypot(h,d)),g=(.15+.85*o)*Math.sqrt(1-p/c),b=(.75+l()*.82)*g,m=.61+.44*l();u.u=b*(1.598*h/p+.792*n/(.818+a)),u.w=b*(1.598*d/p+.792*s/(.818+a)),u.v=b*(l()<.4?1.936:.537)*m,u.spin=(l()-.5)*25.18*m,u.drag=3.01,this.air.add(u),this.kicks++}}save(){let e=new Float64Array(this.list.length*13),t=new Map;for(let n=0;n<this.list.length;n++){let s=this.list[n];this.air.has(s)&&t.set(s,n);let r=n*13;e[r]=s.x,e[r+1]=s.y,e[r+2]=s.z,e[r+3]=s.u,e[r+4]=s.v,e[r+5]=s.w,e[r+6]=s.turn,e[r+7]=s.tilt,e[r+8]=s.bank,e[r+9]=s.spin,e[r+10]=s.drag,e[r+11]=s.rest,e[r+12]=Number(s.fall)}return{values:e,air:[...this.air].map(n=>t.get(n)),ticks:this.ticks,steps:this.steps,kicks:this.kicks,rng:this.rng.state(),stepRandom:this.stepRandom.state()}}restore(e){let{values:t}=e;for(let n=0;n<this.list.length;n++){let s=this.list[n],r=n*13;s.x=t[r],s.y=t[r+1],s.z=t[r+2],s.u=t[r+3],s.v=t[r+4],s.w=t[r+5],s.turn=t[r+6],s.tilt=t[r+7],s.bank=t[r+8],s.spin=t[r+9],s.drag=t[r+10],s.rest=t[r+11],s.fall=!!t[r+12]}this.ticks=e.ticks,this.kicks=e.kicks,this.steps=e.steps,this.rng=Gi(e.rng),this.stepRandom=Gi(e.stepRandom),this.air=new Set(e.air.map(n=>this.list[n]))}advance(){this.ticks++;let e=this.ticks*Un;for(let t of this.air){if(t.rest){t.rest--,t.rest||this.release(t);continue}let n=t.phase,s=e*(4.43+3.78*t.tint)+n;if(t.fall){let r=.88+.42*Math.sin(1.87*e+.314*t.x-.29*t.z+.31*t.y),a=Math.sin(s);t.tilt=.876*a+.235*Math.sin(1.476*s+.53),t.bank=.691*Math.cos(.824*s+n)+.286*a;let o=.265+.735*Math.abs(Math.cos(t.tilt)*Math.cos(t.bank));t.v+=Un*(-9.81-t.v*Math.abs(t.v)*t.drag*o/t.weight);let c=Math.sin(t.tilt)*-.96*t.v;t.u+=Un*4.42*(.691*r+c*Math.cos(n)-t.u),t.w+=Un*4.42*(-.395*r+c*Math.sin(n)-t.w)}else{t.v-=Un*9.81;let r=Math.exp(-Un*(t.y>0?1.62:19.1));t.u*=r,t.w*=r,t.spin*=r;let a=dd(t.y/.045);t.tilt=a*.913*Math.sin(t.turn+s),t.bank=a*.698*Math.sin(2*s)}t.x+=Un*t.u,t.z+=Un*t.w,t.y+=Un*t.v,t.turn+=Un*t.spin,t.y<=0&&(t.y=t.v=t.tilt=t.bank=0,t.fall?(t.rest=101+Math.floor(212*this.rng()),t.u=t.w=t.spin=0):t.u*t.u+t.w*t.w<9e-4&&(t.u=t.w=t.spin=0,this.air.delete(t)))}}};var fd=`attribute vec4 drift;
attribute vec4 leafInfo;
attribute vec4 spin;
uniform vec3 sun;
varying vec2 st;
varying vec3 norm;
varying vec3 world;
varying vec4 ink;
mat2 turn(float t) {
  float c=cos(t),s=sin(t);
  return mat2(c,s,-s,c);
}
vec3 rotateLeaf(vec3 d) {
  d.yz = turn(spin.y)*d.yz;
  d.xy = turn(spin.z)*d.xy;
  d.xz = turn(spin.x)*d.xz;
  return d;
}
void main(){
 float size=drift.w;
 st=vec2(uv.x,1.-uv.y);
 ink=leafInfo;
 vec2 q=position.xy;
 #ifdef CONTACT
   vec2 plane=turn(spin.x)*q;
   world=drift.xyz;
   world.y=.001;
   world.xz+=size*plane*1.49;
   // Indirect occlusion stays by the leaf. Low direct shadows trail the sun.
   world.xz-=sun.xz*min(.114,(drift.y+.0035)/max(.139,sun.y))*.49;
   ink.w=drift.y;
   norm=vec3(0.,1.,0.);
 #else
   float crease=leafInfo.z;
   float fold=crease*(q.x*q.x*4.1+.729*q.y*q.y)+.007*abs(q.x);
   float ripple=.0079*sin(28.*q.x+q.y)*q.y*q.y;
   vec3 local=vec3(q.x,fold+ripple,-q.y);
   vec3 n=vec3(-8.2*q.x*crease,1.,1.458*q.y*crease);
   vec3 d=rotateLeaf(local)*size;
   norm=normalize(rotateLeaf(n));
   world=drift.xyz+d;
   world.y=max(.0019,world.y+.0022+.0023*leafInfo.w);
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
`;var pd=`varying vec2 st;
varying vec3 norm;
varying vec3 world;
varying vec4 ink;
uniform sampler2D shoot;
void main(){
 if(length(world.xz)>9.19)discard;
 vec2 s=(st+vec2(3.,ink.x))*.25;
 #ifdef CONTACT
   if(ink.w>.118)discard;
   vec2 d=st-.5;
   float radius=dot(d,d);
   float center=exp(-radius*15.1);
   float core=texture2D(shoot,s,1.18).a;
   float a=min(.83,.669*center+.113*core)*exp(-ink.w*28.);
   gl_FragColor=vec4(0.,0.,0.,a);
 #else
   vec4 tex=texture2D(shoot,s,-.23);
   vec3 v=normalize(cameraPosition-world);
   float distanceToLens=distance(world,cameraPosition);
   float cutoff=.451+.47*(1.-smoothstep(.89,1.72,distanceToLens));
   if(tex.a<cutoff||distanceToLens<.83)discard;
   vec3 n=normalize(norm);
   if(dot(v,n)<0.)n=-n;
   float weight=shadow(world,n);
   float dry=smoothstep(.022,.136,world.y);
   vec3 base=linearizesRGB(tex.rgb)*mix(vec3(.755,.359,.167),vec3(1.229,1.212,.913),ink.y);
   if(ink.x>.5)base.g+=base.r*ink.w*ink.w*.187;
   base*=.722+dry*.34;
   float nl=dot(n,sun);
   vec3 r=reflect(-v,n);
   vec3 bright=vec3(.029);
   vec3 c=base*groundLight(n)*(.692+dry*.519);
   c+=weight*sunlight*base*(.12+.91*sat(nl)+.57*dry*sat(-nl))/PI;
   c+=weight*sunlight*lobe(n,v,sun,r,bright,.386+.168*dry,.015);
   c+=.051*probe(r,.34);
   gl_FragColor=vec4(finishColor(air(c,world)),1.);
   #include <colorspace_fragment>
 #endif
}
`;var Il={transparent:!0,depthWrite:!1,blending:ya,blendSrc:rs,blendDst:as,blendSrcAlpha:_a,blendDstAlpha:Ri,blendEquation:An};function md(i,e,t){let n=new Wo(t),s=()=>new Ti(new Float32Array(n.list.length*4),4),r=s().setUsage(vs),a=s().setUsage(vs),o=s(),c=(p=!1)=>{let g=new Ai,b=new Xt(1,1,p?1:4,p?1:3);g.index=b.index;for(let[x,y]of Object.entries(b.attributes))g.setAttribute(x,y);for(let[x,y]of Object.entries({drift:r,spin:a,leafInfo:o}))g.setAttribute(x,y);g.instanceCount=n.list.length;let m=new tt({uniforms:i.lights,defines:p?{CONTACT:1}:{},side:bt,vertexShader:fd,fragmentShader:pn+Ns+mn+pd,...p?Il:{}}),f=new ht(g,m);return f.frustumCulled=!1,f.renderOrder=p?60:4,i.scene.add(f),e.bath.excluded.push(f),f},l=c(!0),u=c();function h(){n.reset(),n.list.forEach((p,g)=>{o.setXYZW(g,1-p.fan,p.tint,p.curve,p.phase/(2*Math.PI))}),o.needsUpdate=!0}function d(){for(let p=0;p<n.list.length;p++){let g=n.list[p],b=g.rest?Math.min(1,g.rest/59):1;r.setXYZW(p,g.x,g.y,g.z,g.size*b);let m=Math.min(1,g.y/(.66*g.size));a.setXYZW(p,g.turn,g.tilt*m,g.bank*m,0)}a.needsUpdate=r.needsUpdate=!0}return h(),d(),{field:n,shade:l,leaves:u,reset:h,sample:d}}var gd=`attribute vec4 launch;
attribute vec4 grainInfo;
attribute vec4 contact;
uniform float ticks;
uniform vec2 frameSize;
varying vec2 sprite;
varying vec4 energy;
varying float height;
// Exact vertical displacement under constant gravity and linear damping.
vec3 fly(float age) {
 float drag=grainInfo.x;
 float u=(1.-exp(-drag*age))/drag;
 return launch.xyz*u+vec3(0.,(u-age)*9.81/drag,0.);
}
void main(){
 float seconds=(ticks-contact.w)/120.;
 float t=seconds-grainInfo.y;
 if(t<0.||t>=launch.w){
   gl_Position=vec4(-2.,-2.,0.,1.);
   return;
 }
 float f=t/launch.w;
 energy=vec4(1.-f,grainInfo.z,grainInfo.w,f);
 sprite=position.xy*2.;
 #ifdef BURST
   // The small impact glow is a plate aligned to the view. The origin
   // remains on the resolved point, even during camera movement.
   vec4 center=viewMatrix*vec4(contact.xyz,1.);
   center.xy+=sprite*launch.xy;
   center.z+=min(.044,-center.z*.017);
   height=contact.y;
   gl_Position=projectionMatrix*center;
 #else
   vec3 spot=contact.xyz;
   vec3 a=spot+fly(max(0.,t-.0168*(1.-f*.65)));
   vec3 b=spot+fly(t);
   float u=position.x+.5;
   height=mix(a.y,b.y,u);
   vec4 head=projectionMatrix*viewMatrix*vec4(b,1.);
   vec4 tail=projectionMatrix*viewMatrix*vec4(a,1.);
   vec2 dx=(head.xy/max(.01,head.w)-tail.xy/max(.01,tail.w))*frameSize;
   vec2 along=length(dx)>.00001?normalize(dx):vec2(1.,0.);
   vec2 across=vec2(-along.y,along.x);
   vec4 at=mix(tail,head,u);
   float px=clamp(grainInfo.w*frameSize.y/(max(1.,at.w)*757.),.78,2.43);
   vec2 offset=across*sprite.y*3.48*px+along*sprite.x*px;
   at.xy+=2.*at.w*offset/frameSize;
   gl_Position=at;
 #endif
}
`;var bd=`varying vec2 sprite;
varying vec4 energy;
varying float height;
void main(){
 if(height<.001)discard;
 float f=energy.x;
 vec3 fire;
 #ifdef BURST
   vec2 a=abs(sprite);
   float r=length(a);
   float halo=exp(-r*5.63)*(1.-smoothstep(.6,1.,r));
   float core=exp(-37.5*r);
   float spike=exp(-98.*a.y-5.3*a.x)+exp(-105.*a.x-10.52*a.y);
   vec3 center=mix(vec3(1.,.59,.234),vec3(.62,.82,1.),energy.z);
   fire=(center*(core*54.+spike*1.33)+vec3(1.,.371,.063)*halo*3.36)*f*f*f*energy.y;
 #else
   float along=smoothstep(-1.,-.18,sprite.x)*(1.-smoothstep(.614,1.,sprite.x));
   float s=sprite.y*sprite.y;
   float ray=exp(-s*22.)+.058*exp(-s*3.68);
   vec3 fresh=mix(vec3(1.,.62,.21),vec3(1.,.873,.646),energy.y);
   vec3 coal=vec3(1.,.134,.014);
   fire=mix(coal,fresh,f*f)*ray*along*f*(3.728+4.81*energy.y)*energy.z;
   fire*=smoothstep(0.,.091,energy.w);
 #endif
 gl_FragColor=vec4(finishColor(fire),1.);
 #include <colorspace_fragment>
}
`;function xd(i,e,t,n){let s=()=>new Ti(new Float32Array(n*4),4).setUsage(vs),r=s(),a=s(),o=s(),c=new Xt(1,1),l=new Ai;l.index=c.index;for(let[v,E]of Object.entries({...c.attributes,launch:r,grainInfo:a,contact:o}))l.setAttribute(v,E);l.instanceCount=n;let u=me(0),h=new tt({uniforms:{...i.lights,ticks:u,frameSize:me(e.bath.size)},defines:t==="glow"?{BURST:1}:{},side:bt,forceSinglePass:!0,vertexShader:gd,fragmentShader:pn+bd,...Il,blendSrc:Ri,blendDst:Ri}),d=new ht(l,h);d.visible=!1,d.frustumCulled=!1,d.renderOrder=71,i.scene.add(d);let p=0,g=0;function b(v,E,A,M){let C=p;p=(p+1)%n,o.setXYZW(C,...E,v),r.setXYZW(C,...A),a.setXYZW(C,...M),g=Math.max(g,v+120*(A[3]+M[1])),o.needsUpdate=r.needsUpdate=a.needsUpdate=!0}function m(){o.array.fill(0),r.array.fill(0),a.array.fill(0),a.needsUpdate=!0,p=g=0,d.visible=!1,r.needsUpdate=o.needsUpdate=!0}function f(v,E){d.visible=E&&v<g,u.value=v}function x(){return{next:p,stop:g,data:[r,a,o].map(v=>v.array.slice())}}function y(v){p=v.next,g=v.stop;for(let[E,A]of[r,a,o].entries())A.array.set(v.data[E]),A.needsUpdate=!0}return{mesh:d,sample:f,point:b,reset:m,save:x,restore:y}}function vd(i,e){let t=xd(i,e,"spray",228),n=xd(i,e,"glow",4),s=i.lights.heat,r=i.lights.ember,a=null;function o(){a=null,s.value.set(0,0,0),n.reset(),t.reset()}function c(d,p){let g=d.key==="parry",b=d.key==="blocked",m=d.key==="score";if(!g&&!b&&!m&&d.key!=="hit")return;let f=g?59:b?13:m?31:23,x=g?1:b?.41:.734,y=d.at,v=new D(0,0,1).applyQuaternion(p.weapon.q),E=new D(0,-1,0).applyQuaternion(p.weapon.q),A=v.clone().cross(E),M=Gi(844319+d.wall*691+d.attacker*147);for(let C=0;C<f;C++){let T=M()>.37?1:-1,w=new D().addScaledVector(E,(.21+M()*.91)*T).addScaledVector(A,(M()-.5)*(C%3===0?2.4:.87)).addScaledVector(v,(M()-.651)*1.62);w.y+=M()*.87,w.normalize().multiplyScalar((1.054+M()**1.274*7.4)*(.75+x*.25));let P=(.07+M()**1.78*.246)*(.49+x*.57),N=C%7?.006*M():.005+M()*.031,L=(.93+M()**1.52*2.38)*(.46+.62*x);t.point(d.wall,y,[w.x,w.y,w.z,P],[2.69+M()*5.1,N,M(),L])}n.point(d.wall,y,[.362*x,.261*x,0,g?.138:.098],[1,0,x,g?1:.183]),a={at:y,tick:d.wall,scale:x,parry:g}}function l(d,p=!0){if(n.sample(d,p),t.sample(d,p),s.value.set(0,0,0),!p||!a)return;let g=1-(d-a.tick)/(a.parry?16:12);if(g<=0)return;let{at:b,scale:m,parry:f}=a;r.value.fromArray(b),s.value.set(1,.59,f?.294:.139).multiplyScalar(3.71*m*g**3)}function u(){return{pulse:a,light:n.save(),spray:t.save()}}function h(d){a=d.pulse,n.restore(d.light),t.restore(d.spray)}return{strike:c,reset:o,sample:l,spray:t,light:n,save:u,restore:h}}function yd(i,e){let t=md(i,e),n=vd(i,e),s;function r(h){s=new ks(h),t.reset(),n.reset()}function a(h){t.field.advance();let{ready:d,lost:p,expired:g}=s.read(h,h.events,h.ordinal,h.clock.wall,0);if(p||g||t.field.ticks!==h.clock.wall)throw Error("Presentation missed a game update");for(let{event:b}of d)b.key==="foot"?t.field.plant(b):b.at&&n.strike(b,h.frames()[b.attacker]);return d}function o({flashes:h=!0}={}){n.sample(t.field.ticks,h),t.sample()}function c(){return{leaves:t.field.save(),forge:n.save()}}function l(h,d){s=new ks(h,h.ordinal),t.field.restore(d.leaves),n.restore(d.forge)}function u(h){s=new ks(h,h.ordinal)}return{reset:r,advance:a,sample:o,leaves:t,forge:n,save:c,restore:l,resume:u}}var Dl=i=>Object.assign(Object.create(Object.getPrototypeOf(i)),i);function _d(i){let e=n=>({...n,walk:Object.assign(Object.create(Object.getPrototypeOf(n.walk)),structuredClone(n.walk))}),t=Dl(i);return t.player=e(i.player),t.enemy=e(i.enemy),t.clock=Dl(i.clock),t.reply=Dl(i.reply),t.pendingFeet=i.pendingFeet.slice(),t.events=i.events.slice(),t.inputs=i.inputs.slice(),t}function wd(i,e){let t=i.clock.wall,n=i.inputs.at(-1);if(!n||n.wall<=e||t-n.wall>=74)return null;let s=i.events.findLast(o=>o.key==="command"&&o.wall-o.wait===n.wall&&(o.cmd===n.cmd||o.cmd==="counter"&&n.cmd==="slash"));if(s&&n.kept)return{tap:n.cmd,action:s.cmd,at:n.wall,began:s.wall,state:"started"};let r=i.reply.pending,a=n.kept&&r?.wall===n.wall&&r.value.cmd===n.cmd;return{tap:n.cmd,at:n.wall,state:a?"queued":"unused"}}var sx=["parry","hit","score","blocked","miss","short"],Md=120,rx=25,qo=class{constructor(e,t){this.fx=t,this.blocks=[],this.moments=[],this.start=this.end=e.clock.wall,this.interrupt=!1,this.checkpoint(e,{side:0,forward:0})}checkpoint(e,t){this.blocks.push({at:e.clock.wall,game:_d(e),axes:t,surface:this.fx?.save(),samples:[]}),this.blocks.length>rx&&(this.blocks.shift(),this.start=this.blocks[0].at,this.moments=this.moments.filter(n=>n.wall>=this.start))}append(e,t,n,s){if(this.end+1!==e.clock.wall)throw Error("Skipped a recorded tick");let r=this.blocks.at(-1);this.end++,r.samples.push({axes:n,edges:s,reset:this.interrupt}),this.interrupt=!1;for(let a=e.events.length-(e.ordinal-t);a<e.events.length;a++){let o=e.events[a];sx.includes(o.key)&&this.moments.push(o)}r.samples.length===Md&&this.checkpoint(e,n)}seek(e){let t=Math.max(this.start,Math.min(this.end,Math.round(e)));if(!Number.isSafeInteger(t))throw RangeError("Invalid review tick");let n=this.blocks[Math.floor((t-this.start)/Md)],s,r,a=this.view;for(a&&a.bout.clock.wall>=n.at&&a.bout.clock.wall<=t?(s=a.bout,r=a.axes):(s=_d(n.game),r=n.axes,this.fx?.restore(s,n.surface));s.clock.wall<t;){let o=n.samples[s.clock.wall-n.at];o.reset&&s.interrupt(),r=o.axes,s.step({...r,edges:o.edges}),this.fx?.advance(s)}return this.view={bout:s,axes:r},this.view}practiceStart(e){if(e.status==="fight")return{at:e.clock.wall,rewind:!1};let t=e.events.findLast(n=>n.key==="windup"&&n.wall>=this.start);return{at:t?.wall??this.start,rewind:!0,kind:t?.kind}}leave(e){this.view&&(this.seek(this.end),this.fx?.resume(e),this.view=null)}};function ax({key:i,move:e,age:t,hero:n,held:s,pending:r,dist:a,forward:o,side:c,incoming:l}){if(r!=="-")return!1;if(i==="slash"){let h=n==="answer"&&s<22;return(n==="-"||n==="answer")&&a<=(h?2.1:2.57)&&t<=xt[e].finish-33}if(n!=="-")return!1;if(i==="ward")return t>=39&&t<=77&&a<=2.4;let u=Math.hypot(o,c);return t>=66&&t<=107&&(u<=.23||o/u<=.8)&&a<=3&&Math.abs(l)<.42}function Sd(i,{forward:e=0,side:t=0}={}){let n=i.player,s=i.enemy,r=Er(s)?"slash":s.action==="cross"?"ward":s.action==="high"?"slip":null;return i.status!=="fight"||!r||s.hit?null:{key:r,move:s.action,age:s.age,hero:n.action||"-",held:n.age,pending:i.reply.pending?.value.cmd||"-",dist:ut(n,s),drift:n.vx*Math.cos(n.yaw)-n.vz*Math.sin(n.yaw),push:n.vx*Math.sin(n.yaw)+n.vz*Math.cos(n.yaw),forward:e,side:t,incoming:an(Ps(s,n)-s.yaw)}}function ox(i){let{key:e,hero:t,pending:n,age:s,dist:r,incoming:a,drift:o,push:c,side:l,forward:u}=i;if(e!=="slip")return ax(i)&&(e!=="slash"||r<=2.53);if(n!=="-"||t!=="-"||r>3||Math.abs(a)>=.42)return!1;let h=Math.hypot(u,l);if(h<=.23)return s>=(Math.hypot(o,c)<.001?65:66)&&s<=107;let d=u/h;return d<-.4?s>=59&&s<=108:d<=.5?s>=64&&s<=107:d<=.78?s>=65&&s<=105:d<=.92?s>=71&&s<=100:!1}function Td(i,e,t=.51){return e.key!=="slip"?ox(e):e.age>=56&&e.age<=115&&e.hero==="-"&&e.pending==="-"&&Zu(i,e)>=t}function Ed(i){let e=i.enemy,t=[];return e.action==="cross"&&e.age===54&&t.push("ward"),e.action==="high"&&e.age===85&&t.push("slip"),(e.action==="open"&&i.clock.wall===i.touch.wall+2||e.action==="high"&&e.age===136)&&t.push("slash"),{edges:t}}var Xo=class{constructor(e=120,t=60){if(![e,t].every(n=>Number.isSafeInteger(n)&&n>0))throw RangeError("Positive integer rate and batch size required");this.hz=e,this.maxSteps=t,this.tick=0,this.now=0,this.late=0,this.pending=[]}queue(e,t){if(!Number.isFinite(e)||e<0)throw RangeError("Invalid event time");let n=Math.ceil(e*this.hz/1e3-1e-9);if(!Number.isSafeInteger(n))throw RangeError("Input falls outside the supported tick range");n<this.tick&&this.late++;let s=Math.max(this.tick,n),r=this.pending.length;for(;r>0&&this.pending[r-1].at>s;)r--;return this.pending.splice(r,0,{at:s,value:t}),s}advance(e,t){if(!Number.isFinite(e)||e<this.now||typeof t!="function")throw RangeError("Expected ordered time and a tick callback");let n=e*this.hz/1e3,s=Math.floor(n+1e-9);if(!Number.isSafeInteger(s))throw RangeError("Time outside the supported tick range");this.now=e;let r=0;for(;this.tick<s&&r<this.maxSteps;){let a=[];for(;this.pending.length&&this.pending[0].at<=this.tick;)a.push(this.pending.shift().value);t(1/this.hz,a,this.tick),this.tick++,r++}return{count:r,backlog:s-this.tick,alpha:Math.max(0,Math.min(1,n-this.tick))}}};var jo=[{at:150,key:"ward",title:"Catch the side cut",text:"When Ember draws the blade across, parry once. Watch the two swords meet."},{at:185,key:"slash",title:"Answer the parry",text:"The blades caught. Cut now, while the guard is open. One touch earns a point."},{at:448,key:"slip",title:"Evade the overhead",text:"A high blade beats a parry. Tap Step with no direction to slip to the side."},{at:499,key:"slash",title:"Cut after the miss",text:"The swing fell short. Cut before Ember recovers."}],cx=[["duel","Duel","First to three touches"],["lesson","Learn","Four guided moves"],["practice","Practice","Repeat without losing"],["streak","Trial","Eight clean touches"],["watch","Watch","See one complete duel"]],lx={mix:void 0,cross:["cross"],high:["high"]};function hx(i){let e=[];for(let t=0;t<4;t++)i=Math.imul(i,1664525)+1013904223>>>0,e.push(...i>>>31?["cross","high"]:["high","cross"]);return e}function ux(i,e){let t=Sd(i,e);return t&&Td(i,t)?t.key:null}function Rr(i){let e=i.enemy;return i.status!=="fight"||e.hit?"":Er(e)?"opening":e.action==="cross"||e.action==="high"?e.action:""}var Ad=()=>({side:0,forward:0,edges:[]}),Yo=class{constructor(e="duel",{pattern:t="mix",seed:n=1,effects:s=null,from:r=null,record:a=!0}={}){if(!cx.some(c=>c[0]===e))throw RangeError("Unknown round");this.kind=e,this.seed=n,this.practice=e==="practice",this.lessonIndex=0,this.prompt=null;let o=e==="streak"?hx(n):this.practice?lx[t]:void 0;if(this.bout=new Tr({target:"inset",bend:!0,resist:"firm",grasp:!0,practice:this.practice,pattern:o}),e==="streak"&&(this.bout.player.hp=1),e==="streak"&&(this.bout.enemy.hp=8),e==="lesson"&&(this.bout.enemy.hp=2),this.marks=[this.bout.player.hp,this.bout.enemy.hp],this.effects=s,r){if(!this.practice||r.status!=="fight")throw Error("Choose a live moment to practise");this.bout=r,r.practice=!0,r.interrupt(),r.errors=r.touches=r.replies=0,r.player.hp=r.enemy.hp=3,s?.resume(r)}else s?.reset(this.bout);a&&(this.review=new qo(this.bout,s)),this.resetTime()}resetTime(){this.queue=new Xo(ui),this.time=0,this.alpha=1,this.axes=Ad(),this.left=0}pause(){this.guided||this.automatic||(this.bout.interrupt(),this.review&&(this.review.interrupt=!0),this.resetTime())}get complete(){return this.bout.status!=="fight"&&this.bout.resultAge>=119}get automatic(){return this.kind==="watch"}get guided(){return this.kind==="lesson"}record(e,t){if(this.guided||this.automatic||this.bout.status!=="fight")return;let n=Math.max(this.left,this.time+e);this.left=n,this.queue.queue(n,{...t,edges:[...t.edges]})}answer(e){return!this.prompt||this.prompt.key!==e?!1:(this.prompt=null,this.lessonIndex++,this.resetTime(),this.queue.queue(0,{...Ad(),edges:[e]}),!0)}get hint(){return this.guided?this.prompt?.key||null:ux(this.bout,this.axes)}advance(e,t=()=>{}){if(this.prompt||this.complete)return 0;let n=this.bout;this.time+=e;let s,r=0;do s=this.queue.advance(this.time,(a,o)=>{if(this.prompt||this.complete)return;let c={side:this.axes.side,forward:this.axes.forward,edges:[]};for(let{side:p,forward:g,edges:b}of o)c.side=p,c.forward=g,c.edges.push(...b);this.automatic&&(c=Ed(n));let{side:l=0,forward:u=0,edges:h=[]}=c;this.axes={side:l,forward:u};let d=n.ordinal;n.step(c),r++,this.effects?.advance(n),this.review?.append(n,d,this.axes,h),t(n,d),this.guided&&n.clock.wall===jo[this.lessonIndex]?.at&&(this.prompt=jo[this.lessonIndex])});while(s.backlog>0&&!this.complete&&!this.prompt);return this.alpha=this.prompt||this.complete||!this.queue.tick?1:s.alpha,r}};var Ie=i=>document.getElementById(i),Cd=(i,e=document)=>Array.from(e.querySelectorAll(i)),Pd=i=>`<svg class="icon" aria-hidden="true"><use href="marks.svg#${i}"></use></svg>`,Kt=(i,e)=>{i.textContent!==e&&(i.textContent=e)};function Jn(i,e){i.hidden=!e,e&&Kt(i,e)}var Ll=i=>Kt(Ie("status"),i),Rd;function Id(i){Ll(i),Jn(Ie("notice"),i),clearTimeout(Rd),Rd=setTimeout(()=>Ie("notice").hidden=!0,2600)}var Hi=(i,e,t)=>Math.min(t,Math.max(e,i));function Dd(i,e,t){i.querySelector("use")?.setAttribute("href","marks.svg#"+e),i.setAttribute("aria-label",t),i.title=t}var Os={ward:"Parry",slip:"Step",slash:"Cut"},dx={up:"Approach",down:"Back away",left:"Circle left",right:"Circle right"},T1={...Os,...dx};var fx={Space:"Space",ShiftLeft:"Shift",ShiftRight:"R Shift",Comma:",",Period:".",Slash:"/",BracketLeft:"[",BracketRight:"]",Minus:"\u2212",Equal:"=",Semicolon:";",Backslash:"\\",Quote:"'"},E1=[...Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ",i=>"Key"+i),...Array.from("0123456789").flatMap(i=>["Digit"+i,"Numpad"+i]),...Object.keys(fx)];var Ko={parry:"Parried",hit:"Hit taken",score:"Touch",blocked:"Guarded",miss:"Evaded",short:"Out of reach"},px={high:"Overhead",cross:"Side cut",opening:"Guard open"},mx={parry:"Blades clash",blocked:"Blade deflected",hit:"Armour struck",score:"Blade rings",miss:"Swing passes",short:"Cut misses"},Ld=(i,e,t,n,s)=>{let r=[i,e,s].join();n.dataset.score!==r&&(n.dataset.score=r,n.setAttribute("role","img"),n.setAttribute("aria-label",t+" scored "+i+(s?"":" of "+e)),s?n.innerHTML=`<b>${i} ${i===1?"point":"points"}</b>`:n.innerHTML=Array.from({length:e},(a,o)=>`<i class="${o<i?"lit":""}"></i>`).join(""))};function Fd(i){let{options:e,audio:t}=i,n=e.values,s=Ie("play"),r=Ie("hands"),a=Ie("coach"),o=Ie("answer"),c=Cd("#actions button"),l,u,h,d,p,g,b,m=M=>e.label(i.deviceName==="pad"?"pad":"keys",M),f=M=>`${Pd(M)}<span>${Os[M]}</span>${i.deviceName==="touch"?"":"<kbd>"+m(M)+"</kbd>"}`;function x(){l=u=h=d=p=b=g=null;for(let M of c)M.classList.remove("active");Ie("read").removeAttribute("data-event"),Jn(Ie("advice"),""),Jn(Ie("caption"),""),Jn(Ie("headline"),""),Ie("headline").removeAttribute("data-kind"),a.hidden=!0}function y(M){let C=i.deviceName,T=JSON.stringify([M.kind,C,i.touch,e.snapshot()]);if(T!==p){p=T,s.dataset.mode=M.kind,Ie("watchBar").hidden=!M.automatic,r.hidden=M.automatic||M.guided;for(let w of c)Kt(w.querySelector("kbd"),m(w.dataset.key));Ie("moveKeys").innerHTML=`<span>${C==="pad"?n.stick:["up","left","down","right"].map(w=>"<kbd>"+e.label("keys",w)+"</kbd>").join("")}</span>Move`,Jn(Ie("leftLabel"),{lesson:"Lesson",practice:"Practice",streak:"Trial",watch:"Watch"}[M.kind]||""),Jn(Ie("rightLabel"),M.automatic?"Demo":"You"),g=null,d=null}}function v(M){t.event(M),Ko[M.key]&&(l={text:Ko[M.key],key:M.key,end:M.wall+61});let C=mx[M.key]||(M.key==="windup"?M.kind==="high"?"Rising swish":"Low swish":"");C&&(u={text:C,end:M.wall+75})}function E(M){let C=M.bout,T=C.clock.wall,w=n.advice&&!M.guided&&!M.automatic,P=Rr(C),N=M.hint;Ld(C.touches,M.marks[1],"Heron",Ie("marksRight"),M.practice),Ld(C.errors,M.marks[0],"Ember",Ie("marksLeft"),M.practice),l?.end<=T&&(l=null),u?.end<=T&&(u=null),M.prompt?d!==M.prompt&&(d=M.prompt,Kt(Ie("lessonCount"),`Lesson \xB7 ${M.lessonIndex+1} / ${jo.length}`),Kt(Ie("lessonName"),d.title),Kt(Ie("lessonBody"),d.text),o.innerHTML=f(d.key),a.hidden=!1,Ll(d.title+". "+d.text+" "+Os[d.key]+" "+m(d.key))):(a.hidden=!0,d=null);let L=N&&C.number+"-"+N;L&&L!==h&&(t.signal(N),h=L);let U=w?N:null;if(g!==U){g=U,U&&(Ie("advice").innerHTML=f(U));for(let z of c)z.classList.toggle("active",z.dataset.key===U)}Ie("advice").hidden=!U;let V=(n.advice||M.guided||M.automatic)&&P?px[P]:"",G=C.status==="won"?"Heron wins":C.status==="lost"?"Ember wins":U?V:l?.text||V;Ie("read").hidden=!!M.prompt,Jn(Ie("headline"),G);let K=U?"hint":l?.key||P||"";if(b!==K&&(Ie("read").dataset.event=K,b=K),Jn(Ie("caption"),n.captions&&u?u.text:""),M.automatic){let z=Ie("watchBar").querySelector('[data-do="take"]');z.disabled=C.status!=="fight"}}function A(M,C,T){if(s.hidden)return null;let w=Ie("score").getBoundingClientRect().bottom,P=T.guided?a:T.automatic?Ie("watchBar"):r,N=P.hidden?0:C-P.getBoundingClientRect().top,L=Ie("read").hidden?0:Ie("read").getBoundingClientRect().height,U=C<480&&M>C?.22:.14;return[M/C<.9?.035:.055,Hi((w+(C<410?2:6))/C,.093,.234),M/C<.9?.035:.055,Hi((N+L+(C<410?6:8))/C,U,.55)]}return{reset:x,paint:E,controls:y,onEvent:v,margins:A}}var Cr=i=>(i/120).toFixed(2)+" s";function Nd(i,e,t){let n=Ie("cursor"),s=x=>Ie("review").querySelector('[data-do="'+x+'"]'),r=[.25,.5,1],a=0,o=!1,c=.5,l=null;function u(x){o=x,Dd(s("film"),x?"pause":"play",x?"Pause replay":"Play replay")}function h(x){let{review:y}=e();a=Hi(x,y.start,y.end),a===y.end&&u(!1);let v=Math.round(a),E=y.seek(v),A=E.bout;l=E,n.value=v;let M=y.moments.findLast(U=>U.wall<=v),C=wd(A,y.start),T=M&&v-M.wall<51?Ko[M.key]:"",w="";if(C){let U=Os[C.tap];if(C.state==="started"){let V=v-C.began,G=C.action==="counter"?"Counter":U;C.began>C.at&&V<30&&(!T||M.wall<C.began)?w=G+" \xB7 "+Cr(C.began-C.at)+" wait":w=V===0?G+" starts":G+" "+Cr(V)+" ago",V&&T==="Parried"&&U==="Parry"&&(w="Guard "+Cr(V)+" ago")}else w=U+(C.state==="queued"?" queued":" unused")}let P=[C?.began>M?.wall?"":T,w].filter(Boolean).join(" \xB7 ");Kt(Ie("moment"),P);let N=Cr(v-y.start)+" / "+Cr(y.end-y.start);Kt(Ie("tape"),N),Kt(Ie("ticker"),"Tick "+v),n.setAttribute("aria-valuetext",[N,P].filter(Boolean).join(" \xB7 "));let L=y.practiceStart(A);Kt(s("take").querySelector("span"),L.rewind?"Retry attack":"Take control"),s("take").title=L.rewind?"Practise the last exchange from tick "+L.at:"Practise from this moment",s("prev").disabled=!y.moments.some(U=>U.wall<v),s("next").disabled=!y.moments.some(U=>U.wall>v),t(!o)}function d(){u(!1);let{review:x}=e();n.min=x.start,n.max=x.end,Ie("dots").innerHTML=x.moments.map(y=>`<i data-key="${y.key}" style="left:${100*(y.wall-x.start)/(x.end-x.start)}%"></i>`).join(""),h(x.moments.at(-1)?.wall??x.end)}function p(x){u(!1),h(x)}n.addEventListener("input",()=>p(+n.value));function g(x){let{review:y}=e(),v=Math.round(a);x==="film"?(v===y.end&&h(y.start),u(!o)):x==="prev"?p(y.moments.findLast(E=>E.wall<v)?.wall??y.start):x==="next"?p(y.moments.find(E=>E.wall>v)?.wall??y.end):x==="rate"&&(c=r[(r.indexOf(c)+1)%r.length],Kt(s("rate"),c+"\xD7"))}function b(x){o&&h(a+x*c*.12)}function m(){u(!1)}function f(){m();let x=e();x.review.leave(x.bout),l=null,t(!0)}return{get now(){return l},get rolling(){return o},get at(){return a},get rate(){return c},review:d,seek:p,command:g,film:b,halt:m,leaveReview:f,reset(){l=null,o=!1}}}var Ud=["Both","Heron","Ember"];function kd(i,e,t,n){let s=new yt(37,1,.055,440),r=Ie("zoom"),a=Ie("rise"),o=Ie("blur"),c=Ie("lens"),l=Ie("photo").querySelector('[data-do="subject"]'),u=null,h,d=()=>{u&&(u.dist=+r.value/10,u.y=+a.value/15,u.blur=+o.value/10,t())};for(let x of[r,a,o])x.addEventListener("input",d);function p(x=0){let y=i().frames(),v=e(),[E,A]=y,M=y[x-1],C=M?.x??(E.x+A.x)/2,T=M?.z??(E.z+A.z)/2,w=M?1.4:1.1,P=v.position.clone().sub(new D(C,w,T)),N=M?M.yaw+.65:Math.atan2(P.x,P.z),L=M?.042:Math.asin(Hi(P.y/P.length(),-.85,.85)),U=M?Math.max(1.51,1.27*innerHeight/innerWidth):v.position.distanceTo(new D(C,w,T))*1.14;u={subject:x,x:C,z:T,y:w,angle:N,tilt:L,dist:U,blur:M?2.63:0},r.value=u.dist*10,a.value=u.y*15,o.value=u.blur*10,Kt(l,Ud[x]),d()}function g(x){let{x:y,y:v,z:E,angle:A,tilt:M,dist:C}=u,T=C*Math.cos(M);return s.position.set(y+T*Math.sin(A),v+C*Math.sin(M),E+T*Math.cos(A)),s.position.y<.151&&(s.position.y=.151),s.lookAt(y,v,E),s.aspect=x,s.updateProjectionMatrix(),s.updateMatrixWorld(),s}function b(x,y){u&&(u.angle-=x,u.tilt=Hi(u.tilt+y,-.48,1.31),t())}let m=x=>b(x==="left"?-.092:x==="right"?.092:0,x==="up"?.075:x==="down"?-.075:0);c.addEventListener("pointerdown",x=>{x.preventDefault(),!h&&(c.setPointerCapture(x.pointerId),h={id:x.pointerId,x:x.clientX,y:x.clientY})}),c.addEventListener("pointermove",x=>{if(x.pointerId!==h?.id)return;let y=4.5/Math.min(innerWidth,innerHeight);b((x.clientX-h.x)*y,(x.clientY-h.y)*y),h.x=x.clientX,h.y=x.clientY}),c.addEventListener("lostpointercapture",()=>h=null),c.addEventListener("wheel",x=>{x.preventDefault(),r.value=Number(r.value)+Math.sign(x.deltaY)*3,d()},{passive:!1});function f(x){if(x==="resetShot")p();else if(x==="subject")p((u.subject+1)%Ud.length);else if(x==="save")try{n()}catch{Id("Could not save the image.")}}return{get shot(){return u},eye:g,pan:m,rotate:b,command:f,photo:()=>p(),leavePhoto(){u=h=null,t(!0)}}}var Od=120,zd=()=>new Promise(i=>requestAnimationFrame(i)),gx={Detail:{pixels:2654208,samples:4,reflection:.62},Balanced:{pixels:1485e3,samples:2,reflection:.385},Light:{pixels:72e4,samples:0,reflection:0}},Jo=i=>Math.round(i*1e3)/1e3;function Bd({x:i,z:e,yaw:t,hp:n,action:s,age:r}){return{x:Jo(i),z:Jo(e),yaw:Jo(t),hp:n,action:s||"idle",age:r}}var bx=["Light","Balanced","Detail"];async function Y1(i,e){let t=Ie("court"),n=i.options.values;if(!window.WebGL2RenderingContext)throw Error("WebGL 2 unavailable");let s=new URL("gear/",location.href),r=1;s.loaded=()=>{r++,e(r,r<=6?"Dressing the guards":r<23?"Opening the court":"Lighting the garden")};let a=await id(t,s,"guards","wrap"),{renderer:o,director:c,lights:l}=a;o.debug.onShaderError=()=>{throw Error("Unable to compile a material")};let u=o.getContext(),h=u.getExtension("WEBGL_debug_renderer_info"),d=h&&/llvmpipe|swiftshader|software|microsoft basic/i.test(u.getParameter(h.UNMASKED_RENDERER_WEBGL)),p=matchMedia("(pointer:coarse)").matches||navigator.deviceMemory<4,g=n.scenery==="Small"||n.scenery==="Auto"&&(d||p),b=g?"Small":"Full";g&&(s.small=new URL("small/",location.href));async function m(){if(!g)return;let Z=await fetch(new URL("caster.bin",s.small));if(!Z.ok)throw Error("Could not open the shadow model");a.cast.proxy=await Nu(await Z.arrayBuffer(),a.figures[0].costume.mesh.geometry)}let[,f]=await Promise.all([m(),ud(a,s,{bed:!0,atlas:d||p?2048:4096})]),x=yd(a,f),{bath:y}=f,v=Fd(i),E=Nd(i,()=>M,xe),A=kd(ae,()=>c.camera,xe,rt),M=null,C="mix",T=!0,w=!0,P=0,N=!0,L=null,U=0,V=0,G=d||p?0:2,K=1,z=0,Q=0;function ee(){(innerWidth!==z||innerHeight!==Q)&&xe(!0)}function ae(){return E.now?.bout||M.bout}function xe(Z=!1){w=!0,Z&&(T=N=!0)}function Fe(){M&&v.controls(M),N=!0,xe(!0)}function Ge(){A.leavePhoto(),E.reset(),v.reset(),delete Ie("play").dataset.mode,M=null}function Oe(Z,ie="mix",Ce=!1){C=ie;let he=Ce?Ce.rewind?M.review.seek(Ce.at).bout:ae():null;Z==="streak"&&(K=Math.random()*4294967296>>>0),Ge(),M=new Yo(Z,{pattern:C,seed:K,effects:x,from:he}),c.range=0,V=U=0,P=0,Fe()}function X(Z,ie){if(!M)return!1;if(M.guided){if(M.prompt&&ie.edges.some(Ce=>M.answer(Ce)))return xe(),!0}else M.record(Z,ie);return!1}function q(Z,ie){let Ce=Z.events.length-(Z.ordinal-ie);for(let he=Ce;he<Z.events.length;he++)v.onEvent(Z.events[he])}function oe(){M.pause(),V=U=0}function Ae(Z){n.level!=="Auto"||Z<=0||Z>158||M.prompt||(U+=Z,V++,V>=54&&(U/V>26&&G>0&&(G--,xe()),U=V=0))}function ve(Z){if(Ae(Z),M.prompt)return;let ie=!!M.prompt;P=Z*i.pace/1e3,M.advance(Z*i.pace,q),ie!==!!M.prompt&&(N=!0),xe(),M.complete&&(I(),i.result())}function He(Z,ie){let Ce=n.level==="Auto"?bx[G]:n.level,he=gx[Ce],Ue=d&&n.level==="Auto"?213200:he.pixels,dt=Math.min(window.devicePixelRatio||1,Math.sqrt(Ue/(Z*ie)),o.capabilities.maxTextureSize/Math.max(Z,ie)),nt=Math.max(1,Math.round(Z*dt)),R=Math.max(1,Math.round(ie*dt));if(L!==Ce){let _=Math.min(he.samples,o.capabilities.maxSamples);y.eye.samples!==_&&(y.eye.dispose(),y.eye.samples=_),y.ratio=he.reflection,y.settle.value=_>=4?.33:_>=2?.405:.47;for(let B of a.figures)B.costume.uniforms.coarse.value=1;l.polish.value=+!!he.reflection,y.glare.value=Ce==="Light"?.053:.17,L=Ce}(t.width!==nt||t.height!==R)&&o.setSize(nt,R,!1)}function Tt(Z,ie){if(i.page==="review"){let Ce=Ie("review").querySelector(".timeline").getBoundingClientRect();return[.04,.113,.04,Math.min(.39,(ie-Ce.top+8)/ie)]}return v.margins(Z,ie,M)||c.margins}function I(){if(!M||!w)return;let Z=innerWidth,ie=innerHeight;if(!Z||!ie)return;z=Z,Q=ie,He(Z,ie);let Ce=A.shot,he=ae(),Ue=E.now?he.frames():he.image(M.alpha);i.page==="play"&&v.paint(M),N&&!Ce&&(c.margins=Tt(Z,ie),Fu(c,ie,Z/ie),N=!1);let dt=Ce?A.eye(Z/ie):c.frame(Ue,E.now?1/Od:P,Z/ie,T);a.set(Ue,he.clock.wall/Od);let nt=+(n.outline&&!Ce&&["cross","high"].includes(Rr(he)));a.figures[1].costume.uniforms.markBlade.value=nt,y.keyline.value=nt,y.dof.value.set(Ce?.dist??4,Ce?.blur??0,1),l.wind.value=i.reduced?0:1,x.leaves.leaves.visible=x.leaves.shade.visible=!i.reduced,x.sample({flashes:i.sparks}),f.draw(dt),T=w=!1}function rt(){xe(),I();let Z=document.createElement("a");Z.download="lacquer-court-"+ae().clock.wall+".png",Z.href=t.toDataURL("image/png"),Z.click()}function Ne(){if(!M)return{};let Z=ae();return{mode:M.kind,pattern:C,axes:"Metres, Y up, +Z towards the starting blue side. Yaw from +Z in radians. W approaches Ember. A and D circle. 120 ticks/s.",tick:Z.clock.wall,action:Z.clock.action,held:Z.clock.remaining,blue:Bd(Z.player),red:Bd(Z.enemy),status:Z.status,score:[Z.touches,Z.errors],parries:Z.replies,attack:Rr(Z),prompt:M.prompt,lesson:M.lessonIndex,cue:i.page==="play"&&(M.guided||n.advice)?M.hint:null,input:Z.inputs.at(-1),last:Z.events.slice(-3).map(({wall:ie,key:Ce,cmd:he})=>({wall:ie,key:Ce,cmd:he})),axesInput:E.now?.axes??M.axes,tape:{start:M.review.start,end:M.review.end,view:E.now?.bout.clock.wall??null,events:M.review.moments.map(({wall:ie,key:Ce})=>[ie,Ce]),playing:E.rolling,rate:E.rate},photo:A.shot,video:{scenery:b,profile:L,software:!!d,size:[t.width,t.height],margins:c.margins,range:Jo(c.range),sparks:i.sparks,outline:!!y.keyline.value}}}return e(23,"Lighting the garden"),await zd(),Oe("duel"),I(),Ge(),e(24,"Ready"),await zd(),{scenery:b,get round(){return M},get pattern(){return C},change:Fe,verifySize:ee,dirty:xe,render:I,advance:ve,send:X,start:Oe,close:Ge,pause:oe,state:Ne,practiceStart:()=>M.review.practiceStart(ae()),review:E.review,film:E.film,halt:E.halt,leaveReview:E.leaveReview,photo:A.photo,pan:A.pan,rotate:A.rotate,leavePhoto:A.leavePhoto,command(Z){A.shot?A.command(Z):E.command(Z)}}}export{Y1 as create};
