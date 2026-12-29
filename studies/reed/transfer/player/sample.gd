extends SceneTree

# Use a real rendering driver. A headless dummy has no registered render skeleton.
# Godot --path player --script sample.gd -- model.glb times.txt result.bin 60

const GROUPS = ["Left wing", "Right wing", "Feet", "Tail", "Blink"]


func _initialize():
	call_deferred("sample")


func load_rig(path, rate):
	var doc = GLTFDocument.new()
	var state = GLTFState.new()
	state.set_handle_binary_image(GLTFState.HANDLE_BINARY_IMAGE_MODE_EMBED_AS_UNCOMPRESSED)
	var error = doc.append_from_file(path, state)
	if error != OK:
		push_error("Failed to open " + path)
		return null
	return doc.generate_scene(state, rate, false, false)


func shape(node, helper):
	# The skeleton bake ignores morphs. Apply them first to an intermediate.
	var mesh = node.bake_mesh_from_current_blend_shape_mix()
	if helper:
		helper.mesh = mesh
		mesh = helper.bake_mesh_from_current_skeleton_pose()
	var arrays = mesh.surface_get_arrays(0)
	var pos = arrays[Mesh.ARRAY_VERTEX]
	var dir = arrays[Mesh.ARRAY_NORMAL]
	var mat = node.global_transform
	var world = mat * pos
	var normal = Transform3D(mat.basis, Vector3.ZERO) * dir
	return [world, normal]


func sample():
	var args = OS.get_cmdline_user_args()
	if args.size() != 4 or DisplayServer.get_name() == "headless":
		push_error("Use a renderer and supply a GLB, a clock file, an output and a rate")
		quit(2)
		return
	var rate = float(args[3])
	var stage = load_rig(args[0], rate)
	if not stage:
		quit(2)
		return
	root.add_child(stage)
	var player = stage.find_child("AnimationPlayer", true, false)
	var head = stage.find_child("Head", true, false)
	var clip = player.get_animation("Return")
	print(rate, " Hz, ", clip.get_track_count(), " tracks")
	var groups = {}
	for name in GROUPS:
		var m = stage.find_child(name, true, false)
		var helper = null
		if m.skin:
			helper = MeshInstance3D.new()
			m.get_parent().add_child(helper)
			helper.skin = m.skin
			helper.skeleton = m.skeleton
			helper.visible = false
		var mat = m.get_active_material(0)
		print(name, " colors ", mat.vertex_color_use_as_albedo, " alpha ", mat.transparency,
			" clip ", mat.alpha_scissor_threshold, " blend ", m.mesh.blend_shape_mode)
		groups[m] = helper
	var times = FileAccess.get_file_as_string(args[1]).strip_edges().split("\n", false)
	var result = FileAccess.open(args[2], FileAccess.WRITE)
	player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	player.play("Return")
	for line in times:
		player.seek(line.to_float(), true)
		# Ensure that skinning uses this pose, including on a reverse seek.
		await RenderingServer.frame_post_draw
		var pose = head.global_transform
		var axes = PackedVector3Array([pose.basis.x, pose.basis.y, pose.basis.z, pose.origin])
		result.store_buffer(axes.to_byte_array())
		for node in groups:
			for vec in shape(node, groups[node]):
				result.store_buffer(vec.to_byte_array())
	result.close()
	print(times.size(), " samples")
	stage.free()
	quit()
