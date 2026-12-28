shader_type sky;
uniform sampler2D hemisphere : repeat_enable,filter_linear_mipmap;

void sky(){
	vec3 d = normalize(EYEDIR);
	float east = atan(d.x,-d.z);
	float u = (2458.5/4096.) + (east+radians(82.0))/TAU;
	float v = clamp(acos(clamp(d.y,-1.,1.))/PI*(2048./1136.),0.002,0.986);
	vec3 e = textureLod(hemisphere, vec2(u,v), 0.).rgb;
	vec3 raw = (pow(vec3(145.),e)-1.) * 0.125;
	// The background and small reflection mips share the measured orientation.
	vec3 source = vec3(-0.93541289,0.32820727,-0.13146371);
	float s = max(0.,dot(d,source));
	float solar = smoothstep(0.999979,0.999993,s);
	vec3 lit = raw + vec3(4.,3.7,2.9)*solar;
	COLOR = pow(max(lit,vec3(0.001)),vec3(0.454545));
}
