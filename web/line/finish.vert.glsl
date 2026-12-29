attribute vec4 paint;
attribute vec4 surface;
#ifdef RIG
attribute vec3 links;
uniform mat4 bones[RIG];
#endif
uniform float units;
#ifdef ASSEMBLY
uniform float jointVisibility;
#endif
#ifdef CROWN
varying vec3 branch;
uniform float crown,seconds,wind,leafMode;
uniform vec3 swayShift;
#endif
varying vec3 point;
varying vec3 rest;
varying vec3 normalWorld;
varying vec3 finish;
varying vec4 recipe;
varying float indexOfPaint;
#ifdef TINT
attribute vec3 tint;
#endif

void main(){
  rest=position*units;
  mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
    m*=instanceMatrix;
  #endif
  #ifdef RIG
    m*=bones[int(links.x)];
  #endif
  vec4 world=m*vec4(rest,1.);
  #ifdef CROWN
    branch=vec3(uv*.25,step(16.5/255.,paint.w));
    float phase=dot(m[3].xz,vec2(.0217,-.036))+seconds*2.13;
    float spring=clamp(rest.y/crown,0.,1.31);
    float pulse=sin(phase+swayShift.x)*.76+sin(phase*.39+seconds*.36+swayShift.y)*.44;
    float flutter=sin(phase*1.68+dot(rest,vec3(.426,.277,.492))+seconds*1.67+swayShift.z);
    float sway=spring*spring*min(crown*.0125,1.)*pulse;
    world.xz+=wind*(vec2(sway,.246*sway)+spring*vec2(.098,.079)*flutter);
  #endif
  gl_Position=projectionMatrix*viewMatrix*world;
  #ifndef DEPTH_PASS
    point=world.xyz;
    vec3 norm=normal;
    #ifdef CROWN
      if(leafMode>=1.&&paint.w*255.>15.5){
        vec3 broad=normalize(rest-vec3(0.,crown,0.));
        if(leafMode==1.)norm=broad;
        if(leafMode==3.)norm=normalize(.617*norm+.383*broad);
      }
    #endif
    #ifdef USE_INSTANCING
      mat3 b=mat3(instanceMatrix);
      norm/=vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]));
    #endif
    normalWorld=normalize(mat3(m)*norm);
    finish=paint.rgb;
    #ifdef USE_INSTANCING
      #ifdef USE_INSTANCING_COLOR
        finish*=instanceColor;
      #endif
    #endif
    #ifdef TINT
      finish*=tint;
    #endif
    recipe=surface;
    #ifdef ASSEMBLY
      recipe.g=mix(uv.x/255.,surface.g,jointVisibility);
    #endif
    indexOfPaint=floor(255.*paint.w+.5);
  #endif
}
