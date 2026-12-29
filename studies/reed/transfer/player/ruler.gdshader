shader_type spatial;
render_mode unshaded, fog_disabled, cull_disabled, depth_draw_never, depth_test_disabled, skip_vertex_transform;
// Each 4 x 4 point carries six float words and ten address witnesses.
// Each color channel stores an exact multiple of 1/2048 on this RGBA16F pass.
uniform int offset = 0;
varying flat vec3 world_pos;
varying flat vec3 world_dir;
varying flat int lid;
void vertex() {
	world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	world_dir = normalize(mat3(MODEL_MATRIX) * NORMAL);
	int i = VERTEX_ID + offset;
	lid = i;
	vec2 grid = vec2(float(i % 96), float(i / 96)) + 0.5;
	POINT_SIZE = 4.0;
	POSITION = vec4(grid / vec2(96.0,64.0) * 2.0 - 1.0, 0.5, 1.0);
}
void fragment() {
	ivec2 sub = ivec2(POINT_COORD * 4.0);
	int lane = sub.x + sub.y * 4;
	vec3 outval;
	if (lane < 6) {
		float v = lane<3 ? world_pos[lane] : world_dir[lane-3];
		uint n = floatBitsToUint(v);
		outval = vec3(float(n & 2047u), float((n >> 11u) & 2047u), float(n >> 22u));
	} else {
		outval = vec3(float(lid % 256) + 1.0, float(lid / 256) + 1.0, float(lane));
	}
	ALBEDO=outval/2048.0;
}
