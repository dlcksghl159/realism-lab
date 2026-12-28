shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;

uniform sampler2D letters : filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2D pigments : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2D slopes : filter_linear_mipmap_anisotropic, repeat_disable;
uniform vec4 left_boot = vec4(0.,10.,0.,0.);
uniform vec4 right_boot = vec4(0.,10.,0.,0.);
uniform vec3 centre = vec3(0.,10.,0.);
uniform vec3 hero = vec3(0., 100., 0.);
uniform bool portable = false;
uniform bool lit = false;
uniform bool detailed = true;
uniform bool hinterland = false;
uniform float sun_lamp = 1.;

varying vec3 where;
varying vec3 outward;

void vertex(){
	where=(MODEL_MATRIX * vec4(VERTEX,1.)).xyz;
	outward=normalize(MODEL_NORMAL_MATRIX*NORMAL);
}

vec3 tint(vec3 c) {
	return OUTPUT_IS_SRGB ? pow(max(c,vec3(0.)),vec3(0.454545)) : c;
}

float footprint(vec3 p,vec4 boot){
	vec3 delta=p-boot.xyz;
	float c=cos(boot.w);
	float s=sin(boot.w);
	vec2 v=mat2(vec2(c,s),vec2(-s,c))*delta.xz;
	float planar=dot(v*vec2(7.45,4.23),v*vec2(7.45,4.23));
	return exp2(-planar*2.8-abs(delta.y)*8.);
}

// Only remove fragments between the eye and the operator. Keep shadows and
// the reflected camera intact. The deck at the feet survives the cut as well.
float occlusion(vec3 p, vec3 eye, vec3 root){
	vec3 to_body=root+vec3(0.,1.,0.)-eye;
	vec3 ray=p-eye;
	float along=dot(to_body,ray)/max(.01,dot(to_body,to_body));
	vec3 d=ray-along*to_body;
	vec3 region=d*vec3(1.12,.62,1.12);
	float cut=1.-smoothstep(.52,1.1,length(region));
	float limit=1.-smoothstep(.83,.98,along);
	float front=smoothstep(-.05,.02,along);
	float height=smoothstep(.06,.32,p.y-root.y);
	return max(1.-smoothstep(.48,1.18,length(ray)),cut*limit*front*height);
}

void fragment(){
	// Keep the underside of a hull out of a reflected ray before it reaches the lake.
	if(!IN_SHADOW_PASS && CAMERA_POSITION_WORLD.y < -1.1 && where.y < -1.1) discard;
	if(!portable && !IN_SHADOW_PASS && CAMERA_POSITION_WORLD.y>0. && hero.y<10.){
		float fade=occlusion(where,CAMERA_POSITION_WORLD,hero);
		float threshold=fract(52.982*fract(dot(floor(FRAGCOORD.xy),vec2(.06711056,.00583715))));
		if(fade>.001 && fade>threshold) discard;
	}
	float kind=floor(UV2.x);
	float ao=clamp(UV2.y,0.,1.);
	float finish=clamp(fract(UV2.x)/0.875,.05,.97);
	vec3 paint=max(vec3(.0035),COLOR.rgb);
	vec3 glow=vec3(0.);
	vec3 ntex=vec3(.5,.5,1.);
	float normal_power=0.;
	float metal=0.0;
	float spec=.35;
	float face=clamp(outward.y,0.,1.);
	float foot=0.;
	float high=0.;
	float mode=(kind>=8.0 && kind<=16.) ? kind-8. : 7.;
	vec2 tex=UV;
	if (kind < 8.) tex*=.77;
	if(kind == 9.)tex=(where.xz+where.yy*vec2(.61,.747))*.24;
	vec2 base=vec2(mod(mode,3.),floor(mode/3.))*672.0;
	vec2 at=(base + vec2(16.0)+640.0*fract(tex))/2016.0;
	vec2 du=dFdx(tex)*(.31746032);
	vec2 dv=dFdy(tex)*(.31746032);
	vec3 film=textureGrad(pigments,at,du,dv).rgb;
	if (OUTPUT_IS_SRGB) film=pow(film,vec3(2.2));
	vec3 nm=textureGrad(slopes,at,du,dv).rgb;
	if(kind>=8. && kind<=16.){
		ntex.xy=nm.xy;
		normal_power=.84;
		finish=mix(finish,nm.b,.69);
		vec3 substrate=film;
		if(kind==9.){
			substrate=mix(film,vec3(dot(film,vec3(.286,.64,.074))),.74);
			normal_power=1.21;
		}
		if(kind==10. || kind==11. || kind>=14.){
			float luma=dot(film,vec3(.23,.71,.06));
			float gain=kind==10.?8.55:(kind==11.?6.3:(kind==15.?9.2:5.25));
			float exposure=clamp(luma*gain,.12,1.3);
			substrate=mix(vec3(exposure),film*1.29,.18);
			normal_power=kind==10.?1.21:.67;
			metal=kind==10.?.51:.24;
		}
		paint*=substrate;
		if(kind==11.) paint*=vec3(.67,.57,.64);
		high=1.;
	}else if(kind==1.){
		metal=.87;
		spec=.48;
	}else if(kind==2.){
		spec=.26;
	}else if(kind==4.){
		metal=.64;
		spec=.84;
		if(lit && where.y > 6.3 && distance(where.xz,vec2(-.006,-19.49))<1.2){
			glow=vec3(3.1,1.53,.29);
			metal=.01;
		}
	}else if(kind==5.){
		glow=paint*(sun_lamp*3.85);
		if(portable && !lit){paint=vec3(.036,.074,.065);glow*=.003;}
	}else if(kind==7.){
		float coverage=texture(letters,UV).r;
		if(coverage<.46) discard;
		paint*=.87+.13*coverage;
		if(portable && lit){glow=vec3(.06,.74,.445);}
	}else if(kind==6.){
		glow=paint*.26;
		metal=.13;
	}else{
		// A repeating surface is subtle on small painted fittings.
		float fleck=clamp((film.g-.079)*1.92,-.12,.095);
		paint*=1.+fleck;
		paint*=mix(.71,.96,smoothstep(.05,.59,ao));
		paint*=1.-.246*smoothstep(.61,.938,paint.r);
		finish=clamp(finish-fleck,.19,.92);
		ntex.xy=nm.xy;
		normal_power=.22;
	}
	if(detailed){
		vec3 delta=where-centre;
		foot=clamp(footprint(where,left_boot)+footprint(where,right_boot),0.,1.);
		foot*=face;
		float body=exp2(-dot(delta.xz,delta.xz)*3.-4.*abs(delta.y));
		ao*=1.-.37*body;
		// Damp oxide near the water absorbs more diffuse light.
		float damp=1.-smoothstep(-1.02,-.32,where.y+.18*nm.b);
		float wet=(damp*.87+.17*(1.-smoothstep(.42,.68,nm.b))*face*high);
		finish=mix(finish,.17,wet*.75);
		paint*=1.-.34*wet;
	}else{
		normal_power=0.;
	}
	ALBEDO=tint(paint*(.77+.23*ao)*(1.-.45*foot));
	ROUGHNESS=finish;
	SPECULAR=spec;
	METALLIC=metal;
	NORMAL_MAP=ntex;
	NORMAL_MAP_DEPTH=normal_power;
	AO=(.12+.88*ao)*(1.-.75*foot);
	AO_LIGHT_AFFECT=.32;
	if(hinterland){
		float haze=1.-exp(-.00123*max(0.,distance(where,CAMERA_POSITION_WORLD)-8.));
		ALBEDO*=1.-haze;
		glow=mix(glow,vec3(.19,.29,.37),haze);
	}
	EMISSION=tint(glow);
}
