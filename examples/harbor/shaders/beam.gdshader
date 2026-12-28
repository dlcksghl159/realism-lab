shader_type spatial;
render_mode unshaded, cull_back, blend_add, depth_draw_never, fog_disabled;

// Integrate a widening light shaft between the entry and exit of the cone.
// The mesh caps the illuminated region. Its local +Y axis is the optical axis.
varying vec3 surface;
varying vec3 eye;
uniform float strength = 0.;

void vertex(){
	surface=VERTEX+vec3(0.,21.,0.);
	eye=(inverse(MODEL_MATRIX)*vec4(CAMERA_POSITION_WORLD,1.)).xyz+vec3(0.,21.,0.);
}

float density(vec3 p){
	float z=max(p.y,0.);
	float w=.35+.07143*z;
	float q=length(p.xz)/w;
	float center=exp(-q*q*4.1);
	float streak=.87+.12*cos(22.*p.x/w)*cos(15.*p.z/w);
	return (center*1.06+.08)*(1.-smoothstep(.53,.99,q))*
		streak*(1.-smoothstep(13.,41.,z))/(1.+.15*z);
}
void fragment(){
	vec3 ray=normalize(surface-eye);
	float radius=.35+.07143*eye.y;
	float k=.07143*ray.y;
	float a=dot(ray.xz,ray.xz)-k*k;
	float b=dot(ray.xz,eye.xz)-radius*k;
	float c=dot(eye.xz,eye.xz)-radius*radius;
	float det=max(.0,b*b-a*c);
	float end0=(-b-sqrt(det))/(abs(a)<.00001?.00001:a);
	float end1=(-b+sqrt(det))/(abs(a)<.00001?.00001:a);
	float front=distance(surface,eye);
	float far_cap=abs(ray.y)<.001?90.:(ray.y>0.?(42.-eye.y)/ray.y:-eye.y/ray.y);
	float back=min(max(end0,end1),far_cap);
	if(a<=0.)back=far_cap;
	float reach=clamp(back-front,0.,32.);
	float light=0.;
	for(int i=0;i<8;i++){
		light+=density(surface+ray*(reach*(float(i)+.5)*.125));
	}
	float phase=.58+.82*pow(max(.0,-ray.y),4.);
	ALBEDO=vec3(1.,.794,.446);
	ALPHA=clamp(light*reach*.125*phase*strength,0.,.95);
}
