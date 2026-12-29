export const droplet = `
 varying vec3 n,p;
 uniform sampler2D behind;
 uniform vec3 sun;
 uniform vec2 pixels,behindFit;

 void main(){
   vec3 v=normalize(cameraPosition-p);
   vec3 normal=normalize(n);
   if(dot(v,normal)<0.)normal=-normal;
   #ifndef USE_INSTANCING
    // Corrugations are in object scale. Fade the finest as a pixel grows.
    vec3 a=p*.84;
    vec3 dd=sin(a.yzx+1.41*sin(a.zxy*1.81))*cos(a.zxy*.81+a.xyz);
    float pixel=max(length(dFdx(p)),length(dFdy(p)));
    normal=normalize(normal+dd*mix(.17,.045,smoothstep(.39,1.56,pixel)));
   #endif
   float facing=clamp(abs(dot(v,normal)),0.,1.);
   float edge=1.-facing;
   vec3 r=reflect(-v,normal);
   vec2 uv=gl_FragCoord.xy/pixels;
   vec2 unit=min(pixels.x,pixels.y)/pixels;
   vec2 axis=(mat3(viewMatrix)*normal).xy;
   vec2 delta=axis*.018*unit;
   // Below the plane the mirror pass runs before the current bank exists.
   // Use a water tint there. Never refract a previous frame.
   vec3 water=vec3(.114,.205,.225);
   if(cameraPosition.y>=-195.){
     vec3 below=textureLod(behind,.5+(uv-.5+delta)*behindFit,1.).rgb;
     vec3 above=textureLod(behind,.5+(uv-.5-delta*1.2)*behindFit,.6).rgb;
     water=mix(below*vec3(.69,.90,1.08),above,.28);
   }
   vec3 sky=mix(vec3(.032,.086,.088),vec3(.91,.974,1.06),smoothstep(-.1,.39,r.y));
   float sunDir=max(0.,dot(r,sun));
   float dazzle=pow(sunDir,38.)+.39*pow(sunDir,8.);
   float fresnel=.026+.974*pow(edge,4.);
   float streak=smoothstep(.745,.957,r.y+.091*sin(6.*r.x));
   float glint=clamp(streak*.75+dazzle*1.81,0.,1.);
   // A bright reflected sky can dominate even with a small reflected fraction.
   float light=pow(fresnel,.6);
   vec3 highlight=vec3(.952,1.,1.067);
   #ifdef USE_INSTANCING
     float caustic=(1.-smoothstep(.39,.61,axis.y))*smoothstep(.03,.79,axis.x-.8*axis.y);
     vec3 color=mix(water*.76,sky,.28+.56*light);
     color+=highlight*(.92*glint+.51*caustic+.48*light);
     float alpha=clamp(.26+.66*light+.83*glint+.21*caustic,0.,.988);
   #else
     vec3 color=mix(water,sky,.15+.74*light);
     color+=highlight*(.98*glint+.52*light);
     float alpha=clamp(.17+.57*light+.84*glint,0.,.982);
   #endif
   gl_FragColor=vec4(color,alpha);
 }`
