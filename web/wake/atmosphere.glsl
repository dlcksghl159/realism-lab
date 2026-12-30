// Artist-tuned linear light with a common film shoulder across all passes.
vec3 displayRGB(vec3 c, vec2 frag){
 c=max(c,vec3(.0));
 c=c/(.96+.82*c);
 vec3 rgb=pow(c,vec3(.506));
 float l=dot(rgb,vec3(.23,.65,.12));
 rgb=mix(vec3(l),rgb,1.12);
 rgb=(rgb-.48)*1.12+.48;
 rgb+=vec3(-.019,.009,.022)*(1.-smoothstep(.065,.7,l));
 float grain=textureLod(seeds,(frag+vec2(.5))*(1./256.),0.).g;
 vec3 edge=vec3(.004,.006,.01);
 return clamp(rgb*1.022+edge+(grain-.5)*.017,0.,1.);
}
float fbm(vec2 p) {
  const mat2 turn=mat2(1.68,1.24,-1.24,1.68);
  #ifdef ECONOMY
  return .67*noise2(p)+.33*noise2(turn*p+13.1);
  #else
  float f=.56*noise2(p);
  p=turn*p+13.1; f+=.277*noise2(p);
  p=turn*p; f+=.118*noise2(p);
  p=turn*p; return f+.045*noise2(p);
  #endif
}
vec3 skyLight(vec3 v){
  float h=max(.0,v.y);
  float distSun=length(v-sun);
  float side=smoothstep(.02,.91,distSun);
  float near=exp(-distSun*5.4);
  vec3 low=mix(vec3(1.38,.683,.29),vec3(.57,.57,.61),side);
  vec3 mid=mix(vec3(.83,.569,.431),vec3(.42,.539,.668),side);
  vec3 high=vec3(.072,.187,.316);
  vec3 c=mix(low,mid,1.-exp(-h*9.));
  c=mix(c,high,1.-exp(-h*6.15));
  c+=vec3(1.17,.546,.118)*near+vec3(1.02,.44,.137)*exp(-distSun*21.);
  return c;
}
vec3 fogLight(vec3 v){
  float w=sat(dot(normalize(v.xz),normalize(sun.xz)));
  vec3 air=mix(vec3(.27,.373,.413),vec3(.441,.386,.336),pow(w,5.));
  air+=vec3(.735,.341,.116)*exp(-length(v.xz-sun.xz)*7.6);
  return air;
}
float gust(float n) {return sin(6.2831853*n)*.5+.5;}
vec3 cloudSky(vec3 d){
 vec3 c=skyLight(d);
 float k=length(d-sun);
 vec2 s=d.xz/(max(0.,d.y)+.112);
 s+=vec2(.023*gust(time*.125),-.016*gust(time*.125+.18));
 vec2 v=vec2(s.x*1.4,s.y*.84);
 float base=fbm(v*1.17+56.98);
 float cloud=fbm(v*3.35+8.*base*.21);
 float detailA=noise2(v*vec2(13.,31.)+2.*cloud);
 float f=base*.7+cloud*.27+detailA*.03;
 float curtain=smoothstep(.407,.71,f);
 float rim=smoothstep(.345,.424,f)*(1.-curtain);
 float glow=exp(-k*3.2);
 vec3 shade=vec3(.181,.226,.289)+vec3(.413,.196,.109)*glow;
 c=mix(c,shade,curtain*.79*smoothstep(.012,.112,d.y));
 c+=vec3(1.,.54,.23)*rim*glow*.48;
 // Bands of high haze break up the direct glow.
 float gauze=fbm(vec2(4.*d.x+8.,d.y*69.))+.06*noise2(d.xy*91.);
 c+=vec3(2.05,1.28,.35)*exp(-k*12.)*(.62+.68*(1.-curtain));
 float disc=1.-smoothstep(.0145,.0169,k);
 c+=vec3(19.,10.,3.82)*disc*(1.17-.7*gauze);
 c*=mix(1.,.81+gauze*.28,glow);
 return c;
}
// Distant rock strata. These are part of the horizon, well behind the
// modelled island. Use height above the horizon, not a camera-space mask.
vec3 horizon(vec3 c, vec3 v) {
  float x=atan(v.x,-v.z);
  float sky=length(v-sun);
  float space=smoothstep(.01,.56,abs(x-.06));
  for(int i=0;i<4;i++){
    float a=float(i);
    float u=x*(5.7+a*1.4)+11.12*a;
    float rocky=fbm(vec2(u*1.06,89.+a*13.1));
    float ledge=noise2(vec2(u*34.,a*12.444));
    float summit=(.124-.018*a)*(.41+space*.96);
    float h=(rocky*1.4-.25+ledge*.076)*summit-.009*a-.007;
    h-=.034*exp(-sq((x+.011)*6.6));
    vec3 dusk=mix(vec3(.19,.235,.277),vec3(.05,.102,.131),a*.301);
    float mist=.16+.21*(3.-a)+.22*sat(1.-v.y*18.);
    vec3 rock=mix(dusk,fogLight(v),mist);
    rock+=vec3(.61,.331,.138)*exp(-sky*6.3)*(1.-a*.181);
    c=mix(c,rock,1.-smoothstep(h-.0027,h+.0032,v.y));
  }
  return c;
}
uniform sampler2D shadowMap;
float shadowAt(vec3 p, vec3 normal) {
 #ifdef SIMPLE_SHADOW
 return 1.;
 #else
 vec3 q=lightPos(p+normal*.003)*.5+.5;
 if(any(greaterThan(abs(q-.5),vec3(.497))))return 1.;
 vec2 stepSize=1./vec2(textureSize(shadowMap,0));
 float shade=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   shade+=step(q.z-.00072,texture(shadowMap,q.xy+stepSize*vec2(i,j)).r);
 }
 return shade/9.;
 #endif
}
float glowAt(vec3 ray, vec3 center, float scale) {
 vec3 c=center-eye;
 float d=length(c);
 float x=length((ray-c/d)*d);
 return exp(-x*scale);
}
