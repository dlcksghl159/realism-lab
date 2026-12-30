in vec2 uv;
out vec4 outColor;
void main(){
 vec3 v=normalize((rightAxis*uv.x*extent.x+upAxis*uv.y*extent.y)-viewZ);
 vec3 c=horizon(cloudSky(v),v);
 c+=vec3(.34,.19,.06)*exp(-length(v-sun)*7.);
 outColor=vec4(displayRGB(c,gl_FragCoord.xy),1.);
}
