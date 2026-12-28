uniform vec4 stillness;
uniform vec4 windSpot;
uniform vec4 soundAt;
uniform float motion;
uniform float playerLight;
uniform float finale;

vec3 chargeHue(){
 return mix(mix(vec3(.16,.95,1.),vec3(.057,.424,.65),stillness.y),vec3(1.,.102,.021),smoothstep(.0,.43,stillness.x));
}

#ifndef ACTOR
vec3 decoy(vec2 pixel,float aa) {
 if(soundAt.z<0.||soundAt.w>3.36)return vec3(0.);
 vec2 c=pixel-soundAt.xy;
 float r=length(c);
 if(r>10.)return vec3(0.);
 vec3 hue=vec3(.18,.591,1.36);
 float age=soundAt.z;
 float beats=soundAt.w;
 float watchFace=1.-smoothstep(2.14,3.34,beats);
 float phase=atan(c.x,-c.y);
 float pos=fract(phase/(PI*2.)+1.);
 float run=1.-smoothstep(age-.023,age+.013,pos);
 float face=lineAt(r,1.84,.056,aa)+.26*lineAt(r,2.0,.041,aa);
 float loading=lineAt(r,1.57,.141,aa)*run;
 float teeth=step(.5,fract(phase*16./PI))*lineAt(r,1.325,.06,aa);
 float mark=lineAt(r,.774+.19*cos(phase*4.),.091,aa);
 float pin=diskAt(r,.23,aa);
 float strength=.93*face+2.*loading+.5*teeth+1.41*mark+2.*pin+.18*diskAt(r,1.79,aa);
 vec3 result=hue*watchFace*(strength+1.3*lineAt(r,3.51,.080,aa)*run);
 if(beats>=0.){
   float cycle=fract(beats);
   float fade=1.-smoothstep(2.,3.,beats);
   float ripple=lineAt(r,1.681+7.*cycle,.105,aa);
   float drop=1.-smoothstep(0.,.79,cycle);
   result+=hue*fade*(ripple*(1.-cycle)*motion*1.8+drop*1.32*exp(-.12*r*r));
 }
 return result;
}

vec3 circleLight(vec2 p,float aa){
 vec2 delta=p-insect.xy;
 float r=length(delta);
 float danger=stillness.x;
 float quiet=stillness.y;
 float safe=stillness.z;
 vec3 hue=chargeHue();
 vec3 glow=vec3(0.);
 if(r<5.9&&playerLight>0.){
   vec2 axis=insect.zw;
   vec2 v=vec2(dot(delta,axis),dot(delta,vec2(axis.y,-axis.x)));
   float edge=1.-smoothstep(2.,3.52,length(v*vec2(1.12,1.)));
   float spread=exp(-dot(v*v,vec2(.42,.265)));
   float body=(spread*.57+.032*edge)*(.54+.55*danger);
   float phase=fract(atan(delta.x,-delta.y)/(PI*2.)+1.);
   float hot=lineAt(r,3.377,.147,aa)*step(.001,danger)*(1.-smoothstep(danger-.009,danger+.009,phase));
   float mask=0.;
   float arrow=abs(v.x)*.77+v.y-3.627;
   mask=lineAt(arrow,0.,.079,aa)*(1.-smoothstep(.448,.597,abs(v.x)));
   float curve=abs(dot(axis,delta)/max(.1,r));
   mask*=smoothstep(2.84,3.113,v.y);
   float arc=lineAt(r,3.358,.071,aa)*smoothstep(.13,.55,curve);
   vec3 bearing=mix(hue,vec3(.24,.872,.985),quiet);
   glow+=(body+hot*1.6)*hue*playerLight;
   glow+=(mask*2.8+arc*(.14+.17*quiet))*bearing*max(0.,playerLight-1.);
   if(safe>.5){
      float life=1.-smoothstep(stillness.w-.02,stillness.w+.028,phase);
      glow+=vec3(.322,.922,1.)*lineAt(r,3.663,.082,aa)*life;
   }
 }
 if(windSpot.z>=0.){
   vec2 d=p-windSpot.xy;
   float rad=length(d);
   float duration=windSpot.z;
   float point=fract(atan(d.x,-d.y)/(PI*2.)+1.);
   float progress=1.-smoothstep(duration-.014,duration+.004,point);
   float edge=windSpot.w*.944;
   float outer=lineAt(rad,edge,.161,aa)*progress;
   float after=exp(-sqr((rad-edge)*3.81));
   float a=.5+.5*cos(PI*2.*(point-duration));
   float track=after*smoothstep(.9971,.9997,a);
   float disk=1.-smoothstep(0.,edge*1.13,rad);
   float bright=sin(duration*PI);
   glow+=vec3(.514,.981,1.04)*(2.54*outer+1.9*track*bright+.195*disk*bright);
 }
 return glow+decoy(p,aa);
}
#endif
