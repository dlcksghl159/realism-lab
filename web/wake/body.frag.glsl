in vec3 worldV;
in vec3 localV;
in vec3 normalV;
in vec3 pigmentV;
in vec2 uvV;
flat in int typeV;
out vec4 outColor;
float roundBox(vec2 p,vec2 b,float r){
 vec2 q=abs(p)-b+r;
 return min(max(q.x,q.y),0.)+length(max(q,0.))-r;
}
float digits(vec2 p){
 // Hand-drawn two-piece stencil. Paint aligns to arc length around the drum.
 vec2 z=p+vec2(.0305,0);
 float zero=max(roundBox(z,vec2(.026,.041),.021),-roundBox(z,vec2(.0108,.0275),.009));
 float seven=roundBox(p-vec2(.029,.033),vec2(.0256,.008),.001);
 vec2 a=p-vec2(.036,-.005);
 seven=min(seven,roundBox(vec2(a.x-a.y*.332,a.y),vec2(.0086,.036),.0009));
 float split=.0017-abs(p.y-.004);
 float s=max(min(zero,seven),split);
 float aa=max(fwidth(s)*.71,.00024);
 return 1.-smoothstep(-aa,aa,s);
}
void main(){
 vec3 p=worldV;
 int kind=typeV;
 if(outsideTail(kind,uvV))discard;
 if(pass==2 && kind<12 && p.y<core.y-.1)discard;
 vec3 n=normalize(normalV);
 vec3 obs=pass==2?eye*vec3(1.,-1.,1.):eye;
 vec3 v=normalize(obs-p);
 float range=length(obs-p);
 vec3 color=pigmentV;
 float metallic=0.,rough=.52,occlusion=1.,glow=0.;
 vec3 q=localV;
 vec2 s=vec2(q.x+.583*q.z,q.y-.357*q.z);
 vec2 coarse=detail(s*21.63+72.);
 vec2 small=detail(s*382.+8.*coarse);
 float dirt=fbm(58.*s+2.*coarse);
 float crust=.72*dirt+.28*small.x;
 float salt=smoothstep(.663,.791,crust);
 float pit=smoothstep(.70,.803,sq(coarse.x)*.32+small.y*.68);
 if(kind==10){
   float theta=atan(q.x,q.z)-.16;
   vec2 mark=vec2(theta*.112,(q.y-.483)*.47);
   float num=digits(mark);
   float line=(1.-smoothstep(.001,.0027,abs(abs(mark.y)-.050)))*(1.-smoothstep(.073,.075,abs(mark.x)));
   color=mix(color,vec3(.999,.939,.79),max(num,line)*(1.-.79*salt));
 }
 if(kind==1 || kind==10){
   vec2 pock=small-.5;
   n=normalize(n+.037*vec3(pock,coarse.x-.52)+.018*vec3(coarse.y-.46,0.,small.x-.5));
   rough=.288+.20*dirt;
   color*=.94+.09*coarse.x;
   color=mix(color,vec3(.95,.747,.519),salt*.47);
   color=mix(color,vec3(.217,.166,.125),pit*.62);
   occlusion*=.37+.63*smoothstep(0.,.055,abs(q.y-.31));
   occlusion*=1.-.51*exp(-abs(q.y-.343)*27.);
   float rust=smoothstep(.642,.842,fbm(vec2(s.x*250.,s.y*31.))+.088*coarse.y);
   color=mix(color,vec3(.473,.208,.103),rust*.38);
 }
 if(kind==2){rough=.71;color*=.8+coarse.x*.35;occlusion=.83;}
 if(kind==3||kind==4){
   metallic=kind==3?.74:.91;
   rough=.232+.15*coarse.x+.18*pit;
   color=mix(color,vec3(.093,.28,.232),salt*(kind==3?.72:.19));
   n=normalize(n+.032*vec3(small-.5,coarse.y-.5));
 }
 if(kind==5){
   float rope=.5+.5*cos(213.62*uvV.x+uvV.y*6.283185*3.);
   color*=.64+.37*rope;rough=.75;
 }
 if(kind==6||kind==7){
   float ridges=pow(abs(cos(q.y*157.079+1.08)),4.);
   float line=pow(sat(1.-abs(q.y-1.15)*6.92),1.82);
   glow=.064+ridges*.91+line*2.9*pow(sat(dot(n,v)),2.)+pow(sat(dot(n,v)),9.)*.61;
   rough=.15;
 }
 if(kind==9){
   if(dot(n,v)<0.)n=-n;
   float e=min(uvV.y,1.-uvV.y);
   float hem=1.-smoothstep(.046,.061,e);
   float stripe=step(abs(uvV.x-.24),.052)+step(abs(uvV.x-.414),.052);
   color=mix(color,vec3(.995,.901,.637),stripe);
   color*=1.-.18*hem;
   rough=.86;
   occlusion=.93;
 }
 if(kind==12){
   color*=.68+.32*coarse.x+.15*dirt;
   color=mix(color,vec3(.276,.326,.183),.57*smoothstep(.5,.9,n.y)*smoothstep(.65,.96,p.y));
   rough=.8;
 }
 if(kind==14){glow=3.;rough=.25;}
 if(kind<12&&kind!=9){
   float wet=1.-smoothstep(.022,.162,s.y+.357*q.z+.053*(coarse.g-.5));
   rough*=1.-.47*wet;
   color*=1.-.11*wet;
   occlusion*=.19+.81*smoothstep(-.055,.136,q.y);
 }
 vec3 base=pow(max(vec3(.002),color),vec3(2.18));
 float nv=sat(dot(n,v));
 float nl=sat(dot(n,sun));
 vec3 h=normalize(sun+v);
 float nh=sat(dot(n,h));
 float sVis=kind>=12?1.:shadowAt(p,n);
 vec3 refl=reflect(-v,n);
 vec3 F=mix(vec3(.035),base,metallic);
 F+=(1.-F)*pow5(1.-nv);
 vec3 indirect=mix(vec3(.053,.103,.099),vec3(.66,.671,.695),.5+.5*n.y);
 indirect+=vec3(.63,.37,.192)*sat(dot(n,vec3(-.739,.3,.54)));
 indirect+=vec3(.043,.128,.094)*sq(sat(dot(n,vec3(.0,-.86,.49))));
 vec3 irradiance=vec3(2.43,1.44,.76)*nl*sVis;
 vec3 light=base*(indirect*occlusion+irradiance)*(1.-.87*metallic);
 vec3 env=mix(vec3(.037,.124,.128),skyLight(refl),smoothstep(-.105,.135,refl.y));
 float sunSpot=pow(sat(dot(refl,sun)),max(7.,5./sq(rough)));
 env+=vec3(9.,5.,2.)*sunSpot*sVis;
 light+=env*F*occlusion*(1.-.64*rough);
 // Highlight across the Fresnel rings and the brass fittings.
 float spec=sq(rough), a2=sq(spec);
 float D=a2/(pi*sq(1.+(a2-1.)*sq(nh))+.000001);
 vec3 Fr=mix(vec3(.042),base,metallic);
 light+=vec3(2.15,1.33,.71)*D*Fr*nl*sVis/max(.26,4.*nv*nl);
 if(kind==9)light+=base*vec3(.98,.56,.38)*sVis*sat(dot(sun,-n)+.42);
 light+=vec3(4.81,1.116,.095)*glow;
 if(kind<12){
   float aura=length(p-lensCenter);
   light+=vec3(.294,.113,.031)*exp(-5.6*aura);
 }
 float haze=1.-exp(-max(range-5.,0.)*.0093);
 if(kind==13)haze*=.79;
 light=mix(light,fogLight(-v),haze);
 light+=vec3(.133,.057,.014)*exp(-length(-v-sun)*12.);
 outColor=vec4(displayRGB(light,gl_FragCoord.xy),pass==2?1.:defocus(p));
}
