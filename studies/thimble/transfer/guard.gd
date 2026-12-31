extends SceneTree
# Run with the absolute path to rigid_tracks.gd after --. Godot 4.8.
var lib: GDScript
var failures := 0
var total := 0


func _initialize():
	checks.call_deferred()


func expect(flag: bool, reason: String):
	total += 1
	if not flag:
		push_error(reason)
		failures += 1


func checks():
	lib = load(OS.get_cmdline_user_args()[0])
	var model := Node3D.new()
	root.add_child(model)
	var part := Node3D.new()
	part.name = "Jaw"
	model.add_child(part)
	part.rotation = Vector3(0.24, 0.18, 0.07)
	part.scale = Vector3(0.7, 1.2, 2.0)
	part.position = Vector3(1, -3, 4)
	var pose := part.transform
	var bone := Skeleton3D.new()
	bone.name = "Skel"
	model.add_child(bone)
	var player := AnimationPlayer.new()
	model.add_child(player)
	var source := AnimationLibrary.new()
	player.add_animation_library("", source)
	var open := Animation.new()
	var t := open.add_track(Animation.TYPE_POSITION_3D)
	open.track_set_path(t, "Jaw")
	open.position_track_insert_key(t, 0, Vector3.RIGHT)
	open.position_track_insert_key(t, 1, Vector3.UP)
	var close := Animation.new()
	var q := close.add_track(Animation.TYPE_ROTATION_3D)
	close.track_set_path(q, "Jaw")
	close.rotation_track_insert_key(q, 0, Quaternion.IDENTITY)
	source.add_animation("Open", open)
	source.add_animation("Closed", close)
	var labels := PackedStringArray(["Open", "Closed"])
	var copy: AnimationLibrary = lib.build(player, labels)
	expect(copy != null and copy != source, "separate library")
	if not copy:
		quit(1)
		return
	var a := copy.get_animation("Open")
	var b := copy.get_animation("Closed")
	expect(a != open and b != close, "action copies")
	expect(open.get_track_count() == 1 and close.get_track_count() == 1, "untouched source actions")
	expect(a.get_track_count() == 3 and b.get_track_count() == 3, "all three components")
	expect(a.track_get_key_count(t) == 2 and part.transform == pose, "original path and pose")
	expect(player.add_animation_library("Whole", copy) == OK, "attach separate library")
	player.play("Whole/Open")
	player.seek(.5, true)
	expect(part.position.is_equal_approx(Vector3(.5, .5, 0)), "original movement")
	expect(part.basis.is_equal_approx(pose.basis), "resting rotation and nonuniform scale")
	expect(lib.build(player, labels) == null, "catch a playing model")
	player.play("Whole/Closed")
	player.seek(0, true)
	expect(part.position.is_equal_approx(pose.origin), "resting position")
	expect(part.basis.is_equal_approx(Basis.from_scale(Vector3(.7, 1.2, 2))), "authored rotation")
	player.stop()
	part.transform = pose
	a.track_set_key_value(t, 0, Vector3.ZERO)
	expect(open.track_get_key_value(t, 0) == Vector3.RIGHT, "edit stays private")
	for bad in [[], ["No"], ["Open", "Open"], ["RESET"], ["Whole/Open"]]:
		expect(lib.build(player, PackedStringArray(bad)) == null, "list " + str(bad))
	var built := close.get_track_count()
	for bad in [".", "Absent", "Skel", "Jaw:position", "Jaw/../Jaw", "../Else"]:
		close.track_set_path(q, NodePath(bad))
		expect(lib.build(player, labels) == null, "path " + bad)
	close.track_set_path(q, "Jaw")
	var empty := close.add_track(Animation.TYPE_SCALE_3D)
	close.track_set_path(empty, "Jaw")
	expect(lib.build(player, labels) == null, "empty scale")
	close.remove_track(empty)
	close.track_set_enabled(q, false)
	expect(lib.build(player, labels) == null, "disabled rotation")
	close.track_set_enabled(q, true)
	for basis in [Basis.from_scale(Vector3(-1, 1, 1)), Basis.from_scale(Vector3.ZERO),
			Basis(Vector3.RIGHT, Vector3(.15, 1, 0), Vector3.BACK)]:
		part.basis = basis
		expect(lib.build(player, labels) == null, "unsupported basis " + str(basis))
	part.transform = pose
	part.top_level = true
	expect(lib.build(player, labels) == null, "independent child")
	part.top_level = false
	for kind in [Animation.TYPE_VALUE, Animation.TYPE_METHOD, Animation.TYPE_ROTATION_3D]:
		var n := close.add_track(kind)
		close.track_set_path(n, "Jaw")
		if kind == Animation.TYPE_ROTATION_3D:
			close.rotation_track_insert_key(n, 0.0, Quaternion.IDENTITY)
		expect(lib.build(player, labels) == null, "track " + str(kind))
		close.remove_track(n)
	expect(close.get_track_count() == built and lib.build(player, labels) != null, "recovery")
	model.free()
	expect(lib.build(null, labels) == null, "no player")
	print("Rigid clip checks ", total, ", failures ", failures)
	quit(1 if failures else 0)
