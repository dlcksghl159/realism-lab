// Local scattering on the eye segment only. Radius and distance are in scene cm.
uniform float mist;
uniform float raysOn;
uniform float ember;
uniform float drifting;

float lanternAir(vec3 dir,float range,vec3 lightPos,float r) {
 vec3 to=lightPos-cameraPosition;
 float along=dot(to,dir);
 vec3 side=to-dir*along;
 float sq=dot(side,side),r2=r*r;
 float cutoff=32.*r2;
 if(sq>=cutoff)return 0.;
 float high=sqrt(max(0.,cutoff-sq));
 float a=max(-along,-high);
 float b=min(range-along,high);
 if(b<=a)return 0.;
 float h=sqrt(sq+r2);
 // Subtract the inverse square value at the boundary for a continuous join.
 return max(0.,r*((atan(b/h)-atan(a/h))/h-(b-a)/(cutoff+r2)));
}

vec3 localAir(vec3 p,vec3 V) {
 if(mist<=0.||vision>0.)return vec3(0.);
 float d=length(cameraPosition-p);
 float c=1.+drifting*(.043*sin(4.41*seconds)+.022*sin(13.78*seconds));
 float l=lanternAir(-V,d,vec3(-40.,12.75,-30.),3.9)*.203*c;
 l+=lanternAir(-V,d,vec3(51.72,9.,16.),2.78)*.146;
 l+=lanternAir(-V,d,vec3(-34.,10.43,-49.83),1.71)*c*.185;
 l+=lanternAir(-V,d,vec3(60.,17.,-51.8),5.4)*.174;
 float moonAir=lanternAir(-V,d,vec3(0.,24.,-55.),9.);
 vec3 lunar=mix(vec3(.061,.182,.341),vec3(1.,.673,.338),orb);
 return mist*(vec3(1.,.387,.077)*l*ember+moonAir*lunar*(.035+.12*orb));
}
