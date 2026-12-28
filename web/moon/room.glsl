uniform sampler2D settle;
uniform float roomLight;
uniform float paperLight;

float lattice(float p,float pitch,float pad,float spread){
 float q=abs(mod(p+pitch*.5,pitch)-.5*pitch);
 return 1.-smoothstep(pad,pad+spread,q);
}

vec3 roomShade(vec3 P,vec3 V,vec3 N,float kind,vec3 base,float rough){
 float cavity=vRay.x;
 float metal=kind==1.?1.:.0;
 float varnish=kind==2.||kind==8.||kind==9.?.84:.0;
 vec2 u=vec2(vUV.x,vUV.y);
 vec3 wood=texture2D(walnut,u).rgb;
 vec3 paper=texture2D(hide,vP.xy*.021+vP.z*.047).rgb;
 vec3 finish=texture2D(grain,u).rgb;
 vec2 h=P.xz;
 float cool=smoothstep(-15.,30.,P.y);
 float halo=exp(-length(P-vec3(33.,34.,-104.))*.014);
 vec3 luminous=vec3(0.);
 vec2 pattern=vUV*2.-1.;
 vec2 du=dFdx(pattern),dv=dFdy(pattern);
 vec3 gx=dFdx(P),gy=dFdy(P);
 vec3 boardN=bumpSlope(N,(finish.rg-.5)*.42,u,gx,gy);
 if(kind==30.){
   float along=abs(N.z)>.7?P.x:P.z;
   float crossbar=.49*lattice(along,4.58,.1,.8)+.29*lattice(P.y+12.,14.,.2,1.);
   float clouds=.83+.34*texture2D(patina,vec2(along*.006,P.y*.01)).g;
   float light=(.065+1.13*halo+cool*.144)*(.72+.45*paper.b)*clouds;
   luminous=base*vec3(.48,.753,1.)*light*(1.-crossbar)*.467*paperLight;
 }
 float a=cavity*cavity;
 if(kind==5.||kind==32.||kind==34.){
    base*=max(.121,.96+1.43*(wood.r-.5)+.56*(wood.b-.5));
    rough+=.23*(wood.g-.5)+.17*(finish.b-.5);
    N=boardN;
    varnish=kind==32.?.3:.52;
 }else if(kind==7.||kind==6.){
    base*=.777+paper.b*.362;
    rough=.71;
 }else if(kind==10.||kind==31.){
    float strobe=.91+.035*sin(seconds*4.05+P.z*.44);
    luminous=base*(kind==31.?12.:1.94+.62*paper.b)*strobe;
 }else if(kind==33.){
    vec2 chart=pattern*1.05+vec2(0.,.021);
    float border=max(abs(pattern.x),abs(pattern.y));
    float mark=printAt(chart*.99,vec2(0.,2048.),1024.,du,dv)*step(length(chart),.97);
    float piping=lineAt(border,.937,.006,.004)+lineAt(border,.963,.003,.004);
    float ripple=dot(N,normalize(vec3(.78,.11,.47)));
    base=mix(vec3(.012,.027,.073),vec3(.231,.09,.026),smoothstep(.931,.954,border));
    base*=.67+.47*paper.b;
    float thread=sat(mark*1.25+piping);
    metal=.37*thread;
    base=mix(base,vec3(.76,.346,.13),thread*.617);
    luminous=vec3(.003,.007,.024)*(.71+.44*ripple)+thread*vec3(.053,.026,.008)*(.49+.44*ripple);
 }else if(kind==35.){
    luminous=base*vec3(.091,.044,.062);
    rough=.77;
 }
 vec3 R=reflect(-V,N);
 Pigment m=Pigment(mix(vec3(.04),base,metal),base*(1.-metal),clamp(rough,.14,.82),varnish,0.);
 vec3 dir=normalize(vec3(.49,.87,-.82));
 vec3 blue=vec3(.42,.69,1.);
 vec3 lum=illuminate(m,N,V,R,dir,.12,blue*(.83*sun*vRay.w)*(.37+.63*sash(P)));
 float wall=exp(-abs(P.z+108.)*.018);
 vec3 reflection=studio(R,m.rough)*mix(vec3(.032),base,metal);
 vec3 edges=mix(vec3(.11,.089,.084),blue*.25,smoothstep(-.5,1.,N.y));
 lum+=mix(.53,.19,cool)*((1.-metal)*edges*base+reflection);
 lum+=closeLight(m,P,N,V,R,vec3(37.,63.,-105.),32.,blue*6100.*paperLight);
 lum+=closeLight(m,P,N,V,R,vec3(-34.,10.32,-49.83),3.,vec3(1.,.31,.071)*391.);
 lum+=closeLight(m,P,N,V,R,vec3(60.,17.,-51.8),6.,vec3(1.,.39,.126)*934.);
 lum+=lanterns(m,P,N,V,R);
 if(kind==34.&&P.y> -2.14 && N.y>.24){
   vec3 loss=texture2D(settle,(P.xz+vec2(0.,61.914))/vec2(185.,40.)+.5).rgb;
   a=pow(loss.r,1.78);
   lum*=vec3(.61+.39*loss.g,.78+.22*loss.b,.63+.37*loss.b);
 }
 float radial=smoothstep(39.,74.,length(h*vec2(1.,1.3)));
 float horizon=smoothstep(-35.,9.,P.y);
 float shade=mix(.177,.663,radial)*(.45+.55*horizon);
 lum*=mix(.16,1.,a)*shade;
 vec3 air=blue*.0071;
 float dist=length(P-cameraPosition);
 float fog=1.-exp(-.0037*max(dist-18.,0.));
 lum=mix(lum,air*(1.+3.31*wall),fog);
 if(kind==10.||kind==30.||kind==31.)lum=vec3(0.);
 return (lum+luminous)*roomLight;
}
