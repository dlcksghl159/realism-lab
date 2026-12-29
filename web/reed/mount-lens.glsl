// Display RGB enters from the game materials. Resolve premultiplied coverage
// against the empty bank after the lens pass. No authored color in the backdrop
// contributes to the saved model.
uniform sampler2D colors, depth;
uniform vec2 viewport;
uniform vec2 planes;
uniform float focus, spread;
varying vec2 coord;

float distanceMM(vec2 p){
  float z = textureLod(depth,p,0.).x;
  return planes.x*planes.y / (planes.y - z*(planes.y-planes.x));
}
float disk(float d){
  return min(12., abs(1.-focus/d)*spread);
}

void main(){
  float z = distanceMM(coord);
  float sharp = disk(z);
  bool edge = z>planes.y-.5;
  float radius = edge ? 1.3 : max(.76,sharp);
  vec4 sample0 = textureLod(colors,coord,0.);
  if(edge && sample0.a==0.){
    vec2 dx=vec2(2.,0.)/viewport;
    vec2 dy=vec2(0.,2.)/viewport;
    float nearest=min(min(distanceMM(coord+dx),distanceMM(coord-dx)),
                      min(distanceMM(coord+dy),distanceMM(coord-dy)));
    if(nearest>planes.y-.5){
      gl_FragColor = sample0;
      return;
    }
    radius=max(radius,min(3.,disk(nearest)));
  }
  // The minimum footprint covers the sub-pixel barbs in the original cutouts.
  // Reject a sharp foreground sample from a defocused background pixel.
  vec4 sum = sample0 * 1.18;
  float w = 1.18;
  vec2 v = vec2(.66,.75127);
  for(int i=0;i<24;i++){
    float r = sqrt((float(i)+.5)/24.);
    float x = radius*r;
    vec2 p = coord+x*v/viewport;
    vec4 c = textureLod(colors,p,0.);
    float other = distanceMM(p);
    float m = 1.-smoothstep(max(1.,disk(other)),max(1.,disk(other))+1.,x);
    float k = mix(1.,m,smoothstep(6.,25.,z-other));
    k *= 1.-.48*r*r;
    sum += k*c;
    w += k;
    v=mat2(-.7373689,.6754903,-.6754903,-.7373689)*v;
  }
  vec4 color=sum/w;
  gl_FragColor=vec4(min(color.rgb,vec3(color.a)),color.a);
}
