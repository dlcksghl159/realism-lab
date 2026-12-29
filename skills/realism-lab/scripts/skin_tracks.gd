extends RefCounted
## Rebuild LINEAR bone tracks after GLTFDocument.generate_scene.
## For validated, unretargeted metre-scale assets with unique, unchanged bone names.
## Keeps the original animation intact. Returns null if the mapping is incomplete.
## Match the first pose to detect e.g. a changed basis or a different animation.

static func _floats(doc: Dictionary, buffers: Array, index: int, kind: String) -> PackedFloat32Array:
	var empty := PackedFloat32Array()
	if index < 0 or index >= doc.accessors.size():
		return empty
	var acc: Dictionary = doc.accessors[index]
	if acc.type != kind or acc.componentType != 5126 or acc.has("sparse"):
		return empty
	var vi := int(acc.get("bufferView", -1))
	if vi < 0 or vi >= doc.bufferViews.size():
		return empty
	var view: Dictionary = doc.bufferViews[vi]
	var bi := int(view.buffer)
	if bi < 0 or bi >= buffers.size() or view.has("byteStride") or view.has("extensions"):
		return empty
	var data: PackedByteArray = buffers[bi]
	var size := int({"SCALAR": 1, "VEC3": 3, "VEC4": 4}[kind]) * 4 * int(acc.count)
	var a := int(view.get("byteOffset", 0))
	var start := a + int(acc.get("byteOffset", 0))
	var stop := start + size
	if size <= 0 or start < a or start < 0 or start % 4 or stop > a + int(view.byteLength):
		return empty
	if stop > data.size():
		return empty
	return data.slice(start, stop).to_float32_array()


static func _insert(clip: Animation, src: Animation, origin: int, times: PackedFloat32Array,
		values: PackedFloat32Array, rotation: bool) -> bool:
	var width := 4 if rotation else 3
	if times.is_empty() or times[0] != 0 or values.size() != width * times.size():
		return false
	if src.track_get_key_count(origin) == 0 or src.track_get_key_time(origin, 0) != 0:
		return false
	var dst := clip.add_track(src.track_get_type(origin))
	clip.track_set_path(dst, src.track_get_path(origin))
	clip.track_set_interpolation_type(dst, Animation.INTERPOLATION_LINEAR)
	clip.track_set_interpolation_loop_wrap(dst, src.track_get_interpolation_loop_wrap(origin))
	var prev := -1.0
	for k in times.size():
		var t := times[k]
		if not is_finite(t) or t <= prev or t > clip.length + 0.000001:
			return false
		prev = t
		var j := k * width
		var v := Vector3(values[j], values[j + 1], values[j + 2])
		if not v.is_finite():
			return false
		if rotation:
			var q := Quaternion(v.x, v.y, v.z, values[j + 3])
			if not q.is_finite() or absf(q.length_squared() - 1.0) > 0.0001:
				return false
			q = q.normalized()
			if k == 0 and absf(q.dot(src.track_get_key_value(origin, 0))) < 0.999999:
				return false
			clip.track_insert_key(dst, t, q)
		else:
			if k == 0 and v.distance_to(src.track_get_key_value(origin, 0)) > 0.00001:
				return false
			clip.track_insert_key(dst, t, v)
	return clip.track_get_key_count(dst) == times.size()


static func restore(state: GLTFState, src: Animation, animation_index: int = 0) -> Animation:
	if not state or not src or src.get_track_count() == 0:
		return null
	var doc := state.json
	var buffers := state.get_buffers()
	if animation_index < 0 or animation_index >= doc.get("animations", []).size():
		return null
	var anim: Dictionary = doc.animations[animation_index]
	if anim.channels.size() != src.get_track_count():
		return null
	var paths := {}
	for i in src.get_track_count():
		var path := src.track_get_path(i)
		if path.get_subname_count() != 1 or not src.track_is_enabled(i):
			return null
		var type := src.track_get_type(i)
		if type != Animation.TYPE_POSITION_3D and type != Animation.TYPE_ROTATION_3D:
			return null
		var mode := "rotation" if type == Animation.TYPE_ROTATION_3D else "translation"
		var key := mode + ":" + String(path.get_subname(0))
		if paths.has(key):
			return null
		paths[key] = i

	var out := Animation.new()
	out.length = src.length
	out.loop_mode = src.loop_mode
	out.step = src.step
	for channel in anim.channels:
		var sampler: Dictionary = anim.samplers[channel.sampler]
		if sampler.get("interpolation", "LINEAR") != "LINEAR" or not channel.target.has("node"):
			return null
		var node: Dictionary = doc.nodes[channel.target.node]
		var mode: String = channel.target.path
		var key: String = mode + ":" + node.get("name", "")
		if not paths.has(key):
			return null
		var rotation := mode == "rotation"
		var times := _floats(doc, buffers, int(sampler.input), "SCALAR")
		var kind := "VEC4" if rotation else "VEC3"
		var values := _floats(doc, buffers, int(sampler.output), kind)
		if not _insert(out, src, paths[key], times, values, rotation):
			return null
		paths.erase(key)
	return out if paths.is_empty() else null
