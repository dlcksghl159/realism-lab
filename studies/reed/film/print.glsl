varying vec2 coord;
uniform sampler2D source;
uniform float grade;
float hash(vec2 p){
 vec3 a=fract(p.xyx*vec3(.1614,.1291,.1345));
 a+=dot(a,a.yzx+19.43);
 return fract((a.x+a.y)*a.z);
}
const vec3 w=vec3(.235,.65,.115);
vec3 daylight(vec3 c){
 vec2 pos=coord*2.-1.;
 float luma=dot(c,vec3(.23,.66,.11));
 vec3 lift=vec3(.014,.039,.038)*(1.-smoothstep(.0,.42,luma));
 vec3 film=lift+c*(vec3(1.104,1.028,.954)+.068*c);
 film=mix(vec3(luma),film,1.042);
 film*=1.-.13*dot(pos,pos);
 return film+vec3(1.,.84,.53)*.039*smoothstep(.04,.92,luma);
}
vec3 glass(vec2 q){
 vec2 texel=vec2(1.)/vec2(textureSize(source,0));
 vec3 total=vec3(0.);
 vec2 axis=vec2(.96,.28);
 for(int j=0;j<32;j++){
    float d=(float(j)+.45)/32.;
    vec3 c=textureLod(source,q+axis*vec2(texel.x/texel.y,1.)*(d*d*.018+.0012),0.).rgb;
    total+=c*smoothstep(.21,.74,dot(c,w));
    axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 return total/32.;
}
vec3 roll(vec3 c){
 // Compress the brightest channel, then scale all three together.
 float x=max(c.r,max(c.g,c.b));
 if(x<=.793)return c;
 float m=.793+.202*(1.-exp(-4.95*(x-.793)));
 return c*m/x;
}
vec3 printLight(vec3 e){
 vec2 r=coord*2.-1.;
 vec3 c=pow(e+.118*glass(coord)*vec3(1.,.91,.72),vec3(.45454545));
 float l=dot(c,w);
 float a=1.-smoothstep(.065,.39,l);
 float b=smoothstep(.29,.81,l);
 vec3 balanced=c*vec3(1.045,1.049,1.03);
 balanced+=vec3(-.022,.012,.041)*a;
 balanced+=vec3(.069,.016,-.042)*b;
 balanced+=vec3(.022,.029,.03)*(1.-smoothstep(.0,.17,l));
 float shade=1.-.13*dot(r,r)*(.73+.33*l);
 vec3 p=balanced*(1.055+.065*smoothstep(.25,.75,l))-.029;
 p=mix(vec3(dot(p,w)),p,.923+.05*a);
 p=roll(max(vec3(.006),p))*shade;
 return p+vec3(hash(gl_FragCoord.xy)-.5)*.006;
}
void main(){
 vec3 e=max(texture2D(source,coord).rgb,vec3(0.));
 vec3 c=pow(e,vec3(1./2.2));
 if(grade==1.)c=daylight(c);
 if(grade>=2.)c=printLight(e);
 gl_FragColor=vec4(c,1.);
}
