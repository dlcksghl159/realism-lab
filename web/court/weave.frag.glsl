uniform sampler2D silk;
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
