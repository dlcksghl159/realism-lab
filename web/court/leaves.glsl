varying vec2 chart;
uniform sampler2D shoot;
vec4 leaf(vec2 uv){
 vec4 t=texture2D(shoot,uv*.25,-.283);
 float y=floor(uv.y);
 // Fine grasses and needles lose more area during reduction.
 float threshold=y<1.5?.496:y<2.5?(uv.x<2.?.451:.5):.429;
 if(t.a<threshold)discard;
 return t;
}
