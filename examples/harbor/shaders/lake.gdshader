shader_type spatial;
render_mode unshaded, cull_back, fog_disabled;

uniform sampler2D shoreline : repeat_disable, filter_linear_mipmap;
uniform vec2 buoys[5];
uniform sampler2D ripples : repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D mirror_map : source_color, repeat_disable, filter_linear;
uniform sampler2D horizon_map : source_color, repeat_enable, filter_linear_mipmap;
uniform sampler2D atmosphere : repeat_enable, filter_linear;
uniform bool mirror_on = true;
uniform float seconds = 0.;
uniform float ferry_x = 1.;
uniform float ferry_speed = 0.;
uniform float wash = 0.0;

varying vec3 world;
varying vec2 shoulder;

const vec3 SUN = vec3(-0.93541289,0.32820727,-0.13146371);

vec3 display_color(vec3 linear) {
	return OUTPUT_IS_SRGB ? pow(max(linear,vec3(0.)),vec3(0.454545)) : linear;
}

vec3 linear_color(vec3 srgb) {
	return OUTPUT_IS_SRGB ? pow(max(srgb,vec3(0.)),vec3(2.2)) : srgb;
}

void swell(inout vec3 position, inout vec2 slope, vec2 origin, vec2 axis, float period, float height, float phase){
	float k = TAU/period;
	float clock = k*dot(axis,origin)-seconds*sqrt(k*9.81)+phase;
	position.y += height*sin(clock);
	position.xz += axis*height*0.39*cos(clock);
	slope += k*height*axis*cos(clock);
}

void vertex(){
	// Allocate vertices to the fifty metres around the action.
	vec2 st = VERTEX.xz/46.0;
	VERTEX.xz += sign(st)*pow(abs(st),vec2(13.0))*2860.0;
	vec2 field = VERTEX.xz;
	vec2 slope = vec2(0.);
	float falloff = 1.-smoothstep(27.,65.,length(field));
	swell(VERTEX,slope,field,vec2(0.93,0.37),5.63,0.054*falloff,1.5);
	swell(VERTEX,slope,field,vec2(0.75,-0.661),3.68,0.027*falloff,0.4);
	swell(VERTEX,slope,field,vec2(-0.33,0.944),7.64,0.041*falloff,5.1);
	swell(VERTEX,slope,field,vec2(0.992,0.126),13.74,0.059*falloff,3.2);
	world = (MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
	shoulder = slope;
}

float slab(vec2 p,vec2 b){
	vec2 h=abs(p)-b;
	return length(max(h,vec2(0.)))+min(max(h.x,h.y),0.);
}

vec3 far_light(vec3 d){
	float east=atan(d.x,-d.z);
	vec2 uv=vec2((2458.5/4096.)+(east+radians(82.))/TAU,clamp(acos(clamp(d.y,-1.,1.))/PI*(2048./1136.),.002,.986));
	vec3 sky=(pow(vec3(145.),textureLod(atmosphere,uv,0.).rgb)-1.)*.125;
	float altitude=asin(clamp(d.y,-1.,1.));
	vec3 shore=linear_color(textureLod(horizon_map,vec2(east/TAU,clamp(altitude/.65,0.012,.992)),1.4).rgb);
	return mix(shore,min(vec3(2.),sky),smoothstep(.195,.334,altitude));
}

void fragment(){
	vec2 p=world.xz;
	float t=seconds;
	vec3 eye=CAMERA_POSITION_WORLD;
	vec3 view=normalize(eye-world);
	float dist=length(eye-world);
	vec2 swell_uv=p*.057+vec2(-.029,.013)*t;
	vec3 broad=texture(ripples,swell_uv).xyz-.5;
	vec3 fine=texture(ripples,p*.173+vec2(-.056,-.031)*t).xyz-.5;
	vec3 cap=texture(ripples,p.yx*.392+vec2(-.079,.038)*t).xyz-.5;
	vec2 slope=shoulder+broad.xy*.36+fine.xy*.207+cap.yx*.126;
	slope*=mix(1.,.35,smoothstep(15.,115.,dist));
	vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
	vec3 reflection=reflect(-view,n);
	vec2 offset=(VIEW_MATRIX*vec4(slope.x,0.,slope.y,0.)).xy;
	vec2 uv=vec2(SCREEN_UV.x,1.-SCREEN_UV.y);
	uv+=vec2(-offset.x,offset.y)*vec2(.20,.41)+vec2(0.,(world.y+1.1)*1.4/max(4.,dist));
	vec3 light=far_light(reflection);
	if(mirror_on){
		vec2 valid=smoothstep(vec2(0.),vec2(.025),min(uv,1.-uv));
		vec3 reflected=linear_color(texture(mirror_map,clamp(uv,.002,.998)).rgb);
		light=mix(light,reflected,valid.x*valid.y);
	}
	float nl=max(0.02,dot(n,SUN));
	float nv=clamp(dot(n,view),.005,1.);
	vec3 half_dir=normalize(view+SUN);
	float nh=clamp(dot(n,half_dir),0.,1.);
	float nh2=nh*nh;
	float a2=mix(.0014,.009,smoothstep(20.,88.,dist));
	float den=1.+nh2*(a2-1.);
	float d=a2/(PI*den*den);
	float fr=.0204+.9796*pow(1.-nv,5.);
	float spec_f=.0204+.9796*pow(1.-max(0.,dot(view,half_dir)),5.);
	float glint=spec_f*d*nl/(4.*(nl*(1.-.045)+.045)*(nv*(1.-.045)+.045));
	float sea_shadow=1.;
	float contact=0.;
	float wake=0.;
	float foam=0.;
	if(wash > 0.0){
		vec2 f=p-vec2(ferry_x,-1.96);
		float boat=slab(f,vec2(4.02,1.55))-.21;
		float jetty=slab(p-vec2(0.,6.),vec2(4.67,4.13));
		float end_pier=slab(p-vec2(-.5,-18.),vec2(4.32,3.55));
		float rotor=length(p-vec2(0.,-9.15))-2.93;
		float edge=wash<1.5 ? boat : min(min(jetty,end_pier),min(boat,rotor));
		sea_shadow=.35+.65*smoothstep(-.6,1.9,edge);
		float moving=min(boat,rotor);
		float static_weight=0.;
		if(wash>2.5){
			// R is metres to the mean waterline / 4. G and B carry
			// approximate sun and overhead obstruction at that height.
			float outside=smoothstep(106.,115.,max(abs(p.x),abs(p.y)));
			vec3 bank=mix(texture(shoreline,p/232.+.5).rgb,vec3(1.,0.,0.),outside);
			for(int i=0;i<5;i++){
				moving=min(moving,length(p-buoys[i])-.756);
			}
			edge=min(4.*bank.r,moving);
			static_weight=smoothstep(-.21,.2,moving-4.*bank.r);
			contact=max(bank.b,1.-smoothstep(-.28,1.08,edge));
			sea_shadow=(1.-.71*bank.g)*(1.-.35*contact);
		}
		float noise=.62*broad.z+.53*fine.z+.38*cap.z;
		float line=sin(10.*edge-2.4*t+11.*noise);
		foam=(1.-smoothstep(.033,.67,abs(edge+noise*.5))) * smoothstep(.07,.49,noise+.18+.13*line);
		if(wash>2.5){
			// The wake is wider than the broken line on the rocks.
			float reach=mix(.55,.34,static_weight);
			float film=1.-smoothstep(.012,reach,abs(edge+.41*noise));
			foam=film*smoothstep(.07,.52,noise+.145+.101*line);
			foam*=mix(.81,.65,static_weight)*(.47+.53*sea_shadow);
		}
		float tail=-sign(ferry_speed)*f.x-3.48;
		float wake_dist=abs(abs(f.y)-(.95+.27*tail));
		wake=smoothstep(-.3,1.0,tail)*(1.-smoothstep(1.0,6.2,tail))*(1.-smoothstep(.0,.94,wake_dist));
		foam+=wake*smoothstep(-.14,.27,noise)*smoothstep(.3,1.76,abs(ferry_speed));
	}
	vec3 scatter=mix(vec3(.006,.071,.079),vec3(.013,.162,.182),clamp(.54+1.4*(world.y+1.1)+.48*broad.z,0.,1.));
	scatter*=sea_shadow*(.81+.29*nl);
	vec3 water=mix(scatter,light*vec3(.68,.82,.86),.067+.876*fr);
	water*=1.-.31*contact;
	water+=vec3(1.58,1.29,.93)*min(4.,glint)*sea_shadow;
	water=mix(water,vec3(.56,.73,.76),min(1.,foam)*.88);
	water=mix(water,vec3(.312,.443,.54),smoothstep(81.,760.,dist)*.46);
	ALBEDO=display_color(water);
}
