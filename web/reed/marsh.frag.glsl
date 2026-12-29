varying vec3 base,place,normalWS;
varying vec4 coat;
varying vec2 local;
uniform vec3 sun;
uniform float dew,air;
/* noise */
void main(){
 vec3 v=normalize(cameraPosition-place),n=normalize(normalWS);
 float k=coat.x;
 if(dot(n,v)<0.)n=-n;
 float dist=length(cameraPosition-place);
 vec3 c=base;
 vec3 light=normalize(sun);
 float direct=dot(light,n);
 float r=.55+.45*n.y;
 float bounce=max(.0,-direct);
 vec3 h=normalize(light+v);
 float glint=pow(max(0.,dot(n,h)),24.);
 float warm=fBm(.002*place.xz+place.y*.00135);
 float shafts=smoothstep(.31,.69,warm+.00017*place.y);
 if(k<.5)c*=.72+.51*noise(.04*place.xz);
 else if(k<1.5)c*=.74+.52*noise(vec2(local.x*57.,local.y*6.));
 else if(k<2.5){
   float leafEdge=1.-abs(local.x*2.-1.);
   c*=.79+.25*leafEdge+.13*sin(local.y*29.5)*leafEdge;
   float serration=.019*cos(55.*local.y+49.*coat.y);
   if(leafEdge<.053+serration+.23*abs(local.y-.5))discard;
 }else if(k<3.5){
   float vein=1.-smoothstep(.0,.043,abs(local.x-.5));
   c*=.95+.24*vein+.073*sin(local.x*61.)+.08*cos(local.x*94.+coat.y*8.);
   c=mix(c,vec3(.82,.61,.28),smoothstep(.81,.966,local.y)*coat.y*.61);
 }else if(k>4.5){
   c*=.82+.39*noise(local*vec2(94.,181.));
 }
 float lit=clamp(.21+.8*direct+.32*bounce,0.,1.);
 vec3 hemi=mix(vec3(.13,.16,.094),vec3(.386,.496,.469),r);
 vec3 energy=pow(c,vec3(2.2))*(hemi+vec3(1.86,1.52,.79)*lit*shafts)*coat.w;
 energy+=vec3(1.,.86,.44)*(.042+.23*dew)*glint*shafts;
 vec3 fog=vec3(.226,.348,.266)*(.66+.41*shafts);
 energy=mix(energy,fog,air*smoothstep(2870.,10600.,dist)*.82);
 if(place.y< -195.)discard;
 gl_FragColor=vec4(pow(max(energy,vec3(0.)),vec3(1./2.2)),1.);
}
