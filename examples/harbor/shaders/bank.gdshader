shader_type spatial;
render_mode unshaded, fog_disabled, cull_back;

uniform sampler2D diffuse_map : source_color, repeat_disable, filter_linear_mipmap_anisotropic;
uniform sampler2D crinkle : repeat_disable, filter_linear_mipmap_anisotropic;
uniform bool boulder = false;
varying vec3 p;
varying vec3 n_world;
varying vec3 side;
varying vec3 up;
const vec3 SUN=vec3(-0.93541289,0.32820727,-0.13146371);

void vertex(){
	p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
	n_world=normalize(MODEL_NORMAL_MATRIX*NORMAL);
	side=normalize((MODEL_MATRIX*vec4(TANGENT,0.)).xyz);
	up=normalize((MODEL_MATRIX*vec4(BINORMAL,0.)).xyz);
}

vec3 linearize(vec3 c){
	return OUTPUT_IS_SRGB?pow(c,vec3(2.2)):c;
}

void fragment(){
	if(CAMERA_POSITION_WORLD.y < -1.1 && p.y < -1.1) discard;
	vec3 n=normalize(n_world);
	vec3 paint;
	vec3 delta=p-CAMERA_POSITION_WORLD;
	vec3 ray=normalize(delta);
	float dist=length(delta);
	if(boulder){
		paint=linearize(texture(diffuse_map,UV).rgb);
		vec3 detail=texture(crinkle,UV).xyz*2.-1.;
		n=normalize(n*max(.22,detail.z)+side*detail.x+up*detail.y);
		paint*=mix(vec3(.63,.71,.76),vec3(1.),smoothstep(-1.1,.3,p.y));
	}else{
		vec2 tile=(p.xz+p.yy*vec2(.61,.447))*.126;
		vec2 du=dFdx(tile)*.31746;
		vec2 dv=dFdy(tile)*.31746;
		vec2 at=(16.+fract(tile)*640.)/2016.;
		vec2 cliff=at+vec2(.333333,0.);
		vec3 rock=linearize(textureGrad(diffuse_map,cliff,du,dv).rgb);
		vec3 moss=linearize(textureGrad(diffuse_map,at,du,dv).rgb);
		vec3 nm=textureGrad(crinkle,cliff,du,dv).rgb*2.-1.;
		n=normalize(n+vec3(nm.x,.08*nm.x,nm.y)*.61);
		float meadow=smoothstep(.46,.91,n.y+.27*moss.g)*smoothstep(-.61,.94,p.y+.64*nm.x);
		paint=mix(rock*vec3(.71,.76,.81),moss*vec3(.32,.51,.266),meadow);
		paint*=COLOR.rgb;
	}
	float wet=1.-smoothstep(-1.1,-.37,p.y);
	float diffuse=max(.0,dot(n,SUN));
	vec3 sky=vec3(.341,.515,.781)*(.67+.37*n.y);
	vec3 sun=diffuse*vec3(2.27,1.73,1.17);
	vec3 color=paint*(sky+sun)*(1.-.54*wet);
	color+=vec3(.078,.112,.15)*pow(max(.0,dot(n,normalize(SUN-ray))),26.)*(.28+.88*wet);
	float forward=pow(max(0.,dot(ray,SUN)),6.);
	float haze=1.-exp(-.00161*dist);
	vec3 mist=vec3(.305,.452,.611)+forward*vec3(.42,.312,.162);
	color=mix(color,mist,haze);
	ALBEDO=OUTPUT_IS_SRGB?pow(max(vec3(0.),color),vec3(.454545)):color;
}
