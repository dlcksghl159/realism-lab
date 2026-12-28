#ifndef ACTOR
// Corner clipping on a horizontal receiver. Touching an edge does not enter the open box.
bool covered(vec2 at,vec2 ray) {
 vec2 end=at+ray;
 vec2 lo=min(at,end),hi=max(at,end);
 vec2 dir=vec2(abs(ray.x)<1.e-9?1.e-9:ray.x, abs(ray.y)<1.e-9?1.e-9:ray.y);
 vec2 inv=1./dir;
 for(int j=0;j<COVERS;j++) {
   vec4 box=obstacles[j];
   if(hi.x<=box.x||lo.x>=box.z||hi.y<=box.y||lo.y>=box.w)continue;
   vec2 t0=(box.xy-at)*inv;
   vec2 t1=(box.zw-at)*inv;
   vec2 start=min(t0,t1),finish=max(t0,t1);
   if(max(start.x,start.y)<min(finish.x,finish.y))return true;
 }
 return false;
}

float sector(vec2 point,vec4 bird,vec4 info,out vec2 local){
 vec2 d=point-bird.xy;
 local=vec2(dot(d,bird.zw),dot(d,vec2(-bird.w,bird.z)));
 float edge=local.x*sqrt(1.-info.y*info.y)-abs(local.y)*info.y;
 return min(edge,info.x-length(d));
}

vec3 warning(vec2 point,float pixel,out vec2 rule){
 vec3 lum=vec3(0.);
 rule=vec2(0.);
 for(int i=0;i<2;i++) {
   vec4 info=theatre[i];
   vec4 bird=birds[i];
   vec2 local;
   float dst=sector(point,bird,info,local);
   if(info.w<=0.||dst< -pixel||covered(bird.xy,point-bird.xy))continue;
   float amount=smoothstep(-pixel,pixel,dst);
   float range=length(local);
   rule[i]=step(0.,dst);
   float blink=1.+.085*sin(3.*seconds+float(i));
   vec3 hue=mix(vec3(1.,.327,.046),vec3(1.,.044,.02),smoothstep(0.,.65,info.z));
   float shape=1.-smoothstep(.0,info.x*1.11,range);
   float edge=lineAt(dst,.086,.053,pixel);
   float small=lineAt(dst,.31,.023,pixel)*.65;
   float lines=lineAt(info.x-range,.87,.074,pixel)*.45;
   float stripe=1.-smoothstep(.15,.8,abs(local.y));
   float fraction=local.y/max(local.x,.081);
   float front=lineAt(info.x-range,.402,.047,pixel);
   float notches=1.-smoothstep(.102,.22,abs(fract(.5+fraction*31.4)-.5));
   float ring=front*notches*1.62;
   float brush=.68+.32*cos(6.6*fraction+.31*sin(.7*range));
   float fog=amount*(.143+shape*.504+stripe*.051)*brush;
   float inner=lineAt(dst,.237,.32,pixel)*.084;
   lum+=hue*(fog+amount*(edge*1.76+inner+small+lines+ring))*blink;
 }
 return lum;
}
#endif
