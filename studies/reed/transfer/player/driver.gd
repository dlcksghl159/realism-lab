extends RefCounted
## Comparison harness only. Expects the unmodified kingfisher.glb from this study.

var stage: Node3D
var player: AnimationPlayer
var clock
var tracks := 0
var keys := 0
var import_us := 0
var configure_us := 0


func open(path: String, helper: Script, mode: String, rate := 30.0) -> bool:
	var start := Time.get_ticks_usec()
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	state.set_handle_binary_image(3) # Embedded, uncompressed. Also works with Godot 4.5.
	state.create_animations = mode in ["native", "keys"]
	if doc.append_from_file(path, state) != OK:
		return false
	stage = doc.generate_scene(state, rate, false, false)
	import_us = Time.get_ticks_usec() - start
	if not stage:
		return false
	var before := Time.get_ticks_usec()
	if state.create_animations:
		player = stage.find_child("AnimationPlayer", true, false)
		player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
		if mode == "keys":
			var library := player.get_animation_library("")
			var replay := _animation(state, helper)
			if not replay:
				return false
			library.remove_animation("Return")
			if library.add_animation("Return", replay) != OK:
				return false
		var clip := player.get_animation("Return")
		tracks = clip.get_track_count()
		for i in tracks:
			keys += clip.track_get_key_count(i)
		player.play("Return")
	elif mode in ["direct", "paired"]:
		clock = helper.bind_clip(state, stage, mode == "paired")
		if not clock:
			return false
	else:
		return false
	configure_us = Time.get_ticks_usec() - before
	return true


func seek(t: float) -> bool:
	if player:
		player.seek(t, true)
		return true
	return clock.seek(t)


# A separate control. The engine interpolates the file's actual key times.
# Keep the AnimationPlayer, clip name, step flags and matching morph names.
func _animation(state: GLTFState, helper: Script) -> Animation:
	var clip := Animation.new()
	clip.length = player.get_animation("Return").length
	var roles := {
		"translation": Animation.TYPE_POSITION_3D, "rotation": Animation.TYPE_ROTATION_3D,
		"scale": Animation.TYPE_SCALE_3D, "weights": Animation.TYPE_BLEND_SHAPE
	}
	var types := {"translation": "VEC3", "rotation": "VEC4", "scale": "VEC3", "weights": "SCALAR"}
	var widths := {"translation": 3, "rotation": 4, "scale": 3, "weights": 1}
	var doc := state.json
	var source: Dictionary = doc.animations[0]
	for channel in source.channels:
		var target: Dictionary = channel.target
		var spec: Dictionary = doc.nodes[target.node]
		var obj := stage.find_child(spec.name, true, false)
		var field: String = target.path
		var sampler: Dictionary = source.samplers[channel.sampler]
		var ticks: PackedFloat32Array = helper._block(state, sampler.input, "SCALAR", 1).to_float32_array()
		var values: PackedFloat32Array = helper._block(
			state, sampler.output, types[field], widths[field]
		).to_float32_array()
		var weights := field == "weights"
		var width: int = obj.mesh.get_blend_shape_count() if weights else widths[field]
		var hold: bool = sampler.get("interpolation") == "STEP"
		if not ticks.size() or values.size() != ticks.size() * width:
			return null
		for j in (width if weights else 1):
			var path := String(stage.get_path_to(obj))
			if weights:
				path += ":" + String(obj.mesh.get_blend_shape_name(j))
			var k := clip.add_track(roles[field])
			clip.track_set_path(k, NodePath(path))
			clip.track_set_interpolation_loop_wrap(k, false)
			clip.track_set_interpolation_type(
				k, Animation.INTERPOLATION_NEAREST if hold else Animation.INTERPOLATION_LINEAR
			)
			for i in ticks.size():
				var a := i * width
				if weights:
					clip.blend_shape_track_insert_key(k, ticks[i], values[a + j])
				elif width == 4:
					var q := Quaternion(values[a], values[a + 1], values[a + 2], values[a + 3])
					clip.rotation_track_insert_key(k, ticks[i], q.normalized())
				else:
					clip.track_insert_key(k, ticks[i], Vector3(values[a], values[a + 1], values[a + 2]))
			if clip.track_get_key_count(k) != ticks.size():
				return null
	return clip
