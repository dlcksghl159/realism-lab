extends CompositorEffect
## A synchronous lab probe. Keep it out of the game loop.

var _packet := PackedByteArray()
var _stamp := 0
var _lock := Mutex.new()
var _shader := RID()
var _pipeline := RID()
var _storage := RID()
const BYTES := 96 * 64 * 24
const SOURCE := """#version 450
layout(local_size_x=8, local_size_y=8, local_size_z=1) in;
layout(rgba16f, set=0, binding=0) readonly uniform image2D pixels;
layout(std430, set=0, binding=1) writeonly buffer Buffer { uint dst[]; };
void main() {
	ivec2 address=ivec2(gl_GlobalInvocationID.xy);
	int id=address.y*96+address.x;
	bool valid=true;
	for(int lane=0; lane<16; ++lane){
		ivec2 p=address*4+ivec2(lane%4,lane/4);
		vec3 f=imageLoad(pixels,p).rgb*2048.0;
		if(id>=5990) {
			valid=valid && all(equal(f,vec3(0.0)));
		} else if (lane<6) {
			uvec3 q=uvec3(f);
			valid=valid && all(equal(f,vec3(q))) && all(lessThan(q,uvec3(2048,2048,1024)));
			dst[id*6+lane]=q.x | (q.y<<11u) | (q.z<<22u);
		} else {
			valid=valid && all(equal(f,vec3(float(id%256+1),float(id/256+1),float(lane))));
		}
	}
	if(id>=5990 || !valid){
		for(int lane=0; lane<6; ++lane) dst[id*6+lane]=valid ? 0u : 0x7fc00000u;
	}
}"""


func _init():
	effect_callback_type = CompositorEffect.EFFECT_CALLBACK_TYPE_POST_TRANSPARENT


func _notification(what):
	if what == NOTIFICATION_PREDELETE:
		var rd := RenderingServer.get_rendering_device()
		if rd and _shader.is_valid():
			rd.free_rid(_shader)
		if rd and _storage.is_valid():
			rd.free_rid(_storage)


func _render_callback(_kind, data):
	var rd := RenderingServer.get_rendering_device()
	var buffers: RenderSceneBuffersRD = data.get_render_scene_buffers()
	var raw := _read(rd, buffers.get_color_layer(0))
	_lock.lock()
	_packet = raw
	_stamp += 1
	_lock.unlock()


func fetch() -> Array:
	_lock.lock()
	var pair := [_stamp, _packet]
	_lock.unlock()
	return pair


func _read(rd: RenderingDevice, rid: RID) -> PackedByteArray:
	if not _shader.is_valid():
		var source := RDShaderSource.new()
		source.source_compute = SOURCE
		var spirv := rd.shader_compile_spirv_from_source(source)
		if spirv.compile_error_compute != "":
			printerr(spirv.compile_error_compute)
			return PackedByteArray()
		_shader = rd.shader_create_from_spirv(spirv)
		_pipeline = rd.compute_pipeline_create(_shader)
		_storage = rd.storage_buffer_create(BYTES)
	var input := RDUniform.new()
	input.uniform_type = RenderingDevice.UNIFORM_TYPE_IMAGE
	input.binding = 0
	input.add_id(rid)
	var dest := RDUniform.new()
	dest.uniform_type = RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER
	dest.binding = 1
	dest.add_id(_storage)
	var bindings := UniformSetCacheRD.get_cache(_shader, 0, [input, dest])
	var work := rd.compute_list_begin()
	rd.compute_list_bind_compute_pipeline(work, _pipeline)
	rd.compute_list_bind_uniform_set(work, bindings, 0)
	rd.compute_list_dispatch(work, 12, 8, 1)
	rd.compute_list_end()
	return rd.buffer_get_data(_storage)
