shader_type spatial;
render_mode unshaded, fog_disabled, cull_back;
uniform sampler2D slopes : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
varying float height;
void vertex(){
	height = VERTEX.y;
}
void fragment(){
	// The surveyed lake is 0.08 mm above the nominal water plane.
	// Omit that plateau in both views before the depth test can expose it.
	if(height < -1.094) discard;
	ALBEDO = texture(slopes, vec2(UV.x,clamp(UV.y,.003,.997))).rgb;
}
