// Geometry is pulled by corner index. This keeps source positions lossless and
// lets the overlay measure distances to the three edges of a projected face.
export const surface = `#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;
uniform usampler2D points, corners;
uniform vec3 eye, right, up, forward;
uniform vec4 camera;
out vec3 edges, normal;
flat out uint groupId;
flat out vec4 plane;
ivec2 at(int i){return ivec2(i&2047,i>>11);}
vec3 pointAt(int i){
 uint v=texelFetch(corners,at(i),0).r;
 return uintBitsToFloat(texelFetch(points,at(int(v)),0).xyz);
}
void main(){
  uint k=texelFetch(corners,at(gl_VertexID),0).r;
  uvec4 p=texelFetch(points,at(int(k)),0);
  groupId=p.w&1023u;
  vec2 s=vec2((p.w>>10u)&2047u,p.w>>21u)/2047.*2.-1.;
  vec3 n=vec3(s,1.-abs(s.x)-abs(s.y));
  n.xy-=sign(n.xy)*max(0.,-n.z);
  n=normalize(n);
  normal=vec3(dot(right,n),dot(up,n),-dot(forward,n));
  vec3 offset=uintBitsToFloat(p.xyz)-eye;
  float z=dot(forward,offset);
  gl_Position=vec4(dot(right,offset)*camera.x,dot(up,offset)*camera.y,z*camera.z+camera.w,z);
  int index=gl_VertexID%3;
  edges=vec3(index==0,index==1,index==2)*z;
#if DEPTH_PATH==2
  int first=gl_VertexID-index;
  vec3 a=pointAt(first);
  vec3 face=cross(pointAt(first+1)-a,pointAt(first+2)-a);
  plane=vec4(dot(right,face),dot(up,face),dot(forward,face),dot(a-eye,face));
#endif
}
`
export const store = `#version 300 es
precision highp float;
precision highp int;
in vec3 edges, normal;
flat in uint groupId;
flat in vec4 plane;
uniform vec4 camera;
uniform vec2 size;
out vec4 frag;

void main(){
  // Store z / (1 + z) to spread precision across the counter.
#if DEPTH_PATH==2
  // Intersect the current ray with the face before quantizing its depth.
  vec3 ray=vec3((gl_FragCoord.xy/size*2.-1.)/camera.xy,1.);
  float invDepth=dot(ray,plane.xyz)/plane.w;
  if(!(invDepth>.01666&&invDepth<83.34))invDepth=gl_FragCoord.w;
  gl_FragDepth=1./(1.+invDepth);
#elif DEPTH_PATH==1
  gl_FragDepth=1./(1.+gl_FragCoord.w);
#endif
  vec3 a=edges*gl_FragCoord.w;
  vec3 d=abs(a)*inversesqrt(max(vec3(1.e-16),dFdx(a)*dFdx(a)+dFdy(a)*dFdy(a)));
  float line=1.-smoothstep(.03,1.03,min(d.x,min(d.y,d.z)));
  vec3 n=normal/max(1.e-6,dot(abs(normal),vec3(1.)));
  vec2 oct=n.z<0.?(1.-abs(n.yx))*mix(vec2(1.),vec2(-1.),lessThan(n.xy,vec2(0.))):n.xy;
  frag=vec4(oct*.5+.5,float(groupId&255u)/255.,float((groupId>>8u)+4u*uint(round(line*63.)))/255.);
}
`

export const screen = `#version 300 es
precision highp float;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(p*2.-1.,0.,1.);
}
`

export const reveal = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D aData, aDepth, bData, bDepth, refData, refDepth;
uniform vec2 size;
uniform vec4 camera;
uniform int mode, focusId, quality;
uniform float cut;
out vec4 frag;

#if DEPTH_PATH==0
float linearDepth(float d){return camera.w/((2.*d-1.)-camera.z);}
#else
float linearDepth(float d){return d/max(1./64.,1.-d);}
#endif
vec3 ray(vec2 uv){return vec3((uv*2.-1.)/camera.xy,-1.);}
int tag(vec4 q){return int(round(q.b*255.))+256*(int(round(q.a*255.))&3);}
vec3 normalAt(vec2 s){
  vec2 p=s*2.-1.;
  vec3 n=vec3(p,1.-abs(p.x)-abs(p.y));
  n.xy-=sign(n.xy)*max(0.,-n.z);
  return normalize(n);
}
float visibility(sampler2D depth,vec2 uv,vec3 pos,vec3 n){
  vec2 delta;
  float g=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float angle=g*6.2831853;
  delta=vec2(cos(angle),sin(angle));
  float v=0.;
  float reach=clamp(-pos.z*.11,.019,.13);
  float radius=clamp(size.x*camera.x*reach/max(.002,-pos.z)*.5,3.,180.);
  int taps=quality==0?10:30;
  for(int i=0;i<30;++i){
    if(i>=taps)break;
    float a=(float(i)+.8)/float(taps);
    vec2 st=clamp(uv+delta*(1.15+a*a*radius)/size,.5/size,1.-.5/size);
    vec3 diff=ray(st)*linearDepth(texture(depth,st).x)-pos;
    float lengthSq=dot(diff,diff);
    float d=dot(n,diff)*inversesqrt(max(1.e-12,lengthSq));
    v+=max(0.,d-.051)*(1.-smoothstep(0.,reach*reach,lengthSq));
    delta=mat2(-.73737,.67549,-.67549,-.73737)*delta;
  }
  return exp2(-4.8*v/float(taps));
}
float glow(vec3 r,vec3 c,float w){return pow(max(dot(r,normalize(c)),0.),w);}

vec3 look(sampler2D data,sampler2D depth,vec2 uv){
  vec4 q=texture(data,uv);
  int id=tag(q);
  vec3 dir=ray(uv);
  vec3 eye=-normalize(dir);
  vec3 n=normalAt(q.rg);
  if(dot(eye,n)<0.)n=-n;
  vec3 pos=linearDepth(texture(depth,uv).x)*dir;
  vec3 base=vec3(.062,.087,.093)+.038*uv.y;
  bool activePart=focusId==id&&id!=0;
  float line=float(int(round(q.a*255.))>>2)/63.;
  if(mode==2){
    int original=tag(texture(refData,uv));
    float first=linearDepth(texture(refDepth,uv).x);
    bool changed=original!=id;
    bool beyond=abs(first+pos.z)*length(dir)>.0005;
    vec3 value=id==0?base:vec3(.11,.14,.166)+.142*max(0.,dot(n,normalize(vec3(-.45,.7,.57))));
    if(changed)value=vec3(1.,.503,.15);
    else if(id!=0&&beyond)value=vec3(.296,.779,1.);
    return activePart?value+vec3(.1,.07,.05):value;
  }
  if(id==0)return base;
  vec3 r=reflect(-eye,n);
  float fresnel=pow(1.-clamp(dot(n,eye),0.,1.),3.);
  float key=dot(n,normalize(vec3(-.68,.71,.48)));
  float warmth=clamp(key*.61+.43,.0,1.);
  float sky=clamp(.54+.46*n.y,0.,1.);
  float edge=glow(r,vec3(1.,.41,-.24),7.)+glow(r,vec3(-.73,.8,-.49),12.);
  float gloss=.85*glow(r,vec3(-.66,.92,.43),9.)+.32*glow(r,vec3(.9,-.43,.2),17.);
  float ao=visibility(depth,uv,pos,n);
  vec3 diffuse=mix(vec3(.125,.174,.184),vec3(.61,.64,.59),sky)*.55+vec3(.75,.56,.38)*warmth;
  vec3 paint=diffuse*ao+.32*edge*vec3(.52,.72,.78)+.31*gloss*ao;
  paint+=fresnel*vec3(.21,.22,.21)*ao;
  if(mode==1){
    vec3 inside=(.18*diffuse+vec3(.029,.079,.097))*ao+gloss*.043;
    vec3 ink=mix(vec3(.44,.59,.63),vec3(.99,.776,.532),warmth)*(.24+.76*ao);
    paint=mix(inside,ink,line*.91);
  }
  if(focusId!=0){
    if(activePart)paint=(.65*paint+.28)*vec3(1.42,.72,.27)+vec3(.16,.023,0.);
    else paint=mix(paint,vec3(dot(paint,vec3(.25,.6,.15)))*vec3(.49,.57,.63),.71);
  }
  return paint;
}
void main(){
  vec2 uv=gl_FragCoord.xy/size;
  vec3 rgb;
  if(uv.x<cut)rgb=look(aData,aDepth,uv);
  else rgb=look(bData,bDepth,uv);
  float shade=1.-.09*dot(uv-.5,uv-.5);
  frag=vec4(clamp(rgb*shade,0.,1.),1.);
}
`
