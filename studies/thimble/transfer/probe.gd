# Godot headless. See README.md for the data layout and the editor route.
extends SceneTree

const FILES = ["sparse", "feet", "upper", "both", "cover-run", "launch", "Thimble"]
const ACTIONS = ["Rest", "Run"]
const SOLE = Vector3(.00312, 0, 0)
const TOE = Vector3(.01131, 0, 0)
const HEEL = Vector3(-.00507, 0, 0)
const NOSE = Vector3(.02504, -.00486, 0)
const TOP = Vector3(0, .00686, 0)
const SHIN = Vector3(0, -.01084, 0)
var stream: FileAccess
var helper: GDScript
var builder: GDScript


func _initialize():
	main.call_deferred()


func show_pose(player: AnimationPlayer, action: String, step: int, advance: bool, owner):
	var time := step * (4.0 if action == "Rest" else 1.0) / 60.0
	if owner:
		if not owner.restart(action):
			push_error("Clip restart failed")
			return
	else:
		player.play(action)
	if advance:
		player.advance(time)
	else:
		player.seek(time, true)
		player.advance(0.0)


func markers(toy: Node):
	var hips: Node3D = toy.get_node("Motion/Hips")
	var chest: Node3D = hips.get_node("Chest")
	var head: Node3D = chest.get_node("Head")
	var a: Transform3D = toy.get_node("Motion/Boot Near").global_transform
	var b: Transform3D = toy.get_node("Motion/Boot Far").global_transform
	var leg_a: Transform3D = hips.get_node("Hip Near/Knee Near").global_transform
	var leg_b: Transform3D = hips.get_node("Hip Far/Knee Far").global_transform
	var data := PackedFloat32Array()
	for v in [hips.global_position, head.global_position, head.global_transform * NOSE,
			a * SOLE, b * SOLE, a * HEEL, b * HEEL, a * TOE, b * TOE, chest.position]:
		# Back to the studio axes, in millimetres. The chest is relative to the hips.
		data.append_array(PackedFloat32Array([v.x * 1000, -v.z * 1000, v.y * 1000]))
	data.append((leg_a * SHIN).distance_to(a * TOP) * 1000)
	data.append((leg_b * SHIN).distance_to(b * TOP) * 1000)
	stream.store_buffer(data.to_byte_array())


func inventory(a: Animation):
	var tracks := []
	for i in a.get_track_count():
		tracks.append([str(a.track_get_path(i)), a.track_get_type(i), a.track_get_key_count(i)])
	return tracks


func sample(scene: Node, file: String, hz: int, trim: bool, how: String):
	var source: AnimationPlayer = scene.get_node("AnimationPlayer")
	var header := {
		"file": file, "hz": hz, "trim": trim, "mode": how,
		"engine": Engine.get_version_info().string,
	}
	for clip in ACTIONS:
		header[clip] = inventory(source.get_animation(clip))
	stream.store_line(JSON.stringify(header))
	var start := Time.get_ticks_msec()
	for dest in [0, 1]:
		for leave in range(-1, 24):
			for arrive in range(24):
				# Each destination gets a new instance. No hidden visits between pairs.
				var toy := scene.duplicate()
				root.add_child(toy)
				var player: AnimationPlayer = toy.get_node("AnimationPlayer")
				var owner = null
				if how.begins_with("restore"):
					owner = helper.new(toy, player)
				if how == "deterministic":
					player.deterministic = true
				if leave >= 0:
					show_pose(player, ACTIONS[1 - dest], leave, how == "advance", owner)
				show_pose(player, ACTIONS[dest], arrive, how == "advance", owner)
				markers(toy)
				toy.free()
	print(file, " ", hz, " ", trim, " ", how, " ", header.Rest.size(), "/", header.Run.size(),
			" tracks, ", Time.get_ticks_msec() - start, " ms")


func run_file(path: String, file: String, hz: int, trim: bool, how: String) -> bool:
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	var ok := doc.append_from_file(path.path_join(file + ".glb"), state)
	if ok != OK:
		push_error("Could not read " + file)
		return false
	var scene := doc.generate_scene(state, hz, false, trim)
	if scene == null:
		return false
	sample(scene, file, hz, trim, how)
	scene.free()
	return true


func try_helper(folder: String, how: String, file: String, trim: bool) -> bool:
	var scene: Node
	var path := folder.path_join(file + ".glb")
	if trim:
		scene = helper.from_file(path, 60.0)
	else:
		var doc := GLTFDocument.new()
		var state := GLTFState.new()
		if doc.append_from_file(path, state) != OK:
			return false
		scene = doc.generate_scene(state, 60.0, false, false)
	if scene == null:
		return false
	var source: AnimationPlayer = scene.get_node("AnimationPlayer")
	if how in ["chest", "reset", "restore_chest"]:
		var t := Animation.new()
		if how == "reset":
			source.get_animation_library("").add_animation("RESET", t)
		else:
			t = source.get_animation("Rest")
		var channel := t.add_track(Animation.TYPE_POSITION_3D)
		var bone := NodePath("Motion/Hips/Chest")
		t.track_set_path(channel, bone)
		t.position_track_insert_key(channel, 0, scene.get_node(bone).position)
	sample(scene, file, 60, trim, how)
	scene.free()
	return true


func again(folder: String) -> bool:
	for file in ["sparse", "both", "Thimble"]:
		for trim in [true, false]:
			if not try_helper(folder, "restore", file, trim):
				return false
	for how in ["chest", "restore_chest", "reset", "deterministic"]:
		if not try_helper(folder, how, "sparse", true):
			return false
	return true


func fill(folder: String, late: bool) -> bool:
	for file in FILES:
		var model_path := folder.path_join(file + ".glb")
		var scene: Node = helper.from_file(model_path, 60.0)
		if scene == null:
			return false
		var source: AnimationPlayer = scene.get_node("AnimationPlayer")
		if late:
			# A deliberate violation of the fresh-pose contract.
			root.add_child(scene)
			show_pose(source, "Run", 11, false, null)
			source.stop(true)
			root.remove_child(scene)
		var completed: AnimationLibrary = builder.build(source, PackedStringArray(ACTIONS))
		if completed == null:
			push_error("Library refused " + file)
			return false
		source.remove_animation_library("")
		if source.add_animation_library("", completed) != OK:
			return false
		sample(scene, file, 60, true, "late" if late else "fill")
		scene.free()
		if late:
			break
	return true


func main():
	var args := OS.get_cmdline_user_args()
	if args.size() < 3 or args[0] not in ["runtime", "editor", "one", "again", "fill"]:
		push_error("Choose runtime, editor, one, again or fill. Supply a GLB directory and a new output path.")
		quit(2)
		return
	if args.size() != (5 if args[0] == "fill" else (4 if args[0] == "again" else 3)):
		push_error("Check helper arguments")
		quit(2)
		return
	if FileAccess.file_exists(args[2]):
		push_error("Output already exists")
		quit(2)
		return
	stream = FileAccess.open(args[2], FileAccess.WRITE)
	if stream == null:
		push_error("Could not open output")
		quit(2)
		return
	if args[0] == "fill":
		helper = load(args[3])
		builder = load(args[4])
		if not helper or not builder or not fill(args[1], false) or not fill(args[1], true):
			quit(1)
			return
	elif args[0] == "again":
		helper = load(args[3])
		if not helper or not again(args[1]):
			quit(1)
			return
	elif args[0] == "editor":
		var toy: Node = load("res://Thimble.glb").instantiate()
		var config := ConfigFile.new()
		if config.load("res://Thimble.glb.import") != OK:
			quit(1)
			return
		sample(toy, "Thimble", config.get_value("params", "animation/fps"),
				config.get_value("params", "animation/remove_immutable_tracks"), "editor")
		toy.free()
	elif args[0] == "one":
		if not run_file(args[1], "sparse", 60, false, "seek"):
			quit(1)
			return
	else:
		for file in FILES:
			var rates := [30, 59, 60, 120, 240] if file == "Thimble" else [60]
			for hz in rates:
				for trim in [false, true]:
					if not run_file(args[1], file, hz, trim, "seek"):
						quit(1)
						return
		for file in ["sparse", "Thimble"]:
			if not run_file(args[1], file, 60, true, "advance"):
				quit(1)
				return
	stream.close()
	quit(0)
