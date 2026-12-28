shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;

// Mesh colours are authored in linear light. Vertex colour has no source_color
// conversion in a custom material. GLES uses the sRGB albedo interface.
vec3 display_color(vec3 c) {
	return OUTPUT_IS_SRGB ? mix(12.92*c, 1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055, step(vec3(0.0031308),c)) : c;
}

void fragment() {
	float surface = floor(UV2.x);
	float visibility = clamp(UV2.y,0.0,1.0);
	float roughness = clamp(fract(UV2.x)/0.875,0.07,1.0);
	float metal = 0.0;
	float reflectance = 0.39;
	vec3 pigment = max(COLOR.rgb,vec3(0.003));
	float rim = pow(1.0-max(0.0,dot(normalize(NORMAL),VIEW)),3.0);
	vec3 glow = vec3(0.0);
	if (surface == 1.0) {
		metal = 0.86;
	} else if (surface == 2.0) {
		reflectance = 0.31;
	} else if (surface == 3.0) {
		vec2 threads = UV * vec2(312.0,433.0);
		float fade = 1.0 - smoothstep(0.17,0.46,length(fwidth(threads)));
		float weave = sin(threads.x*6.283)*sin(threads.y*6.283)*fade;
		pigment *= 1.0 + 0.074*weave;
		pigment += 0.041*rim;
		roughness += 0.065*weave;
		reflectance = 0.30;
	} else if (surface == 4.0) {
		pigment = mix(pigment*0.74,vec3(0.055,0.258,0.265),rim);
		metal = 0.47;
		reflectance = 0.86;
	} else if (surface == 5.0) {
		glow = 2.8*pigment;
	} else if (surface == 6.0) {
		pigment *= 0.9;
		glow = pigment*pow(max(0.0,dot(normalize(NORMAL),VIEW)),6.0)*0.28;
		metal = 0.18;
	}
	ALBEDO = display_color(pigment*(0.75+visibility*0.25));
	METALLIC = metal;
	ROUGHNESS = roughness;
	SPECULAR = reflectance;
	AO = 0.12 + 0.88*visibility;
	AO_LIGHT_AFFECT = 0.24;
	EMISSION = display_color(glow);
}
