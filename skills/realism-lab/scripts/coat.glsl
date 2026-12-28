// Glossy reflection of a horizontal plane. See references/environment.md.
// invSize is the reciprocal of the reflection size in pixels. All heights
// share units. slope is an RMS slope on ONE axis. focalPx assumes square pixels.
float coatWidth(float height, float eyeHeight, float slope, float focalPx) {
  float h = max(0.,height);
  return 2.*max(0.,slope)*focalPx*h/max(eyeHeight+h,1.e-6);
}

vec3 coatMip(sampler2D source, vec2 at, float width) {
  // Box prefilter plus bilinear reconstruction. Width is a standard deviation.
  return textureLod(source,at,log2(max(1.,2.*width))).rgb;
}

vec3 coatLine(sampler2D source, vec2 at, vec2 invSize, vec2 major,
              float width, float viewCosine) {
  // major is a unit screen-space vector in the plane of incidence.
  float minor=width*clamp(viewCosine,0.,1.);
  vec2 stepUV=major*invSize*sqrt(max(0.,(width*width-minor*minor)/3.));
  vec3 center=coatMip(source,at-stepUV,minor)+coatMip(source,at+stepUV,minor);
  vec3 sides=coatMip(source,at-3.*stepUV,minor)+coatMip(source,at+3.*stepUV,minor);
  return (.375*center+.125*sides);
}
