#version 300 es
// The runner adds either VARIANCE or FOUR after the version line.
precision highp float;
precision highp int;
uniform highp sampler2D field;
uniform vec3 V;
uniform vec3 L;
uniform vec3 H;
uniform ivec2 size;
out vec4 result;

float response(vec4 mean) {
    float r2 = mean.a * mean.a;
    float a2 = r2 * r2;
#ifdef VARIANCE
    a2 = min(1.0, a2 + 2.0 * (1.0 - min(1.0, length(mean.xyz))));
#endif
    vec3 N = normalize(mean.xyz);
    float nl = clamp(dot(N, L), 0.0, 1.0);
    float nv = clamp(dot(N, V), 0.0, 1.0);
    float nh = clamp(dot(N, H), 0.0, 1.0);
    float b = (1.0 - nh * nh) + a2 * nh * nh;
    float d = a2 / (3.14159265 * b * b);
    float vis = 0.5 / max(1.e-8, nl * sqrt((1.0 - a2) * nv * nv + a2)
                                  + nv * sqrt((1.0 - a2) * nl * nl + a2));
    float f = 0.04 + 0.96 * pow(max(0.0, 1.0 - dot(V, H)), 5.0);
    return nv > 0.0 ? d * vis * nl * f : 0.0;
}

void main() {
    ivec2 p = ivec2(gl_FragCoord.xy) % size;
#ifdef FOUR
    ivec2 q = p * 2;
    float x = 0.25 * (response(texelFetch(field, q, 0)) +
                      response(texelFetch(field, q + ivec2(1, 0), 0)) +
                      response(texelFetch(field, q + ivec2(0, 1), 0)) +
                      response(texelFetch(field, q + ivec2(1, 1), 0)));
#else
    float x = response(texelFetch(field, p, 0));
#endif
    result = vec4(vec3(x), 1.0);
}
