uniform highp sampler2D lightMap;
uniform sampler2D floorShade;
uniform mat4 lightVP;
uniform vec3 sun;
uniform vec2 texel;
uniform vec3 cab;
varying vec3 place,normalW,albedo,localP;
varying vec2 st,finish;

const float PI=3.14159265;
float sat(float t){return clamp(t,0.,1.);}
float hash(vec2 p){
 vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+31.32);
 return fract((a.x+a.y)*a.z);
}
float grain(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float visibility(vec3 p,vec3 n){
 vec4 lp=lightVP*vec4(p+n*.0028+sun*.0015,1.);
 vec3 m=lp.xyz/lp.w*.5+.5;
 if(any(lessThan(m,vec3(.0)))||any(greaterThan(m,vec3(1.))))return 1.;
 float lit=0.;
 vec2 k=vec2(.74,.54);
 float dz=.00011;
 for(int i=0;i<10;i++){
  float b=sqrt(float(i)+.5)*.52;
  lit+=step(m.z-dz,textureLod(lightMap,m.xy+k*texel*b,0.).x);
  k=mat2(-.73737,-.67549,.67549,-.73737)*k;
 }
 return lit*.1;
}

void main(){
 vec3 p=place, view=normalize(cameraPosition-p);
 vec3 n=normalize(normalW);
 if(!gl_FrontFacing)n=-n;
 vec3 diffuse=albedo;
 float rough=.37,metal=.065,glow=0.,trans=0.;
 int k=int(finish.x+.2);
 vec2 q=localP.xz + localP.y*vec2(.47,.93);
 float pore=(grain(q*275.)-.5)*(1.-smoothstep(.002,.009,length(fwidth(q))));
 float cloud=grain(q*6.)-.5;
 float detail=1.-smoothstep(.001,.007,length(fwidth(q)));
 float ao=finish.y;
 if(k==0){ // enamel
  diffuse*=1.+cloud*.07+pore*.14;
  rough=.32+.06*pore;
  metal=.12;
 }else if(k==1 || k==8){ // brass or steel
  rough=.29+pore*.12+cloud*.18;
  metal=k==1?.82:.62;
  diffuse*=1.1+.3*pore+.29*cloud;
 }else if(k==2){ // board
  float g=grain(vec2(localP.x*2.+localP.z*2.8,localP.y*175.+cloud*2.));
  diffuse*=.83+.31*g+.23*pore+.2*cloud;
  rough=.58;
 }else if(k==3){ // rind
  vec2 h=q*168.;
  vec2 d=vec2(grain(h+vec2(.4,0)),grain(h+vec2(0,.4)))-grain(h);
  n=normalize(n+vec3(d.x,d.y,d.x)*.42*detail);
  diffuse*=.9+.2*grain(q*54.)+pore*.13;
  rough=.44;
  metal=0.;
  trans=.175;
 }else if(k==4){ // waxy leaf
  float axis=abs(st.x-.5);
  float spread=fwidth(axis);
  float v=st.y-axis*(.24-.10*st.y);
  float vein=abs(fract(v*9.+.5)-.5);
  float stripe=(1.-smoothstep(.01,.022+spread,axis))*.72+
    .24*(1.-smoothstep(.01,.07+spread,vein));
  diffuse=mix(diffuse,vec3(.34,.39,.072),min(.86,stripe*(1.-smoothstep(.01,.065,spread))));
  diffuse*=1.+pore*.16;
  trans=.54;
  rough=.38;
 }else if(k==5){ // tiled stone
  float carpet=grain(localP.xz*23.+cloud);
  diffuse*=.92+.24*carpet+pore*.29+cloud*.39;
  rough=.55+cloud*.36;
  n=normalize(n+vec3(fwidth(q.x),0.,pore)*.038);
 }else if(k==6){
  rough=.76;
  metal=0.;
  diffuse*=1.+pore*.33;
 }else if(k==7){
  glow=4.0;
  metal=.06;
  rough=.24;
 }else if(k==9){
  float fleck=grain(q*91.);
  diffuse*=1.+.18*pore+cloud*.18-.23*smoothstep(.81,.97,fleck)*detail;
  rough=.25+cloud*.09+pore*.06;
  if(abs(p.x)>1.2){
   ao*=.42+.58*smoothstep(0.,.15,p.y);
   diffuse*=.80+.20*smoothstep(.04,.22,p.y);
  }
 }else if(k==10){
  diffuse*=1.+.16*cloud+.26*pore;
  rough=.78;
 }else if(k==11){
  gl_FragColor=vec4(diffuse,1.);
  return;
 }else if(k==12){
  glow=.59;
  rough=.74;
 }
 float ndl=dot(n,sun),ndv=max(0.,dot(n,view));
 float shadow=visibility(p,n*(ndl<0.?-1.:1.));
 float nv=max(.025,ndv);
 vec3 h=normalize(view+sun);
 float nh=sat(dot(n,h));
 float vh=sat(dot(view,h));
 float nl=sat(ndl);
 vec3 f0=mix(vec3(.041),diffuse,metal);
 float a=max(.018,rough*rough),a2=a*a;
 float D=a2/(PI*pow(nh*nh*(a2-1.)+1.,2.));
 float vis=.5/max(.0001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
 vec3 specular=F*D*vis;
 vec3 brdf=(1.-F)*diffuse*(1.-metal)/PI+specular;
 vec3 L=vec3(8.2,6.57,4.23);
 vec3 direct=brdf*(L*nl*shadow);
 float e=.5+.5*n.y;
 vec3 ambient=mix(vec3(.26,.194,.149),vec3(.44,.601,.708),e);
 // Warm bounce from the central walk and a cooler roof.
 float lift=exp(-1.5*max(p.y,0.));
 ambient+=vec3(.201,.118,.059)*(1.-e)*lift;
 ambient*=.88+.12*smoothstep(0.,1.,p.y);
 vec3 refl=reflect(-view,n);
 float fres=pow(1.-nv,5.);
 vec3 Fsky=f0+(.86-f0)*fres;
 float arch=smoothstep(.52-.75*rough,.66+.75*rough,refl.y);
 vec3 sky=mix(vec3(.13,.13,.11),vec3(.73,.91,1.06),arch);
 sky+=vec3(1.25,.94,.51)*pow(sat(refl.y*.38-refl.x*.8-refl.z*.44),6.);
 sky*=.62+.38*shadow;
 float litLeaf=trans*sat(-ndl)*shadow;
 vec3 back=diffuse*vec3(2.28,1.81,.44)*litLeaf;
 vec3 body=diffuse*ambient*(1.-metal*.86)+sky*Fsky*(1.-rough*.73);
 if(k==5){
  vec2 v=(p.xz-cab.xz)/vec2(.42,.50);
  float under=exp(-1.13*dot(v,v));
  vec2 w=(abs(p.xz-cab.xz)-vec2(.31,.235))/vec2(.096,.081);
  float border=max(0.,2.54-abs(p.x));
  float wall=length(vec2(max(0.,.71-abs(p.x)),p.z));
  float foot=length(vec2(abs(p.x)-.922,p.z-.1));
  ao*=texture2D(floorShade,(p.xz+vec2(4.,9.))/vec2(8.,16.)).r;
  ao*=.28+.72*smoothstep(-.03,.24,min(wall,border));
  ao*=.21+.79*smoothstep(.186,.363,foot);
  ao*=1.-.66*under;
  ao*=1.-.73*exp(-dot(w,w));
 }
 if(k==10 && p.y<.3)ao*=.32+.68*smoothstep(0.,.184,p.y);
 vec3 color=direct+(body+back)*ao+glow*diffuse;
 float distanceEye=length(cameraPosition-p);
 float haze=1.-exp(-.00275*max(distanceEye-1.,0.)*(1.+max(0.,distanceEye-4.)*.17));
 color=mix(color,vec3(1.21,1.36,1.20),haze);
 gl_FragColor=vec4(max(color,vec3(0.)),1.);
}
