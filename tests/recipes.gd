extends SceneTree
const Picking = preload("res://visible.gd")
const Damage = preload("res://strike.gd")
const Cue = preload("res://hud.gd")
const Turn = preload("res://linear.gd")
const Play = preload("res://keys.gd")
const Controller = preload("res://platforms.gd")
const SkinRecipe = preload("res://skin.gd")
const Swing = preload("res://impact.gd")


func _initialize() -> void:
	run.call_deferred()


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
	print("Passed HUD, animation, contact, strike, deck, turns and picking samples")
	quit(0)
