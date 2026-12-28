shader_type spatial;
render_mode unshaded, cull_disabled, blend_add, depth_draw_never, fog_disabled;

uniform vec3 tint : source_color = vec3(1.,.68,.22);
uniform float energy = 1.;
uniform float advance = 0.;
uniform float streak = 0.;
uniform float width = 1.;

void vertex(){
	vec3 center=(VIEW_MATRIX*MODEL_MATRIX*vec4(0.,0.,0.,1.)).xyz;
	vec3 aim=center-advance*normalize(center);
	POSITION=PROJECTION_MATRIX*vec4(aim+VERTEX*width,1.);
}
void fragment(){
	vec2 d=UV-.5;
	float r=length(d);
	float near=exp(-26.*r*r);
	float lobe=exp(-8.*r);
	float line=exp(-128.*abs(d.y)-7.*abs(d.x));
	float intensity=(.68*near+.5*lobe+streak*line)*(1.-smoothstep(.37,.5,r));
	ALBEDO=tint;
	ALPHA=clamp(intensity*energy,0.,1.);
}
