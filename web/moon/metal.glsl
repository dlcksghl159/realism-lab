const float PI=3.141592654;
float sat(float x){return clamp(x,0.,1.);}
float sqr(float x){return x*x;}
float fres(float cosv){
 float x=1.-sat(cosv);
 return x*x*x*x*x;
}
vec3 toLinear(vec3 c){
 return c*(c*(.305306*c+.682171)+.012523);
}

vec3 band(vec2 uv,float level) {
 float w=1024.*exp2(-level),h=w*.5;
 vec2 p=vec2(4.,4.+1024.-w+6.*level)+vec2(w,h)*uv;
 return (exp2(texture2D(light,p/vec2(1032.,1064.)).rgb*8.)-1.)*.25;
}
vec3 studio(vec3 R,float rough){
 vec2 uv=vec2(atan(R.x,-R.z)/(PI*2.)+.5,acos(clamp(R.y,-1.,1.))/PI);
 float q=clamp(rough/.15,0.,5.999);
 vec3 result=mix(band(uv,floor(q)),band(uv,floor(q)+1.),fract(q));
 return result;
}

vec3 bumpSlope(vec3 normal,vec2 slopes,vec2 coords,vec3 dx,vec3 dy){
 vec2 a=dFdx(coords);
 vec2 b=dFdy(coords);
 vec3 u=cross(dy,normal),v=cross(normal,dx);
 vec3 U=u*a.x+v*b.x;
 vec3 V=u*a.y+v*b.y;
 float s=inversesqrt(max(max(dot(U,U),dot(V,V)),1.e-20));
 return normalize(normal+(slopes.x*U+slopes.y*V)*s);
}

struct Pigment{
 vec3 f0;
 vec3 diffuse;
 float rough;
 float coat;
 float film;
};

vec3 surfaceF(vec3 f0,float cosine,float film) {
 // Three coarse wavelength samples. The sign of the modulation rotates with optical thickness.
 if(film>0.){
   float t=sqrt(.54+.46*cosine*cosine);
   vec3 phase=vec3(.0300,.0350,.0417)*film*t;
   vec3 wave=.5+.5*cos(phase);
   f0=mix(f0,vec3(.07,.13,.145)+wave*vec3(.55,.6,.66),.68);
 }
 return mix(f0,vec3(1.),fres(cosine));
}

float spec(float a,float nh,float nl,float nv) {
 float a2=a*a;
 float m=nh*nh*(a2-1.)+1.;
 float d=a2/max(PI*m*m,1.e-9);
 float gl=nv*sqrt(nl*nl*(1.-a2)+a2);
 float gv=nl*sqrt(nv*nv*(1.-a2)+a2);
 return d*.5/max(gl+gv,1.e-5);
}

// Sphere light with the highlight moved towards the closest point on the source.
// The projected radius also broadens and renormalizes the specular lobe.
vec3 illuminate(Pigment mat, vec3 N,vec3 V,vec3 R,vec3 axis,float spread,vec3 radiance) {
 float nv=max(dot(N,V),.002);
 float nl=sat(dot(N,axis));
 vec3 off=R*max(0.,dot(R,axis))-axis;
 vec3 aim=normalize(axis+off*min(spread/max(length(off),1.e-6),1.));
 float aimed=sat(dot(N,aim));
 vec3 H=normalize(aim+V);
 float nh=sat(dot(N,H)),vh=sat(dot(V,H));
 vec3 F=surfaceF(mat.f0,vh,mat.film);
 float a=mat.rough*mat.rough;
 float w=min(1.,a+.5*spread);
 float b=mix(.018,.067,mat.rough);
 float filmWeight=mat.coat*mix(.04,1.,fres(vh));
 vec3 result=(mat.diffuse*nl*(1.-F)/PI+aimed*spec(a,nh,aimed,nv)*F*sqr(a/w))*(1.-filmWeight);
 if(mat.coat>0.)result+=aimed*filmWeight*spec(b,nh,aimed,nv)*sqr(b/(b+.5*spread));
 return radiance*result;
}

vec3 indirect(Pigment mat,vec3 N,vec3 V,vec3 R,float occ,float envWeight){
 float nv=max(dot(N,V),.002);
 vec3 f=surfaceF(mat.f0,nv,mat.film);
 vec3 upper=mix(vec3(.12,.068,.046),vec3(.235,.292,.36),sat(N.y*.54+.5));
 vec3 env=studio(R,mat.rough);
 // An environment lobe loses contrast at high roughness and around a small cavity.
 vec3 reflection=env*f*(1.-.52*mat.rough);
 float co=mat.coat*mix(.04,1.,fres(nv));
 if(mat.coat>0.)reflection=reflection*(1.-co)+studio(R,.14)*co;
 reflection*=envWeight;
 #if !defined(ACTOR) && !defined(ROOM)
 if(polish>0.&&reversal==0.&&vision==0.&&abs(vType.x-20.)<.5&&cameraPosition.y>.11){
    vec3 reflected=floorGloss(vP,V,mat.rough);
    float finish=mix(.44,.93,mat.coat);
    vec3 hit=reflected*(f*(1.-.52*mat.rough)*(1.-co)+co);
    reflection=mix(reflection,hit,finish*polish);
 }
 #endif
 vec3 diffuse=upper*mat.diffuse*(1.-f)*envWeight;
 return diffuse*occ+reflection*mix(sqr(occ),occ,.44);
}
