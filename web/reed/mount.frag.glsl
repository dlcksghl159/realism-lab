varying vec3 at, normalWS, albedo;
varying vec2 st;
uniform sampler2D pigment;
uniform vec3 sun;
uniform float cut;
uniform int layer;
/* shadow */
/* noise */

vec3 relief(vec3 p, vec3 n, float h){
  vec3 a=dFdx(p), b=dFdy(p);
  vec3 x=cross(b,n), y=cross(n,a);
  float det=dot(a,x);
  return normalize(max(1e-7,abs(det))*n - sign(det)*(x*dFdx(h)+y*dFdy(h)));
}

void main(){
  vec4 tex = vec4(1.);
  #ifdef MAPPED
    tex = texture2D(pigment,st);
  #endif
  if(tex.a < cut) discard;
  if(pixelMM==0.){
    gl_FragColor=vec4(1.);
    return;
  }
  vec3 n = normalize(normalWS);
  vec3 c = albedo * tex.rgb;
  vec3 v = normalize(cameraPosition - at);
  vec3 h = normalize(v+sun);
  float gloss=21., intensity=.017;
  #ifdef BILL
    n = relief(at, n, .14 * tex.g);
    gloss=mix(23.,126.,tex.g);
    intensity=.125;
  #endif
  #ifdef TARSI
    intensity=.059;
    gloss=46.;
  #endif
  float visible = lightAt(at,n,sun);
  float lit = max(0.,dot(n,sun))*visible;
  float nv = clamp(dot(n,v),0.,1.);
  float grazing = pow(1.-nv,3.);
  vec3 r=reflect(-v,n);
  float sky=clamp(.5+.5*n.y,0.,1.);
  vec3 back=normalize(vec3(.56,.61,-.67));
  float rim=pow(max(0.,dot(n,back)),2.);
  vec3 light=mix(vec3(.21,.182,.147),vec3(.54,.694,.82),sky);
  light+=vec3(1.27,1.12,.96)*lit;
  light+=vec3(.75,.58,.38)*rim;
  float sparkle=pow(max(0.,dot(n,h)),gloss);
  vec3 highlights = intensity*(vec3(1.,.99,.93)*sparkle*visible+vec3(.7,.84,.99)*sky*.19);
  #ifdef IRIS
    // The iris comes from the file. Small sky gaps follow the viewing ray.
    vec2 q = r.xy + vec2(.36,-.11)*r.z;
    float cloud=fBm(6.*q+20.);
    float gap=smoothstep(.035,.14, r.y-.27+1.42*(cloud-.55)+.094*sin(18.*q.x));
    float f=.042+.958*pow(1.-nv,5.);
    float spot=smoothstep(.989,.9995,dot(r,sun));
    vec3 glint=vec3(1.,.986,.954)*spot*1.56+gap*(cloud+.24)*f*vec3(1.92,2.37,3.19);
    glint+=vec3(.005,.011,.009)*smoothstep(-.48,.02,r.y)*f;
    vec3 card=normalize(vec3(-.32,.52,.792));
    float key=dot(r,card);
    glint+=vec3(.95,.984,1.)*(smoothstep(.964,.992,key)*1.53+.064*smoothstep(.81,.988,key));
    highlights=glint*(.76+.24*visible);
  #endif
  #ifdef PLUMAGE
    float blue=smoothstep(.018,.227,c.b-c.r);
    c*=mix(vec3(1.),vec3(.72,1.065,1.19),blue);
    float sheen=pow(max(0.,dot(n,h)),10.)*blue;
    highlights+=vec3(.027,.086,.108)*sheen*(.14+.86*visible);
    highlights+=vec3(.09,.073,.05)*rim*grazing;
  #endif
  if(layer==1){
    c=vec3(.565,.49,.372);
    highlights=vec3(.018*visible*sparkle);
  }
  vec3 energy = c*light+highlights;
  energy+=c*grazing*(vec3(.224,.2,.14)*lit+vec3(.12,.14,.174)*sky);
  float peak=max(energy.x,max(energy.y,energy.z));
  if(peak>.64) energy*=(.64+.36*(1.-exp(-2.78*(peak-.64))))/peak;
  if(layer==2) energy=pow(n*.5+.5,vec3(2.2));
  gl_FragColor = vec4(pow(energy,vec3(1./2.2)),1.);
}
