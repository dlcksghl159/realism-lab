// Atmospheric cue only. The guard reads the sector on the board.
#ifndef ACTOR
void trimRay(inout vec2 interval,float at,float slope){
 if(abs(slope)<1.e-6){
   if(at<0.)interval.y=-1.;
 }else{
   float edge=-at/slope;
   if(slope>0.)interval.x=max(edge,interval.x);
   else interval.y=min(edge,interval.y);
 }
}

float beamPath(vec3 p,vec3 V,float far,vec4 station,vec4 sight){
 // Clip the eye segment against a truncated shaft envelope in lamp coordinates.
 vec2 u=station.zw,v=vec2(-u.y,u.x);
 vec2 d=p.xz-station.xy;
 vec3 P=vec3(dot(d,u)-1.8,p.y-5.17,dot(d,v));
 vec3 D=vec3(dot(V.xz,u),V.y,dot(V.xz,v));
 vec2 span=vec2(0.,far);
 float slope=sqrt(1.-sight.y*sight.y)/sight.y;
 trimRay(span,P.x,D.x);
 trimRay(span,sight.x-1.8-P.x,-D.x);
 trimRay(span,-P.y+.38-.194*P.x,-D.y-.194*D.x);
 trimRay(span,P.y+.38+.672*P.x,D.y+.672*D.x);
 trimRay(span,1.31+slope*P.x-P.z,slope*D.x-D.z);
 trimRay(span,1.31+slope*P.x+P.z,slope*D.x+D.z);
 trimRay(span,5.17+P.y,D.y);
 if(span.y<=span.x)return 0.;
 float total=0.;
 float extent=span.y-span.x;
 for(int k=0;k<3;k++){
   vec3 a=P+D*(span.x+(float(k)+.5)*(extent/3.));
   float iris=abs(abs(a.z)-1.01*max(0.,1.-a.x/11.));
   float width=.386+a.x*slope;
   float shape=1.-smoothstep(width*.57,width,iris);
   float line=-a.y-.194*a.x;
   float top=smoothstep(-.38,.062+a.x*.054,line);
   float bottom=1.-smoothstep(.12+.154*a.x,.38+.478*a.x,line);
   vec2 q=u*(a.x+1.8)+v*a.z;
   float end=1.-smoothstep(sight.x-4.,sight.x,length(q));
   float strength=shape*end*top*bottom;
   if(strength>0.&&!covered(station.xy,q)){
      float ring=1.-smoothstep(.013,.11,abs(iris/width-.74));
      total+=strength*(1.+.33*ring)/(.83+.116*a.x*a.x);
   }
 }
 return total*extent/3.;
}
#endif

vec3 searchAir(vec3 p,vec3 V) {
 vec3 col=vec3(0.);
 #ifndef ACTOR
 if(raysOn>0.&&watch>0.&&vision==0.&&min(p.y,cameraPosition.y)<5.56){
    float extent=length(p-cameraPosition);
    for(int i=0;i<2;i++){
       if(theatre[i].w<=0.)continue;
       float path=beamPath(p,V,extent,birds[i],theatre[i]);
       vec3 hue=mix(vec3(1.,.345,.071),vec3(1.,.053,.021),smoothstep(.0,.65,theatre[i].z));
       col+=path*hue*(.219+theatre[i].z*.045);
    }
 }
 #endif
 return col*raysOn*watch;
}
