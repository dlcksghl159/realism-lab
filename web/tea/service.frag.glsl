uniform sampler2D outside,celadon,glaze,orange,pith,herb,veins,oak,grain,tray,polish,cloth,visibility;
uniform float mobile;
uniform vec3 potUp;
varying vec3 world,orientation;
varying vec4 shade;
varying vec2 mapCoord;
flat varying int id;

vec3 detail(vec3 n,vec2 slope,vec3 dx,vec3 dy,vec2 du,vec2 dv) {
  // Cotangent frame built from the original, unwrapped coordinates.
  vec3 a=cross(dy,n),b=cross(n,dx);
  vec3 u=a*du.x+b*dv.x, v=a*du.y+b*dv.y;
  float inv=inversesqrt(max(1.e-16,max(dot(u,u),dot(v,v))));
  return normalize(n*sqrt(max(.01,1.-dot(slope,slope)))+inv*(u*slope.x+v*slope.y));
}

void main(){
  vec3 p=world,v=normalize(cameraPosition-p);
  vec3 n=normalize(orientation);
  vec2 uv=mapCoord;
  vec3 dx=dFdx(world),dy=dFdy(world);
  vec2 du=dFdx(uv),dv=dFdy(uv);
  vec3 tint;
  float rough,metal;
  pigmentAt(id,tint,rough,metal);
  float transmit=0.,scope=1.;
  vec3 light=shade.rgb;
  vec2 slope=vec2(0.);
  bool thin=false;
  if(id==MAT_TABLE){
    vec3 wood=texture2D(oak,uv).rgb;
    tint=mix(wood,vec3(dot(wood,vec3(.2,.7,.1))),.072)*vec3(.537,.558,.465);
    vec3 info=texture2D(grain,uv).rgb;
    slope=(2.*info.rg-1.)*.58;
    rough=info.b;
    scope=1.37;
    light=texture2D(visibility,p.xz/760.+.5).rgb;
  }else if(id==MAT_BLOOM||id==MAT_PLAIN){
    tint=id==MAT_BLOOM?texture2D(outside,uv).rgb:texture2D(celadon,uv).rgb;
    vec4 ice=texture2D(glaze,uv);
    rough=ice.b;
    metal=id==MAT_BLOOM?limit((1.-ice.a)*2.01587):0.;
    slope=(2.*ice.rg-1.)*(.72/7.);
    if(shade.w>.5&&id==MAT_PLAIN&&p.y<surfaceHeight){
      // The inner wall, seen through a changing height of tea.
      float fade=smoothstep(0.,4.,surfaceHeight-p.y);
      tint*=mix(vec3(1.),vec3(.36,.109,.024),fade);
      scope*=1.-fade*.93;
    }
  }else if(id==MAT_FLESH){
    tint=texture2D(orange,uv).rgb;
    vec3 info=texture2D(pith,uv).rgb;
    slope=(2.*info.rg-1.)*.65;
    rough=info.b;
    transmit=.218;
  }else if(id==MAT_SILK){
    vec3 info=texture2D(cloth,uv).rgb;
    slope=(2.*info.rg-1.)*.93;
    tint+=vec3(.39,.162,.085)*fifth(1.-limit(dot(n,v)));
  }else if(id==MAT_MINT||id==MAT_GARDEN){
    tint=texture2D(herb,uv).rgb*(id==MAT_MINT?vec3(1.):vec3(1.81,1.3,.979));
    vec3 info=texture2D(veins,uv).rgb;
    slope=(2.*info.rg-1.)*.69;
    rough=info.b;
    transmit=.306;
    thin=true;
  }else if(id==MAT_WOOD){
    tint=texture2D(tray,uv).rgb*vec3(.571,.442,.342);
    rough=.23+.333*texture2D(polish,uv).r;
  }else if(id==MAT_SUN||id==MAT_TIP||id==MAT_PETAL||id==MAT_ANTHER||id==MAT_SEED){
    transmit=.33;
    thin=true;
  }else if(id==MAT_DROPLET||id==MAT_FOAM){
    tint=id==MAT_FOAM?vec3(.073,.029,.006):vec3(.028,.128,.027);
    rough=.055;
    scope=1.54;
  }
  vec3 original=n;
  if(!gl_FrontFacing)n=-n;
  bool simple=plainMode>.5||gl_FragCoord.x<compareAt;
  float micro=simple?0.:1.;
  n=detail(n,slope*micro,dx,dy,du,dv);
  if(simple){
    metal*=.2;
    rough=.57;
    if(id==MAT_BLOOM||id==MAT_PLAIN)tint=vec3(.154,.314,.242);
    if(id==MAT_FLESH)tint=vec3(.90,.33,.017);
    light=vec3(.97);
  }
  float facing=limit(dot(n,v));
  rough=clamp(rough,.039,.946);
  vec3 r=reflect(-v,n);
  vec3 f=fres(mix(vec3(.041),tint,metal),facing,rough);
  if(id==MAT_PEWTER||id==MAT_GOLD)f*=1.04;
  #ifdef KETTLE
    // Blend to open light while turning the pot. Preserve self-shadow along its rim.
    float tip=1.-dot(potUp,vec3(0.,1.,0.));
    light.yz=mix(light.yz,vec2(light.x),smoothstep(.015,.246,tip));
    light.x*=1.-.63*exp(-max(0.,p.y)*.065);
  #else
    light=potShadow(p,light);
  #endif
  if(thin)light.yz=max(light.yz,vec2(.291));
  float blur=clamp(2.+rough*6.88,1.,9.);
  vec3 sky=room(r,blur);
  float floorMask=smoothstep(.0,.23,-r.y);
  sky=mix(sky,vec3(.119,.055,.024)*(.35+.65*light.x),floorMask);
  if(metal>.6){
    sky+=vec3(.071,.041,.024)*(.82-.42*r.y);
    sky+=PAPER*.45*smoothstep(.35,.99,-r.x)*smoothstep(-.33,.52,r.y);
  }
  vec3 glare=f*sky*scope*mix(.116,1.,light.x);
  vec3 color=direct(p,n,v,r,tint,metal,rough,f,light,transmit,scope)
             +ambient(p,n,tint*(1.-metal),light)+glare;
  if(id==MAT_FLESH){
    color+=tint*vec3(.108,.096,.038)*light.x;
  }
  if(id==MAT_PLAIN||id==MAT_BLOOM){
    color+=tint*vec3(.017,.023,.016)*light.x*(.5+.5*n.y);
  }
  if(id==MAT_MIDNIGHT) color+=vec3(.005,.008,.01)*light.x;
  if(id==MAT_DROPLET||id==MAT_FOAM)
    color+=vec3(1.,.718,.392)*pow(1.-facing,3.)*.7;
  gl_FragColor=vec4(max(color,vec3(0.))*exposure,1.);
}
