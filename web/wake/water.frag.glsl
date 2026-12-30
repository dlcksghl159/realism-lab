uniform sampler2D reflection;
in vec3 pointV;
in vec3 normalV;
in vec3 phaseV;
out vec4 outColor;
vec2 ripple(vec2 q, float level){
 // Ripple direction changes with scale. Use the pixel footprint to remove
 // frequencies that no longer fit the screen instead of sharpening at a distance.
 float weight=1.-smoothstep(.33,2.1,level);
 return (detail(q)-.5)*weight;
}
vec4 mirrorAt(vec3 p,vec3 ray,vec3 center,float bias){
 vec2 tangentRay=ray.xz;
 float d=(dot(center.xz-p.xz,tangentRay)-bias)/max(.008,dot(tangentRay,tangentRay));
 vec3 target=p+ray*max(d,.0);
 vec4 projected=project(vec3(target.x,-target.y,target.z));
 vec2 m=projected.xy/projected.w*.5+.5;
 vec4 c=texture(reflection,clamp(m,vec2(.001),vec2(.999)));
 c.a*=smoothstep(-.03,.22,d)*(1.-smoothstep(.467,.501,max(abs(m.x-.5),abs(m.y-.5))));
 vec3 t=pow(max(vec3(.0),c.rgb-.013),vec3(2.164));
 c.rgb=t*.973/max(vec3(.08),1.-.82*t);
 return c;
}
void main(){
 vec3 p=pointV;
 vec3 toEye=eye-p;
 float r=length(toEye);
 vec3 v=toEye/r;
 float t=time*.7853981634;
 vec2 q=phaseV.xy;
 float J=phaseV.z;
 vec3 baseN=normalize(normalV);
 float px=max(length(dFdx(q)),length(dFdy(q)));
 vec2 swellA=detail(q*vec2(2.,2.8)+vec2(2.*sin(t),3.*cos(t)));
 vec2 whirl=q+(.046*swellA-.023);
 vec2 grains=vec2(sin(t),cos(t));
 vec2 n1=ripple(whirl*vec2(6.32,10.)+grains*2.07,px*10.);
 const mat2 M=mat2(.81,-.586,.586,.81);
 vec2 n2=ripple((M*whirl)*vec2(13.,31.)-grains.yx*2.38,px*31.);
 vec2 n3=ripple((M*q)*vec2(36.,68.)+n1+3.32*grains,px*68.);
 vec2 n4=ripple(q*vec2(108.,135.)+n2+2.39*grains.yx,px*136.);
 vec2 toBuoy=p.xz-core.xz;
 float radius=length(toBuoy);
 vec2 radial=toBuoy/(.0002+radius);
 float edge=radius-.458;
 float wet=smoothstep(-.20,.08,p.y-core.y);
 float bend=exp(-abs(edge)*4.95);
 #ifdef ECONOMY
 float veins=.5+.35*n1.x+.42*n2.y;
 #else
 float veins=fbm(whirl*5.43+grains*1.32+7.);
 #endif
 float breakUp=veins*.6+.4*swellA.x;
 float wake=sin(edge*36.-8.*t+.86*veins)+.4*sin(edge*64.-11.*t+2.*n1.x);
 vec2 e=(.119*n1+.131*n2+.157*n3+.087*n4)*(.5+breakUp*1.1);
 e+=ripple((M*q)*vec2(2.79,4.86)+grains.yx*.58,px*4.86)*.16;
 e+=radial*(wake*.077*bend);
 vec3 N=normalize(baseN+vec3(e.x,0.,e.y));
 float nv=sat(dot(N,v));
 vec3 ray=reflect(-v,N);
 vec3 sky=skyLight(ray);
 vec3 lower=vec3(.014,.068,.078)+vec3(.058,.124,.126)*smoothstep(-.38,.0,ray.y);
 sky=mix(lower,sky,smoothstep(-.032,.159,ray.y));
 float viewFade=smoothstep(.01,.097,ray.y);
 #ifdef SIMPLE_REFLECTION
 vec2 spec=p.xz+ray.xz*radius;
 float delta=length(spec-core.xz);
 vec4 hull=vec4(.21,.058,.028,(1.-smoothstep(.08,.46,delta))*.61);
 vec4 coast=vec4(0.);
 #else
 vec4 hull=mirrorAt(p,ray,core,.129);
 vec4 coast=mirrorAt(p,ray,vec3(3.,1.,-29.4),1.);
 #endif
 float behind=step(.0,dot(v.xz,p.xz-core.xz));
 sky=mix(sky,coast.rgb,coast.a*viewFade*.61*smoothstep(2.,7.,radius));
 float fade=1.-smoothstep(1.35,5.,radius);
 float cov=hull.a*behind*fade;
 sky=mix(sky,hull.rgb,cov*.89);
 float darken=shadowAt(p,baseN);
 float facing=sat(dot(N,sun));
 float back=pow(sat(dot(-v,sun)),3.2);
 float volume=sat((p.y+.24)*1.72+breakUp*.18);
 vec3 liquid=mix(vec3(.005,.041,.076),vec3(.009,.163,.191),volume);
 liquid+=vec3(.016,.105,.078)*sat(J+.37)*(.58+facing);
 liquid+=vec3(.026,.163,.109)*back*pow(volume,3.)*darken;
 float strand=pow(sat(.46+.88*J),3.)*breakUp;
 liquid+=vec3(.052,.19,.146)*strand;
 float occlusion=1.-.76*exp(-max(0.,edge)*4.21);
 liquid*=occlusion*(.39+.61*darken);
 liquid=mix(liquid,vec3(.063,.042,.024),exp(-abs(edge)*9.)*wet*.78);
 // The narrow lobe follows reflected sunlight. The broader lobe takes
 // over as the smaller normals disappear into a pixel.
 float area=sat(px*10.);
 float d=length(ray-sun);
 float energy=exp(-sq(d/(.023+.046*area)))*9.39+
              exp(-sq(d/.106))*.33+exp(-sq(d/.214))*.083;
 float exposed=mix(.42,1.,darken);
 vec3 glitter=vec3(2.54,1.31,.412)*energy*(1.-cov)*exposed;
 glitter+=vec3(1.,.98,.779)*pow(sat(dot(ray,normalize(lensCenter-p))),189.)*fade*.6;
 float fresnel=.023+.71*pow5(1.-nv);
 fresnel=mix(fresnel,.215,sat(.8*area));
 vec3 color=mix(liquid,sky,fresnel)+glitter;
 // Intersecting ring, crest streaks, pin bubbles. Darkened under the float.
 #ifdef ECONOMY
 float lather=.5+.52*n3.y+.43*n2.x;
 #else
 float lather=fbm(q*vec2(27.,46.)+3.*n2+grains*2.28);
 #endif
 float bits=noise2(q*144.+4.*grains+3.*n3);
 float trail=exp(-abs(edge+.006+(lather-.5)*.072)*26.3);
 float rim=trail*smoothstep(.344,.688, .48*bits+.41*lather+.31*wet);
 float crest=smoothstep(.51,.78,J)*smoothstep(.534,.69,.5*breakUp+.5*lather);
 float spray=smoothstep(.711,.86,.26*lather+.22*breakUp+.52*bits)*bend;
 float foam=sat(.79*rim+crest*.47+spray);
 color=mix(color,vec3(.875,.965,.835)*(.63+.58*darken),foam*(1.-smoothstep(.012,.035,px)));
 float haze=1.-exp(-max(r-6.,0.)*.018);
 color=mix(color,fogLight(-v)*.82,haze);
 color+=vec3(.069,.041,.014)*exp(-length(v+sun)*12.);
 outColor=vec4(displayRGB(color,gl_FragCoord.xy),defocus(p));
}
