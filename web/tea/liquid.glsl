uniform float clock,garnish,stir;
uniform float well,wave;
uniform vec2 drift,hit;
uniform sampler2D herbs,celadon;
varying vec3 world;

float canopy(vec2 x,float level){
  vec3 mask=textureLod(herbs,(x-drift)/96.+.5,level).rgb;
  return garnish==1.?mask.r:(garnish==2.?mask.g:(garnish==3.?mask.b:0.));
}

void main(){
  vec3 p=world;
  vec2 x=p.xz;
  float radius=length(x);
  float edge=well-radius;
  float band=exp(-max(0.,edge)*1.6);
  vec2 slope=x/max(.01,radius)*.79*band;
  float ring=canopy(x,2.);
  float t=clock*.82;
  vec2 towardFruit=vec2(canopy(x+vec2(.56,0.),2.)-canopy(x-vec2(.56,0.),2.),
                         canopy(x+vec2(0.,.56),2.)-canopy(x-vec2(0.,.56),2.));
  slope+=towardFruit*vec2(.263,.202)*(.7+.28*sin(x.x*.41+x.y*.73));
  slope+=.0052*vec2(sin(x.y*.137+t)*cos(x.x*.333),sin(x.x*.231+t)*cos(x.y*.53+t*.72));
  vec2 delta=x-hit;
  float reach=length(delta);
  float phase=stir*61.-reach*.335;
  float travel=smoothstep(0.,8.,stir*188.-reach);
  slope+=wave*travel*(delta/max(.1,reach))*(.225*sin(phase)*exp(-reach*.049)+.312*exp(-sq((reach-4.)*.249)));
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 v=normalize(cameraPosition-p);
  vec3 r=reflect(-v,n);
  vec3 d=refract(-v,n,.7502);

  // Exit of the refracted ray from a fitted inner bowl, including paths that meet the side.
  float depth=max(0.,surfaceHeight-49.45);
  float lo=0.,hi=depth/max(.09,-d.y);
  for(int i=0;i<7;i++){
    float mid=(hi+lo)*.5;
    float h=max(0.,depth+d.y*mid);
    vec2 q=x+d.xz*mid;
    if(dot(q,q)<42.+161.*h/(1.+.069*h))lo=mid;
    else hi=mid;
  }
  float path=(lo+hi)*.5;
  vec2 cell=x+d.xz*path;
  float ratio=limit(length(cell)/41.);
  vec2 at=.5+vec2(.211,-.391)*cell*(1.-.34*(1.-ratio))/41.;
  vec3 wall=texture2D(celadon,at).rgb;
  vec3 absorb=exp(-vec3(.069,.132,.341)*path);
  float bright=smoothstep(.09,.91,cell.x/41.+.15);
  vec3 tea=wall*mix(vec3(.178,.176,.118),vec3(.94,.85,.58),bright)*absorb;
  tea+=vec3(.010,.0034,.0013)*(1.-absorb)*(.78+bright*.8);
  tea*=1.-.85*canopy(x-vec2(3.1,.43),4.1);
  vec3 f=fres(vec3(.02037),limit(dot(n,v)),.068);
  vec3 light=potShadow(p,vec3(.98));
  vec3 env=room(r,2.4);
  // Occlude the reflected room where a ray meets the rim or garnish first.
  vec2 exitPoint=x+r.xz*(95.-surfaceHeight)/max(.01,r.y);
  float occlusion=smoothstep(40.,43.,length(exitPoint));
  env=mix(env,wall*vec3(.74,.83,.66),occlusion);
  vec2 reflected=x+r.xz*(garnish==1.?.54:2.1)/max(.12,r.y);
  env=mix(env,garnish==3.?vec3(.049,.122,.014):vec3(.66,.313,.048),canopy(reflected,1.));
  vec3 reflection=env*f+direct(p,n,v,r,vec3(0.),1.,.061,f,light,0.,1.)*(1.-occlusion);
  float rim=smoothstep(.01,.85,abs(sin(phase)));
  float flicker=pow(max(0.,sin(phase)),6.)*exp(-reach*.075)*travel;
  float froth=exp(-sq((reach-4.06)/1.48));
  vec3 color=tea+reflection+wave*vec3(1.,.618,.319)*(.14*froth*rim+.051*flicker+.038*exp(-reach*.16));
  if(plainMode>.5||gl_FragCoord.x<compareAt)color=vec3(.108,.033,.008);
  gl_FragColor=vec4(max(vec3(0.),color)*exposure,1.);
}
