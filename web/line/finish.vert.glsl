attribute vec4 paint;
attribute vec4 surface;
#ifdef RIG
attribute vec3 links;
uniform mat4 bones[RIG];
#endif
uniform float units;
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
  gl_Position=projectionMatrix*viewMatrix*world;
  #ifndef DEPTH_PASS
    point=world.xyz;
    normalWorld=normalize(mat3(m)*normal);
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
    indexOfPaint=floor(255.*paint.w+.5);
  #endif
}
