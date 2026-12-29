extends SceneTree
const Picking = preload("res://visible.gd")
const Damage = preload("res://strike.gd")
const Cue = preload("res://hud.gd")
const Turn = preload("res://linear.gd")
const Play = preload("res://keys.gd")
const Controller = preload("res://platforms.gd")
const SkinRecipe = preload("res://skin.gd")
const Motion = preload("res://carrier.gd")
const Swing = preload("res://impact.gd")


func _initialize() -> void:
	run.call_deferred()


func check_morph() -> void:
	var holder := Node3D.new()
	root.add_child(holder)
	var recipe := Motion.new()
	for paired in [false, true]:
		var clock = recipe.read_motion(holder, "res://morph.glb", paired)
		assert(clock and clock.duration == 10.125 and clock.extra_shapes == (2 if paired else 0))
		var stage = holder.get_child(0)
		var panel = stage.get_node("Panel")
		assert(is_equal_approx(panel.get_blend_shape_value(0), 0.2))
		assert(clock.seek(10.0 - 1.0e-8) and panel.scale == Vector3.ONE)
		assert(clock.seek(10.0) and panel.scale == Vector3.ONE * 0.25)
		assert(clock.seek(11.0) and panel.scale == Vector3.ONE)
		assert(is_equal_approx(panel.get_blend_shape_value(1), 0.8))
		for t in [0.5, -1.0, 0.5, 900.0, 0.5]:
			assert(clock.seek(t))
			if t != 0.5:
				continue
			assert(panel.position == Vector3(0.5, 0, 0))
			assert((panel.basis * Vector3.RIGHT).is_equal_approx(Vector3.UP))
			assert(is_equal_approx(panel.get_blend_shape_value(0), 0.5))
			assert(is_equal_approx(panel.get_blend_shape_value(1), 0.3))
			if paired:
				assert(is_equal_approx(panel.get_blend_shape_value(2), -0.5))
				assert(is_equal_approx(panel.get_blend_shape_value(3), -0.3))
				var arr: Array = panel.bake_mesh_from_current_blend_shape_mix().surface_get_arrays(0)
				assert(arr[0][0].is_equal_approx(Vector3(0.25, -0.075, 0)))
				assert(arr[1][0].distance_to(Vector3(0.20, 0.18, 0.77).normalized()) < 0.0005)
				assert(panel.custom_aabb.has_point(arr[0][0]))
		assert(not clock.seek(NAN) and not clock.seek(INF))
		var mesh = panel.mesh
		panel.mesh = null
		assert(not clock.seek(0.5))
		panel.mesh = mesh
		assert(clock.seek(0.5))
		stage.free()
		assert(not clock.seek(0.5))
	var state := GLTFState.new()
	state.create_animations = false
	var doc := GLTFDocument.new()
	assert(doc.append_from_file("res://morph.glb", state) == OK)
	var stage = doc.generate_scene(state, 30, false, false)
	var panel = stage.get_node("Panel")
	var before = panel.mesh
	var original: Dictionary = state.json.duplicate(true)
	for problem in ["names", "stride", "channel", "field", "curve", "node", "mask"]:
		var data := original.duplicate(true)
		var clip: Dictionary = data.animations[0]
		match problem:
			"names":
				data.meshes[0].extras.targetNames.reverse()
			"stride":
				data.bufferViews[0].byteStride = 12
			"channel":
				clip.channels.append(clip.channels[1])
			"field":
				clip.channels[1].target.path = "color"
			"curve":
				clip.samplers[2].interpolation = "CUBICSPLINE"
			"node":
				data.nodes[0].name = "Other"
			"mask":
				clip.channels.remove_at(0)
		state.json = data
		assert(not Motion.MorphClip.bind_clip(state, stage, true))
		assert(panel.mesh == before)
	stage.free()
	holder.free()


# A synthetic bone path for the tiny triangle's translation channel.
# The full skinned pair goes through GLTFDocument in studies/court/skin-read.gd.
func check_skin() -> void:
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	assert(doc.append_from_file("res://sample.glb", state) == OK)
	var source := Animation.new()
	source.length = 1.0
	var i := source.add_track(Animation.TYPE_POSITION_3D)
	source.track_set_path(i, "Skeleton3D:Probe")
	source.track_insert_key(i, 0.0, Vector3.ZERO)
	var lib := AnimationLibrary.new()
	var player := AnimationPlayer.new()
	assert(lib.add_animation("Original", source) == OK)
	assert(player.add_animation_library("", lib) == OK)
	var adapter = SkinRecipe.new()
	var out: Animation = adapter.with_source_keys(state, player, "Original", 0, "Exact")
	assert(out and out.track_get_key_count(0) == 2 and source.track_get_key_count(0) == 1)
	assert(out.position_track_interpolate(0, 0.5).is_equal_approx(Vector3(0.5, 0, 0)))
	assert(not adapter.with_source_keys(state, player, "Original", 0, "Exact"))
	assert(not adapter.with_source_keys(state, player, "Original", 1, "Other"))
	source.track_set_path(i, "Skeleton3D:Other")
	assert(not adapter.with_source_keys(state, player, "Original", 0, "Other"))
	source.track_set_path(i, "Skeleton3D:Probe")
	source.track_set_key_value(i, 0, Vector3.UP)
	assert(not adapter.with_source_keys(state, player, "Original", 0, "Other"))
	source.track_set_key_value(i, 0, Vector3.ZERO)
	var gltf := state.json
	gltf.animations[0].samplers[0].interpolation = "STEP"
	state.json = gltf
	assert(not adapter.with_source_keys(state, player, "Original", 0, "Other"))
	player.free()


func run() -> void:
	Turn.check_corner()
	Picking.new().check_pick()
	check_morph()
	check_skin()
	Swing.new().check_hit()
	var two_parts: bool = Damage.new().two_parts()
	assert(two_parts)
	var cam := Camera3D.new()
	root.add_child(cam)
	cam.current = true
	var guide = Cue.new()
	var blocked: Array[Rect2] = []
	var bounds := Vector2(800, 600)
	var mark: Vector2 = guide.locate(cam, Vector3(0, 0, -4), bounds, blocked)
	assert(mark == Vector2(400, 255))
	var off: Vector2 = guide.locate(cam, Vector3(9, 0, -1), bounds, blocked)
	assert(off.is_finite() and off.x > 600 and off.x < 710)
	for i in 8:
		off = guide.locate(cam, Vector3(9, 0, -1), bounds, blocked)
	assert(off.x == 758)
	var owner := Node3D.new()
	root.add_child(owner)
	var action = Play.new().start_model(owner, "res://sample.glb", "Drift")
	assert(action != null and action.restart("Drift") and not action.restart("Missing"))
	var player = Controller.new()
	var shape := CollisionShape3D.new()
	shape.shape = CapsuleShape3D.new()
	shape.position.y = 1.0
	player.add_child(shape)
	player.position.y = 0.02
	var platform := AnimatableBody3D.new()
	var floor_shape := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = Vector3(4.0, 0.2, 4.0)
	floor_shape.shape = box
	floor_shape.position.y = -0.1
	platform.add_child(floor_shape)
	root.add_child(platform)
	root.add_child(player)
	for t in 12:
		await physics_frame
	assert(player.is_on_floor() and player.motor.support == platform)
	var x: float = player.position.x
	for t in 25:
		platform.position.x += 0.01
		await physics_frame
	assert(player.is_on_floor() and player.position.x - x > 0.18)
	print("Passed HUD, animation, contact, strike, deck, turns, morph playback and picking samples")
	quit(0)
