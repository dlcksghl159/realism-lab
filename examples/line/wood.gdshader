// The rail top is at local y = 0. Only the table and wooden base get grain.
shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform sampler2D finish : filter_linear, repeat_disable;
varying vec3 mm;
float random_corner(vec2 p) {
	vec3 q=fract(p.xyx*vec3(0.1031,0.11369,0.1273));
	q+=dot(q,q.yzx+19.19);
	return fract((q.x+q.y)*q.z);
}
float value(vec2 p) {
	vec2 i=floor(p), t=fract(p);
	t=t*t*(3.0-2.0*t);
	return mix(mix(random_corner(i),random_corner(i+vec2(1,0)),t.x),
		mix(random_corner(i+vec2(0,1)),random_corner(i+vec2(1,1)),t.x),t.y);
}
void vertex() {
	mm=VERTEX*1000.;
}
void fragment() {
	vec3 data=texture(finish,UV).rgb;
	vec3 c=COLOR.rgb;
	float r=data.g;
	AO=data.r;
	AO_LIGHT_AFFECT=0.5;
	METALLIC=data.b;
	SPECULAR=0.45;
	if(mm.y < -4.5){
		vec2 uv=mm.xz+vec2(0,mm.y*.46);
		float table=step(15.93,-mm.y);
		float far=length(fwidth(uv));
		float band=value(uv*vec2(.019,.066));
		uv.y+=band*1.6+value(uv*.02)*4.;
		float knots=value(uv*vec2(.012,.137));
		float lines=value(uv*vec2(.044,2.56));
		float wood=.57+knots*.46+.16*band+(lines-.5)*.285*(1.-smoothstep(.08,.42,far));
		float seam=exp(-.075*max(0.,abs(mm.z)-24.));
		c*=wood*mix(vec3(.78,.72,.63),vec3(.21,.315,.38)*(1.-.73*seam),table);
		r=0.57+wood*.084;
		SPECULAR=.065+knots*.042;
	}else if(mm.y < -2.18){
		c*=.67+.32*value(mm.zx*vec2(.26,1.72));
	}
	ROUGHNESS=r;
	ALBEDO=OUTPUT_IS_SRGB ? pow(max(c,vec3(0)),vec3(1./2.2)) : c;
}
