shader_type spatial;
render_mode unshaded, cull_back, fog_disabled;

uniform sampler2D forest : source_color, repeat_disable, filter_linear_mipmap_anisotropic;
uniform float seconds = 0.;

varying vec3 p;
varying float shade;
const vec3 SUN=vec3(-0.93541289,0.32820727,-0.13146371);

void vertex(){
	float phase=6.283*UV2.y;
	float wind=sin(seconds*1.71+phase)+.68*cos(3.84*seconds+2.3*phase);
	VERTEX.xz+=vec2(.095,-.039)*wind*UV2.x*UV2.x;
	p=VERTEX;
	shade=.78+.26*UV2.x;
}

void fragment(){
	vec4 tree=texture(forest,UV);
	if(tree.a<.355) discard;
	vec3 color=OUTPUT_IS_SRGB?pow(tree.rgb,vec3(2.2)):tree.rgb;
	vec3 delta=p-CAMERA_POSITION_WORLD;
	vec3 ray=normalize(delta);
	float dist=length(delta);
	float forward=pow(max(0.,dot(normalize(ray.xz),normalize(SUN.xz))),8.);
	float haze=1.-exp(-.00123*dist/(1.+max(0.,p.y)*.00190));
	vec3 mist=vec3(.306,.462,.613)+forward*vec3(.435,.341,.179);
	color*=shade*COLOR.rgb*1.29;
	color=mix(color,mist,haze);
	ALBEDO=OUTPUT_IS_SRGB?pow(max(vec3(0.),color),vec3(.454545)):color;
}
